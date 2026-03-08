import type { SessionData } from 'express-session';
import type { PrismaClient } from '@prisma/client';
// Typed import so PrismaSessionStore is recognized as session.Store (runtime + types)
import expressSession = require('express-session');

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 50;

function isRetryablePrismaError(err: unknown): boolean {
  const msg = err && typeof err === 'object' && 'message' in err ? String((err as Error).message) : '';
  const code = err && typeof err === 'object' && 'code' in err ? (err as { code: string }).code : '';
  if (code === 'P2025') return false; // Record not found - do not retry
  return /write conflict|deadlock|Transaction failed/i.test(msg);
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Express-session compatible store that persists sessions in MongoDB via Prisma.
 * Uses single-doc update and retries on write conflict/deadlock.
 */
export class PrismaSessionStore extends expressSession.Store {
  constructor(private readonly prisma: PrismaClient) {
    super();
  }

  get = (sid: string, callback: (err: unknown, session?: SessionData | null) => void): void => {
    this.prisma.session
      .findUnique({ where: { id: sid } })
      .then((row) => {
        if (!row || row.expires < new Date()) {
          return callback(null, null);
        }
        try {
          const sess = JSON.parse(row.data ?? '{}') as SessionData;
          callback(null, sess);
        } catch {
          callback(null, null);
        }
      })
      .catch((err) => callback(err, null));
  };

  set = (sid: string, sess: SessionData, callback?: (err?: unknown) => void): void => {
    const data = JSON.stringify(sess);
    const expires =
      sess.cookie?.expires instanceof Date
        ? sess.cookie.expires
        : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const run = (attempt: number): void => {
      this.prisma.session
        .upsert({
          where: { id: sid },
          create: { id: sid, data, expires },
          update: { data, expires },
        })
        .then(() => callback?.())
        .catch((err) => {
          if (attempt < MAX_RETRIES && isRetryablePrismaError(err)) {
            delay(RETRY_DELAY_MS * (attempt + 1)).then(() => run(attempt + 1));
          } else {
            callback?.(err);
          }
        });
    };
    run(0);
  };

  destroy = (sid: string, callback?: (err?: unknown) => void): void => {
    this.prisma.session
      .deleteMany({ where: { id: sid } })
      .then(() => callback?.())
      .catch((err) => callback?.(err));
  };

  touch = (sid: string, sess: SessionData, callback?: (err?: unknown) => void): void => {
    const expires =
      sess.cookie?.expires instanceof Date
        ? sess.cookie.expires
        : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const run = (attempt: number): void => {
      this.prisma.session
        .update({ where: { id: sid }, data: { expires } })
        .then(() => callback?.())
        .catch((err) => {
          const code = err && typeof err === 'object' && 'code' in err ? (err as { code: string }).code : '';
          if (code === 'P2025') {
            // Session no longer exists; touch is no-op
            callback?.();
            return;
          }
          if (attempt < MAX_RETRIES && isRetryablePrismaError(err)) {
            delay(RETRY_DELAY_MS * (attempt + 1)).then(() => run(attempt + 1));
          } else {
            // Touch is best-effort: don't fail the request if we couldn't extend expiry
            callback?.();
          }
        });
    };
    run(0);
  };
}
