import { useEffect, useState } from 'react';

import { EmptyState } from '@/components/common/empty-state';
import { SearchField } from '@/components/common/search-field';
import { SkeletonRows } from '@/components/common/skeleton-rows';
import { BackButton } from '@/components/layout/header';
import { ScrollScreen } from '@/components/layout/scroll-screen';
import { UserList } from '@/components/profile/user-list';
import { errorMessage } from '@/lib/api';
import { searchUsers, type UserProfile } from '@/store/users';

const DEBOUNCE_MS = 300;

type Search = { users: UserProfile[]; error: string | null };

export default function SearchScreen() {
  const [text, setText] = useState('');
  const [search, setSearch] = useState<Search | null>(null);
  const query = text.trim();

  useEffect(() => {
    if (!query) return;
    let active = true;
    const timer = setTimeout(() => {
      searchUsers(query)
        .then((users) => active && setSearch({ users, error: null }))
        .catch((e) => active && setSearch({ users: [], error: errorMessage(e) }));
    }, DEBOUNCE_MS);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  const changeText = (next: string) => {
    setText(next);
    if (!next.trim()) setSearch(null);
  };

  return (
    <ScrollScreen title="Procurar" left={<BackButton />} className="gap-[18px] pt-3.5">
      <SearchField
        value={text}
        onChangeText={changeText}
        placeholder="Procurar pessoas"
        autoFocus
      />
      <Results query={query} search={search} />
    </ScrollScreen>
  );
}

function Results({ query, search }: { query: string; search: Search | null }) {
  if (!query) {
    return <EmptyState title="Encontra os teus amigos" text="Procura pelo nome ou username." />;
  }

  if (!search) return <SkeletonRows label="A procurar" round />;

  if (search.error) {
    return <EmptyState title="Não foi possível procurar" text={search.error} />;
  }

  if (search.users.length === 0) {
    return <EmptyState title="Ninguém encontrado" text="Procura pelo nome ou username." />;
  }

  return <UserList users={search.users} />;
}
