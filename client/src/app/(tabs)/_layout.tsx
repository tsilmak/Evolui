import { NativeTabs } from 'expo-router/native-tabs';
import { Platform, View } from 'react-native';

import { hasLiquidGlass } from '@/components/ui/surface';
import { FloatingMiniBar, MiniBar } from '@/components/workout/active/mini-bar';
import { useColors } from '@/hooks/use-colors';
import { TABS } from '@/lib/tabs';
import { useActiveWorkoutStore } from '@/store/activeWorkout/store';

export default function RouteLayout() {
  const colors = useColors();
  const hasWorkout = useActiveWorkoutStore((s) => s.startedAt !== null);

  return (
    <View className="flex-1">
      <NativeTabs
        minimizeBehavior="onScrollDown"
        backgroundColor={Platform.OS === 'android' ? colors.card : undefined}
        iconColor={{ default: colors.foreground, selected: colors.primary }}
        labelStyle={{
          default: { color: colors.foreground, fontWeight: '600' },
          selected: { color: colors.primary },
        }}>
        {TABS.map(({ name, label, image }) => (
          <NativeTabs.Trigger
            key={name}
            name={name}
            indicatorColor={colors.indicator}
            disableAutomaticContentInsets={Platform.OS === 'ios'}>
            <NativeTabs.Trigger.Label>{label}</NativeTabs.Trigger.Label>
            <NativeTabs.Trigger.Icon src={image} renderingMode="template" />
          </NativeTabs.Trigger>
        ))}
        {hasLiquidGlass && hasWorkout && (
          <NativeTabs.BottomAccessory>
            <AccessoryMiniBar />
          </NativeTabs.BottomAccessory>
        )}
      </NativeTabs>

      {!hasLiquidGlass && <FloatingMiniBar />}
    </View>
  );
}

function AccessoryMiniBar() {
  const placement = NativeTabs.BottomAccessory.usePlacement();

  return <MiniBar inline={placement === 'inline'} />;
}
