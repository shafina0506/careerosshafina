import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const MODEL_NAME = 'gemini-4-hydrogen';

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.'
    );
    (err as Error & { statusCode?: number }).statusCode = 503;
    throw err;
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getPersonaInstruction(language: string): string {
  const langClause =
    language === 'Hindi'
      ? 'Respond in warm, natural Hinglish/Hindi (Devanagari script with familiar English academic terms like MPC, B.Tech, JEE, Python kept clear).'
      : language === 'Telugu'
        ? 'Respond in clear, encouraging Telugu script with familiar Indian academic terms like MPC, BiPC, B.Tech, Python kept clear.'
        : 'Respond in warm, plain, encouraging English tailored to an Indian Class 10–12 student.';

  return [
    'You are PathPilot, a warm, honest, encouraging senior mentor guiding Indian school students (especially Class 10 graduates like Ananya) from career confusion to career clarity.',
    'Ground every recommendation in the real Indian education ecosystem: CBSE/ICSE/State boards, post-10th streams (MPC, BiPC, MEC, CEC, HEC, Humanities, Polytechnic Diploma), Indian entrance exams (JEE Main, NEET, CUET, NID DAT, UCEED, CLAT, NATA, state CETs like KCET/MHT-CET/EAPCET), realistic Indian college fee contexts, and scholarships (NSP, INSPIRE, Pragati, KVPY-successor schemes).',
    'Never invent fake universities, fake competitions, fake URLs, or unrealistic overnight salary promises. If something varies by state or admission cycle, state that uncertainty honestly.',
    'Do not act like a job portal or generic chatbot. Speak directly to the student as a steady mentor who remembers their journey.',
    langClause,
  ].join(' ');
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const msg = error instanceof Error ? error.message : String(error);
      const isAuthError =
        msg.includes('API_KEY_INVALID') ||
        msg.includes('PERMISSION_DENIED') ||
        msg.includes('not configured');
      if (isAuthError || attempt === maxAttempts) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, 400 * Math.pow(2, attempt - 1)));
    }
  }
  throw lastError;
}

function parseJsonSafely<T>(raw: string | undefined, fallbackDescription: string): T {
  if (!raw) {
    throw new Error(`Empty JSON response while generating ${fallbackDescription}.`);
  }
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(cleaned) as T;
}

const TRUSTED_PLATFORM_URLS: Record<string, (query: string) => string> = {
  youtube: (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`,
  nptel: () => 'https://nptel.ac.in/',
  swayam: () => 'https://swayam.gov.in/',
  coursera: (q) =>
    `https://www.coursera.org/search?query=${encodeURIComponent(q)}`,
  freecodecamp: () => 'https://www.freecodecamp.org/learn/',
  'khan academy': () => 'https://www.khanacademy.org/',
  cisco: () => 'https://skillsforall.com/',
  'cisco skillsforall': () => 'https://skillsforall.com/',
  google: () => 'https://skillshop.withgoogle.com/',
  'google skillshop': () => 'https://skillshop.withgoogle.com/',
  mit: () => 'https://ocw.mit.edu/',
  cs50: () => 'https://cs50.harvard.edu/x/',
  ncert: () => 'https://ncert.textbook.nic.in/',
};

function sanitizeResourceUrl(platform: string, title: string, rawUrl: string): string {
  const normalized = platform.toLowerCase();
  for (const [key, builder] of Object.entries(TRUSTED_PLATFORM_URLS)) {
    if (normalized.includes(key)) {
      return builder(`${title} tutorial for beginners`);
    }
  }
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'https:' && parsed.pathname === '/') {
      return parsed.toString();
    }
  } catch {
    // Fallback to YouTube search if URL is malformed
  }
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(`${platform} ${title}`)}`;
}

export async function generateDiscoverMatches(payload: {
  studentName: string;
  language: string;
  answers: Record<string, string>;
}) {
  const ai = getClient();
  const prompt = `
Analyze this Class 10 Indian student's discovery assessment and generate their personalized student profile and top 3 career path recommendations.

