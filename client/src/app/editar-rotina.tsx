import { usePreventRemove } from 'expo-router';
import { useState } from 'react';

import { AddCard } from '@/components/common/add-card';
import { CloseButton } from '@/components/layout/header';
import { ScrollScreen } from '@/components/layout/scroll-screen';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DraftExercise } from '@/components/workout/draft-exercise';
import { errorMessage } from '@/lib/api';
import { confirmAction, showError } from '@/lib/confirm';
import { goBackOr, openExercisePicker } from '@/lib/navigation';
import { saveDraft, setDraftName, useRoutineDraft } from '@/store/routines/draft';

export default function EditRoutineScreen() {
  const { id, name, exercises } = useRoutineDraft();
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
    <ScrollScreen
      title={id ? 'Editar rotina' : 'Nova rotina'}
      left={<CloseButton />}
      right={<Button size="header" label="Guardar" disabled={!canSave} onPress={handleSave} />}
      className="gap-4">
      <Input
        value={name}
        onChangeText={setDraftName}
        placeholder="Nome da rotina"
        accessibilityLabel="Nome da rotina"
        autoFocus={!id}
        maxLength={40}
        returnKeyType="done"
        className="h-12 rounded-xl px-1 text-[28px] font-bold"
      />

      {exercises.map((exercise) => (
        <DraftExercise key={exercise.id} exercise={exercise} />
      ))}

      <AddCard label="Adicionar exercício" onPress={() => openExercisePicker('rotina')} />
    </ScrollScreen>
  );
}
