import { useState } from 'react';
import { Platform, View } from 'react-native';

import { NumberInput } from '@/components/common/number-input';
import { SwipeToDelete } from '@/components/common/swipe-to-delete';
import { ExerciseCard } from '@/components/exercise/exercise-card';
import { Text } from '@/components/ui/text';
import { RestTimeSheet } from '@/components/workout/rest-time-sheet';
import { SetNumber } from '@/components/workout/set-number';
import { formatRestTime } from '@/lib/format';
import { openReorder } from '@/lib/navigation';
import { useCatalogExercise } from '@/store/exercises';
import {
  addDraftSet,
  duplicateDraftExercise,
  MAX_SETS,
  removeDraftExercise,
  removeDraftSet,
  setDraftRestTime,
  updateDraftSet,
} from '@/store/routines/draft';
import type { ExerciseInput } from '@/store/types';

export function DraftExercise({ exercise }: { exercise: ExerciseInput }) {
  const { id, name, sets, restSeconds } = exercise;
  const muscle = useCatalogExercise(exercise.catalogId)?.muscle;
  const [choosingRest, setChoosingRest] = useState(false);
  const canRemoveSet = sets.length > 1;

  return (
    <ExerciseCard
      exercise={exercise}
      detail={muscle && <Text className="text-base text-muted">{muscle}</Text>}
      extraOption={{
        title: `Descanso: ${formatRestTime(restSeconds)}`,
        icon: 'timer',
        onPress: () => setChoosingRest(true),
      }}
      canAddSet={sets.length < MAX_SETS}
      onAddSet={() => addDraftSet(id)}
      onReorder={() => openReorder('rotina')}
      onDuplicate={() => duplicateDraftExercise(id)}
      onRemove={() => removeDraftExercise(id)}>
      <View className="h-[26px] flex-row items-center px-2">
        <Text className="w-[60px] text-center text-sm font-medium text-muted">Série</Text>
        <Text className="flex-1 text-center text-sm font-medium text-muted">Kg</Text>
        <Text className="flex-1 text-center text-sm font-medium text-muted">Reps</Text>
      </View>

      {sets.map((set, index) => (
        <SwipeToDelete
          key={set.id}
          enabled={Platform.OS !== 'web' && canRemoveSet}
          onDelete={() => removeDraftSet(id, set.id)}>
          <View className="group h-[50px] flex-row items-center bg-card px-2">
            <SetNumber
              number={index + 1}
              className="w-[60px]"
              removeLabel={`Remover série ${index + 1} de ${name}`}
              onRemove={canRemoveSet ? () => removeDraftSet(id, set.id) : undefined}
            />
            <View className="flex-1 items-center">
              <NumberInput
                value={set.kg}
                decimal
                onChangeValue={(kg) => updateDraftSet(id, set.id, 'kg', kg)}
                accessibilityLabel={`Kg da série ${index + 1} de ${name}`}
                className="h-9 w-[76px] rounded-[10px]"
              />
            </View>
            <View className="flex-1 items-center">
              <NumberInput
                value={set.reps}
                onChangeValue={(reps) => updateDraftSet(id, set.id, 'reps', reps)}
                accessibilityLabel={`Repetições da série ${index + 1} de ${name}`}
                className="h-9 w-[76px] rounded-[10px]"
              />
            </View>
          </View>
        </SwipeToDelete>
      ))}

      <RestTimeSheet
        visible={choosingRest}
        value={restSeconds}
        onSave={(seconds) => setDraftRestTime(id, seconds)}
        onClose={() => setChoosingRest(false)}
      />
    </ExerciseCard>
  );
}
