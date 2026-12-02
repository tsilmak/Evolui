import { useEffect } from 'react';
import { Platform, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Ionicons from '@/components/common/ionicons';
import { tabularNums } from '@/components/common/stat';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Countdown } from '@/components/workout/active/clock';
import { useKeyboardHeight } from '@/hooks/use-keyboard-height';
import { confirmAction } from '@/lib/confirm';
import { centered, PAGE_WIDTH } from '@/lib/layout';
import { cn } from '@/lib/utils';
import { adjustRest, skipRest } from '@/store/activeWorkout/actions';
import { useActiveWorkoutStore, type Rest } from '@/store/activeWorkout/store';

export function RestTimer() {
  const rest = useActiveWorkoutStore((s) => s.rest);
  return rest && <RestTimerBar {...rest} />;
}

function RestTimerBar({ endsAt, duration }: Rest) {
  const { bottom } = useSafeAreaInsets();
  const keyboardHeight = useKeyboardHeight();
  const compact = keyboardHeight > 0;
  const progress = useSharedValue(1);
  const barStyle = useAnimatedStyle(() => ({ width: `${progress.get() * 100}%` }));

  useEffect(() => {
    const left = endsAt - Date.now();
    progress.set(left / duration);
    progress.set(withTiming(0, { duration: left, easing: Easing.linear }));
  }, [endsAt, duration, progress]);

  return (
    <View
      className={cn(
        'rounded-t-3xl border-t border-border bg-card px-4 shadow-lg shadow-black/10',
        compact ? 'gap-3 pt-4' : 'gap-5 pt-6'
      )}
      style={[
        centered(PAGE_WIDTH.form),
        {
          paddingBottom: compact
            ? (Platform.OS === 'android' ? 0 : keyboardHeight) + 12
            : Math.max(bottom, 16) + 8,
        },
      ]}>
      <Button
        variant="ghost"
        size="icon"
        className={cn('absolute right-3 z-10 rounded-full', compact ? 'top-2' : 'top-4')}
        accessibilityLabel="Terminar descanso"
        onPress={() =>
          confirmAction('Terminar descanso', 'Queres terminar o descanso?', 'Terminar', skipRest)
        }>
        <Ionicons name="close" size={24} className="text-muted-foreground" />
      </Button>

      <Text
        className={cn('text-center font-bold', compact ? 'text-3xl' : 'text-5xl')}
        style={tabularNums}>
        <Countdown endsAt={endsAt} />
      </Text>

      <View className="h-1.5 overflow-hidden rounded-full bg-muted">
        <Animated.View style={[{ height: '100%' }, barStyle]}>
          <View className="flex-1 bg-primary" />
        </Animated.View>
      </View>

      <View className="flex-row gap-2">
        {[-15, 15].map((seconds) => (
          <Button
            key={seconds}
            variant="secondary"
            size={compact ? 'sm' : 'default'}
            className="flex-1 rounded-full"
            onPress={() => adjustRest(seconds)}>
            <Text>{seconds > 0 ? `+${seconds}s` : `${seconds}s`}</Text>
          </Button>
        ))}
      </View>
    </View>
  );
}
