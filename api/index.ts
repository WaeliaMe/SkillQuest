import type { IncomingMessage, ServerResponse } from 'node:http';
import type express from 'express';
import { createApiApp } from '../server/createApiApp.js';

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
  try {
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

    // Normalize pre-parsed body on Vercel without breaking string/Buffer JSON payloads
    if (req.body !== undefined) {
      if (typeof req.body === 'string') {
        try {
          req.body = req.body.trim() ? JSON.parse(req.body) : {};
          req._body = true;
        } catch {
          // Let express.json() handle invalid JSON if stream is still readable
        }
      } else if (Buffer.isBuffer(req.body)) {
        try {
          const rawStr = req.body.toString('utf8').trim();
          req.body = rawStr ? JSON.parse(rawStr) : {};
          req._body = true;
        } catch {
          // Let express.json() handle invalid JSON if stream is still readable
        }
      } else if (typeof req.body === 'object' && !req._body) {
        req._body = true;
      }
    }

    const app = getApp();
    return app(req as unknown as express.Request, res as unknown as express.Response);
  } catch (err) {
    console.error('Vercel API handler error:', err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(
        JSON.stringify({
          error: err instanceof Error ? err.message : 'Internal server initialization error.',
        })
      );
    }
  }
}
