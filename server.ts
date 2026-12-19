import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { GoogleGenAI } from '@google/genai';

const app = express();
app.use(express.json({ limit: '1mb' }));

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Lazy server-side Gemini client using Interactions API
let cachedAi: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedAi;
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    assistantConfigured: Boolean(getGeminiClient()),
    school: 'Government Higher Boys Secondary School Jamal Din Wali',
  });
});

interface ChatHistoryTurn {
  sender: 'user' | 'assistant';
  text: string;
}

interface AssistantRequestBody {
  question?: unknown;
  language?: unknown;
  userRole?: unknown;
  userName?: unknown;
  mode?: unknown;
  context?: unknown;
  history?: unknown;
}

app.post('/api/assistant', async (req: Request, res: Response) => {
  try {
    const body = (req.body || {}) as AssistantRequestBody;
    const question = typeof body.question === 'string' ? body.question.trim() : '';
    if (!question || question.length > 1000) {
      res.status(400).json({ error: 'Please enter a concise question (1–1000 characters).' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'The School Smart Assistant AI service is not yet configured. Please set GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const language = body.language === 'ur' ? 'ur' : 'en';
    const userRole = typeof body.userRole === 'string' ? body.userRole.slice(0, 30) : 'parent';
    const userName = typeof body.userName === 'string' ? body.userName.slice(0, 80) : 'Portal User';
    const mode = body.mode === 'demo' ? 'Demo Preview (Sample Data)' : 'Live School Database';

    // Strictly cap serialized authorized context to prevent excessive token use
    const rawContext = body.context ? JSON.stringify(body.context) : '{}';
    const safeContext = rawContext.length > 36000 ? rawContext.slice(0, 36000) : rawContext;

    const historyInput = Array.isArray(body.history)
      ? (body.history as ChatHistoryTurn[])
          .slice(-6)
          .filter((t) => (t.sender === 'user' || t.sender === 'assistant') && typeof t.text === 'string')
          .map((t) => ({
            type: t.sender === 'user' ? ('user_input' as const) : ('model_output' as const),
            content: [{ type: 'text' as const, text: t.text.slice(0, 1200) }],
          }))
      : [];

    const systemInstruction = [
      'You are "School Smart Assistant", the official academic and administrative portal assistant for Government Higher Boys Secondary School Jamal Din Wali.',
      `Current user: ${userName} | Role: ${userRole} | Data source: ${mode}.`,
      language === 'ur'
        ? 'Respond primarily in clear, respectful Urdu (اردو), preserving numeric figures, dates, and student names accurately.'
        : 'Respond in clear, warm, concise English appropriate for parents, teachers, students, and school administrators.',
      'STRICT ACCESS & HONESTY RULES:',
      '1. Use ONLY the authorized school records supplied in the context JSON below. Never fabricate marks, attendance percentages, holidays, teacher contacts, or notices.',
      '2. If the user asks about a specific student, holiday, exam, notice, or figure that is NOT present in the supplied records, clearly state that this information has not yet been added to the school portal or is outside their access permissions.',
      '3. Parents may only view their own linked child(ren). Never speculate about or reference any other student.',
      '4. For progress reports, summarize trend (Improving / Consistent / Declining), strongest subjects, subjects needing attention, and attendance connection clearly with exact numbers from the records.',
      '5. Keep answers structured, concise (short paragraphs or brief bullets), and free of technical jargon or JSON dumps.',
      `AUTHORIZED_RECORDS_JSON:\n${safeContext}`,
    ].join('\n\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: [
        ...historyInput,
        { type: 'user_input', content: [{ type: 'text', text: question }] },
      ],
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const answer = interaction.output_text?.trim();
    if (!answer) {
      res.status(502).json({ error: 'The assistant returned an empty response. Please try again.' });
      return;
    }

    res.json({ answer });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    console.error('Assistant API error:', message);
    const status = message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
      ? 429
      : message.includes('403') || message.includes('API_KEY_INVALID')
        ? 403
        : 500;
    res.status(status).json({
      error:
        status === 429
          ? 'Assistant quota reached. Please try again shortly.'
          : status === 403
            ? 'Assistant API key permission issue. Please check Settings > Secrets.'
            : 'Unable to reach School Smart Assistant right now. Please try again.',
    });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GHBS Smart School Portal server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
