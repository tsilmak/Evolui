import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { Fragment } from 'react';
import { Pressable, View } from 'react-native';

import { EmptyState } from '@/components/common/empty-state';
import { SkeletonRows } from '@/components/common/skeleton-rows';
import { Stats } from '@/components/common/stats';
import { ExerciseImage } from '@/components/exercise/exercise-image';
import { BackButton } from '@/components/layout/header';
import { ScrollScreen } from '@/components/layout/scroll-screen';
import { Card, Separator, Skeleton } from '@/components/ui/card';
import { Chevron, Icon } from '@/components/ui/icon';
import { Heading, Text } from '@/components/ui/text';
import { useRequest } from '@/hooks/use-request';
import {
  formatDecimal,
  formatDuration,
  formatLongDate,
  formatSets,
  formatVolume,
} from '@/lib/format';
import { openComments, openExercise } from '@/lib/navigation';
import {
  durationOf,
  fetchWorkoutSession,
  volumeOf,
  type SessionExercise,
  type WorkoutSession,
} from '@/store/history';
import { useLoadedPost, type Post } from '@/store/posts';

export default function WorkoutSessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: session, error, reload } = useRequest(id, fetchWorkoutSession);
  const post = useLoadedPost(session?.postId);
  const photo = post?.images[0];

  return (
    <ScrollScreen
      title={session?.name ?? ''}
      titleOnScroll
      left={<BackButton />}
      cover={photo && <Cover photo={photo} />}
      className="gap-5 pt-[18px]">
      {session && <SessionDetails session={session} post={post} />}
      {!session && !error && <SessionSkeleton />}
      {!session && error && (
        <EmptyState
          className="pt-56"
          title="Não foi possível carregar o treino"
          action={{ label: 'Tentar novamente', onPress: reload }}
        />
      )}
    </ScrollScreen>
  );
}

function Cover({ photo }: { photo: Post['images'][number] }) {
  return (
    <Image
      source={photo.uri}
      className="aspect-[1.06] max-h-[480px] w-full bg-track"
      contentFit="cover"
      contentPosition={{ top: '30%', left: '50%' }}
      transition={150}
      accessibilityLabel={photo.alt}
    />
  );
}

type SessionDetailsProps = { session: WorkoutSession; post: Post | undefined };

function SessionDetails({ session, post }: SessionDetailsProps) {
  const { name, finishedAt, exercises } = session;
  const sets = exercises.flatMap((exercise) => exercise.sets);
  const volume = volumeOf(sets);

  return (
    <>
      <View className="gap-0.5">
        <Heading className="text-4xl" aria-level={1}>
          {name}
        </Heading>
        <View className="flex-row items-center gap-1.5">
          <Text className="text-muted">{formatLongDate(finishedAt)}</Text>
          {session.postId === null && (
            <View accessible accessibilityRole="image" accessibilityLabel="Só eu">
              <Icon name="lock" size={16} color="muted" />
            </View>
          )}
        </View>
      </View>

      <Card className="pb-[15px] pt-3.5">
        <Stats
          items={[
            { label: 'Tempo', value: formatDuration(durationOf(session)) },
            ...(volume > 0 ? [{ label: 'Volume', value: formatVolume(volume) }] : []),
            { label: 'Séries', value: sets.length },
          ]}
        />
      </Card>

      <View className="gap-2.5">
        <Heading>Exercícios</Heading>
        <Card>
          {exercises.map((exercise, index) => (
            <Fragment key={exercise.id}>
              {index > 0 && <Separator inset={76} />}
              <ExerciseRow exercise={exercise} />
            </Fragment>
          ))}
        </Card>
      </View>

      {post && (
        <Card>
          <Pressable
            className="h-14 flex-row items-center gap-3 pl-4 pr-3.5 active:bg-fill"
            accessibilityRole="link"
            accessibilityLabel={`Comentários: ${post.commentCount}`}
            onPress={() => openComments(post.id)}>
            <Icon name="comment" />
            <Text className="flex-1">Comentários</Text>
            <Text className="text-muted">{post.commentCount}</Text>
            <Chevron />
          </Pressable>
        </Card>
      )}
    </>
  );
}

function ExerciseRow({
  exercise: { catalogId, name, imgURL, sets },
}: {
  exercise: SessionExercise;
}) {
  const heaviest = Math.max(...sets.map((set) => set.kg));

  return (
    <Pressable
      className="h-[68px] flex-row items-center gap-3 pl-4 pr-3.5 active:bg-fill"
      accessibilityRole="link"
      onPress={() => openExercise(catalogId)}>
      <ExerciseImage uri={imgURL} />
      <View className="flex-1">
        <Text className="font-semibold" numberOfLines={1}>
          {name}
        </Text>
        <Text className="text-base text-muted" numberOfLines={1}>
          {formatSets(sets)}
        </Text>
      </View>
      {heaviest > 0 && <Text className="text-muted">{formatDecimal(heaviest)} kg</Text>}
      <Chevron />
    </Pressable>
  );
}

function SessionSkeleton() {
  return (
    <>
      <View className="gap-3">
        <Skeleton className="h-8 w-52" />
        <Skeleton className="w-40" />
      </View>
      <Card className="h-[70px]" />
      <SkeletonRows label="A carregar o treino" count={6} />
    </>
  );
}
