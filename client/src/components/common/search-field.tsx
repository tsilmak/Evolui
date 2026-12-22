import { View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';

type SearchFieldProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  autoFocus?: boolean;
};

export function SearchField({ value, onChangeText, placeholder, autoFocus }: SearchFieldProps) {
  return (
    <View className="justify-center">
      <Input
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        accessibilityLabel={placeholder}
        autoFocus={autoFocus}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        className="h-[46px] rounded-full bg-track pl-11 pr-[46px]"
      />
      <View className="absolute left-[15px]" pointerEvents="none">
        <Icon name="search" size={20} strokeWidth={2.2} color="muted" />
      </View>
      {value.length > 0 && (
        <View className="absolute right-px">
          <IconButton
            icon="close"
            size={16}
            strokeWidth={2.8}
            color="muted"
            variant="plain"
            label="Limpar pesquisa"
            onPress={() => onChangeText('')}
          />
        </View>
      )}
    </View>
  );
}
