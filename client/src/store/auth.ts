import { create } from 'zustand';

import { ApiError, request, type RequestOptions } from '@/lib/api';
import { clearRefreshToken, loadRefreshToken, saveRefreshToken } from '@/lib/token-storage';
import { clearWorkout } from '@/store/activeWorkout/actions';

export type User = {
  id: string;
  username: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  privateAccount: boolean;
};

export type SignUpInput = Pick<User, 'username' | 'email' | 'displayName'> & { password: string };

type AuthResponse = { accessToken: string; refreshToken: string; user: User };

type AuthStatus = 'loading' | 'signedIn' | 'signedOut';

export const useAuthStore = create<{ status: AuthStatus; user: User | null }>(() => ({
  status: 'loading',
  user: null,
}));

let accessToken: string | null = null;
let refreshing: Promise<boolean> | null = null;

const startSession = async ({ accessToken: token, refreshToken, user }: AuthResponse) => {
  accessToken = token;
  await saveRefreshToken(refreshToken);
  useAuthStore.setState({ status: 'signedIn', user });
};

const endSession = async () => {
  accessToken = null;
  await clearRefreshToken().catch(console.warn);
  useAuthStore.setState({ status: 'signedOut', user: null });
};

const refreshSession = () => {
  if (!refreshing) {
    refreshing = tryRefresh().finally(() => {
      refreshing = null;
    });
  }
  return refreshing;
};

const tryRefresh = async () => {
  const refreshToken = await loadRefreshToken().catch(() => null);
  if (!refreshToken) return false;

  try {
    const body = { refreshToken };
    await startSession(await request<AuthResponse>('/auth/refresh', { method: 'POST', body }));
    return true;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) await endSession();
    return false;
  }
};

export const restoreSession = async () => {
  if (await refreshSession()) return;
  const offline = (await loadRefreshToken().catch(() => null)) !== null;
  useAuthStore.setState({ status: offline ? 'signedIn' : 'signedOut', user: null });
};

export const signIn = async (login: string, password: string) =>
  startSession(
    await request<AuthResponse>('/auth/login', { method: 'POST', body: { login, password } })
  );

export const signUp = async (input: SignUpInput) =>
  startSession(await request<AuthResponse>('/auth/register', { method: 'POST', body: input }));

export const signOut = async () => {
  const refreshToken = await loadRefreshToken().catch(() => null);
  await endSession();
  clearWorkout();
  if (refreshToken) {
    request('/auth/logout', { method: 'POST', body: { refreshToken } }).catch(console.warn);
  }
};

export const authRequest = async <T>(path: string, options: Omit<RequestOptions, 'token'> = {}) => {
  if (!accessToken) await refreshSession();

  try {
    return await request<T>(path, { ...options, token: accessToken });
  } catch (error) {
    const expired = error instanceof ApiError && error.status === 401;
    if (!expired || !(await refreshSession())) throw error;
    return request<T>(path, { ...options, token: accessToken });
  }
};

export type Page<T> = { items: T[]; hasMore: boolean };

export const fetchPage = async <T>(
  path: string,
  offset: number,
  size: number
): Promise<Page<T>> => {
  const separator = path.includes('?') ? '&' : '?';
  const items = await authRequest<T[]>(`${path}${separator}offset=${offset}&size=${size}`);
  return { items, hasMore: items.length === size };
};

export const changePassword = async (currentPassword: string, newPassword: string) =>
  startSession(
    await authRequest<AuthResponse>('/auth/password', {
      method: 'PUT',
      body: { currentPassword, newPassword },
    })
  );

export const deleteAccount = async (password: string) => {
  await authRequest('/users/me', { method: 'DELETE', body: { password } });
  await endSession();
  clearWorkout();
};

export const refreshUser = async () => {
  const user = await authRequest<User>('/users/me');
  useAuthStore.setState({ user });
};
