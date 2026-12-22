import { Pressable, TextInput, View } from 'react-native';

import Ionicons from '@/components/common/ionicons';

type SearchFieldProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  autoFocus?: boolean;
};

export function SearchField({ value, onChangeText, placeholder, autoFocus }: SearchFieldProps) {
  return (
    <View className="web:focus-within:ring-ring h-11 flex-row items-center gap-2 rounded-xl bg-muted px-3 web:focus-within:ring-2">
      <Ionicons name="search" size={18} className="text-muted-foreground" />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        accessibilityLabel={placeholder}
        autoFocus={autoFocus}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        className="placeholder:text-muted-foreground h-full flex-1 text-[16px] text-foreground web:outline-none"
      />
      {value ? (
        <Pressable
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Limpar pesquisa"
          onPress={() => onChangeText('')}>
          <Ionicons name="close-circle" size={18} className="text-muted-foreground" />
        </Pressable>
      ) : null}
    </View>
  );
}
