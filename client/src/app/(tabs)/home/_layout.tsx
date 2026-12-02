import { Stack } from 'expo-router';
import { Platform } from 'react-native';

import { FeedPicker } from '@/components/feed/feed-picker';
import { SearchButton } from '@/components/feed/search-button';

export default function RouteLayout() {
  return (
    <Stack screenOptions={{ headerTitleAlign: 'center' }}>
      <Stack.Screen
        name="index"
        options={{
          headerShadowVisible: false,
          headerTransparent: Platform.OS === 'ios',
          headerBlurEffect: 'systemChromeMaterial',
          scrollEdgeEffects: { top: 'hidden', bottom: 'hidden', left: 'hidden', right: 'hidden' },
          headerTitle: FeedPicker,
          headerLeft: SearchButton,
        }}
      />
    </Stack>
  );
}
