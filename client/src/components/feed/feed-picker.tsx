import Ionicons from '@/components/common/ionicons';
import { OptionsMenu } from '@/components/common/options-menu';
import { Text } from '@/components/ui/text';
import { HOME_FEEDS, setActiveFeed, useFeed } from '@/store/posts';

export function FeedPicker() {
  const { activeFeed } = useFeed();

  return (
    <OptionsMenu
      label="Escolher feed"
      title="Escolhe o feed"
      align="start"
      size="sm"
      actions={HOME_FEEDS.map((feed) => ({
        id: feed,
        title: feed,
        state: feed === activeFeed ? 'on' : 'off',
        onPress: () => setActiveFeed(feed),
      }))}>
      <Text className="text-lg font-semibold">Feed ({activeFeed})</Text>
      <Ionicons name="chevron-down" size={17} className="text-foreground" />
    </OptionsMenu>
  );
}
