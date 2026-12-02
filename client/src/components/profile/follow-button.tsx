import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { errorMessage } from '@/lib/api';
import { showError } from '@/lib/confirm';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth';
import { setFollowing, setRequested, useFollowing, useRequested } from '@/store/posts';
import type { UserProfile } from '@/store/users';

type FollowButtonProps = { user: UserProfile; size?: 'sm'; className?: string };

export function FollowButton({ user, size, className }: FollowButtonProps) {
  const isSelf = useAuthStore((s) => s.user?.id === user.id);
  const following = useFollowing(user.id, user.following);
  const requested = useRequested(user.id, user.requested);

  if (isSelf) return null;

  const press = () => {
    let action;
    if (following) action = setFollowing(user.id, false);
    else if (requested) action = setRequested(user.id, false);
    else if (user.privateAccount) action = setRequested(user.id, true);
    else action = setFollowing(user.id, true);

    action.catch((e) => showError('Não foi possível atualizar', errorMessage(e)));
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
      variant={following || requested ? 'outline' : 'default'}
      className={cn('rounded-full', className)}
      accessibilityLabel={accessibilityLabel}
      onPress={press}>
      <Text numberOfLines={1}>{label}</Text>
    </Button>
  );
}
