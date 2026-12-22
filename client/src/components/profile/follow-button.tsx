import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { errorMessage } from '@/lib/api';
import { showError } from '@/lib/confirm';
import { useAuthStore } from '@/store/auth';
import { setFollowing } from '@/store/posts';
import { useFollow, type FollowState } from '@/store/users';

type FollowButtonProps = {
  user: FollowState & { displayName: string };
  variant?: 'primary' | 'tinted';
};

export function FollowButton({ user, variant = 'primary' }: FollowButtonProps) {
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
      size="sm"
      variant={following || requested ? 'fill' : variant}
      label={label}
      textClassName={requested ? 'text-muted' : undefined}
      accessibilityLabel={accessibilityLabel}
      disabled={saving}
      onPress={press}
    />
  );
}
