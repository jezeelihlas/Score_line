import { useState } from 'react';
import { router } from 'expo-router';

import { getErrorMessage } from '../../api/authApi';
import { signIn } from '../../features/auth/authService';
import LoginScreen from '../../screen/LoginScreen';
import { useAppDispatch } from '../../state/hooks';
import { loginSucceeded } from '../../features/auth/authSlice';
import { saveAuthSession } from '../../features/auth/authStorage';
import type { LoginValues } from '../../utils/validators';

export default function LoginRoute() {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  const submit = async (values: LoginValues) => {
    setLoading(true);
    setError(undefined);
    try {
      const session = await signIn(values);
      await saveAuthSession(session);
      dispatch(loginSucceeded(session.user));
      router.replace('/(tabs)');
    } catch (cause) {
      setError(getErrorMessage(cause));
    } finally {
      setLoading(false);
    }
  };

  return (
    <LoginScreen
      onSubmit={(values) => void submit(values)}
      onRegister={() => router.push('/(auth)/register')}
      onBack={() => router.replace('/(auth)/welcome')}
      loading={loading}
      apiError={error}
    />
  );
}
