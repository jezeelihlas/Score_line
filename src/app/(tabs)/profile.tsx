import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';

import { AppButton } from '../../components/AppButton';
import { clearAuthSession } from '../../features/auth/authStorage';
import { loggedOut } from '../../features/auth/authSlice';
import { saveFavourites } from '../../features/favourites/favouritesStorage';
import { useAppDispatch, useAppSelector } from '../../state/hooks';
import { colors, radius, spacing, typography } from '../../theme';

export default function ProfileRoute() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const teams = useAppSelector((state) => state.favourites.teams);
  const notes = useAppSelector((state) => state.favourites.notes);
  const photos = useAppSelector((state) => state.favourites.photos);
  const logout = async () => {
    await saveFavourites(Object.values(teams), notes, photos);
    await clearAuthSession();
    dispatch(loggedOut());
    router.replace('/(auth)/welcome');
  };

  return (
    <View style={styles.container}>
      <View style={styles.avatar}>
        <Feather name="user" size={32} color={colors.primary} />
      </View>
      <Text style={styles.name}>{user ? `${user.firstName} ${user.lastName}`.trim() || user.username : 'Scoreline user'}</Text>
      <Text style={styles.username}>@{user?.username ?? ''}</Text>
      {user?.email ? <Text style={styles.email}>{user.email}</Text> : null}

      <View style={styles.appInfo}>
        <Text style={styles.infoTitle}>About Scoreline</Text>
        <Text style={styles.infoText}>Discover. Follow. Favourite.</Text>
        <Text style={styles.infoText}>Your personal space for sports teams, memories and matchday notes.</Text>
      </View>
      <AppButton label="Log Out" variant="secondary" onPress={() => void logout()} icon={<Feather name="log-out" size={18} color={colors.text} />} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    padding: spacing.lg,
    backgroundColor: colors.background,
    alignItems: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  name: { color: colors.text, ...typography.heading, textAlign: 'center', marginTop: spacing.md },
  username: { color: colors.primary, ...typography.body, marginTop: spacing.xs },
  email: { color: colors.textSecondary, ...typography.caption, marginTop: spacing.xs },
  appInfo: {
    width: '100%',
    padding: spacing.md,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    marginTop: spacing.xl,
    gap: spacing.xs,
  },
  infoTitle: { color: colors.text, ...typography.title },
  infoText: { color: colors.textSecondary, ...typography.caption },
});
