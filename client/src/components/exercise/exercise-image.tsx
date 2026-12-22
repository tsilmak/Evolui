import { Image } from 'expo-image';

import { cn } from '@/lib/utils';

export function ExerciseImage({ uri, className }: { uri?: string; className?: string }) {
  return (
    <Image
      source={uri}
      className={cn('size-12 rounded-xl bg-track', className)}
      contentFit="cover"
      contentPosition={{ top: '30%', left: '50%' }}
      accessible={false}
    />
  );
}
