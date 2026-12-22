import { router, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';

import { EmptyState } from '@/components/common/empty-state';
import { LoadMoreButton } from '@/components/common/load-more-button';
import { SkeletonRows } from '@/components/common/skeleton-rows';
import { BackButton } from '@/components/layout/header';
import { ScrollScreen } from '@/components/layout/scroll-screen';
import { UserList } from '@/components/profile/user-list';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { usePagedList } from '@/hooks/use-paged-list';
import { plural } from '@/lib/format';
import { useProfile } from '@/store/posts';
import { fetchConnections, type ConnectionList } from '@/store/users';

const EMPTY_TITLES: Record<ConnectionList, string> = {
  followers: 'Ainda ninguém segue esta conta',
  following: 'Esta conta ainda não segue ninguém',
};

export default function ConnectionsScreen() {
  const { id, lista } = useLocalSearchParams<{ id: string; lista: ConnectionList }>();
  const list: ConnectionList = lista === 'following' ? 'following' : 'followers';
  const { profile } = useProfile(id);

  const options = [
    {
      value: 'followers',
      label: profile ? plural(profile.stats.followers, 'seguidor', 'seguidores') : 'Seguidores',
    },
    { value: 'following', label: profile ? `${profile.stats.following} a seguir` : 'A seguir' },
  ] as const;

  return (
    <ScrollScreen
      title={profile?.user.displayName ?? ''}
      left={<BackButton />}
      className="gap-[18px] pt-3.5">
      <SegmentedControl
        options={options}
        value={list}
        onChange={(next) => router.setParams({ lista: next })}
      />
      <Connections key={list} userId={id} list={list} />
    </ScrollScreen>
  );
}

function Connections({ userId, list }: { userId: string; list: ConnectionList }) {
  const fetchPage = useCallback(
    (offset: number) => fetchConnections(userId, list, offset),
    [userId, list]
  );
  const { items, hasMore, error, reload, loadMore } = usePagedList(fetchPage);

  if (!items && !error) return <SkeletonRows label="A carregar" count={6} round />;

  if (!items) {
    return (
      <EmptyState
        title="Não foi possível carregar a lista"
        action={{ label: 'Tentar novamente', onPress: reload }}
      />
    );
  }

  if (items.length === 0) return <EmptyState title={EMPTY_TITLES[list]} />;

  return (
    <>
      <UserList users={items} />
      {hasMore && <LoadMoreButton onLoadMore={loadMore} />}
    </>
  );
}
