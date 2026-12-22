import { Pressable, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';

export function AddCard({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Card>
      <Pressable
        className="h-14 flex-row items-center gap-3 px-4 active:bg-fill"
        accessibilityRole="button"
        onPress={onPress}>
        <View className="size-[30px] items-center justify-center rounded-full bg-button">
          <Icon name="plus" size={17} strokeWidth={2.8} color="white" />
        </View>
        <Text className="text-primary">{label}</Text>
      </Pressable>
    </Card>
  );
}
