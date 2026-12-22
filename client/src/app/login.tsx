import { useRef, useState, type ComponentRef } from 'react';
import type { TextInput } from 'react-native';

import { FormField } from '@/components/common/form-field';
import { AuthScreen } from '@/components/layout/auth-screen';
import { Separator } from '@/components/ui/card';
import { errorMessage } from '@/lib/api';
import { signIn } from '@/store/auth';

type InputRef = ComponentRef<typeof TextInput>;

export default function LoginScreen() {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const passwordRef = useRef<InputRef>(null);

  const handleSubmit = async () => {
    if (!login.trim() || !password) {
      setError('Preenche o email ou username e a password');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await signIn(login.trim(), password);
    } catch (e) {
      setError(errorMessage(e));
      setSubmitting(false);
    }
  };

  return (
    <AuthScreen
      title="Entrar"
      subtitle="Bem-vindo de volta!"
      submitting={submitting}
      error={error}
      onSubmit={handleSubmit}
      footer={{ text: 'Ainda não tens conta?', linkLabel: 'Criar conta', href: '/registo' }}>
      <FormField
        label="Email ou username"
        value={login}
        onChangeText={setLogin}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username"
        textContentType="username"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <Separator inset={18} />
      <FormField
        ref={passwordRef}
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={handleSubmit}
      />
    </AuthScreen>
  );
}
