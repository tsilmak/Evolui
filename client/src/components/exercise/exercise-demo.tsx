import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

const crossfade = {
  animationName: {
    '0%': { opacity: 0 },
    '30%': { opacity: 0 },
    '50%': { opacity: 1 },
    '80%': { opacity: 1 },
    '100%': { opacity: 0 },
  },
  animationDuration: '2300ms',
  animationIterationCount: 'infinite',
  animationTimingFunction: 'ease-in-out',
} as const;

export function ExerciseDemo({ frames, name }: { frames: string[]; name: string }) {
  return (
    <View
      className="aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-white"
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Demonstração de ${name}`}>
      <Image source={frames[0]} style={StyleSheet.absoluteFill} contentFit="contain" />
      <Animated.View style={[StyleSheet.absoluteFill, crossfade]}>
        <Image source={frames[1]} style={StyleSheet.absoluteFill} contentFit="contain" />
      </Animated.View>
    </View>
  );
}
