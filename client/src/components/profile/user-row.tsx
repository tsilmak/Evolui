import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { FollowButton } from '@/components/profile/follow-button';
import { UserAvatar } from '@/components/profile/user-avatar';
import { Text } from '@/components/ui/text';
import { openProfile } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import type { UserProfile } from '@/store/users';

type UserRowProps = { user: UserProfile; className?: string; children?: ReactNode };

export function UserRow({ user, className, children }: UserRowProps) {
  return (
    <View className={cn('flex-row items-center gap-3 px-4 py-2.5', className)}>
      <Pressable
        className="flex-1 flex-row items-center gap-3 active:opacity-70"
        accessibilityRole="button"
        accessibilityLabel={`Ver perfil de ${user.displayName}`}
        onPress={() => openProfile(user.id)}>
        <UserAvatar name={user.displayName} url={user.avatarUrl} className="size-12" />
        <View className="flex-1">
          <Text className="font-semibold" numberOfLines={1}>
            {user.displayName}
          </Text>
          <Text className="text-sm text-muted-foreground" numberOfLines={1}>
            @{user.username}
          </Text>
        </View>
      </Pressable>
      {children ?? <FollowButton user={user} size="sm" className="px-4" />}
    </View>
  );
}
