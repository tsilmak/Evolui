import { Platform, View } from 'react-native';

import { NumberInput } from '@/components/common/number-input';
import { SwipeToDelete } from '@/components/common/swipe-to-delete';
import { ExerciseHeader } from '@/components/exercise/exercise-header';
import { Text } from '@/components/ui/text';
import { RestTimePicker } from '@/components/workout/rest-time-picker';
import { AddSetButton } from '@/components/workout/sets/add-set-button';
import { RemoveSetButton, RemoveSetSpacer } from '@/components/workout/sets/remove-set-button';
import { useCatalogExercise } from '@/store/exercises';
import {
  addDraftSet,
  MAX_SETS,
  removeDraftExercise,
  removeDraftSet,
  setDraftRestTime,
  updateDraftSet,
} from '@/store/routines/draft';
import type { ExerciseInput } from '@/store/types';

const inputClassName =
  'h-10 w-20 rounded-lg bg-muted p-0 text-center text-[18px] font-medium text-foreground placeholder:text-muted-foreground/50 web:outline-none';

export function DraftExercise({ exercise, index }: { exercise: ExerciseInput; index: number }) {
  const { id, name, sets } = exercise;
  const muscle = useCatalogExercise(exercise.catalogId)?.muscle;

  return (
    <View className="gap-2">
      <ExerciseHeader
        exercise={exercise}
        index={index}
        subtitle={muscle}
        onRemove={() => removeDraftExercise(id)}
      />

      <RestTimePicker
        value={exercise.restSeconds}
        onChange={(seconds) => setDraftRestTime(id, seconds)}
      />

      <View>
        <View className="flex-row px-4 py-1">
          <Text className="w-12 text-center font-medium text-muted-foreground">Série</Text>
          <Text className="flex-1 text-center font-medium text-muted-foreground">Kg</Text>
          <Text className="flex-1 text-center font-medium text-muted-foreground">Reps</Text>
          <RemoveSetSpacer />
        </View>

        {sets.map((set, setIndex) => (
          <SwipeToDelete
            key={set.id}
            enabled={Platform.OS !== 'web' && sets.length > 1}
            onDelete={() => removeDraftSet(id, set.id)}>
            <View className="h-14 flex-row items-center bg-background px-4">
              <Text className="w-12 text-center text-lg font-semibold">{setIndex + 1}</Text>
              <View className="flex-1 items-center">
                <NumberInput
                  value={set.kg}
                  decimal
                  onChangeValue={(kg) => updateDraftSet(id, set.id, 'kg', kg)}
                  accessibilityLabel={`Kg da série ${setIndex + 1} de ${name}`}
                  className={inputClassName}
                />
              </View>
              <View className="flex-1 items-center">
                <NumberInput
                  value={set.reps}
                  onChangeValue={(reps) => updateDraftSet(id, set.id, 'reps', reps)}
                  accessibilityLabel={`Repetições da série ${setIndex + 1} de ${name}`}
                  className={inputClassName}
                />
              </View>
              <RemoveSetButton
                label={`Remover série ${setIndex + 1} de ${name}`}
                disabled={sets.length <= 1}
                onPress={() => removeDraftSet(id, set.id)}
              />
            </View>
          </SwipeToDelete>
        ))}
      </View>

      <AddSetButton disabled={sets.length >= MAX_SETS} onPress={() => addDraftSet(id)} />
    </View>
  );
}
