import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { Team } from '../teams/types';

export type FavouriteState = {
  teams: Record<string, Team>;
  hydrated: boolean;
  persistenceError: boolean;
};

const initialState: FavouriteState = { teams: {}, hydrated: false, persistenceError: false };

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    favouritesHydrated(state, action: PayloadAction<Team[]>) {
      state.teams = Object.fromEntries(action.payload.map((team) => [team.id, team]));
      state.hydrated = true;
      state.persistenceError = false;
    },
    toggleFavourite(state, action: PayloadAction<Team>) {
      const id = action.payload.id;
      if (state.teams[id]) delete state.teams[id];
      else state.teams[id] = action.payload;
    },
    removeFavourite(state, action: PayloadAction<string>) {
      delete state.teams[action.payload];
    },
    clearFavourites(state) {
      state.teams = {};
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
  clearFavourites,
  favouritePersistenceFailed,
  favouritePersistenceSucceeded,
} = favouritesSlice.actions;
export default favouritesSlice.reducer;
