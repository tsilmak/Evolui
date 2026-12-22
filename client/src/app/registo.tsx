import { useRef, useState, type ComponentRef } from 'react';
import type { TextInput } from 'react-native';

import { FormField } from '@/components/common/form-field';
import { AuthScreen } from '@/components/layout/auth-screen';
import { Separator } from '@/components/ui/card';
import { errorMessage } from '@/lib/api';
import { signUp, type SignUpInput } from '@/store/auth';

type Field = keyof SignUpInput;

type InputRef = ComponentRef<typeof TextInput>;

const EMPTY_FORM: SignUpInput = { displayName: '', username: '', email: '', password: '' };

export default function RegisterScreen() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<Field, string | null>>>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const usernameRef = useRef<InputRef>(null);
  const emailRef = useRef<InputRef>(null);
  const passwordRef = useRef<InputRef>(null);

  const setField = (field: Field) => (value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: null }));
    setError(null);
  };

  const handleSubmit = async () => {
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setSubmitting(true);
    setError(null);
    try {
      await signUp({
        displayName: form.displayName.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      });
    } catch (e) {
      setError(errorMessage(e));
      setSubmitting(false);
    }
  };

  return (
    <AuthScreen
      title="Criar conta"
      submitting={submitting}
      error={error}
      onSubmit={handleSubmit}
      footer={{ text: 'Já tens conta?', linkLabel: 'Entrar', href: '/login' }}>
      <FormField
        label="Nome"
        value={form.displayName}
        onChangeText={setField('displayName')}
        error={errors.displayName}
        maxLength={60}
        autoComplete="name"
        textContentType="name"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => usernameRef.current?.focus()}
      />
      <Separator inset={18} />
      <FormField
        ref={usernameRef}
        label="Username"
        value={form.username}
        onChangeText={setField('username')}
        error={errors.username}
        maxLength={30}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username-new"
        textContentType="username"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => emailRef.current?.focus()}
      />
      <Separator inset={18} />
      <FormField
        ref={emailRef}
        label="Email"
        value={form.email}
        onChangeText={setField('email')}
        error={errors.email}
        maxLength={255}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <Separator inset={18} />
      <FormField
        ref={passwordRef}
        label="Password"
        value={form.password}
        onChangeText={setField('password')}
        error={errors.password}
        maxLength={72}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={handleSubmit}
      />
    </AuthScreen>
  );
}

function validate({ displayName, username, email, password }: SignUpInput) {
  return {
    displayName: displayName.trim() ? null : 'Indica o teu nome',
    username: /^[a-zA-Z0-9._]{3,30}$/.test(username.trim())
      ? null
      : 'Entre 3 e 30 caracteres: letras, números, ponto ou _',
    email: /^\S+@\S+\.\S+$/.test(email.trim()) ? null : 'Email inválido',
    password: password.length >= 8 ? null : 'Mínimo de 8 caracteres',
  };
}
