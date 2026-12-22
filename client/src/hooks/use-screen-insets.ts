import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function useScreenInsets() {
  const { top, bottom } = useSafeAreaInsets();

  return { top: Math.max(top, 12), bottom: Math.max(bottom, 16) };
}
