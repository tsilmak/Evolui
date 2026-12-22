import { useState } from 'react';

import { FormField } from '@/components/common/form-field';
import { CloseButton } from '@/components/layout/header';
import { ScrollScreen } from '@/components/layout/scroll-screen';
import { Button } from '@/components/ui/button';
import { Card, Separator } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { errorMessage } from '@/lib/api';
import { goBackOr } from '@/lib/navigation';
import { changePassword } from '@/store/auth';

const MIN_LENGTH = 8;
const MAX_LENGTH = 72;

export default function ChangePasswordScreen() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const tooShort = next.length > 0 && next.length < MIN_LENGTH;
  const mismatch = confirmation.length > 0 && confirmation !== next;
  const canSave = current.length > 0 && next.length >= MIN_LENGTH && confirmation === next;

  const changeCurrent = (value: string) => {
    setCurrent(value);
    setError(null);
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      await changePassword(current, next);
      goBackOr('/definicoes');
    } catch (e) {
      setError(errorMessage(e));
      setSaving(false);
    }
  };

  return (
    <ScrollScreen
      title="Mudar password"
      left={<CloseButton />}
      right={
        <Button size="header" label="Guardar" disabled={!canSave} loading={saving} onPress={save} />
      }
      className="gap-[18px] pt-5">
      <Card>
        <FormField
          label="Password atual"
          value={current}
          onChangeText={changeCurrent}
          secureTextEntry
          autoComplete="current-password"
          maxLength={MAX_LENGTH}
          error={error}
        />
      </Card>
      <Card>
        <FormField
          label="Nova password"
          value={next}
          onChangeText={setNext}
          secureTextEntry
          autoComplete="new-password"
          maxLength={MAX_LENGTH}
          error={tooShort ? `Tem de ter pelo menos ${MIN_LENGTH} caracteres` : null}
        />
        <Separator inset={18} />
        <FormField
          label="Confirmar nova password"
          value={confirmation}
          onChangeText={setConfirmation}
          secureTextEntry
          autoComplete="new-password"
          maxLength={MAX_LENGTH}
          error={mismatch ? 'As passwords não são iguais' : null}
        />
      </Card>
      <Text className="-mt-2.5 px-4 text-sm leading-[18px] text-muted">
        Ao mudar a password, as sessões abertas noutros dispositivos são terminadas.
      </Text>
    </ScrollScreen>
  );
}
