import { useCallback, useEffect, useState } from 'react';

import { useRefreshControl } from '@/hooks/use-refresh-control';
import { errorMessage } from '@/lib/api';
import type { Page } from '@/store/auth';

export function usePagedList<T extends { id: string }>(
  fetchPage: (page: number) => Promise<Page<T>>
) {
  const [items, setItems] = useState<T[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const reload = useCallback(
    () =>
      fetchPage(0)
        .then((first) => {
          setItems(first.items);
          setPage(0);
          setHasMore(first.hasMore);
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
    if (!hasMore || loadingMore) return;
    setLoadingMore(true);
    try {
      const next = await fetchPage(page + 1);
      setItems((current) => [
        ...(current ?? []),
        ...next.items.filter((item) => !current?.some((c) => c.id === item.id)),
      ]);
      setPage(page + 1);
      setHasMore(next.hasMore);
    } catch (e) {
      console.warn(e);
    } finally {
      setLoadingMore(false);
    }
  };

  return { items, setItems, error, reload, refreshControl, loadingMore, loadMore };
}
