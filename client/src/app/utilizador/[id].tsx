import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { EmptyState } from '@/components/common/empty-state';
import { BackButton } from '@/components/layout/header';
import { ScrollScreen } from '@/components/layout/scroll-screen';
import { FollowButton } from '@/components/profile/follow-button';
import { ProfileSummary } from '@/components/profile/profile-summary';
import { WorkoutGrid, WorkoutGridSkeleton } from '@/components/profile/workout-grid';
import { Skeleton } from '@/components/ui/card';
import { Heading } from '@/components/ui/text';
import { useRefreshControl } from '@/hooks/use-refresh-control';
import { openConnections } from '@/lib/navigation';
import { useProfile } from '@/store/posts';

export default function UserScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile, posts, error, reload, loadMore } = useProfile(id);
  const refreshControl = useRefreshControl(reload);

  if (!profile) {
    return (
      <ScrollScreen title="" left={<BackButton />}>
        {error ? (
          <EmptyState
            className="pt-56"
            title="Não foi possível carregar o perfil"
            action={{ label: 'Tentar novamente', onPress: reload }}
          />
        ) : (
          <UserSkeleton />
        )}
      </ScrollScreen>
    );
  }

  const { user, stats, hasMore } = profile;
  const locked = user.privateAccount && !user.following;
  const openList = (list: 'followers' | 'following') =>
    locked ? undefined : () => openConnections(id, list);

  return (
    <ScrollScreen
      title={user.displayName}
      titleOnScroll
      left={<BackButton />}
      className="gap-[22px] pt-0"
      refreshControl={refreshControl}>
      <ProfileSummary
        person={user}
        stats={[
          { label: 'Treinos', value: stats.workouts },
          { label: 'Seguidores', value: stats.followers, onPress: openList('followers') },
          { label: 'A seguir', value: stats.following, onPress: openList('following') },
        ]}>
        <FollowButton user={user} />
      </ProfileSummary>

      {locked && (
        <EmptyState
          className="pt-[100px]"
          title="Esta conta é privada"
          text="Segue para veres os treinos."
        />
      )}

      {!locked && posts.length === 0 && (
        <EmptyState
          className="pt-[100px]"
          title="Ainda não publicou treinos"
          text="Os treinos aparecem aqui."
        />
      )}

      {!locked && posts.length > 0 && (
        <View className="gap-2.5">
          <Heading>Treinos</Heading>
          <WorkoutGrid posts={posts} hasMore={hasMore} onLoadMore={loadMore} />
        </View>
      )}
    </ScrollScreen>
  );
}

function UserSkeleton() {
  return (
    <View className="-mt-[38px] items-center gap-3" aria-label="A carregar o perfil" aria-busy>
      <Skeleton className="size-[92px] rounded-full" />
      <Skeleton className="h-6 w-40" />
      <Skeleton className="w-24" />
      <View className="mt-20 w-full">
        <WorkoutGridSkeleton />
      </View>
    </View>
  );
}
