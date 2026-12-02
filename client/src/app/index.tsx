import { Redirect } from 'expo-router';

import { useAuthStore } from '@/store/auth';

export default function Index() {
  const signedOut = useAuthStore((s) => s.status === 'signedOut');

  return <Redirect href={signedOut ? '/login' : '/home'} />;
}
