import {
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import {
  SESSION_COOKIE_NAME,
  SESSION_IDLE_TIMEOUT_MS,
} from '../modules/identity/infrastructure/session.types.js';

function destroySession(req: Request): Promise<void> {
  return new Promise((resolve) => {
    req.session.destroy(() => resolve());
  });
}

@Injectable()
export class SessionAuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const http = context.switchToHttp();
    const req = http.getRequest<Request>();
    const res = http.getResponse<Response>();

    res.setHeader('Cache-Control', 'no-store');

    const userId = req.session?.userId;
    const lastActivityAt = req.session?.lastActivityAt;

    if (!userId || !lastActivityAt) {
      throw new UnauthorizedException({
        code: 'SESSION_REQUIRED',
        message: 'Vui lòng đăng nhập để xem dữ liệu.',
      });
    }

    const now = Date.now();
    if (now - lastActivityAt >= SESSION_IDLE_TIMEOUT_MS) {
      await destroySession(req);
      res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
      throw new UnauthorizedException({
        code: 'SESSION_REQUIRED',
        message: 'Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại.',
      });
    }

    req.session.lastActivityAt = now;
    return true;
  }
}
