import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';

import { OptionsMenu } from '@/components/common/options-menu';
import { Stats } from '@/components/common/stats';
import { CloseButton } from '@/components/layout/header';
import { ScrollScreen } from '@/components/layout/scroll-screen';
import { Button } from '@/components/ui/button';
import { Card, Separator } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Heading, Text } from '@/components/ui/text';
import { useColors } from '@/hooks/use-colors';
import { errorMessage } from '@/lib/api';
import { showError } from '@/lib/confirm';
import { formatDuration, formatVolume } from '@/lib/format';
import { openHistory } from '@/lib/navigation';
import { pickFromLibrary, takePhoto } from '@/lib/pick-image';
import type { PickedImage } from '@/lib/upload';
import { cn } from '@/lib/utils';
import { publishWorkout, saveWorkout } from '@/store/activeWorkout/publish';
import { selectTotals, useActiveWorkoutStore } from '@/store/activeWorkout/store';
import { useAuthStore } from '@/store/auth';

const MAX_PHOTOS = 5;

const AUDIENCES = [
  { value: 'me', label: 'Só eu', icon: 'lock' },
  { value: 'friends', label: 'Amigos', icon: 'people' },
  { value: 'gym', label: 'Ginásio', icon: 'globe' },
] as const;

type Audience = (typeof AUDIENCES)[number]['value'];

export default function FinishWorkoutScreen() {
  const workoutName = useActiveWorkoutStore((s) => s.workoutName);
  const startedAt = useActiveWorkoutStore((s) => s.startedAt);
  const { sets, totalSets, volume } = useActiveWorkoutStore(useShallow(selectTotals));
  const privateAccount = useAuthStore((s) => s.user?.privateAccount ?? false);

  const [title, setTitle] = useState(workoutName ?? '');
  const [photos, setPhotos] = useState<PickedImage[]>([]);
  const [audience, setAudience] = useState<Audience>('friends');
  const [saving, setSaving] = useState(false);
  const [finishedAt] = useState(() => Date.now());

  const onlyMe = audience === 'me';
  const durationSeconds = startedAt ? Math.round((finishedAt - startedAt) / 1000) : 0;
  const canSave = title.trim().length > 0 && sets > 0;

  const addPhotos = (pick: Promise<PickedImage[]>) =>
    pick
      .then((picked) => setPhotos((current) => [...current, ...picked].slice(0, MAX_PHOTOS)))
      .catch((error) => showError('Não foi possível adicionar a foto', errorMessage(error)));

  const removePhoto = (photo: PickedImage) =>
    setPhotos((current) => current.filter((p) => p !== photo));

  const handleSave = async () => {
    setSaving(true);
    try {
      if (onlyMe) {
        await saveWorkout(title.trim(), finishedAt);
        router.dismissTo('/perfil');
        openHistory();
      } else {
        const sharedWithGym = audience === 'gym';
        await publishWorkout({ title: title.trim(), photos, sharedWithGym, finishedAt });
        router.dismissTo('/home');
      }
    } catch (error) {
      showError(
        onlyMe ? 'Não foi possível guardar' : 'Não foi possível publicar',
        `${errorMessage(error)}. O treino continua guardado no telemóvel.`
      );
      setSaving(false);
    }
  };

  return (
    <ScrollScreen
      title="Concluir treino"
      left={<CloseButton />}
      className="gap-7 pt-[18px]"
      footer={
        <Button
          label={buttonLabel(onlyMe, saving)}
          disabled={!canSave}
          loading={saving}
          onPress={handleSave}
        />
      }>
      <Card>
        <Input
          value={title}
          onChangeText={setTitle}
          placeholder="Como correu o treino?"
          accessibilityLabel="Título do treino"
          maxLength={100}
          returnKeyType="done"
          className="h-[62px] rounded-t-card px-[18px] text-[22px] font-bold web:-outline-offset-2"
        />
        <Separator inset={18} />
        <Stats
          className="pb-4 pt-3.5"
          items={[
            { label: 'Tempo', value: formatDuration(durationSeconds) },
            { label: 'Volume', value: formatVolume(volume) },
            { label: 'Séries', value: `${sets}/${totalSets}` },
          ]}
        />
      </Card>

      {sets === 0 && (
        <Text className="-mt-3 px-4 text-base text-muted">
          Conclui pelo menos uma série para poderes guardar o treino.
        </Text>
      )}

      <View className="gap-2.5">
        <Heading>Fotos</Heading>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="-mx-4"
          contentContainerClassName="gap-3 px-4">
          {photos.map((photo) => (
            <PhotoTile key={photo.uri} photo={photo} onRemove={() => removePhoto(photo)} />
          ))}
          {photos.length < MAX_PHOTOS && (
            <AddPhotoTile
              onTakePhoto={() => addPhotos(takePhoto())}
              onPickPhotos={() => addPhotos(pickFromLibrary(MAX_PHOTOS - photos.length))}
            />
          )}
        </ScrollView>
        {onlyMe && photos.length > 0 && (
          <Text className="px-4 text-sm text-muted">
            As fotos só ficam guardadas se partilhares o treino.
          </Text>
        )}
      </View>

      <View className="gap-2.5">
        <Heading>Quem pode ver</Heading>
        <View className="flex-row gap-2.5" role="radiogroup">
          {AUDIENCES.filter(({ value }) => value !== 'gym' || !privateAccount).map((option) => (
            <AudienceOption
              key={option.value}
              {...option}
              selected={option.value === audience}
              onPress={() => setAudience(option.value)}
            />
          ))}
        </View>
      </View>
    </ScrollScreen>
  );
}

