import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEMO_ANANYA_STATE, INITIAL_EMPTY_STATE } from '../data/demoState';
import { SAMPLE_OPPORTUNITIES } from '../data/opportunities';
import type {
  AppLanguage,
  AppSection,
  CareerPath,
  ChatActionProposal,
  ChatMessage,
  LearnHubData,
  NudgeItem,
  ProfileSummary,
  ReflectionEntry,
  RoadmapData,
  SkillRating,
  StudentOSState,
  WeeklyPlanData,
} from '../types/pathpilot';

const STORAGE_KEY = 'pathpilot_os_state_v1';

interface PendingDecision {
  type: 'switch_career' | 'drop_milestone';
  title: string;
  targetId: string;
  tradeOffs: string[];
  confirmLabel: string;
}

interface PathPilotContextValue {
  state: StudentOSState;
  activeSection: AppSection;
  setActiveSection: (section: AppSection) => void;
  agentDrawerOpen: boolean;
  setAgentDrawerOpen: (open: boolean) => void;
  selectedCareer: CareerPath | null;
  overallProgressPercent: number;
  roadmapProgress: { completed: number; total: number; percent: number };
  computedNudges: NudgeItem[];
  pendingDecision: PendingDecision | null;
  clearPendingDecision: () => void;
  confirmPendingDecision: () => void;
  requestCareerSwitch: (careerId: string) => void;
  requestDropMilestone: (milestoneId: string) => void;
  setStudentName: (name: string) => void;
  setLanguage: (language: AppLanguage) => void;
  loadDemoAnanya: () => void;
  resetAll: () => void;
  saveDiscoverAnswer: (questionId: string, answer: string) => void;
  applyDiscoverResults: (
    profileSummary: ProfileSummary,
    recommendedCareers: CareerPath[]
  ) => void;
  selectCareerDirect: (careerId: string) => void;
  setRoadmap: (roadmap: RoadmapData) => void;
  toggleMilestone: (milestoneId: string) => void;
  updateSkillRating: (skillName: string, currentLevel: number) => void;
  setLearnData: (data: LearnHubData) => void;
  toggleDailyTask: (taskId: string) => void;
  toggleMiniChallenge: (challengeId: string) => void;
  toggleSavedOpportunity: (oppId: string) => void;
  setWeeklyPlan: (plan: WeeklyPlanData, nudges?: NudgeItem[]) => void;
  toggleWeeklyTask: (itemId: string) => void;
  addReflection: (entry: ReflectionEntry) => void;
  appendChatMessage: (msg: ChatMessage) => void;
  updateChatMessageContent: (id: string, content: string, proposal?: ChatActionProposal) => void;
  markChatProposalConfirmed: (id: string) => void;
  buildContextSummary: () => Record<string, unknown>;
}

const PathPilotContext = createContext<PathPilotContextValue | null>(null);

function loadStoredState(): StudentOSState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<StudentOSState>;
    return {
      ...INITIAL_EMPTY_STATE,
      ...parsed,
      streak: parsed.streak ?? INITIAL_EMPTY_STATE.streak,
    };
  } catch {
    return INITIAL_EMPTY_STATE;
  }
}

