import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Message } from '@/components/common/screen-status';
import { SearchField } from '@/components/common/search-field';
import { UserRow } from '@/components/profile/user-row';
import { useKeyboardPadding } from '@/hooks/use-keyboard-height';
import { useStableHeaderHeight } from '@/hooks/use-stable-header-height';
import { errorMessage } from '@/lib/api';
import { centered, PAGE_WIDTH } from '@/lib/layout';
import { searchUsers, type UserProfile } from '@/store/users';

const DEBOUNCE_MS = 300;

type Search = { query: string; users: UserProfile[]; error: string | null };

export default function SearchScreen() {
  const headerHeight = useStableHeaderHeight();
  const keyboardPadding = useKeyboardPadding();
  const { bottom } = useSafeAreaInsets();
  const [text, setText] = useState('');
  const [search, setSearch] = useState<Search | null>(null);
  const query = text.trim();

  useEffect(() => {
    if (!query) return;
    let active = true;
    const timer = setTimeout(() => {
      searchUsers(query)
        .then((users) => active && setSearch({ query, users, error: null }))
        .catch((e) => active && setSearch({ query, users: [], error: errorMessage(e) }));
    }, DEBOUNCE_MS);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  const current = search?.query === query ? search : null;
  const users = current?.users ?? [];

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: headerHeight, paddingBottom: keyboardPadding }}>
      <View className="px-4 pb-2 pt-3 md:pt-6" style={centered(PAGE_WIDTH.feed)}>
        <SearchField value={text} onChangeText={setText} placeholder="Procurar pessoas" autoFocus />
      </View>

      <FlatList
        data={users}
        keyExtractor={(user) => user.id}
        renderItem={({ item }) => <UserRow user={item} />}
        contentContainerStyle={[
          centered(PAGE_WIDTH.feed),
          { flexGrow: 1, paddingBottom: bottom + 16 },
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        initialNumToRender={15}
        maxToRenderPerBatch={10}
        windowSize={7}
        ListEmptyComponent={emptyMessage(query, current)}
      />
    </View>
  );
}

function emptyMessage(query: string, search: Search | null) {
  if (query && !search) return <ActivityIndicator className="py-16" />;
  const text = !query
    ? 'Procura pessoas pelo nome ou username.'
    : (search?.error ?? `Ninguém encontrado para "${query}".`);
  return <Message className="flex-1 justify-center py-16" text={text} />;
}
