import { Image } from 'expo-image';
import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Card, Separator } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import type { CatalogExercise } from '@/store/exercises';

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

export function ExerciseGuide({ exercise }: { exercise: CatalogExercise }) {
  const { name, frames, steps } = exercise;

  return (
    <View className="gap-4">
      <View
        className="aspect-[1.41] w-full max-w-[680px] self-center overflow-hidden rounded-card bg-track"
        accessible
        accessibilityRole="image"
        accessibilityLabel={`Demonstração de ${name}`}>
        <Image source={frames[0]} style={StyleSheet.absoluteFill} contentFit="cover" />
        <Animated.View style={[StyleSheet.absoluteFill, crossfade]}>
          <Image source={frames[1]} style={StyleSheet.absoluteFill} contentFit="cover" />
        </Animated.View>
      </View>

      <Card>
        {steps.map((step, index) => (
          <Fragment key={step}>
            {index > 0 && <Separator inset={56} />}
            <View className="flex-row gap-4 px-4 py-3.5">
              <Text className="w-6 text-center text-xl font-bold text-muted">{index + 1}</Text>
              <Text className="flex-1 text-md">{step}</Text>
            </View>
          </Fragment>
        ))}
      </Card>
    </View>
  );
}
