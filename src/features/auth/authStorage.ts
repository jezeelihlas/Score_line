import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

import type { AuthSession } from '../../api/authApi';

const SESSION_KEY = 'scoreline.auth.session.v1';

function webStorage(): Storage | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export async function saveAuthSession(session: AuthSession): Promise<void> {
  const serialized = JSON.stringify(session);
  const browserSession = webStorage();
  if (Platform.OS === 'web') {
    if (!browserSession) throw new Error('Browser session storage is unavailable.');
    browserSession.setItem(SESSION_KEY, serialized);
    return;
  }
  await SecureStore.setItemAsync(SESSION_KEY, serialized);
}

export async function loadAuthSession(): Promise<AuthSession | null> {
  try {
    const browserSession = webStorage();
    const serialized = Platform.OS === 'web'
      ? browserSession?.getItem(SESSION_KEY) ?? null
      : await SecureStore.getItemAsync(SESSION_KEY);
    if (!serialized) return null;
    const parsed = JSON.parse(serialized) as Partial<AuthSession>;
    if (!parsed.user ||
      typeof parsed.user.id !== 'number' ||
      typeof parsed.user.username !== 'string'
    ) {
      await clearAuthSession();
      return null;
    }
    if (parsed.source === 'local') {
      return {
        source: 'local',
        accessToken: '',
        refreshToken: '',
        user: parsed.user,
      };
    }
    if (
      typeof parsed.accessToken !== 'string' ||
      typeof parsed.refreshToken !== 'string'
    ) {
      await clearAuthSession();
      return null;
    }
    return { ...parsed, source: 'dummyjson' } as AuthSession;
  } catch {
    await clearAuthSession();
    return null;
  }
}

export async function clearAuthSession(): Promise<void> {
  const browserSession = webStorage();
  if (Platform.OS === 'web') {
    browserSession?.removeItem(SESSION_KEY);
    return;
  }
  await SecureStore.deleteItemAsync(SESSION_KEY);
}
