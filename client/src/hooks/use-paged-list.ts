import { useCallback, useEffect, useState } from 'react';

import { useRefreshControl } from '@/hooks/use-refresh-control';
import { errorMessage } from '@/lib/api';
import type { Page } from '@/store/auth';

export function usePagedList<T extends { id: string }>(
  fetchPage: (offset: number) => Promise<Page<T>>
) {
  const [list, setList] = useState<Page<T> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);

  const reload = useCallback(
    () =>
      fetchPage(0)
        .then((first) => {
          setList(first);
          setError(null);
        })
        .catch((e) => setError(errorMessage(e))),
    [fetchPage]
  );

  useEffect(() => {
    reload();
  }, [reload]);

  const refreshControl = useRefreshControl(reload);

  const loadMore = async () => {
    if (!list?.hasMore || loadingMore) return;
    setLoadingMore(true);
    try {
      const { items, hasMore } = await fetchPage(list.items.length);
      const newItems = items.filter((item) => !list.items.some((old) => old.id === item.id));
      const longerList = { items: [...list.items, ...newItems], hasMore };
      setList((current) => (current === list ? longerList : current));
    } catch (e) {
      console.warn(e);
    } finally {
      setLoadingMore(false);
    }
  };

  const removeItem = (id: string) =>
    setList(
      (current) => current && { ...current, items: current.items.filter((item) => item.id !== id) }
    );

  return {
    items: list?.items,
    hasMore: list?.hasMore ?? false,
    error,
    reload,
    refreshControl,
    loadingMore,
    loadMore,
    removeItem,
  };
}
