import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { EmptyState } from '@/components/common/empty-state';
import { ScrollScreen } from '@/components/layout/scroll-screen';
import { ActivityChart } from '@/components/profile/activity-chart';
import { ProfileSummary } from '@/components/profile/profile-summary';
import { WorkoutGrid, WorkoutGridSkeleton } from '@/components/profile/workout-grid';
import { Avatar } from '@/components/ui/avatar';
import { Card, Skeleton } from '@/components/ui/card';
import { Chevron, Icon } from '@/components/ui/icon';
import { IconButton } from '@/components/ui/icon-button';
import { Heading, Text } from '@/components/ui/text';
import { useMiniBarSpace } from '@/components/workout/active/mini-bar';
import { useRefreshControl } from '@/hooks/use-refresh-control';
import { plural } from '@/lib/format';
import { openConnections, openHistory } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth';
import { useFollowRequests, useMyProfile } from '@/store/posts';
import type { UserProfile } from '@/store/users';

export default function ProfileScreen() {
  const user = useAuthStore((s) => s.user);
  const { profile, posts, weeks, error, reload, loadMore } = useMyProfile();
  const { requests, reload: reloadRequests } = useFollowRequests();
  const miniBarSpace = useMiniBarSpace();
  const refreshControl = useRefreshControl(() => Promise.all([reload(), reloadRequests()]));

  const loaded = profile && weeks;
  const hasWorkouts = weeks?.some((week) => week.workouts > 0);
  const missing = error ? '–' : undefined;

  return (
    <ScrollScreen
      title={user?.displayName ?? 'Perfil'}
      titleOnScroll
      right={
        <IconButton
          icon="settings"
          size={23}
          strokeWidth={1.8}
          label="Definições"
          onPress={() => router.push('/definicoes')}
        />
      }
      className="gap-3.5 pt-0"
      bottomSpace={miniBarSpace}
      refreshControl={refreshControl}>
      {user && (
        <ProfileSummary
          person={user}
          stats={[
            {
              label: 'Treinos',
              value: profile?.stats.workouts ?? missing,
              onPress: openHistory,
            },
            {
              label: 'Seguidores',
              value: profile?.stats.followers ?? missing,
              onPress: () => openConnections(user.id, 'followers'),
            },
            {
              label: 'A seguir',
              value: profile?.stats.following ?? missing,
              onPress: () => openConnections(user.id, 'following'),
            },
          ]}
        />
      )}

      {requests.length > 0 && <FollowRequestsCard requests={requests} />}

      {!loaded && !error && <ProfileSkeleton />}

      {!loaded && error && (
        <EmptyState
          className="pt-32"
          title="Não foi possível carregar os treinos"
          action={{ label: 'Tentar novamente', onPress: reload }}
        />
      )}

      {loaded && hasWorkouts && <ActivityChart weeks={weeks} />}

      {loaded && posts.length > 0 && (
        <View className="gap-1">
          <Pressable
            className="h-11 flex-row items-center gap-1 self-start active:opacity-60"
            accessibilityRole="link"
            accessibilityLabel="Ver histórico de treinos"
            onPress={openHistory}>
            <Heading>Treinos</Heading>
            <Icon name="chevron-right" size={17} strokeWidth={3} color="muted" />
          </Pressable>
          <WorkoutGrid posts={posts} hasMore={profile.hasMore} onLoadMore={loadMore} />
        </View>
      )}

      {loaded && posts.length === 0 && (
        <EmptyState
          className={hasWorkouts ? 'pt-10' : 'pt-32'}
          title="Ainda não publicaste treinos"
          text="Conclui um treino para ele aparecer aqui."
          action={{ label: 'Ir para Treino', onPress: () => router.navigate('/treino') }}
        />
      )}
    </ScrollScreen>
  );
}

function FollowRequestsCard({ requests }: { requests: UserProfile[] }) {
  return (
    <Card>
      <Pressable
        className="h-[62px] flex-row items-center gap-3 px-4 active:bg-fill"
        accessibilityRole="link"
        onPress={() => router.push('/pedidos')}>
        <View className="flex-row">
          {requests.slice(0, 2).map(({ id, displayName, avatarUrl }, index) => (
            <View
              key={id}
              className={cn(
                '-m-[2.5px] rounded-full bg-card p-[2.5px]',
                index > 0 && '-ml-[12.5px]'
              )}>
              <Avatar name={displayName} url={avatarUrl} size={36} />
            </View>
          ))}
        </View>
        <Text className="flex-1 font-semibold">
          {plural(requests.length, 'pedido para seguir', 'pedidos para seguir')}
        </Text>
        <Chevron />
      </Pressable>
    </Card>
  );
}

function ProfileSkeleton() {
  return (
    <View className="gap-[22px]" aria-label="A carregar o perfil" aria-busy>
      <Card className="px-4 pb-4 pt-[18px]">
        <View className="flex-row justify-between">
          <View className="gap-[9px]">
            <Skeleton className="h-3 w-[86px]" />
            <Skeleton className="h-[26px] w-[124px]" />
          </View>
          <Skeleton className="h-9 w-24 rounded-full" />
        </View>
        <View className="mb-6 mr-8 mt-3.5 h-[84px] flex-row gap-[7px]">
          {Array.from({ length: 12 }, (_, index) => (
            <Skeleton key={index} className="h-full flex-1 rounded-[5px]" />
          ))}
        </View>
      </Card>
      <View className="gap-3">
        <Heading>Treinos</Heading>
        <WorkoutGridSkeleton />
      </View>
    </View>
  );
}
