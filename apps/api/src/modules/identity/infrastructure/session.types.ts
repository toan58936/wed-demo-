import 'express-session';

export const SESSION_COOKIE_NAME = 'wjd.sid';
export const SESSION_IDLE_TIMEOUT_MS = 30 * 60 * 1000;

declare module 'express-session' {
  interface SessionData {
    userId?: string;
    lastActivityAt?: number;
    csrfToken?: string;
  }
}
