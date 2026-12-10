import { configureStore, createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';

import authReducer from '../features/auth/authSlice';
import favouritesReducer, {
  clearFavourites,
  favouritePersistenceFailed,
  favouritePersistenceSucceeded,
  removeFavourite,
  saveTeamNote,
  deleteTeamNote,
  toggleFavourite,
} from '../features/favourites/favouritesSlice';
import { saveFavourites } from '../features/favourites/favouritesStorage';
import type { FavouriteState } from '../features/favourites/favouritesSlice';
import { sportsApi } from '../api/sportsApi';

const favouritePersistence = createListenerMiddleware();
favouritePersistence.startListening({
  matcher: isAnyOf(toggleFavourite, removeFavourite, saveTeamNote, deleteTeamNote, clearFavourites),
  effect: async (_action, listenerApi) => {
    const favourites = (listenerApi.getState() as { favourites: FavouriteState }).favourites;
    if (!favourites.hydrated) return;
    try {
      await saveFavourites(Object.values(favourites.teams), favourites.notes);
      listenerApi.dispatch(favouritePersistenceSucceeded());
    } catch {
      listenerApi.dispatch(favouritePersistenceFailed());
    }
  },
});

export const store = configureStore({
  reducer: {
    auth: authReducer,
    favourites: favouritesReducer,
    [sportsApi.reducerPath]: sportsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(favouritePersistence.middleware).concat(sportsApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
