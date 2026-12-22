import { Fragment, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { FollowButton } from '@/components/profile/follow-button';
import { Avatar } from '@/components/ui/avatar';
import { Card, Separator } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { openProfile } from '@/lib/navigation';
import type { UserProfile } from '@/store/users';

type UserListProps = { users: UserProfile[]; renderActions?: (user: UserProfile) => ReactNode };

export function UserList({ users, renderActions = renderFollowButton }: UserListProps) {
  return (
    <Card>
      {users.map((user, index) => (
        <Fragment key={user.id}>
          {index > 0 && <Separator inset={72} />}
          <View className="h-[66px] flex-row items-center gap-2.5 pl-4 pr-3.5">
            <Pressable
              className="flex-1 flex-row items-center gap-3 self-stretch active:opacity-60"
              accessibilityRole="link"
              accessibilityLabel={`Ver perfil de ${user.displayName}`}
              onPress={() => openProfile(user.id)}>
              <Avatar name={user.displayName} url={user.avatarUrl} size={44} />
              <View className="flex-1">
                <Text className="font-semibold" numberOfLines={1}>
                  {user.displayName}
                </Text>
                <Text className="text-base text-muted" numberOfLines={1}>
                  @{user.username}
                </Text>
              </View>
            </Pressable>
            {renderActions(user)}
          </View>
        </Fragment>
      ))}
    </Card>
  );
}

const renderFollowButton = (user: UserProfile) => <FollowButton user={user} />;
