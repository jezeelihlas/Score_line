import { useMemo, useState } from 'react';
import {
  FlatList,
  ImageBackground,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';

import { useGetPremierLeagueTeamsQuery } from '../../../api/sportsApi';
import { EmptyState } from '../../../components/EmptyState';
import { ErrorState } from '../../../components/ErrorState';
import { LoadingState } from '../../../components/LoadingState';
import { useAppDispatch, useAppSelector } from '../../../state/hooks';
import { colors, radius, spacing, typography } from '../../../theme';
import { TeamCard } from '../components/TeamCard';
import type { Team } from '../types';
import { toggleFavourite } from '../../favourites/favouritesSlice';

function queryErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'data' in error) {
    const data = error.data;
    if (data && typeof data === 'object' && 'message' in data && typeof data.message === 'string') {
      return data.message;
    }
  }
  return 'Please check your connection and try again.';
}

function FeaturedTeamCard({ team, onPress }: { team: Team; onPress: () => void }) {
  const [imageFailed, setImageFailed] = useState(false);
  const imageUri = team.fanArt[0] ?? team.banner;
  const cardContent = (
    <>
      <View style={styles.featuredShade} />
      <View style={styles.featuredTopRow}>
        <View style={styles.spotlightTag}>
          <Feather name="zap" size={12} color={colors.background} />
          <Text style={styles.spotlightTagText}>LEAGUE SPOTLIGHT</Text>
        </View>
        <Feather name="arrow-up-right" size={20} color={colors.text} />
      </View>
      <View style={styles.featuredBottom}>
        <Text style={styles.featuredName} numberOfLines={1}>{team.name}</Text>
        <Text style={styles.featuredStadium} numberOfLines={1}>
          {team.stadium ?? 'Discover the club'}
        </Text>
      </View>
    </>
  );

  if (imageUri && !imageFailed) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Explore ${team.name}`}
        onPress={onPress}
        style={({ pressed }) => [styles.featuredPressable, pressed && styles.featuredPressed]}
      >
        <ImageBackground
          source={{ uri: imageUri }}
          resizeMode="cover"
          onError={() => setImageFailed(true)}
          style={styles.featuredCard}
          imageStyle={styles.featuredImage}
        >
          {cardContent}
        </ImageBackground>
      </Pressable>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Explore ${team.name}`}
      onPress={onPress}
      style={({ pressed }) => [styles.featuredCard, styles.featuredFallback, pressed && styles.featuredPressed]}
    >
      <Feather name="shield" size={38} color={colors.primary} style={styles.featuredFallbackIcon} />
      {cardContent}
    </Pressable>
  );
}

