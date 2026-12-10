import { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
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
