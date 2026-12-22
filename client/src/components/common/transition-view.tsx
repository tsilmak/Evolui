import type { ComponentProps } from 'react';
import Animated, { useReducedMotion } from 'react-native-reanimated';

type TransitionViewProps = ComponentProps<typeof Animated.View>;

export function TransitionView({ entering, exiting, ...props }: TransitionViewProps) {
  const reducedMotion = useReducedMotion();

  return (
    <Animated.View
      entering={reducedMotion ? undefined : entering}
      exiting={reducedMotion ? undefined : exiting}
      {...props}
    />
  );
}
