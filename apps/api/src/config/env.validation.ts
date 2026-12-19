import { isIP } from 'node:net';

export function validateEnv(env: Record<string, unknown>) {
  const host = env.HOST;
  const rawPort = env.PORT;

  if (typeof host !== 'string' || (host !== 'localhost' && isIP(host) === 0)) {
    throw new Error('HOST phải là localhost hoặc một địa chỉ IP hợp lệ.');
  }

  if (typeof rawPort !== 'string' || !/^\d+$/.test(rawPort)) {
    throw new Error('PORT là bắt buộc và chỉ được chứa chữ số.');
  }

  const port = Number(rawPort);

  if (port < 1 || port > 65535) {
    throw new Error('PORT phải nằm trong khoảng 1 đến 65535.');
  }

  return { HOST: host, PORT: port };
}
