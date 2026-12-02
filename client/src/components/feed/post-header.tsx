import { Pressable, View } from 'react-native';

import Ionicons from '@/components/common/ionicons';
import { OptionsMenu } from '@/components/common/options-menu';
import { UserAvatar } from '@/components/profile/user-avatar';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { errorMessage } from '@/lib/api';
import { confirmAction, showError } from '@/lib/confirm';
import { formatTimeAgo } from '@/lib/format';
import { deleteIcon, unfollowIcon } from '@/lib/icons';
import { openProfile } from '@/lib/navigation';
import { useAuthStore } from '@/store/auth';
import { deletePost, setFollowing, useFollowing, type Post } from '@/store/posts';

export function PostHeader({ post }: { post: Post }) {
  const { id, author, createdAt } = post;
  const isOwn = useAuthStore((s) => s.user?.id === author.id);
  const following = useFollowing(author.id, post.following);

  const showAuthor = () => openProfile(author.id);

  const follow = (value: boolean) =>
    showErrorIfFails(setFollowing(author.id, value), 'Não foi possível atualizar');

  return (
    <View className="flex-row items-center gap-3 px-4 py-3.5">
      <Pressable accessible={false} onPress={showAuthor}>
        <UserAvatar name={author.displayName} url={author.avatarUrl} className="size-14" />
      </Pressable>

      <View className="flex-1 flex-row items-center gap-3">
        <Pressable
          className="shrink"
          accessibilityRole="link"
          accessibilityLabel={`Ver perfil de ${author.displayName}`}
          onPress={showAuthor}>
          <Text className="text-lg font-semibold" numberOfLines={1}>
            {author.displayName}
          </Text>
          <View className="flex-row items-center gap-1.5">
            <Text className="text-muted-foreground">{formatTimeAgo(createdAt)}</Text>
            {post.sharedWithGym && (
              <Ionicons
                name="globe-outline"
                size={14}
                className="text-muted-foreground"
                accessibilityLabel="Partilhado com o ginásio"
              />
            )}
          </View>
        </Pressable>

        {!isOwn && !following && (
          <Button
            size="sm"
            variant="secondary"
            className="rounded-full px-4"
            accessibilityLabel={`Seguir ${author.displayName}`}
            onPress={() => follow(true)}>
            <Text className="font-semibold">Seguir</Text>
          </Button>
        )}
      </View>

      {(isOwn || following) && (
        <OptionsMenu
          label="Mais opções"
          actions={[
            {
              id: 'delete',
              title: 'Eliminar publicação',
              image: deleteIcon,
              attributes: { destructive: true, hidden: !isOwn },
              onPress: () =>
                confirmAction(
                  'Eliminar publicação',
                  'O treino continua guardado no teu histórico.',
                  'Eliminar',
                  () => showErrorIfFails(deletePost(id), 'Não foi possível eliminar')
                ),
            },
            {
              id: 'unfollow',
              title: 'Deixar de seguir',
              image: unfollowIcon,
              attributes: { hidden: isOwn || !following },
              onPress: () => follow(false),
            },
          ]}>
          <Ionicons name="ellipsis-horizontal" size={24} className="text-foreground" />
        </OptionsMenu>
      )}
    </View>
  );
}

function showErrorIfFails(action: Promise<unknown>, title: string) {
  return action.catch((error) => showError(title, errorMessage(error)));
}
