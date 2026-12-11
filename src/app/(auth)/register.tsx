import { useState } from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';

import { getErrorMessage } from '../../api/authApi';
import { registerAccount } from '../../features/auth/authService';
import RegistrationScreen from '../../screen/RegistrationScreen';
import type { RegistrationValues } from '../../utils/validators';

export default function RegisterRoute() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  const submit = async (values: RegistrationValues) => {
    setLoading(true);
    setError(undefined);
    try {
      await registerAccount(values);
      Alert.alert(
        'Account created',
        'Your account is saved on this device. Sign in with your new username and password. It will not sync to other devices.',
      );
      router.replace('/(auth)/login');
    } catch (cause) {
      setError(getErrorMessage(cause));
    } finally {
      setLoading(false);
    }
  };

  return (
    <RegistrationScreen
      onSubmit={(values) => void submit(values)}
      onLogin={() => router.replace('/(auth)/login')}
      onBack={() => router.back()}
      loading={loading}
      apiError={error}
    />
  );
}
