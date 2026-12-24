export function validateEnv(env: Record<string, unknown>) {
  const rawDatabaseUrl = env.DATABASE_URL;
  if (typeof rawDatabaseUrl !== 'string' || rawDatabaseUrl.length === 0) {
    throw new Error('DATABASE_URL là bắt buộc.');
  }
  let databaseUrl: URL;
  try {
    databaseUrl = new URL(rawDatabaseUrl);
  } catch {
    throw new Error('DATABASE_URL không phải là một URL hợp lệ.');
  }
  if (
    databaseUrl.protocol !== 'postgresql:' &&
    databaseUrl.protocol !== 'postgres:'
  ) {
    throw new Error(
      'DATABASE_URL phải dùng giao thức postgresql: hoặc postgres:.',
    );
  }

  const rawSessionSecret = env.SESSION_SECRET;
  if (typeof rawSessionSecret !== 'string' || rawSessionSecret.length === 0) {
    throw new Error('SESSION_SECRET là bắt buộc.');
  }
  if (rawSessionSecret.length < 32) {
    throw new Error('SESSION_SECRET phải có độ dài tối thiểu 32 ký tự.');
  }

  const rawWebOrigin = env.WEB_ORIGIN;
  if (typeof rawWebOrigin !== 'string' || rawWebOrigin.length === 0) {
    throw new Error('WEB_ORIGIN là bắt buộc.');
  }
  let webOrigin: URL;
  try {
    webOrigin = new URL(rawWebOrigin);
  } catch {
    throw new Error('WEB_ORIGIN không phải là một URL hợp lệ.');
  }
  if (webOrigin.protocol !== 'http:' && webOrigin.protocol !== 'https:') {
    throw new Error('WEB_ORIGIN phải dùng giao thức http: hoặc https:.');
  }
  if (webOrigin.origin !== rawWebOrigin) {
    throw new Error('WEB_ORIGIN không được chứa dấu gạch chéo ở cuối.');
  }

  const rawApiPort = env.API_PORT;
  if (typeof rawApiPort !== 'string' || rawApiPort.length === 0) {
    throw new Error('API_PORT là bắt buộc.');
  }
  if (!/^\d+$/.test(rawApiPort)) {
    throw new Error('API_PORT chỉ được chứa chữ số.');
  }
  const apiPort = Number(rawApiPort);
  if (apiPort < 1 || apiPort > 65535) {
    throw new Error('API_PORT phải nằm trong khoảng 1 đến 65535.');
  }

  return {
    DATABASE_URL: rawDatabaseUrl,
    SESSION_SECRET: rawSessionSecret,
    WEB_ORIGIN: rawWebOrigin,
    API_PORT: apiPort,
  };
}
