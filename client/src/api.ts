const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/+$/, '');

type ApiErrorBody = { message?: unknown };

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

type ApiRequestOptions = {
  token?: string;
  method?: string;
  body?: unknown;
};

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const headers = new Headers({ Accept: 'application/json' });
  if (options.token) headers.set('Authorization', `Bearer ${options.token}`);
  if (options.body !== undefined) headers.set('Content-Type', 'application/json');

  const response = await fetch(`${API_BASE}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const responseText = await response.text();
  let payload: unknown;

  if (responseText) {
    try {
      payload = JSON.parse(responseText);
    } catch {
      throw new ApiError(
        response.ok ? 'The API returned an invalid response.' : `Request failed (${response.status}).`,
        response.status,
      );
    }
  }

  if (!response.ok) {
    let message = `Request failed (${response.status}).`;
    if (payload !== null && typeof payload === 'object' && 'message' in payload) {
      const apiMessage = (payload as ApiErrorBody).message;
      if (typeof apiMessage === 'string') message = apiMessage;
      else if (Array.isArray(apiMessage)) message = apiMessage.filter((item): item is string => typeof item === 'string').join(' ');
    }
    throw new ApiError(message, response.status);
  }

  return payload as T;
}
