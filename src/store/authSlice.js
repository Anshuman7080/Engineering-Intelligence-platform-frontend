import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: localStorage.getItem("user")
    ? JSON.parse(localStorage.getItem("user"))
    : null,
  isAuthenticated: localStorage.getItem("isAuthenticated")
    ? JSON.parse(localStorage.getItem("isAuthenticated"))
    : false,
  token: localStorage.getItem("token")
    ? JSON.parse(localStorage.getItem("token"))
    : null,
  loading: false,
  error: null,
  initialChecked: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },

    setLoading: (state, action) => {
      state.loading = action.payload;
    },

    setUser: (state, action) => {
      state.user = action.payload;
       localStorage.setItem("user", JSON.stringify(action.payload));
    },

    setToken: (state, action) => {
      state.token = action.payload;
     localStorage.setItem("token", JSON.stringify(action.payload));
    },

    setIsAuthenticated: (state, action) => {
      state.isAuthenticated = action.payload;
      localStorage.setItem("isAuthenticated", JSON.stringify(action.payload));
    },

    setInitialChecked: (state, action) => {
      state.initialChecked = action.payload;
    },

    setError: (state, action) => {
      state.error = action.payload;
    },

    resetAuth: (state) => {
      state.user = null;
      localStorage.removeItem("user");
      state.isAuthenticated = false;
     localStorage.removeItem("isAuthenticated");
      state.token = null;
      localStorage.removeItem("token");
      state.loading = false;
      state.error = null;
      state.initialChecked = true;
    },
  },
});

export const {
  clearAuthError,
  setLoading,
  setUser,
  setToken,
  setIsAuthenticated,
  setInitialChecked,
  setError,
  resetAuth,
} = authSlice.actions;

export default authSlice.reducer;