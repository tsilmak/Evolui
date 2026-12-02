import { Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/common/empty-state';
import { ScreenStatus } from '@/components/common/screen-status';
import { FollowButton } from '@/components/profile/follow-button';
import { ProfileCard } from '@/components/profile/profile-card';
import { WorkoutGrid } from '@/components/profile/workout-grid';
import { Text } from '@/components/ui/text';
import { useRefreshControl } from '@/hooks/use-refresh-control';
import { useStableHeaderHeight } from '@/hooks/use-stable-header-height';
import { centered, PAGE_WIDTH } from '@/lib/layout';
import { useFollowing, useProfile } from '@/store/posts';

export default function UserScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const headerHeight = useStableHeaderHeight();
  const { bottom } = useSafeAreaInsets();
  const { profile, posts, error, reload, loadMore } = useProfile(id);
  const refreshControl = useRefreshControl(reload);
  const following = useFollowing(id, profile?.user.following ?? false);

  if (!profile) return <ScreenStatus error={error} onRetry={reload} />;

  const { user, stats } = profile;
  const locked = user.privateAccount && !following;

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={[
        centered(PAGE_WIDTH.form),
        { paddingTop: headerHeight, paddingBottom: bottom + 24 },
      ]}
      scrollIndicatorInsets={{ top: headerHeight }}
      refreshControl={refreshControl}>
      <Stack.Screen options={{ title: user.displayName }} />

      <View className="gap-6 p-6 md:p-8">
        <ProfileCard person={user} stats={stats} locked={locked}>
          <FollowButton user={user} className="px-6" />
        </ProfileCard>

        <View className="gap-3">
          <Text className="text-xl font-semibold">Treinos</Text>
          {locked && (
            <EmptyState
              icon="lock-closed-outline"
              text="Esta conta é privada. Segue para veres os treinos."
            />
          )}
          {!locked && posts.length > 0 && (
            <WorkoutGrid posts={posts} hasMore={profile.hasMore} onLoadMore={loadMore} />
          )}
          {!locked && posts.length === 0 && (
            <EmptyState
              icon="barbell-outline"
              text={`${user.displayName} ainda não publicou treinos.`}
            />
          )}
        </View>
      </View>
    </ScrollView>
  );
}
