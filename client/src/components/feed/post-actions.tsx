import * as Haptics from 'expo-haptics';
import { Pressable, View } from 'react-native';

import { Icon, type IconProps } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { openComments, openWorkoutSession } from '@/lib/navigation';
import { toggleLike, type Post } from '@/store/posts';

export function PostActions({ post }: { post: Post }) {
  const { id, liked, workout } = post;

  const like = () => {
    if (!liked) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleLike(id).catch(console.warn);
  };

  return (
    <View className="flex-row items-center gap-4 px-4 pb-1.5 pt-0.5">
      <ActionButton
        icon={liked ? 'liked' : 'like'}
        color={liked ? 'like' : 'foreground'}
        label={liked ? 'Retirar gosto' : 'Gosto'}
        count={post.likeCount}
        onPress={like}
      />
      <ActionButton
        icon="comment"
        label="Comentários"
        count={post.commentCount}
        onPress={() => openComments(id)}
      />
      {workout && (
        <Pressable
          className="ml-auto h-11 justify-center active:opacity-60"
          accessibilityRole="link"
          accessibilityLabel={`Ver treino ${workout.name}`}
          onPress={() => openWorkoutSession(workout.id)}>
          <Text className="text-base font-semibold text-primary">Ver treino</Text>
        </Pressable>
      )}
    </View>
  );
}

type ActionButtonProps = {
  icon: IconProps['name'];
  color?: IconProps['color'];
  label: string;
  count: number;
  onPress: () => void;
};

function ActionButton({ icon, color, label, count, onPress }: ActionButtonProps) {
  return (
    <Pressable
      className="h-11 min-w-11 flex-row items-center justify-center gap-1.5 active:opacity-60"
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${count}`}
      onPress={onPress}>
      <Icon name={icon} size={24} color={color} />
      <Text className="text-base font-medium">{count}</Text>
    </Pressable>
  );
}
