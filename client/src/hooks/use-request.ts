import { useCallback, useEffect, useState } from 'react';

import { errorMessage } from '@/lib/api';

export function useRequest<T>(key: string | undefined, request: (key: string) => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!key) return;
    await request(key)
      .then((value) => {
        setData(value);
        setError(null);
      })
      .catch((e) => setError(errorMessage(e)));
  }, [key, request]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, setData, error, reload };
}
