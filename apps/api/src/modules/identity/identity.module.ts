import { Module } from '@nestjs/common';
import { SessionAuthGuard } from '../../access/session-auth.guard.js';
import { IdentityService } from './application/identity.service.js';
import { AuthRateLimiter } from './infrastructure/auth-rate-limiter.js';
import { AuthController } from './presentation/auth.controller.js';

@Module({
  controllers: [AuthController],
  providers: [IdentityService, AuthRateLimiter, SessionAuthGuard],
  exports: [SessionAuthGuard],
})
export class IdentityModule {}
