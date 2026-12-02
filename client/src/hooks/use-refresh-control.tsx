import { useState } from 'react';
import { RefreshControl } from 'react-native';

export function useRefreshControl(load: () => Promise<unknown>) {
  const [refreshing, setRefreshing] = useState(false);

  const refresh = async () => {
    setRefreshing(true);
    await load().catch(console.warn);
    setRefreshing(false);
  };

  return <RefreshControl refreshing={refreshing} onRefresh={refresh} />;
}
