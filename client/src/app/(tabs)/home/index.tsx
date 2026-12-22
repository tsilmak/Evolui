import { ActivityIndicator, FlatList, View } from 'react-native';

import { Message } from '@/components/common/screen-status';
import { PostCard } from '@/components/feed/post-card';
import { useMiniBarSpace } from '@/components/workout/active/active-mini-bar';
import { useRefreshControl } from '@/hooks/use-refresh-control';
import { centered, PAGE_WIDTH } from '@/lib/layout';
import { useFeed, type Post } from '@/store/posts';

export default function HomeScreen() {
  const { posts, status, hasMore, reload, loadMore } = useFeed();
  const barSpace = useMiniBarSpace();
  const refreshControl = useRefreshControl(reload);

  return (
    <FlatList
      className="flex-1 bg-background"
      data={posts}
      keyExtractor={(item) => item.id}
      renderItem={renderPost}
      initialNumToRender={2}
      maxToRenderPerBatch={2}
      windowSize={5}
      onEndReached={() => loadMore().catch(console.warn)}
      onEndReachedThreshold={0.5}
      refreshControl={refreshControl}
      contentContainerClassName="web:pt-4"
      contentContainerStyle={[centered(PAGE_WIDTH.feed), { paddingBottom: 24 + barSpace }]}
      ItemSeparatorComponent={PostSeparator}
      ListHeaderComponent={status === 'error' ? FeedError : undefined}
      ListEmptyComponent={FeedEmpty}
      ListFooterComponent={hasMore ? <ActivityIndicator className="py-6" /> : undefined}
    />
  );
}

function renderPost({ item }: { item: Post }) {
  return <PostCard post={item} />;
}

function PostSeparator() {
  return <View className="h-5 md:h-6" />;
}

function FeedError() {
  const { reload } = useFeed();

  return (
    <Message
      className="my-10"
      text="Não foi possível carregar o feed."
      onRetry={() => reload().catch(console.warn)}
    />
  );
}

function FeedEmpty() {
  const { activeFeed, status } = useFeed();

  if (status === 'error') return null;
  if (status === 'loading') return <ActivityIndicator className="mt-10" />;

  return (
    <Message
      className="mt-10"
      text={
        activeFeed === 'Amigos'
          ? 'Ainda não há publicações. Conclui um treino ou segue alguém para veres treinos aqui.'
          : 'Ainda não há publicações no feed Ginásio.'
      }
    />
  );
}
