import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import argon2 from 'argon2';
import { PrismaService } from '../../../common/prisma.service.js';
import { Prisma } from '../../../generated/prisma/client.js';
import {
  hashInvitationToken,
  isInvitationUsable,
  isValidEmailFormat,
  isValidPasswordLength,
  normalizeEmail,
} from '../domain/identity-rules.js';

export interface AuthUser {
  id: string;
  email: string;
}

@Injectable()
export class IdentityService {
  constructor(private readonly prisma: PrismaService) {}

  async verifyInvitation(rawToken: unknown): Promise<{ email: string }> {
    if (typeof rawToken !== 'string' || rawToken.trim().length === 0) {
      throw new ForbiddenException({
        code: 'INVITATION_INVALID',
        message: 'Liên kết mời không hợp lệ hoặc đã hết hạn.',
      });
    }
    const tokenHash = hashInvitationToken(rawToken.trim());
    const invitation = await this.prisma.invitation.findUnique({
      where: { tokenHash },
      select: { email: true, expiresAt: true, usedAt: true },
    });
    if (!invitation || !isInvitationUsable(invitation)) {
      throw new ForbiddenException({
        code: 'INVITATION_INVALID',
        message: 'Liên kết mời không hợp lệ, đã dùng hoặc đã hết hạn.',
      });
    }
    return { email: invitation.email };
  }

  async registerByInvitation(input: {
    token: unknown;
    email: unknown;
    password: unknown;
  }): Promise<AuthUser> {
    if (typeof input.token !== 'string' || input.token.trim().length === 0) {
      throw new ForbiddenException({
        code: 'INVITATION_INVALID',
        message: 'Liên kết mời không hợp lệ hoặc đã hết hạn.',
      });
    }
    if (typeof input.email !== 'string' || !isValidEmailFormat(input.email)) {
      throw new BadRequestException({
        code: 'INVALID_INPUT',
        field: 'email',
        message: 'Email không đúng định dạng.',
      });
    }
    if (
      typeof input.password !== 'string' ||
      !isValidPasswordLength(input.password)
    ) {
      throw new BadRequestException({
        code: 'INVALID_INPUT',
        field: 'password',
        message: 'Mật khẩu phải dài từ 15 đến 128 ký tự.',
      });
    }
    const email = normalizeEmail(input.email);
    const tokenHash = hashInvitationToken(input.token.trim());
    const passwordHash = await argon2.hash(input.password, {
      type: argon2.argon2id,
    });
    const now = new Date();
    try {
      return await this.prisma.$transaction(async (tx) => {
        const claimed = await tx.invitation.updateMany({
          where: {
            tokenHash,
            email,
            usedAt: null,
            expiresAt: { gt: now },
          },
          data: { usedAt: now },
        });
        if (claimed.count !== 1) {
          throw new ForbiddenException({
            code: 'INVITATION_INVALID',
            message: 'Liên kết mời không hợp lệ, đã dùng hoặc đã hết hạn.',
          });
        }
        const invitation = await tx.invitation.findUniqueOrThrow({
          where: { tokenHash },
          select: { id: true },
        });
        return await tx.appUser.create({
          data: {
            email,
            passwordHash,
            invitationId: invitation.id,
          },
          select: { id: true, email: true },
        });
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException({
          code: 'EMAIL_EXISTS',
          field: 'email',
          message: 'Email này đã có tài khoản. Vui lòng đăng nhập.',
        });
      }
      throw error;
    }
  }

  async verifyCredentials(
    rawEmail: unknown,
    rawPassword: unknown,
  ): Promise<AuthUser> {
    if (typeof rawEmail !== 'string' || !isValidEmailFormat(rawEmail)) {
      throw new BadRequestException({
        code: 'INVALID_INPUT',
        field: 'email',
        message: 'Vui lòng nhập email đúng định dạng.',
      });
    }
    if (typeof rawPassword !== 'string' || rawPassword.length === 0) {
      throw new BadRequestException({
        code: 'INVALID_INPUT',
        field: 'password',
        message: 'Vui lòng nhập mật khẩu.',
      });
    }
    const email = normalizeEmail(rawEmail);
    const user = await this.prisma.appUser.findUnique({
      where: { email },
      select: { id: true, email: true, passwordHash: true },
    });
    if (!user) {
      throw new UnauthorizedException({
        code: 'INVALID_CREDENTIALS',
        message: 'Email hoặc mật khẩu không đúng.',
      });
    }
    const isMatch = await argon2.verify(user.passwordHash, rawPassword);
    if (!isMatch) {
      throw new UnauthorizedException({
        code: 'INVALID_CREDENTIALS',
        message: 'Email hoặc mật khẩu không đúng.',
      });
    }
    return { id: user.id, email: user.email };
  }
}
