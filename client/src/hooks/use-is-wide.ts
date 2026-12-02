import { Platform, useWindowDimensions } from 'react-native';

const WIDE_BREAKPOINT = 768;

export function useIsWide() {
  const { width } = useWindowDimensions();

  return Platform.OS === 'web' && width >= WIDE_BREAKPOINT;
}
