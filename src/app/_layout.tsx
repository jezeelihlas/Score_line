import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { fetchCurrentUser, isUnauthorized, refreshSession } from '../api/authApi';
import { loadAuthSession, saveAuthSession, clearAuthSession } from '../features/auth/authStorage';
import { sessionRestored } from '../features/auth/authSlice';
import { favouritesHydrated } from '../features/favourites/favouritesSlice';
import { loadFavourites } from '../features/favourites/favouritesStorage';
import { store } from '../state/store';
import { useAppDispatch, useAppSelector } from '../state/hooks';
import { colors, spacing, typography } from '../theme';

function SessionBootstrap() {
  const dispatch = useAppDispatch();
  const { isAuthenticated, isRestoring } = useAppSelector((state) => state.auth);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    let active = true;
    const restore = async () => {
      const [session, savedFavourites] = await Promise.all([loadAuthSession(), loadFavourites()]);
      if (active) dispatch(favouritesHydrated(savedFavourites));
      if (!session) {
        if (active) dispatch(sessionRestored(null));
        return;
      }
      if (session.source === 'local') {
        if (active) dispatch(sessionRestored(session.user));
        return;
      }
      try {
        const user = await fetchCurrentUser(session.accessToken);
        if (active) dispatch(sessionRestored(user));
      } catch (error) {
        if (isUnauthorized(error)) {
          try {
            const refreshed = await refreshSession(session.refreshToken);
            const nextSession = { ...session, ...refreshed };
            const user = await fetchCurrentUser(nextSession.accessToken);
            await saveAuthSession({ ...nextSession, user });
            if (active) dispatch(sessionRestored(user));
          } catch {
            await clearAuthSession();
            if (active) dispatch(sessionRestored(null));
          }
          return;
        }
        // Allow a previously signed-in user to open the app while offline.
        if (active) dispatch(sessionRestored(session.user));
      }
    };
    void restore();
    return () => { active = false; };
  }, [dispatch]);

  useEffect(() => {
    if (isRestoring) return;
    const inAuthGroup = segments[0] === '(auth)';
    if (!isAuthenticated && !inAuthGroup) router.replace('/(auth)/welcome');
    else if (isAuthenticated && inAuthGroup) router.replace('/(tabs)');
  }, [isAuthenticated, isRestoring, router, segments]);

  if (isRestoring) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Restoring your session…</Text>
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          headerTitleStyle: { color: colors.text },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="team/[teamId]/index" options={{ title: 'Team details' }} />
        <Stack.Screen name="team/[teamId]/note" options={{ title: 'Note & photo' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <SessionBootstrap />
      </SafeAreaProvider>
    </Provider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    backgroundColor: colors.background,
  },
  loadingText: { color: colors.textSecondary, ...typography.body },
});
