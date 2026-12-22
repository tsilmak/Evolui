import { ActivityIndicator, FlatList, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Ionicons from '@/components/common/ionicons';
import { ScreenStatus } from '@/components/common/screen-status';
import { SwipeToDelete } from '@/components/common/swipe-to-delete';
import { Text } from '@/components/ui/text';
import { RemoveSetButton } from '@/components/workout/sets/remove-set-button';
import { usePagedList } from '@/hooks/use-paged-list';
import { useStableHeaderHeight } from '@/hooks/use-stable-header-height';
import { errorMessage } from '@/lib/api';
import { confirmAction, showError } from '@/lib/confirm';
import { formatDuration, formatShortDate, formatVolume, plural } from '@/lib/format';
import { centered, PAGE_WIDTH } from '@/lib/layout';
import { openWorkoutSession } from '@/lib/navigation';
import {
  deleteWorkoutSession,
  durationOf,
  fetchWorkoutHistory,
  volumeOf,
  type WorkoutSession,
} from '@/store/history';

export default function HistoryScreen() {
  const headerHeight = useStableHeaderHeight();
  const { bottom } = useSafeAreaInsets();
  const {
    items: sessions,
    setItems: setSessions,
    error,
    reload,
    refreshControl,
    loadingMore,
    loadMore,
  } = usePagedList(fetchWorkoutHistory);

  const confirmDeleteSession = (session: WorkoutSession) =>
    confirmAction(
      'Eliminar treino',
      'O treino é apagado do histórico. Se o publicaste, a publicação continua no feed.',
      'Eliminar',
      () =>
        deleteWorkoutSession(session.id)
          .then(() => setSessions((current) => current?.filter((s) => s.id !== session.id) ?? null))
          .catch((e) => showError('Não foi possível eliminar', errorMessage(e)))
    );

  if (!sessions) return <ScreenStatus error={error} onRetry={reload} />;

  return (
    <FlatList
      className="flex-1 bg-background"
      data={sessions}
      keyExtractor={(session) => session.id}
      renderItem={({ item }) => (
        <HistoryRow session={item} onDelete={() => confirmDeleteSession(item)} />
      )}
      contentContainerClassName="md:pt-4"
      contentContainerStyle={[
        centered(PAGE_WIDTH.form),
        { flexGrow: 1, paddingTop: headerHeight, paddingBottom: bottom + 24 },
      ]}
      scrollIndicatorInsets={{ top: headerHeight }}
      refreshControl={refreshControl}
      onEndReached={loadMore}
      onEndReachedThreshold={0.5}
      initialNumToRender={12}
      maxToRenderPerBatch={10}
      windowSize={7}
      ListFooterComponent={loadingMore ? <ActivityIndicator className="py-6" /> : undefined}
      ListEmptyComponent={
        <View className="flex-1 items-center justify-center gap-3 px-6">
          <Ionicons name="time-outline" size={36} className="text-muted-foreground" />
          <Text className="text-center text-muted-foreground">
            Ainda não concluíste nenhum treino. Quando concluíres, aparece aqui.
          </Text>
        </View>
      }
    />
  );
}

function DateBadge({ iso }: { iso: string }) {
  const [day, month, year] = formatShortDate(iso).split(' ');

  return (
    <View className="min-h-14 w-14 items-center justify-center rounded-xl bg-muted py-1">
      <Text className="text-xl font-bold leading-6">{day}</Text>
      <Text className="text-sm font-semibold uppercase text-muted-foreground">{month}</Text>
      {year && <Text className="text-xs text-muted-foreground">{year}</Text>}
    </View>
  );
}

function HistoryRow({ session, onDelete }: { session: WorkoutSession; onDelete: () => void }) {
  const sets = session.exercises.flatMap((exercise) => exercise.sets);
  const volume = volumeOf(sets);
  const summary = [
    formatDuration(durationOf(session)),
    volume > 0 && formatVolume(volume),
    plural(sets.length, 'série', 'séries'),
  ]
    .filter(Boolean)
    .join(' · ');
  const names = session.exercises.map((exercise) => exercise.name).join(', ');

  return (
    <SwipeToDelete enabled={Platform.OS !== 'web'} onDelete={onDelete}>
      <View className="flex-row items-center border-b border-border bg-background web:pr-3">
        <Pressable
          className="flex-1 flex-row items-center gap-3 px-4 py-3.5 active:opacity-70 web:hover:bg-accent"
          accessibilityRole="button"
          accessibilityLabel={`Ver ${session.name}`}
          onPress={() => openWorkoutSession(session.id)}>
          <DateBadge iso={session.finishedAt} />
          <View className="flex-1 gap-0.5">
            <Text className="text-lg font-semibold" numberOfLines={1}>
              {session.name}
            </Text>
            <Text className="text-sm text-muted-foreground" numberOfLines={1}>
              {summary}
            </Text>
            {names ? (
              <Text className="text-sm text-muted-foreground" numberOfLines={1}>
                {names}
              </Text>
            ) : null}
          </View>
          <Ionicons name="chevron-forward" size={18} className="text-muted-foreground" />
        </Pressable>
        <RemoveSetButton label={`Eliminar ${session.name}`} onPress={onDelete} />
      </View>
    </SwipeToDelete>
  );
}
