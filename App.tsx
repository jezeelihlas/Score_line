import { Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import WelcomeScreen from './src/screen/WelcomScreen';

export default function App() {
  const showComingSoon = (destination: string) =>
    Alert.alert(destination, 'This screen will be available as the next features are added.');

  return (
    <>
      <StatusBar style="light" />
      <WelcomeScreen
        onGetStarted={() => showComingSoon('Create your account')}
        onLogin={() => showComingSoon('Sign in')}
      />
    </>
  );
}