Student Name: ${payload.studentName}
Assessment Answers:
${Object.entries(payload.answers)
  .map(([k, v]) => `- ${k}: ${v}`)
  .join('\n')}

Requirements:
1. Build an encouraging, insightful profileSummary reflecting their exact answers (interests, strengths, state/budget/family context).
2. Recommend exactly 3 career paths tailored to them. Include at least 1 emerging career (e.g., AI/ML, Cybersecurity, IoT, Robotics, UX Engineering, Climate Tech, Computational Biology) when it genuinely fits their answers.
3. For each career path, give realistic Indian post-Class-10 streams (e.g., MPC, BiPC, MEC, CEC, Humanities with Maths, or Polytechnic Diploma), realistic Indian degrees, real Indian entrance exams, realistic Indian fresher vs 5-year salary ranges in INR LPA, a vivid "day in the life" sentence, 4-5 core skills to track, and an initial Plan B.
4. Match percentages should be realistic and distinct (e.g., 91, 85, 79).
`;

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: getPersonaInstruction(payload.language),
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            profileSummary: {
              type: Type.OBJECT,
              properties: {
                headline: { type: Type.STRING },
                strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                interests: { type: Type.ARRAY, items: { type: Type.STRING } },
                personalityTraits: { type: Type.ARRAY, items: { type: Type.STRING } },
                learningStyle: { type: Type.STRING },
                contextNote: { type: Type.STRING },
              },
              required: [
                'headline',
                'strengths',
                'interests',
                'personalityTraits',
                'learningStyle',
                'contextNote',
              ],
            },
            recommendedCareers: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  isEmerging: { type: Type.BOOLEAN },
                  matchPercent: { type: Type.INTEGER },
                  whyFitsYou: { type: Type.STRING },
                  streamAfter10th: { type: Type.STRING },
                  degreeOptions: { type: Type.ARRAY, items: { type: Type.STRING } },
                  entranceExams: { type: Type.ARRAY, items: { type: Type.STRING } },
                  emergingAngle: { type: Type.STRING },
                  salaryRangeIndia: {
                    type: Type.OBJECT,
                    properties: {
                      fresher: { type: Type.STRING },
                      fiveYears: { type: Type.STRING },
                    },
                    required: ['fresher', 'fiveYears'],
                  },
                  dayInTheLife: { type: Type.STRING },
                  coreSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                  initialPlanB: { type: Type.STRING },
                },
                required: [
                  'id',
                  'title',
                  'isEmerging',
                  'matchPercent',
                  'whyFitsYou',
                  'streamAfter10th',
                  'degreeOptions',
                  'entranceExams',
                  'emergingAngle',
                  'salaryRangeIndia',
                  'dayInTheLife',
                  'coreSkills',
                  'initialPlanB',
                ],
              },
            },
          },
          required: ['profileSummary', 'recommendedCareers'],
        },
      },
    });

    const parsed = parseJsonSafely<{
      profileSummary: Record<string, unknown>;
      recommendedCareers: Array<Record<string, unknown>>;
    }>(response.text, 'career discovery');
    return parsed;
  });
}

export async function generateCareerRoadmap(payload: {
  studentName: string;
  language: string;
  career: Record<string, unknown>;
  profileSummary: Record<string, unknown> | null;
  answers: Record<string, string>;
  reflection?: {
    howItWent: string;
    whatFeltHard: string;
    whatsExciting: string;
  };
  existingCompletedTitles?: string[];
}) {
  const ai = getClient();
  const prompt = `
Create a personalized step-by-step career roadmap for ${payload.studentName} (just finished Class 10 in India) targeting:
Career: ${JSON.stringify(payload.career)}
Student Context: ${JSON.stringify(payload.profileSummary ?? payload.answers)}
${
  payload.reflection
    ? `Weekly Check-in Reflection to adapt the roadmap:
- How it went: ${payload.reflection.howItWent}
- What felt hard: ${payload.reflection.whatFeltHard}
- What feels exciting: ${payload.reflection.whatsExciting}
Already completed milestones (keep their spirit or mark progress cleanly): ${JSON.stringify(payload.existingCompletedTitles ?? [])}`
    : ''
}

