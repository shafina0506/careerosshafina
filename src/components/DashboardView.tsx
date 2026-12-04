import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Compass,
  Flame,
  Map,
  MessageSquare,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { usePathPilot } from '../context/PathPilotContext';
import { ProgressRing } from './ProgressRing';

export const DashboardView: React.FC = () => {
  const {
    state,
    selectedCareer,
    overallProgressPercent,
    roadmapProgress,
    computedNudges,
    setActiveSection,
    setAgentDrawerOpen,
    toggleDailyTask,
    loadDemoAnanya,
  } = usePathPilot();

  const [avatarBroken, setAvatarBroken] = useState(false);
  const [heroBroken, setHeroBroken] = useState(false);

  const nextMilestone = state.roadmap
    ? [
        ...state.roadmap.shortTerm,
        ...state.roadmap.mediumTerm,
        ...state.roadmap.longTerm,
      ].find((m) => !m.completed) ?? null
    : null;

  const todaysTasks = state.learnData?.dailyPlan.tasks ?? [];
  const completedTodayCount = todaysTasks.filter((t) =>
    state.completedDailyTaskIds.includes(t.id)
  ).length;

  const quickLinks = [
    {
      id: 'discover' as const,
      title: 'Discover',
      subtitle: state.profileSummary ? 'Review profile & 3 matches' : '9-step interest finder',
      icon: Compass,
    },
    {
      id: 'roadmap' as const,
      title: 'Roadmap',
      subtitle: state.roadmap
        ? `${roadmapProgress.completed}/${roadmapProgress.total} steps done`
        : 'Class 11–12 & Plan B',
      icon: Map,
    },
    {
      id: 'learn' as const,
      title: 'Learn',
      subtitle: state.learnData
        ? `${completedTodayCount}/${todaysTasks.length} tasks today`
        : 'Skill radar & free courses',
      icon: BookOpen,
    },
    {
      id: 'opportunities' as const,
      title: 'Opportunities',
      subtitle: `${state.savedOpportunityIds.length} saved to plan`,
      icon: Trophy,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero welcome section */}
      <section className="rounded-2xl border border-slate-200 bg-gradient-to-br from-indigo-50/70 via-white to-teal-50/60 p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="h-14 w-14 rounded-2xl overflow-hidden border border-slate-200 bg-indigo-100 shrink-0 flex items-center justify-center">
                {!avatarBroken ? (
                  <img
                    src="/src/assets/images/student_ananya_avatar_1796360762379.jpg"
                    alt={`${state.studentName} profile portrait`}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarBroken(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="font-display text-lg font-semibold text-indigo-700">
                    {state.studentName.slice(0, 1).toUpperCase()}
                  </span>
                )}
              </div>

              <div className="min-w-0">
                <p className="text-xs font-medium text-teal-700">
                  Class 10 Transition · Personal Career OS
                </p>
                <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                  Welcome back, {state.studentName}
                </h1>
                {selectedCareer ? (
                  <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                    Current direction:{' '}
                    <span className="font-semibold text-slate-900">{selectedCareer.title}</span>{' '}
                    <span className="text-slate-400" aria-hidden="true">·</span>{' '}
                    <span className="font-mono tabular-nums font-medium text-indigo-700">
                      {selectedCareer.matchPercent}% match
                    </span>{' '}
                    <span className="text-slate-400" aria-hidden="true">·</span>{' '}
                    <span>{selectedCareer.streamAfter10th}</span>
                  </p>
                ) : (
                  <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                    Not sure whether to pick MPC, BiPC, Commerce, Design, or a Diploma after Class
                    10? Let’s turn confusion into a calm, step-by-step plan.
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {!selectedCareer ? (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveSection('discover')}
                    className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
                  >
                    Start 9-Question Discover
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={loadDemoAnanya}
                    className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    Try demo student: Ananya
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveSection(state.roadmap ? 'learn' : 'roadmap')}
                    className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
                  >
                    {state.roadmap ? 'Continue Today’s Plan' : 'Build My Roadmap'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setAgentDrawerOpen(true)}
                    className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    <MessageSquare className="h-4 w-4 text-indigo-600" />
                    Ask PathPilot Mentor
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Right visual / Progress overview */}
          <div className="lg:col-span-5 rounded-xl border border-slate-200/80 bg-white overflow-hidden flex flex-col">
            <div className="relative h-36 sm:h-40 w-full bg-slate-100 overflow-hidden">
              {!heroBroken ? (
                <img
                  src="/src/assets/images/pathpilot_hero_studio_1796360762945.jpg"
                  alt="Study desk with career mind-map notebook"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroBroken(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full bg-gradient-to-br from-indigo-100 to-teal-100 flex items-center justify-center">
                  <Sparkles className="h-8 w-8 text-indigo-600" />
                </div>
              )}
            </div>

            <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <ProgressRing percent={overallProgressPercent} size={72} strokeWidth={6} label="Overall Career Clarity" />
                <div>
                  <p className="text-xs text-slate-500">Journey Clarity</p>
                  <p className="text-base font-semibold text-slate-900">
                    {selectedCareer ? 'On Track' : 'Step 1: Discover'}
                  </p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {state.roadmap
                      ? `${roadmapProgress.completed} of ${roadmapProgress.total} milestones`
                      : 'Complete Discover to unlock'}
                  </p>
                </div>
              </div>

              <div className="text-right pl-4 border-l border-slate-200">
                <div className="inline-flex items-center gap-1.5 text-amber-700">
                  <Flame className="h-4 w-4" />
                  <span className="font-mono tabular-nums text-xl font-semibold text-slate-900">
                    {state.streak.count}
                  </span>
                </div>
                <p className="text-xs text-slate-500">Day streak</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-column workspace: Left = Today's tasks + Next milestone; Right = Proactive Agent Nudges */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          {/* Next Milestone */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-slate-900">Next Roadmap Milestone</h2>
              <button
                type="button"
                onClick={() => setActiveSection('roadmap')}
                className="min-h-[40px] text-xs font-medium text-indigo-600 hover:text-indigo-700 whitespace-nowrap shrink-0"
              >
                Open Roadmap →
              </button>
            </div>

            {nextMilestone ? (
              <div className="mt-4 space-y-2">
                <p className="text-xs text-teal-700 font-medium">
                  Estimated: {nextMilestone.estimatedTime}
                </p>
                <p className="text-base font-semibold text-slate-900">{nextMilestone.title}</p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {nextMilestone.whyItMatters}
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <p className="text-sm text-slate-600">
                  {state.roadmap
                    ? 'All current milestones checked off! Run a weekly reflection to adapt your next phase.'
                    : 'Your personalized Short, Medium, and Long-term roadmap will appear here once you choose a career in Discover.'}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveSection(selectedCareer ? 'roadmap' : 'discover')}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors"
                >
                  {selectedCareer ? 'Generate Roadmap' : 'Go to Discover'}
                </button>
              </div>
            )}
          </div>

          {/* Today's Learning Tasks */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Today’s Focus Tasks</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  30–45 minutes total · Mark tasks done to grow your streak
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('learn')}
                className="min-h-[40px] text-xs font-medium text-indigo-600 hover:text-indigo-700 whitespace-nowrap shrink-0"
              >
                Open Learn Hub →
              </button>
            </div>

            {todaysTasks.length > 0 ? (
              <ul className="mt-4 divide-y divide-slate-100">
                {todaysTasks.map((task) => {
                  const done = state.completedDailyTaskIds.includes(task.id);
                  return (
                    <li key={task.id} className="py-3 first:pt-1 last:pb-1">
                      <button
                        type="button"
                        onClick={() => toggleDailyTask(task.id)}
                        className="w-full min-h-[44px] flex items-start gap-3 text-left group"
                      >
                        {done ? (
                          <CheckCircle2 className="h-5 w-5 text-teal-600 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="h-5 w-5 text-slate-300 group-hover:text-indigo-500 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-sm font-medium ${
                              done ? 'line-through text-slate-400' : 'text-slate-900'
                            }`}
                          >
                            {task.title}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                            {task.skillTag} <span aria-hidden="true">·</span> {task.durationMinutes} mins
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="mt-4 text-sm text-slate-600 space-y-3">
                <p>
                  Once you choose a career and rate your current skills in Learn, PathPilot builds a
                  lightweight 45-minute daily routine for you.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveSection(selectedCareer ? 'learn' : 'discover')}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors"
                >
                  {selectedCareer ? 'Set Up Daily Plan' : 'Start Discover First'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right column: Top Proactive Nudges + Quick Jump */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-slate-900">Mentor Nudges</h2>
              <button
                type="button"
                onClick={() => setActiveSection('agent')}
                className="min-h-[40px] text-xs font-medium text-indigo-600 hover:text-indigo-700 whitespace-nowrap shrink-0"
              >
                Weekly Plan →
              </button>
            </div>

            <div className="mt-4 divide-y divide-slate-100">
              {computedNudges.slice(0, 2).map((nudge) => (
                <div key={nudge.id} className="py-4 first:pt-1 last:pb-1 space-y-2">
                  <p className="text-sm font-semibold text-slate-900">{nudge.title}</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{nudge.detail}</p>
                  <button
                    type="button"
                    onClick={() => setActiveSection(nudge.targetSection)}
                    className="min-h-[40px] inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                  >
                    {nudge.actionLabel}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Quick links grid */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">Your Career OS Modules</h2>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {quickLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSection(item.id)}
                    className="min-h-[64px] rounded-xl border border-slate-200 p-3.5 text-left hover:border-indigo-300 hover:bg-indigo-50/40 transition-colors flex items-start gap-3"
                  >
                    <Icon className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">{item.subtitle}</p>
                    </div>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setActiveSection('agent')}
              className="mt-3 w-full min-h-[48px] rounded-xl border border-slate-200 px-4 py-3 text-left hover:border-teal-300 hover:bg-teal-50/40 transition-colors flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <MessageSquare className="h-5 w-5 text-teal-700 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    PathPilot Agent & Weekly Check-In
                  </p>
                  <p className="text-xs text-slate-500">
                    7-day action plan · Reflect & adapt roadmap
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
