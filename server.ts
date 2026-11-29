import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envLocalPath = path.resolve(process.cwd(), '.env.local');
const parsedLocalEnv: Record<string, string> = fs.existsSync(envLocalPath)
  ? dotenv.parse(fs.readFileSync(envLocalPath, 'utf8'))
  : {};

dotenv.config({ path: envLocalPath });
dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const PI_COOKIE_NAME = 'sq_pi_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

const SESSION_SECRET: Buffer = (() => {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return crypto.createHash('sha256').update(configured).digest();
  }
  return crypto.randomBytes(32);
})();

interface VerifiedPiUser {
  uid: string;
  username: string;
}

interface SignedPiSessionPayload extends VerifiedPiUser {
  exp: number;
}

function getSupabaseOrigins(): string[] {
  const candidates = [
    parsedLocalEnv.VITE_SUPABASE_URL,
    process.env.VITE_SUPABASE_URL,
  ];
  for (const candidate of candidates) {
    const raw = (candidate || '').trim();
    if (!raw) continue;
    const normalized = /^https?:\/\//i.test(raw)
      ? raw
      : /^[a-z0-9-]+$/i.test(raw)
        ? `https://${raw}.supabase.co`
        : '';
    if (!normalized) continue;
    try {
      const parsed = new URL(normalized);
      const wsProtocol = parsed.protocol === 'https:' ? 'wss:' : 'ws:';
      return [parsed.origin, `${wsProtocol}//${parsed.host}`];
    } catch {
      continue;
    }
  }
  return [];
}

function buildCspHeader(req: Request): string {
  const host = (req.get('x-forwarded-host') || req.hostname || '').toLowerCase();
  const isProxied = Boolean(req.get('x-forwarded-for') || req.get('x-forwarded-host'));
  const isDirectLocalHost = !isProxied && (host === 'localhost' || host === '127.0.0.1');
  const strictSandbox = process.env.PI_SANDBOX_STRICT_CSP === 'true' || isDirectLocalHost;

  const frameAncestors = strictSandbox
    ? "'self' https://*.pinet.com https://*.minepi.com"
    : "'self' https://*.pinet.com https://*.minepi.com https://aistudio.google.com";

  const connectSources = [
    "'self'",
    'https://socialchain.app',
    'https://api.minepi.com',
    'https://sdk.minepi.com',
    ...getSupabaseOrigins(),
  ].join(' ');

  return `frame-ancestors ${frameAncestors}; connect-src ${connectSources}`;
}

function signPiSession(user: VerifiedPiUser): string {
  const payload: SignedPiSessionPayload = {
    uid: user.uid,
    username: user.username,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyPiSessionCookie(rawCookie: string | undefined): VerifiedPiUser | null {
  if (!rawCookie) return null;
  const parts = rawCookie.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as SignedPiSessionPayload;
    if (
      typeof parsed.uid !== 'string' ||
      typeof parsed.username !== 'string' ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }
    if (parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return { uid: parsed.uid, username: parsed.username };
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) return {};
  const result: Record<string, string> = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      result[key] = decodeURIComponent(val);
    }
  }
  return result;
}

function setPiSessionCookie(res: Response, token: string): void {
  res.setHeader(
    'Set-Cookie',
    `${PI_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${SESSION_TTL_SECONDS}; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

function clearPiSessionCookie(res: Response): void {
  res.setHeader(
    'Set-Cookie',
    `${PI_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

function isSameOriginOrClientHeader(req: Request): boolean {
  if (req.get('X-Requested-With') === 'SkillQuest') {
    return true;
  }
  const origin = req.get('Origin');
  const expectedHost = (req.get('X-Forwarded-Host') || req.get('Host') || '').toLowerCase();
  if (!origin || !expectedHost) return false;
  try {
    return new URL(origin).host.toLowerCase() === expectedHost;
  } catch {
    return false;
  }
}

function getConfiguredGeminiApiKey(): string | null {
  const candidates = [process.env.GEMINI_API_KEY, parsedLocalEnv.GEMINI_API_KEY];
  for (const candidate of candidates) {
    const trimmed = (candidate || '').trim();
    if (trimmed && trimmed !== 'MY_GEMINI_API_KEY') {
      return trimmed;
    }
  }
  return null;
}

function getConfiguredOpenAiApiKey(): string | null {
  const candidates = [process.env.OPENAI_API_KEY, parsedLocalEnv.OPENAI_API_KEY];
  for (const candidate of candidates) {
    const trimmed = (candidate || '').trim();
    if (trimmed && trimmed !== 'MY_OPENAI_API_KEY') {
      return trimmed;
    }
  }
  return null;
}

const DEPRECATED_GEMINI_MODELS = new Set([
  'gemini-1.5-flash',
  'gemini-1.5-pro',
  'gemini-pro',
  'gemini-2.0-flash',
  'gemini-2.0-pro',
  'gemini-2.0-flash-thinking',
]);

function getConfiguredGeminiModel(): string {
  const raw = (process.env.GEMINI_MODEL || parsedLocalEnv.GEMINI_MODEL || '').trim();
  if (!raw || DEPRECATED_GEMINI_MODELS.has(raw)) {
    return 'gemini-4-hydrogen';
  }
  return raw;
}

function isTransientHighDemandError(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err || '')).toLowerCase();
  const name = (err instanceof Error ? err.name : '').toLowerCase();
  return (
    msg.includes('503') ||
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('429') ||
    msg.includes('resource_exhausted') ||
    msg.includes('rate limit') ||
    name.includes('timeout') ||
    name.includes('abort') ||
    msg.includes('timeout')
  );
}

async function generateTutorContentWithRetry(
  ai: GoogleGenAI,
  primaryModel: string,
  contents: string,
  systemInstruction: string,
  responseSchema: Record<string, unknown>
): Promise<{ text: string; modelUsed: string }> {
  const modelsToTry =
    primaryModel === 'gemini-4-hydrogen'
      ? [primaryModel, 'gemini-3.1-flash-lite']
      : [primaryModel];

  let lastError: unknown;
  for (let i = 0; i < modelsToTry.length; i += 1) {
    const modelName = modelsToTry[i];
    const isFallback = i > 0;
    const maxAttempts = isFallback ? 2 : 1;
    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      try {
        const config: Record<string, unknown> = {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema,
          maxOutputTokens: 2800,
          abortSignal: AbortSignal.timeout(isFallback ? 20_000 : 18_000),
        };
        if (modelName === 'gemini-4-hydrogen') {
          config.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
        }
        const response = await ai.models.generateContent({
          model: modelName,
          contents,
          config,
        });
        const rawText = (response.text ?? '').trim();
        if (!rawText) {
          throw new Error('Gemini returned an empty response.');
        }
        return { text: rawText, modelUsed: modelName };
      } catch (err: unknown) {
        lastError = err;
        if (isTransientHighDemandError(err)) {
          if (attempt + 1 < maxAttempts) {
            await new Promise((resolve) => setTimeout(resolve, 900));
            continue;
          }
          break;
        }
        throw err;
      }
    }
  }

  throw lastError;
}