function buttonLabel(onlyMe: boolean, saving: boolean) {
  if (saving) return onlyMe ? 'A guardar…' : 'A publicar…';
  return onlyMe ? 'Guardar treino' : 'Publicar treino';
}

function PhotoTile({ photo, onRemove }: { photo: PickedImage; onRemove: () => void }) {
  return (
    <View>
      <Image source={photo.uri} className="size-28 rounded-[22px] bg-track" contentFit="cover" />
      <Pressable
        className="absolute right-0 top-0 size-11 items-end p-[7px] active:opacity-60"
        accessibilityRole="button"
        accessibilityLabel="Remover foto"
        onPress={onRemove}>
        <View className="size-[26px] items-center justify-center rounded-full bg-[#1e1e20]/[0.72]">
          <Icon name="close" size={13} strokeWidth={3} color="white" />
        </View>
      </Pressable>
    </View>
  );
}

type AddPhotoTileProps = { onTakePhoto: () => void; onPickPhotos: () => void };

function AddPhotoTile({ onTakePhoto, onPickPhotos }: AddPhotoTileProps) {
  const className = 'size-28 items-center justify-center gap-[5px] rounded-[22px] bg-card';
  const content = (
    <>
      <Icon name="camera" size={28} color="primary" />
      <Text className="text-base font-medium text-primary">Adicionar</Text>
    </>
  );

  if (Platform.OS === 'web') {
    return (
      <Pressable
        className={cn(className, 'active:opacity-60')}
        accessibilityRole="button"
        accessibilityLabel="Adicionar foto"
        onPress={onPickPhotos}>
        {content}
      </Pressable>
    );
  }

  return (
    <OptionsMenu
      label="Adicionar foto"
      align="start"
      width={256}
      className={className}
      options={[
        { title: 'Tirar foto', icon: 'camera', onPress: onTakePhoto },
        { title: 'Escolher da galeria', icon: 'image', onPress: onPickPhotos },
      ]}>
      {content}
    </OptionsMenu>
  );
}

type AudienceOptionProps = (typeof AUDIENCES)[number] & { selected: boolean; onPress: () => void };

function AudienceOption({ label, icon, selected, onPress }: AudienceOptionProps) {
  const { primary } = useColors();

  return (
    <Pressable
      className="h-[78px] flex-1 items-center justify-center gap-1.5 rounded-[22px] bg-card active:opacity-60"
      style={selected && { boxShadow: `inset 0 0 0 2.5px ${primary}` }}
      role="radio"
      aria-checked={selected}
      accessibilityLabel={label}
      onPress={onPress}>
      <Icon
        name={icon}
        size={icon === 'people' ? 26 : 24}
        color={selected ? 'primary' : 'foreground'}
      />
      <Text className={cn('text-base font-medium', selected && 'font-semibold text-primary')}>
        {label}
      </Text>
    </Pressable>
  );
}