export const PathPilotProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<StudentOSState>(() => loadStoredState());
  const [activeSection, setActiveSection] = useState<AppSection>('dashboard');
  const [agentDrawerOpen, setAgentDrawerOpen] = useState<boolean>(false);
  const [pendingDecision, setPendingDecision] = useState<PendingDecision | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const selectedCareer = useMemo(() => {
    if (!state.selectedCareerId) return null;
    return state.recommendedCareers.find((c) => c.id === state.selectedCareerId) ?? null;
  }, [state.recommendedCareers, state.selectedCareerId]);

  const roadmapProgress = useMemo(() => {
    if (!state.roadmap) return { completed: 0, total: 0, percent: 0 };
    const all = [
      ...state.roadmap.shortTerm,
      ...state.roadmap.mediumTerm,
      ...state.roadmap.longTerm,
    ];
    const completed = all.filter((m) => m.completed).length;
    const total = all.length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, percent };
  }, [state.roadmap]);

  const overallProgressPercent = useMemo(() => {
    let score = 0;
    if (state.profileSummary) score += 20;
    if (selectedCareer) score += 15;
    if (state.roadmap) {
      score += Math.round(roadmapProgress.percent * 0.35);
    }
    if (state.learnData) score += 15;
    if (state.completedDailyTaskIds.length > 0 || state.streak.count > 0) score += 10;
    if (state.savedOpportunityIds.length > 0 || state.weeklyPlan) score += 5;
    return Math.min(100, score);
  }, [
    state.profileSummary,
    selectedCareer,
    state.roadmap,
    roadmapProgress.percent,
    state.learnData,
    state.completedDailyTaskIds.length,
    state.streak.count,
    state.savedOpportunityIds.length,
    state.weeklyPlan,
  ]);

  const computedNudges = useMemo<NudgeItem[]>(() => {
    const dynamic: NudgeItem[] = [];

    if (!state.profileSummary) {
      return INITIAL_EMPTY_STATE.nudges;
    }

    if (state.streak.count > 0 && state.streak.count < 7) {
      const remaining = 7 - state.streak.count;
      dynamic.push({
        id: 'dyn-streak',
        title: `You’re ${remaining} day${remaining === 1 ? '' : 's'} away from a 7-day learning streak`,
        detail: 'Complete one 15–20 min task today to lock in your momentum.',
        actionLabel: 'Open Daily Plan',
        targetSection: 'learn',
        tone: 'teal',
      });
    } else if (state.streak.count === 0) {
      dynamic.push({
        id: 'dyn-start-streak',
        title: 'Start Day 1 of your learning streak today',
        detail: 'One tiny 15-minute skill step builds unstoppable Class 11 readiness.',
        actionLabel: 'Go to Learn',
        targetSection: 'learn',
        tone: 'teal',
      });
    }

    const biggestGap = [...state.skillRatings].sort(
      (a, b) => b.targetLevel - b.currentLevel - (a.targetLevel - a.currentLevel)
    )[0];
    if (biggestGap && biggestGap.targetLevel - biggestGap.currentLevel >= 2) {
      dynamic.push({
        id: 'dyn-skill-gap',
        title: `Biggest skill gap: ${biggestGap.skillName} (${biggestGap.currentLevel}/5 → ${biggestGap.targetLevel}/5)`,
        detail: 'Your free learning hub has beginner modules ready for this exact gap.',
        actionLabel: 'Close Skill Gap',
        targetSection: 'learn',
        tone: 'indigo',
      });
    }

    if (!state.roadmap && selectedCareer) {
      dynamic.push({
        id: 'dyn-roadmap',
        title: `Build your ${selectedCareer.title} roadmap`,
        detail: 'Map out your next 3 months, Class 11–12 stream, and Plan B.',
        actionLabel: 'Build Roadmap',
        targetSection: 'roadmap',
        tone: 'indigo',
      });
    } else if (state.savedOpportunityIds.length === 0) {
      dynamic.push({
        id: 'dyn-opps',
        title: 'Save 1 scholarship or competition to your plan',
        detail: 'INSPIRE-MANAK and Pragati Scholarship fit your Class 10 transition stage.',
        actionLabel: 'Browse Opportunities',
        targetSection: 'opportunities',
        tone: 'amber',
      });
    } else if (state.savedOpportunityIds.length > 0) {
      const opp = SAMPLE_OPPORTUNITIES.find((o) => o.id === state.savedOpportunityIds[0]);
      if (opp) {
        dynamic.push({
          id: 'dyn-saved-opp',
          title: `Saved opportunity reminder: ${opp.title}`,
          detail: `Typical window: ${opp.deadlinePeriod}. Add a prep step in your weekly plan.`,
          actionLabel: 'View Opportunities',
          targetSection: 'opportunities',
          tone: 'amber',
        });
      }
    }

    return dynamic.slice(0, 3);
  }, [
    state.profileSummary,
    state.streak.count,
    state.skillRatings,
    state.roadmap,
    state.savedOpportunityIds,
    selectedCareer,
  ]);

  const bumpStreakIfNeeded = (prev: StudentOSState): StudentOSState['streak'] => {
    const today = new Date().toISOString().slice(0, 10);
    if (prev.streak.lastCompletedDate === today) {
      return prev.streak;
    }
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const nextCount = prev.streak.lastCompletedDate === yesterday ? prev.streak.count + 1 : 1;
    return {
      count: Math.max(nextCount, prev.streak.count === 0 ? 1 : nextCount),
      lastCompletedDate: today,
    };
  };

  const setStudentName = useCallback((studentName: string) => {
    setState((prev) => ({ ...prev, studentName }));
  }, []);

  const setLanguage = useCallback((language: AppLanguage) => {
    setState((prev) => ({ ...prev, language }));
  }, []);

  const loadDemoAnanya = useCallback(() => {
    setState({ ...DEMO_ANANYA_STATE });
    setPendingDecision(null);
    setActiveSection('dashboard');
  }, []);

  const resetAll = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState({ ...INITIAL_EMPTY_STATE });
    setPendingDecision(null);
    setActiveSection('dashboard');
  }, []);

  const saveDiscoverAnswer = useCallback((questionId: string, answer: string) => {
    setState((prev) => ({
      ...prev,
      discoverAnswers: {
        ...prev.discoverAnswers,
        [questionId]: answer,
      },
    }));
  }, []);

  const applyDiscoverResults = useCallback(
    (profileSummary: ProfileSummary, recommendedCareers: CareerPath[]) => {
      setState((prev) => {
        const topCareer = recommendedCareers[0] ?? null;
        const initialSkills: SkillRating[] = topCareer
          ? topCareer.coreSkills.map((skill) => ({
              skillName: skill,
              currentLevel: 2,
              targetLevel: 4,
            }))
          : [];
        return {
          ...prev,
          isDemoMode: false,
          profileSummary,
          recommendedCareers,
          selectedCareerId: topCareer ? topCareer.id : null,
          roadmap: null,
          learnData: null,
          skillRatings: initialSkills,
        };
      });
    },
    []
  );

  const selectCareerDirect = useCallback((careerId: string) => {
    setState((prev) => {
      const target = prev.recommendedCareers.find((c) => c.id === careerId);
      if (!target) return prev;
      const newSkills: SkillRating[] = target.coreSkills.map((skill) => ({
        skillName: skill,
        currentLevel: 2,
        targetLevel: 4,
      }));
      return {
        ...prev,
        selectedCareerId: careerId,
        roadmap: prev.roadmap?.careerId === careerId ? prev.roadmap : null,
        learnData: prev.learnData?.careerId === careerId ? prev.learnData : null,
        skillRatings: newSkills,
      };
    });
  }, []);

  const requestCareerSwitch = useCallback(
    (careerId: string) => {
      if (!state.selectedCareerId || state.selectedCareerId === careerId) {
        selectCareerDirect(careerId);
        return;
      }
      const current = state.recommendedCareers.find((c) => c.id === state.selectedCareerId);
      const target = state.recommendedCareers.find((c) => c.id === careerId);
      if (!target) return;

      setPendingDecision({
        type: 'switch_career',
        title: `Switch main career goal to ${target.title}?`,
        targetId: careerId,
        tradeOffs: [
          `Current stream: ${current?.streamAfter10th ?? 'Current'} → New stream focus: ${target.streamAfter10th}`,
          `Entrance shift: ${target.entranceExams.slice(0, 3).join(', ')}`,
          `Good news: Your completed learning streak (${state.streak.count} days) stays intact, and we will refresh your roadmap & skill gaps for ${target.title}.`,
        ],
        confirmLabel: `Confirm Switch to ${target.title}`,
      });
    },
    [state.selectedCareerId, state.recommendedCareers, state.streak.count, selectCareerDirect]
  );

  const requestDropMilestone = useCallback(
    (milestoneId: string) => {
      if (!state.roadmap) return;
      const all = [
        ...state.roadmap.shortTerm,
        ...state.roadmap.mediumTerm,
        ...state.roadmap.longTerm,
      ];
      const milestone = all.find((m) => m.id === milestoneId);
      if (!milestone) return;

      setPendingDecision({
        type: 'drop_milestone',
        title: `Remove "${milestone.title}" from your roadmap?`,
        targetId: milestoneId,
        tradeOffs: [
          `Why it was included: ${milestone.whyItMatters}`,
          `Time saved: ${milestone.estimatedTime}`,
          'You stay in control—you can regenerate or ask PathPilot Agent for a lighter replacement anytime.',
        ],
        confirmLabel: 'Confirm Remove Milestone',
      });
    },
    [state.roadmap]
  );

  const clearPendingDecision = useCallback(() => {
    setPendingDecision(null);
  }, []);

  const confirmPendingDecision = useCallback(() => {
    if (!pendingDecision) return;
    if (pendingDecision.type === 'switch_career') {
      selectCareerDirect(pendingDecision.targetId);
    } else if (pendingDecision.type === 'drop_milestone') {
      setState((prev) => {
        if (!prev.roadmap) return prev;
        return {
          ...prev,
          roadmap: {
            ...prev.roadmap,
            shortTerm: prev.roadmap.shortTerm.filter((m) => m.id !== pendingDecision.targetId),
            mediumTerm: prev.roadmap.mediumTerm.filter((m) => m.id !== pendingDecision.targetId),
            longTerm: prev.roadmap.longTerm.filter((m) => m.id !== pendingDecision.targetId),
          },
        };
      });
    }
    setPendingDecision(null);
  }, [pendingDecision, selectCareerDirect]);

  const setRoadmap = useCallback((roadmap: RoadmapData) => {
    setState((prev) => ({ ...prev, roadmap }));
  }, []);

  const toggleMilestone = useCallback((milestoneId: string) => {
    setState((prev) => {
      if (!prev.roadmap) return prev;
      const toggleList = (list: RoadmapData['shortTerm']) =>
        list.map((m) => (m.id === milestoneId ? { ...m, completed: !m.completed } : m));
      return {
        ...prev,
        roadmap: {
          ...prev.roadmap,
          shortTerm: toggleList(prev.roadmap.shortTerm),
          mediumTerm: toggleList(prev.roadmap.mediumTerm),
          longTerm: toggleList(prev.roadmap.longTerm),
        },
      };
    });
  }, []);

  const updateSkillRating = useCallback((skillName: string, currentLevel: number) => {
    setState((prev) => ({
      ...prev,
      skillRatings: prev.skillRatings.map((s) =>
        s.skillName === skillName ? { ...s, currentLevel } : s
      ),
    }));
  }, []);

  const setLearnData = useCallback((learnData: LearnHubData) => {
    setState((prev) => ({ ...prev, learnData }));
  }, []);

  const toggleDailyTask = useCallback((taskId: string) => {
    setState((prev) => {
      const exists = prev.completedDailyTaskIds.includes(taskId);
      const nextCompleted = exists
        ? prev.completedDailyTaskIds.filter((id) => id !== taskId)
        : [...prev.completedDailyTaskIds, taskId];
      return {
        ...prev,
        completedDailyTaskIds: nextCompleted,
        streak: exists ? prev.streak : bumpStreakIfNeeded(prev),
      };
    });
  }, []);

  const toggleMiniChallenge = useCallback((challengeId: string) => {
    setState((prev) => {
      const exists = prev.completedMiniChallenges.includes(challengeId);
      const next = exists
        ? prev.completedMiniChallenges.filter((id) => id !== challengeId)
        : [...prev.completedMiniChallenges, challengeId];
      return {
        ...prev,
        completedMiniChallenges: next,
        streak: exists ? prev.streak : bumpStreakIfNeeded(prev),
      };
    });
  }, []);

  const toggleSavedOpportunity = useCallback((oppId: string) => {
    setState((prev) => {
      const exists = prev.savedOpportunityIds.includes(oppId);
      return {
        ...prev,
        savedOpportunityIds: exists
          ? prev.savedOpportunityIds.filter((id) => id !== oppId)
          : [...prev.savedOpportunityIds, oppId],
      };
    });
  }, []);

  const setWeeklyPlan = useCallback((weeklyPlan: WeeklyPlanData, nudges?: NudgeItem[]) => {
    setState((prev) => ({
      ...prev,
      weeklyPlan,
      nudges: nudges && nudges.length > 0 ? nudges : prev.nudges,
    }));
  }, []);

  const toggleWeeklyTask = useCallback((itemId: string) => {
    setState((prev) => {
      if (!prev.weeklyPlan) return prev;
      const targetItem = prev.weeklyPlan.items.find((i) => i.id === itemId);
      const wasDone = targetItem?.completed ?? false;
      return {
        ...prev,
        weeklyPlan: {
          ...prev.weeklyPlan,
          items: prev.weeklyPlan.items.map((i) =>
            i.id === itemId ? { ...i, completed: !i.completed } : i
          ),
        },
        streak: !wasDone ? bumpStreakIfNeeded(prev) : prev.streak,
      };
    });
  }, []);

  const addReflection = useCallback((entry: ReflectionEntry) => {
    setState((prev) => ({
      ...prev,
      weeklyReflections: [entry, ...prev.weeklyReflections],
    }));
  }, []);

  const appendChatMessage = useCallback((msg: ChatMessage) => {
    setState((prev) => ({
      ...prev,
      chatMessages: [...prev.chatMessages, msg],
    }));
  }, []);

  const updateChatMessageContent = useCallback(
    (id: string, content: string, proposal?: ChatActionProposal) => {
      setState((prev) => ({
        ...prev,
        chatMessages: prev.chatMessages.map((m) =>
          m.id === id ? { ...m, content, ...(proposal ? { proposal } : {}) } : m
        ),
      }));
    },
    []
  );

  const markChatProposalConfirmed = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      chatMessages: prev.chatMessages.map((m) =>
        m.id === id && m.proposal ? { ...m, proposal: { ...m.proposal, confirmed: true } } : m
      ),
    }));
  }, []);

  const buildContextSummary = useCallback(() => {
    const savedOpportunities = SAMPLE_OPPORTUNITIES.filter((o) =>
      state.savedOpportunityIds.includes(o.id)
    ).map((o) => ({ title: o.title, category: o.category, deadlinePeriod: o.deadlinePeriod }));

    return {
      studentName: state.studentName,
      stage: 'Post-Class 10 Student in India',
      language: state.language,
      profileSummary: state.profileSummary,
      chosenCareer: selectedCareer
        ? {
            id: selectedCareer.id,
            title: selectedCareer.title,
            matchPercent: selectedCareer.matchPercent,
            streamAfter10th: selectedCareer.streamAfter10th,
            entranceExams: selectedCareer.entranceExams,
          }
        : null,
      otherRecommendedCareers: state.recommendedCareers
        .filter((c) => c.id !== state.selectedCareerId)
        .map((c) => ({ id: c.id, title: c.title, matchPercent: c.matchPercent })),
      roadmapProgress,
      nextPendingMilestones: state.roadmap
        ? [
            ...state.roadmap.shortTerm,
            ...state.roadmap.mediumTerm,
            ...state.roadmap.longTerm,
          ]
            .filter((m) => !m.completed)
            .slice(0, 3)
            .map((m) => m.title)
        : [],
      skillGaps: state.skillRatings.map((s) => ({
        skill: s.skillName,
        current: s.currentLevel,
        target: s.targetLevel,
        gap: Math.max(0, s.targetLevel - s.currentLevel),
      })),
      streakDays: state.streak.count,
      completedDailyTasksCount: state.completedDailyTaskIds.length,
      savedOpportunities,
      weeklyPlanProgress: state.weeklyPlan
        ? {
            completed: state.weeklyPlan.items.filter((i) => i.completed).length,
            total: state.weeklyPlan.items.length,
          }
        : null,
      latestReflection: state.weeklyReflections[0] ?? null,
    };
  }, [state, selectedCareer, roadmapProgress]);

  const value: PathPilotContextValue = {
    state,
    activeSection,
    setActiveSection,
    agentDrawerOpen,
    setAgentDrawerOpen,
    selectedCareer,
    overallProgressPercent,
    roadmapProgress,
    computedNudges,
    pendingDecision,
    clearPendingDecision,
    confirmPendingDecision,
    requestCareerSwitch,
    requestDropMilestone,
    setStudentName,
    setLanguage,
    loadDemoAnanya,
    resetAll,
    saveDiscoverAnswer,
    applyDiscoverResults,
    selectCareerDirect,
    setRoadmap,
    toggleMilestone,
    updateSkillRating,
    setLearnData,
    toggleDailyTask,
    toggleMiniChallenge,
    toggleSavedOpportunity,
    setWeeklyPlan,
    toggleWeeklyTask,
    addReflection,
    appendChatMessage,
    updateChatMessageContent,
    markChatProposalConfirmed,
    buildContextSummary,
  };

  return <PathPilotContext.Provider value={value}>{children}</PathPilotContext.Provider>;
};

export function usePathPilot(): PathPilotContextValue {
  const ctx = useContext(PathPilotContext);
  if (!ctx) {
    throw new Error('usePathPilot must be used within PathPilotProvider');
  }
  return ctx;
}
