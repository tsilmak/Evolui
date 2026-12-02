import { useRoute } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

const measured = new Map<string, number>();

export function useStableHeaderHeight() {
  const { name } = useRoute();
  const headerHeight = useHeaderHeight();
  const [estimated] = useState(headerHeight);

  useEffect(() => {
    if (headerHeight !== estimated) measured.set(name, headerHeight);
  }, [name, headerHeight, estimated]);

  if (Platform.OS !== 'ios') return 0;

  return headerHeight === estimated ? (measured.get(name) ?? estimated) : headerHeight;
}
