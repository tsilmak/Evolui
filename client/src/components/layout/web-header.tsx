import type { NativeStackHeaderProps } from 'expo-router';
import { View } from 'react-native';

import { Text } from '@/components/ui/text';
import { centered, PAGE_WIDTH } from '@/lib/layout';

export function WebHeader({ options }: NativeStackHeaderProps) {
  const { title, headerLeft: Left, headerRight: Right } = options;

  return (
    <View className="border-b border-border bg-background">
      <View className="h-14 flex-row items-center gap-2 px-2" style={centered(PAGE_WIDTH.form)}>
        {Left && <Left canGoBack={false} />}

        <Text className="flex-1 text-lg font-semibold" numberOfLines={1}>
          {title}
        </Text>

        {Right && <Right canGoBack={false} />}
      </View>
    </View>
  );
}
