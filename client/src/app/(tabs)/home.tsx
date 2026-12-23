import { router } from 'expo-router';
import { useEffect, useRef, type ComponentRef } from 'react';
import { ActivityIndicator, View, type FlatList } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';

import { EmptyState } from '@/components/common/empty-state';
import { PostCard, PostSkeleton } from '@/components/feed/post-card';
import { Header, HEADER_HEIGHT } from '@/components/layout/header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { IconButton } from '@/components/ui/icon-button';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Text } from '@/components/ui/text';
import { useMiniBarSpace } from '@/components/workout/active/mini-bar';
import { useRefreshControl } from '@/hooks/use-refresh-control';
import { useScreenInsets } from '@/hooks/use-screen-insets';
import { HOME_FEEDS, setActiveFeed, useFeed, type Post } from '@/store/posts';

const FEED_OPTIONS = HOME_FEEDS.map((feed) => ({ value: feed, label: feed }));

const openSearch = () => router.push('/procurar');

export default function FeedScreen() {
  const { activeFeed, posts, status, hasMore, reload, loadMore } = useFeed();
  const { top, bottom } = useScreenInsets();
  const miniBarSpace = useMiniBarSpace();
  const refreshControl = useRefreshControl(reload);
  const listRef = useRef<ComponentRef<typeof FlatList<Post>>>(null);
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.set(event.contentOffset.y);
  });

  const firstPostId = posts[0]?.id;

  useEffect(() => {
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, [activeFeed, firstPostId]);

  return (
    <View className="flex-1 bg-background">
      <Animated.FlatList
        ref={listRef}
        data={posts}
        keyExtractor={(post) => post.id}
        renderItem={renderPost}
        initialNumToRender={2}
        maxToRenderPerBatch={2}
        windowSize={5}
        onEndReached={() => loadMore().catch(console.warn)}
        onEndReachedThreshold={0.5}
        onScroll={onScroll}
        scrollEventThrottle={16}
        refreshControl={refreshControl}
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={{
          gap: 16,
          paddingHorizontal: 16,
          paddingTop: top + HEADER_HEIGHT + 14,
          paddingBottom: bottom + miniBarSpace,
        }}
        ListHeaderComponent={status === 'error' && posts.length > 0 ? RefreshError : undefined}
        ListEmptyComponent={EmptyFeed}
        ListFooterComponent={hasMore && posts.length > 0 ? LoadingMore : undefined}
      />

      <Header
        scrollY={scrollY}
        left={<View className="w-11" />}
        center={
          <View className="w-[216px]">
            <SegmentedControl
              floating
              options={FEED_OPTIONS}
              value={activeFeed}
              onChange={setActiveFeed}
            />
          </View>
        }
        right={
          <IconButton
            icon="search"
            size={21}
            strokeWidth={2.3}
            label="Procurar pessoas"
            onPress={openSearch}
          />
        }
      />
    </View>
  );
}

function renderPost({ item }: { item: Post }) {
  return <PostCard post={item} />;
}

function LoadingMore() {
  return <ActivityIndicator className="py-2" />;
}

function RefreshError() {
  const { reload } = useFeed();

  return (
    <Card className="flex-row items-center gap-3 py-2.5 pl-4 pr-2.5">
      <Text className="flex-1 text-base">Não foi possível atualizar</Text>
      <Button size="sm" variant="tinted" label="Tentar novamente" onPress={reload} />
    </Card>
  );
}

function EmptyFeed() {
  const { activeFeed, status, reload } = useFeed();

  if (status === 'loading') {
    return (
      <View className="gap-4">
        <PostSkeleton />
        <PostSkeleton />
      </View>
    );
  }

  if (status === 'error') {
    return (
      <EmptyState
        className="pt-[228px]"
        title="Não foi possível carregar o feed"
        action={{ label: 'Tentar novamente', onPress: reload }}
      />
    );
  }

  return (
    <EmptyState
      className="pt-[198px]"
      title="Ainda não há publicações"
      text={
        activeFeed === 'Amigos'
          ? 'Conclui um treino ou segue alguém para veres treinos aqui.'
          : 'Os treinos partilhados com o ginásio aparecem aqui.'
      }
      action={{ label: 'Procurar pessoas', onPress: openSearch }}
    />
  );
}
