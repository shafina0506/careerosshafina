import type { StudentOSState } from '../types/pathpilot';

const TODAY_ISO = new Date().toISOString().slice(0, 10);

export const INITIAL_EMPTY_STATE: StudentOSState = {
  studentName: 'Ananya',
  language: 'English',
  isDemoMode: false,
  discoverAnswers: {},
  profileSummary: null,
  recommendedCareers: [],
  selectedCareerId: null,
  roadmap: null,
  skillRatings: [],
  learnData: null,
  completedDailyTaskIds: [],
  completedMiniChallenges: [],
  streak: {
    count: 0,
    lastCompletedDate: null,
  },
  savedOpportunityIds: [],
  weeklyPlan: null,
  weeklyReflections: [],
  chatMessages: [
    {
      id: 'welcome-msg',
      role: 'assistant',
      content:
        'Hi Ananya! Finishing Class 10 can feel noisy with everyone throwing streams and entrance exams at you. Start with the 9-question Discover check-in—or click "Try demo student: Ananya" above to explore a full personalized journey right away.',
      timestamp: new Date().toISOString(),
    },
  ],
  nudges: [
    {
      id: 'nudge-start',
      title: 'Start with a 3-minute Discover check-in',
      detail: 'Answer 9 quick questions about what excites you—no pressure, just clarity.',
      actionLabel: 'Start Discover',
      targetSection: 'discover',
      tone: 'indigo',
    },
    {
      id: 'nudge-demo',
      title: 'Want to preview a full Class 10 journey first?',
      detail: 'Load Ananya’s demo workspace to see roadmaps, skill radar, and weekly planning live.',
      actionLabel: 'Explore Opportunities',
      targetSection: 'opportunities',
      tone: 'teal',
    },
  ],
};

