import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  repos: [],
  activeRepoId: null,
  loading: false,
  ingesting: false,
  ingestingUrl: null,
  error: null,
};

const repoSlice = createSlice({
  name: "repos",
  initialState,
  reducers: {
    setRepos: (state, action) => {
      state.repos = action.payload;

    
      if (!state.activeRepoId && action.payload.length > 0) {
        state.activeRepoId = action.payload[0].id;
      }
    },

    addRepo: (state, action) => {
      state.repos.push(action.payload);
      state.activeRepoId = action.payload.id;
    },

    removeRepo: (state, action) => {
      state.repos = state.repos.filter((repo) => repo.id !== action.payload);

     
      if (state.repos.length > 0) {
        state.activeRepoId = state.repos[0].id;
      } else {
        state.activeRepoId = null;
      }
    },

    setActiveRepoId: (state, action) => {
      state.activeRepoId = action.payload;
    },

    clearActiveRepo: (state) => {
      state.activeRepoId = null;
    },

    setLoading: (state, action) => {
      state.loading = action.payload;
    },

    setIngesting: (state, action) => {
      state.ingesting = action.payload;
    },

    setIngestingUrl: (state, action) => {
      state.ingestingUrl = action.payload;
    },

    setRepoError: (state, action) => {
      state.error = action.payload;
    },

    clearRepoError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setRepos,
  addRepo,
  removeRepo,
  setActiveRepoId,
  clearActiveRepo,
  setLoading,
  setIngesting,
  setIngestingUrl,
  setRepoError,
  clearRepoError,
} = repoSlice.actions;

export default repoSlice.reducer;