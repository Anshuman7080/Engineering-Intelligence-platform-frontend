import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import repoReducer from "./repoSlice";
import chatReducer from "./chatSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    repos: repoReducer,
    chat: chatReducer,
  },
});

export default store;
