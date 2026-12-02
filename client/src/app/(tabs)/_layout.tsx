import { NativeTabs } from 'expo-router/native-tabs';
import { Platform, View } from 'react-native';

import { ActiveMiniBar } from '@/components/workout/active/active-mini-bar';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { TABS } from '@/lib/tabs';

const ANDROID_COLORS = {
  light: { background: '#f2f1f0', indicator: '#e2e0dc' },
  dark: { background: '#0a0a0a', indicator: '#262626' },
};

export default function RouteLayout() {
  const colorScheme = useColorScheme();
  const colors = Platform.OS === 'android' ? ANDROID_COLORS[colorScheme] : undefined;

  return (
    <View className="flex-1">
      <NativeTabs backgroundColor={colors?.background}>
        {TABS.map(({ name, label, sf, md }) => (
          <NativeTabs.Trigger key={name} name={name} indicatorColor={colors?.indicator}>
            <NativeTabs.Trigger.Label>{label}</NativeTabs.Trigger.Label>
            <NativeTabs.Trigger.Icon sf={sf} md={md} />
          </NativeTabs.Trigger>
        ))}
      </NativeTabs>
      <ActiveMiniBar />
    </View>
  );
}
