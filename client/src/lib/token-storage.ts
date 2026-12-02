import * as SecureStore from 'expo-secure-store';

const KEY = 'refresh-token';

export const loadRefreshToken = () => SecureStore.getItemAsync(KEY);

export const saveRefreshToken = (token: string) => SecureStore.setItemAsync(KEY, token);

export const clearRefreshToken = () => SecureStore.deleteItemAsync(KEY);
