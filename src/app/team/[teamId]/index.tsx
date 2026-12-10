import { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';

import { useGetTeamByIdQuery } from '../../../api/sportsApi';
import { AppButton } from '../../../components/AppButton';
import { EmptyState } from '../../../components/EmptyState';
import { ErrorState } from '../../../components/ErrorState';
import { LoadingState } from '../../../components/LoadingState';
import { toggleFavourite } from '../../../features/favourites/favouritesSlice';
import { useAppDispatch, useAppSelector } from '../../../state/hooks';
import { colors, radius, spacing, typography } from '../../../theme';

function errorMessage(error: unknown) {
  if (error && typeof error === 'object' && 'data' in error) {
    const data = error.data;
    if (data && typeof data === 'object' && 'message' in data && typeof data.message === 'string') {
      return data.message;
    }
  }
  return 'Check your connection and try again.';
}

export default function TeamDetailsRoute() {
  const { teamId } = useLocalSearchParams<{ teamId: string }>();
  const validId = /^\d+$/.test(teamId);
  const dispatch = useAppDispatch();
  const { data: team, error, isLoading, refetch } = useGetTeamByIdQuery(teamId, { skip: !validId });
  const isFavourite = useAppSelector((state) => Boolean(state.favourites.teams[teamId]));
  const savedNote = useAppSelector((state) => state.favourites.notes[teamId]);
  const savedPhoto = useAppSelector((state) => state.favourites.photos[teamId]);
  const [badgeFailed, setBadgeFailed] = useState(false);

  if (!validId) {
    return <EmptyState title="Team not found" message="This team link is not valid." />;
  }
  if (isLoading) return <LoadingState label="Loading team details…" />;
  if (error) return <ErrorState message={errorMessage(error)} onRetry={() => { void refetch(); }} />;
  if (!team) return <EmptyState title="Team not found" message="No details are available for this team." />;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        {team.banner ? (
          <Image source={{ uri: team.banner }} style={styles.banner} resizeMode="cover" />
        ) : null}
        <View style={styles.logoWrap}>
          {team.badge && !badgeFailed ? (
            <Image
              source={{ uri: team.badge }}
              style={styles.logo}
              resizeMode="contain"
              onError={() => setBadgeFailed(true)}
            />
          ) : (
            <Text style={styles.logoFallback}>{team.name.charAt(0).toUpperCase()}</Text>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
          accessibilityState={{ selected: isFavourite }}
          onPress={() => dispatch(toggleFavourite(team))}
          style={styles.favouriteButton}
        >
          <Feather name="heart" size={22} color={isFavourite ? colors.primary : colors.text} />
        </Pressable>
      </View>

      <Text style={styles.league}>{team.league}</Text>
      <Text style={styles.title}>{team.name}</Text>

      <View style={styles.facts}>
        <View style={styles.fact}>
          <Feather name="map-pin" size={17} color={colors.primary} />
          <View style={styles.factText}>
            <Text style={styles.factLabel}>STADIUM</Text>
            <Text style={styles.factValue}>{team.stadium ?? 'Not listed'}</Text>
          </View>
        </View>
        <View style={styles.fact}>
          <Feather name="globe" size={17} color={colors.primary} />
          <View style={styles.factText}>
            <Text style={styles.factLabel}>COUNTRY</Text>
            <Text style={styles.factValue}>{team.country ?? 'Not listed'}</Text>
          </View>
        </View>
      </View>

      {team.description ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About the team</Text>
          <Text style={styles.description}>{team.description}</Text>
        </View>
      ) : null}

      {isFavourite && savedNote ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your note</Text>
          <Text style={styles.description}>{savedNote}</Text>
          <AppButton
            label="Edit note"
            onPress={() => router.push({ pathname: '/team/[teamId]/note', params: { teamId: team.id } })}
            variant="text"
          />
        </View>
      ) : null}

      {isFavourite && savedPhoto ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your photo</Text>
          <Image source={{ uri: savedPhoto }} style={styles.savedPhoto} resizeMode="cover" accessibilityLabel={`${team.name} personal photo`} />
        </View>
      ) : null}

      {team.fanArt.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Team imagery</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.gallery}>
            {team.fanArt.map((imageUrl, index) => (
              <Image
                key={`${team.id}-fanart-${index}`}
                source={{ uri: imageUrl }}
                style={styles.fanArt}
                resizeMode="cover"
                accessibilityLabel={`${team.name} team image ${index + 1}`}
              />
            ))}
          </ScrollView>
        </View>
      ) : null}

      <View style={styles.actions}>
        <AppButton
          label={isFavourite ? (savedNote || savedPhoto ? 'Edit note & photo' : 'Add a personal note & photo') : 'Favourite this team to add a note & photo'}
          onPress={() => router.push({ pathname: '/team/[teamId]/note', params: { teamId: team.id } })}
          variant="secondary"
          disabled={!isFavourite}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { width: '100%', maxWidth: 760, alignSelf: 'center', padding: spacing.md, paddingBottom: spacing.xl },
  hero: {
    height: 230,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  banner: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
    opacity: 0.35,
  },
  logoWrap: {
    width: 116,
    height: 116,
    borderRadius: 58,
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.border,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: { width: 90, height: 90 },
  logoFallback: { color: colors.primary, ...typography.display },
  favouriteButton: {
    position: 'absolute',
    right: spacing.md,
    top: spacing.md,
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.overlay,
  },
  league: { color: colors.primary, ...typography.caption, letterSpacing: 1.2, marginTop: spacing.lg },
  title: { color: colors.text, ...typography.display, marginTop: spacing.xs },
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginTop: spacing.lg },
  fact: {
    flex: 1,
    minWidth: 170,
    minHeight: 76,
    padding: spacing.md,
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  factText: { flex: 1 },
  factLabel: { color: colors.textSecondary, fontSize: 10, letterSpacing: 1, fontWeight: '700' },
  factValue: { color: colors.text, ...typography.body, marginTop: 2 },
  section: { marginTop: spacing.xl, gap: spacing.sm },
  sectionTitle: { color: colors.text, ...typography.title },
  description: { color: colors.textSecondary, ...typography.body },
  gallery: { gap: spacing.sm },
  fanArt: { width: 240, height: 140, borderRadius: radius.md, backgroundColor: colors.surface },
  savedPhoto: { width: '100%', height: 240, borderRadius: radius.card, backgroundColor: colors.surface },
  actions: { marginTop: spacing.xl },
});
