# PathPilot — Personal AI Career OS for Indian Students

PathPilot is a personal AI career companion built around **Ananya**, a student who just finished Class 10 in India. Instead of acting like a job portal, resume builder, or generic chatbot, PathPilot maintains one unified student context and guides her step by step from post-Class 10 confusion to career clarity.

## The Problem
Every year, millions of Indian students finish Class 10 facing intense pressure to pick a stream (`MPC`, `BiPC`, `MEC`, `CEC`, `HEC`, or `Polytechnic Diploma`) without understanding how their genuine interests, financial context, emerging careers, and real skill paths connect.

## The Solution
PathPilot operates as an end-to-end **Career Operating System**:
1. **Discover**: A friendly 9-question conversational check-in (multiple choice, "this or that" scenarios, Indian state/board/budget context, and one open-ended reflection) powered by Gemini structured JSON (`responseSchema`) to generate a student profile and Top 3 matched careers—including emerging careers and realistic Indian salary ranges.
2. **Roadmap**: Personalized **Short-term (3 months)**, **Medium-term (Class 11–12)**, and **Long-term (Degree & Internships)** milestones with checkboxes, progress ring, **Alternative Pathways** (such as Polytechnic Diploma + lateral entry), and a **Plan B** backup.
3. **Learn**: Interactive skill-gap sliders visualized with a live **SVG Radar Chart**, curated **free** learning resources (NPTEL, freeCodeCamp, Khan Academy, Harvard CS50, YouTube, Cisco SkillsForAll, Google Skillshop), a 45-minute daily learning routine with streak tracking, and 3 beginner-friendly project plans with GitHub showcase tips.
4. **Opportunities**: A filterable board of Indian school-level hackathons, olympiads, scholarships (e.g., INSPIRE-MANAK, AICTE Pragati), coding contests, workshops, and fellowships with a **"Remind me"** button that feeds into the student's action plan.
5. **Personal AI Career Agent**:
   - Persistent streaming mentor chat aware of Ananya's profile, chosen career, roadmap progress, skill gaps, streak, and saved opportunities.
   - **Generate my weekly action plan**: Builds a 7-day plan mixing learning tasks, a project step, and an opportunity action.
   - **Proactive nudges** on the dashboard.
   - **"You stay in control" safeguard**: Changing a career goal or dropping a milestone explains trade-offs and requires explicit confirmation.
   - **Reflect & Adapt**: Weekly 3-question check-in updates the roadmap based on what felt hard or exciting.
   - **Multi-language support**: Toggle AI responses between English, Hindi (`हिन्दी`), and Telugu (`తెలుగు`).

## Tech Stack
- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons, custom SVG charts
- **Backend**: Node.js + Express (`server.ts`)
- **AI**: Google Gemini API (`@google/genai` SDK using `gemini-4-hydrogen` with `responseSchema` structured JSON & SSE streaming)
- **Persistence**: Browser `localStorage` (works immediately without login)

## Setup Steps
1. Install dependencies:
   ```bash
   npm install
   ```
2. Set `GEMINI_API_KEY` in your environment or AI Studio **Settings > Secrets** panel (see `.env.example`).
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   npm start
   ```

## Screenshots Placeholder
- *[Dashboard — Greeting, Progress Ring, Streak, Today's Tasks & Mentor Nudges]*
- *[Discover — 9-Step Assessment & Top 3 Matched Indian Career Paths]*
- *[Roadmap — Short/Medium/Long-Term Milestones, Alternative Pathways & Plan B]*
- *[Learn — Skill Gap Radar Chart, Free Courses & GitHub Project Ideas]*
- *[Agent — Streaming Mentor Chat, 7-Day Action Plan & Reflect-and-Adapt]*

## Scalability and Future Scope
- **Parents' View**: Dedicated plain-language summary mode translating stream choices, realistic college fees, and Plan B safety nets for parents in regional languages.
- **School Counsellor Dashboard**: Cohort-level view for CBSE/ICSE/State school counsellors to spot undecided Class 10 students and track INSPIRE/scholarship nominations.
- **Deeper Regional Language Voice Mode**: Gemini Live API voice mentoring in Hindi, Telugu, Tamil, Kannada, Marathi, and Bengali for students comfortable speaking rather than typing.
- **Verified Live Opportunity Feeds**: Automated sync with National Scholarship Portal (NSP), AICTE, CBSE, and HBCSE Olympiad calendars for live registration alerts.
