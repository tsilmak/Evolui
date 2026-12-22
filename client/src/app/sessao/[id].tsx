import { useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Ionicons from '@/components/common/ionicons';
import { ScreenStatus } from '@/components/common/screen-status';
import { Stat } from '@/components/common/stat';
import { ExerciseImage } from '@/components/exercise/exercise-image';
import { CommentPrompt } from '@/components/feed/comment-prompt';
import { ImageCarousel } from '@/components/feed/image-carousel';
import { Text } from '@/components/ui/text';
import { useRequest } from '@/hooks/use-request';
import { useStableHeaderHeight } from '@/hooks/use-stable-header-height';
import { formatDecimal, formatDuration, formatNumber, formatVolume, plural } from '@/lib/format';
import { centered, PAGE_WIDTH } from '@/lib/layout';
import { openExercise } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import { durationOf, fetchWorkoutSession, volumeOf, type SessionExercise } from '@/store/history';
import { usePostByWorkout } from '@/store/posts';

const BIG_STAT = {
  className: 'flex-1 items-center gap-1 py-4',
  valueClassName: 'text-2xl font-bold',
};

export default function WorkoutSessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const headerHeight = useStableHeaderHeight();
  const { bottom } = useSafeAreaInsets();
  const { data: session, error, reload } = useRequest(id, fetchWorkoutSession);
  const post = usePostByWorkout(id);

  if (!session) return <ScreenStatus error={error} onRetry={reload} />;

  const { exercises } = session;
  const sets = exercises.flatMap((exercise) => exercise.sets);
  const durationSeconds = durationOf(session);
  const volume = volumeOf(sets);
  const title = post?.title ?? session.name;
  const byline = [post?.author.displayName, formatLongDate(session.finishedAt)]
    .filter(Boolean)
    .join(' · ');

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="gap-6 px-4"
      contentContainerStyle={[
        centered(PAGE_WIDTH.form),
        { paddingTop: headerHeight + 16, paddingBottom: bottom + 32 },
      ]}
      scrollIndicatorInsets={{ top: headerHeight }}>
      {post && post.images.length > 0 && (
        <View className="overflow-hidden rounded-2xl bg-muted">
          <ImageCarousel images={post.images} className="aspect-[4/3]" />
        </View>
      )}

      <View className="gap-2">
        <Text className="text-sm text-muted-foreground">{byline}</Text>
        <Text className="text-3xl font-bold">{title}</Text>
        {title !== session.name && (
          <View className="flex-row items-center gap-1.5 self-start rounded-full bg-muted px-3 py-1">
            <Ionicons name="barbell-outline" size={14} className="text-muted-foreground" />
            <Text className="text-sm font-medium text-muted-foreground">{session.name}</Text>
          </View>
        )}
      </View>

      <View className="flex-row rounded-2xl border border-border bg-card">
        <Stat label="Tempo" value={formatDuration(durationSeconds)} {...BIG_STAT} />
        <StatDivider />
        {volume > 0 && (
          <>
            <Stat label="Volume" value={formatVolume(volume)} {...BIG_STAT} />
            <StatDivider />
          </>
        )}
        <Stat label="Séries" value={formatNumber(sets.length)} {...BIG_STAT} />
      </View>

      <View className="gap-3">
        <Text className="text-xl font-semibold">
          {plural(exercises.length, 'exercício', 'exercícios')}
        </Text>
        {exercises.map((exercise) => (
          <ExerciseCard key={exercise.id} exercise={exercise} />
        ))}
      </View>

      {post && (
        <View className="gap-3">
          <Text className="text-xl font-semibold">Comentários</Text>
          <CommentPrompt postId={post.id} count={post.commentCount} />
        </View>
      )}
    </ScrollView>
  );
}

function formatLongDate(iso: string) {
  const text = new Date(iso).toLocaleDateString('pt-PT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function StatDivider() {
  return <View className="my-4 w-px bg-border" />;
}

function SetsHeader() {
  const label = 'text-sm font-semibold uppercase tracking-wider text-muted-foreground';
  return (
    <View className="flex-row bg-muted px-4 py-2">
      <Text className={cn('w-16', label)}>Série</Text>
      <Text className={cn('flex-1', label)}>Kg</Text>
      <Text className={cn('flex-1', label)}>Reps</Text>
    </View>
  );
}

function ExerciseCard({ exercise }: { exercise: SessionExercise }) {
  const { sets } = exercise;
  const volume = volumeOf(sets);

  return (
    <View className="overflow-hidden rounded-2xl border border-border bg-card">
      <Pressable
        className="flex-row items-center gap-3 p-4 active:opacity-60 web:hover:bg-muted"
        accessibilityRole="button"
        accessibilityLabel={`Ver ${exercise.name}`}
        onPress={() => openExercise(exercise.catalogId)}>
        <ExerciseImage uri={exercise.imgURL} />
        <View className="flex-1">
          <Text className="text-lg font-semibold" numberOfLines={1}>
            {exercise.name}
          </Text>
          <Text className="text-sm text-muted-foreground">
            {plural(sets.length, 'série', 'séries')}
            {volume > 0 && ` · ${formatVolume(volume)}`}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} className="text-muted-foreground" />
      </Pressable>

      <SetsHeader />
      {sets.map((set, index) => (
        <View
          key={set.id}
          className={cn('flex-row items-center px-4 py-3', index > 0 && 'border-t border-border')}>
          <Text className="w-16 font-semibold text-muted-foreground">{index + 1}</Text>
          <Text className="flex-1 text-base font-medium">
            {set.kg ? formatDecimal(set.kg) : '—'}
          </Text>
          <Text className="flex-1 text-base font-medium">{set.reps}</Text>
        </View>
      ))}
    </View>
  );
}
