import { useState, type ComponentProps } from 'react';

import { Input } from '@/components/ui/input';
import { formatDecimal } from '@/lib/format';
import { cn } from '@/lib/utils';

const parseNumber = (text: string) => Number(text.replace(',', '.')) || 0;

type NumberInputProps = Omit<
  ComponentProps<typeof Input>,
  'value' | 'onChangeText' | 'keyboardType' | 'maxLength'
> & {
  value: number;
  decimal?: boolean;
  onChangeValue: (value: number) => void;
};

export function NumberInput({
  value,
  decimal,
  onChangeValue,
  className,
  ...props
}: NumberInputProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const text = draft !== null && parseNumber(draft) === value ? draft : formatDecimal(value);

  const handleChange = (next: string) => {
    if (!(decimal ? /^\d{0,4}([.,]\d{0,2})?$/ : /^\d*$/).test(next)) return;
    setDraft(next);
    onChangeValue(parseNumber(next));
  };

  return (
    <Input
      value={text}
      onChangeText={handleChange}
      keyboardType={decimal ? 'decimal-pad' : 'number-pad'}
      maxLength={decimal ? 7 : 3}
      selectTextOnFocus
      placeholder="0"
      className={cn(
        'border-2 border-transparent bg-fill text-center font-semibold focus:border-primary web:outline-none',
        className
      )}
      {...props}
    />
  );
}
