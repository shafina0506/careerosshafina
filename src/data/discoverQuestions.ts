import type { DiscoverQuestion } from '../types/pathpilot';

export const DISCOVER_QUESTIONS: DiscoverQuestion[] = [
  {
    id: 'curiosity_spark',
    stepLabel: 'Interests',
    prompt: 'On a free Sunday afternoon, what kind of problem pulls you in without anyone asking?',
    helperText: 'Pick the closest fit — there is no right or wrong answer.',
    type: 'choice',
    options: [
      {
        value: 'Designing apps, posters, or making confusing things easy for people to use',
        label: 'Making confusing things simple and visual',
        detail: 'Apps, posters, diagrams, or fixing clunky everyday tools',
      },
      {
        value: 'Figuring out how logic puzzles, code, or machines work under the hood',
        label: 'Cracking logic puzzles or building mini systems',
        detail: 'Patterns, coding, electronics, or troubleshooting',
      },
      {
        value: 'Understanding living things, health, psychology, or climate solutions',
        label: 'Exploring health, nature, or human behaviour',
        detail: 'Biology, medicine, sustainability, or helping people thrive',
      },
      {
        value: 'Organizing events, comparing prices, debating ideas, or running small initiatives',
        label: 'Leading projects, numbers, and persuading people',
        detail: 'Business ideas, finance, storytelling, or law',
      },
    ],
  },
  {
    id: 'subjects_liked',
    stepLabel: 'School Subjects',
    prompt: 'Looking back at Class 9 and 10, which subject combination felt most rewarding?',
    helperText: 'Think about what clicked naturally, not just marks.',
    type: 'choice',
    options: [
      {
        value: 'Maths + Computer Applications / Science (especially Physics & logic)',
        label: 'Maths, Physics & Computers',
        detail: 'Problem solving, formulas, and structured thinking',
      },
      {
        value: 'Biology + Chemistry + Environmental Studies',
        label: 'Biology, Chemistry & Life Sciences',
        detail: 'Labs, human body, genetics, or ecology',
      },
      {
        value: 'Maths + Economics / Social Studies / Business concepts',
        label: 'Maths, Economics & Real-World Systems',
        detail: 'How markets, data, and societies work',
      },
      {
        value: 'English, Art/Design, History & Social Science',
        label: 'Languages, Design & Humanities',
        detail: 'Writing, visual expression, and understanding society',
      },
    ],
  },
  {
    id: 'this_or_that_1',
    stepLabel: 'Work Style',
    prompt: 'This or That: Would you rather build the tool or design how humans experience it?',
    helperText: 'Helps us balance technical depth vs. human-centered creativity.',
    type: 'this_or_that',
    options: [
      {
        value: 'Build the underlying engine — write logic, analyze data, make systems fast and accurate',
        label: 'Build the Engine',
        detail: 'Algorithms, data, lab experiments, or core engineering',
      },
      {
        value: 'Bridge tech and people — shape interfaces, explain ideas clearly, solve real user pain',
        label: 'Shape the Human Experience',
        detail: 'Product thinking, UX, research, or creative technology',
      },
    ],
  },
  {
    id: 'this_or_that_2',
    stepLabel: 'Pace & Routine',
    prompt: 'This or That: Clear exam syllabus or open-ended project exploration?',
    helperText: 'Both paths work in India — knowing your comfort guides exam strategy.',
    type: 'this_or_that',
    options: [
      {
        value: 'Structured milestones with clear targets, mock tests, and measurable ranks',
        label: 'Structured Syllabus & Targets',
        detail: 'Clear chapters, practice sets, and defined benchmarks',
      },
      {
        value: 'Hands-on mini projects where I learn concepts while creating something real',
        label: 'Build-to-Learn Projects',
        detail: 'Experimenting, tinkering, and learning by doing',
      },
    ],
  },
  {
    id: 'natural_strength',
    stepLabel: 'Strengths',
    prompt: 'When friends or teachers come to you for help, what is it usually for?',
    helperText: 'Your natural superpower often shows up in everyday moments.',
    type: 'choice',
    options: [
      {
        value: 'Explaining tough concepts simply with diagrams or step-by-step notes',
        label: 'Simplifying tough topics clearly',
      },
      {
        value: 'Spotting mistakes, debugging formulas, or organizing messy work',
        label: 'Spotting patterns & fixing errors',
      },
      {
        value: 'Coming up with fresh ideas for school exhibitions or presentations',
        label: 'Creative ideas & visual polish',
      },
      {
        value: 'Staying calm, coordinating people, and getting tasks finished on time',
        label: 'Coordinating teams & getting things done',
      },
    ],
  },
  {
    id: 'emerging_interest',
    stepLabel: 'Future World',
    prompt: 'Which modern challenge sounds most exciting to work on over the next 10 years?',
    helperText: 'India is creating new roles across tech, climate, and healthcare.',
    type: 'choice',
    options: [
      {
        value: 'AI tools that help Indian students, farmers, or doctors in local languages',
        label: 'Practical AI & Smart Products for India',
      },
      {
        value: 'Clean energy, EVs, smart cities, or robotics & IoT hardware',
        label: 'Climate Tech, Robotics & Hardware',
      },
      {
        value: 'Digital privacy, cybersecurity, and keeping financial systems safe',
        label: 'Cybersecurity & Trust Systems',
      },
      {
        value: 'Biotech, wearable health sensors, and affordable diagnostics',
        label: 'HealthTech & Computational Biology',
      },
    ],
  },
  {
    id: 'india_context_state',
    stepLabel: 'Your Context',
    prompt: 'Which board and state are you studying in right now?',
    helperText: 'State CETs, quotas, and scholarship rules vary across India.',
    type: 'choice',
    options: [
      { value: 'CBSE — Karnataka (Bengaluru / Tier-1 or Tier-2 city)', label: 'CBSE · Karnataka' },
      { value: 'CBSE / ICSE — Maharashtra, Delhi NCR, or Telangana', label: 'CBSE/ICSE · MH / Delhi / TS' },
      { value: 'State Board (PUC / Intermediate / HSC) — South or West India', label: 'State Board · South / West' },
      { value: 'CBSE / State Board — North, East, or Central India', label: 'CBSE / State · North / East' },
    ],
  },
  {
    id: 'budget_family',
    stepLabel: 'Budget & Family',
    prompt: 'What is your family’s realistic preference for college budget & Class 11–12 pressure?',
    helperText: 'Honest constraints help us suggest government colleges, scholarships, and backup routes.',
    type: 'choice',
    options: [
      {
        value: 'Moderate budget — prefer strong government colleges, state CETs, or scholarship-backed private options; parents value job stability',
        label: 'Moderate budget · Prefer Govt / Scholarships',
        detail: 'Low-fee degrees, strong ROI, steady family reassurance',
      },
      {
        value: 'Low / tight budget — need free learning, scholarships, or diploma-to-degree pathways',
        label: 'Tight budget · Scholarships or Diploma route',
        detail: 'Zero-cost prep, NSP/state scholarships, polytechnic options',
      },
      {
        value: 'Flexible budget — open to top private universities or design/liberal-arts colleges too',
        label: 'Flexible budget · Open to private/design institutes',
        detail: 'IITs/NITs plus NID, Ashoka, IIITs, or private universities',
      },
    ],
  },
  {
    id: 'open_reflection',
    stepLabel: 'Your Voice',
    prompt: 'In your own words: What scares or confuses you most about picking a stream right now?',
    helperText: 'Speak openly — your mentor uses this to personalize every recommendation.',
    type: 'open',
    placeholder:
      'Example: I enjoy both science and creative design, and everyone around me only talks about JEE or NEET. I worry about picking the wrong stream and getting stuck...',
  },
];
