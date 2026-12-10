import AsyncStorage from '@react-native-async-storage/async-storage';

import type { FavouritesHydration } from './favouritesSlice';
import type { Team } from '../teams/types';

const STORAGE_KEY = 'scoreline.favourites.v1';
let writeQueue: Promise<void> = Promise.resolve();

function normalizeStoredTeam(value: unknown): Team | null {
  if (!value || typeof value !== 'object') return null;
  const team = value as Record<string, unknown>;
  if (typeof team.id !== 'string' || typeof team.name !== 'string' || typeof team.league !== 'string') return null;
  const optionalString = (key: string) => typeof team[key] === 'string' ? team[key] as string : undefined;
  return {
    id: team.id,
    name: team.name,
    league: team.league,
    badge: optionalString('badge'),
    stadium: optionalString('stadium'),
    country: optionalString('country'),
    description: optionalString('description'),
    banner: optionalString('banner'),
    fanArt: Array.isArray(team.fanArt) ? team.fanArt.filter((image): image is string => typeof image === 'string') : [],
  };
}

function normalizeStringMap(value: unknown, teams: Team[], maxLength: number): Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const teamIds = new Set(teams.map((team) => team.id));
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>)
      .filter(([teamId, note]) => teamIds.has(teamId) && typeof note === 'string' && note.trim().length > 0)
      .map(([teamId, entry]) => [teamId, (entry as string).trim().slice(0, maxLength)]),
  );
}

export async function loadFavourites(): Promise<FavouritesHydration> {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (!stored) return { teams: [], notes: {}, photos: {} };
    const parsed: unknown = JSON.parse(stored);
    // Migrate the original v1 array format to the envelope used for notes and photos.
    const rawTeams = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object' && 'teams' in parsed && Array.isArray(parsed.teams)
        ? parsed.teams
        : null;
    if (!rawTeams) throw new Error('Invalid favourites data.');
    const unique = new Map<string, Team>();
    for (const entry of rawTeams) {
      const team = normalizeStoredTeam(entry);
      if (team) unique.set(team.id, team);
    }
    const teams = [...unique.values()];
    const notes = Array.isArray(parsed) ? {} : normalizeStringMap((parsed as { notes?: unknown }).notes, teams, 500);
    const photos = Array.isArray(parsed) ? {} : normalizeStringMap((parsed as { photos?: unknown }).photos, teams, 4096);
    return { teams, notes, photos };
  } catch {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch {
      // A later write can recover from an unavailable/corrupted storage entry.
    }
    return { teams: [], notes: {}, photos: {} };
  }
}

/** Queue writes so rapid favourite taps cannot leave an older snapshot on disk. */
export function saveFavourites(
  teams: Team[],
  notes: Record<string, string>,
  photos: Record<string, string>,
): Promise<void> {
  const snapshot = JSON.stringify({ version: 3, teams, notes, photos });
  writeQueue = writeQueue
    .catch(() => undefined)
    .then(() => AsyncStorage.setItem(STORAGE_KEY, snapshot));
  return writeQueue;
}
