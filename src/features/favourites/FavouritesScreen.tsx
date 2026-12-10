import { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { EmptyState } from '../../components/EmptyState';
import { TeamCard } from '../teams/components/TeamCard';
import { toggleFavourite } from './favouritesSlice';
import { useAppDispatch, useAppSelector } from '../../state/hooks';
import { colors, spacing, typography } from '../../theme';

export default function FavouritesScreen() {
  const dispatch = useAppDispatch();
  const teamsById = useAppSelector((state) => state.favourites.teams);
  const notes = useAppSelector((state) => state.favourites.notes);
  const photos = useAppSelector((state) => state.favourites.photos);
  const persistenceError = useAppSelector((state) => state.favourites.persistenceError);
  const teams = useMemo(() => Object.values(teamsById).sort((a, b) => a.name.localeCompare(b.name)), [teamsById]);

  return (
    <FlatList
      style={styles.screen}
      data={teams}
      keyExtractor={(team) => team.id}
      contentContainerStyle={[styles.content, teams.length === 0 && styles.emptyContent]}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      ListHeaderComponent={(
        <View style={styles.header}>
          <Text style={styles.title}>Your favourites</Text>
          <Text style={styles.subtitle}>The teams you follow, all in one place.</Text>
          {persistenceError ? (
            <Text accessibilityRole="alert" style={styles.error}>Changes could not be saved. Please check your device storage.</Text>
          ) : null}
        </View>
      )}
      renderItem={({ item }) => (
        <View style={styles.cardContainer}>
          <TeamCard
            team={item}
            isFavourite
            hasNote={Boolean(notes[item.id])}
            hasPhoto={Boolean(photos[item.id])}
            onPress={() => router.push({ pathname: '/team/[teamId]', params: { teamId: item.id } })}
            onToggleFavourite={() => dispatch(toggleFavourite(item))}
          />
        </View>
      )}
      ListEmptyComponent={(
        <EmptyState
          title="No favourites yet"
          message="Explore the Premier League and tap the heart on a team to save it here."
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { width: '100%', maxWidth: 640, alignSelf: 'center', padding: spacing.md, paddingBottom: spacing.xl },
  cardContainer: { width: '100%' },
  emptyContent: { flexGrow: 1 },
  header: { width: '100%', maxWidth: 600, alignSelf: 'center', paddingBottom: spacing.md },
  title: { color: colors.text, ...typography.heading },
  subtitle: { color: colors.textSecondary, ...typography.body, marginTop: spacing.xs },
  error: { color: colors.error, ...typography.caption, marginTop: spacing.sm },
  separator: { height: spacing.sm },
});