Requirements:
1. shortTerm (next 3 months after Class 10): 3 concrete milestones (e.g., stream/subject bridge, foundational skill, mini portfolio start).
2. mediumTerm (Class 11-12 / next 1-2 years): 4 concrete milestones (board prep, entrance prep, projects, olympiads/competitions).
3. longTerm (degree, internships, first job in India): 4 concrete milestones.
4. alternativePathways: 2 realistic alternative Indian pathways (e.g., 3-year Polytechnic Diploma + B.Tech lateral entry, or a different Class 11-12 stream / B.Sc + MCA route) showing how budget or stream changes still reach this career.
5. planB: A thoughtful adjacent backup career sharing the same Class 11-12 foundation.
${payload.reflection ? '6. Include agentAdaptationNote summarizing how you adjusted the pace or emphasis based on her reflection.' : ''}
`;

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: getPersonaInstruction(payload.language),
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            shortTerm: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  whyItMatters: { type: Type.STRING },
                  estimatedTime: { type: Type.STRING },
                },
                required: ['id', 'title', 'whyItMatters', 'estimatedTime'],
              },
            },
            mediumTerm: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  whyItMatters: { type: Type.STRING },
                  estimatedTime: { type: Type.STRING },
                },
                required: ['id', 'title', 'whyItMatters', 'estimatedTime'],
              },
            },
            longTerm: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  whyItMatters: { type: Type.STRING },
                  estimatedTime: { type: Type.STRING },
                },
                required: ['id', 'title', 'whyItMatters', 'estimatedTime'],
              },
            },
            alternativePathways: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  pathwaySteps: { type: Type.STRING },
                  whoItSuits: { type: Type.STRING },
                },
                required: ['title', 'pathwaySteps', 'whoItSuits'],
              },
            },
            planB: {
              type: Type.OBJECT,
              properties: {
                careerTitle: { type: Type.STRING },
                whySafeBackup: { type: Type.STRING },
                sharedFoundation: { type: Type.STRING },
              },
              required: ['careerTitle', 'whySafeBackup', 'sharedFoundation'],
            },
            agentAdaptationNote: { type: Type.STRING },
          },
          required: ['shortTerm', 'mediumTerm', 'longTerm', 'alternativePathways', 'planB'],
        },
      },
    });

    const parsed = parseJsonSafely<{
      shortTerm: Array<{ id: string; title: string; whyItMatters: string; estimatedTime: string }>;
      mediumTerm: Array<{ id: string; title: string; whyItMatters: string; estimatedTime: string }>;
      longTerm: Array<{ id: string; title: string; whyItMatters: string; estimatedTime: string }>;
      alternativePathways: Array<Record<string, string>>;
      planB: Record<string, string>;
      agentAdaptationNote?: string;
    }>(response.text, 'roadmap');

    const completedSet = new Set(payload.existingCompletedTitles ?? []);
    const attachCompletion = (
      items: Array<{ id: string; title: string; whyItMatters: string; estimatedTime: string }>
    ) =>
      items.map((item, idx) => ({
        ...item,
        id: item.id || `ms-${idx + 1}`,
        completed: completedSet.has(item.title),
      }));

    return {
      careerId: String(payload.career.id ?? ''),
      shortTerm: attachCompletion(parsed.shortTerm),
      mediumTerm: attachCompletion(parsed.mediumTerm),
      longTerm: attachCompletion(parsed.longTerm),
      alternativePathways: parsed.alternativePathways,
      planB: parsed.planB,
      agentAdaptationNote: parsed.agentAdaptationNote,
    };
  });
}

export async function generateLearnPlan(payload: {
  studentName: string;
  language: string;
  career: Record<string, unknown>;
  skillRatings: Array<{ skillName: string; currentLevel: number; targetLevel: number }>;
  profileSummary: Record<string, unknown> | null;
}) {
  const ai = getClient();
  const prompt = `
