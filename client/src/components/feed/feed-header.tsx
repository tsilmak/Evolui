import { View } from 'react-native';

import { FeedPicker } from '@/components/feed/feed-picker';
import { SearchButton } from '@/components/feed/search-button';
import { centered, PAGE_WIDTH } from '@/lib/layout';

export function FeedHeader() {
  return (
    <View className="border-b border-border bg-background">
      <View
        className="flex-row items-center justify-between px-4 py-3"
        style={centered(PAGE_WIDTH.feed)}>
        <SearchButton />

        <FeedPicker />

        <View className="size-10" />
      </View>
    </View>
  );
}
