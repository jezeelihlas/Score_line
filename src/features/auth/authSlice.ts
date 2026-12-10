import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { AuthUser } from '../../api/authApi';

type AuthState = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isRestoring: boolean;
};

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isRestoring: true,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionRestored(state, action: PayloadAction<AuthUser | null>) {
      state.user = action.payload;
      state.isAuthenticated = action.payload !== null;
      state.isRestoring = false;
    },
    loginSucceeded(state, action: PayloadAction<AuthUser>) {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.isRestoring = false;
    },
    loggedOut(state) {
      state.user = null;
      state.isAuthenticated = false;
      state.isRestoring = false;
    },
  },
});

export const { sessionRestored, loginSucceeded, loggedOut } = authSlice.actions;
export default authSlice.reducer;
