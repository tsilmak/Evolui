import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef } from 'react';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenStatus } from '@/components/common/screen-status';
import { PostCard } from '@/components/feed/post-card';
import { useStableHeaderHeight } from '@/hooks/use-stable-header-height';
import { centered, PAGE_WIDTH } from '@/lib/layout';
import { closeScreen } from '@/lib/navigation';
import { usePost } from '@/store/posts';

export default function PostScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const headerHeight = useStableHeaderHeight();
  const { bottom } = useSafeAreaInsets();
  const { post, error, reload } = usePost(id);
  const shown = useRef(false);

  useEffect(() => {
    if (post) shown.current = true;
    else if (shown.current) closeScreen();
  }, [post]);

  if (!post) return <ScreenStatus error={error} onRetry={reload} />;

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="md:pt-4"
      contentContainerStyle={[
        centered(PAGE_WIDTH.feed),
        { paddingTop: headerHeight, paddingBottom: bottom + 24 },
      ]}
      scrollIndicatorInsets={{ top: headerHeight }}>
      <PostCard post={post} />
    </ScrollView>
  );
}
