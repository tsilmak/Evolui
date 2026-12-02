import { Stack } from 'expo-router';

import { FeedHeader } from '@/components/feed/feed-header';

export default function RouteLayout() {
  return <Stack screenOptions={{ header: FeedHeader }} />;
}
