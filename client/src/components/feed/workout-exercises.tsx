import { Pressable, View } from 'react-native';

import Ionicons from '@/components/common/ionicons';
import { ExerciseImage } from '@/components/exercise/exercise-image';
import { Text } from '@/components/ui/text';
import { plural } from '@/lib/format';
import { openWorkoutSession } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import type { WorkoutSummary } from '@/store/posts';

const MAX_EXERCISES = 5;

type Exercise = WorkoutSummary['exercises'][number];

type WorkoutExercisesProps = { workout: WorkoutSummary; className?: string };

export function WorkoutExercises({ workout, className }: WorkoutExercisesProps) {
  const { visible, hidden } = splitVisibleExercises(workout);

  return (
    <Pressable
      className={cn('gap-3 active:opacity-70 web:hover:opacity-80', className)}
      accessibilityRole="button"
      accessibilityLabel={`Ver treino ${workout.name}`}
      onPress={() => openWorkoutSession(workout.id)}>
      {visible.map((exercise, index) => (
        <ExerciseRow key={index} exercise={exercise} />
      ))}
      <Footer hidden={hidden} className="pt-1" />
    </Pressable>
  );
}

export function WorkoutExercisesSlide({ workout }: { workout: WorkoutSummary }) {
  const { visible, hidden } = splitVisibleExercises(workout);

  return (
    <Pressable
      className="flex-1 bg-muted px-5 py-5 active:opacity-80 web:px-16"
      accessibilityRole="button"
      accessibilityLabel={`Ver treino ${workout.name}`}
      onPress={() => openWorkoutSession(workout.id)}>
      <View className="flex-row items-center justify-between pb-2">
        <Text className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          Exercícios
        </Text>
        <Text className="text-sm font-semibold text-muted-foreground">
          {workout.exercises.length}
        </Text>
      </View>

      {visible.map((exercise, index) => (
        <View
          key={index}
          className={cn('max-h-24 flex-1 justify-center', index > 0 && 'border-t border-border')}>
          <ExerciseRow exercise={exercise} />
        </View>
      ))}

      <Footer hidden={hidden} className="mt-auto border-t border-border pt-4" />
    </Pressable>
  );
}

function ExerciseRow({ exercise }: { exercise: Exercise }) {
  return (
    <View className="flex-row items-center gap-3">
      <ExerciseImage uri={exercise.imgURL} className="size-11" />
      <Text className="flex-1 text-base font-medium" numberOfLines={1}>
        {exercise.name}
      </Text>
      <Text className="text-sm text-muted-foreground">
        {plural(exercise.sets, 'série', 'séries')}
      </Text>
    </View>
  );
}

function Footer({ hidden, className }: { hidden: number; className?: string }) {
  return (
    <View className={cn('flex-row items-center justify-between', className)}>
      <Text className="text-sm text-muted-foreground">
        {hidden > 0 ? `Mais ${plural(hidden, 'exercício', 'exercícios')}` : ''}
      </Text>
      <View className="flex-row items-center gap-0.5">
        <Text className="text-sm font-semibold">Ver treino</Text>
        <Ionicons name="chevron-forward" size={16} className="text-foreground" />
      </View>
    </View>
  );
}

function splitVisibleExercises(workout: WorkoutSummary) {
  return {
    visible: workout.exercises.slice(0, MAX_EXERCISES),
    hidden: Math.max(0, workout.exercises.length - MAX_EXERCISES),
  };
}
