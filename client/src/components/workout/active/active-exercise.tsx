import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { ExerciseCard } from '@/components/exercise/exercise-card';
import { Text } from '@/components/ui/text';
import { SetRow } from '@/components/workout/active/set-row';
import { RestTimeSheet } from '@/components/workout/rest-time-sheet';
import { formatRestTime } from '@/lib/format';
import { openReorder } from '@/lib/navigation';
import {
  addSet,
  duplicateExercise,
  MAX_WORKOUT_SETS,
  removeExercise,
  setRestTime,
} from '@/store/activeWorkout/actions';
import { useActiveWorkoutStore } from '@/store/activeWorkout/store';

export function ActiveExercise({ id }: { id: string }) {
  const exercise = useActiveWorkoutStore((s) => s.exercises.find((e) => e.id === id));
  const [choosingRest, setChoosingRest] = useState(false);

  if (!exercise) return null;

  const { name, restSeconds, sets } = exercise;

  return (
    <ExerciseCard
      exercise={exercise}
      detail={
        <Pressable
          className="-mb-2 -mt-1 h-9 justify-center self-start pr-3 active:opacity-60"
          accessibilityRole="button"
          accessibilityLabel={`Mudar o descanso de ${name}`}
          onPress={() => setChoosingRest(true)}>
          <Text className="text-base text-primary">Descanso {formatRestTime(restSeconds)}</Text>
        </Pressable>
      }
      canAddSet={sets.length < MAX_WORKOUT_SETS}
      onAddSet={() => addSet(id)}
      onReorder={() => openReorder()}
      onDuplicate={() => duplicateExercise(id)}
      onRemove={() => removeExercise(id)}>
      <View className="h-[26px] flex-row items-center px-2">
        <Text className="w-10 text-center text-sm font-medium text-muted">Série</Text>
        <Text className="flex-1 text-center text-sm font-medium text-muted">Anterior</Text>
        <Text className="w-20 text-center text-sm font-medium text-muted">Kg</Text>
        <Text className="w-[62px] text-center text-sm font-medium text-muted">Reps</Text>
        <View className="w-12" />
      </View>

      {sets.map((set, index) => (
        <SetRow key={set.id} exerciseId={id} set={set} number={index + 1} />
      ))}

      <RestTimeSheet
        visible={choosingRest}
        value={restSeconds}
        onSave={(seconds) => setRestTime(id, seconds)}
        onClose={() => setChoosingRest(false)}
      />
    </ExerciseCard>
  );
}
