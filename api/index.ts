import type { IncomingMessage, ServerResponse } from 'node:http';
import type express from 'express';
import { createApiApp } from '../server/createApiApp';

let cachedApp: express.Express | null = null;

function getApp(): express.Express {
  if (!cachedApp) {
    cachedApp = createApiApp();
  }
  return cachedApp;
}

export default function handler(
  req: IncomingMessage & { body?: unknown; _body?: boolean; originalUrl?: string },
  res: ServerResponse
) {
  // Restore rewritten /api/* path when Vercel passes __path query parameter
  if (req.url) {
    try {
      const parsed = new URL(req.url, 'http://localhost');
      const rawTarget = parsed.searchParams.get('__path');
      if (rawTarget) {
        const normalizedTarget = rawTarget.startsWith('/api/')
          ? rawTarget
          : rawTarget.startsWith('/')
            ? `/api${rawTarget}`
            : `/api/${rawTarget}`;
        parsed.searchParams.delete('__path');
        const qs = parsed.searchParams.toString();
        const restored = normalizedTarget + (qs ? `?${qs}` : '');
        req.url = restored;
        req.originalUrl = restored;
      }
    } catch {
      // Keep original req.url if parsing fails
    }
  }

  // Prevent express.json() from re-reading an already parsed body on Vercel
  if (req.body !== undefined && !req._body) {
    req._body = true;
  }

  const app = getApp();
  return app(req as unknown as express.Request, res as unknown as express.Response);
}