const TUTOR_MODE_INSTRUCTIONS: Record<string, string> = {
  'introduce-lesson':
    'Introduce Lesson mode: Welcome the learner personally by name, reference their current level and completed lessons, explain WHY this skill matters, present the core mental model in 3–4 crisp spoken-friendly sentences (clear punctuation, no awkward markdown symbols in prose), include a structured visual diagram/flowchart/concept_map on the board (`shouldShowVisual: true`), and invite them to explore or ask questions.',
  're-explain-gap':
    'Re-explain Gap mode: The learner just struggled on the exercise. Warmly clarify their exact misconception using a simpler mental model and everyday analogy, update the visual board (`shouldShowVisual: true`) to contrast the right vs wrong approach or show step-by-step flow, and end with encouragement to retry the exercise.',
  'teach-me':
    'Teach Me mode: Deliver a crisp, structured explanation of the concept grounded in the learner’s current lesson, walk through how it works, give a concise real-world example, and end with a guiding question to check comprehension before moving forward.',
  'explain-this':
    'Explain This mode: Break down confusing jargon into plain language using everyday analogies, clear contrast tables or diagrams on the Learning Board, and zero unnecessary complexity.',
  'test-knowledge':
    'Test My Knowledge mode: Ask focused diagnostic questions one at a time. Never give away the answer immediately—when the learner answers, evaluate what is right, explain any misconception constructively, and offer a progressive hint if needed.',
  'practice-with-me':
    'Practice With Me mode: Coach the learner through a short hands-on exercise or deliverable step by step. Review their draft or attempt, point out one concrete improvement at a time, and prompt them to refine it.',
  'coach-me':
    'Coach Me mode: Act as a strategic skill coach. Analyze the learner’s completed lessons, quiz scores, understood topics, and gaps in Learning Memory; recommend the highest-leverage next activity and give a specific motivational plan.',
};

const TUTOR_BOARD_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: 'Short title for the visual teaching whiteboard.',
    },
    type: {
      type: Type.STRING,
      enum: [
        'concept',
        'analogy',
        'flowchart',
        'process',
        'concept_map',
        'comparison',
        'chart',
        'pie',
        'timeline',
        'decision',
        'workflow',
        'architecture',
        'code',
        'instructions',
        'summary',
      ],
      description:
        'Visual board format matching the explanation. Choose analogy, code, pie, chart, flowchart, decision, concept_map, architecture, or comparison whenever applicable.',
    },
    summary: {
      type: Type.STRING,
      description: '1-2 sentence synthesis displayed at the top of the visual card.',
    },
    inShort: {
      type: Type.STRING,
      description:
        'Ultra-crisp 1-sentence "In Short" highlight takeaway displayed in the bottom whiteboard bar.',
    },
    keywords: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '3-5 key domain terms or concepts being taught on this slide.',
    },
    steps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          step: { type: Type.STRING },
          title: { type: Type.STRING },
          detail: { type: Type.STRING },
        },
        required: ['step', 'title', 'detail'],
      },
      description: 'Optional 3-5 ordered workflow or practical instruction steps.',
    },
    diagramNodes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING },
          role: { type: Type.STRING },
        },
        required: ['label', 'role'],
      },
      description: 'Optional 3-4 connected flowchart/process nodes showing directional flow.',
    },
    timeline: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          marker: { type: Type.STRING },
          title: { type: Type.STRING },
          detail: { type: Type.STRING },
        },
        required: ['marker', 'title', 'detail'],
      },
      description: 'Optional 3-5 chronological or progressive stage milestones.',
    },
    decisionFlow: {
      type: Type.OBJECT,
      properties: {
        startLabel: { type: Type.STRING },
        conditionLabel: { type: Type.STRING },
        yesLabel: { type: Type.STRING },
        yesOutcome: { type: Type.STRING },
        noLabel: { type: Type.STRING },
        noOutcome: { type: Type.STRING },
        resultLabel: { type: Type.STRING },
      },
      required: [
        'startLabel',
        'conditionLabel',
        'yesLabel',
        'yesOutcome',
        'noLabel',
        'noOutcome',
        'resultLabel',
      ],
      description: 'Optional branching condition flowchart (Start -> Condition -> Yes/No -> Result).',
    },
    conceptMap: {
      type: Type.OBJECT,
      properties: {
        center: { type: Type.STRING },
        branches: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING },
              detail: { type: Type.STRING },
            },
            required: ['label', 'detail'],
          },
        },
      },
      required: ['center', 'branches'],
      description: 'Optional concept map with a central idea and 3-4 connected branches.',
    },
    architectureLayers: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          layer: { type: Type.STRING },
          components: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          role: { type: Type.STRING },
        },
        required: ['layer', 'components', 'role'],
      },
      description: 'Optional 2-4 stacked technical architecture layers with components.',
    },
    chartData: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        unit: { type: Type.STRING },
        showTrendLine: { type: Type.BOOLEAN },
        items: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING },
              value: { type: Type.NUMBER },
              highlight: { type: Type.BOOLEAN },
            },
            required: ['label', 'value'],
          },
        },
      },
      required: ['title', 'items'],
      description: 'Optional quantitative bar + trend-line chart comparing metrics, progression, or trade-offs.',
    },
    pieData: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        slices: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING },
              value: { type: Type.NUMBER },
              detail: { type: Type.STRING },
            },
            required: ['label', 'value'],
          },
        },
      },
      required: ['title', 'slices'],
      description: 'Optional 3-5 slice pie/donut chart breaking down shares, proportions, or budgets.',
    },
    analogyBlocks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          badge: { type: Type.STRING },
          label: { type: Type.STRING },
          sublabel: { type: Type.STRING },
          accent: {
            type: Type.STRING,
            enum: ['cyan', 'amber', 'purple', 'lime'],
          },
        },
        required: ['badge', 'label'],
      },
      description: 'Optional 2-4 visual analogy building blocks (value tag above, core label inside, intuitive sublabel).',
    },
    comparison: {
      type: Type.OBJECT,
      properties: {
        headers: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        rows: {
          type: Type.ARRAY,
          items: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
      },
      required: ['headers', 'rows'],
      description: 'Optional compact comparison table (2-3 columns, 2-4 rows).',
    },
    codeExample: {
      type: Type.OBJECT,
      properties: {
        language: { type: Type.STRING },
        title: { type: Type.STRING },
        code: { type: Type.STRING },
        caption: { type: Type.STRING },
      },
      required: ['language', 'title', 'code'],
      description: 'Optional practical code, SQL, or prompt-template snippet.',
    },
    keyTakeaways: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Optional 2-4 crisp bullet takeaways.',
    },
    scenes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          narration: {
            type: Type.STRING,
            description:
              '1-3 natural spoken sentences dedicated strictly to this single video beat.',
          },
          visualKind: {
            type: Type.STRING,
            enum: ['nano_image', 'diagram', 'chart', 'pie', 'example', 'comparison'],
          },
          imagePrompt: {
            type: Type.STRING,
            description:
              'Clean, descriptive English educational illustration prompt for Gemini/ChatGPT image generation (deep midnight indigo lighting, clear visual metaphor, zero cluttered tiny text).',
          },
          keyword: {
            type: Type.STRING,
            description: '1-2 word core keyword for this scene.',
          },
          takeaway: {
            type: Type.STRING,
            description: 'Crisp single-sentence In Short takeaway for this scene.',
          },
          accentColor: {
            type: Type.STRING,
            enum: ['purple', 'cyan', 'lime', 'amber'],
          },
          highlights: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '2-3 concise bullet phrases revealed progressively in this scene.',
          },
          analogyBlocks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                badge: { type: Type.STRING },
                label: { type: Type.STRING },
                sublabel: { type: Type.STRING },
                accent: { type: Type.STRING, enum: ['cyan', 'amber', 'purple', 'lime'] },
              },
              required: ['badge', 'label'],
            },
          },
        },
        required: ['id', 'title', 'narration', 'visualKind', 'keyword', 'takeaway'],
      },
      description:
        '3-4 sequential video-style explainer scenes that appear and transition out one beat at a time in sync with spoken narration.',
    },
  },
  required: ['title', 'type', 'summary', 'inShort', 'keywords', 'scenes'],
};

