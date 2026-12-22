import { useLocalSearchParams } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Ionicons from '@/components/common/ionicons';
import { Message, ScreenStatus } from '@/components/common/screen-status';
import { UserAvatar } from '@/components/profile/user-avatar';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useKeyboardHeight } from '@/hooks/use-keyboard-height';
import { useRequest } from '@/hooks/use-request';
import { useStableHeaderHeight } from '@/hooks/use-stable-header-height';
import { errorMessage } from '@/lib/api';
import { confirmAction, showError } from '@/lib/confirm';
import { formatTimeAgo } from '@/lib/format';
import { centered, PAGE_WIDTH } from '@/lib/layout';
import { openProfile } from '@/lib/navigation';
import { useAuthStore } from '@/store/auth';
import { addComment, deleteComment, fetchComments, usePost, type PostComment } from '@/store/posts';

const MAX_LENGTH = 1000;

export default function CommentsScreen() {
  const { id, escrever } = useLocalSearchParams<{ id: string; escrever?: string }>();
  const headerHeight = useStableHeaderHeight();
  const keyboardHeight = useKeyboardHeight();
  const { bottom } = useSafeAreaInsets();
  const userId = useAuthStore((s) => s.user?.id);
  const { post } = usePost(id);
  const isPostAuthor = !!post && post.author.id === userId;
  const { data: comments, setData: setComments, error, reload } = useRequest(id, fetchComments);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const justSent = useRef(false);

  const canSend = !!comments && text.trim().length > 0 && !sending;

  const sendComment = async () => {
    if (!canSend) return;
    setSending(true);
    try {
      const comment = await addComment(id, text.trim());
      justSent.current = true;
      setComments((current) => [...(current ?? []), comment]);
      setText('');
    } catch (e) {
      showError('Não foi possível comentar', errorMessage(e));
    } finally {
      setSending(false);
    }
  };

  const showNewComment = () => {
    if (justSent.current) scrollRef.current?.scrollToEnd();
    justSent.current = false;
  };

  const removeComment = (commentId: string) =>
    deleteComment(id, commentId)
      .then(() => setComments((current) => current?.filter((c) => c.id !== commentId) ?? null))
      .catch((e) => showError('Não foi possível eliminar', errorMessage(e)));

  return (
    <View className="flex-1 bg-background" style={{ paddingBottom: keyboardHeight }}>
      {comments ? (
        <ScrollView
          ref={scrollRef}
          onContentSizeChange={showNewComment}
          contentContainerClassName="md:pt-4"
          contentContainerStyle={[
            centered(PAGE_WIDTH.feed),
            { flexGrow: 1, paddingTop: headerHeight + 8, paddingBottom: 8 },
          ]}
          scrollIndicatorInsets={{ top: headerHeight }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag">
          {comments.length === 0 && (
            <Message
              className="flex-1 justify-center"
              text="Ainda não há comentários. Sê o primeiro a comentar."
            />
          )}
          {comments.map((comment) => (
            <CommentRow
              key={comment.id}
              comment={comment}
              canDelete={isPostAuthor || comment.author.id === userId}
              onDelete={() => removeComment(comment.id)}
            />
          ))}
        </ScrollView>
      ) : (
        <ScreenStatus error={error} onRetry={reload} />
      )}

      <View
        className="border-t border-border bg-background"
        style={{ paddingBottom: keyboardHeight ? 8 : bottom + 8 }}>
        <View className="flex-row items-end gap-2 px-4 pt-2" style={centered(PAGE_WIDTH.feed)}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Adiciona um comentário…"
            accessibilityLabel="Comentário"
            multiline
            rows={1}
            maxLength={MAX_LENGTH}
            autoFocus={escrever === '1'}
            className="max-h-32 min-h-11 flex-1 rounded-3xl border border-input bg-background px-4 py-2.5 text-[16px] text-foreground placeholder:text-muted-foreground/50 web:outline-none dark:bg-input/30"
          />
          <Button
            size="icon"
            className="size-11 rounded-full"
            accessibilityLabel="Enviar comentário"
            disabled={!canSend}
            onPress={sendComment}>
            <Ionicons name="arrow-up" size={22} className="text-primary-foreground" />
          </Button>
        </View>
      </View>
    </View>
  );
}

type CommentRowProps = { comment: PostComment; canDelete: boolean; onDelete: () => void };

function CommentRow({ comment, canDelete, onDelete }: CommentRowProps) {
  const { author } = comment;

  const confirmDelete = () =>
    confirmAction('Eliminar comentário', 'Queres eliminar este comentário?', 'Eliminar', onDelete);

  return (
    <View className="flex-row gap-3 px-4 py-3">
      <Pressable accessible={false} onPress={() => openProfile(author.id)}>
        <UserAvatar
          name={author.displayName}
          url={author.avatarUrl}
          className="size-10"
          textClassName="text-sm"
        />
      </Pressable>
      <View className="flex-1 gap-0.5">
        <View className="flex-row items-baseline gap-2">
          <Text
            className="shrink font-semibold"
            numberOfLines={1}
            accessibilityRole="link"
            onPress={() => openProfile(author.id)}>
            {author.displayName}
          </Text>
          <Text className="text-sm text-muted-foreground">{formatTimeAgo(comment.createdAt)}</Text>
        </View>
        <Text>{comment.text}</Text>
      </View>
      {canDelete && (
        <Button
          variant="ghost"
          size="icon"
          className="-mr-2 rounded-full"
          accessibilityLabel={`Eliminar comentário de ${author.displayName}`}
          onPress={confirmDelete}>
          <Ionicons name="trash-outline" size={17} className="text-muted-foreground" />
        </Button>
      )}
    </View>
  );
}
