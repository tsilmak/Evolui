import { useColorScheme as useSystemColorScheme } from 'react-native';

import { useThemeStore } from '@/store/theme';

export function useColorScheme() {
  const preference = useThemeStore((s) => s.preference);
  const system = useSystemColorScheme();

  if (preference !== 'system') return preference;
  return system === 'dark' ? 'dark' : 'light';
}
