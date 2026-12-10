import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { Team } from '../teams/types';

export type FavouriteState = {
  teams: Record<string, Team>;
};

const initialState: FavouriteState = { teams: {} };

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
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
  },
});

export const { toggleFavourite, removeFavourite, clearFavourites } = favouritesSlice.actions;
export default favouritesSlice.reducer;