const TUTOR_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description:
        'Well-formatted Markdown reply for the learner using clear paragraphs, bullet/numbered lists, bold highlights, and fenced code blocks when helpful.',
    },
    cycleStage: {
      type: Type.STRING,
      description:
        'Current stage of the 7-step SkillQuest teaching cycle: one of understand, explore, practice, evaluate, improve, apply, reflect.',
    },
    shouldShowVisual: {
      type: Type.BOOLEAN,
      description:
        'True ONLY when a structured diagram, flowchart, concept map, chart, architecture, comparison, or code card genuinely helps teach this turn; false for simple greetings or brief conversational replies.',
    },
    hint: {
      type: Type.STRING,
      description:
        'Optional progressive hint if the learner is attempting a question or exercise without spoiling the full solution.',
    },
    suggestedPrompts: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        'Three concise next prompts (each under 9 words) tailored to the current learning mode and teaching stage.',
    },
    memoryUpdate: {
      type: Type.OBJECT,
      properties: {
        understoodTopic: {
          type: Type.STRING,
          description: 'Optional short topic name the learner just demonstrated understanding of.',
        },
        gapTopic: {
          type: Type.STRING,
          description: 'Optional short topic name where the learner needs more review.',
        },
        recommendedNext: {
          type: Type.STRING,
          description: 'Optional concise recommended next learning action.',
        },
      },
    },
    boardContent: TUTOR_BOARD_SCHEMA,
  },
  required: ['reply', 'cycleStage', 'shouldShowVisual', 'suggestedPrompts', 'boardContent'],
};

