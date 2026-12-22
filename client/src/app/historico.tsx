import { Fragment } from 'react';
import { Pressable, View } from 'react-native';

import { EmptyState } from '@/components/common/empty-state';
import { LoadMoreButton } from '@/components/common/load-more-button';
import { deleteAction, DeleteOnHover, SwipeToDelete } from '@/components/common/swipe-to-delete';
import { ExerciseImage } from '@/components/exercise/exercise-image';
import { BackButton } from '@/components/layout/header';
import { ScrollScreen } from '@/components/layout/scroll-screen';
import { Card, Separator, Skeleton } from '@/components/ui/card';
import { Chevron } from '@/components/ui/icon';
import { Heading, Text } from '@/components/ui/text';
import { usePagedList } from '@/hooks/use-paged-list';
import { useRefreshControl } from '@/hooks/use-refresh-control';
import { errorMessage } from '@/lib/api';
import { confirmAction, showError } from '@/lib/confirm';
import { capitalize, formatDuration, formatMonth, formatTotal, formatWeekday } from '@/lib/format';
import { openWorkoutSession } from '@/lib/navigation';
import {
  deleteWorkoutSession,
  durationOf,
  fetchWorkoutHistory,
  volumeOf,
  type WorkoutSession,
} from '@/store/history';

export default function HistoryScreen() {
  const { items, hasMore, error, reload, loadMore, removeItem } = usePagedList(fetchWorkoutHistory);
  const refreshControl = useRefreshControl(reload);
  const months = groupByMonth(items ?? []);

  const confirmDelete = (session: WorkoutSession) =>
    confirmAction(
      'Eliminar treino',
      'O treino é apagado do histórico. Se o publicaste, a publicação continua no feed.',
      'Eliminar',
      () =>
        deleteWorkoutSession(session.id)
          .then(() => removeItem(session.id))
          .catch((e) => showError('Não foi possível eliminar', errorMessage(e)))
    );

  return (
    <ScrollScreen
      title="Histórico"
      largeTitle="below"
      left={<BackButton />}
      className="gap-5 pt-5"
      refreshControl={refreshControl}>
      {months.map(({ title, sessions }, index) => (
        <View key={title} className="gap-2">
          <Heading>{title}</Heading>
          <Card>
            {sessions.map((session, row) => (
              <Fragment key={session.id}>
                {row > 0 && <Separator inset={76} />}
                <SessionRow session={session} onDelete={() => confirmDelete(session)} />
              </Fragment>
            ))}
            {hasMore && index === months.length - 1 && (
              <>
                <Separator inset={16} />
                <LoadMoreButton className="h-[52px] rounded-none" onLoadMore={loadMore} />
              </>
            )}
          </Card>
        </View>
      ))}

      {!items && !error && <HistorySkeleton />}

      {!items && error && (
        <EmptyState
          className="pt-[198px]"
          title="Não foi possível carregar o histórico"
          action={{ label: 'Tentar novamente', onPress: reload }}
        />
      )}

      {items?.length === 0 && (
        <EmptyState
          className="pt-[198px]"
          title="Ainda não concluíste nenhum treino"
          text="Quando concluíres, aparece aqui."
        />
      )}
    </ScrollScreen>
  );
}

function groupByMonth(sessions: WorkoutSession[]) {
  const months: { title: string; sessions: WorkoutSession[] }[] = [];
  for (const session of sessions) {
    const title = capitalize(formatMonth(session.finishedAt));
    const current = months.at(-1);
    if (current?.title === title) current.sessions.push(session);
    else months.push({ title, sessions: [session] });
  }
  return months;
}

type SessionRowProps = { session: WorkoutSession; onDelete: () => void };

function SessionRow({ session, onDelete }: SessionRowProps) {
  const { id, name, finishedAt, exercises } = session;
  const sets = exercises.flatMap((exercise) => exercise.sets);
  const summary = `${formatWeekday(finishedAt)} · ${formatDuration(durationOf(session))}`;
  const total = formatTotal(volumeOf(sets), sets.length);

  return (
    <SwipeToDelete onDelete={onDelete}>
      <View className="group bg-card">
        <Pressable
          className="h-[68px] flex-row items-center gap-3 pl-4 pr-3.5 active:bg-fill"
          accessibilityRole="link"
          accessibilityLabel={`${name}, ${summary}, ${total}`}
          {...deleteAction('Eliminar treino', onDelete)}
          onPress={() => openWorkoutSession(id)}>
          <ExerciseImage uri={exercises[0]?.imgURL} />
          <View className="flex-1">
            <Text className="font-semibold" numberOfLines={1}>
              {name}
            </Text>
            <Text className="text-base text-muted" numberOfLines={1}>
              {summary}
            </Text>
          </View>
          <Text className="text-muted">{total}</Text>
          <Chevron />
        </Pressable>
        <DeleteOnHover
          className="inset-y-0 right-0 w-11"
          label={`Eliminar ${name}, ${summary}`}
          onPress={onDelete}
        />
      </View>
    </SwipeToDelete>
  );
}

function HistorySkeleton() {
  return (
    <View className="gap-5" aria-label="A carregar o histórico" aria-busy>
      {[2, 4].map((count) => (
        <View key={count} className="gap-2">
          <Skeleton className="my-1 h-5 w-[126px] rounded-lg" />
          <Card>
            {Array.from({ length: count }, (_, index) => (
              <Fragment key={index}>
                {index > 0 && <Separator inset={76} />}
                <View className="h-[68px] flex-row items-center gap-3 pl-4 pr-3.5">
                  <Skeleton className="size-12 rounded-xl" />
                  <View className="flex-1 gap-2">
                    <Skeleton className="h-[15px] w-32" />
                    <Skeleton className="h-3 w-[98px]" />
                  </View>
                  <Skeleton className="w-[62px]" />
                </View>
              </Fragment>
            ))}
          </Card>
        </View>
      ))}
    </View>
  );
}
