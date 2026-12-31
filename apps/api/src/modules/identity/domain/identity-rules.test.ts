import { describe, expect, it } from 'vitest';
import {
  generateInvitationToken,
  hashInvitationToken,
  isInvitationUsable,
  isValidEmailFormat,
  isValidPasswordLength,
  normalizeEmail,
} from './identity-rules.js';

describe('identity-rules (đặc tả BR-01, BR-02, BR-16, AC-02, AC-03)', () => {
  it('chuẩn hóa email: cắt khoảng trắng hai đầu và đổi chữ thường', () => {
    expect(normalizeEmail('  HR@Example.TEST  ')).toBe('hr@example.test');
    expect(isValidEmailFormat('  hr@example.test ')).toBe(true);
    expect(isValidEmailFormat('khong-phai-email')).toBe(false);
    expect(isValidEmailFormat('hr@')).toBe(false);
  });

  it.each([
    ['14 ký tự bị từ chối', 'a'.repeat(14), false],
    ['15 ký tự được chấp nhận', 'a'.repeat(15), true],
    ['15 ký tự có khoảng trắng được giữ nguyên', 'abc def ghi jkl', true],
    ['128 ký tự được chấp nhận', 'a'.repeat(128), true],
    ['129 ký tự bị từ chối', 'a'.repeat(129), false],
  ])('kiểm tra độ dài mật khẩu: %s', (_label, password, expected) => {
    expect(isValidPasswordLength(password)).toBe(expected);
  });

  it('sinh mã mời ngẫu nhiên khác nhau và băm một chiều SHA-256 (64 ký tự hex)', () => {
    const token1 = generateInvitationToken();
    const token2 = generateInvitationToken();
    const hash1 = hashInvitationToken(token1);
    expect(token1).not.toBe(token2);
    expect(hash1).toMatch(/^[a-f0-9]{64}$/);
    expect(hash1).not.toBe(token1);
    expect(hashInvitationToken(token1)).toBe(hash1);
  });

  it('từ chối lời mời đã dùng hoặc đúng/sau thời điểm hết hạn', () => {
    const expiresAt = new Date('2026-12-29T10:00:00.000Z');
    expect(
      isInvitationUsable(
        { expiresAt, usedAt: null },
        new Date('2026-12-29T09:59:59.999Z'),
      ),
    ).toBe(true);
    expect(
      isInvitationUsable(
        { expiresAt, usedAt: null },
        new Date('2026-12-29T10:00:00.000Z'),
      ),
    ).toBe(false);
    expect(
      isInvitationUsable(
        { expiresAt, usedAt: new Date('2026-12-29T09:00:00.000Z') },
        new Date('2026-12-29T09:30:00.000Z'),
      ),
    ).toBe(false);
  });
});
