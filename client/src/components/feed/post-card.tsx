import { Image } from 'expo-image';
import { Pressable, View } from 'react-native';

import { PostActions } from '@/components/feed/post-actions';
import { PostHeader } from '@/components/feed/post-header';
import { Card, Skeleton } from '@/components/ui/card';
import { Heading, Text } from '@/components/ui/text';
import { formatSummary } from '@/lib/format';
import { openPost } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import type { Post } from '@/store/posts';

const VISIBLE_PHOTOS = 2;

export function PostCard({ post }: { post: Post }) {
  const { id, title, images, workout } = post;

  return (
    <Card>
      <PostHeader post={post} showMenu />

      <Pressable
        className="active:opacity-80"
        accessibilityRole="link"
        accessibilityLabel={`Ver publicação: ${title}`}
        onPress={() => openPost(id)}>
        {images.length > 0 && <Photos images={images} />}
        <View className={cn('gap-0.5 px-4', images.length > 0 && 'pt-3')}>
          <Heading className="text-xl">{title}</Heading>
          {workout && <Text className="text-base text-muted">{formatSummary(workout)}</Text>}
        </View>
      </Pressable>

      <PostActions post={post} />
    </Card>
  );
}

function Photos({ images }: Pick<Post, 'images'>) {
  const hiddenCount = images.length - VISIBLE_PHOTOS;

  return (
    <View
      className={cn(
        'max-h-[560px] w-full flex-row gap-0.5',
        images.length > 1 ? 'aspect-[1.48]' : 'aspect-[1.4]'
      )}>
      {images.slice(0, VISIBLE_PHOTOS).map(({ uri }) => (
        <Image
          key={uri}
          source={uri}
          className="h-full flex-1 bg-track"
          contentFit="cover"
          contentPosition={{ top: '40%', left: '50%' }}
          transition={150}
          accessible={false}
        />
      ))}
      {hiddenCount > 0 && (
        <View className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1">
          <Text className="text-base font-semibold text-white">+{hiddenCount}</Text>
        </View>
      )}
    </View>
  );
}

export function PostSkeleton() {
  return (
    <Card aria-label="A carregar a publicação" aria-busy>
      <View className="h-[60px] flex-row items-center gap-2.5 px-3.5">
        <Skeleton className="size-10 rounded-full" />
        <View className="gap-[7px]">
          <Skeleton className="h-[13px] w-[120px]" />
          <Skeleton className="h-[11px] w-[60px]" />
        </View>
      </View>
      <Skeleton className="aspect-[1.4] h-auto max-h-[560px] w-full rounded-none" />
      <View className="gap-[9px] px-4 pt-[15px]">
        <Skeleton className="h-[19px] w-[180px]" />
        <Skeleton className="w-[220px]" />
      </View>
      <View className="flex-row gap-5 px-4 pb-[18px] pt-4">
        <Skeleton className="h-[18px] w-[46px]" />
        <Skeleton className="h-[18px] w-[46px]" />
      </View>
    </Card>
  );
}
