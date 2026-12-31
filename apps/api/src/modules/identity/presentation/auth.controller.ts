import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  HttpException,
  HttpStatus,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import type { Request, Response } from 'express';
import { PrismaService } from '../../../common/prisma.service.js';
import { IdentityService } from '../application/identity.service.js';
import { normalizeEmail } from '../domain/identity-rules.js';
import {
  AuthRateLimiter,
  type AuthRateAction,
} from '../infrastructure/auth-rate-limiter.js';
import {
  SESSION_COOKIE_NAME,
  SESSION_IDLE_TIMEOUT_MS,
} from '../infrastructure/session.types.js';

function tokensMatch(expected: string, actual: string): boolean {
  const expectedBuffer = Buffer.from(expected);
  const actualBuffer = Buffer.from(actual);
  if (expectedBuffer.length !== actualBuffer.length) {
    return false;
  }
  return timingSafeEqual(expectedBuffer, actualBuffer);
}

function regenerateSession(req: Request): Promise<void> {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
}

function saveSession(req: Request): Promise<void> {
  return new Promise((resolve, reject) => {
    req.session.save((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
}

function destroySession(req: Request): Promise<void> {
  return new Promise((resolve, reject) => {
    req.session.destroy((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
}

@Controller('auth')
export class AuthController {
  private readonly webOrigin: string;

  constructor(
    private readonly identityService: IdentityService,
    private readonly rateLimiter: AuthRateLimiter,
    private readonly prisma: PrismaService,
    config: ConfigService,
  ) {
    this.webOrigin = config.getOrThrow<string>('WEB_ORIGIN');
  }

  private assertAllowedOrigin(req: Request): void {
    const origin = req.headers.origin;
    if (origin !== undefined && origin !== this.webOrigin) {
      throw new ForbiddenException({
        code: 'CSRF_INVALID',
        message: 'Nguồn gửi yêu cầu không hợp lệ.',
      });
    }
  }

  private assertValidCsrf(req: Request): void {
    this.assertAllowedOrigin(req);
    const expected = req.session.csrfToken;
    const provided = req.headers['x-csrf-token'];
    if (
      !expected ||
      typeof provided !== 'string' ||
      !tokensMatch(expected, provided)
    ) {
      throw new ForbiddenException({
        code: 'CSRF_INVALID',
        message: 'Mã bảo vệ phiên không hợp lệ. Vui lòng tải lại trang.',
      });
    }
  }

  private getRateKey(req: Request, rawEmail: unknown) {
    const ip = req.ip ?? req.socket.remoteAddress ?? 'unknown';
    const email = typeof rawEmail === 'string' ? normalizeEmail(rawEmail) : '';
    return { ip, email };
  }

  private assertNotRateLimited(
    action: AuthRateAction,
    ip: string,
    email: string,
    res: Response,
  ): void {
    const retryAfter = this.rateLimiter.getRetryAfterSeconds(action, ip, email);
    if (retryAfter !== null) {
      res.setHeader('Retry-After', String(retryAfter));
      throw new HttpException(
        {
          code: 'RATE_LIMITED',
          message: `Bạn đã thử quá nhiều lần. Vui lòng thử lại sau ${retryAfter} giây.`,
          retryAfterSeconds: retryAfter,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  @Get('session')
  async getSession(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    res.setHeader('Cache-Control', 'no-store');
    const userId = req.session.userId;
    const lastActivityAt = req.session.lastActivityAt;
    if (!userId || !lastActivityAt) {
      return { user: null, csrfToken: null, expiresAt: null };
    }
    const expiresAtMs = lastActivityAt + SESSION_IDLE_TIMEOUT_MS;
    if (Date.now() >= expiresAtMs) {
      await destroySession(req);
      res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
      return { user: null, csrfToken: null, expiresAt: null };
    }
    const user = await this.prisma.appUser.findUnique({
      where: { id: userId },
      select: { id: true, email: true },
    });
    if (!user) {
      await destroySession(req);
      res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
      return { user: null, csrfToken: null, expiresAt: null };
    }
    return {
      user,
      csrfToken: req.session.csrfToken ?? null,
      expiresAt: new Date(expiresAtMs).toISOString(),
    };
  }

  @Post('invitations/verify')
  @HttpCode(200)
  async verifyInvitation(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Body() body: { token?: unknown },
  ) {
    res.setHeader('Cache-Control', 'no-store');
    this.assertAllowedOrigin(req);
    return this.identityService.verifyInvitation(body?.token);
  }

  @Post('register')
  @HttpCode(201)
  async register(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Body() body: { token?: unknown; email?: unknown; password?: unknown },
  ) {
    res.setHeader('Cache-Control', 'no-store');
    this.assertAllowedOrigin(req);
    const { ip, email } = this.getRateKey(req, body?.email);
    this.assertNotRateLimited('register', ip, email, res);
    try {
      const user = await this.identityService.registerByInvitation({
        token: body?.token,
        email: body?.email,
        password: body?.password,
      });
      this.rateLimiter.clear('register', ip, email);
      return user;
    } catch (error) {
      this.rateLimiter.recordFailure('register', ip, email);
      throw error;
    }
  }

  @Post('login')
  @HttpCode(200)
  async login(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Body() body: { email?: unknown; password?: unknown },
  ) {
    res.setHeader('Cache-Control', 'no-store');
    this.assertAllowedOrigin(req);
    const { ip, email } = this.getRateKey(req, body?.email);
    this.assertNotRateLimited('login', ip, email, res);
    let user: { id: string; email: string };
    try {
      user = await this.identityService.verifyCredentials(
        body?.email,
        body?.password,
      );
      this.rateLimiter.clear('login', ip, email);
    } catch (error) {
      this.rateLimiter.recordFailure('login', ip, email);
      throw error;
    }
    await regenerateSession(req);
    const now = Date.now();
    const csrfToken = randomBytes(24).toString('base64url');
    req.session.userId = user.id;
    req.session.lastActivityAt = now;
    req.session.csrfToken = csrfToken;
    await saveSession(req);
    return {
      user,
      csrfToken,
      expiresAt: new Date(now + SESSION_IDLE_TIMEOUT_MS).toISOString(),
    };
  }

  @Post('logout')
  @HttpCode(204)
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    res.setHeader('Cache-Control', 'no-store');
    if (!req.session.userId) {
      res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
      return;
    }
    this.assertValidCsrf(req);
    await destroySession(req);
    res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
  }
}
