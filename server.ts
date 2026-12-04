import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  generateCareerRoadmap,
  generateDiscoverMatches,
  generateLearnPlan,
  generateWeeklyActionPlan,
  streamAgentChat,
} from './src/server/gemini.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);

function getErrorResponse(error: unknown): { status: number; message: string } {
  const msg = error instanceof Error ? error.message : 'Unexpected server error.';
  if (
    msg.includes('GEMINI_API_KEY') ||
    msg.includes('API_KEY_INVALID') ||
    msg.includes('PERMISSION_DENIED')
  ) {
    return {
      status: 503,
      message:
        'Gemini API key is missing or invalid. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message: 'AI rate limit reached right now. Please wait a few seconds and try again.',
    };
  }
  return { status: 500, message: msg };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, model: 'gemini-4-hydrogen' });
  });

  app.post('/api/discover', async (req, res) => {
    try {
      const { studentName = 'Ananya', language = 'English', answers } = req.body ?? {};
      if (!answers || typeof answers !== 'object') {
        res.status(400).json({ error: 'Assessment answers are required.' });
        return;
      }
      const data = await generateDiscoverMatches({ studentName, language, answers });
      res.json(data);
    } catch (error) {
      const { status, message } = getErrorResponse(error);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/roadmap', async (req, res) => {
    try {
      const {
        studentName = 'Ananya',
        language = 'English',
        career,
        profileSummary = null,
        answers = {},
        reflection,
        existingCompletedTitles,
      } = req.body ?? {};
      if (!career || typeof career !== 'object') {
        res.status(400).json({ error: 'Chosen career is required.' });
        return;
      }
      const data = await generateCareerRoadmap({
        studentName,
        language,
        career,
        profileSummary,
        answers,
        reflection,
        existingCompletedTitles,
      });
      res.json(data);
    } catch (error) {
      const { status, message } = getErrorResponse(error);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/learn/analyze', async (req, res) => {
    try {
      const {
        studentName = 'Ananya',
        language = 'English',
        career,
        skillRatings,
        profileSummary = null,
      } = req.body ?? {};
      if (!career || !Array.isArray(skillRatings)) {
        res.status(400).json({ error: 'Career and skill ratings are required.' });
        return;
      }
      const data = await generateLearnPlan({
        studentName,
        language,
        career,
        skillRatings,
        profileSummary,
      });
      res.json(data);
    } catch (error) {
      const { status, message } = getErrorResponse(error);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/weekly-plan', async (req, res) => {
    try {
      const { contextSummary, language = 'English' } = req.body ?? {};
      if (!contextSummary || typeof contextSummary !== 'object') {
        res.status(400).json({ error: 'Student context summary is required.' });
        return;
      }
      const data = await generateWeeklyActionPlan({ contextSummary, language });
      res.json(data);
    } catch (error) {
      const { status, message } = getErrorResponse(error);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/agent/chat', async (req, res) => {
    try {
      const {
        message,
        history = [],
        contextSummary = {},
        language = 'English',
      } = req.body ?? {};
      if (!message || typeof message !== 'string') {
        res.status(400).json({ error: 'Message is required.' });
        return;
      }

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');

      const stream = await streamAgentChat({
        message,
        history,
        contextSummary,
        language,
      });

      for await (const chunk of stream) {
        const text = chunk.text ?? '';
        if (text) {
          res.write(`data: ${JSON.stringify({ delta: text })}\n\n`);
        }
      }
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error) {
      const { status, message } = getErrorResponse(error);
      if (!res.headersSent) {
        res.status(status).json({ error: message });
      } else {
        res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
        res.end();
      }
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PathPilot server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
