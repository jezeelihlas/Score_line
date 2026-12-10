import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Team } from '../types';
import { colors, radius, spacing, typography } from '../../../theme';

export function TeamCard({ team, onPress }: { team: Team; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`View ${team.name} details`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      {team.badge ? (
        <Image source={{ uri: team.badge }} style={styles.badge} resizeMode="contain" />
      ) : (
        <View style={styles.badgeFallback}>
          <Text style={styles.fallbackLetter}>{team.name.charAt(0).toUpperCase()}</Text>
        </View>
      )}
      <View style={styles.info}>
        <Text numberOfLines={1} style={styles.name}>{team.name}</Text>
        <Text numberOfLines={1} style={styles.league}>{team.league}</Text>
        <Text numberOfLines={1} style={styles.stadium}>{team.stadium ?? 'Stadium details unavailable'}</Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 112,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.md,
    gap: spacing.md,
  },
  pressed: { opacity: 0.82 },
  badge: { width: 60, height: 60 },
  badgeFallback: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#3B3424',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackLetter: { color: colors.primary, ...typography.heading },
  info: { flex: 1, gap: 2 },
  name: { color: colors.text, ...typography.title },
  league: { color: colors.primary, ...typography.caption },
  stadium: { color: colors.textSecondary, ...typography.caption },
  chevron: { color: colors.primary, fontSize: 28, paddingHorizontal: spacing.xs },
});
