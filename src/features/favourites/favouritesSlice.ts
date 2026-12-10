import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { Team } from '../teams/types';

export type FavouriteState = {
  teams: Record<string, Team>;
  notes: Record<string, string>;
  photos: Record<string, string>;
  hydrated: boolean;
  persistenceError: boolean;
};

export type FavouritesHydration = {
  teams: Team[];
  notes: Record<string, string>;
  photos: Record<string, string>;
};

const initialState: FavouriteState = { teams: {}, notes: {}, photos: {}, hydrated: false, persistenceError: false };

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    favouritesHydrated(state, action: PayloadAction<FavouritesHydration>) {
      state.teams = Object.fromEntries(action.payload.teams.map((team) => [team.id, team]));
      state.notes = Object.fromEntries(
        Object.entries(action.payload.notes).filter(([teamId]) => Boolean(state.teams[teamId])),
      );
      state.photos = Object.fromEntries(
        Object.entries(action.payload.photos).filter(([teamId]) => Boolean(state.teams[teamId])),
      );
      state.hydrated = true;
      state.persistenceError = false;
    },
    toggleFavourite(state, action: PayloadAction<Team>) {
      const id = action.payload.id;
      if (state.teams[id]) {
        delete state.teams[id];
        delete state.notes[id];
        delete state.photos[id];
      }
      else state.teams[id] = action.payload;
    },
    removeFavourite(state, action: PayloadAction<string>) {
      delete state.teams[action.payload];
      delete state.notes[action.payload];
      delete state.photos[action.payload];
    },
    saveTeamNote(state, action: PayloadAction<{ teamId: string; note: string }>) {
      if (!state.teams[action.payload.teamId]) return;
      const note = action.payload.note.trim();
      if (note) state.notes[action.payload.teamId] = note;
      else delete state.notes[action.payload.teamId];
    },
    deleteTeamNote(state, action: PayloadAction<string>) {
      delete state.notes[action.payload];
    },
    saveTeamPhoto(state, action: PayloadAction<{ teamId: string; photoUri: string }>) {
      if (!state.teams[action.payload.teamId]) return;
      state.photos[action.payload.teamId] = action.payload.photoUri;
    },
    deleteTeamPhoto(state, action: PayloadAction<string>) {
      delete state.photos[action.payload];
    },
    clearFavourites(state) {
      state.teams = {};
      state.notes = {};
      state.photos = {};
    },
    favouritePersistenceFailed(state) {
      state.persistenceError = true;
    },
    favouritePersistenceSucceeded(state) {
      state.persistenceError = false;
    },
  },
});

export const {
  favouritesHydrated,
  toggleFavourite,
  removeFavourite,
  saveTeamNote,
  deleteTeamNote,
  saveTeamPhoto,
  deleteTeamPhoto,
  clearFavourites,
  favouritePersistenceFailed,
  favouritePersistenceSucceeded,
} = favouritesSlice.actions;
export default favouritesSlice.reducer;
