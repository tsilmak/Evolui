import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Heading, Text } from '@/components/ui/text';

type EmptyStateProps = {
  title: string;
  text?: string;
  action?: { label: string; onPress: () => void };
};

export function EmptyState({ title, text, action }: EmptyStateProps) {
  return (
    <View className="flex-1 items-center px-9">
      <View className="flex-[2]" />
      <Heading className="max-w-[330px] text-center web:text-balance">{title}</Heading>
      {text && (
        <Text className="mt-1.5 max-w-[330px] text-center text-[16px] text-muted web:text-balance">
          {text}
        </Text>
      )}
      {action && <Button size="md" className="mt-[22px]" {...action} />}
      <View className="flex-[3]" />
    </View>
  );
}
