import type { SessionData } from 'express-session';
import type { PrismaClient } from '@prisma/client';
// Typed import so PrismaSessionStore is recognized as session.Store (runtime + types)
import expressSession = require('express-session');

/**
 * Express-session compatible store that persists sessions in MongoDB via Prisma.
 * Extends express-session's Store for createSession, EventEmitter, and load/regenerate.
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

    this.prisma.session
      .upsert({
        where: { id: sid },
        create: { id: sid, data, expires },
        update: { data, expires },
      })
      .then(() => callback?.())
      .catch((err) => callback?.(err));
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

    this.prisma.session
      .updateMany({ where: { id: sid }, data: { expires } })
      .then(() => callback?.())
      .catch((err) => callback?.(err));
  };
}
