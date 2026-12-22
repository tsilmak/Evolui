import * as Haptics from 'expo-haptics';
import type { ComponentProps } from 'react';
import { View } from 'react-native';

import Ionicons from '@/components/common/ionicons';
import { CommentPrompt } from '@/components/feed/comment-prompt';
import { ImageCarousel } from '@/components/feed/image-carousel';
import { PostHeader } from '@/components/feed/post-header';
import { WorkoutExercises, WorkoutExercisesSlide } from '@/components/feed/workout-exercises';
import { WorkoutStats } from '@/components/feed/workout-stats';
import { Button } from '@/components/old/button';
import { Card } from '@/components/old/card';
import { Text } from '@/components/ui/text';
import { openComments } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import { toggleLike, type Post } from '@/store/posts';

export function PostCard({ post }: { post: Post }) {
  const { id, liked, title, caption, workout } = post;
  const hasImages = post.images.length > 0;

  const handleLike = () => {
    if (!liked) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleLike(id).catch(console.warn);
  };

  return (
    <Card className="md:border-border gap-0 p-0 md:overflow-hidden md:rounded-2xl md:border">
      <PostHeader post={post} />

      <View className="gap-1 px-4 pb-3">
        <Text className="text-xl font-bold">{title}</Text>
        {caption && <Text className="text-muted-foreground">{caption}</Text>}
      </View>

      {workout && <WorkoutStats workout={workout} className="px-4 pb-3" />}

      <ImageCarousel
        images={post.images}
        trailingSlide={workout && hasImages && <WorkoutExercisesSlide workout={workout} />}
      />

      {workout && !hasImages && <WorkoutExercises workout={workout} className="px-4 py-3" />}

      <View className="border-border gap-2 border-t px-4 pb-3 pt-2">
        <View className="-ml-2 flex-row gap-1.5">
          <ActionButton
            name={liked ? 'heart' : 'heart-outline'}
            label={liked ? 'Retirar gosto' : 'Gosto'}
            colorClassName={liked ? 'text-like' : 'text-muted-foreground'}
            count={post.likeCount}
            onPress={handleLike}
          />
          <ActionButton
            name="chatbubble-outline"
            label="Comentários"
            colorClassName="text-muted-foreground"
            count={post.commentCount}
            onPress={() => openComments(id)}
          />
        </View>
        <CommentPrompt postId={id} count={post.commentCount} />
      </View>
    </Card>
  );
}

type ActionButtonProps = {
  name: ComponentProps<typeof Ionicons>['name'];
  label: string;
  colorClassName: string;
  count: number;
  onPress: () => void;
};

function ActionButton({ name, label, colorClassName, count, onPress }: ActionButtonProps) {
  return (
    <View className="flex-row items-center">
      <Button
        variant="ghost"
        size="icon"
        className="rounded-full"
        accessibilityLabel={label}
        onPress={onPress}>
        <Ionicons name={name} size={24} className={colorClassName} />
      </Button>
      <Text className={cn('text-sm font-medium', colorClassName)}>{count}</Text>
    </View>
  );
}
