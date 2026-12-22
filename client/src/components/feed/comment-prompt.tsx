import { Pressable, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { openComments } from '@/lib/navigation';

type CommentPromptProps = { postId: string; count: number };

export function CommentPrompt({ postId, count }: CommentPromptProps) {
  return (
    <View className="gap-2">
      {count > 0 && (
        <Pressable className="py-1" accessibilityRole="button" onPress={() => openComments(postId)}>
          <Text className="text-muted-foreground text-sm">
            {count === 1 ? 'Ver o comentário' : `Ver os ${count} comentários`}
          </Text>
        </Pressable>
      )}
      <Pressable
        className="border-input web:hover:bg-accent h-10 justify-center rounded-full border px-4 active:opacity-70"
        accessibilityRole="button"
        accessibilityLabel="Adicionar comentário"
        onPress={() => openComments(postId, true)}>
        <Text className="text-muted-foreground">Adiciona um comentário…</Text>
      </Pressable>
    </View>
  );
}
