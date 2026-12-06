import type { IncomingMessage, ServerResponse } from 'node:http';
import type express from 'express';
import { createApiApp } from '../server';

let cachedApp: express.Express | null = null;

function getApp(): express.Express {
  if (!cachedApp) {
    cachedApp = createApiApp();
  }
  return cachedApp;
}

export default function handler(
  req: IncomingMessage & { body?: unknown; _body?: boolean },
  res: ServerResponse
) {
  // Restore rewritten /api/* path if Vercel passes __path query parameter
  if (req.url) {
    try {
      const parsed = new URL(req.url, 'http://localhost');
      const targetPath = parsed.searchParams.get('__path');
      if (targetPath && targetPath.startsWith('/api/')) {
        parsed.searchParams.delete('__path');
        const qs = parsed.searchParams.toString();
        req.url = targetPath + (qs ? `?${qs}` : '');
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
