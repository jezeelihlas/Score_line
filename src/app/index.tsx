import { Redirect } from 'expo-router';

import { useAppSelector } from '../state/hooks';

export default function IndexRoute() {
  const authenticated = useAppSelector((state) => state.auth.isAuthenticated);
  return <Redirect href={authenticated ? '/(tabs)' : '/(auth)/welcome'} />;
}
