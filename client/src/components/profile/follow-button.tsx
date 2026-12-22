import { useState } from 'react';

import { Button } from '@/components/old/button';
import { Text } from '@/components/ui/text';
import { errorMessage } from '@/lib/api';
import { showError } from '@/lib/confirm';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth';
import { setFollowing } from '@/store/posts';
import { useFollow, type FollowState } from '@/store/users';

type FollowButtonProps = {
  user: FollowState & { displayName: string };
  size?: 'sm';
  variant?: 'secondary';
  className?: string;
};

export function FollowButton({ user, size, variant, className }: FollowButtonProps) {
  const isSelf = useAuthStore((s) => s.user?.id === user.id);
  const { following, requested } = useFollow(user);
  const [saving, setSaving] = useState(false);

  if (isSelf) return null;

  const press = () => {
    setSaving(true);
    setFollowing(user.id, !following && !requested)
      .catch((e) => showError('Não foi possível atualizar', errorMessage(e)))
      .finally(() => setSaving(false));
  };

  let label = 'Seguir';
  let accessibilityLabel = `Seguir ${user.displayName}`;
  if (following) {
    label = 'A seguir';
    accessibilityLabel = `Deixar de seguir ${user.displayName}`;
  } else if (requested) {
    label = 'Pedido enviado';
    accessibilityLabel = `Cancelar pedido para seguir ${user.displayName}`;
  }

  return (
    <Button
      size={size}
      variant={following || requested ? 'outline' : variant}
      className={cn('rounded-full', className)}
      accessibilityLabel={accessibilityLabel}
      disabled={saving}
      onPress={press}>
      <Text numberOfLines={1}>{label}</Text>
    </Button>
  );
}
