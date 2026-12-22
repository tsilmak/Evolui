import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Heading, Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

type EmptyStateProps = {
  title: string;
  text?: string;
  action?: { label: string; onPress: () => void };
  className?: string;
};

export function EmptyState({ title, text, action, className }: EmptyStateProps) {
  return (
    <View className={cn('items-center px-5 pb-6 pt-[166px]', className)}>
      <Heading className="max-w-[330px] text-center web:text-balance">{title}</Heading>
      {text && (
        <Text className="mt-1.5 max-w-[330px] text-center text-[16px] text-muted web:text-balance">
          {text}
        </Text>
      )}
      {action && <Button size="md" className="mt-[22px]" {...action} />}
    </View>
  );
}
