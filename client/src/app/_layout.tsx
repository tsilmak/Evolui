import { isRunningInExpoGo } from 'expo';
import { Image } from 'expo-image';
import { DarkTheme, DefaultTheme, router, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { cssInterop } from 'nativewind';
import { useEffect } from 'react';
import { Platform, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import Ionicons from '@/components/common/ionicons';
import { DialogHost } from '@/components/layout/dialog-host';
import { WebHeader } from '@/components/layout/web-header';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { closeScreen, minimizeWorkout } from '@/lib/navigation';
import { restoreSession, useAuthStore } from '@/store/auth';
import { restoreColorScheme } from '@/store/theme';
import '@/store/activeWorkout/effects';
import '@/store/sync';
import '../../global.css';

cssInterop(Image, { className: 'style' });

const MODALS = [
  { name: 'adicionar-exercicio', title: 'Adicionar exercício' },
  { name: 'exercicio/[id]', title: '' },
  { name: 'editar-rotina', title: '' },
  { name: 'concluir-treino', title: 'Concluir treino' },
  { name: 'publicacao/[id]', title: 'Publicação' },
  { name: 'comentarios/[id]', title: 'Comentários' },
  { name: 'utilizador/[id]', title: '' },
  { name: 'historico', title: 'Histórico de treinos' },
  { name: 'procurar', title: 'Procurar' },
  { name: 'ligacoes/[id]', title: '' },
  { name: 'editar-perfil', title: 'Editar perfil' },
  { name: 'mudar-password', title: 'Mudar password' },
  { name: 'apagar-conta', title: 'Apagar conta' },
  { name: 'sessao/[id]', title: 'Treino' },
];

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

const isIOS = Platform.OS === 'ios';
const webHeader = Platform.OS === 'web' ? { header: WebHeader } : {};

SplashScreen.preventAutoHideAsync();
if (!isRunningInExpoGo()) SplashScreen.setOptions({ fade: true });
const appRestored = Promise.allSettled([restoreColorScheme(), restoreSession()]);
const hideSplash = () => appRestored.finally(SplashScreen.hide);

const openFinishWorkout = () => router.push('/concluir-treino');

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
            <Stack.Screen name="(tabs)" options={{ freezeOnBlur: true }} />
            <Stack.Screen
              name="treino-ativo"
              dangerouslySingular
              options={{
                headerShown: true,
                title: '',
                gestureEnabled: false,
                headerBackVisible: false,
                animationDuration: 120,
                animation: 'slide_from_bottom',
                ...webHeader,
                ...(!isIOS && { headerLeft: MinimizeButton, headerRight: FinishButton }),
              }}>
              {isIOS && (
                <Stack.Toolbar placement="left">
                  <Stack.Toolbar.Button
                    icon="chevron.down"
                    accessibilityLabel="Minimizar treino"
                    onPress={minimizeWorkout}
                  />
                </Stack.Toolbar>
              )}
              {isIOS && (
                <Stack.Toolbar placement="right">
                  <Stack.Toolbar.Button variant="prominent" onPress={openFinishWorkout}>
                    Concluir
                  </Stack.Toolbar.Button>
                </Stack.Toolbar>
              )}
            </Stack.Screen>
            {MODALS.map(({ name, title }) => (
              <Stack.Screen
                key={name}
                name={name}
                options={{
                  headerShown: true,
                  title,
                  presentation: 'modal',
                  ...webHeader,
                  ...(!isIOS && { headerLeft: CloseButton }),
                }}>
                {isIOS && (
                  <Stack.Toolbar placement="left">
                    <Stack.Toolbar.Button
                      icon="xmark"
                      accessibilityLabel="Fechar"
                      onPress={closeScreen}
                    />
                  </Stack.Toolbar>
                )}
              </Stack.Screen>
            ))}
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

type HeaderIconButtonProps = {
  icon: 'chevron-down' | 'close';
  label: string;
  onPress: () => void;
};

function HeaderIconButton({ icon, label, onPress }: HeaderIconButtonProps) {
  return (
    <Button variant="ghost" size="icon" accessibilityLabel={label} onPress={onPress}>
      <Ionicons name={icon} size={22} className="text-foreground" />
    </Button>
  );
}

function MinimizeButton() {
  return (
    <HeaderIconButton icon="chevron-down" label="Minimizar treino" onPress={minimizeWorkout} />
  );
}

function CloseButton() {
  return <HeaderIconButton icon="close" label="Fechar" onPress={closeScreen} />;
}

function FinishButton() {
  return (
    <Button variant="ghost" size="sm" onPress={openFinishWorkout}>
      <Text className="font-semibold text-primary">Concluir</Text>
    </Button>
  );
}