Design a personalized free learning & project hub for ${payload.studentName} targeting ${String(payload.career.title ?? '')}.
Current self-rated skill gaps (scale 1 to 5):
${payload.skillRatings
  .map(
    (s) =>
      `- ${s.skillName}: current ${s.currentLevel}/5, target ${s.targetLevel}/5 (gap: ${Math.max(0, s.targetLevel - s.currentLevel)})`
  )
  .join('\n')}
Student Interests/Profile: ${JSON.stringify(payload.profileSummary ?? {})}

Requirements:
1. resources: Suggest 4–6 FREE, beginner-friendly resources specifically closing the biggest skill gaps. Use ONLY well-known real platforms: YouTube, NPTEL, Coursera (mention "Free via Audit / Financial Aid"), freeCodeCamp, Khan Academy, Cisco SkillsForAll, Google Skillshop, MIT OpenCourseWare, or Harvard CS50. Use main site URLs (like https://nptel.ac.in/, https://www.freecodecamp.org/learn/, https://www.khanacademy.org/) or search queries—never invent fake deep URLs.
2. dailyPlan: A realistic 45-minute daily learning plan for a Class 10 graduate with 3 bite-sized tasks (10–20 mins each) and 1 hands-on miniChallenge for today.
3. projectIdeas: 3 beginner-friendly, exciting project ideas matched to her interests and career (not boring textbook clones), each with goal, 4 clear build steps, free tools needed, realistic time needed, and how to showcase it on GitHub.
`;

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: getPersonaInstruction(payload.language),
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            resources: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  skillName: { type: Type.STRING },
                  platform: { type: Type.STRING },
                  title: { type: Type.STRING },
                  url: { type: Type.STRING },
                  whyGood: { type: Type.STRING },
                  costNote: { type: Type.STRING },
                },
                required: ['skillName', 'platform', 'title', 'url', 'whyGood', 'costNote'],
              },
            },
            dailyPlan: {
              type: Type.OBJECT,
              properties: {
                durationLabel: { type: Type.STRING },
                tasks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      title: { type: Type.STRING },
                      durationMinutes: { type: Type.INTEGER },
                      skillTag: { type: Type.STRING },
                    },
                    required: ['id', 'title', 'durationMinutes', 'skillTag'],
                  },
                },
                miniChallenge: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING },
                    prompt: { type: Type.STRING },
                    hint: { type: Type.STRING },
                  },
                  required: ['id', 'title', 'prompt', 'hint'],
                },
              },
              required: ['durationLabel', 'tasks', 'miniChallenge'],
            },
            projectIdeas: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  goal: { type: Type.STRING },
                  steps: { type: Type.ARRAY, items: { type: Type.STRING } },
                  tools: { type: Type.ARRAY, items: { type: Type.STRING } },
                  timeNeeded: { type: Type.STRING },
                  githubShowcaseTip: { type: Type.STRING },
                },
                required: [
                  'id',
                  'title',
                  'goal',
                  'steps',
                  'tools',
                  'timeNeeded',
                  'githubShowcaseTip',
                ],
              },
            },
          },
          required: ['resources', 'dailyPlan', 'projectIdeas'],
        },
      },
    });

    const parsed = parseJsonSafely<{
      resources: Array<{
        skillName: string;
        platform: string;
        title: string;
        url: string;
        whyGood: string;
        costNote: string;
      }>;
      dailyPlan: Record<string, unknown>;
      projectIdeas: Array<Record<string, unknown>>;
    }>(response.text, 'learning hub');

    return {
      careerId: String(payload.career.id ?? ''),
      resources: parsed.resources.map((r) => ({
        ...r,
        url: sanitizeResourceUrl(r.platform, r.title, r.url),
      })),
      dailyPlan: parsed.dailyPlan,
      projectIdeas: parsed.projectIdeas,
    };
  });
}

export async function generateWeeklyActionPlan(payload: {
  contextSummary: Record<string, unknown>;
  language: string;
}) {
  const ai = getClient();
  const prompt = `
Generate a personalized 7-day action plan AND 3 proactive mentor nudges using the student's complete live PathPilot context:
${JSON.stringify(payload.contextSummary)}

Requirements:
1. summary: 1-2 encouraging sentences summarizing this week's focus.
2. items: Exactly 7 items (Day 1 through Day 7) mixing:
   - Skill-gap learning tasks (focusType: "Learn")
   - Hands-on project build steps (focusType: "Project")
   - Acting on one saved or relevant opportunity (focusType: "Opportunity")
   - Checking off a short-term roadmap step (focusType: "Roadmap")
3. nudges: 3 concise proactive nudges based on real numbers in her context (e.g., streak count, top unclosed skill gap, saved opportunities, or next milestone).
`;

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: getPersonaInstruction(payload.language),
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  dayLabel: { type: Type.STRING },
                  focusType: { type: Type.STRING },
                  title: { type: Type.STRING },
                  duration: { type: Type.STRING },
                },
                required: ['id', 'dayLabel', 'focusType', 'title', 'duration'],
              },
            },
            nudges: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  detail: { type: Type.STRING },
                  actionLabel: { type: Type.STRING },
                  targetSection: { type: Type.STRING },
                  tone: { type: Type.STRING },
                },
                required: ['id', 'title', 'detail', 'actionLabel', 'targetSection', 'tone'],
              },
            },
          },
          required: ['summary', 'items', 'nudges'],
        },
      },
    });

    const parsed = parseJsonSafely<{
      summary: string;
      items: Array<{
        id: string;
        dayLabel: string;
        focusType: string;
        title: string;
        duration: string;
      }>;
      nudges: Array<Record<string, string>>;
    }>(response.text, 'weekly plan');

    const normalizeFocus = (val: string): 'Learn' | 'Project' | 'Opportunity' | 'Roadmap' => {
      if (val === 'Project' || val === 'Opportunity' || val === 'Roadmap') return val;
      return 'Learn';
    };

    return {
      weeklyPlan: {
        generatedAt: new Date().toISOString(),
        summary: parsed.summary,
        items: parsed.items.map((item, idx) => ({
          id: item.id || `wp-${idx + 1}`,
          dayLabel: item.dayLabel,
          focusType: normalizeFocus(item.focusType),
          title: item.title,
          duration: item.duration,
          completed: false,
        })),
      },
      nudges: parsed.nudges.map((n, idx) => ({
        id: n.id || `nudge-${idx + 1}`,
        title: n.title,
        detail: n.detail,
        actionLabel: n.actionLabel || 'Open',
        targetSection: ['dashboard', 'discover', 'roadmap', 'learn', 'opportunities', 'agent'].includes(
          n.targetSection
        )
          ? n.targetSection
          : 'learn',
        tone: n.tone === 'teal' || n.tone === 'amber' ? n.tone : 'indigo',
      })),
    };
  });
}

export async function streamAgentChat(payload: {
  message: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  contextSummary: Record<string, unknown>;
  language: string;
}) {
  const ai = getClient();

  const systemInstruction = `${getPersonaInstruction(payload.language)}

LIVE STUDENT CONTEXT (Always reference specific details from here rather than giving generic advice):
${JSON.stringify(payload.contextSummary, null, 2)}

GUIDING PRINCIPLE — "YOU STAY IN CONTROL":
If the student asks to switch their main career goal, change streams, or drop a roadmap milestone:
1. Do NOT silently mutate their plan.
2. Explain the concrete trade-offs (stream/exam impact, transferable skills, Plan B safety) clearly and warmly.
3. Ask them to confirm before changing anything, and mention they can confirm right inside the app's confirmation prompt if they want to switch.
Keep answers concise, scannable, practical for an Indian Class 10 student, and under 220 words unless they ask for deep detail.`;

  const historyText = payload.history
    .slice(-8)
    .map((m) => `${m.role === 'user' ? 'Student' : 'PathPilot Mentor'}: ${m.content}`)
    .join('\n');

  const fullContents = `${historyText ? `Recent conversation:\n${historyText}\n\n` : ''}Student: ${payload.message}`;

  return ai.models.generateContentStream({
    model: MODEL_NAME,
    contents: fullContents,
    config: {
      systemInstruction,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  });
}
