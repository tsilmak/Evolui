import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import Ionicons from '@/components/common/ionicons';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { errorMessage } from '@/lib/api';
import { showError } from '@/lib/confirm';
import { formatNumber, formatShortDate } from '@/lib/format';
import { openPost } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import type { Post } from '@/store/posts';

const SCRIM = ['rgba(0,0,0,0.6)', 'transparent', 'rgba(0,0,0,0.8)'] as const;
const SCRIM_LOCATIONS = [0, 0.35, 1] as const;
const SCRIM_STYLE = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as const;

type WorkoutGridProps = {
  posts: Post[];
  hasMore: boolean;
  onLoadMore: () => Promise<unknown>;
};

export function WorkoutGrid({ posts, hasMore, onLoadMore }: WorkoutGridProps) {
  const [loading, setLoading] = useState(false);

  const loadMore = () => {
    setLoading(true);
    onLoadMore()
      .catch((error) => showError('Não foi possível carregar mais treinos', errorMessage(error)))
      .finally(() => setLoading(false));
  };

  return (
    <View className="gap-4">
      <View className="-m-1.5 flex-row flex-wrap">
        {posts.map((post) => (
          <View key={post.id} className="w-1/2 p-1.5 md:w-1/3">
            <WorkoutTile post={post} />
          </View>
        ))}
      </View>

      {hasMore && (
        <Button variant="outline" disabled={loading} onPress={loadMore}>
          {loading ? <ActivityIndicator /> : <Text>Ver mais treinos</Text>}
        </Button>
      )}
    </View>
  );
}

function TileText({ post, onPhoto }: { post: Post; onPhoto: boolean }) {
  const color = onPhoto ? 'text-white' : 'text-primary-foreground';
  const volume = post.workout && formatNumber(post.workout.volume);

  return (
    <View className="flex-1 justify-between p-3.5">
      <Text className={cn('text-sm font-semibold uppercase tracking-widest opacity-70', color)}>
        {formatShortDate(post.createdAt)}
      </Text>

      <View className="gap-1">
        {volume && (
          <View className="flex-row items-baseline gap-1">
            <Text
              className={cn('text-4xl font-black tracking-tight', color)}
              numberOfLines={1}
              adjustsFontSizeToFit>
              {volume}
            </Text>
            <Text className={cn('text-sm font-semibold opacity-70', color)}>kg</Text>
          </View>
        )}
        <Text className={cn('text-sm font-medium opacity-90', color)} numberOfLines={2}>
          {post.title}
        </Text>
      </View>
    </View>
  );
}

function WorkoutTile({ post }: { post: Post }) {
  const cover = post.images[0]?.uri;

  return (
    <Pressable
      className={cn(
        'aspect-square overflow-hidden rounded-2xl active:opacity-80 web:hover:opacity-90',
        cover ? 'bg-muted' : 'bg-primary'
      )}
      accessibilityRole="button"
      accessibilityLabel={`Ver ${post.title}`}
      onPress={() => openPost(post.id)}>
      {cover && (
        <>
          <Image
            source={cover}
            className="absolute inset-0"
            contentFit="cover"
            accessible={false}
          />
          <LinearGradient colors={SCRIM} locations={SCRIM_LOCATIONS} style={SCRIM_STYLE} />
          {post.images.length > 1 && (
            <View className="absolute right-3 top-3">
              <Ionicons name="copy" size={16} color="#ffffff" />
            </View>
          )}
        </>
      )}
      <TileText post={post} onPhoto={!!cover} />
    </Pressable>
  );
}