export const DEMO_ANANYA_STATE: StudentOSState = {
  studentName: 'Ananya',
  language: 'English',
  isDemoMode: true,
  discoverAnswers: {
    curiosity_spark: 'Making confusing things simple and visual',
    subjects_liked: 'Maths, Physics & Computers',
    this_or_that_1: 'Shape the Human Experience',
    this_or_that_2: 'Build-to-Learn Projects',
    natural_strength: 'Simplifying tough topics clearly',
    emerging_interest: 'Practical AI & Smart Products for India',
    india_context_state: 'CBSE · Karnataka',
    budget_family: 'Moderate budget · Prefer Govt / Scholarships',
    open_reflection:
      'I enjoy maths and coding, but I also love designing clean visuals and helping classmates understand tough topics. Everyone keeps saying do JEE blindly, and I feel torn between pure engineering and creative design.',
  },
  profileSummary: {
    headline: 'Visual-Logical Builder who bridges technology with human clarity',
    strengths: [
      'Analytical Maths & Physics foundation',
      'Simplifying complex ideas visually',
      'Hands-on project curiosity',
    ],
    interests: [
      'Human-centered AI products',
      'Interface design & visual storytelling',
      'Education & everyday India tech',
    ],
    personalityTraits: [
      'Empathetic explainer',
      'Structured yet creative',
      'Independent explorer',
    ],
    learningStyle: 'Build-to-learn through small visual prototypes paired with clear milestones',
    contextNote:
      'Karnataka CBSE Class 10 graduate balancing moderate college budget, preference for govt/scholarship-backed degrees, and a desire to blend tech with design.',
  },
  recommendedCareers: [
    {
      id: 'ai-product-ux-engineer',
      title: 'AI & Human-Centered Product Engineer',
      isEmerging: true,
      matchPercent: 93,
      whyFitsYou:
        'Combines your Maths + Computers strength with your knack for making confusing things simple and visually clear for real users in India.',
      streamAfter10th: 'MPC (Maths, Physics, Chemistry) with Computer Science elective',
      degreeOptions: [
        'B.Tech CSE / AI & Data Science (NITs, IIITs, RVCE/BMS via KCET)',
        'B.Des + Tech Minor (IIT Bombay / IIIT Delhi CSD)',
        'IIT Madras BS Data Science + BCA/B.Sc',
      ],
      entranceExams: ['KCET', 'JEE Main', 'UCEED (for B.Des at IITs)', 'COMEDK'],
      emergingAngle:
        'Companies across Bengaluru and global product teams urgently need engineers who can design trustworthy, multilingual AI interfaces—not just backend code.',
      salaryRangeIndia: {
        fresher: '₹7 – ₹14 LPA',
        fiveYears: '₹20 – ₹38 LPA',
      },
      dayInTheLife:
        'Sketching a clearer mobile screen in the morning, testing a Python/AI prototype with real students at noon, and refining performance with engineers by 5 PM.',
      coreSkills: [
        'Python Basics',
        'Visual UI & Wireframing',
        'Mathematical Thinking',
        'Web Fundamentals (HTML/CSS/JS)',
        'User Research & Communication',
      ],
      initialPlanB: 'UI/UX Designer or Frontend Engineer via B.Des / BCA',
    },
    {
      id: 'ux-design-edtech',
      title: 'UX Designer & Learning Experience Architect',
      isEmerging: true,
      matchPercent: 86,
      whyFitsYou:
        'Directly taps into your superpower of simplifying tough school concepts with diagrams and empathy, without requiring heavy JEE coaching stress.',
      streamAfter10th: 'MPC or Humanities/Commerce with Maths & Fine Arts / CS',
      degreeOptions: [
        'B.Des in Interaction Design (IIT Bombay, IIT Guwahati, NID)',
        'B.Tech CS & Design (IIIT Delhi)',
        'B.Sc Multimedia / Design + Online Portfolio',
      ],
      entranceExams: ['UCEED', 'NID DAT', 'CUET'],
      emergingAngle:
        'EdTech, fintech, and healthcare apps for Bharat need intuitive vernacular UX designers who understand Indian learners.',
      salaryRangeIndia: {
        fresher: '₹6 – ₹11 LPA',
        fiveYears: '₹16 – ₹30 LPA',
      },
      dayInTheLife:
        'Interviewing 15-year-old students on how they study on budget phones, mapping flows in Figma, and testing interactive prototypes.',
      coreSkills: [
        'Figma & Prototyping',
        'Visual Hierarchy',
        'User Interviews',
        'Information Architecture',
        'Basic HTML/CSS',
      ],
      initialPlanB: 'Digital Product Strategist or Technical Content Designer',
    },
    {
      id: 'computational-healthtech',
      title: 'HealthTech Software & Data Analyst',
      isEmerging: false,
      matchPercent: 78,
      whyFitsYou:
        'Gives you steady engineering career security in India while building tools that genuinely help doctors and families understand medical data clearly.',
      streamAfter10th: 'MPC (keep Biology optional or explore Bioinformatics electives later)',
      degreeOptions: [
        'B.E. / B.Tech in Computer Science or Biomedical Engineering',
        'B.Sc Data Science + Health Informatics',
      ],
      entranceExams: ['KCET', 'JEE Main', 'CUET'],
      emergingAngle:
        'AI diagnostics, wearable trackers, and rural tele-health dashboards are growing rapidly across Indian hospital networks.',
      salaryRangeIndia: {
        fresher: '₹6 – ₹10 LPA',
        fiveYears: '₹15 – ₹26 LPA',
      },
      dayInTheLife:
        'Cleaning clinic data in Python, building clear patient dashboards, and collaborating with clinicians to spot early trends.',
      coreSkills: [
        'Python Basics',
        'Data Visualization',
        'Statistics & Probability',
        'SQL & Databases',
        'Problem Framing',
      ],
      initialPlanB: 'Business Intelligence / Data Analyst',
    },
  ],
  selectedCareerId: 'ai-product-ux-engineer',
  roadmap: {
    careerId: 'ai-product-ux-engineer',
    shortTerm: [
      {
        id: 'st-1',
        title: 'Finalize Class 11 Stream: MPC + Computer Science',
        whyItMatters:
          'Keeps both Engineering (KCET/JEE) and Design (UCEED at IITs) open so you never lock yourself out early.',
        estimatedTime: 'Weeks 1–2',
        completed: true,
      },
      {
        id: 'st-2',
        title: 'Complete Python Core Logic & First 3 Mini Scripts',
        whyItMatters:
          'Builds coding confidence before Class 11 syllabus accelerates and powers your first portfolio project.',
        estimatedTime: 'Weeks 3–6',
        completed: true,
      },
      {
        id: 'st-3',
        title: 'Redesign 1 Confusing School App Screen in Figma',
        whyItMatters:
          'Bridges your visual intuition with product engineering—great starter piece for UCEED and GitHub.',
        estimatedTime: 'Weeks 7–10',
        completed: false,
      },
    ],
    mediumTerm: [
      {
        id: 'mt-1',
        title: 'Build Strong Class 11–12 NCERT Maths & Physics Mastery',
        whyItMatters:
          'NCERT clarity covers 70%+ of KCET and JEE Main fundamentals without burning out on coaching noise.',
        estimatedTime: 'Class 11–12 (Ongoing)',
        completed: false,
      },
      {
        id: 'mt-2',
        title: 'Practice Visual Aptitude & Sketching 45 Mins/Week for UCEED',
        whyItMatters:
          'Opens IIT B.Des and IIIT Delhi CS+Design—where creative engineers thrive.',
        estimatedTime: '12 Months',
        completed: false,
      },
      {
        id: 'mt-3',
        title: 'Ship 2 Public Projects on GitHub (with Live Demos)',
        whyItMatters:
          'Shows real initiative for hackathons, school science exhibitions, and summer fellowships.',
        estimatedTime: 'Class 11 Holidays',
        completed: false,
      },
      {
        id: 'mt-4',
        title: 'Apply for INSPIRE-MANAK & AICTE Pragati Scholarship Prep',
        whyItMatters:
          'Lowers college financial stress for your family and gives national recognition early.',
        estimatedTime: 'Class 11–12',
        completed: false,
      },
    ],
    longTerm: [
      {
        id: 'lt-1',
        title: 'Target Govt/Aided CS or CS+Design Degree (NIT/IIIT/RVCE via KCET)',
        whyItMatters:
          'High ROI with moderate tuition, strong peer community, and direct entry into product engineering.',
        estimatedTime: 'Years 1–2 of College',
        completed: false,
      },
      {
        id: 'lt-2',
        title: 'Build 1 AI + Accessibility Tool for Indian Students',
        whyItMatters:
          'Makes your resume stand out for top product internships in Bengaluru.',
        estimatedTime: 'Year 2–3',
        completed: false,
      },
      {
        id: 'lt-3',
        title: 'Complete Summer Product Engineering Internship',
        whyItMatters:
          'Converts classroom theory into real production experience and mentorship.',
        estimatedTime: 'Year 3 Summer',
        completed: false,
      },
      {
        id: 'lt-4',
        title: 'Graduate into AI Product Engineer / Design Engineer Role',
        whyItMatters:
          'Combines coding, AI workflows, and user empathy—the sweet spot you discovered in Class 10.',
        estimatedTime: 'Year 4',
        completed: false,
      },
    ],
    alternativePathways: [
      {
        title: '3-Year Polytechnic Diploma in CS → B.Tech Lateral Entry',
        pathwaySteps:
          'Join a Karnataka Govt Polytechnic Diploma in Computer Science right after Class 10, graduate with hands-on labs at low fee, then enter 2nd-year B.Tech via DCET.',
        whoItSuits:
          'Ideal if you prefer practical lab learning over Class 11–12 board/CET pressure or want minimal fees.',
      },
      {
        title: 'MEC / Commerce with Maths → BCA + Design Portfolio',
        pathwaySteps:
          'Take Maths + Economics + CS in Class 11–12, pursue BCA or B.Sc Computer Science at a reputed college, and specialize in UI/Frontend + AI apps.',
        whoItSuits:
          'Great if Physics & Chemistry feel draining while you still love coding, design, and tech products.',
      },
    ],
    planB: {
      careerTitle: 'UX Engineer / EdTech Product Designer',
      whySafeBackup:
        'Uses the exact same visual wireframing, frontend HTML/CSS/JS, and user-empathy skills with zero wasted effort.',
      sharedFoundation:
        'Maths + Computer Science in Class 11–12 plus your GitHub & Figma starter projects.',
    },
  },
  skillRatings: [
    { skillName: 'Python Basics', currentLevel: 2, targetLevel: 4 },
    { skillName: 'Visual UI & Wireframing', currentLevel: 3, targetLevel: 4 },
    { skillName: 'Mathematical Thinking', currentLevel: 3, targetLevel: 5 },
    { skillName: 'Web Fundamentals (HTML/CSS/JS)', currentLevel: 1, targetLevel: 4 },
    { skillName: 'User Research & Communication', currentLevel: 4, targetLevel: 4 },
  ],
  learnData: {
    careerId: 'ai-product-ux-engineer',
    resources: [
      {
        skillName: 'Web Fundamentals (HTML/CSS/JS)',
        platform: 'freeCodeCamp',
        title: 'Responsive Web Design & Interactive Basics',
        url: 'https://www.freecodecamp.org/learn/',
        whyGood: '100% free interactive browser lessons—you build real pages in 30-minute sessions.',
        costNote: 'Completely Free',
      },
      {
        skillName: 'Python Basics',
        platform: 'Harvard CS50',
        title: 'CS50P: Introduction to Programming with Python',
        url: 'https://cs50.harvard.edu/x/',
        whyGood: 'Crystal-clear visual explanations and fun beginner problem sets without heavy jargon.',
        costNote: 'Free to learn online',
      },
      {
        skillName: 'Mathematical Thinking',
        platform: 'Khan Academy',
        title: 'Class 11 Algebra, Functions & Coordinate Geometry Bridge',
        url: 'https://www.khanacademy.org/',
        whyGood: 'Visualizes graphs and functions intuitively before Class 11 NCERT chapters begin.',
        costNote: 'Completely Free',
      },
      {
        skillName: 'Visual UI & Wireframing',
        platform: 'YouTube',
        title: 'Figma UI Design Basics for Beginners',
        url: 'https://www.youtube.com/results?search_query=Figma+UI+design+basics+for+beginners',
        whyGood: 'Fast hands-on walkthroughs to turn notebook sketches into clickable mobile prototypes.',
        costNote: 'Free (Figma Starter is free for students)',
      },
      {
        skillName: 'Python Basics',
        platform: 'NPTEL',
        title: 'NPTEL / IIT Madras School Connect: Joy of Computing',
        url: 'https://nptel.ac.in/',
        whyGood: 'Designed by IIT professors specifically for Indian students building real intuition.',
        costNote: 'Free lectures',
      },
    ],
    dailyPlan: {
      durationLabel: '45 mins/day',
      tasks: [
        {
          id: 'dt-1',
          title: 'Build 1 flexbox card layout in freeCodeCamp Web Design',
          durationMinutes: 20,
          skillTag: 'Web Fundamentals',
        },
        {
          id: 'dt-2',
          title: 'Solve 2 Python list/dictionary logic exercises',
          durationMinutes: 15,
          skillTag: 'Python Basics',
        },
        {
          id: 'dt-3',
          title: 'Sketch 1 mobile screen wireframe in your notebook',
          durationMinutes: 10,
          skillTag: 'Visual UI',
        },
      ],
      miniChallenge: {
        id: 'mc-today',
        title: '5-Minute UX Critic Challenge',
        prompt:
          'Open any Indian train/bus booking or school portal screen on your phone. Write down 2 confusing buttons and sketch a cleaner 3-step layout on paper.',
        hint: 'Focus on what a first-time user needs to tap first—keep labels plain and spacious.',
      },
    },
    projectIdeas: [
      {
        id: 'proj-1',
        title: 'Class 10 NCERT Formula Visual Flashcard Deck',
        goal: 'Turn dry Maths & Science formulas into interactive visual cards with quick self-check examples.',
        steps: [
          'Pick 10 tricky Physics/Maths formulas from Class 10.',
          'Sketch a clean card layout showing "When to use it" + 1 real-life example.',
          'Code the flip-card interface using HTML, CSS, and simple JavaScript.',
          'Test it with 2 classmates and refine anything confusing.',
        ],
        tools: ['HTML/CSS/JS', 'Figma (Free)', 'GitHub Pages'],
        timeNeeded: '2 weekends (6–8 hours)',
        githubShowcaseTip:
          'Add before/after screenshots of your card layout in README.md and mention feedback from 2 classmates.',
      },
      {
        id: 'proj-2',
        title: 'Local Language Study Timer & Focus Companion',
        goal: 'Build a distraction-free Pomodoro study timer with gentle English/Kannada/Hindi encouragement cues.',
        steps: [
          'Design a calm timer interface with 25-min study / 5-min break presets.',
          'Build the countdown logic in JavaScript or Python.',
          'Add a simple "what I finished" log saved in localStorage.',
          'Publish it live and share the link in your bio.',
        ],
        tools: ['HTML/CSS/JS', 'VS Code', 'GitHub'],
        timeNeeded: '1 weekend (4–5 hours)',
        githubShowcaseTip:
          'Record a 20-second GIF of the timer working and explain why Indian students need calm study tools.',
      },
      {
        id: 'proj-3',
        title: 'KCET & Scholarship Deadline Tracker Sheet + Mini Web View',
        goal: 'Organize key Indian post-10th scholarships and exams in one clean searchable mini-site.',
        steps: [
          'Collect 6 verified scholarships/olympiads (like INSPIRE, Pragati, IOQM).',
          'Store them in a clean JSON file with eligibility and month.',
          'Display filterable cards in a responsive webpage.',
          'Document how you verified official government domains.',
        ],
        tools: ['JSON', 'HTML/Tailwind', 'GitHub Pages'],
        timeNeeded: '1–2 weekends (5 hours)',
        githubShowcaseTip:
          'Highlight your data accuracy checklist and mobile responsiveness in your README.',
      },
    ],
  },
  completedDailyTaskIds: ['dt-1'],
  completedMiniChallenges: [],
  streak: {
    count: 5,
    lastCompletedDate: TODAY_ISO,
  },
  savedOpportunityIds: ['opp-inspire-manak', 'opp-pragati-scholarship'],
  weeklyPlan: {
    generatedAt: TODAY_ISO,
    summary:
      'This week keeps your 5-day streak alive while closing your biggest gap (Web Fundamentals) and moving your NCERT Flashcard project forward.',
    items: [
      {
        id: 'wp-1',
        dayLabel: 'Mon',
        focusType: 'Learn',
        title: 'Finish 2 HTML/CSS layout lessons on freeCodeCamp',
        duration: '35 mins',
        completed: true,
      },
      {
        id: 'wp-2',
        dayLabel: 'Tue',
        focusType: 'Learn',
        title: 'Practice 3 Python loops & functions problems',
        duration: '30 mins',
        completed: true,
      },
      {
        id: 'wp-3',
        dayLabel: 'Wed',
        focusType: 'Project',
        title: 'Sketch 3 screens for your NCERT Formula Flashcard Deck',
        duration: '40 mins',
        completed: false,
      },
      {
        id: 'wp-4',
        dayLabel: 'Thu',
        focusType: 'Roadmap',
        title: 'Review Class 11 MPC + CS subject syllabus overview',
        duration: '30 mins',
        completed: false,
      },
      {
        id: 'wp-5',
        dayLabel: 'Fri',
        focusType: 'Learn',
        title: 'Watch 1 Khan Academy Class 11 Functions bridge video',
        duration: '35 mins',
        completed: false,
      },
      {
        id: 'wp-6',
        dayLabel: 'Sat',
        focusType: 'Project',
        title: 'Code the interactive flip-card HTML/CSS prototype',
        duration: '60 mins',
        completed: false,
      },
      {
        id: 'wp-7',
        dayLabel: 'Sun',
        focusType: 'Opportunity',
        title: 'Draft a 1-paragraph idea note for INSPIRE-MANAK school nomination',
        duration: '30 mins',
        completed: false,
      },
    ],
  },
  weeklyReflections: [
    {
      id: 'ref-1',
      date: TODAY_ISO,
      howItWent: 'Completed my Python basics scripts and kept up a 5-day streak!',
      whatFeltHard: 'CSS positioning still feels tricky when resizing for phones.',
      whatsExciting: 'Sketching the NCERT flashcard layout made me excited to code it.',
      agentSummary:
        'Shifted this week toward visual HTML/CSS flexbox practice and kept heavy theory light so your confidence grows fast.',
    },
  ],
  chatMessages: [
    {
      id: 'demo-msg-1',
      role: 'assistant',
      content:
        'Hey Ananya! You have a strong 5-day streak going—just 2 more days to hit 7. Since Web Fundamentals (1/5 → 4/5) is your biggest skill gap right now, want to focus today’s 35 minutes on your NCERT Flashcard layout?',
      timestamp: TODAY_ISO,
    },
  ],
  nudges: [
    {
      id: 'nudge-streak',
      title: 'You’re 2 days away from a 7-day learning streak',
      detail: 'Finish 1 more daily task today to keep your momentum steady.',
      actionLabel: 'Open Daily Plan',
      targetSection: 'learn',
      tone: 'teal',
    },
    {
      id: 'nudge-gap',
      title: 'Close your biggest gap: Web Fundamentals (1/5 → 4/5)',
      detail: 'Two short HTML/CSS sessions will unlock your NCERT Flashcard project.',
      actionLabel: 'View Skill Gaps',
      targetSection: 'learn',
      tone: 'indigo',
    },
  ],
};
