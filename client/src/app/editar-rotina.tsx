import { Stack, usePreventRemove } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, TextInput } from 'react-native';

import Ionicons from '@/components/common/ionicons';
import { ExerciseReorder } from '@/components/exercise/exercise-reorder';
import { FormScreen } from '@/components/layout/form-screen';
import { Text } from '@/components/ui/text';
import { DraftExercise } from '@/components/workout/draft/draft-exercise';
import { useStableHeaderHeight } from '@/hooks/use-stable-header-height';
import { errorMessage } from '@/lib/api';
import { confirmAction, showError } from '@/lib/confirm';
import { goBackOr, openExercisePicker } from '@/lib/navigation';
import {
  moveDraftExercise,
  saveDraft,
  setDraftName,
  useRoutineDraft,
} from '@/store/routines/draft';

export default function EditRoutineScreen() {
  const { id, name, exercises } = useRoutineDraft();
  const headerHeight = useStableHeaderHeight();

  const [original] = useState(useRoutineDraft.getState);
  const [saving, setSaving] = useState(false);

  const canSave = name.trim().length > 0 && exercises.length > 0 && !saving;
  const changed = name !== original.name || exercises !== original.exercises;

  usePreventRemove(changed && !saving, ({ repeat }) =>
    confirmAction(
      'Descartar alterações',
      'As alterações à rotina não ficam guardadas.',
      'Descartar',
      repeat
    )
  );

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveDraft();
      goBackOr('/treino');
    } catch (error) {
      showError('Não foi possível guardar', errorMessage(error));
      setSaving(false);
    }
  };

  return (
    <ExerciseReorder exercises={exercises} onMove={moveDraftExercise} top={headerHeight}>
      <Stack.Screen options={{ title: id ? 'Editar rotina' : 'Nova rotina' }} />

      <FormScreen
        className="gap-8"
        button={{
          label: saving ? 'A guardar…' : 'Guardar rotina',
          disabled: !canSave,
          onPress: handleSave,
        }}>
        <TextInput
          value={name}
          onChangeText={setDraftName}
          placeholder="Nome da rotina"
          accessibilityLabel="Nome da rotina"
          autoFocus={!id}
          maxLength={40}
          returnKeyType="done"
          className="mx-4 rounded p-0 text-[28px] font-bold text-foreground placeholder:text-muted-foreground/40 web:outline-offset-4"
        />

        {exercises.length > 0 ? (
          <>
            {exercises.map((exercise, index) => (
              <DraftExercise key={exercise.id} exercise={exercise} index={index} />
            ))}
            <Text className="-mt-4 px-4 text-sm text-muted-foreground">
              Ao mudar uma série, as seguintes com o mesmo valor acompanham.{' '}
              {Platform.OS === 'web'
                ? 'Usa o ícone do lixo para remover uma série e o menu de cada exercício para o reordenar.'
                : 'Desliza uma série para a esquerda para a remover. Mantém premido um exercício para reordenar.'}
            </Text>
          </>
        ) : (
          <Text className="px-4 text-muted-foreground">Começa por adicionar exercícios.</Text>
        )}

        <Pressable
          className="mx-4 flex-row items-center gap-2 self-start py-2 active:opacity-60"
          accessibilityRole="button"
          onPress={() => openExercisePicker('rotina')}>
          <Ionicons name="add-circle" size={24} className="text-primary" />
          <Text className="text-lg font-medium text-primary">Adicionar exercício</Text>
        </Pressable>
      </FormScreen>
    </ExerciseReorder>
  );
}
