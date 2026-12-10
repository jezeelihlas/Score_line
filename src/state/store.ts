import { configureStore } from '@reduxjs/toolkit';

import authReducer from '../features/auth/authSlice';
import favouritesReducer from '../features/favourites/favouritesSlice';
import { sportsApi } from '../api/sportsApi';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    favourites: favouritesReducer,
    [sportsApi.reducerPath]: sportsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(sportsApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
