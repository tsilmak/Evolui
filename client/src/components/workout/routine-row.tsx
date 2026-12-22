import { View } from 'react-native';

import { OptionsMenu } from '@/components/common/options-menu';
import { ExerciseImage } from '@/components/exercise/exercise-image';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { errorMessage } from '@/lib/api';
import { confirmAction, showError } from '@/lib/confirm';
import { plural } from '@/lib/format';
import { openRoutineEditor, startRoutine } from '@/lib/navigation';
import { useActiveWorkoutStore } from '@/store/activeWorkout/store';
import { deleteRoutine, duplicateRoutine } from '@/store/routines/store';
import type { Routine } from '@/store/types';

export function RoutineRow({ routine }: { routine: Routine }) {
  const isActive = useActiveWorkoutStore((s) => s.routineId === routine.id);
  const action = isActive ? 'Continuar' : 'Iniciar';

  const handleDuplicate = () =>
    duplicateRoutine(routine.id).catch((error) =>
      showError('Não foi possível duplicar', errorMessage(error))
    );

  const handleDelete = () =>
    confirmAction('Eliminar rotina', `Queres eliminar “${routine.name}”?`, 'Eliminar', () =>
      deleteRoutine(routine.id).catch((error) =>
        showError('Não foi possível eliminar', errorMessage(error))
      )
    );

  return (
    <View className="min-h-[76px] flex-row items-center py-2.5 pl-4 pr-3.5">
      <ExerciseImage uri={routine.exercises[0].imgURL} />

      <View className="ml-3 flex-1">
        <Text className="font-semibold" numberOfLines={1}>
          {routine.name}
        </Text>
        <Text className="text-base text-muted" numberOfLines={1}>
          {plural(routine.exercises.length, 'exercício', 'exercícios')}
        </Text>
      </View>

      <OptionsMenu
        label={`Opções da rotina ${routine.name}`}
        align="center"
        className="-ml-1.5 -mr-[3px] size-11 items-center justify-center"
        options={[
          { title: 'Editar rotina', icon: 'edit', onPress: () => openRoutineEditor(routine) },
          { title: 'Duplicar rotina', icon: 'duplicate', onPress: handleDuplicate },
          { title: 'Eliminar rotina', icon: 'trash', destructive: true, onPress: handleDelete },
        ]}>
        <Icon name="dots" color="muted" />
      </OptionsMenu>

      <Button
        label={action}
        accessibilityLabel={`${action} treino: ${routine.name}`}
        variant="tinted"
        size="sm"
        className="px-3.5"
        onPress={() => startRoutine(routine)}
      />
    </View>
  );
}
