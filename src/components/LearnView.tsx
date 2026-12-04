import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  ExternalLink,
  Flame,
  FolderGit2,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { usePathPilot } from '../context/PathPilotContext';
import type { LearnHubData } from '../types/pathpilot';
import { SkillRadarChart } from './SkillRadarChart';

export const LearnView: React.FC = () => {
  const {
    state,
    selectedCareer,
    updateSkillRating,
    setLearnData,
    toggleDailyTask,
    toggleMiniChallenge,
    setActiveSection,
  } = usePathPilot();

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);

  const handleAnalyzeSkills = async () => {
    if (!selectedCareer) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/learn/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: state.studentName || 'Ananya',
          language: state.language,
          career: selectedCareer,
          skillRatings: state.skillRatings,
          profileSummary: state.profileSummary,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate learning plan.');
      }
      setLearnData(data as LearnHubData);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  if (!selectedCareer) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-4 max-w-2xl mx-auto">
        <h1 className="text-2xl font-semibold text-slate-900">Learn & Skill Gaps</h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Choose a career direction in Discover first so we can map your skill gaps, free courses,
          daily 45-minute plan, and starter projects.
        </p>
        <button
          type="button"
          onClick={() => setActiveSection('discover')}
          className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Go to Discover
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  const miniChallenge = state.learnData?.dailyPlan.miniChallenge;
  const challengeDone = miniChallenge
    ? state.completedMiniChallenges.includes(miniChallenge.id)
    : false;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-teal-700">Step 3 · What should I learn?</p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-slate-900">
            Skill Gaps, Free Courses & Projects
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Tailored for <span className="font-semibold text-slate-900">{selectedCareer.title}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 flex items-center gap-2">
            <Flame className="h-4 w-4 text-amber-600" />
            <span className="font-mono tabular-nums text-sm font-semibold text-slate-900">
              {state.streak.count} day streak
            </span>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={handleAnalyzeSkills}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {state.learnData ? 'Refresh Plan from Sliders' : 'Build Free Learn Plan'}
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

      {/* Skill Gap Analysis: Sliders + Radar Chart */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Rate Your Current Comfort (1 to 5)
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Slide honestly — then click “Refresh Plan from Sliders” so Gemini prioritizes your
                biggest gaps with free resources.
              </p>
            </div>

            <div className="space-y-4">
              {state.skillRatings.map((skill) => {
                const gap = Math.max(0, skill.targetLevel - skill.currentLevel);
                return (
                  <div key={skill.skillName} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <label
                        htmlFor={`slider-${skill.skillName}`}
                        className="font-medium text-slate-800"
                      >
                        {skill.skillName}
                      </label>
                      <span className="font-mono tabular-nums text-xs text-slate-600">
                        Now: {skill.currentLevel}/5 · Target: {skill.targetLevel}/5 ·{' '}
                        <span className={gap >= 2 ? 'text-indigo-700 font-semibold' : 'text-teal-700'}>
                          Gap {gap}
                        </span>
                      </span>
                    </div>
                    <input
                      id={`slider-${skill.skillName}`}
                      type="range"
                      min={1}
                      max={5}
                      step={1}
                      value={skill.currentLevel}
                      onChange={(e) => updateSkillRating(skill.skillName, Number(e.target.value))}
                      className="w-full accent-indigo-600 h-2 cursor-pointer"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6 flex justify-center">
            <SkillRadarChart skills={state.skillRatings} />
          </div>
        </div>
      </section>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 h-64 animate-pulse bg-slate-100/50" />
          <div className="rounded-2xl border border-slate-200 bg-white p-6 h-64 animate-pulse bg-slate-100/50" />
        </div>
      ) : state.learnData ? (
        <>
          {/* Daily Plan + Mini Challenge */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Daily Learning Routine</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {state.learnData.dailyPlan.durationLabel} · Bite-sized steps after school
                  </p>
                </div>
                <span className="font-mono tabular-nums text-xs text-teal-700 font-medium">
                  {
                    state.learnData.dailyPlan.tasks.filter((t) =>
                      state.completedDailyTaskIds.includes(t.id)
                    ).length
                  }
                  /{state.learnData.dailyPlan.tasks.length} done
                </span>
              </div>

              <ul className="divide-y divide-slate-100">
                {state.learnData.dailyPlan.tasks.map((task) => {
                  const done = state.completedDailyTaskIds.includes(task.id);
                  return (
                    <li key={task.id} className="py-3 first:pt-1 last:pb-1">
                      <button
                        type="button"
                        onClick={() => toggleDailyTask(task.id)}
                        className="w-full min-h-[44px] flex items-start justify-between gap-3 text-left group"
                      >
                        <div className="flex items-start gap-3">
                          {done ? (
                            <CheckCircle2 className="h-5 w-5 text-teal-600 shrink-0 mt-0.5" />
                          ) : (
                            <Circle className="h-5 w-5 text-slate-300 group-hover:text-indigo-500 shrink-0 mt-0.5" />
                          )}
                          <div>
                            <p
                              className={`text-sm font-medium ${
                                done ? 'line-through text-slate-400' : 'text-slate-900'
                              }`}
                            >
                              {task.title}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                              {task.skillTag} <span aria-hidden="true">·</span>{' '}
                              {task.durationMinutes} mins
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-medium text-indigo-600 shrink-0 mt-1">
                          {done ? 'Done' : 'Mark done'}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* Today's Mini Challenge */}
            {miniChallenge && (
              <section className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <p className="text-xs font-medium text-teal-700">Today’s Practical Mini Challenge</p>
                  <h2 className="text-lg font-semibold text-slate-900">{miniChallenge.title}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{miniChallenge.prompt}</p>

                  {showHint && (
                    <p className="text-xs text-slate-600 bg-slate-50 rounded-xl p-3 border border-slate-200">
                      <span className="font-semibold text-slate-800">Hint: </span>
                      {miniChallenge.hint}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => toggleMiniChallenge(miniChallenge.id)}
                    className={`min-h-[44px] inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                      challengeDone
                        ? 'bg-teal-600 text-white hover:bg-teal-700'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {challengeDone ? 'Challenge Completed' : 'Mark Challenge Done'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowHint((h) => !h)}
                    className="min-h-[44px] text-xs font-medium text-slate-600 hover:text-slate-900 px-2"
                  >
                    {showHint ? 'Hide hint' : 'Need a hint?'}
                  </button>
                </div>
              </section>
            )}
          </div>

          {/* Curated FREE Learning Resources */}
          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                Curated Free Resources for Your Skill Gaps
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Verified free Indian & global platforms (NPTEL, freeCodeCamp, Khan Academy, Harvard
                CS50, YouTube, Cisco, Google Skillshop). Links open main platforms or search views.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {state.learnData.resources.map((res, idx) => (
                <article
                  key={`${res.title}-${idx}`}
                  className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-slate-500">
                      <span className="text-indigo-700">{res.platform}</span>{' '}
                      <span aria-hidden="true">·</span> {res.skillName}{' '}
                      <span aria-hidden="true">·</span> {res.costNote}
                    </p>
                    <h3 className="text-base font-semibold text-slate-900">{res.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{res.whyGood}</p>
                  </div>

                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40 transition-colors"
                  >
                    Open {res.platform}
                    <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
                  </a>
                </article>
              ))}
            </div>
          </section>

          {/* 3 Beginner Project Ideas */}
          <section className="space-y-4">
            <div className="flex items-center gap-2.5">
              <FolderGit2 className="h-5 w-5 text-indigo-600" />
              <h2 className="text-xl font-semibold text-slate-900">
                3 Beginner Project Ideas (With GitHub Showcase Plans)
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              {state.learnData.projectIdeas.map((proj) => (
                <article
                  key={proj.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3">
                    <p className="text-xs font-mono tabular-nums text-teal-700 font-medium">
                      {proj.timeNeeded} <span aria-hidden="true">·</span> {proj.tools.join(' / ')}
                    </p>
                    <h3 className="text-lg font-semibold text-slate-900">{proj.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{proj.goal}</p>

                    <div className="pt-3 border-t border-slate-100">
                      <p className="text-xs font-semibold text-slate-700">Build Steps</p>
                      <ol className="mt-2 space-y-1.5 text-xs text-slate-600 list-decimal list-inside">
                        {proj.steps.map((step, i) => (
                          <li key={i} className="leading-relaxed">
                            {step}
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 text-xs">
                    <p className="font-semibold text-slate-700">How to showcase on GitHub</p>
                    <p className="mt-1 text-slate-600 leading-relaxed">{proj.githubShowcaseTip}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-4">
          <p className="text-base font-medium text-slate-900">
            Adjust your skill sliders above, then generate your personalized Learn Hub.
          </p>
          <button
            type="button"
            onClick={handleAnalyzeSkills}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Generate Free Resources, Daily Plan & Projects
          </button>
        </div>
      )}
    </div>
  );
};
