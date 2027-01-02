import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  accessToken: null, // Stored in memory only, never localStorage
  isAuthReady: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const { user, accessToken } = action.payload;
      if (user !== undefined) state.user = user;
      if (accessToken !== undefined) state.accessToken = accessToken;
      state.isAuthReady = true;
    },
    clearCredentials: (state) => {
      state.user = null;
      state.accessToken = null;
      state.isAuthReady = true;
    },
    setAuthReady: (state) => {
      state.isAuthReady = true;
    },
  },
});

export const { setCredentials, clearCredentials, setAuthReady } =
  authSlice.actions;
export default authSlice.reducer;
