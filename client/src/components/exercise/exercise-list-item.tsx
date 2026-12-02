import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { ExerciseImage } from '@/components/exercise/exercise-image';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

type ExerciseListItemProps = {
  imgURL: string;
  name: string;
  subtitle?: string;
  className?: string;
  titleClassName?: string;
  onPress?: () => void;
  onLongPress?: () => void;
  children?: ReactNode;
};

export function ExerciseListItem({
  imgURL,
  name,
  subtitle,
  className,
  titleClassName,
  onPress,
  onLongPress,
  children,
}: ExerciseListItemProps) {
  const info = (
    <>
      <ExerciseImage uri={imgURL} />
      <View className="flex-1">
        <Text className={cn('text-lg font-medium', titleClassName)} numberOfLines={1}>
          {name}
        </Text>
        {subtitle ? <Text className="text-muted-foreground">{subtitle}</Text> : null}
      </View>
    </>
  );

  return (
    <View className={cn('flex-row items-center gap-3', className)}>
      {onPress ? (
        <Pressable
          className="flex-1 flex-row items-center gap-3 active:opacity-60"
          accessibilityRole="button"
          accessibilityLabel={`Ver ${name}`}
          accessibilityHint={onLongPress && 'Mantém premido para reordenar'}
          delayLongPress={300}
          onPress={onPress}
          onLongPress={onLongPress}>
          {info}
        </Pressable>
      ) : (
        info
      )}
      {children}
    </View>
  );
}
