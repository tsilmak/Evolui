import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { errorMessage } from '@/lib/api';
import { showError } from '@/lib/confirm';
import { cn } from '@/lib/utils';

type LoadMoreButtonProps = { className?: string; onLoadMore: () => Promise<unknown> };

export function LoadMoreButton({ className, onLoadMore }: LoadMoreButtonProps) {
  const [loading, setLoading] = useState(false);

  const loadMore = () => {
    setLoading(true);
    onLoadMore()
      .catch((e) => showError('Não foi possível carregar mais', errorMessage(e)))
      .finally(() => setLoading(false));
  };

  return (
    <Button
      variant="card"
      label="Carregar mais"
      className={cn('bg-card', className)}
      loading={loading}
      onPress={loadMore}
    />
  );
}
