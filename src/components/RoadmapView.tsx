import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  GitBranch,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { usePathPilot } from '../context/PathPilotContext';
import type { RoadmapData, RoadmapMilestone } from '../types/pathpilot';
import { ProgressRing } from './ProgressRing';

export const RoadmapView: React.FC = () => {
  const {
    state,
    selectedCareer,
    roadmapProgress,
    setRoadmap,
    toggleMilestone,
    requestDropMilestone,
    setActiveSection,
  } = usePathPilot();

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGenerateRoadmap = async () => {
    if (!selectedCareer) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const existingCompletedTitles = state.roadmap
        ? [
            ...state.roadmap.shortTerm,
            ...state.roadmap.mediumTerm,
            ...state.roadmap.longTerm,
          ]
            .filter((m) => m.completed)
            .map((m) => m.title)
        : [];

      const res = await fetch('/api/roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: state.studentName || 'Ananya',
          language: state.language,
          career: selectedCareer,
          profileSummary: state.profileSummary,
          answers: state.discoverAnswers,
          existingCompletedTitles,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate roadmap.');
      }
      setRoadmap(data as RoadmapData);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  if (!selectedCareer) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-4 max-w-2xl mx-auto">
        <h1 className="text-2xl font-semibold text-slate-900">Your Personalized Roadmap</h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Complete the quick Discover assessment first so we can map your Short-term (3 months),
          Class 11–12, and College milestones around a career that truly fits you.
        </p>
        <button
          type="button"
          onClick={() => setActiveSection('discover')}
          className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Start Discover
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  const renderPhase = (title: string, subtitle: string, items: RoadmapMilestone[]) => (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
      <div>
        <p className="text-xs font-medium text-teal-700">{subtitle}</p>
        <h2 className="mt-0.5 text-lg font-semibold text-slate-900">{title}</h2>
      </div>

      <ul className="divide-y divide-slate-100">
        {items.map((ms) => (
          <li key={ms.id} className="py-4 first:pt-1 last:pb-1">
            <div className="flex items-start justify-between gap-3">
              <button
                type="button"
                onClick={() => toggleMilestone(ms.id)}
                className="flex-1 min-h-[44px] flex items-start gap-3 text-left group"
              >
                {ms.completed ? (
                  <CheckCircle2 className="h-5 w-5 text-teal-600 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="h-5 w-5 text-slate-300 group-hover:text-indigo-500 shrink-0 mt-0.5" />
                )}
                <div>
                  <p
                    className={`text-sm font-semibold ${
                      ms.completed ? 'line-through text-slate-400' : 'text-slate-900'
                    }`}
                  >
                    {ms.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{ms.whyItMatters}</p>
                  <p className="mt-1.5 text-xs font-mono tabular-nums text-slate-500">
                    Timeline: {ms.estimatedTime}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => requestDropMilestone(ms.id)}
                aria-label={`Remove milestone ${ms.title}`}
                title="Remove milestone (asks confirmation)"
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <ProgressRing
            percent={state.roadmap ? roadmapProgress.percent : 0}
            size={80}
            strokeWidth={7}
            label="Roadmap Completion"
          />
          <div>
            <p className="text-xs font-medium text-teal-700">Step 2 · What’s next?</p>
            <h1 className="mt-1 text-2xl font-semibold text-slate-900">
              {selectedCareer.title} Roadmap
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {selectedCareer.streamAfter10th}{' '}
              <span className="text-slate-400" aria-hidden="true">·</span>{' '}
              <span className="font-mono tabular-nums">
                {roadmapProgress.completed}/{roadmapProgress.total} milestones completed
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={handleGenerateRoadmap}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            {state.roadmap ? 'Regenerate with Gemini' : 'Generate My Roadmap'}
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('learn')}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            Skill Gaps & Learn
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
              <div className="h-5 w-1/2 rounded bg-slate-100" />
              <div className="h-16 w-full rounded bg-slate-100" />
              <div className="h-16 w-full rounded bg-slate-100" />
              <div className="h-16 w-full rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : state.roadmap ? (
        <>
          {state.roadmap.agentAdaptationNote && (
            <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4 text-sm text-teal-900">
              <span className="font-semibold">Adapted from your check-in: </span>
              {state.roadmap.agentAdaptationNote}
            </div>
          )}

          {/* 3 Phases */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {renderPhase('Short Term', 'Next 3 Months (Post-Class 10)', state.roadmap.shortTerm)}
            {renderPhase('Medium Term', 'Class 11–12 (Next 1–2 Years)', state.roadmap.mediumTerm)}
            {renderPhase(
              'Long Term',
              'Degree, Internships & First Role',
              state.roadmap.longTerm
            )}
          </div>

          {/* Alternative Pathways & Plan B */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <GitBranch className="h-5 w-5 text-indigo-600" />
                <h2 className="text-lg font-semibold text-slate-900">
                  Alternative Pathways (No Single Exam Trap)
                </h2>
              </div>
              <div className="divide-y divide-slate-100">
                {state.roadmap.alternativePathways.map((alt) => (
                  <div key={alt.title} className="py-4 first:pt-1 last:pb-1 space-y-1.5">
                    <h3 className="text-sm font-semibold text-slate-900">{alt.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{alt.pathwaySteps}</p>
                    <p className="text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">Best for:</span>{' '}
                      {alt.whoItSuits}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-teal-600" />
                <h2 className="text-lg font-semibold text-slate-900">Built-In Plan B</h2>
              </div>
              <div className="space-y-3">
                <p className="text-base font-semibold text-slate-900">
                  {state.roadmap.planB.careerTitle}
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {state.roadmap.planB.whySafeBackup}
                </p>
                <div className="pt-3 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-700">Shared Foundation</p>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {state.roadmap.planB.sharedFoundation}
                  </p>
                </div>
              </div>
            </section>
          </div>
        </>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-4">
          <p className="text-base font-medium text-slate-900">
            Ready to build your personalized {selectedCareer.title} roadmap?
          </p>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            PathPilot will generate Short-term, Class 11–12, and College milestones, plus two
            alternative pathways (like Diploma lateral entry) and a safe Plan B.
          </p>
          <button
            type="button"
            onClick={handleGenerateRoadmap}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Generate Roadmap Now
          </button>
        </div>
      )}
    </div>
  );
};