export default function HomeScreen() {
  const { data: teams = [], error, isLoading, isFetching, refetch } = useGetPremierLeagueTeamsQuery();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const favourites = useAppSelector((state) => state.favourites.teams);
  const [search, setSearch] = useState('');

  const filteredTeams = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return teams;
    return teams.filter((team) =>
      [team.name, team.league, team.stadium, team.country]
        .some((value) => value?.toLocaleLowerCase().includes(query)),
    );
  }, [search, teams]);
  const featuredTeams = useMemo(
    () => teams.filter((team) => team.fanArt.length > 0 || team.banner).slice(0, 6),
    [teams],
  );

  if (isLoading) return <LoadingState label="Finding your teams…" />;
  if (error && teams.length === 0) {
    return <ErrorState message={queryErrorMessage(error)} onRetry={() => { void refetch(); }} />;
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={filteredTeams}
        keyExtractor={(team) => team.id}
        renderItem={({ item }) => (
          <View style={styles.cardContainer}>
            <TeamCard
              team={item}
              isFavourite={Boolean(favourites[item.id])}
              onPress={() => router.push({ pathname: '/team/[teamId]', params: { teamId: item.id } })}
              onToggleFavourite={() => dispatch(toggleFavourite(item))}
            />
          </View>
        )}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={(
          <View style={styles.header}>
            <Text style={styles.brand}>SCORELINE</Text>
            <Text style={styles.greeting}>Good to see you, {user?.firstName || user?.username || 'fan'}.</Text>
            <Text style={styles.subtitle}>Find your next favourite.</Text>
            {!search.trim() && featuredTeams.length > 0 ? (
              <View style={styles.featuredSection}>
                <View style={styles.featuredHeadingRow}>
                  <Text style={styles.featuredHeading}>Matchday mood</Text>
                  <Text style={styles.swipeHint}>Swipe to explore</Text>
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.featuredList}>
                  {featuredTeams.map((team) => (
                    <FeaturedTeamCard
                      key={team.id}
                      team={team}
                      onPress={() => router.push({ pathname: '/team/[teamId]', params: { teamId: team.id } })}
                    />
                  ))}
                </ScrollView>
              </View>
            ) : null}
            <View style={styles.searchBox}>
              <Feather name="search" size={18} color={colors.textSecondary} />
              <TextInput
                accessibilityLabel="Search teams"
                value={search}
                onChangeText={setSearch}
                placeholder="Search teams, stadiums…"
                placeholderTextColor={colors.textSecondary}
                autoCapitalize="none"
                returnKeyType="search"
                style={styles.searchInput}
              />
              {search ? (
                <Pressable
                  onPress={() => setSearch('')}
                  accessibilityRole="button"
                  accessibilityLabel="Clear team search"
                  style={styles.clearButton}
                >
                  <Text style={styles.clear}>Clear</Text>
                </Pressable>
              ) : null}
            </View>
            <View style={styles.sectionRow}>
              <Text style={styles.sectionTitle}>English Premier League</Text>
              <Text style={styles.count}>{filteredTeams.length} teams</Text>
            </View>
            <Text style={styles.limitNote}>Team results depend on TheSportsDB’s public API tier.</Text>
            {error ? <Text style={styles.staleError}>Refresh failed. Showing previously loaded results.</Text> : null}
          </View>
        )}
        ListEmptyComponent={(
          <EmptyState
            title={search ? 'No teams found' : 'No teams available'}
            message={search ? 'Try another team or stadium name.' : 'The league list is empty right now. Pull down to refresh.'}
          />
        )}
        refreshControl={(
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={() => { void refetch(); }}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  listContent: { paddingHorizontal: spacing.md, paddingBottom: spacing.xl },
  cardContainer: { width: '100%', maxWidth: 600, alignSelf: 'center' },
  header: { width: '100%', maxWidth: 600, alignSelf: 'center', paddingTop: spacing.md, paddingBottom: spacing.md },
  brand: { color: colors.primary, ...typography.caption, letterSpacing: 2 },
  greeting: { color: colors.text, ...typography.heading, marginTop: spacing.md },
  subtitle: { color: colors.textSecondary, ...typography.body, marginTop: spacing.xs },
  featuredSection: { marginTop: spacing.lg },
  featuredHeadingRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: spacing.sm },
  featuredHeading: { color: colors.text, ...typography.title },
  swipeHint: { color: colors.textSecondary, ...typography.caption },
  featuredList: { gap: spacing.sm, paddingRight: spacing.md },
  featuredPressable: { borderRadius: radius.card },
  featuredCard: {
    width: 292,
    height: 174,
    overflow: 'hidden',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.heroLine,
    borderRadius: radius.card,
    backgroundColor: colors.surfaceRaised,
  },
  featuredImage: { borderRadius: radius.card },
  featuredPressed: { opacity: 0.84, transform: [{ scale: 0.99 }] },
  featuredFallback: { backgroundColor: colors.heroGlow },
  featuredFallbackIcon: { position: 'absolute', right: spacing.md, bottom: spacing.xl, opacity: 0.55 },
  featuredShade: { ...StyleSheet.absoluteFill, backgroundColor: colors.overlay },
  featuredTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  spotlightTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  spotlightTagText: { color: colors.background, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  featuredBottom: { gap: spacing.xs },
  featuredName: { color: colors.text, fontSize: 22, fontWeight: '800' },
  featuredStadium: { color: colors.text, ...typography.caption, opacity: 0.9 },
  searchBox: {
    minHeight: 50,
    marginTop: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  searchInput: { color: colors.text, ...typography.body, flex: 1, minHeight: 48 },
  clear: { color: colors.primary, ...typography.caption, padding: spacing.xs },
  clearButton: { minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center' },
  sectionRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: spacing.lg },
  sectionTitle: { color: colors.text, ...typography.title },
  count: { color: colors.textSecondary, ...typography.caption },
  limitNote: { color: colors.textSecondary, ...typography.caption, marginTop: spacing.xs },
  staleError: { color: colors.error, ...typography.caption, marginTop: spacing.sm },
  separator: { height: spacing.sm },
});
