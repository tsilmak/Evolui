import { OptionsMenu, type MenuOption } from '@/components/common/options-menu';
import { Icon } from '@/components/ui/icon';
import { Surface } from '@/components/ui/surface';
import { errorMessage } from '@/lib/api';
import { confirmAction, showError } from '@/lib/confirm';
import { useAuthStore } from '@/store/auth';
import { authorOf, deletePost, setFollowing, type Post } from '@/store/posts';
import { useFollow } from '@/store/users';

type PostMenuProps = { post: Post; floating?: boolean };

export function PostMenu({ post, floating = false }: PostMenuProps) {
  const author = authorOf(post);
  const isOwn = useAuthStore((s) => s.user?.id === author.id);
  const { following } = useFollow(author);

  if (!isOwn && !following) return null;

  const deleteOption: MenuOption = {
    title: 'Eliminar publicação',
    icon: 'trash',
    destructive: true,
    onPress: () =>
      confirmAction(
        'Eliminar publicação',
        'O treino continua guardado no teu histórico.',
        'Eliminar',
        () =>
          deletePost(post.id).catch((e) => showError('Não foi possível eliminar', errorMessage(e)))
      ),
  };

  const unfollowOption: MenuOption = {
    title: 'Deixar de seguir',
    icon: 'unfollow',
    onPress: () =>
      setFollowing(author.id, false).catch((e) =>
        showError('Não foi possível atualizar', errorMessage(e))
      ),
  };

  const menu = (
    <OptionsMenu
      label="Mais opções"
      options={[isOwn ? deleteOption : unfollowOption]}
      width={230}
      className="size-11 items-center justify-center">
      <Icon name="dots" color={floating ? 'foreground' : 'muted'} />
    </OptionsMenu>
  );

  return floating ? <Surface className="rounded-full">{menu}</Surface> : menu;
}
