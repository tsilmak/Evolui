import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, Switch, View } from 'react-native';

import Ionicons from '@/components/common/ionicons';
import { TextField } from '@/components/common/text-field';
import { FormScreen } from '@/components/layout/form-screen';
import { UserAvatar } from '@/components/profile/user-avatar';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { errorMessage } from '@/lib/api';
import { chooseAction, showError } from '@/lib/confirm';
import { PAGE_WIDTH } from '@/lib/layout';
import { pickFromLibrary, takePhoto } from '@/lib/pick-image';
import type { PickedImage } from '@/lib/upload';
import { useAuthStore, type User } from '@/store/auth';
import { saveProfile, type AvatarChoice } from '@/store/posts';

const MAX_NAME = 60;
const SQUARE = { allowsEditing: true, aspect: [1, 1] as [number, number] };

export default function EditProfileScreen() {
  const user = useAuthStore((s) => s.user);

  return user ? <EditProfileForm user={user} /> : null;
}

function EditProfileForm({ user }: { user: User }) {
  const [name, setName] = useState(user.displayName);
  const [avatar, setAvatar] = useState<AvatarChoice>(user.avatarUrl);
  const [privateAccount, setPrivateAccount] = useState(user.privateAccount);
  const [saving, setSaving] = useState(false);

  const trimmed = name.trim();
  const changed =
    trimmed !== user.displayName ||
    avatar !== (user.avatarUrl ?? null) ||
    privateAccount !== user.privateAccount;
  const canSave = trimmed.length > 0 && changed && !saving;

  const pickAvatar = (pick: () => Promise<PickedImage[]>) =>
    pick()
      .then(([picked]) => picked && setAvatar(picked))
      .catch((error) => showError('Não foi possível escolher a foto', errorMessage(error)));

  const pickAvatarFromLibrary = () => pickAvatar(() => pickFromLibrary(1, SQUARE));
  const removePhotoOption = {
    text: 'Remover foto',
    onPress: () => setAvatar(null),
    destructive: true,
  };

  const changePhoto = () => {
    if (Platform.OS === 'web') {
      if (!avatar) return pickAvatarFromLibrary();
      return chooseAction('Foto de perfil', 'O que queres fazer?', [
        { text: 'Escolher foto', onPress: pickAvatarFromLibrary },
        removePhotoOption,
      ]);
    }

    chooseAction('Foto de perfil', 'De onde queres a foto?', [
      { text: 'Tirar foto', onPress: () => pickAvatar(() => takePhoto(SQUARE)) },
      { text: 'Escolher da galeria', onPress: pickAvatarFromLibrary },
      ...(avatar ? [removePhotoOption] : []),
    ]);
  };

  const save = async () => {
    setSaving(true);
    try {
      await saveProfile(trimmed, avatar, privateAccount);
      if (router.canGoBack()) router.back();
      else router.replace('/perfil');
    } catch (error) {
      showError('Não foi possível guardar', errorMessage(error));
      setSaving(false);
    }
  };

  return (
    <FormScreen
      maxWidth={PAGE_WIDTH.auth}
      className="gap-8 px-4"
      button={{ label: saving ? 'A guardar…' : 'Guardar', disabled: !canSave, onPress: save }}>
      <Pressable
        className="items-center gap-3 active:opacity-70"
        accessibilityRole="button"
        accessibilityLabel="Alterar foto de perfil"
        onPress={changePhoto}>
        <View>
          <UserAvatar
            name={trimmed || user.displayName}
            url={avatarUri(avatar)}
            className="size-28"
            textClassName="text-4xl"
          />
          <View className="absolute bottom-0 right-0 size-9 items-center justify-center rounded-full border-2 border-background bg-primary">
            <Ionicons name="camera" size={16} className="text-primary-foreground" />
          </View>
        </View>
        <Text className="font-semibold text-primary">Alterar foto</Text>
      </Pressable>

      <View className="gap-2">
        <TextField
          label="Nome"
          value={name}
          onChangeText={setName}
          maxLength={MAX_NAME}
          autoCapitalize="words"
          returnKeyType="done"
          error={trimmed ? null : 'O nome não pode ficar vazio'}
        />
        <Text className="text-sm text-muted-foreground">
          O teu username é @{user.username} e não pode ser alterado.
        </Text>
      </View>

      <Pressable
        className="flex-row items-center gap-3 rounded-xl border border-border bg-card p-4 active:opacity-70"
        role="switch"
        accessibilityLabel="Conta privada"
        aria-checked={privateAccount}
        onPress={() => setPrivateAccount((value) => !value)}>
        <Ionicons name="lock-closed-outline" size={22} className="text-foreground" />
        <View className="flex-1">
          <Text className="font-semibold">Conta privada</Text>
          <Text className="text-sm text-muted-foreground">
            Só quem aceitares como seguidor vê os teus treinos e as tuas listas.
          </Text>
        </View>
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants">
          <Switch value={privateAccount} />
        </View>
      </Pressable>

      <Button variant="outline" onPress={() => router.push('/mudar-password')}>
        <Ionicons name="key-outline" size={18} className="text-foreground" />
        <Text>Mudar password</Text>
      </Button>

      <Button variant="ghost" onPress={() => router.push('/apagar-conta')}>
        <Text className="text-destructive">Apagar conta</Text>
      </Button>
    </FormScreen>
  );
}

function avatarUri(avatar: AvatarChoice) {
  return avatar && typeof avatar !== 'string' ? avatar.uri : avatar;
}
