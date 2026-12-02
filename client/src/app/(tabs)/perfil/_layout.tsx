import { Stack } from 'expo-router';
import { Platform } from 'react-native';

export default function RouteLayout() {
  return (
    <Stack screenOptions={{ headerTitleAlign: 'center', headerShown: Platform.OS !== 'web' }}>
      <Stack.Screen name="index" options={{ title: 'Perfil' }} />
    </Stack>
  );
}
