import React, { useState } from 'react';
import {
  BookOpen,
  Compass,
  Home,
  Map,
  MessageSquare,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { AgentHubView } from './components/AgentHubView';
import { AgentPanel } from './components/AgentPanel';
import { DashboardView } from './components/DashboardView';
import { DiscoverView } from './components/DiscoverView';
import { LearnView } from './components/LearnView';
import { OpportunitiesView } from './components/OpportunitiesView';
import { RoadmapView } from './components/RoadmapView';
import { PathPilotProvider, usePathPilot } from './context/PathPilotContext';
import type { AppLanguage, AppSection } from './types/pathpilot';

const TOP_NAV_ITEMS: Array<{ id: AppSection; label: string }> = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'discover', label: 'Discover' },
  { id: 'roadmap', label: 'Roadmap' },
  { id: 'learn', label: 'Learn' },
  { id: 'opportunities', label: 'Opportunities' },
];

const STEPPER_ITEMS: Array<{ id: AppSection; step: string; label: string }> = [
  { id: 'discover', step: '01', label: 'Discover' },
  { id: 'roadmap', step: '02', label: 'Roadmap' },
  { id: 'learn', step: '03', label: 'Learn' },
  { id: 'opportunities', step: '04', label: 'Opportunities' },
  { id: 'agent', step: '05', label: 'Agent' },
];

const LANGUAGES: Array<{ value: AppLanguage; label: string }> = [
  { value: 'English', label: 'EN' },
  { value: 'Hindi', label: 'हिन्दी' },
  { value: 'Telugu', label: 'తెలుగు' },
];

const PathPilotShell: React.FC = () => {
  const {
    state,
    activeSection,
    setActiveSection,
    agentDrawerOpen,
    setAgentDrawerOpen,
    loadDemoAnanya,
    resetAll,
    setLanguage,
    pendingDecision,
    clearPendingDecision,
    confirmPendingDecision,
  } = usePathPilot();

  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const renderMainContent = () => {
    switch (activeSection) {
      case 'discover':
        return <DiscoverView />;
      case 'roadmap':
        return <RoadmapView />;
      case 'learn':
        return <LearnView />;
      case 'opportunities':
        return <OpportunitiesView />;
      case 'agent':
        return <AgentHubView />;
      case 'dashboard':
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 pb-20 md:pb-0">
      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveSection('dashboard')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 text-left"
          >
            PathPilot
          </button>

          {/* Zone 2: Concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {TOP_NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-indigo-600 text-slate-900'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setAgentDrawerOpen(true)}
              className="min-h-[40px] inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Ask PathPilot
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Toolbar: Stepper + Demo Controls + Language Switcher */}
      <div className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Journey Stepper */}
          <nav
            aria-label="Career OS Journey Steps"
            className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0"
          >
            {STEPPER_ITEMS.map((step, idx) => {
              const isActive = activeSection === step.id;
              return (
                <React.Fragment key={step.id}>
                  <button
                    type="button"
                    onClick={() => setActiveSection(step.id)}
                    className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <span className="font-mono tabular-nums text-slate-400 mr-1.5">
                      {step.step}.
                    </span>
                    {step.label}
                  </button>
                  {idx < STEPPER_ITEMS.length - 1 && (
                    <span className="text-slate-300 text-xs shrink-0" aria-hidden="true">
                      →
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </nav>

          {/* Demo, Reset & Language */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div
              className="flex items-center gap-0.5 p-0.5 bg-slate-100 rounded-lg"
              role="group"
              aria-label="AI response language"
            >
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.value}
                  type="button"
                  onClick={() => setLanguage(lang.value)}
                  className={`min-h-[32px] px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    state.language === lang.value
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={loadDemoAnanya}
              className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-teal-600/30 bg-teal-50/70 px-3 py-1.5 text-xs font-medium text-teal-800 hover:bg-teal-100/70 transition-colors whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5 text-teal-700" />
              Try demo student: Ananya
            </button>

            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Main Layout: Content + Persistent Agent Rail on xl */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          <div className="xl:col-span-8 min-w-0">{renderMainContent()}</div>
          <div className="hidden xl:block xl:col-span-4">
            <AgentPanel mode="rail" />
          </div>
        </div>
      </main>

      {/* Mobile Fixed Bottom Navigation (under 15% mobile height) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-14 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-5 items-center"
      >
        {[
          { id: 'dashboard' as const, label: 'Home', icon: Home },
          { id: 'discover' as const, label: 'Discover', icon: Compass },
          { id: 'roadmap' as const, label: 'Roadmap', icon: Map },
          { id: 'learn' as const, label: 'Learn', icon: BookOpen },
          { id: 'opportunities' as const, label: 'Opps', icon: Trophy },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSection(tab.id)}
              className={`h-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                active ? 'text-indigo-600' : 'text-slate-500'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Persistent Agent Slide-Over Drawer (Mobile/Tablet/Desktop trigger) */}
      {agentDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="PathPilot Mentor Chat Drawer"
        >
          <div className="w-full max-w-md h-full bg-white shadow-2xl border-l border-slate-200">
            <AgentPanel mode="drawer" onClose={() => setAgentDrawerOpen(false)} />
          </div>
        </div>
      )}

      {/* "You stay in control" Confirmation Modal for Major Decisions */}
      {pendingDecision && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="decision-modal-title"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-xl">
            <div className="flex items-start gap-3">
              <ShieldAlert className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-teal-700">You stay in control</p>
                <h2
                  id="decision-modal-title"
                  className="mt-1 text-lg font-semibold text-slate-900"
                >
                  {pendingDecision.title}
                </h2>
              </div>
            </div>

            <div className="space-y-2 text-sm text-slate-600 bg-slate-50 rounded-xl p-4 border border-slate-200">
              <p className="text-xs font-semibold text-slate-800">Trade-offs to review:</p>
              <ul className="space-y-1.5 text-xs leading-relaxed">
                {pendingDecision.tradeOffs.map((item, i) => (
                  <li key={i}>· {item}</li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={clearPendingDecision}
                className="min-h-[44px] rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Keep Current Plan
              </button>
              <button
                type="button"
                onClick={confirmPendingDecision}
                className="min-h-[44px] rounded-xl bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                {pendingDecision.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clean Reset Confirmation Modal */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xl">
            <h2 id="reset-modal-title" className="text-lg font-semibold text-slate-900">
              Reset PathPilot workspace?
            </h2>
            <p className="text-sm text-slate-600">
              This clears your saved assessment answers, roadmap progress, streak, and chat history
              in this browser so you can start fresh.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="min-h-[44px] rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetAll();
                  setConfirmResetOpen(false);
                }}
                className="min-h-[44px] rounded-xl bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Yes, Reset Everything
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <PathPilotProvider>
      <PathPilotShell />
    </PathPilotProvider>
  );
}
