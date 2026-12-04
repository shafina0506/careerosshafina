export type AppLanguage = 'English' | 'Hindi' | 'Telugu';

export type AppSection =
  | 'dashboard'
  | 'discover'
  | 'roadmap'
  | 'learn'
  | 'opportunities'
  | 'agent';

export interface DiscoverQuestion {
  id: string;
  stepLabel: string;
  prompt: string;
  helperText: string;
  type: 'choice' | 'this_or_that' | 'open';
  options?: {
    value: string;
    label: string;
    detail?: string;
  }[];
  placeholder?: string;
}

export interface ProfileSummary {
  headline: string;
  strengths: string[];
  interests: string[];
  personalityTraits: string[];
  learningStyle: string;
  contextNote: string;
}

export interface CareerPath {
  id: string;
  title: string;
  isEmerging: boolean;
  matchPercent: number;
  whyFitsYou: string;
  streamAfter10th: string;
  degreeOptions: string[];
  entranceExams: string[];
  emergingAngle: string;
  salaryRangeIndia: {
    fresher: string;
    fiveYears: string;
  };
  dayInTheLife: string;
  coreSkills: string[];
  initialPlanB: string;
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  whyItMatters: string;
  estimatedTime: string;
  completed: boolean;
}

export interface AlternativePathway {
  title: string;
  pathwaySteps: string;
  whoItSuits: string;
}

export interface RoadmapData {
  careerId: string;
  shortTerm: RoadmapMilestone[];
  mediumTerm: RoadmapMilestone[];
  longTerm: RoadmapMilestone[];
  alternativePathways: AlternativePathway[];
  planB: {
    careerTitle: string;
    whySafeBackup: string;
    sharedFoundation: string;
  };
  agentAdaptationNote?: string;
}

export interface SkillRating {
  skillName: string;
  currentLevel: number; // 1-5
  targetLevel: number; // 1-5
}

export interface LearningResource {
  skillName: string;
  platform: string;
  title: string;
  url: string;
  whyGood: string;
  costNote: string;
}

export interface DailyTaskItem {
  id: string;
  title: string;
  durationMinutes: number;
  skillTag: string;
}

export interface ProjectIdea {
  id: string;
  title: string;
  goal: string;
  steps: string[];
  tools: string[];
  timeNeeded: string;
  githubShowcaseTip: string;
}

export interface LearnHubData {
  careerId: string;
  resources: LearningResource[];
  dailyPlan: {
    durationLabel: string;
    tasks: DailyTaskItem[];
    miniChallenge: {
      id: string;
      title: string;
      prompt: string;
      hint: string;
    };
  };
  projectIdeas: ProjectIdea[];
}

export type OpportunityCategory =
  | 'Hackathon'
  | 'Olympiad'
  | 'Scholarship'
  | 'Coding Contest'
  | 'Workshop'
  | 'Internship';

export interface OpportunityItem {
  id: string;
  title: string;
  organizer: string;
  category: OpportunityCategory;
  eligibility: string;
  deadlinePeriod: string;
  whyFitsYou: string;
  officialDomain: string;
  relevantStreams: string[];
  level: string;
}

export interface WeeklyActionItem {
  id: string;
  dayLabel: string;
  focusType: 'Learn' | 'Project' | 'Opportunity' | 'Roadmap';
  title: string;
  duration: string;
  completed: boolean;
}

export interface WeeklyPlanData {
  generatedAt: string;
  summary: string;
  items: WeeklyActionItem[];
}

export interface NudgeItem {
  id: string;
  title: string;
  detail: string;
  actionLabel: string;
  targetSection: AppSection;
  tone: 'indigo' | 'teal' | 'amber';
}

export interface ReflectionEntry {
  id: string;
  date: string;
  howItWent: string;
  whatFeltHard: string;
  whatsExciting: string;
  agentSummary: string;
}

export interface ChatActionProposal {
  type: 'switch_career' | 'drop_milestone';
  label: string;
  tradeOffSummary: string;
  targetId: string;
  confirmed?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  proposal?: ChatActionProposal;
}

export interface StudentOSState {
  studentName: string;
  language: AppLanguage;
  isDemoMode: boolean;
  discoverAnswers: Record<string, string>;
  profileSummary: ProfileSummary | null;
  recommendedCareers: CareerPath[];
  selectedCareerId: string | null;
  roadmap: RoadmapData | null;
  skillRatings: SkillRating[];
  learnData: LearnHubData | null;
  completedDailyTaskIds: string[];
  completedMiniChallenges: string[];
  streak: {
    count: number;
    lastCompletedDate: string | null;
  };
  savedOpportunityIds: string[];
  weeklyPlan: WeeklyPlanData | null;
  weeklyReflections: ReflectionEntry[];
  chatMessages: ChatMessage[];
  nudges: NudgeItem[];
}
