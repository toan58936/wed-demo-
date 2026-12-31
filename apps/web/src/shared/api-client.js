export class ApiError extends Error {
  constructor({ status, code, message, field, retryAfterSeconds }) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code ?? 'UNKNOWN_ERROR';
    this.field = field ?? null;
    this.retryAfterSeconds = retryAfterSeconds ?? null;
  }
}

export async function apiRequest(
  path,
  { method = 'GET', body, csrfToken, signal } = {},
) {
  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (csrfToken) {
    headers['X-CSRF-Token'] = csrfToken;
  }
  let response;
  try {
    response = await fetch(`/api/v1${path}`, {
      method,
      headers,
      credentials: 'same-origin',
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }
    throw new ApiError({
      status: 0,
      code: 'NETWORK_ERROR',
      message: 'Không kết nối được tới máy chủ. Vui lòng thử lại.',
    });
  }
  if (response.status === 204) {
    return null;
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const retryHeader = response.headers.get('Retry-After');
    throw new ApiError({
      status: response.status,
      code: data?.code ?? 'REQUEST_FAILED',
      message: data?.message ?? `Yêu cầu thất bại (HTTP ${response.status}).`,
      field: data?.field ?? null,
      retryAfterSeconds:
        data?.retryAfterSeconds ?? (retryHeader ? Number(retryHeader) : null),
    });
  }
  return data;
}
