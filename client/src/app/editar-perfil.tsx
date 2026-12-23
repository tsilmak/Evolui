import { useState } from 'react';
import { View } from 'react-native';

import { FormField } from '@/components/common/form-field';
import { PhotoMenu } from '@/components/common/photo-menu';
import { CloseButton } from '@/components/layout/header';
import { ScrollScreen } from '@/components/layout/scroll-screen';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { errorMessage } from '@/lib/api';
import { showError } from '@/lib/confirm';
import { goBackOr } from '@/lib/navigation';
import { pickFromLibrary, takePhoto } from '@/lib/pick-image';
import type { PickedImage } from '@/lib/upload';
import { useAuthStore, type User } from '@/store/auth';
import { saveProfile, type AvatarChoice } from '@/store/posts';

const MAX_NAME = 60;
const AVATAR = { allowsEditing: true, aspect: [1, 1] as [number, number], maxSize: 512 };

export default function EditProfileScreen() {
  const user = useAuthStore((s) => s.user);

  return user ? <EditProfileForm user={user} /> : null;
}

function EditProfileForm({ user }: { user: User }) {
  const [name, setName] = useState(user.displayName);
  const [avatar, setAvatar] = useState<AvatarChoice>(user.avatarUrl);
  const [saving, setSaving] = useState(false);

  const trimmed = name.trim();
  const changed = trimmed !== user.displayName || avatar !== user.avatarUrl;

  const changeAvatar = (pick: Promise<PickedImage[]>) =>
    pick
      .then(([picked]) => picked && setAvatar(picked))
      .catch((e) => showError('Não foi possível escolher a foto', errorMessage(e)));

  const save = async () => {
    setSaving(true);
    try {
      await saveProfile(trimmed, avatar, user.privateAccount);
      goBackOr('/definicoes');
    } catch (e) {
      showError('Não foi possível guardar', errorMessage(e));
      setSaving(false);
    }
  };

  return (
    <ScrollScreen
      title="Editar perfil"
      left={<CloseButton />}
      right={
        <Button
          size="header"
          label="Guardar"
          disabled={!trimmed || !changed}
          loading={saving}
          onPress={save}
        />
      }
      className="gap-[22px] pt-6">
      <PhotoMenu
        label="Alterar foto de perfil"
        align="center"
        className="items-center gap-3 self-center px-4 py-1"
        onTakePhoto={() => changeAvatar(takePhoto(AVATAR))}
        onPickPhoto={() => changeAvatar(pickFromLibrary(1, AVATAR))}
        onRemovePhoto={avatar ? () => setAvatar(null) : undefined}>
        <Avatar name={trimmed || user.displayName} url={uriOf(avatar)} size={112} />
        <Text className="text-primary">Alterar foto</Text>
      </PhotoMenu>

      <View className="gap-2">
        <Card>
          <FormField
            label="Nome"
            value={name}
            onChangeText={setName}
            maxLength={MAX_NAME}
            autoCapitalize="words"
            returnKeyType="done"
            error={trimmed ? null : 'O nome não pode ficar vazio'}
          />
        </Card>
        <Text className="px-4 text-sm leading-[18px] text-muted">
          O teu username é @{user.username} e não pode ser alterado.
        </Text>
      </View>
    </ScrollScreen>
  );
}

const uriOf = (avatar: AvatarChoice) =>
  avatar && typeof avatar !== 'string' ? avatar.uri : avatar;
