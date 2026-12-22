import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Pressable, View } from 'react-native';

import { EmptyState } from '@/components/common/empty-state';
import { Comment } from '@/components/feed/comment';
import { PhotoCarousel } from '@/components/feed/photo-carousel';
import { PostActions } from '@/components/feed/post-actions';
import { PostSkeleton } from '@/components/feed/post-card';
import { PostHeader } from '@/components/feed/post-header';
import { PostMenu } from '@/components/feed/post-menu';
import { BackButton } from '@/components/layout/header';
import { ScrollScreen } from '@/components/layout/scroll-screen';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Heading, Text } from '@/components/ui/text';
import { formatSummary } from '@/lib/format';
import { closeScreen, openComments } from '@/lib/navigation';
import { useComments, usePost, type Post } from '@/store/posts';

export default function PostScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { post, error, reload } = usePost(id);
  const shown = useRef(false);

  useEffect(() => {
    if (post) shown.current = true;
    else if (shown.current) closeScreen();
  }, [post]);

  return (
    <ScrollScreen
      title="Publicação"
      left={<BackButton />}
      right={post && <PostMenu post={post} floating />}
      className="gap-4 pt-3">
      {post && <PostDetails post={post} />}
      {post && <FirstComment postId={id} />}
      {!post && !error && <PostSkeleton />}
      {!post && error && (
        <EmptyState
          className="pt-[230px]"
          title="Não foi possível carregar a publicação"
          action={{ label: 'Tentar novamente', onPress: reload }}
        />
      )}
    </ScrollScreen>
  );
}

function PostDetails({ post }: { post: Post }) {
  const { title, caption, images, workout } = post;

  return (
    <Card>
      <PostHeader post={post} />
      {images.length > 0 && (
        <PhotoCarousel photos={images} className="aspect-[1.12] max-h-[640px]" />
      )}
      <View className={images.length > 0 ? 'gap-0.5 px-4 pt-2' : 'gap-0.5 px-4'}>
        <Heading>{title}</Heading>
        {workout && <Text className="text-md text-muted">{formatSummary(workout)}</Text>}
        {caption && <Text className="mt-1.5 text-md">{caption}</Text>}
      </View>
      <PostActions post={post} />
    </Card>
  );
}

function FirstComment({ postId }: { postId: string }) {
  const { comments } = useComments(postId);

  return (
    <View className="gap-1 px-1">
      <Pressable
        className="h-11 flex-row items-center gap-1 self-start active:opacity-60"
        accessibilityRole="link"
        accessibilityLabel="Ver comentários"
        onPress={() => openComments(postId)}>
        <Heading>Comentários</Heading>
        <Icon name="chevron-right" size={17} strokeWidth={3} color="muted" />
      </Pressable>
      {comments?.length === 0 && <Text className="text-muted">Sê o primeiro a comentar.</Text>}
      {comments?.[0] && <Comment comment={comments[0]} />}
    </View>
  );
}