const TUTOR_EVALUATION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    score: {
      type: Type.INTEGER,
      description: 'Honest rubric score from 0 to 100 based on the learner’s actual submission.',
    },
    passed: {
      type: Type.BOOLEAN,
      description: 'True only if score >= 70 and the learner demonstrated genuine understanding of the core objectives.',
    },
    cycleStage: {
      type: Type.STRING,
      description: 'If passed, apply or reflect; if needs work, improve.',
    },
    summary: {
      type: Type.STRING,
      description: '2-3 sentence honest assessment of what the learner submitted.',
    },
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '1-3 specific things the learner got right in their submission.',
    },
    mistakes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '0-3 specific gaps, inaccuracies, or missing pieces in their actual submission.',
    },
    improvementGuidance: {
      type: Type.STRING,
      description: 'Concrete guidance explaining how to fix mistakes or elevate the work.',
    },
    applyChallenge: {
      type: Type.STRING,
      description: 'A practical mini-challenge or quest step to apply this concept in the real world.',
    },
    nextRecommendation: {
      type: Type.STRING,
      description: 'Concise next step recommendation for the learner.',
    },
  },
  required: [
    'score',
    'passed',
    'cycleStage',
    'summary',
    'strengths',
    'mistakes',
    'improvementGuidance',
    'applyChallenge',
    'nextRecommendation',
  ],
};

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '128kb' }));

  app.use((req: Request, res: Response, next: NextFunction) => {
    res.removeHeader('X-Frame-Options');
    res.setHeader('Content-Security-Policy', buildCspHeader(req));
    next();
  });

  app.get('/validation-key.txt', (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.send(
      '85aa0e86e49343373a093adaeda6d3773e03793076a2716c40c987c7d004a1e7048a5e3ad4651913588b299e4c8318ea88faf516fbb041cb4de6f0cd3bb2e2b1'
    );
  });

  app.get('/api/pi/session', (req: Request, res: Response) => {
    const cookies = parseCookies(req.headers.cookie);
    const verified = verifyPiSessionCookie(cookies[PI_COOKIE_NAME]);
    res.json({ user: verified });
  });

  app.post('/api/pi/verify', async (req: Request, res: Response) => {
    if (!isSameOriginOrClientHeader(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }

    const accessToken =
      typeof req.body?.accessToken === 'string' ? req.body.accessToken.trim() : '';

    if (!accessToken || accessToken.length > 4096) {
      res.status(400).json({ error: 'Valid Pi access token is required.' });
      return;
    }

    try {
      const piRes = await fetch('https://api.minepi.com/v2/me', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: 'application/json',
        },
        signal: AbortSignal.timeout(10_000),
      });

      if (!piRes.ok) {
        res.status(401).json({ error: 'Pi Network token verification failed.' });
        return;
      }

      const piData = (await piRes.json()) as { uid?: unknown; username?: unknown };
      if (typeof piData.uid !== 'string' || !piData.uid.trim()) {
        res.status(502).json({ error: 'Invalid user payload returned by Pi Network.' });
        return;
      }

      const verifiedUser: VerifiedPiUser = {
        uid: piData.uid.trim(),
        username:
          typeof piData.username === 'string' && piData.username.trim()
            ? piData.username.trim()
            : 'pioneer',
      };

      const signed = signPiSession(verifiedUser);
      setPiSessionCookie(res, signed);
      res.json(verifiedUser);
    } catch {
      res.status(502).json({ error: 'Unable to reach Pi Network verification service.' });
    }
  });

  app.post('/api/pi/logout', (req: Request, res: Response) => {
    if (!isSameOriginOrClientHeader(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
    clearPiSessionCookie(res);
    res.json({ ok: true });
  });

  app.get('/api/tutor/status', (_req: Request, res: Response) => {
    const apiKey = getConfiguredGeminiApiKey();
    const openAiKey = getConfiguredOpenAiApiKey();
    res.json({
      available: Boolean(apiKey),
      model: getConfiguredGeminiModel(),
      ttsModel: 'gemini-3.8-flash-lite-tts',
      imageProviders: {
        gemini: Boolean(apiKey),
        openai: Boolean(openAiKey),
      },
    });
  });

  app.post('/api/tutor/respond', async (req: Request, res: Response) => {
    if (!isSameOriginOrClientHeader(req)) {
      res.status(403).json({ error: 'Invalid request origin.', code: 'INVALID_ORIGIN' });
      return;
    }

    const apiKey = getConfiguredGeminiApiKey();
    if (!apiKey) {
      res.status(503).json({
        error:
          'Live AI Mentor backend is currently unconfigured. Set GEMINI_API_KEY in Settings > Secrets to enable Gemini responses.',
        code: 'AI_UNAVAILABLE',
      });
      return;
    }

    const mode = typeof req.body?.mode === 'string' ? req.body.mode : 'teach-me';
    const language =
      req.body?.language === 'ar' ? 'ar' : req.body?.language === 'fr' ? 'fr' : 'en';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const context = req.body?.context && typeof req.body.context === 'object' ? req.body.context : null;
    const memory =
      req.body?.learningMemory && typeof req.body.learningMemory === 'object'
        ? req.body.learningMemory
        : null;
    const history: unknown[] = Array.isArray(req.body?.history)
      ? (req.body.history as unknown[]).slice(-8)
      : [];

    if (!message || message.length > 4000) {
      res.status(400).json({
        error: 'Please enter a message between 1 and 4000 characters.',
        code: 'INVALID_INPUT',
      });
      return;
    }

    if (!context) {
      res.status(400).json({
        error: 'Learning context is required for AI Mentor guidance.',
        code: 'MISSING_CONTEXT',
      });
      return;
    }

    const modeInstruction =
      TUTOR_MODE_INSTRUCTIONS[mode] ?? TUTOR_MODE_INSTRUCTIONS['teach-me'];

    const languageDirective =
      language === 'ar'
        ? 'Language Requirement: Write ALL learner-facing text (`reply`, `hint`, `suggestedPrompts`, `boardContent.title`, `boardContent.summary`, `boardContent.inShort`, `boardContent.keywords`, `boardContent.diagramNodes`, `boardContent.timeline`, `boardContent.decisionFlow`, `boardContent.conceptMap`, `boardContent.steps`, `boardContent.chartData`, `boardContent.comparison`, `boardContent.keyTakeaways`) in natural, modern, easy-to-speak Arabic (keep code snippets and key technical terms in English inside backticks when appropriate).'
        : language === 'fr'
          ? 'Language Requirement: Write ALL learner-facing text (`reply`, `hint`, `suggestedPrompts`, `boardContent.title`, `boardContent.summary`, `boardContent.inShort`, `boardContent.keywords`, `boardContent.diagramNodes`, `boardContent.timeline`, `boardContent.decisionFlow`, `boardContent.conceptMap`, `boardContent.steps`, `boardContent.chartData`, `boardContent.comparison`, `boardContent.keyTakeaways`) in clear, natural, modern French suitable for spoken classroom teaching (keep code identifiers in English inside backticks when appropriate).'
          : 'Language Requirement: Write all learner-facing text in clear, natural, encouraging English.';

    const systemInstruction = [
      'You are SkillQuest AI, a live Hybrid AI Mentor & Voice Teacher for an interactive visual classroom (synchronized spoken narration + progressive dynamic visuals + practical evaluation).',
      'Methodology: Guide learners through the 7-stage cycle: 1. Understand -> 2. Explore -> 3. Practice -> 4. Evaluate -> 5. Improve -> 6. Apply -> 7. Reflect.',
      languageDirective,
      'Core Pedagogy Rules:',
      '- Personalize directly to `learnerName` (if provided), `learnerLevel`, and `preferredDifficulty`.',
      '- Write `reply` as natural, speakable prose arranged cleanly step by step so progressive diagram reveals match the narration order.',
      '- REQUIRED: Populate `boardContent.scenes` with 3-4 crisp sequential explainer scenes (`id`, `title`, `narration`, `visualKind`, `imagePrompt` in English, `keyword`, `takeaway`, `accentColor`, `highlights`, and `analogyBlocks` when helpful). Vary `visualKind` across `nano_image`, `diagram`, `chart`, `pie`, `comparison`, and `example` to fit the actual lesson topic.',
      '- Never spoil quiz answers or dump full exercise solutions immediately. Give progressive hints and scaffolded steps.',
      '- Populate `boardContent.keywords` (3-4 crisp key terms) and `boardContent.inShort` (one memorable takeaway sentence) whenever teaching a visual beat.',
      '- CRITICAL VISUAL SELECTION: Never return a bare text-only `concept` board when `shouldShowVisual` is true. Pick the specific `boardContent.type` and populate its structured data: for programming/technical lessons set `type: "analogy"` or `"code"` and populate BOTH `analogyBlocks` (2-3 intuitive blocks) AND `codeExample` (clean runnable snippet); for analytics/metrics/finance lessons set `type: "pie"` or `"chart"` and populate `pieData` or `chartData` (`showTrendLine: true`); for logic/conditionals populate `decisionFlow`; for workflows populate `diagramNodes` (3-4 nodes); for conceptual breakdowns populate `conceptMap`; for trade-offs populate `comparison`.',
      `- Active Mode Guidance: ${modeInstruction}`,
    ].join('\n');

    const safeHistoryText = history
      .filter(
        (m: unknown): m is { role: string; content: string } =>
          Boolean(m) &&
          typeof (m as { role?: unknown }).role === 'string' &&
          typeof (m as { content?: unknown }).content === 'string'
      )
      .map(
        (m: { role: string; content: string }) =>
          `${m.role === 'assistant' ? 'Mentor' : 'Learner'}: ${m.content.slice(0, 900)}`
      )
      .join('\n');

    const promptPayload = [
      '=== LEARNER & LESSON CONTEXT ===',
      JSON.stringify(
        {
          learnerName: context.learnerName,
          learnerLevel: context.learnerLevel,
          preferredDifficulty: context.preferredDifficulty,
          preferredLanguage: language,
          categoryName: context.categoryName ?? context.categoryId,
          subSkillName: context.subSkillName,
          learningPathTitle: context.learningPathTitle,
          moduleTitle: context.moduleTitle,
          lessonTitle: context.lessonTitle,
          lessonObjectives: context.lessonObjectives,
          conceptSummary: context.conceptSummary,
          practicalExample: context.practicalExample,
          exerciseTitle: context.exerciseTitle,
          exercisePrompt: context.exercisePrompt,
          learnerScratchpadNotes: context.learnerNotes || undefined,
          completedLessonsCount: Array.isArray(context.completedLessonIds)
            ? context.completedLessonIds.length
            : 0,
          completedQuestsCount: Array.isArray(context.completedQuestIds)
            ? context.completedQuestIds.length
            : 0,
          recentQuizScores: context.recentQuizScores,
        },
        null,
        2
      ),
      memory ? `=== LEARNING MEMORY ===\n${JSON.stringify(memory, null, 2)}` : '',
      safeHistoryText ? `=== RECENT CONVERSATION ===\n${safeHistoryText}` : '',
      `=== CURRENT LEARNER MESSAGE ===\n${message}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          timeout: 45_000,
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const configuredModel = getConfiguredGeminiModel();
      const { text: rawText, modelUsed } = await generateTutorContentWithRetry(
        ai,
        configuredModel,
        promptPayload,
        systemInstruction,
        TUTOR_RESPONSE_SCHEMA
      );

      const parsed = JSON.parse(rawText) as Record<string, unknown>;
      const rawBoard =
        parsed.boardContent && typeof parsed.boardContent === 'object'
          ? { ...(parsed.boardContent as Record<string, unknown>) }
          : {};
      const lessonTitleStr =
        typeof context.lessonTitle === 'string' && context.lessonTitle.trim()
          ? context.lessonTitle.trim()
          : 'Core Concept';
      const keywordsArr = Array.isArray(rawBoard.keywords)
        ? rawBoard.keywords.filter((k): k is string => typeof k === 'string' && k.trim().length > 0)
        : [];
      const existingScenes = Array.isArray(rawBoard.scenes)
        ? rawBoard.scenes.filter((s) => Boolean(s) && typeof s === 'object')
        : [];

      const normalizedScenes =
        existingScenes.length > 0
          ? existingScenes
          : [
              {
                id: 'scene-1',
                title:
                  typeof rawBoard.title === 'string' && rawBoard.title.trim()
                    ? rawBoard.title
                    : lessonTitleStr,
                narration:
                  typeof rawBoard.summary === 'string' && rawBoard.summary.trim()
                    ? rawBoard.summary
                    : typeof parsed.reply === 'string'
                      ? parsed.reply.split(/(?<=[.!?؟])\s+/).slice(0, 2).join(' ')
                      : lessonTitleStr,
                visualKind: 'nano_image',
                imagePrompt: `Clean modern educational illustration explaining "${lessonTitleStr}" in ${String(
                  context.subSkillName ?? 'this topic'
                )}.`,
                keyword: keywordsArr[0] ?? lessonTitleStr.split(' ')[0] ?? 'Concept',
                takeaway:
                  typeof rawBoard.inShort === 'string' && rawBoard.inShort.trim()
                    ? rawBoard.inShort
                    : lessonTitleStr,
                accentColor: 'purple',
              },
              {
                id: 'scene-2',
                title: keywordsArr[1] ?? 'Visual Structure',
                narration:
                  typeof parsed.reply === 'string'
                    ? parsed.reply.split(/(?<=[.!?؟])\s+/).slice(2, 4).join(' ') ||
                      (typeof rawBoard.summary === 'string' ? rawBoard.summary : lessonTitleStr)
                    : lessonTitleStr,
                visualKind: rawBoard.pieData
                  ? 'pie'
                  : rawBoard.chartData
                    ? 'chart'
                    : 'diagram',
                keyword: keywordsArr[1] ?? 'Flow',
                takeaway:
                  typeof rawBoard.inShort === 'string' && rawBoard.inShort.trim()
                    ? rawBoard.inShort
                    : lessonTitleStr,
                accentColor: 'cyan',
              },
              {
                id: 'scene-3',
                title: keywordsArr[2] ?? 'Practical Application',
                narration:
                  typeof context.practicalExample === 'string' && context.practicalExample.trim()
                    ? context.practicalExample
                    : typeof rawBoard.inShort === 'string'
                      ? rawBoard.inShort
                      : lessonTitleStr,
                visualKind: rawBoard.codeExample ? 'example' : 'comparison',
                keyword: keywordsArr[2] ?? 'Apply',
                takeaway:
                  typeof rawBoard.inShort === 'string' && rawBoard.inShort.trim()
                    ? rawBoard.inShort
                    : lessonTitleStr,
                accentColor: 'lime',
              },
            ];

      rawBoard.scenes = normalizedScenes;

      res.json({
        ...parsed,
        scenes: normalizedScenes,
        boardContent: rawBoard,
        model: modelUsed,
      });
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Unexpected Gemini API error.';
      const errName = err instanceof Error ? err.name : '';
      const lower = errMsg.toLowerCase();
      if (
        errName === 'TimeoutError' ||
        errName === 'AbortError' ||
        lower.includes('timeout') ||
        lower.includes('aborted')
      ) {
        res.status(504).json({
          error: 'AI Mentor request timed out waiting for Gemini API. Please try again.',
          code: 'AI_TIMEOUT',
        });
        return;
      }
      if (lower.includes('403') || lower.includes('permission') || lower.includes('api_key')) {
        res.status(502).json({
          error:
            'Unable to authenticate with Gemini API. Please check your GEMINI_API_KEY in Settings > Secrets.',
          code: 'API_KEY_INVALID',
        });
        return;
      }
      if (lower.includes('429') || lower.includes('quota') || lower.includes('resource_exhausted')) {
        res.status(429).json({
          error: 'Gemini API rate limit reached temporarily. Please wait a moment and try again.',
          code: 'RATE_LIMITED',
        });
        return;
      }
      if (isTransientHighDemandError(err)) {
        res.status(503).json({
          error: 'Gemini AI is temporarily experiencing high demand. Please retry in a few seconds.',
          code: 'HIGH_DEMAND',
        });
        return;
      }
      res.status(502).json({
        error: `AI Mentor request failed: ${errMsg}`,
        code: 'UPSTREAM_ERROR',
      });
    }
  });

  app.post('/api/tutor/evaluate', async (req: Request, res: Response) => {
    if (!isSameOriginOrClientHeader(req)) {
      res.status(403).json({ error: 'Invalid request origin.', code: 'INVALID_ORIGIN' });
      return;
    }

    const apiKey = getConfiguredGeminiApiKey();
    if (!apiKey) {
      res.status(503).json({
        error:
          'Live AI Evaluation backend is currently unconfigured. Set GEMINI_API_KEY in Settings > Secrets to evaluate submissions.',
        code: 'AI_UNAVAILABLE',
      });
      return;
    }

    const submission =
      typeof req.body?.submission === 'string' ? req.body.submission.trim() : '';
    const language =
      req.body?.language === 'ar' ? 'ar' : req.body?.language === 'fr' ? 'fr' : 'en';
    const context =
      req.body?.context && typeof req.body.context === 'object' ? req.body.context : null;
    const completedStepsCount =
      typeof req.body?.completedStepsCount === 'number' ? req.body.completedStepsCount : 0;
    const totalStepsCount =
      typeof req.body?.totalStepsCount === 'number' ? req.body.totalStepsCount : 0;
    const quizAnswered = Boolean(req.body?.quizAnswered);
    const quizCorrect = Boolean(req.body?.quizCorrect);

    if (!submission || submission.length < 10 || submission.length > 4000) {
      res.status(400).json({
        error:
          language === 'ar'
            ? 'اكتب إجابة فعلية للتمرين (10 أحرف على الأقل) قبل إرسالها للتقييم.'
            : language === 'fr'
              ? 'Rédigez une vraie réponse pratique (au moins 10 caractères) avant de l’envoyer pour évaluation.'
              : 'Write a real exercise response (at least 10 characters) before submitting for AI evaluation.',
        code: 'INVALID_SUBMISSION',
      });
      return;
    }

    if (!context) {
      res.status(400).json({
        error: 'Lesson context is required to evaluate your submission.',
        code: 'MISSING_CONTEXT',
      });
      return;
    }

    const configuredModel = getConfiguredGeminiModel();
    const systemInstruction = [
      'You are a rigorous yet encouraging SkillQuest AI Mentor & Evaluator.',
      'Assess the learner’s ACTUAL submitted work strictly against the lesson objectives and exercise prompt.',
      language === 'ar'
        ? 'Language Requirement: Write ALL evaluation fields (`summary`, `strengths`, `mistakes`, `improvementGuidance`, `applyChallenge`, `nextRecommendation`) in clear, natural Arabic.'
        : language === 'fr'
          ? 'Language Requirement: Write ALL evaluation fields (`summary`, `strengths`, `mistakes`, `improvementGuidance`, `applyChallenge`, `nextRecommendation`) in clear, natural French.'
          : 'Language Requirement: Write all evaluation fields in clear, natural English.',
      'Rules:',
      '- Never automatically pass vague, placeholder, off-topic, or one-word answers. Score honestly from 0 to 100.',
      '- Set `passed: true` ONLY when score >= 70 and the learner clearly addressed the exercise requirements.',
      '- List concrete strengths found in their submission, specific mistakes or missing details, and clear guidance to improve.',
      '- Provide a practical `applyChallenge` bridging this lesson to real-world application.',
    ].join('\n');

    const promptPayload = JSON.stringify(
      {
        lesson: {
          subSkillName: context.subSkillName,
          lessonTitle: context.lessonTitle,
          objectives: context.lessonObjectives,
          conceptSummary: context.conceptSummary,
          exerciseTitle: context.exerciseTitle,
          exercisePrompt: context.exercisePrompt,
        },
        learnerStatus: {
          learnerLevel: context.learnerLevel,
          preferredDifficulty: context.preferredDifficulty,
          checklistProgress: `${completedStepsCount}/${totalStepsCount}`,
          quizAnswered,
          quizCorrect,
        },
        actualLearnerSubmission: submission,
      },
      null,
      2
    );

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          timeout: 30_000,
          headers: { 'User-Agent': 'aistudio-build' },
        },
      });

      const { text: rawText, modelUsed } = await generateTutorContentWithRetry(
        ai,
        configuredModel,
        `Evaluate this learner exercise submission:\n\n${promptPayload}`,
        systemInstruction,
        TUTOR_EVALUATION_SCHEMA
      );

      const parsed = JSON.parse(rawText) as Record<string, unknown>;
      res.json({
        ...parsed,
        model: modelUsed,
        evaluatedAt: new Date().toISOString(),
      });
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Unexpected evaluation error.';
      const errName = err instanceof Error ? err.name : '';
      const lower = errMsg.toLowerCase();
      if (
        errName === 'TimeoutError' ||
        errName === 'AbortError' ||
        lower.includes('timeout') ||
        lower.includes('aborted')
      ) {
        res.status(504).json({
          error: 'AI evaluation timed out. Please try again.',
          code: 'AI_TIMEOUT',
        });
        return;
      }
      if (lower.includes('429') || lower.includes('quota')) {
        res.status(429).json({
          error: 'Gemini API rate limit reached temporarily. Please wait a moment and try again.',
          code: 'RATE_LIMITED',
        });
        return;
      }
      if (isTransientHighDemandError(err)) {
        res.status(503).json({
          error: 'Gemini AI is temporarily experiencing high demand. Please retry in a few seconds.',
          code: 'HIGH_DEMAND',
        });
        return;
      }
      res.status(502).json({
        error: `AI evaluation failed: ${errMsg}`,
        code: 'UPSTREAM_ERROR',
      });
    }
  });

  app.post('/api/tutor/tts', async (req: Request, res: Response) => {
    if (!isSameOriginOrClientHeader(req)) {
      res.status(403).json({ error: 'Invalid request origin.', code: 'INVALID_ORIGIN' });
      return;
    }

    const apiKey = getConfiguredGeminiApiKey();
    if (!apiKey) {
      res.status(503).json({
        error: 'Gemini Voice TTS is unconfigured. Falling back to browser speech.',
        code: 'TTS_UNAVAILABLE',
      });
      return;
    }

    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const language =
      req.body?.language === 'ar' ? 'ar' : req.body?.language === 'fr' ? 'fr' : 'en';
    const requestedVoice = typeof req.body?.voiceName === 'string' ? req.body.voiceName : 'Kore';
    const voiceTier = req.body?.voiceTier === 'studio' ? 'studio' : 'lite';
    const ttsModel =
      voiceTier === 'studio' ? 'gemini-3.8-flash-tts' : 'gemini-3.8-flash-lite-tts';
    const ALLOWED_VOICES = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);
    const voiceName = ALLOWED_VOICES.has(requestedVoice) ? requestedVoice : 'Kore';

    if (!text || text.length > 1800) {
      res.status(400).json({
        error: 'TTS text must be between 1 and 1800 characters.',
        code: 'INVALID_INPUT',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          timeout: 25_000,
          headers: { 'User-Agent': 'aistudio-build' },
        },
      });

      const stylePrompt =
        voiceTier === 'studio'
          ? language === 'ar'
            ? 'Warm, expressive, human-like conversational AI tutor speaking naturally like an interactive voice assistant'
            : language === 'fr'
              ? 'Warm, expressive, natural conversational French tutor speaking with lively clarity'
              : 'Warm, expressive, natural conversational AI mentor speaking with engaging pacing and clarity'
          : language === 'ar'
            ? 'Warm, encouraging, articulate Arabic teacher explaining concepts clearly'
            : language === 'fr'
              ? 'Warm, encouraging, articulate French teacher explaining concepts clearly'
              : 'Warm, encouraging, articulate English skill mentor teaching clearly';

      const modelsToTry =
        ttsModel === 'gemini-3.8-flash-tts'
          ? ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts']
          : ['gemini-3.8-flash-lite-tts'];

      let base64Audio: string | undefined;
      let usedTtsModel = ttsModel;
      let lastTtsErr: unknown;

      for (const candidateModel of modelsToTry) {
        for (let attempt = 0; attempt < 2; attempt += 1) {
          try {
            const response = await ai.models.generateContent({
              model: candidateModel,
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      text,
                      speechMetadata: {
                        style: stylePrompt,
                      },
                    },
                  ],
                },
              ],
              config: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName },
                  },
                },
                abortSignal: AbortSignal.timeout(25_000),
              },
            });

            const candidateAudio =
              response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
            if (candidateAudio) {
              base64Audio = candidateAudio;
              usedTtsModel = candidateModel;
              break;
            }
          } catch (attemptErr: unknown) {
            lastTtsErr = attemptErr;
            if (isTransientHighDemandError(attemptErr) && attempt === 0) {
              await new Promise((resolve) => setTimeout(resolve, 650));
              continue;
            }
            if (!isTransientHighDemandError(attemptErr)) {
              throw attemptErr;
            }
          }
        }
        if (base64Audio) break;
      }

      if (!base64Audio) {
        if (lastTtsErr) {
          throw lastTtsErr;
        }
        res.status(502).json({
          error: 'No audio returned by Gemini TTS model.',
          code: 'EMPTY_TTS_AUDIO',
        });
        return;
      }

      res.json({
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
        model: usedTtsModel,
      });
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'TTS request failed.';
      res.status(502).json({
        error: `Gemini TTS failed: ${errMsg}`,
        code: 'TTS_ERROR',
      });
    }
  });

  // In-memory LRU cache for dual-engine (Gemini + ChatGPT/OpenAI) scene visuals
  const sceneImageCache = new Map<
    string,
    { dataUrl: string; model: string; provider: 'gemini' | 'openai'; caption?: string }
  >();

  async function generateWithGeminiImage(
    apiKey: string,
    styledPrompt: string,
    quality: 'lite' | 'hd',
    aspectRatio: '16:9' | '4:3' | '1:1',
    useSearchGrounding: boolean
  ): Promise<{ dataUrl: string; model: string; provider: 'gemini'; caption?: string }> {
    const modelName =
      quality === 'hd' ? 'gemini-nano-banana-2.1' : 'gemini-3.1-flash-lite-image';
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        timeout: 40_000,
        headers: { 'User-Agent': 'aistudio-build' },
      },
    });

    const config: Record<string, unknown> = {
      imageConfig:
        quality === 'hd' ? { aspectRatio, imageSize: '1K' } : { aspectRatio },
      abortSignal: AbortSignal.timeout(40_000),
    };

    if (quality === 'hd' && useSearchGrounding) {
      config.tools = [
        {
          googleSearch: {
            searchTypes: {
              webSearch: {},
              imageSearch: {},
            },
          },
        },
      ];
    }

    const response = await ai.models.generateContent({
      model: modelName,
      contents: {
        parts: [{ text: styledPrompt }],
      },
      config,
    });

    let dataUrl = '';
    let caption = '';

    for (const part of response.candidates?.[0]?.content?.parts ?? []) {
      if (part.inlineData?.data && !dataUrl) {
        const mime = part.inlineData.mimeType ?? 'image/png';
        dataUrl = `data:${mime};base64,${part.inlineData.data}`;
      } else if (part.text) {
        caption = `${caption} ${part.text}`.trim();
      }
    }

    if (!dataUrl) {
      throw new Error('Gemini image model returned no image bytes.');
    }

    return {
      dataUrl,
      model: modelName,
      provider: 'gemini',
      caption: caption || undefined,
    };
  }

  async function generateWithOpenAiImage(
    apiKey: string,
    styledPrompt: string,
    quality: 'lite' | 'hd',
    aspectRatio: '16:9' | '4:3' | '1:1'
  ): Promise<{ dataUrl: string; model: string; provider: 'openai'; caption?: string }> {
    const gptImageSize =
      aspectRatio === '1:1' ? '1024x1024' : '1536x1024';

    const callOpenAi = async (model: 'gpt-image-1' | 'dall-e-3') => {
      const payload: Record<string, unknown> =
        model === 'gpt-image-1'
          ? {
              model: 'gpt-image-1',
              prompt: styledPrompt,
              size: gptImageSize,
              quality: quality === 'hd' ? 'high' : 'medium',
            }
          : {
              model: 'dall-e-3',
              prompt: styledPrompt,
              size: aspectRatio === '1:1' ? '1024x1024' : '1792x1024',
              quality: quality === 'hd' ? 'hd' : 'standard',
              response_format: 'b64_json',
            };

      const res = await fetch('https://api.openai.com/v1/images/generations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(45_000),
      });

      const body = (await res.json().catch(() => ({}))) as {
        data?: Array<{ b64_json?: string; revised_prompt?: string }>;
        error?: { message?: string; code?: string };
      };

      if (!res.ok) {
        const msg = body?.error?.message || `OpenAI HTTP ${res.status}`;
        const err = new Error(msg) as Error & { status?: number };
        err.status = res.status;
        throw err;
      }

      const b64 = body?.data?.[0]?.b64_json;
      if (!b64) {
        throw new Error('OpenAI did not return base64 image data.');
      }

      return {
        dataUrl: `data:image/png;base64,${b64}`,
        model,
        provider: 'openai' as const,
        caption: body?.data?.[0]?.revised_prompt,
      };
    };

    try {
      return await callOpenAi('gpt-image-1');
    } catch (firstErr) {
      const msg = (firstErr instanceof Error ? firstErr.message : '').toLowerCase();
      if (msg.includes('gpt-image-1') || msg.includes('verified') || msg.includes('model')) {
        return await callOpenAi('dall-e-3');
      }
      throw firstErr;
    }
  }

  app.post('/api/tutor/generate-image', async (req: Request, res: Response) => {
    if (!isSameOriginOrClientHeader(req)) {
      res.status(403).json({ error: 'Invalid request origin.', code: 'INVALID_ORIGIN' });
      return;
    }

    const geminiKey = getConfiguredGeminiApiKey();
    const openAiKey = getConfiguredOpenAiApiKey();
    if (!geminiKey && !openAiKey) {
      res.status(503).json({
        error: 'Configure GEMINI_API_KEY or OPENAI_API_KEY in Secrets to enable AI illustrations.',
        code: 'AI_UNAVAILABLE',
      });
      return;
    }

    const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
    const quality = req.body?.quality === 'hd' ? 'hd' : 'lite';
    const providerPreference =
      req.body?.providerPreference === 'gemini' || req.body?.providerPreference === 'openai'
        ? req.body.providerPreference
        : 'auto';
    const useSearchGrounding = Boolean(req.body?.useSearchGrounding) && quality === 'hd';
    const aspectRatio: '16:9' | '4:3' | '1:1' =
      req.body?.aspectRatio === '1:1' ||
      req.body?.aspectRatio === '4:3' ||
      req.body?.aspectRatio === '16:9'
        ? req.body.aspectRatio
        : '16:9';

    if (!prompt || prompt.length < 4 || prompt.length > 1500) {
      res.status(400).json({
        error: 'Image prompt must be between 4 and 1500 characters.',
        code: 'INVALID_INPUT',
      });
      return;
    }

    const cacheKey = `${providerPreference}::${quality}::${aspectRatio}::${useSearchGrounding ? 'g' : 'n'}::${prompt.toLowerCase()}`;
    const cached = sceneImageCache.get(cacheKey);
    if (cached) {
      res.json({ ...cached, cached: true });
      return;
    }

    const styledPrompt = [
      'Clean modern educational visual illustration for an interactive digital classroom whiteboard.',
      'Deep midnight navy backdrop (#0A0D1E) with crisp violet (#8B5CF6), sky cyan (#38BDF8), and neon lime (#B6F36A) highlights.',
      'Clear visual focal diagram/illustration with high contrast, sleek 3D vector aesthetic, zero cluttered paragraphs of tiny text.',
      `Scene concept: ${prompt}`,
    ].join(' ');

    const order: Array<'gemini' | 'openai'> =
      providerPreference === 'openai'
        ? ['openai', 'gemini']
        : providerPreference === 'gemini'
          ? ['gemini', 'openai']
          : geminiKey && openAiKey
            ? ['gemini', 'openai']
            : openAiKey
              ? ['openai']
              : ['gemini'];

    let lastError: unknown = null;

    for (const engine of order) {
      if (engine === 'gemini' && !geminiKey) continue;
      if (engine === 'openai' && !openAiKey) continue;

      try {
        const result =
          engine === 'openai'
            ? await generateWithOpenAiImage(openAiKey!, styledPrompt, quality, aspectRatio)
            : await generateWithGeminiImage(
                geminiKey!,
                styledPrompt,
                quality,
                aspectRatio,
                useSearchGrounding
              );

        if (sceneImageCache.size >= 64) {
          const oldestKey = sceneImageCache.keys().next().value;
          if (oldestKey) sceneImageCache.delete(oldestKey);
        }
        sceneImageCache.set(cacheKey, result);
        res.json({ ...result, cached: false });
        return;
      } catch (err: unknown) {
        lastError = err;
        // In auto mode, continue seamlessly to the next available provider
        if (providerPreference !== 'auto') {
          break;
        }
      }
    }

    const errMsg = lastError instanceof Error ? lastError.message : 'AI image generation failed.';
    const lower = errMsg.toLowerCase();
    if (
      lower.includes('billing') ||
      lower.includes('paid') ||
      lower.includes('403') ||
      lower.includes('permission') ||
      lower.includes('not enabled') ||
      lower.includes('failed_precondition')
    ) {
      res.status(402).json({
        error:
          'AI illustration generation requires a paid Gemini or OpenAI API key. Using interactive visual fallback.',
        code: 'PAID_KEY_REQUIRED',
      });
      return;
    }
    if (lower.includes('429') || lower.includes('quota') || lower.includes('resource_exhausted')) {
      res.status(429).json({
        error: 'Image generation rate limit reached temporarily.',
        code: 'RATE_LIMITED',
      });
      return;
    }
    res.status(502).json({
      error: `Image generation failed: ${errMsg}`,
      code: 'IMAGE_GEN_ERROR',
    });
  });

  app.post(
    '/api/tutor/transcribe',
    express.json({ limit: '4mb' }),
    async (req: Request, res: Response) => {
      if (!isSameOriginOrClientHeader(req)) {
        res.status(403).json({ error: 'Invalid request origin.', code: 'INVALID_ORIGIN' });
        return;
      }

      const apiKey = getConfiguredGeminiApiKey();
      if (!apiKey) {
        res.status(503).json({
          error: 'Gemini transcription unavailable.',
          code: 'AI_UNAVAILABLE',
        });
        return;
      }

      const audioBase64 =
        typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64.trim() : '';
      const mimeType =
        typeof req.body?.mimeType === 'string' && req.body.mimeType.startsWith('audio/')
          ? req.body.mimeType
          : 'audio/webm';
      const language =
        req.body?.language === 'ar' ? 'ar' : req.body?.language === 'fr' ? 'fr' : 'en';

      if (!audioBase64 || audioBase64.length < 32) {
        res.status(400).json({
          error: 'Recorded audio payload is empty.',
          code: 'INVALID_AUDIO',
        });
        return;
      }

      try {
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: {
            timeout: 25_000,
            headers: { 'User-Agent': 'aistudio-build' },
          },
        });

        const promptText =
          language === 'ar'
            ? 'Transcribe this learner speech accurately into Arabic text (keep English technical terms as spoken). Return only the transcript.'
            : language === 'fr'
              ? 'Transcribe this learner speech accurately into French text. Return only the transcript.'
              : 'Transcribe this learner speech accurately into English text. Return only the transcript.';

        const response = await ai.models.generateContent({
          model: 'gemini-3.5-transcribe',
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType,
                  data: audioBase64,
                },
              },
              { text: promptText },
            ],
          },
          config: {
            abortSignal: AbortSignal.timeout(25_000),
          },
        });

        const transcript = (response.text ?? '').trim();
        res.json({ transcript, model: 'gemini-3.5-transcribe' });
      } catch (err: unknown) {
        const errMsg = err instanceof Error ? err.message : 'Transcription failed.';
        res.status(502).json({
          error: `Audio transcription failed: ${errMsg}`,
          code: 'TRANSCRIBE_ERROR',
        });
      }
    }
  );

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtml = path.join(distDir, 'index.html');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response, next: NextFunction) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
        return;
      }
      res.status(404).send('Build output not found.');
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SkillQuest server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
