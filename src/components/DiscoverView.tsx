import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  Loader2,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { usePathPilot } from '../context/PathPilotContext';
import { DISCOVER_QUESTIONS } from '../data/discoverQuestions';
import type { CareerPath, ProfileSummary } from '../types/pathpilot';

export const DiscoverView: React.FC = () => {
  const {
    state,
    selectedCareer,
    setStudentName,
    saveDiscoverAnswer,
    applyDiscoverResults,
    requestCareerSwitch,
    setActiveSection,
  } = usePathPilot();

  const [currentIdx, setCurrentIdx] = useState(0);
  const [retakeMode, setRetakeMode] = useState(!state.profileSummary);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const question = DISCOVER_QUESTIONS[currentIdx];
  const currentAnswer = state.discoverAnswers[question.id] ?? '';
  const progressPercent = Math.round(((currentIdx + 1) / DISCOVER_QUESTIONS.length) * 100);

  const answeredCount = DISCOVER_QUESTIONS.filter(
    (q) => (state.discoverAnswers[q.id] ?? '').trim().length > 0
  ).length;

  const handleAnalyze = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: state.studentName || 'Ananya',
          language: state.language,
          answers: state.discoverAnswers,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not analyze your responses right now.');
      }
      applyDiscoverResults(
        data.profileSummary as ProfileSummary,
        data.recommendedCareers as CareerPath[]
      );
      setRetakeMode(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  if (!retakeMode && state.profileSummary) {
    return (
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-teal-700">Discover · Personal Profile & Matches</p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-slate-900">
              {state.studentName}’s Career Clarity Report
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setCurrentIdx(0);
                setRetakeMode(true);
              }}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <RefreshCw className="h-4 w-4" />
              Retake Assessment
            </button>
            {selectedCareer && (
              <button
                type="button"
                onClick={() => setActiveSection('roadmap')}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
              >
                Go to {selectedCareer.title.split(' ')[0]} Roadmap
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Profile Summary */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-medium text-slate-500">Profile Synthesis</p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900">
              {state.profileSummary.headline}
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-3xl">
              {state.profileSummary.contextNote}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-slate-100">
            <div>
              <h3 className="text-xs font-semibold text-slate-500">Top Strengths</h3>
              <ul className="mt-2 space-y-1.5 text-sm text-slate-800">
                {state.profileSummary.strengths.map((item) => (
                  <li key={item}>· {item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-slate-500">Core Interests</h3>
              <ul className="mt-2 space-y-1.5 text-sm text-slate-800">
                {state.profileSummary.interests.map((item) => (
                  <li key={item}>· {item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-slate-500">Traits & Learning Style</h3>
              <p className="mt-2 text-sm text-slate-800">
                {state.profileSummary.personalityTraits.join(' · ')}
              </p>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                {state.profileSummary.learningStyle}
              </p>
            </div>
          </div>
        </section>

        {/* Top 3 Recommended Career Paths */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Top 3 Recommended Career Paths
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Pick one main goal to build your roadmap around. You can switch later anytime—PathPilot
              will walk you through trade-offs before changing anything.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {state.recommendedCareers.map((career) => {
              const isSelected = career.id === state.selectedCareerId;
              return (
                <article
                  key={career.id}
                  className={`rounded-2xl border bg-white p-6 flex flex-col justify-between transition-colors ${
                    isSelected
                      ? 'border-indigo-600 ring-1 ring-indigo-600/20'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        <span className="font-mono tabular-nums font-semibold text-indigo-700">
                          {career.matchPercent}% Match
                        </span>
                        {career.isEmerging && (
                          <>
                            {' '}
                            <span aria-hidden="true">·</span>{' '}
                            <span className="text-teal-700">Emerging Career</span>
                          </>
                        )}
                      </p>
                      <h3 className="mt-1.5 text-lg font-semibold text-slate-900">
                        {career.title}
                      </h3>
                    </div>

                    <p className="text-sm text-slate-600 leading-relaxed">{career.whyFitsYou}</p>

                    <div className="space-y-3 pt-3 border-t border-slate-100 text-xs">
                      <div>
                        <span className="font-semibold text-slate-700">After Class 10: </span>
                        <span className="text-slate-600">{career.streamAfter10th}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-700">Degrees: </span>
                        <span className="text-slate-600">{career.degreeOptions.join(' / ')}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-700">Entrance Exams: </span>
                        <span className="text-slate-600">{career.entranceExams.join(' · ')}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-700">India Salary Range: </span>
                        <span className="font-mono tabular-nums text-slate-800">
                          {career.salaryRangeIndia.fresher} (Fresher) →{' '}
                          {career.salaryRangeIndia.fiveYears} (5 yrs)
                        </span>
                      </div>
                      <div>
                        <span className="font-semibold text-teal-700">Emerging Edge: </span>
                        <span className="text-slate-600">{career.emergingAngle}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-700">Day in the Life: </span>
                        <span className="text-slate-600 italic">{career.dayInTheLife}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 mt-6 border-t border-slate-100">
                    {isSelected ? (
                      <button
                        type="button"
                        onClick={() => setActiveSection('roadmap')}
                        className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-700 transition-colors"
                      >
                        <Check className="h-4 w-4" />
                        Active Goal · View Roadmap
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => requestCareerSwitch(career.id)}
                        className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors"
                      >
                        {state.selectedCareerId ? 'Switch to This Path' : 'Choose This Career'}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Top context */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-teal-700">Step 1 · Where should I start?</p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-slate-900">
            Discover Your Fit After Class 10
          </h1>
        </div>
        {state.profileSummary && (
          <button
            type="button"
            onClick={() => setRetakeMode(false)}
            className="min-h-[40px] text-sm font-medium text-indigo-600 hover:text-indigo-700 self-start sm:self-auto"
          >
            Back to Results
          </button>
        )}
      </div>

      {/* Student name input on Question 1 */}
      {currentIdx === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <label htmlFor="student-name-input" className="text-sm font-medium text-slate-700">
            Your first name (for personalized mentoring)
          </label>
          <input
            id="student-name-input"
            type="text"
            value={state.studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Ananya"
            className="min-h-[44px] w-full sm:w-56 rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
          />
        </div>
      )}

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-600">
          <span>
            Question <span className="font-mono tabular-nums font-semibold">{currentIdx + 1}</span>{' '}
            of <span className="font-mono tabular-nums">{DISCOVER_QUESTIONS.length}</span> ·{' '}
            {question.stepLabel}
          </span>
          <span className="font-mono tabular-nums">{progressPercent}%</span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
          <div
            className="h-full bg-indigo-600 rounded-full transition-all duration-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Active Question Card */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 space-y-5">
          <div className="flex items-center gap-3 text-indigo-700">
            <Loader2 className="h-5 w-5 animate-spin" />
            <p className="text-sm font-medium">
              PathPilot is matching your strengths, Indian streams, and emerging careers…
            </p>
          </div>
          <div className="space-y-3">
            <div className="h-6 w-3/4 rounded-lg bg-slate-100" />
            <div className="h-4 w-full rounded-lg bg-slate-100" />
            <div className="h-4 w-5/6 rounded-lg bg-slate-100" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="h-36 rounded-xl bg-slate-100" />
              <div className="h-36 rounded-xl bg-slate-100" />
              <div className="h-36 rounded-xl bg-slate-100" />
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 leading-snug">
              {question.prompt}
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">{question.helperText}</p>
          </div>

          {question.type === 'open' ? (
            <textarea
              rows={4}
              value={currentAnswer}
              onChange={(e) => saveDiscoverAnswer(question.id, e.target.value)}
              placeholder={question.placeholder}
              className="w-full rounded-xl border border-slate-300 p-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
            />
          ) : (
            <div
              className={
                question.type === 'this_or_that'
                  ? 'grid grid-cols-1 sm:grid-cols-2 gap-4'
                  : 'space-y-3'
              }
            >
              {question.options?.map((opt) => {
                const selected = currentAnswer === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => saveDiscoverAnswer(question.id, opt.value)}
                    className={`w-full min-h-[56px] rounded-xl border p-4 text-left transition-colors ${
                      selected
                        ? 'border-indigo-600 bg-indigo-50/70 text-slate-900'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{opt.label}</p>
                        {opt.detail && (
                          <p className="mt-1 text-xs text-slate-600 leading-relaxed">{opt.detail}</p>
                        )}
                      </div>
                      {selected && (
                        <Check className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
            >
              {errorMsg}
            </div>
          )}

          <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-100">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>

            {currentIdx < DISCOVER_QUESTIONS.length - 1 ? (
              <button
                type="button"
                disabled={!currentAnswer.trim()}
                onClick={() => setCurrentIdx((i) => Math.min(DISCOVER_QUESTIONS.length - 1, i + 1))}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={answeredCount < 5}
                onClick={handleAnalyze}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Compass className="h-4 w-4" />
                See My Top 3 Career Matches
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
