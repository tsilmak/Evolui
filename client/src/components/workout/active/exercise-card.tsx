import { View } from 'react-native';

import { ExerciseHeader } from '@/components/exercise/exercise-header';
import { RestTimePicker } from '@/components/workout/rest-time-picker';
import { AddSetButton } from '@/components/workout/sets/add-set-button';
import { SetRow, SetsTableHeader } from '@/components/workout/sets/sets-table';
import {
  addSet,
  duplicateExercise,
  MAX_WORKOUT_SETS,
  removeExercise,
  setRestTime,
} from '@/store/activeWorkout/actions';
import { useActiveWorkoutStore } from '@/store/activeWorkout/store';

export function ExerciseCard({ id, index }: { id: string; index: number }) {
  const exercise = useActiveWorkoutStore((s) => s.exercises.find((e) => e.id === id));

  if (!exercise) return null;

  const { restSeconds, sets } = exercise;

  return (
    <View className="gap-3">
      <ExerciseHeader
        exercise={exercise}
        index={index}
        primary
        onDuplicate={() => duplicateExercise(id)}
        onRemove={() => removeExercise(id)}
      />

      <RestTimePicker value={restSeconds} onChange={(seconds) => setRestTime(id, seconds)} />

      <View>
        <SetsTableHeader />
        {sets.map((set, index) => (
          <SetRow key={set.id} exerciseId={id} set={set} number={index + 1} />
        ))}
      </View>

      <AddSetButton disabled={sets.length >= MAX_WORKOUT_SETS} onPress={() => addSet(id)} />
    </View>
  );
}
