import { config } from 'dotenv';
import { resolve } from 'node:path';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';
import {
  INVITATION_TTL_MS,
  generateInvitationToken,
  hashInvitationToken,
  isValidEmailFormat,
  normalizeEmail,
} from '../modules/identity/domain/identity-rules.js';

config({ path: resolve(import.meta.dirname, '../../../../.env') });

async function main() {
  const rawEmail = process.argv[2];
  if (!rawEmail || !isValidEmailFormat(rawEmail)) {
    throw new Error(
      'Email không hợp lệ. Ví dụ: npm run invite -- hr@example.test',
    );
  }
  const databaseUrl = process.env.DATABASE_URL;
  const webOrigin = process.env.WEB_ORIGIN;
  if (!databaseUrl || !webOrigin) {
    throw new Error('Thiếu DATABASE_URL hoặc WEB_ORIGIN trong .env.');
  }
  const email = normalizeEmail(rawEmail);
  const rawToken = generateInvitationToken();
  const tokenHash = hashInvitationToken(rawToken);
  const expiresAt = new Date(Date.now() + INVITATION_TTL_MS);
  const adapter = new PrismaPg({ connectionString: databaseUrl });
  const prisma = new PrismaClient({ adapter });
  try {
    const existingUser = await prisma.appUser.findUnique({ where: { email } });
    if (existingUser) {
      throw new Error(`Email ${email} đã có tài khoản.`);
    }
    await prisma.invitation.create({
      data: { email, tokenHash, expiresAt },
    });
  } finally {
    await prisma.$disconnect();
  }
  const inviteUrl = `${webOrigin}/register#token=${rawToken}`;
  console.log(`Đã cấp lời mời cho: ${email}`);
  console.log(`Hết hạn lúc (UTC):  ${expiresAt.toISOString()}`);
  console.log(`Liên kết đăng ký:   ${inviteUrl}`);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Cấp lời mời thất bại: ${message}`);
  process.exitCode = 1;
});
