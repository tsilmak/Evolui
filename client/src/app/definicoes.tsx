import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { OptionsMenu } from '@/components/common/options-menu';
import { BackButton } from '@/components/layout/header';
import { ScrollScreen } from '@/components/layout/scroll-screen';
import { Avatar } from '@/components/ui/avatar';
import { Card, Separator } from '@/components/ui/card';
import { Chevron, Icon, type IconName } from '@/components/ui/icon';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';
import { errorMessage } from '@/lib/api';
import { confirmAction, showError } from '@/lib/confirm';
import { cn } from '@/lib/utils';
import { selectTotals, useActiveWorkoutStore } from '@/store/activeWorkout/store';
import { signOut, useAuthStore, type User } from '@/store/auth';
import { saveProfile } from '@/store/posts';
import { saveColorScheme, useThemeStore } from '@/store/theme';

const THEMES = { system: 'Sistema', light: 'Claro', dark: 'Escuro' } as const;
const THEME_NAMES = Object.keys(THEMES) as (keyof typeof THEMES)[];

const ROW = 'h-[54px] flex-row items-center gap-3.5 px-4';

export default function SettingsScreen() {
  const user = useAuthStore((s) => s.user);
  const theme = useThemeStore((s) => s.preference);

  return (
    <ScrollScreen
      title="Definições"
      largeTitle="below"
      left={<BackButton />}
      className="gap-[22px] pt-[22px]">
      {user && (
        <Card>
          <Pressable
            className="flex-row items-center gap-3.5 px-4 py-3.5 active:bg-fill"
            accessibilityRole="link"
            accessibilityLabel="Editar perfil"
            onPress={() => router.push('/editar-perfil')}>
            <Avatar name={user.displayName} url={user.avatarUrl} size={60} />
            <View className="flex-1">
              <Text className="text-xl font-semibold" numberOfLines={1}>
                {user.displayName}
              </Text>
              <Text className="text-base text-muted">Editar perfil</Text>
            </View>
            <Chevron />
          </Pressable>
        </Card>
      )}

      <View className="gap-2">
        <Card>
          <Pressable
            className={cn(ROW, 'active:bg-fill')}
            accessibilityRole="link"
            onPress={() => router.push('/mudar-password')}>
            <IconTile icon="key" className="bg-[#6f6f75]" />
            <Text className="flex-1">Mudar password</Text>
            <Chevron />
          </Pressable>
          {user && (
            <>
              <Separator inset={60} />
              <PrivateAccountRow user={user} />
            </>
          )}
        </Card>
        <Text className="px-4 text-sm leading-[18px] text-muted">
          Com a conta privada, só quem aceitares vê os teus treinos.
        </Text>
      </View>

      <Card>
        <OptionsMenu
          label={`Tema: ${THEMES[theme]}`}
          width={200}
          className={ROW}
          options={THEME_NAMES.map((name) => ({
            title: THEMES[name],
            selected: name === theme,
            onPress: () => saveColorScheme(name),
          }))}>
          <IconTile icon="theme" className="bg-tile" />
          <Text className="flex-1">Tema</Text>
          <Text className="text-muted">{THEMES[theme]}</Text>
          <Chevron />
        </OptionsMenu>
      </Card>

      <Card>
        <Pressable
          className="h-[54px] items-center justify-center active:bg-fill"
          accessibilityRole="button"
          onPress={confirmSignOut}>
          <Text className="text-primary">Terminar sessão</Text>
        </Pressable>
        <Separator inset={16} />
        <Pressable
          className="h-[54px] items-center justify-center active:bg-fill"
          accessibilityRole="link"
          onPress={() => router.push('/apagar-conta')}>
          <Text className="text-destructive">Apagar conta</Text>
        </Pressable>
      </Card>
    </ScrollScreen>
  );
}

function IconTile({ icon, className }: { icon: IconName; className: string }) {
  return (
    <View className={cn('size-[30px] items-center justify-center rounded-lg', className)}>
      <Icon name={icon} size={19} color="white" />
    </View>
  );
}

function PrivateAccountRow({ user }: { user: User }) {
  const [privateAccount, setPrivateAccount] = useState(user.privateAccount);

  const change = (value: boolean) => {
    setPrivateAccount(value);
    saveProfile(user.displayName, user.avatarUrl, value).catch((e) => {
      setPrivateAccount(!value);
      showError('Não foi possível atualizar', errorMessage(e));
    });
  };

  return (
    <Pressable
      className={cn(ROW, 'active:bg-fill')}
      role="switch"
      aria-checked={privateAccount}
      onPress={() => change(!privateAccount)}>
      <IconTile icon="lock" className="bg-[#2563eb]" />
      <Text className="flex-1">Conta privada</Text>
      <Switch value={privateAccount} onChange={change} />
    </Pressable>
  );
}

function confirmSignOut() {
  const hasDoneSets = selectTotals(useActiveWorkoutStore.getState()).sets > 0;

  confirmAction(
    'Terminar sessão',
    hasDoneSets
      ? 'Tens um treino a decorrer. As séries feitas não ficam guardadas.'
      : 'Queres terminar a sessão?',
    'Terminar',
    signOut
  );
}
