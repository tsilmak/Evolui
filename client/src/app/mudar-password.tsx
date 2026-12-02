import { router } from 'expo-router';
import { useState } from 'react';

import { TextField } from '@/components/common/text-field';
import { FormScreen } from '@/components/layout/form-screen';
import { Text } from '@/components/ui/text';
import { errorMessage } from '@/lib/api';
import { PAGE_WIDTH } from '@/lib/layout';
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
  const canSave =
    current.length > 0 && next.length >= MIN_LENGTH && confirmation === next && !saving;

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      await changePassword(current, next);
      if (router.canGoBack()) router.back();
      else router.replace('/perfil');
    } catch (e) {
      setError(errorMessage(e));
      setSaving(false);
    }
  };

  return (
    <FormScreen
      maxWidth={PAGE_WIDTH.auth}
      className="gap-5 px-4"
      button={{
        label: saving ? 'A guardar…' : 'Mudar password',
        disabled: !canSave,
        onPress: save,
      }}>
      <TextField
        label="Password atual"
        value={current}
        onChangeText={setCurrent}
        secureTextEntry
        autoComplete="current-password"
        maxLength={MAX_LENGTH}
      />
      <TextField
        label="Nova password"
        value={next}
        onChangeText={setNext}
        secureTextEntry
        autoComplete="new-password"
        maxLength={MAX_LENGTH}
        error={tooShort ? `Tem de ter pelo menos ${MIN_LENGTH} caracteres` : null}
      />
      <TextField
        label="Confirmar nova password"
        value={confirmation}
        onChangeText={setConfirmation}
        secureTextEntry
        autoComplete="new-password"
        maxLength={MAX_LENGTH}
        error={mismatch ? 'As passwords não são iguais' : null}
      />
      <Text className="text-sm text-muted-foreground">
        Ao mudar a password, as sessões abertas noutros dispositivos são terminadas.
      </Text>
      {error && <Text className="text-sm text-destructive">{error}</Text>}
    </FormScreen>
  );
}
