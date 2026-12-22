import { useState, type ComponentProps } from 'react';
import { TextInput } from 'react-native';

import { formatDecimal } from '@/lib/format';

const parseNumber = (text: string) => Number(text.replace(',', '.')) || 0;

type NumberInputProps = Omit<
  ComponentProps<typeof TextInput>,
  'value' | 'onChangeText' | 'keyboardType' | 'maxLength'
> & {
  value: number;
  decimal?: boolean;
  onChangeValue: (value: number) => void;
};

export function NumberInput({ value, decimal, onChangeValue, ...props }: NumberInputProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const text = draft !== null && parseNumber(draft) === value ? draft : formatDecimal(value);

  const handleChange = (next: string) => {
    if (!(decimal ? /^\d{0,4}([.,]\d{0,2})?$/ : /^\d*$/).test(next)) return;
    setDraft(next);
    onChangeValue(parseNumber(next));
  };

  return (
    <TextInput
      value={text}
      onChangeText={handleChange}
      keyboardType={decimal ? 'decimal-pad' : 'number-pad'}
      maxLength={decimal ? 7 : 3}
      selectTextOnFocus
      placeholder="0"
      {...props}
    />
  );
}
