import { Pressable, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { openComments } from '@/lib/navigation';

type CommentPromptProps = { postId: string; count: number };

export function CommentPrompt({ postId, count }: CommentPromptProps) {
  return (
    <View className="gap-2">
      {count > 0 && (
        <Pressable className="py-1" accessibilityRole="button" onPress={() => openComments(postId)}>
          <Text className="text-sm text-muted-foreground">
            {count === 1 ? 'Ver o comentário' : `Ver os ${count} comentários`}
          </Text>
        </Pressable>
      )}
      <Pressable
        className="h-10 justify-center rounded-full border border-input px-4 active:opacity-70 web:hover:bg-accent"
        accessibilityRole="button"
        accessibilityLabel="Adicionar comentário"
        onPress={() => openComments(postId, true)}>
        <Text className="text-muted-foreground">Adiciona um comentário…</Text>
      </Pressable>
    </View>
  );
}
