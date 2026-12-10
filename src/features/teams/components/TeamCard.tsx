import { useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Team } from '../types';
import { colors, radius, spacing, typography } from '../../../theme';

type TeamCardProps = {
  team: Team;
  isFavourite: boolean;
  hasNote?: boolean;
  hasPhoto?: boolean;
  onPress: () => void;
  onToggleFavourite: () => void;
};

export function TeamCard({ team, isFavourite, hasNote = false, hasPhoto = false, onPress, onToggleFavourite }: TeamCardProps) {
  const [badgeFailed, setBadgeFailed] = useState(false);
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View ${team.name} details`}
        onPress={onPress}
        style={({ pressed }) => [styles.team, pressed && styles.pressed]}
      >
        {team.badge && !badgeFailed ? (
          <Image source={{ uri: team.badge }} style={styles.badge} resizeMode="contain" onError={() => setBadgeFailed(true)} />
        ) : (
          <View style={styles.badgeFallback}>
            <Text style={styles.fallbackLetter}>{team.name.charAt(0).toUpperCase()}</Text>
          </View>
        )}
        <View style={styles.info}>
          <Text numberOfLines={1} style={styles.name}>{team.name}</Text>
          <Text numberOfLines={1} style={styles.league}>{team.league}</Text>
          <Text numberOfLines={1} style={styles.stadium}>{team.stadium ?? 'Stadium details unavailable'}</Text>
          {hasNote || hasPhoto ? (
            <View style={styles.indicators}>
              {hasNote ? <Feather name="edit-3" size={12} color={colors.primary} /> : null}
              {hasPhoto ? <Feather name="image" size={12} color={colors.primary} /> : null}
            </View>
          ) : null}
        </View>
        <Text style={styles.chevron}>›</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={isFavourite ? `Remove ${team.name} from favourites` : `Add ${team.name} to favourites`}
        accessibilityState={{ selected: isFavourite }}
        onPress={onToggleFavourite}
        style={({ pressed }) => [styles.favourite, pressed && styles.pressed]}
      >
        <Feather
          name="heart"
          size={21}
          color={isFavourite ? colors.primary : colors.textSecondary}
          fill={isFavourite ? colors.primary : 'transparent'}
        />
      </Pressable>
    </View>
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
    paddingLeft: spacing.md,
    paddingRight: spacing.sm,
  },
  team: { flex: 1, minHeight: 104, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  pressed: { opacity: 0.78 },
  badge: { width: 56, height: 56 },
  badgeFallback: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.fallbackSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackLetter: { color: colors.primary, ...typography.heading },
  info: { flex: 1, gap: 2 },
  name: { color: colors.text, ...typography.title },
  league: { color: colors.primary, ...typography.caption },
  stadium: { color: colors.textSecondary, ...typography.caption },
  indicators: { flexDirection: 'row', gap: spacing.sm, marginTop: 2 },
  chevron: { color: colors.primary, fontSize: 28, paddingHorizontal: spacing.xs },
  favourite: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
});
