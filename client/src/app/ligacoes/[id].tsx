import { Stack, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { ActivityIndicator, FlatList } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Message, ScreenStatus } from '@/components/common/screen-status';
import { UserRow } from '@/components/profile/user-row';
import { usePagedList } from '@/hooks/use-paged-list';
import { useStableHeaderHeight } from '@/hooks/use-stable-header-height';
import { centered, PAGE_WIDTH } from '@/lib/layout';
import { fetchConnections, type ConnectionList } from '@/store/users';

const TITLES: Record<ConnectionList, string> = { followers: 'Seguidores', following: 'A seguir' };

const EMPTY: Record<ConnectionList, string> = {
  followers: 'Ainda ninguém segue esta conta.',
  following: 'Esta conta ainda não segue ninguém.',
};

export default function ConnectionsScreen() {
  const { id, lista } = useLocalSearchParams<{ id: string; lista: ConnectionList }>();
  const list: ConnectionList = lista === 'following' ? 'following' : 'followers';
  const headerHeight = useStableHeaderHeight();
  const { bottom } = useSafeAreaInsets();
  const fetchPage = useCallback((offset: number) => fetchConnections(id, list, offset), [id, list]);
  const { items, error, reload, refreshControl, loadingMore, loadMore } = usePagedList(fetchPage);

  return (
    <>
      <Stack.Screen options={{ title: TITLES[list] }} />
      {items ? (
        <FlatList
          className="flex-1 bg-background"
          data={items}
          keyExtractor={(user) => user.id}
          renderItem={({ item }) => <UserRow user={item} />}
          contentContainerClassName="md:pt-4"
          contentContainerStyle={[
            centered(PAGE_WIDTH.feed),
            { flexGrow: 1, paddingTop: headerHeight + 8, paddingBottom: bottom + 16 },
          ]}
          scrollIndicatorInsets={{ top: headerHeight }}
          refreshControl={refreshControl}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          initialNumToRender={15}
          maxToRenderPerBatch={10}
          windowSize={7}
          ListFooterComponent={loadingMore ? <ActivityIndicator className="py-6" /> : undefined}
          ListEmptyComponent={
            <Message className="flex-1 justify-center py-16" text={EMPTY[list]} />
          }
        />
      ) : (
        <ScreenStatus error={error} onRetry={reload} />
      )}
    </>
  );
}
