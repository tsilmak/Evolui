import { isRunningInExpoGo } from 'expo';
import { Image } from 'expo-image';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { cssInterop } from 'nativewind';
import { useEffect } from 'react';
import { Platform, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { DialogHost } from '@/components/layout/dialog-host';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { restoreSession, useAuthStore } from '@/store/auth';
import { restoreColorScheme } from '@/store/theme';
import '@/store/activeWorkout/effects';
import '@/store/sync';
import '../../global.css';

cssInterop(Image, { className: 'style' });

const SCREENS = [
  { name: '(tabs)', animation: 'default' },
  { name: 'adicionar-exercicio', animation: 'slide_from_bottom' },
  { name: 'apagar-conta', animation: 'slide_from_bottom' },
  { name: 'comentarios/[id]', animation: 'slide_from_bottom' },
  { name: 'concluir-treino', animation: 'slide_from_bottom' },
  { name: 'definicoes', animation: 'default' },
  { name: 'editar-perfil', animation: 'slide_from_bottom' },
  { name: 'editar-rotina', animation: 'slide_from_bottom' },
  { name: 'exercicio/[id]', animation: 'default' },
  { name: 'historico', animation: 'default' },
  { name: 'ligacoes/[id]', animation: 'default' },
  { name: 'mudar-password', animation: 'slide_from_bottom' },
  { name: 'pedidos', animation: 'default' },
  { name: 'procurar', animation: 'default' },
  { name: 'publicacao/[id]', animation: 'default' },
  { name: 'reordenar', animation: 'slide_from_bottom' },
  { name: 'sessao/[id]', animation: 'default' },
  { name: 'utilizador/[id]', animation: 'default' },
] as const;

const LightTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#f2f1f0',
    card: '#f2f1f0',
    border: '#dbdad6',
    text: '#1b1a18',
  },
};

SplashScreen.preventAutoHideAsync();
if (!isRunningInExpoGo()) SplashScreen.setOptions({ fade: true });
const appRestored = Promise.allSettled([restoreColorScheme(), restoreSession()]);
const hideSplash = () => appRestored.finally(SplashScreen.hide);

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const status = useAuthStore((s) => s.status);

  useEffect(() => {
    if (Platform.OS === 'web') {
      document.documentElement.classList.toggle('light', colorScheme === 'light');
    }
  }, [colorScheme]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }} onLayout={hideSplash}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : LightTheme}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Protected guard={status !== 'signedOut'}>
            {SCREENS.map(({ name, animation }) => (
              <Stack.Screen key={name} name={name} options={{ animation }} />
            ))}
            <Stack.Screen
              name="treino-ativo"
              dangerouslySingular
              options={{ animation: 'slide_from_bottom', gestureEnabled: false }}
            />
          </Stack.Protected>
          <Stack.Protected guard={status === 'signedOut'}>
            <Stack.Screen name="login" />
            <Stack.Screen name="registo" />
          </Stack.Protected>
        </Stack>
        <DialogHost />
        {status === 'loading' && <View className="absolute inset-0 bg-background" />}
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
