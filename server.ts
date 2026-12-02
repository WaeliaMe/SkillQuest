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

  function stripTextForSpeech(raw: string): string {
    return raw
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/^#{1,6}\s+/gm, '')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/[\r\n]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function ensureWavBase64(base64Audio: string): string {
    const rawBuf = Buffer.from(base64Audio, 'base64');
    if (
      rawBuf.length >= 12 &&
      rawBuf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      rawBuf.subarray(8, 12).toString('ascii') === 'WAVE'
    ) {
      return base64Audio;
    }
    // Wrap raw 24kHz 16-bit mono PCM in a standard 44-byte RIFF/WAVE header
    const sampleRate = 24000;
    const numChannels = 1;
    const bitsPerSample = 16;
    const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
    const blockAlign = (numChannels * bitsPerSample) / 8;
    const dataSize = rawBuf.length;
    const header = Buffer.alloc(44);
    header.write('RIFF', 0);
    header.writeUInt32LE(36 + dataSize, 4);
    header.write('WAVE', 8);
    header.write('fmt ', 12);
    header.writeUInt32LE(16, 16);
    header.writeUInt16LE(1, 20);
    header.writeUInt16LE(numChannels, 22);
    header.writeUInt32LE(sampleRate, 24);
    header.writeUInt32LE(byteRate, 28);
    header.writeUInt16LE(blockAlign, 32);
    header.writeUInt16LE(bitsPerSample, 34);
    header.write('data', 36);
    header.writeUInt32LE(dataSize, 40);
    return Buffer.concat([header, rawBuf]).toString('base64');
  }

  app.post('/api/tutor/tts', async (req: Request, res: Response) => {
    if (!isSameOriginOrClientHeader(req)) {
      res.status(403).json({ error: 'Invalid request origin.', code: 'INVALID_ORIGIN' });
      return;
    }

    const apiKey = getConfiguredGeminiApiKey();
    if (!apiKey) {
      res.status(503).json({
        error: 'Gemini Voice TTS is unconfigured.',
        code: 'TTS_UNAVAILABLE',
      });
      return;
    }

    const rawText = typeof req.body?.text === 'string' ? req.body.text : '';
    const text = stripTextForSpeech(rawText).slice(0, 1750);
    const language =
      req.body?.language === 'ar' ? 'ar' : req.body?.language === 'fr' ? 'fr' : 'en';
    // Lock to ONE single consistent clear voice across the entire app
    const voiceName = 'Kore';

    if (!text) {
      res.status(400).json({
        error: 'TTS text must be non-empty.',
        code: 'INVALID_INPUT',
      });
      return;
    }

    try {
      // Speech generation calls require apiVersion: 'v1beta'
      const ttsAi = new GoogleGenAI({
        apiKey,
        httpOptions: {
          apiVersion: 'v1beta',
          timeout: 25_000,
          headers: { 'User-Agent': 'aistudio-build' },
        },
      });

      const stylePrompt =
        language === 'ar'
          ? 'Warm, encouraging, crystal-clear Arabic educator speaking naturally at a steady teaching pace'
          : language === 'fr'
            ? 'Warm, encouraging, crystal-clear French educator speaking naturally at a steady teaching pace'
            : 'Warm, encouraging, crystal-clear skill mentor speaking naturally at a steady teaching pace';

      const modelsToTry = ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'];

      let base64Audio: string | undefined;
      let usedTtsModel = 'gemini-3.8-flash-lite-tts';
      let lastTtsErr: unknown;

      for (const candidateModel of modelsToTry) {
        for (let attempt = 0; attempt < 2; attempt += 1) {
          try {
            const response = await ttsAi.models.generateContent({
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
              base64Audio = ensureWavBase64(candidateAudio);
              usedTtsModel = candidateModel;
              break;
            }
          } catch (attemptErr: unknown) {
            lastTtsErr = attemptErr;
            if (isTransientHighDemandError(attemptErr) && attempt === 0) {
              await new Promise((resolve) => setTimeout(resolve, 500));
              continue;
            }
            if (!isTransientHighDemandError(attemptErr)) {
              break;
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

  function isPaidKeyOrQuotaLockError(errMsg: string): boolean {
    const lower = errMsg.toLowerCase();
    if (
      lower.includes('limit: 0') ||
      lower.includes('free tier') ||
      lower.includes('free_tier') ||
      lower.includes('freetier') ||
      lower.includes('billing_hard_limit') ||
      lower.includes('insufficient_quota') ||
      lower.includes('api_key_invalid') ||
      lower.includes('api key not valid') ||
      lower.includes('paid') ||
      lower.includes('403') ||
      lower.includes('permission_denied') ||
      lower.includes('permission') ||
      lower.includes('not enabled') ||
      lower.includes('failed_precondition')
    ) {
      return true;
    }
    if (lower.includes('billing') && !lower.includes('retry in')) {
      return true;
    }
    return false;
  }

  const geminiPaidRasterBlockedUntil = new Map<string, number>();

  function sanitizeSvgMarkup(raw: string): string | null {
    let cleaned = raw
      .replace(/^```(?:svg|xml|html)?\s*/i, '')
      .replace(/```\s*$/i, '')
      .trim();

    const startIdx = cleaned.search(/<svg\b/i);
    const endIdx = cleaned.lastIndexOf('</svg>');
    if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
      return null;
    }

    cleaned = cleaned.slice(startIdx, endIdx + 6);

    // Strip dangerous/external tags and attributes while keeping rich SVG vector geometry
    cleaned = cleaned
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
      .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
      .replace(/<object[\s\S]*?<\/object>/gi, '')
      .replace(/<embed[^>]*\/?>/gi, '')
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/javascript\s*:/gi, '')
      .replace(/\s(?:xlink:)?href\s*=\s*(?:"https?:[^"]*"|'https?:[^']*')/gi, '')
      .replace(/\ssrc\s*=\s*(?:"https?:[^"]*"|'https?:[^']*')/gi, '')
      // Escape bare ampersands so SVG XML always parses cleanly in <img> tags
      .replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g, '&amp;');

    if (!/xmlns\s*=\s*["']http:\/\/www\.w3\.org\/2000\/svg["']/i.test(cleaned)) {
      cleaned = cleaned.replace(/<svg\b/i, '<svg xmlns="http://www.w3.org/2000/svg"');
    }

    return cleaned;
  }

  async function generateWithGeminiFreeVector(
    apiKey: string,
    sceneConcept: string,
    _quality: 'lite' | 'hd',
    aspectRatio: '16:9' | '4:3' | '1:1' | '9:16',
    slideMeta?: {
      sceneNumber?: number;
      totalScenes?: number;
      lessonTitle?: string;
      language?: 'en' | 'ar' | 'fr';
    }
  ): Promise<{ dataUrl: string; model: string; provider: 'gemini'; caption?: string }> {
    const dims =
      aspectRatio === '9:16'
        ? { w: 720, h: 1120 }
        : aspectRatio === '1:1'
          ? { w: 960, h: 960 }
          : aspectRatio === '4:3'
            ? { w: 1120, h: 840 }
            : { w: 1440, h: 810 };

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        timeout: 24_000,
        headers: { 'User-Agent': 'aistudio-build' },
      },
    });

    const isPortrait = aspectRatio === '9:16';
    const hasArabicChars =
      slideMeta?.language === 'ar' || /[\u0600-\u06FF]/.test(sceneConcept);
    const sceneBadge =
      slideMeta?.sceneNumber && slideMeta?.totalScenes
        ? hasArabicChars
          ? `المشهد ${slideMeta.sceneNumber} من ${slideMeta.totalScenes}`
          : slideMeta?.language === 'fr'
            ? `Scène ${slideMeta.sceneNumber} / ${slideMeta.totalScenes}`
            : `Scene ${slideMeta.sceneNumber} / ${slideMeta.totalScenes}`
        : hasArabicChars
          ? 'شريحة تعليمية'
          : 'Slide 01';

    const vectorPrompt = [
      `Design a museum-grade, Keynote/presentation-caliber educational SVG slide (output ONLY valid raw <svg>...</svg> markup, NO markdown fences, NO extra prose).`,
      `Root tag MUST be: <svg viewBox="0 0 ${dims.w} ${dims.h}" xmlns="http://www.w3.org/2000/svg">`,
      `Presentation Context:`,
      slideMeta?.lessonTitle ? `- Lesson: ${slideMeta.lessonTitle}` : '',
      `- Slide Indicator Badge MUST appear cleanly inside the top header of this SVG slide: "${sceneBadge}"`,
      `- Slide Content & Visual Concept: ${sceneConcept}`,
      `Layout & Responsive Composition (${isPortrait ? 'MOBILE PORTRAIT 9:16 — TALL & AIRY' : 'DESKTOP WIDESCREEN 16:9 — CINEMATIC PRESENTATION'}):`,
      isPortrait
        ? `- Use a spacious vertical 3-band presentation layout across 720x1120 so there is zero empty dead space AND zero overcrowding:
  1) Top Header Band (y: 44..175): integrated pill badge "${sceneBadge}", crisp main title (26-30px bold), subtle glowing divider line.
  2) Hero Diagram & Explanatory Illustration Band (y: 200..660): central educational diagram, illustrated workflow, concept nodes, or visual metaphor with custom vector icons and glowing arrows connecting clear steps.
  3) Key Takeaways & Supporting Mini-Visual Band (y: 690..1050): 2-3 clean spacious explanation cards with generous breathing room (gap >= 24px) and a concise highlighted bottom takeaway bar.`
        : `- Use an executive 2-column widescreen presentation deck layout across 1440x810:
  1) Top Header Band (y: 40..145): integrated slide pill "${sceneBadge}" on one side, crisp main slide headline (28-34px bold) + subtle subtitle/accent line.
  2) Left/Primary Zone (~58% width): rich illustrated educational diagram, process flowchart, architecture stack, data chart, or visual comparison with custom geometric vector icons, glowing arrows, and crisp labels.
  3) Right/Supporting Zone (~36% width): 2-3 clean structured teaching cards or an extra explanatory mini-illustration showing "How it works" / practical example so the student grasps it at a glance.
  4) Bottom Takeaway Strip (y: 710..770): clean single-line highlighted takeaway banner inside safe margin.`,
      `Visual Style & Legibility Rules:`,
      `- Background: Deep midnight-navy gradient (#070B19 to #0E1530) with subtle atmospheric radial light orbs and faint dot-matrix/blueprint lines (opacity 0.07).`,
      `- Color Palette: Electric cyan (#38BDF8), royal violet (#8B5CF6), neon lime (#B6F36A), and warm gold (#FBBF24); crisp off-white (#F8FAFC) headings and high-contrast slate (#CBD5E1) sublabels.`,
      `- Generous Margins & Zero Text Overflow: Maintain >= 44px outer safe margin, >= 24px card spacing, concise labels (2-6 words per box) centered cleanly inside generously sized rounded cards so NO text ever clips or touches borders. Use font-family="system-ui, -apple-system, 'Segoe UI', Tahoma, sans-serif".`,
      hasArabicChars
        ? `- Arabic Presentation Mode: Render headings, badge ("${sceneBadge}"), diagram labels, and explanation points in crystal-clear natural Arabic (or concise bilingual technical keywords where helpful), keeping plenty of horizontal width inside boxes so Arabic text fits cleanly without clipping.`
        : `- Keep copy scannable, concise, and presentation-grade (never walls of tiny text).`,
      `- Strictly valid XML (<defs> gradients, proper closing tags, escape & as &amp;, total size ~5KB–16KB).`,
    ]
      .filter(Boolean)
      .join('\n');

    const candidateModels: Array<{ model: string; useLowThinking?: boolean }> = [
      { model: 'gemini-3.1-flash-lite' },
      { model: 'gemini-4-hydrogen', useLowThinking: true },
    ];

    let lastErr: unknown = null;
    for (const candidate of candidateModels) {
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          const response = await ai.models.generateContent({
            model: candidate.model,
            contents: vectorPrompt,
            config: candidate.useLowThinking
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : undefined,
          });

          const svg = sanitizeSvgMarkup(response.text ?? '');
          if (svg && svg.length > 260) {
            const base64 = Buffer.from(svg, 'utf8').toString('base64');
            return {
              dataUrl: `data:image/svg+xml;base64,${base64}`,
              model: `${candidate.model} (Presentation Slide)`,
              provider: 'gemini',
              caption: 'Educational presentation slide generated by Gemini',
            };
          }
        } catch (err: unknown) {
          lastErr = err;
          if (!isTransientHighDemandError(err)) break;
        }
      }
    }

    throw lastErr instanceof Error ? lastErr : new Error('Gemini free vector generation failed.');
  }

  async function generateWithGeminiImage(
    apiKey: string,
    styledPrompt: string,
    quality: 'lite' | 'hd',
    aspectRatio: '16:9' | '4:3' | '1:1' | '9:16',
    useSearchGrounding: boolean
  ): Promise<{ dataUrl: string; model: string; provider: 'gemini'; caption?: string }> {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        timeout: 45_000,
        headers: { 'User-Agent': 'aistudio-build' },
      },
    });

    const invokeModel = async (
      modelName: 'gemini-3.1-flash-lite-image' | 'gemini-nano-banana-2.1',
      withSearch: boolean
    ) => {
      const config: Record<string, unknown> = {
        imageConfig:
          modelName === 'gemini-nano-banana-2.1'
            ? { aspectRatio, imageSize: '1K' }
            : { aspectRatio },
      };

      if (modelName === 'gemini-nano-banana-2.1' && withSearch) {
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
        const finishReason = response.candidates?.[0]?.finishReason;
        throw new Error(
          finishReason
            ? `Gemini image model returned no image (${finishReason}).`
            : 'Gemini image model returned no image bytes.'
        );
      }

      return {
        dataUrl,
        model: modelName,
        provider: 'gemini' as const,
        caption: caption || undefined,
      };
    };

    const primaryModel: 'gemini-3.1-flash-lite-image' | 'gemini-nano-banana-2.1' =
      quality === 'hd' ? 'gemini-nano-banana-2.1' : 'gemini-3.1-flash-lite-image';

    try {
      return await invokeModel(primaryModel, quality === 'hd' && useSearchGrounding);
    } catch (firstErr: unknown) {
      const msg = firstErr instanceof Error ? firstErr.message : String(firstErr);
      if (isPaidKeyOrQuotaLockError(msg)) {
        throw firstErr;
      }

      if (primaryModel === 'gemini-nano-banana-2.1') {
        if (useSearchGrounding) {
          try {
            return await invokeModel('gemini-nano-banana-2.1', false);
          } catch (noToolErr: unknown) {
            const noToolMsg = noToolErr instanceof Error ? noToolErr.message : String(noToolErr);
            if (isPaidKeyOrQuotaLockError(noToolMsg)) {
              throw noToolErr;
            }
          }
        }
        return await invokeModel('gemini-3.1-flash-lite-image', false);
      }

      throw firstErr;
    }
  }

  async function generateWithOpenAiImage(
    apiKey: string,
    styledPrompt: string,
    quality: 'lite' | 'hd',
    aspectRatio: '16:9' | '4:3' | '1:1' | '9:16'
  ): Promise<{ dataUrl: string; model: string; provider: 'openai'; caption?: string }> {
    const gptImageSize =
      aspectRatio === '1:1'
        ? '1024x1024'
        : aspectRatio === '9:16'
          ? '1024x1536'
          : '1536x1024';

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
              size:
                aspectRatio === '1:1'
                  ? '1024x1024'
                  : aspectRatio === '9:16'
                    ? '1024x1792'
                    : '1792x1024',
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
        error: 'Configure GEMINI_API_KEY in Secrets to enable AI illustrations.',
        code: 'AI_UNAVAILABLE',
      });
      return;
    }

    const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
    const quality = req.body?.quality === 'hd' ? 'hd' : 'lite';
    const providerPreference =
      req.body?.providerPreference === 'gemini' ||
      req.body?.providerPreference === 'openai' ||
      req.body?.providerPreference === 'auto'
        ? req.body.providerPreference
        : 'gemini';
    const useSearchGrounding = Boolean(req.body?.useSearchGrounding) && quality === 'hd';
    const aspectRatio: '16:9' | '4:3' | '1:1' | '9:16' =
      req.body?.aspectRatio === '1:1' ||
      req.body?.aspectRatio === '4:3' ||
      req.body?.aspectRatio === '9:16' ||
      req.body?.aspectRatio === '16:9'
        ? req.body.aspectRatio
        : '16:9';
    const sceneNumber =
      typeof req.body?.sceneNumber === 'number' && req.body.sceneNumber > 0
        ? Math.floor(req.body.sceneNumber)
        : undefined;
    const totalScenes =
      typeof req.body?.totalScenes === 'number' && req.body.totalScenes > 0
        ? Math.floor(req.body.totalScenes)
        : undefined;
    const lessonTitle =
      typeof req.body?.lessonTitle === 'string' ? req.body.lessonTitle.trim().slice(0, 120) : undefined;
    const slideLanguage: 'en' | 'ar' | 'fr' =
      req.body?.language === 'ar' ? 'ar' : req.body?.language === 'fr' ? 'fr' : 'en';

    if (!prompt || prompt.length < 4 || prompt.length > 2000) {
      res.status(400).json({
        error: 'Image prompt must be between 4 and 2000 characters.',
        code: 'INVALID_INPUT',
      });
      return;
    }

    const cacheKey = `${providerPreference}::${quality}::${aspectRatio}::${slideLanguage}::${sceneNumber ?? 0}/${totalScenes ?? 0}::${useSearchGrounding ? 'g' : 'n'}::${prompt.toLowerCase()}`;
    const cached = sceneImageCache.get(cacheKey);
    if (cached) {
      res.json({ ...cached, cached: true });
      return;
    }

    const styledPrompt = [
      'Clean modern educational presentation slide visual for an interactive digital classroom.',
      'Deep midnight navy backdrop (#0A0D1E) with crisp violet (#8B5CF6), sky cyan (#38BDF8), and neon lime (#B6F36A) highlights.',
      'Clear visual focal diagram/illustration with high contrast, sleek 3D vector aesthetic, structured layout, zero cluttered paragraphs.',
      sceneNumber && totalScenes ? `Include subtle header tag "Scene ${sceneNumber}/${totalScenes}".` : '',
      `Scene concept: ${prompt}`,
    ]
      .filter(Boolean)
      .join(' ');

    const storeAndRespond = (result: {
      dataUrl: string;
      model: string;
      provider: 'gemini' | 'openai';
      caption?: string;
    }) => {
      if (sceneImageCache.size >= 64) {
        const oldestKey = sceneImageCache.keys().next().value;
        if (oldestKey) sceneImageCache.delete(oldestKey);
      }
      sceneImageCache.set(cacheKey, result);
      res.json({ ...result, cached: false });
    };

    const geminiKeyHash = geminiKey
      ? crypto.createHash('sha256').update(geminiKey).digest('hex').slice(0, 16)
      : '';

    const tryGeminiFreeOrPaid = async (): Promise<
      | { dataUrl: string; model: string; provider: 'gemini'; caption?: string }
      | null
    > => {
      if (!geminiKey) return null;
      const blockedUntil = geminiPaidRasterBlockedUntil.get(geminiKeyHash) ?? 0;
      if (Date.now() > blockedUntil) {
        try {
          return await generateWithGeminiImage(
            geminiKey,
            styledPrompt,
            quality,
            aspectRatio,
            useSearchGrounding
          );
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          if (!isPaidKeyOrQuotaLockError(msg)) {
            throw err;
          }
          geminiPaidRasterBlockedUntil.set(geminiKeyHash, Date.now() + 120_000);
        }
      }
      return await generateWithGeminiFreeVector(geminiKey, prompt, quality, aspectRatio, {
        sceneNumber,
        totalScenes,
        lessonTitle,
        language: slideLanguage,
      });
    };

    let primaryError: unknown = null;
    let lastError: unknown = null;

    if (providerPreference === 'openai') {
      if (openAiKey) {
        try {
          const result = await generateWithOpenAiImage(openAiKey, styledPrompt, quality, aspectRatio);
          storeAndRespond(result);
          return;
        } catch (err: unknown) {
          primaryError = err;
          lastError = err;
        }
      } else {
        primaryError = new Error('OpenAI API key is not configured.');
      }
    } else if (providerPreference === 'gemini') {
      if (geminiKey) {
        try {
          const result = await tryGeminiFreeOrPaid();
          if (result) {
            storeAndRespond(result);
            return;
          }
        } catch (err: unknown) {
          primaryError = err;
          lastError = err;
        }
      }
    } else {
      // Auto: try Gemini (paid raster or free vector) first, then OpenAI if configured
      if (geminiKey) {
        try {
          const result = await tryGeminiFreeOrPaid();
          if (result) {
            storeAndRespond(result);
            return;
          }
        } catch (err: unknown) {
          if (!primaryError) primaryError = err;
          lastError = err;
        }
      }
      if (openAiKey) {
        try {
          const result = await generateWithOpenAiImage(openAiKey, styledPrompt, quality, aspectRatio);
          storeAndRespond(result);
          return;
        } catch (err: unknown) {
          if (!primaryError) primaryError = err;
          lastError = err;
        }
      }
    }

    const chosenError = primaryError ?? lastError;
    const errMsg = chosenError instanceof Error ? chosenError.message : 'AI image generation failed.';
    const lower = errMsg.toLowerCase();

    if (isPaidKeyOrQuotaLockError(errMsg)) {
      res.status(402).json({
        error:
          providerPreference === 'openai'
            ? 'OpenAI image generation requires an active billing balance on your OpenAI API key.'
            : 'Gemini image generation requires a valid API key in Settings > Secrets.',
        code: 'PAID_KEY_REQUIRED',
      });
      return;
    }
    if (lower.includes('429') || lower.includes('quota') || lower.includes('resource_exhausted')) {
      res.status(429).json({
        error: 'Image generation rate limit reached temporarily. Please retry in a moment.',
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
