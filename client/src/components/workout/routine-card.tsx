import { ScrollView, View } from 'react-native';

import Ionicons from '@/components/common/ionicons';
import { OptionsMenu } from '@/components/common/options-menu';
import { ExerciseImage } from '@/components/exercise/exercise-image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { useIsWide } from '@/hooks/use-is-wide';
import { errorMessage } from '@/lib/api';
import { confirmAction, showError } from '@/lib/confirm';
import { deleteIcon, duplicateIcon, editIcon } from '@/lib/icons';
import { openRoutineEditor, startRoutine } from '@/lib/navigation';
import { useActiveWorkoutStore } from '@/store/activeWorkout/store';
import { deleteRoutine, duplicateRoutine } from '@/store/routines/store';
import type { Routine } from '@/store/types';

export function RoutineCard({ routine }: { routine: Routine }) {
  const isActive = useActiveWorkoutStore((s) => s.workoutId === routine.id);
  const isWide = useIsWide();

  const thumbnails = routine.exercises.map((exercise) => (
    <View key={exercise.id} className="w-20 gap-1.5">
      <ExerciseImage uri={exercise.imgURL} className="size-20 rounded-xl border-0" />

      <Text className="text-center text-sm text-muted-foreground" numberOfLines={1}>
        {exercise.name}
      </Text>
    </View>
  ));

  return (
    <Card className="gap-4 rounded-2xl border border-border py-4">
      <CardHeader className="flex-row items-center pl-4 pr-2">
        <CardTitle className="flex-1 text-xl" numberOfLines={1}>
          {routine.name}
        </CardTitle>
        <View className="-my-2">
          <OptionsMenu
            label={`Opções do treino ${routine.name}`}
            actions={[
              {
                id: 'edit',
                title: 'Editar treino',
                image: editIcon,
                onPress: () => openRoutineEditor(routine),
              },
              {
                id: 'duplicate',
                title: 'Duplicar treino',
                image: duplicateIcon,
                onPress: () =>
                  duplicateRoutine(routine.id).catch((error) =>
                    showError('Não foi possível duplicar', errorMessage(error))
                  ),
              },
              {
                id: 'delete',
                title: 'Eliminar treino',
                image: deleteIcon,
                attributes: { destructive: true },
                onPress: () =>
                  confirmAction(
                    'Eliminar treino',
                    `Queres eliminar "${routine.name}"?`,
                    'Eliminar',
                    () =>
                      deleteRoutine(routine.id).catch((error) =>
                        showError('Não foi possível eliminar', errorMessage(error))
                      )
                  ),
              },
            ]}>
            <Ionicons name="ellipsis-horizontal" size={20} className="text-foreground" />
          </OptionsMenu>
        </View>
      </CardHeader>

      <CardContent className="px-0">
        {isWide ? (
          <View className="flex-row flex-wrap gap-x-3 gap-y-4 px-4">{thumbnails}</View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-3 px-4">
            {thumbnails}
          </ScrollView>
        )}
      </CardContent>

      <CardFooter className="px-4">
        <Button
          size="lg"
          className="flex-1"
          accessibilityLabel={`${isActive ? 'Continuar' : 'Iniciar'} Treino ${routine.name}`}
          onPress={() => startRoutine(routine)}>
          <Text className="text-base">{isActive ? 'Continuar Treino' : 'Iniciar Treino'}</Text>
          <Ionicons name="play" size={18} className="text-background" />
        </Button>
      </CardFooter>
    </Card>
  );
}
