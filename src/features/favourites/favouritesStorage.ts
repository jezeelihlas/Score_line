import AsyncStorage from '@react-native-async-storage/async-storage';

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

export async function loadFavourites(): Promise<Team[]> {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) throw new Error('Invalid favourites data.');
    const unique = new Map<string, Team>();
    for (const entry of parsed) {
      const team = normalizeStoredTeam(entry);
      if (team) unique.set(team.id, team);
    }
    return [...unique.values()];
  } catch {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch {
      // A later write can recover from an unavailable/corrupted storage entry.
    }
    return [];
  }
}

/** Queue writes so rapid favourite taps cannot leave an older snapshot on disk. */
export function saveFavourites(teams: Team[]): Promise<void> {
  const snapshot = JSON.stringify(teams);
  writeQueue = writeQueue
    .catch(() => undefined)
    .then(() => AsyncStorage.setItem(STORAGE_KEY, snapshot));
  return writeQueue;
}
