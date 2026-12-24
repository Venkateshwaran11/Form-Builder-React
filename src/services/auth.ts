export const API_URL =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ??
  'http://localhost:3000/api';

export type LoginResponse = {
  token: string;
  user: unknown;
};

export type LoginError = {
  message: string;
  status: number;
  retryAfter?: string | null;
};

export type SignupResponse = {
  message?: string;
  emailSent?: boolean;
  user?: unknown;
};

export async function register(username: string, email: string, password: string): Promise<SignupResponse> {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: username.trim(), email: email.trim(), password }),
  });

  let payload: SignupResponse & { message?: string } = {};
  try {
    payload = await response.json();
  } catch {
    // Registration may still return a non-JSON error response.
  }

  if (!response.ok) {
    throw new Error(payload.message || 'Failed to create account. Please check your details and try again.');
  }

  return payload;
}

export async function login(email: string, password: string): Promise<LoginResponse> {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  let payload: { message?: string; token?: string; user?: unknown } = {};
  try {
    payload = await response.json();
  } catch {
    // A login error may still arrive without a JSON body.
  }

  if (!response.ok) {
    throw {
      message: payload.message ?? 'Login failed. Please check your credentials.',
      status: response.status,
      retryAfter: response.headers.get('Retry-After'),
    } satisfies LoginError;
  }

  if (!payload.token) {
    throw {
      message: 'Login failed. Please check your credentials.',
      status: response.status,
    } satisfies LoginError;
  }

  return { token: payload.token, user: payload.user };
}
