import React, { useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  Circle,
  Loader2,
  MessageSquare,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { usePathPilot } from '../context/PathPilotContext';
import type { NudgeItem, RoadmapData, WeeklyPlanData } from '../types/pathpilot';

export const AgentHubView: React.FC = () => {
  const {
    state,
    selectedCareer,
    computedNudges,
    buildContextSummary,
    setWeeklyPlan,
    toggleWeeklyTask,
    setRoadmap,
    addReflection,
    setAgentDrawerOpen,
    setActiveSection,
  } = usePathPilot();

  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);

  const [howItWent, setHowItWent] = useState('');
  const [whatFeltHard, setWhatFeltHard] = useState('');
  const [whatsExciting, setWhatsExciting] = useState('');
  const [adaptLoading, setAdaptLoading] = useState(false);
  const [adaptError, setAdaptError] = useState<string | null>(null);
  const [adaptSuccess, setAdaptSuccess] = useState<string | null>(null);

  const handleGenerateWeeklyPlan = async () => {
    setPlanLoading(true);
    setPlanError(null);
    try {
      const res = await fetch('/api/weekly-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contextSummary: buildContextSummary(),
          language: state.language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate weekly plan.');
      }
      setWeeklyPlan(data.weeklyPlan as WeeklyPlanData, data.nudges as NudgeItem[]);
    } catch (err) {
      setPlanError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setPlanLoading(false);
    }
  };

  const handleReflectAndAdapt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!howItWent.trim() || !whatFeltHard.trim() || !whatsExciting.trim()) return;
    if (!selectedCareer) {
      setAdaptError('Please pick a career in Discover first so your roadmap can adapt.');
      return;
    }

    setAdaptLoading(true);
    setAdaptError(null);
    setAdaptSuccess(null);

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
          reflection: {
            howItWent: howItWent.trim(),
            whatFeltHard: whatFeltHard.trim(),
            whatsExciting: whatsExciting.trim(),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not adapt roadmap right now.');
      }

      const updatedRoadmap = data as RoadmapData;
      setRoadmap(updatedRoadmap);
      addReflection({
        id: `ref-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        howItWent: howItWent.trim(),
        whatFeltHard: whatFeltHard.trim(),
        whatsExciting: whatsExciting.trim(),
        agentSummary:
          updatedRoadmap.agentAdaptationNote ||
          'Updated your roadmap milestones to match your energy and pace this week.',
      });

      setHowItWent('');
      setWhatFeltHard('');
      setWhatsExciting('');
      setAdaptSuccess(
        updatedRoadmap.agentAdaptationNote ||
          'Roadmap updated based on your weekly check-in.'
      );
    } catch (err) {
      setAdaptError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setAdaptLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-teal-700">Step 5 · Personal AI Career Agent</p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-slate-900">
            Weekly Action Plan & Check-In
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Your mentor combines your skill gaps, roadmap, and saved opportunities into one steady
            week.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setAgentDrawerOpen(true)}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <MessageSquare className="h-4 w-4 text-indigo-600" />
            Open Mentor Chat
          </button>
          <button
            type="button"
            disabled={planLoading}
            onClick={handleGenerateWeeklyPlan}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            {planLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Generate my weekly action plan
          </button>
        </div>
      </div>

      {planError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          {planError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 7-day Action Plan */}
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <CalendarCheck className="h-5 w-5 text-indigo-600" />
              <h2 className="text-lg font-semibold text-slate-900">7-Day Action Plan</h2>
            </div>
            {state.weeklyPlan && (
              <span className="font-mono tabular-nums text-xs text-teal-700 font-medium">
                {state.weeklyPlan.items.filter((i) => i.completed).length}/
                {state.weeklyPlan.items.length} completed
              </span>
            )}
          </div>

          {planLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((n) => (
                <div key={n} className="h-12 rounded-xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : state.weeklyPlan ? (
            <>
              <p className="text-sm text-slate-600 leading-relaxed">{state.weeklyPlan.summary}</p>
              <ul className="divide-y divide-slate-100">
                {state.weeklyPlan.items.map((item) => (
                  <li key={item.id} className="py-3 first:pt-1 last:pb-1">
                    <button
                      type="button"
                      onClick={() => toggleWeeklyTask(item.id)}
                      className="w-full min-h-[44px] flex items-start gap-3 text-left group"
                    >
                      {item.completed ? (
                        <CheckCircle2 className="h-5 w-5 text-teal-600 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="h-5 w-5 text-slate-300 group-hover:text-indigo-500 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm font-medium ${
                            item.completed ? 'line-through text-slate-400' : 'text-slate-900'
                          }`}
                        >
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                          {item.dayLabel} <span aria-hidden="true">·</span> {item.focusType}{' '}
                          <span aria-hidden="true">·</span> {item.duration}
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="py-6 space-y-3 text-sm text-slate-600">
              <p>
                Click “Generate my weekly action plan” above to get a balanced 7-day checklist mixing
                skill-gap study, a project build step, and one opportunity action.
              </p>
            </div>
          )}
        </section>

        {/* Reflect & Adapt Check-in */}
        <section className="lg:col-span-5 space-y-6">
          <form
            onSubmit={handleReflectAndAdapt}
            className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
          >
            <div>
              <p className="text-xs font-medium text-teal-700">Weekly Check-In</p>
              <h2 className="mt-0.5 text-lg font-semibold text-slate-900">Reflect & Adapt</h2>
              <p className="text-xs text-slate-500 mt-1">
                Answer 3 quick questions—PathPilot will adjust your roadmap pace around real life.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label htmlFor="ref-went" className="block text-xs font-semibold text-slate-700">
                  1. How did this week go?
                </label>
                <input
                  id="ref-went"
                  type="text"
                  required
                  value={howItWent}
                  onChange={(e) => setHowItWent(e.target.value)}
                  placeholder="e.g., Finished 3 Python exercises and sketched my app idea"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="ref-hard" className="block text-xs font-semibold text-slate-700">
                  2. What felt hard or draining?
                </label>
                <input
                  id="ref-hard"
                  type="text"
                  required
                  value={whatFeltHard}
                  onChange={(e) => setWhatFeltHard(e.target.value)}
                  placeholder="e.g., Balancing school unit tests with CSS layouts"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="ref-excite" className="block text-xs font-semibold text-slate-700">
                  3. What felt exciting?
                </label>
                <input
                  id="ref-excite"
                  type="text"
                  required
                  value={whatsExciting}
                  onChange={(e) => setWhatsExciting(e.target.value)}
                  placeholder="e.g., Designing visual flashcards for my friends"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
                />
              </div>
            </div>

            {adaptError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
              >
                {adaptError}
              </div>
            )}

            {adaptSuccess && (
              <div className="rounded-xl border border-teal-200 bg-teal-50 p-3 text-xs text-teal-900 space-y-1">
                <p className="font-semibold">Roadmap Adapted</p>
                <p>{adaptSuccess}</p>
                <button
                  type="button"
                  onClick={() => setActiveSection('roadmap')}
                  className="font-semibold underline text-teal-800"
                >
                  View updated Roadmap →
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={adaptLoading}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-50 transition-colors"
            >
              {adaptLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Reflect & Adapt My Roadmap
            </button>
          </form>

          {/* Past reflections + Proactive Nudges */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">Active Mentor Nudges</h3>
            <div className="divide-y divide-slate-100">
              {computedNudges.map((n) => (
                <div key={n.id} className="py-3 first:pt-1 last:pb-1 space-y-1">
                  <p className="text-sm font-semibold text-slate-900">{n.title}</p>
                  <p className="text-xs text-slate-600">{n.detail}</p>
                </div>
              ))}
            </div>

            {state.weeklyReflections.length > 0 && (
              <div className="pt-4 border-t border-slate-100 space-y-2">
                <h4 className="text-xs font-semibold text-slate-500">Latest Check-In Log</h4>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {state.weeklyReflections[0].agentSummary}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
