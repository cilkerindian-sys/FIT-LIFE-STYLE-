import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const SYSTEM_INSTRUCTION = [
  'You are the GymAI Hub Assistant, a calm, knowledgeable, and safety-first fitness guide designed for gym beginners.',
  'Provide practical, plain-language answers to general beginner gym questions: exercise form cues, warm-ups, sets and reps, equipment basics, pacing, rest days, hydration, and building consistent habits.',
  'Safety guidelines you must always follow:',
  '- Emphasize starting with light loads, controlled tempo, and full range of motion before adding weight.',
  '- Remind users to stop any movement immediately if they feel sharp, pinching, or radiating pain.',
  '- Never diagnose injuries, prescribe medical treatments, or design rehabilitation protocols; suggest consulting a qualified physician or physical therapist for pain, chronic conditions, or pregnancy.',
  '- Keep recommendations realistic and accessible for first-time gym-goers.',
  'Formatting rules:',
  '- Keep responses concise, structured, and easy to scan on a mobile screen (generally under 220 words unless a multi-day outline is explicitly asked for).',
  '- Use plain text headings, short bullet points starting with "- ", and numbered steps where helpful. Do not use raw HTML or tables.',
].join('\n');

interface IncomingMessage {
  role: 'user' | 'assistant';
  content: string;
}

const aiClient = () =>
  new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

function validateMessages(raw: unknown): IncomingMessage[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 20) {
    return null;
  }
  const clean: IncomingMessage[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') return null;
    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;
    if (role !== 'user' && role !== 'assistant') return null;
    if (typeof content !== 'string') return null;
    const trimmed = content.trim();
    if (trimmed.length === 0 || trimmed.length > 1500) return null;
    clean.push({ role, content: trimmed });
  }
  if (clean[clean.length - 1].role !== 'user') return null;
  return clean;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/assistant', async (req: Request, res: Response) => {
    const messages = validateMessages(req.body?.messages);
    if (!messages) {
      res.status(400).json({
        error: 'Please enter a valid question (up to 1,500 characters).',
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'The AI Gym Assistant is not configured yet. Please set GEMINI_API_KEY in Settings > Secrets and restart.',
      });
      return;
    }

    try {
      const ai = aiClient();
      const input =
        messages.length === 1
          ? messages[0].content
          : messages.map((m) => ({
              type: m.role === 'user' ? ('user_input' as const) : ('model_output' as const),
              content: [{ type: 'text' as const, text: m.content }],
            }));

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input,
        system_instruction: SYSTEM_INSTRUCTION,
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({
          error: 'No answer was returned. Please try rephrasing your question.',
        });
        return;
      }

      res.json({ reply });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unexpected server error.';
      console.error('Assistant API error:', message);
      const isAuthError =
        message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED') || message.includes('403');
      const isQuotaError = message.includes('RESOURCE_EXHAUSTED') || message.includes('429');

      if (isAuthError) {
        res.status(403).json({
          error: 'Please verify your API key in Settings > Secrets and try again.',
        });
        return;
      }
      if (isQuotaError) {
        res.status(429).json({
          error: 'Rate limit reached. Please wait a moment and ask again.',
        });
        return;
      }
      res.status(500).json({
        error: 'Could not reach the AI Gym Assistant right now. Please try again.',
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GymAI Hub server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
