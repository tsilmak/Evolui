import { Image } from 'expo-image';

import { cn } from '@/lib/utils';

export function ExerciseImage({ uri, className }: { uri: string; className?: string }) {
  return (
    <Image
      source={uri}
      className={cn('size-12 rounded-full border border-border bg-muted', className)}
      contentFit="cover"
      accessible={false}
    />
  );
}
