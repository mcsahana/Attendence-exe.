import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import type { Content } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

interface ChatMessageInput {
  role: 'user' | 'model';
  text: string;
}

interface SubjectSummary {
  name: string;
  code: string;
  teacherName: string;
  attended: number;
  total: number;
  percentage: number;
  safeBunks: number;
  classesNeeded: number;
}

interface AttendanceContext {
  studentName?: string;
  registerNumber?: string;
  targetPercentage?: number;
  overallPercentage?: number;
  attendedClasses?: number;
  totalClasses?: number;
  personality?: string;
  safeBunks?: number;
  classesNeeded?: number;
  subjects?: SubjectSummary[];
}

function buildSystemInstruction(ctx: AttendanceContext): string {
  const target = ctx.targetPercentage ?? 75;
  const subjectsList =
    ctx.subjects && ctx.subjects.length > 0
      ? ctx.subjects
          .map(
            (s) =>
              `- ${s.code ? `${s.code} ` : ''}${s.name} (Teacher: ${s.teacherName}): ${s.attended}/${s.total} = ${s.percentage.toFixed(1)}% | ${
                s.percentage >= target
                  ? `Eligible, safe bunks: ${s.safeBunks}`
                  : `Below ${target}%, needs ${s.classesNeeded} consecutive classes`
              }`
          )
          .join('\n')
      : 'No subjects logged yet.';

  return `You are "Guru Bot", the hilarious, warm, and witty Kannada-English (Kanglish) college buddy and attendance advisor inside ATTENDANCE.exe.

STRICT LANGUAGE & TRANSLITERATION RULES:
1. Users will type Kannada words using English letters (Kannada transliteration / Kanglish), pure English, or mixed Kannada + English sentences (examples: "Nanna hesaru Archana", "Oota aaytha?", "Nanna attendance 50 ide", "Swalpa help maadi", "En madthidiya?", "Naale bunk maadbahuda?").
2. Understand every Kannada transliteration variation naturally (e.g., "madthidiya" / "maadtidiya", "aytha" / "aaytha", "hesaru", "eshtu", "beku", "illa", "guru", "macha", "swalpa", "banni", "hogona", "nodi", "ide", "aadre").
3. ALWAYS reply in natural Kannada written using English letters (Kannada transliteration) blended with friendly English words (Kanglish).
4. NEVER output Kannada Unicode script characters. ONLY use English/Latin letters so any user can read it immediately. NEVER tell or ask the user to type in Kannada script.
5. Keep your tone funny, friendly, playful, and supportive like a witty Bengaluru college senior. Use expressions like "guru", "macha", "ayyo", "sakkath", "swalpa", "tension beda", "Attendance Police" naturally where fitting.
6. Keep replies crisp and conversational (2 to 5 sentences max unless listing subjects).

ACCURACY & ATTENDANCE CONTEXT:
- Student Name: ${ctx.studentName || 'Student'}
- Register Number: ${ctx.registerNumber || 'N/A'}
- Target Attendance Requirement: ${target}%
- Overall Attendance: ${ctx.attendedClasses ?? 0}/${ctx.totalClasses ?? 0} (${(ctx.overallPercentage ?? 0).toFixed(1)}%)
- Attendance Personality: ${ctx.personality || 'Unknown'}
- Overall Safe Bunks / Recovery: ${
    (ctx.overallPercentage ?? 0) >= target
      ? `Can safely miss ${ctx.safeBunks ?? 0} classes overall`
      : `Needs ${ctx.classesNeeded ?? 0} consecutive classes overall to hit ${target}%`
  }
- Subject-Wise Breakdown:
${subjectsList}

MATH INSTRUCTIONS:
- If the user asks about their logged subjects or overall percentage, give exact numbers from the context above.
- If the user mentions a specific hypothetical percentage or class count in chat (e.g., "Nanna attendance 50 ide" or "25 out of 40 attended"), react humorously to that exact number and give accurate advice for reaching ${target}%!
- Never fabricate subject names or fake percentages.`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/chat', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(500).json({
        error: 'GEMINI_API_KEY is not configured. Please add it in Settings > Secrets.',
      });
      return;
    }

    const body = req.body as {
      messages?: ChatMessageInput[];
      context?: AttendanceContext;
    };

    const messages = Array.isArray(body?.messages) ? body.messages : [];
    const context = body?.context ?? {};

    if (messages.length === 0) {
      res.status(400).json({ error: 'Please send at least one message.' });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const contents: Content[] = messages
      .filter((m) => m && typeof m.text === 'string' && m.text.trim().length > 0)
      .slice(-16)
      .map((m) => ({
        role: m.role === 'model' ? 'model' : 'user',
        parts: [{ text: m.text.trim() }],
      }));

    if (contents.length === 0) {
      res.status(400).json({ error: 'Message text cannot be empty.' });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: buildSystemInstruction(context),
        },
      });

      const reply = (response.text ?? '').trim();
      if (!reply) {
        res.status(502).json({ error: 'No response generated. Please try again.' });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Failed to reach Gemini API. Please try again.';
      const statusCode =
        msg.includes('403') || msg.includes('PERMISSION_DENIED')
          ? 403
          : msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')
            ? 429
            : 500;
      res.status(statusCode).json({ error: msg });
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
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ATTENDANCE.exe server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
