import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, Switch, TextInput, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';

import Ionicons from '@/components/common/ionicons';
import { WorkoutStats } from '@/components/feed/workout-stats';
import { FormScreen } from '@/components/layout/form-screen';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { errorMessage } from '@/lib/api';
import { chooseAction, showError } from '@/lib/confirm';
import { plural } from '@/lib/format';
import { pickFromLibrary, takePhoto } from '@/lib/pick-image';
import type { PickedImage } from '@/lib/upload';
import { publishWorkout, saveWorkout } from '@/store/activeWorkout/publish';
import { selectTotals, useActiveWorkoutStore } from '@/store/activeWorkout/store';
import { useAuthStore } from '@/store/auth';

const MAX_PHOTOS = 5;

export default function FinishWorkoutScreen() {
  const workoutName = useActiveWorkoutStore((s) => s.workoutName);
  const startedAt = useActiveWorkoutStore((s) => s.startedAt);
  const { sets, totalSets, volume } = useActiveWorkoutStore(useShallow(selectTotals));
  const privateAccount = useAuthStore((s) => s.user?.privateAccount ?? false);
  const unfinishedSets = totalSets - sets;
  const [title, setTitle] = useState(workoutName ?? '');
  const [caption, setCaption] = useState('');
  const [photos, setPhotos] = useState<PickedImage[]>([]);
  const [sharedWithGym, setSharedWithGym] = useState(false);
  const [saving, setSaving] = useState(false);
  const [finishedAt] = useState(() => Date.now());
  const durationSeconds = startedAt ? Math.round((finishedAt - startedAt) / 1000) : 0;

  const remaining = MAX_PHOTOS - photos.length;
  const canSave = title.trim().length > 0 && sets > 0 && !saving;

  const addPhotos = (pick: () => Promise<PickedImage[]>) =>
    pick()
      .then((picked) => setPhotos((current) => [...current, ...picked].slice(0, MAX_PHOTOS)))
      .catch((error) => showError('Não foi possível adicionar a foto', errorMessage(error)));

  const handleAddPhoto = () => {
    if (Platform.OS === 'web') return addPhotos(() => pickFromLibrary(remaining));

    chooseAction('Adicionar foto', 'De onde queres adicionar a foto?', [
      { text: 'Tirar foto', onPress: () => addPhotos(() => takePhoto()) },
      { text: 'Escolher da galeria', onPress: () => addPhotos(() => pickFromLibrary(remaining)) },
    ]);
  };

  const handlePublish = async () => {
    setSaving(true);
    try {
      await publishWorkout({ title: title.trim(), caption, photos, sharedWithGym, finishedAt });
      router.dismissTo('/home');
    } catch (error) {
      showError('Não foi possível publicar', errorMessage(error));
      setSaving(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveWorkout(title.trim(), finishedAt);
      router.dismissTo('/perfil');
    } catch (error) {
      showError('Não foi possível guardar', errorMessage(error));
      setSaving(false);
    }
  };

  return (
    <FormScreen
      className="gap-8 px-4"
      button={{
        label: saving ? 'A guardar…' : 'Publicar treino',
        disabled: !canSave,
        onPress: handlePublish,
      }}>
      <View className="gap-2">
        <Text className="font-medium text-muted-foreground">Título</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Como correu o treino?"
          accessibilityLabel="Título do treino"
          maxLength={100}
          returnKeyType="done"
          className="rounded p-0 text-[28px] font-bold text-foreground placeholder:text-muted-foreground/40 web:outline-offset-4"
        />
      </View>

      <View className="gap-2">
        <Text className="font-medium text-muted-foreground">Descrição</Text>
        <TextInput
          value={caption}
          onChangeText={setCaption}
          placeholder="Conta mais sobre o treino (opcional)"
          accessibilityLabel="Descrição do treino"
          multiline
          rows={2}
          maxLength={2000}
          className="rounded p-0 text-[16px] text-foreground placeholder:text-muted-foreground/50 web:outline-offset-4"
        />
      </View>

      <WorkoutStats workout={{ durationSeconds, volume, sets }} />

      <View className="gap-3">
        <Text className="font-medium text-muted-foreground">
          Fotos ({photos.length}/{MAX_PHOTOS})
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-3">
          {photos.map((photo, index) => (
            <PhotoThumb
              key={photo.uri}
              photo={photo}
              onRemove={() => setPhotos((current) => current.filter((_, i) => i !== index))}
            />
          ))}
          {remaining > 0 && (
            <Pressable
              className="size-28 items-center justify-center gap-1 rounded-xl border-2 border-dashed border-border active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="Adicionar foto"
              onPress={handleAddPhoto}>
              <Ionicons name="camera-outline" size={28} className="text-muted-foreground" />
              <Text className="text-sm text-muted-foreground">Adicionar</Text>
            </Pressable>
          )}
        </ScrollView>
      </View>

      {!privateAccount && (
        <Pressable
          className="flex-row items-center gap-3 rounded-xl border border-border bg-card p-4 active:opacity-70"
          role="switch"
          accessibilityLabel="Partilhar com o ginásio"
          aria-checked={sharedWithGym}
          onPress={() => setSharedWithGym((value) => !value)}>
          <Ionicons name="globe-outline" size={22} className="text-foreground" />
          <View className="flex-1">
            <Text className="font-semibold">Partilhar com o ginásio</Text>
            <Text className="text-sm text-muted-foreground">
              Aparece no feed Ginásio, para toda a gente.
            </Text>
          </View>
          <View
            pointerEvents="none"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants">
            <Switch value={sharedWithGym} />
          </View>
        </Pressable>
      )}

      {sets > 0 && unfinishedSets > 0 && (
        <View className="flex-row items-center gap-2">
          <Ionicons name="alert-circle-outline" size={18} className="text-destructive" />
          <Text className="flex-1 text-sm font-medium text-destructive">
            {plural(unfinishedSets, 'série por marcar', 'séries por marcar')}. Só as séries feitas
            ficam guardadas.
          </Text>
        </View>
      )}

      <Text className="text-sm text-muted-foreground">
        {publishHint(sets, sharedWithGym, privateAccount)}
      </Text>

      <View className="gap-2">
        <Button variant="outline" size="lg" disabled={!canSave} onPress={handleSave}>
          <Text className="text-base">Guardar sem publicar</Text>
        </Button>
        <Text className="text-center text-sm text-muted-foreground">
          Fica só no teu histórico, sem fotos nem descrição.
        </Text>
      </View>
    </FormScreen>
  );
}

function publishHint(sets: number, sharedWithGym: boolean, privateAccount: boolean) {
  if (sets === 0) return 'Conclui pelo menos uma série para poderes guardar o treino.';
  if (privateAccount) {
    return 'O treino fica guardado no teu histórico e é publicado para os teus seguidores.';
  }
  if (sharedWithGym) {
    return 'O treino fica guardado no teu histórico e é publicado no feed dos teus amigos e no feed Ginásio.';
  }
  return 'O treino fica guardado no teu histórico e é publicado no feed dos teus amigos.';
}

function PhotoThumb({ photo, onRemove }: { photo: PickedImage; onRemove: () => void }) {
  return (
    <View className="size-28">
      <Image source={photo.uri} className="size-28 rounded-xl bg-muted" contentFit="cover" />
      <Pressable
        className="absolute right-1.5 top-1.5 size-7 items-center justify-center rounded-full bg-black/60"
        accessibilityRole="button"
        accessibilityLabel="Remover foto"
        hitSlop={8}
        onPress={onRemove}>
        <Ionicons name="close" size={16} color="#ffffff" />
      </Pressable>
    </View>
  );
}
