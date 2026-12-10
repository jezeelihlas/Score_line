import { configureStore } from '@reduxjs/toolkit';

import authReducer from '../features/auth/authSlice';
import { sportsApi } from '../api/sportsApi';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [sportsApi.reducerPath]: sportsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(sportsApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
