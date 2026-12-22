import { ActivityIndicator, View } from 'react-native';

import { Button } from '@/components/old/button';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

type ScreenStatusProps = { error: string | null; onRetry?: () => void };

export function ScreenStatus({ error, onRetry }: ScreenStatusProps) {
  return (
    <View className="flex-1 items-center justify-center bg-background">
      {error ? <Message text={error} onRetry={onRetry} /> : <ActivityIndicator />}
    </View>
  );
}

type MessageProps = { text: string; onRetry?: () => void; className?: string };

export function Message({ text, onRetry, className }: MessageProps) {
  return (
    <View className={cn('items-center gap-3 px-6', className)}>
      <Text className="text-muted-foreground text-center">{text}</Text>
      {onRetry && (
        <Button variant="outline" onPress={onRetry}>
          <Text>Tentar novamente</Text>
        </Button>
      )}
    </View>
  );
}
