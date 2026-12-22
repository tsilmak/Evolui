import { Pressable, View } from 'react-native';

import { PostMenu } from '@/components/feed/post-menu';
import { FollowButton } from '@/components/profile/follow-button';
import { Avatar } from '@/components/ui/avatar';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { formatTimeAgo } from '@/lib/format';
import { openProfile } from '@/lib/navigation';
import { authorOf, type Post } from '@/store/posts';
import { useFollow } from '@/store/users';

type PostHeaderProps = { post: Post; showMenu?: boolean };

export function PostHeader({ post, showMenu = false }: PostHeaderProps) {
  const author = authorOf(post);
  const { following } = useFollow(author);

  return (
    <View className="h-16 flex-row items-center pl-3.5 pr-1.5">
      <Pressable
        className="flex-1 flex-row items-center gap-2.5 active:opacity-60"
        accessibilityRole="link"
        accessibilityLabel={`Ver perfil de ${author.displayName}`}
        onPress={() => openProfile(author.id)}>
        <Avatar name={author.displayName} url={author.avatarUrl} size={40} />
        <View className="flex-1">
          <Text className="text-md font-semibold" numberOfLines={1}>
            {author.displayName}
          </Text>
          <View className="flex-row items-center gap-1">
            <Text className="text-sm text-muted">{formatTimeAgo(post.createdAt)}</Text>
            {post.sharedWithGym && <Icon name="globe" size={13} strokeWidth={2} color="muted" />}
          </View>
        </View>
      </Pressable>

      {!following && (
        <View className="mx-2">
          <FollowButton user={author} variant="tinted" />
        </View>
      )}
      {showMenu && <PostMenu post={post} />}
    </View>
  );
}
