import { Pressable, View } from 'react-native';

import { deleteAction } from '@/components/common/swipe-to-delete';
import { Avatar } from '@/components/ui/avatar';
import { Text } from '@/components/ui/text';
import { formatTimeAgo } from '@/lib/format';
import { openProfile } from '@/lib/navigation';
import type { PostComment } from '@/store/posts';

type CommentProps = { comment: PostComment; onDelete?: () => void };

export function Comment({ comment, onDelete }: CommentProps) {
  const { author } = comment;
  const openAuthor = () => openProfile(author.id);

  return (
    <View className="flex-row gap-3">
      <Pressable accessible={false} tabIndex={-1} onPress={openAuthor}>
        <Avatar name={author.displayName} url={author.avatarUrl} size={38} />
      </Pressable>
      <View className="flex-1 gap-px">
        <View className="flex-row items-baseline gap-[7px]">
          <Text
            className="shrink text-base font-semibold"
            numberOfLines={1}
            accessibilityRole="link"
            onPress={openAuthor}>
            {author.displayName}
          </Text>
          <Text className="text-sm text-muted">{formatTimeAgo(comment.createdAt)}</Text>
        </View>
        <Text className="text-md" {...(onDelete && deleteAction('Eliminar comentário', onDelete))}>
          {comment.text}
        </Text>
      </View>
    </View>
  );
}
