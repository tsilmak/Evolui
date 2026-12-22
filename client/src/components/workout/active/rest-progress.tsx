import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { useColors } from '@/hooks/use-colors';
import type { Rest } from '@/store/activeWorkout/store';

const RING_SIZE = 48;
const STROKE = 3;
const RADIUS = (RING_SIZE - STROKE) / 2;
const LENGTH = 2 * Math.PI * RADIUS;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

function useRestProgress({ endsAt, duration }: Rest) {
  const progress = useSharedValue(1);

  useEffect(() => {
    const left = endsAt - Date.now();
    progress.set(left / duration);
    progress.set(
      withTiming(0, { duration: left, easing: Easing.linear, reduceMotion: ReduceMotion.Never })
    );
  }, [endsAt, duration, progress]);

  return progress;
}

export function RestBar({ height, ...rest }: Rest & { height: number }) {
  const progress = useRestProgress(rest);
  const barStyle = useAnimatedStyle(() => ({ width: `${progress.get() * 100}%` }));

  return (
    <View className="overflow-hidden rounded-full bg-track" style={{ height }}>
      <Animated.View style={[{ height }, barStyle]}>
        <View className="flex-1 rounded-full bg-primary" />
      </Animated.View>
    </View>
  );
}

export function RestRing(rest: Rest) {
  const { track, primary } = useColors();
  const progress = useRestProgress(rest);
  const ringProps = useAnimatedProps(() => ({ strokeDashoffset: LENGTH * (1 - progress.get()) }));
  const circle = { cx: RING_SIZE / 2, cy: RING_SIZE / 2, r: RADIUS, strokeWidth: STROKE };

  return (
    <View className="absolute -inset-0.5 -rotate-90">
      <Svg width={RING_SIZE} height={RING_SIZE} fill="none">
        <Circle {...circle} stroke={track} />
        <AnimatedCircle
          {...circle}
          stroke={primary}
          strokeLinecap="round"
          strokeDasharray={LENGTH}
          animatedProps={ringProps}
        />
      </Svg>
    </View>
  );
}
