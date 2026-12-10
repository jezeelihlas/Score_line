import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';

import { fetchCurrentUser, getErrorMessage, isUnauthorized, login, refreshSession, register } from './src/api/authApi';
import { store } from './src/state/store';
import { useAppDispatch, useAppSelector } from './src/state/hooks';
import { clearAuthSession, loadAuthSession, saveAuthSession } from './src/features/auth/authStorage';
import { loggedOut, loginSucceeded, sessionRestored } from './src/features/auth/authSlice';
import { AppButton } from './src/components/AppButton';
import LoginScreen from './src/screen/LoginScreen';
import RegistrationScreen from './src/screen/RegistrationScreen';
import WelcomeScreen from './src/screen/WelcomScreen';
import { colors, spacing, typography } from './src/theme';
import type { LoginValues, RegistrationValues } from './src/utils/validators';

type AuthRoute = 'welcome' | 'login' | 'register';

function AppContent() {
  const dispatch = useAppDispatch();
  const { user, isAuthenticated, isRestoring } = useAppSelector((state) => state.auth);
  const [route, setRoute] = useState<AuthRoute>('welcome');
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string>();

  useEffect(() => {
    let active = true;
    const restore = async () => {
      const session = await loadAuthSession();
      if (!session) {
        if (active) dispatch(sessionRestored(null));
        return;
      }

      try {
        const restoredUser = await fetchCurrentUser(session.accessToken);
        if (active) dispatch(sessionRestored(restoredUser));
        return;
      } catch (error) {
        if (isUnauthorized(error)) {
          try {
            const refreshed = await refreshSession(session.refreshToken);
            const refreshedSession = { ...session, ...refreshed };
            const restoredUser = await fetchCurrentUser(refreshedSession.accessToken);
            await saveAuthSession({ ...refreshedSession, user: restoredUser });
            if (active) dispatch(sessionRestored(restoredUser));
            return;
          } catch {
            await clearAuthSession();
            if (active) dispatch(sessionRestored(null));
            return;
          }
        }
        // Keep the saved profile available when offline; API requests can retry later.
        if (active) dispatch(sessionRestored(session.user));
      }
    };
    void restore();
    return () => { active = false; };
  }, [dispatch]);

  const submitLogin = async (values: LoginValues) => {
    setLoading(true);
    setApiError(undefined);
    try {
      const session = await login(values);
      await saveAuthSession(session);
      dispatch(loginSucceeded(session.user));
    } catch (error) {
      setApiError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const submitRegistration = async (values: RegistrationValues) => {
    setLoading(true);
    setApiError(undefined);
    try {
      await register(values);
      Alert.alert(
        'Account request complete',
        'Registration is simulated by DummyJSON and does not create a permanent sign-in account. Sign in with a supported demo user.',
      );
      setRoute('login');
    } catch (error) {
      setApiError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await clearAuthSession();
    dispatch(loggedOut());
    setRoute('welcome');
  };

  if (isRestoring) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={colors.primary} size="large" />
        <Text style={styles.muted}>Restoring your session…</Text>
      </View>
    );
  }

  if (isAuthenticated && user) {
    return (
      <View style={styles.centered}>
        <Text style={styles.logo}>SCORELINE</Text>
        <Text style={styles.greeting}>Welcome, {user.firstName || user.username}</Text>
        <Text style={styles.muted}>Authentication is ready. Your discovery screens are coming next.</Text>
        <View style={styles.logout}>
          <AppButton label="Log Out" variant="secondary" onPress={() => void logout()} />
        </View>
      </View>
    );
  }

  if (route === 'login') {
    return <LoginScreen onSubmit={(values) => void submitLogin(values)} onRegister={() => { setApiError(undefined); setRoute('register'); }} onBack={() => setRoute('welcome')} loading={loading} apiError={apiError} />;
  }
  if (route === 'register') {
    return <RegistrationScreen onSubmit={(values) => void submitRegistration(values)} onLogin={() => { setApiError(undefined); setRoute('login'); }} onBack={() => setRoute('login')} loading={loading} apiError={apiError} />;
  }
  return <WelcomeScreen onGetStarted={() => { setApiError(undefined); setRoute('register'); }} onLogin={() => { setApiError(undefined); setRoute('login'); }} />;
}

export default function App() {
  return (
    <Provider store={store}>
      <StatusBar style="light" />
      <AppContent />
    </Provider>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  logo: { color: colors.primary, ...typography.title, letterSpacing: 2.4 },
  greeting: { color: colors.text, ...typography.heading, textAlign: 'center' },
  muted: { color: colors.textSecondary, ...typography.body, textAlign: 'center' },
  logout: { width: '100%', maxWidth: 320, marginTop: spacing.md },
});
