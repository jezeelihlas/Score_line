import { useState } from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';

import { getErrorMessage, register } from '../../api/authApi';
import RegistrationScreen from '../../screen/RegistrationScreen';
import type { RegistrationValues } from '../../utils/validators';

export default function RegisterRoute() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  const submit = async (values: RegistrationValues) => {
    setLoading(true);
    setError(undefined);
    try {
      await register(values);
      Alert.alert(
        'Account request complete',
        'Registration is simulated by DummyJSON and does not create a permanent sign-in account. Sign in with a supported demo user.',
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
