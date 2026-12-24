import { describe, expect, it } from 'vitest';
import { validateEnv } from './env.validation.js';

const baseEnv = {
  DATABASE_URL: 'postgresql://web_dev:CHANGE_ME@127.0.0.1:5432/jobs_dev',
  TEST_DATABASE_URL: 'postgresql://web_test:CHANGE_ME@127.0.0.1:5432/jobs_test',
  SESSION_SECRET: 'test-session-secret-with-at-least-32-characters',
  WEB_ORIGIN: 'http://127.0.0.1:5173',
  API_PORT: '3000',
};

describe('validateEnv', () => {
  it('trả về object có API_PORT là số khi đầu vào hợp lệ', () => {
    const result = validateEnv(baseEnv);
    expect(result).toEqual({
      DATABASE_URL: baseEnv.DATABASE_URL,
      SESSION_SECRET: baseEnv.SESSION_SECRET,
      WEB_ORIGIN: baseEnv.WEB_ORIGIN,
      API_PORT: 3000,
    });
    expect(typeof result.API_PORT).toBe('number');
  });

  it.each([['DATABASE_URL'], ['SESSION_SECRET'], ['WEB_ORIGIN'], ['API_PORT']])(
    'ném lỗi chứa tên biến %s khi thiếu',
    (missingKey) => {
      const env: Record<string, unknown> = { ...baseEnv };
      delete env[missingKey];
      expect(() => validateEnv(env)).toThrow(missingKey);
    },
  );

  it.each([
    ['API_PORT', '0'],
    ['API_PORT', '70000'],
    ['API_PORT', 'abc'],
    ['WEB_ORIGIN', '127.0.0.1:5173'],
    ['WEB_ORIGIN', 'ftp://127.0.0.1:5173'],
  ])('ném lỗi khi %s = %s không hợp lệ', (key, value) => {
    const env: Record<string, unknown> = { ...baseEnv, [key]: value };
    expect(() => validateEnv(env)).toThrow(key);
  });

  it('ném thông báo dấu gạch chéo cuối khi WEB_ORIGIN = http://127.0.0.1:5173/', () => {
    const env: Record<string, unknown> = {
      ...baseEnv,
      WEB_ORIGIN: 'http://127.0.0.1:5173/',
    };
    expect(() => validateEnv(env)).toThrow(
      'WEB_ORIGIN không được chứa dấu gạch chéo ở cuối.',
    );
  });

  it('ném thông báo giao thức khi WEB_ORIGIN = ftp://127.0.0.1:5173', () => {
    const env: Record<string, unknown> = {
      ...baseEnv,
      WEB_ORIGIN: 'ftp://127.0.0.1:5173',
    };
    expect(() => validateEnv(env)).toThrow(
      'WEB_ORIGIN phải dùng giao thức http: hoặc https:.',
    );
  });

  it.each([
    ['SESSION_SECRET', 'short-secret-123'],
    ['DATABASE_URL', 'mysql://user:my-secret-pass@127.0.0.1/db'],
  ])(
    'ném lỗi khi %s = %s không hợp lệ và không in giá trị bí mật',
    (key, value) => {
      const env: Record<string, unknown> = { ...baseEnv, [key]: value };
      expect(() => validateEnv(env)).toThrow();
      try {
        validateEnv(env);
      } catch (error) {
        expect((error as Error).message).not.toContain(value);
      }
    },
  );
});
