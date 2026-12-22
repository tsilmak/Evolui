import { useState } from 'react';

import { FormField } from '@/components/common/form-field';
import { CloseButton } from '@/components/layout/header';
import { ScrollScreen } from '@/components/layout/scroll-screen';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { errorMessage } from '@/lib/api';
import { confirmAction } from '@/lib/confirm';
import { deleteAccount } from '@/store/auth';

export default function DeleteAccountScreen() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const changePassword = (value: string) => {
    setPassword(value);
    setError(null);
  };

  const remove = async () => {
    setDeleting(true);
    setError(null);
    try {
      await deleteAccount(password);
    } catch (e) {
      setError(errorMessage(e));
      setDeleting(false);
    }
  };

  const confirmDelete = () =>
    confirmAction(
      'Apagar conta',
      'A conta e todos os teus dados são apagados para sempre. Queres continuar?',
      'Apagar',
      remove
    );

  return (
    <ScrollScreen title="Apagar conta" left={<CloseButton />} className="gap-[18px] pt-[22px]">
      <Text className="px-4 text-md leading-[23px]">
        Ao apagar a conta perdes as rotinas, os treinos, as publicações, os comentários e as fotos.
        Não é possível voltar atrás.
      </Text>
      <Card>
        <FormField
          label="Password"
          value={password}
          onChangeText={changePassword}
          secureTextEntry
          autoComplete="current-password"
          maxLength={72}
          error={error}
        />
      </Card>
      <Button
        variant="card"
        label="Apagar conta"
        textClassName="text-destructive"
        disabled={!password}
        loading={deleting}
        onPress={confirmDelete}
      />
    </ScrollScreen>
  );
}
