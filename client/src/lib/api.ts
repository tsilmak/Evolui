import Constants from 'expo-constants';

const API_PORT = 8080;
const devHost = Constants.expoConfig?.hostUri?.split(':')[0];

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? `http://${devHost ?? 'localhost'}:${API_PORT}`;

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const mediaUrl = (uri: string) => (uri.startsWith('/') ? `${API_URL}${uri}` : uri);

export type RequestOptions = { method?: string; body?: unknown; token?: string | null };

export async function request<T>(
  path: string,
  { method = 'GET', body, token }: RequestOptions = {}
): Promise<T> {
  let payload: FormData | string | undefined;
  if (body instanceof FormData) payload = body;
  else if (body !== undefined) payload = JSON.stringify(body);
  const isJson = typeof payload === 'string';

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        ...(isJson && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: payload,
    });
  } catch {
    throw new ApiError(0, 'Sem ligação ao servidor');
  }

  if (!response.ok) {
    const problem = await response.json().catch(() => null);
    throw new ApiError(response.status, problem?.detail ?? 'Ocorreu um erro inesperado');
  }

  return response.status === 204 ? (undefined as T) : response.json();
}

export const errorMessage = (error: unknown) =>
  error instanceof ApiError ? error.message : 'Ocorreu um erro inesperado';
