import AsyncStorage from '@react-native-async-storage/async-storage';
import { colorScheme } from 'nativewind';
import { create } from 'zustand';

type ThemePreference = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'color-scheme';

export const useThemeStore = create<{ preference: ThemePreference }>(() => ({
  preference: 'system',
}));

const applyColorScheme = (preference: ThemePreference) => {
  colorScheme.set(preference);
  useThemeStore.setState({ preference });
};

export const restoreColorScheme = async () => {
  const saved = await AsyncStorage.getItem(STORAGE_KEY).catch(() => null);
  if (saved === 'light' || saved === 'dark') applyColorScheme(saved);
};

export const saveColorScheme = (preference: ThemePreference) => {
  applyColorScheme(preference);
  AsyncStorage.setItem(STORAGE_KEY, preference).catch(console.warn);
};
