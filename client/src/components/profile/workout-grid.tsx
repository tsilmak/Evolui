import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { LoadMoreButton } from '@/components/common/load-more-button';
import { Card, Skeleton } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { formatNumber, formatShortDate } from '@/lib/format';
import { openPost } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import type { Post } from '@/store/posts';

const SHADE = [
  'rgba(0,0,0,0.6)',
  'rgba(0,0,0,0.12)',
  'rgba(0,0,0,0.2)',
  'rgba(0,0,0,0.78)',
] as const;
const SHADE_STOPS = [0, 0.36, 0.55, 1] as const;

type WorkoutGridProps = { posts: Post[]; hasMore: boolean; onLoadMore: () => Promise<unknown> };

export function WorkoutGrid({ posts, hasMore, onLoadMore }: WorkoutGridProps) {
  return (
    <View className="gap-[18px]">
      <Grid>
        {posts.map((post) => (
          <WorkoutTile key={post.id} post={post} />
        ))}
      </Grid>
      {hasMore && <LoadMoreButton onLoadMore={onLoadMore} />}
    </View>
  );
}

export function WorkoutGridSkeleton() {
  return (
    <Grid>
      {['w-[108px]', 'w-24', 'w-[120px]', 'w-[84px]'].map((width) => (
        <Card key={width} className="flex-1 px-4 pb-[18px] pt-[17px]">
          <Skeleton className="h-3 w-[46px]" />
          <Skeleton className="mb-2.5 mt-auto h-6 w-[92px]" />
          <Skeleton className={cn('h-3', width)} />
        </Card>
      ))}
    </Grid>
  );
}

function Grid({ children }: { children: ReactNode[] }) {
  return (
    <View className="-m-[7px] flex-row flex-wrap">
      {children.map((child, index) => (
        <View key={index} className="h-[150px] w-1/2 p-[7px] md:w-1/3 lg:w-1/4 xl:w-1/5">
          {child}
        </View>
      ))}
    </View>
  );
}

function WorkoutTile({ post: { id, title, createdAt, images, workout } }: { post: Post }) {
  const [cover] = images;
  const date = formatShortDate(createdAt);
  const [value, unit] = totalOf(workout);

  const valueColor = cover ? 'text-white' : 'text-foreground';
  const labelColor = cover ? 'text-white/90' : 'text-muted';

  return (
    <Card className="flex-1">
      {cover && (
        <>
          <Image
            source={cover.uri}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            contentPosition={{ top: '30%', left: '50%' }}
            accessible={false}
          />
          <LinearGradient colors={SHADE} locations={SHADE_STOPS} style={StyleSheet.absoluteFill} />
        </>
      )}
      <Pressable
        className="flex-1 px-4 py-[15px] active:opacity-60"
        accessibilityRole="link"
        accessibilityLabel={`${title}, ${date}, ${value} ${unit}`}
        onPress={() => openPost(id)}>
        <Text className={cn('text-base font-semibold', cover ? 'text-white' : 'text-muted')}>
          {date}
        </Text>
        <View className="mt-auto flex-row items-baseline gap-1">
          <Text className={cn('text-3xl font-bold leading-8', valueColor)}>{value}</Text>
          <Text className={cn('text-base font-semibold', labelColor)}>{unit}</Text>
        </View>
        <Text className={cn('text-base font-medium', labelColor)} numberOfLines={1}>
          {title}
        </Text>
      </Pressable>
    </Card>
  );
}

function totalOf(workout: Post['workout']) {
  if (!workout) return ['', ''];
  if (workout.volume > 0) return [formatNumber(workout.volume), 'kg'];
  return [String(workout.sets), workout.sets === 1 ? 'série' : 'séries'];
}
