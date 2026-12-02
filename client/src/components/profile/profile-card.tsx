import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { UserAvatar } from '@/components/profile/user-avatar';
import { Text } from '@/components/ui/text';
import { openConnections } from '@/lib/navigation';
import type { PostAuthor, UserStats } from '@/store/posts';

type ProfileCardProps = {
  person: PostAuthor;
  stats: UserStats | null;
  locked?: boolean;
  children?: ReactNode;
};

export function ProfileCard({ person, stats, locked, children }: ProfileCardProps) {
  return (
    <View className="items-center gap-4 rounded-xl border border-border bg-card p-6">
      <UserAvatar
        name={person.displayName}
        url={person.avatarUrl}
        className="size-24"
        textClassName="text-3xl"
      />

      <View className="items-center gap-0.5">
        <Text className="text-center text-2xl font-bold">{person.displayName}</Text>
        <Text className="text-muted-foreground">@{person.username}</Text>
      </View>

      {children}

      <View className="w-full flex-row border-t border-border pt-3">
        <ProfileStat value={stats?.workouts} label="Treinos" />
        <ProfileStat
          value={stats?.followers}
          label="Seguidores"
          onPress={locked ? undefined : () => openConnections(person.id, 'followers')}
        />
        <ProfileStat
          value={stats?.following}
          label="A seguir"
          onPress={locked ? undefined : () => openConnections(person.id, 'following')}
        />
      </View>
    </View>
  );
}

type ProfileStatProps = { value: number | undefined; label: string; onPress?: () => void };

function ProfileStat({ value, label, onPress }: ProfileStatProps) {
  return (
    <Pressable
      className="flex-1 items-center gap-0.5 rounded-lg py-1 active:opacity-60 web:hover:bg-accent"
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${value ?? 0} ${label}`}
      onPress={onPress}>
      <Text className="text-xl font-bold">{value ?? '–'}</Text>
      <Text className="text-sm text-muted-foreground">{label}</Text>
    </Pressable>
  );
}
