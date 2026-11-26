import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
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

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.use((req: Request, res: Response, next: NextFunction) => {
    res.removeHeader('X-Frame-Options');
    res.setHeader('Content-Security-Policy', buildCspHeader(req));
    next();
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
