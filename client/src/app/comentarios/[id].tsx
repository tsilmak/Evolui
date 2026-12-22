import { useLocalSearchParams } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { View, type ScrollView } from 'react-native';

import { EmptyState } from '@/components/common/empty-state';
import { DeleteOnHover, SwipeToDelete } from '@/components/common/swipe-to-delete';
import { Comment } from '@/components/feed/comment';
import { CloseButton } from '@/components/layout/header';
import { ScrollScreen } from '@/components/layout/scroll-screen';
import { Skeleton } from '@/components/ui/card';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';
import { Surface } from '@/components/ui/surface';
import { errorMessage } from '@/lib/api';
import { confirmAction, showError } from '@/lib/confirm';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth';
import { addComment, deleteComment, useComments, usePost } from '@/store/posts';

const MAX_LENGTH = 1000;

export default function CommentsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const userId = useAuthStore((s) => s.user?.id);
  const { post } = usePost(id);
  const { comments, error, reload } = useComments(id);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const justSent = useRef(false);

  const canSend = !!comments && text.trim().length > 0 && !sending;

  const send = () => {
    setSending(true);
    addComment(id, text.trim())
      .then(() => {
        justSent.current = true;
        setText('');
      })
      .catch((e) => showError('Não foi possível comentar', errorMessage(e)))
      .finally(() => setSending(false));
  };

  const showNewComment = () => {
    if (justSent.current) scrollRef.current?.scrollToEnd();
    justSent.current = false;
  };

  const confirmDelete = (commentId: string) =>
    confirmAction('Eliminar comentário', 'Queres eliminar este comentário?', 'Eliminar', () =>
      deleteComment(id, commentId).catch((e) =>
        showError('Não foi possível eliminar', errorMessage(e))
      )
    );

  return (
    <ScrollScreen
      ref={scrollRef}
      title="Comentários"
      left={<CloseButton />}
      className="gap-0 px-0 pt-[11px]"
      onContentSizeChange={showNewComment}
      footer={
        <Surface className="flex-row items-end rounded-[26px] p-1">
          <Input
            value={text}
            onChangeText={setText}
            placeholder="Adiciona um comentário…"
            accessibilityLabel="Comentário"
            multiline
            rows={1}
            maxLength={MAX_LENGTH}
            className="max-h-32 min-h-11 flex-1 rounded-[22px] px-4 py-[11px]"
          />
          <IconButton
            icon="send"
            size={21}
            strokeWidth={2.8}
            color={canSend ? 'white' : 'muted'}
            variant="fill"
            className={cn(canSend && 'bg-button')}
            label="Enviar comentário"
            disabled={!canSend}
            onPress={send}
          />
        </Surface>
      }>
      {comments?.map((comment) => {
        const canDelete = comment.author.id === userId || post?.author.id === userId;
        const remove = () => confirmDelete(comment.id);

        return (
          <SwipeToDelete key={comment.id} enabled={canDelete} onDelete={remove}>
            <View className="group bg-background px-5 py-[11px]">
              <Comment comment={comment} onDelete={canDelete ? remove : undefined} />
              {canDelete && (
                <DeleteOnHover
                  className="inset-y-0 right-2 w-11 bg-background"
                  label={`Eliminar comentário de ${comment.author.displayName}`}
                  onPress={remove}
                />
              )}
            </View>
          </SwipeToDelete>
        );
      })}

      {comments?.length === 0 && (
        <EmptyState
          className="pt-[261px]"
          title="Ainda não há comentários"
          text="Sê o primeiro a comentar."
        />
      )}

      {!comments && !error && <CommentsSkeleton />}

      {!comments && error && (
        <EmptyState
          className="pt-[261px]"
          title="Não foi possível carregar os comentários"
          action={{ label: 'Tentar novamente', onPress: reload }}
        />
      )}
    </ScrollScreen>
  );
}

function CommentsSkeleton() {
  return (
    <View className="gap-[22px] px-5 pt-[11px]" aria-label="A carregar os comentários" aria-busy>
      {['w-48', 'w-60', 'w-40'].map((width) => (
        <View key={width} className="h-10 flex-row items-center gap-3">
          <Skeleton className="size-[38px] rounded-full" />
          <View className="gap-2">
            <Skeleton className="h-3 w-28" />
            <Skeleton className={width} />
          </View>
        </View>
      ))}
    </View>
  );
}
