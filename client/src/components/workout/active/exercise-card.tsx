import { View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';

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
import type { Exercise } from '@/store/types';

export function ExerciseCard({ exercise, index }: { exercise: Exercise; index: number }) {
  const { id } = exercise;
  const setIds = useActiveWorkoutStore(
    useShallow((s) => (s.exerciseSets[id] ?? []).map((set) => set.id))
  );

  return (
    <View className="gap-3">
      <ExerciseHeader
        exercise={exercise}
        index={index}
        primary
        onDuplicate={() => duplicateExercise(id)}
        onRemove={() => removeExercise(id)}
      />

      <RestTimePicker
        value={exercise.restSeconds}
        onChange={(seconds) => setRestTime(id, seconds)}
      />

      <View>
        <SetsTableHeader />
        {setIds.map((setId, index) => (
          <SetRow key={setId} exerciseId={id} setId={setId} number={index + 1} />
        ))}
      </View>

      <AddSetButton disabled={setIds.length >= MAX_WORKOUT_SETS} onPress={() => addSet(id)} />
    </View>
  );
}
