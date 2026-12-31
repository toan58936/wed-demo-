import { Injectable } from '@nestjs/common';

export const MAX_AUTH_FAILURES = 5;
export const AUTH_RATE_WINDOW_MS = 15 * 60 * 1000;
export type AuthRateAction = 'login' | 'register';

@Injectable()
export class AuthRateLimiter {
  private readonly attempts = new Map<string, number[]>();

  private buildKey(action: AuthRateAction, ip: string, email: string): string {
    return `${action}::${ip}::${email}`;
  }

  private prune(key: string, now: number): number[] {
    const cutoff = now - AUTH_RATE_WINDOW_MS;
    const recent = (this.attempts.get(key) ?? []).filter((ts) => ts > cutoff);
    if (recent.length === 0) {
      this.attempts.delete(key);
    } else {
      this.attempts.set(key, recent);
    }
    return recent;
  }

  getRetryAfterSeconds(
    action: AuthRateAction,
    ip: string,
    email: string,
    now: number = Date.now(),
  ): number | null {
    const key = this.buildKey(action, ip, email);
    const recent = this.prune(key, now);
    if (recent.length < MAX_AUTH_FAILURES) {
      return null;
    }
    const oldest = recent[0];
    const remainingMs = Math.max(1000, oldest + AUTH_RATE_WINDOW_MS - now);
    return Math.ceil(remainingMs / 1000);
  }

  recordFailure(
    action: AuthRateAction,
    ip: string,
    email: string,
    now: number = Date.now(),
  ): void {
    const key = this.buildKey(action, ip, email);
    const recent = this.prune(key, now);
    recent.push(now);
    this.attempts.set(key, recent);
  }

  clear(action: AuthRateAction, ip: string, email: string): void {
    this.attempts.delete(this.buildKey(action, ip, email));
  }

  resetAll(): void {
    this.attempts.clear();
  }
}
