import { router } from 'expo-router';
import { ActivityIndicator, Platform, Pressable, ScrollView, View } from 'react-native';

import { EmptyState } from '@/components/common/empty-state';
import Ionicons from '@/components/common/ionicons';
import { Message } from '@/components/common/screen-status';
import { ActivityChart } from '@/components/profile/activity-chart';
import { ProfileCard } from '@/components/profile/profile-card';
import { ThemePicker } from '@/components/profile/theme-picker';
import { UserRow } from '@/components/profile/user-row';
import { WorkoutGrid } from '@/components/profile/workout-grid';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useMiniBarSpace } from '@/components/workout/active/active-mini-bar';
import { useRefreshControl } from '@/hooks/use-refresh-control';
import { useStableHeaderHeight } from '@/hooks/use-stable-header-height';
import { errorMessage } from '@/lib/api';
import { confirmAction, showError } from '@/lib/confirm';
import { plural } from '@/lib/format';
import { centered, PAGE_WIDTH } from '@/lib/layout';
import { openHistory } from '@/lib/navigation';
import { useActiveWorkoutStore } from '@/store/activeWorkout/store';
import { signOut, useAuthStore } from '@/store/auth';
import { useMyProfile, type Post, type Profile } from '@/store/posts';
import type { UserProfile } from '@/store/users';

export default function ProfileScreen() {
  const user = useAuthStore((s) => s.user);
  const { profile, posts, weeks, followRequests, answerRequest, error, reload, loadMore } =
    useMyProfile();
  const topInset = useStableHeaderHeight();
  const barSpace = useMiniBarSpace();
  const stats = profile?.stats ?? null;

  const refreshControl = useRefreshControl(reload);

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={[
        centered(PAGE_WIDTH.form),
        { paddingTop: topInset, paddingBottom: barSpace },
      ]}
      scrollIndicatorInsets={{ top: topInset }}
      refreshControl={refreshControl}>
      <View className="gap-6 p-6 md:p-8">
        {Platform.OS === 'web' && <Text className="text-3xl font-bold">Perfil</Text>}

        {user && (
          <>
            <ProfileCard person={user} stats={stats}>
              <Button
                variant="outline"
                size="sm"
                className="rounded-full px-5"
                onPress={() => router.push('/editar-perfil')}>
                <Ionicons name="create-outline" size={16} className="text-foreground" />
                <Text>Editar perfil</Text>
              </Button>
            </ProfileCard>

            {followRequests.length > 0 && (
              <FollowRequests requests={followRequests} onAnswer={answerRequest} />
            )}

            {weeks && <ActivityChart weeks={weeks} />}

            <Pressable
              className="flex-row items-center gap-3 rounded-xl border border-border bg-card p-4 active:opacity-70 web:hover:bg-accent"
              accessibilityRole="button"
              onPress={openHistory}>
              <View className="size-10 items-center justify-center rounded-full bg-muted">
                <Ionicons name="time-outline" size={20} className="text-foreground" />
              </View>
              <View className="flex-1">
                <Text className="font-semibold">Histórico de treinos</Text>
                <Text className="text-sm text-muted-foreground">
                  {stats ? plural(stats.workouts, 'treino concluído', 'treinos concluídos') : ' '}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} className="text-muted-foreground" />
            </Pressable>

            <View className="gap-3">
              <Text className="text-xl font-semibold">Os meus treinos</Text>
              <ProfileWorkouts
                profile={profile}
                posts={posts}
                error={error}
                onRetry={reload}
                onLoadMore={loadMore}
              />
            </View>
          </>
        )}

        <ThemePicker />

        <Button variant="outline" size="lg" onPress={confirmSignOut}>
          <Ionicons name="log-out-outline" size={18} className="text-destructive" />
          <Text className="text-destructive">Terminar sessão</Text>
        </Button>
      </View>
    </ScrollView>
  );
}

type FollowRequestsProps = {
  requests: UserProfile[];
  onAnswer: (requesterId: string, accept: boolean) => Promise<void>;
};

function FollowRequests({ requests, onAnswer }: FollowRequestsProps) {
  const answer = (requesterId: string, accept: boolean) =>
    onAnswer(requesterId, accept).catch((e) =>
      showError('Não foi possível responder ao pedido', errorMessage(e))
    );

  return (
    <View className="gap-3">
      <Text className="text-xl font-semibold">Pedidos para seguir ({requests.length})</Text>
      {requests.map((requester) => (
        <UserRow key={requester.id} user={requester} className="px-0 py-0">
          <Button
            size="sm"
            className="rounded-full px-4"
            accessibilityLabel={`Aceitar pedido de ${requester.displayName}`}
            onPress={() => answer(requester.id, true)}>
            <Text>Aceitar</Text>
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="rounded-full px-4"
            accessibilityLabel={`Recusar pedido de ${requester.displayName}`}
            onPress={() => answer(requester.id, false)}>
            <Text>Recusar</Text>
          </Button>
        </UserRow>
      ))}
    </View>
  );
}

function confirmSignOut() {
  const isTraining = useActiveWorkoutStore.getState().startedAt !== null;

  confirmAction(
    'Terminar sessão',
    isTraining
      ? 'Tens um treino a decorrer. As séries feitas não ficam guardadas.'
      : 'Queres terminar a sessão?',
    'Terminar sessão',
    signOut
  );
}

type ProfileWorkoutsProps = {
  profile: Profile | undefined;
  posts: Post[];
  error: string | null;
  onRetry: () => void;
  onLoadMore: () => Promise<unknown>;
};

function ProfileWorkouts({ profile, posts, error, onRetry, onLoadMore }: ProfileWorkoutsProps) {
  if (posts.length > 0) {
    return <WorkoutGrid posts={posts} hasMore={!!profile?.hasMore} onLoadMore={onLoadMore} />;
  }

  if (error) {
    return (
      <Message className="py-6" text="Não foi possível carregar os treinos." onRetry={onRetry} />
    );
  }

  if (!profile) return <ActivityIndicator className="py-8" />;

  return (
    <EmptyState
      icon="barbell-outline"
      text="Ainda não publicaste treinos. Conclui um treino para ele aparecer aqui.">
      <Button variant="outline" onPress={() => router.navigate('/treino')}>
        <Text>Ir para Treino</Text>
      </Button>
    </EmptyState>
  );
}
