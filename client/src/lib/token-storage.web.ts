const KEY = 'refresh-token';

export const loadRefreshToken = async () => localStorage.getItem(KEY);

export const saveRefreshToken = async (token: string) => localStorage.setItem(KEY, token);

export const clearRefreshToken = async () => localStorage.removeItem(KEY);
