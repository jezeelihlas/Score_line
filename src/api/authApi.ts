import type { LoginValues, RegistrationValues } from '../utils/validators';

const BASE_URL = 'https://dummyjson.com';

export type AuthUser = {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
};

export type AuthSession = {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
  source?: 'dummyjson' | 'local';
};

type ApiUser = Partial<AuthUser> & {
  id?: number;
  accessToken?: string;
  refreshToken?: string;
  message?: string;
};

class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init.headers },
    });
  } catch {
    throw new Error('Could not reach the service. Check your internet connection and try again.');
  }

  const body = (await response.json().catch(() => ({}))) as ApiUser;
  if (!response.ok) {
    throw new ApiError(body.message || 'The request could not be completed. Please try again.', response.status);
  }
  return body as T;
}

function toUser(user: ApiUser): AuthUser {
  if (typeof user.id !== 'number' || !user.username) {
    throw new Error('The service returned an incomplete user profile. Please try again.');
  }
  return {
    id: user.id,
    username: user.username,
    email: user.email ?? '',
    firstName: user.firstName ?? '',
    lastName: user.lastName ?? '',
    image: user.image,
  };
}

export async function login(values: LoginValues): Promise<AuthSession> {
  let username = values.username.trim();
  if (username.includes('@')) {
    const match = await request<{ users?: { username?: string }[] }>(
      `/users/filter?key=email&value=${encodeURIComponent(username.toLowerCase())}&limit=1&select=username`,
    );
    username = match.users?.[0]?.username ?? '';
    if (!username) throw new Error('No demo account was found for that email address.');
  }

  const result = await request<ApiUser>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      username,
      password: values.password,
      expiresInMins: 60,
    }),
  });
  if (!result.accessToken || !result.refreshToken) {
    throw new Error('Sign in succeeded without a session token. Please try again.');
  }
  return {
    source: 'dummyjson',
    accessToken: result.accessToken,
    refreshToken: result.refreshToken,
    user: toUser(result),
  };
}

export async function register(values: RegistrationValues): Promise<void> {
  const [firstName = '', ...lastNameParts] = values.name.trim().split(/\s+/);
  await request<ApiUser>('/users/add', {
    method: 'POST',
    body: JSON.stringify({
      firstName,
      lastName: lastNameParts.join(' '),
      username: values.username.trim(),
      email: values.email.trim(),
      password: values.password,
    }),
  });
}

export async function fetchCurrentUser(accessToken: string): Promise<AuthUser> {
  const result = await request<ApiUser>('/auth/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return toUser(result);
}

export async function refreshSession(refreshToken: string): Promise<Pick<AuthSession, 'accessToken' | 'refreshToken'>> {
  const result = await request<{ accessToken?: string; refreshToken?: string }>('/auth/refresh', {
    method: 'POST',
    body: JSON.stringify({ refreshToken, expiresInMins: 60 }),
  });
  if (!result.accessToken || !result.refreshToken) {
    throw new Error('The session could not be refreshed.');
  }
  return { accessToken: result.accessToken, refreshToken: result.refreshToken };
}

export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

export function isUnauthorized(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 401 || error.status === 403);
}
