import { router } from 'expo-router';

import WelcomeScreen from '../../screen/WelcomScreen';

export default function WelcomeRoute() {
  return (
    <WelcomeScreen
      onGetStarted={() => router.push('/(auth)/register')}
      onLogin={() => router.push('/(auth)/login')}
    />
  );
}
