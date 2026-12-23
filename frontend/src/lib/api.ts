const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3002';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

export async function api<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  const token = getToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const message =
      data?.message && Array.isArray(data.message)
        ? data.message.join(', ')
        : data?.message || 'Request failed';
    throw new ApiError(message, response.status);
  }

  return data as T;
}

export function apiBase() {
  return API_BASE;
}

export function entityId(entity: { id?: string; _id?: string }) {
  return entity.id || entity._id || '';
}
