import * as Haptics from 'expo-haptics';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  clamp,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { ExerciseImage } from '@/components/exercise/exercise-image';
import { CloseButton } from '@/components/layout/header';
import { ScrollScreen } from '@/components/layout/scroll-screen';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { closeScreen } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import { sortExercises } from '@/store/activeWorkout/actions';
import { useActiveWorkoutStore } from '@/store/activeWorkout/store';
import { sortDraftExercises, useRoutineDraft } from '@/store/routines/draft';
import type { Exercise } from '@/store/types';

const ROW_HEIGHT = 64;
const LIFTED_SHADOW = '0 10px 30px rgba(0, 0, 0, 0.18)';

export default function ReorderScreen() {
  const { destino } = useLocalSearchParams<{ destino?: string }>();
  const isRoutine = destino === 'rotina';

  const [exercises] = useState<Exercise[]>(() =>
    isRoutine ? useRoutineDraft.getState().exercises : useActiveWorkoutStore.getState().exercises
  );
  const order = useSharedValue(exercises.map((exercise) => exercise.id));

  const save = () => {
    if (isRoutine) sortDraftExercises(order.get());
    else sortExercises(order.get());
    closeScreen();
  };

  return (
    <ScrollScreen
      title="Reordenar"
      left={<CloseButton />}
      right={<Button size="header" label="Concluído" onPress={save} />}
      className="gap-2">
      <Text className="px-4 text-base text-muted">Arrasta para mudar a ordem</Text>

      <View className="rounded-card bg-card" style={{ height: exercises.length * ROW_HEIGHT }}>
        {exercises.slice(1).map((exercise, index) => (
          <View
            key={exercise.id}
            className="absolute inset-x-0"
            style={{ top: (index + 1) * ROW_HEIGHT }}>
            <Separator inset={72} />
          </View>
        ))}
        {exercises.map((exercise, index) => (
          <ReorderRow key={exercise.id} exercise={exercise} index={index} order={order} />
        ))}
      </View>
    </ScrollScreen>
  );
}

type ReorderRowProps = {
  exercise: Exercise;
  index: number;
  order: SharedValue<string[]>;
};

function ReorderRow({ exercise: { id, name, imgURL }, index, order }: ReorderRowProps) {
  const [lifted, setLifted] = useState(false);
  const isDragging = useSharedValue(false);
  const startY = useSharedValue(0);
  const y = useSharedValue(index * ROW_HEIGHT);

  const drag = usePanGesture({
    minDistance: 0,
    onActivate: () => {
      'worklet';
      startY.set(y.get());
      isDragging.set(true);
      scheduleOnRN(setLifted, true);
      scheduleOnRN(Haptics.impactAsync, Haptics.ImpactFeedbackStyle.Medium);
    },
    onUpdate: (event) => {
      'worklet';
      const lastIndex = order.get().length - 1;
      y.set(clamp(startY.get() + event.translationY, 0, lastIndex * ROW_HEIGHT));

      const from = order.get().indexOf(id);
      const to = Math.round(y.get() / ROW_HEIGHT);
      if (to === from) return;

      order.set(order.get().toSpliced(from, 1).toSpliced(to, 0, id));
      scheduleOnRN(Haptics.selectionAsync);
    },
    onFinalize: () => {
      'worklet';
      isDragging.set(false);
      y.set(withTiming(order.get().indexOf(id) * ROW_HEIGHT));
      scheduleOnRN(setLifted, false);
    },
  });

  useAnimatedReaction(
    () => order.get().indexOf(id),
    (position, previous) => {
      if (previous !== null && !isDragging.get()) y.set(withTiming(position * ROW_HEIGHT));
    }
  );

  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));

  return (
    <Animated.View
      style={[{ position: 'absolute', left: 0, right: 0, zIndex: lifted ? 1 : 0 }, style]}>
      <View
        className={cn(
          'flex-row items-center gap-3 pl-4',
          lifted && '-mx-1.5 rounded-[22px] bg-surface px-1.5 pl-[22px]'
        )}
        style={{ height: ROW_HEIGHT, boxShadow: lifted ? LIFTED_SHADOW : undefined }}>
        <ExerciseImage uri={imgURL} className="size-11" />
        <Text className={cn('flex-1', lifted && 'font-semibold')} numberOfLines={1}>
          {name}
        </Text>
        <GestureDetector gesture={drag}>
          <View
            className="h-full items-center justify-center pl-3 pr-4 web:cursor-grab"
            accessibilityLabel={`Arrastar ${name}`}>
            <Icon name="drag" strokeWidth={2} color="muted" />
          </View>
        </GestureDetector>
      </View>
    </Animated.View>
  );
}
