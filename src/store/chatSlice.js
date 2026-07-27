import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  conversations: [],
  conversationCache:{},
  conversationsByRepo: {},
  activeConversationId: null,
  activeConversation: null,
  loadingConversations: false,
  loadingActiveConversation: false,
  aiResponding: false,
  error: null,
};

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    setConversations: (state, action) => {
      state.conversations = action.payload;
    },

    setActiveConversationId: (state, action) => {
      state.activeConversationId = action.payload;
    },

    setActiveConversation: (state, action) => {
    const conversation = action.payload;

   
    state.conversationCache[conversation.id] = conversation;

   
    state.activeConversation = state.conversationCache[conversation.id];

    state.activeConversationId = conversation.id;
},

    clearActiveConversation: (state) => {
      state.activeConversationId = null;
      state.activeConversation = null;
    },

    appendUserMessage: (state, action) => {
      if (state.activeConversation) {
        state.activeConversation.messages.push({
          role: "user",
          content: action.payload,
        });
      } else {
        state.activeConversation = {
          id: "temp",
          repository_id: "",
          title: "New Conversation",
          messages: [
            {
              role: "user",
              content: action.payload,
            },
          ],
        };
      }
    },

    appendAiMessage: (state, action) => {
  if (!state.activeConversation) return;

  const { conversation_id, answer } = action.payload;

  if (state.activeConversation.id === "temp") {
    state.activeConversation.id = conversation_id;
    state.activeConversationId = conversation_id;
  }

  state.activeConversation.messages.push({
    role: "assistant",
    content: answer,
  });

  state.conversationCache[state.activeConversation.id] =
    state.activeConversation;
},

    setLoadingConversations: (state, action) => {
      state.loadingConversations = action.payload;
    },

    setLoadingActiveConversation: (state, action) => {
      state.loadingActiveConversation = action.payload;
    },

    setConversationsForRepo: (state, action) => {
    const { repositoryId, conversations } = action.payload;

    state.conversationsByRepo[repositoryId] = conversations;

   
    state.conversations = conversations;
},

    setCurrentRepoConversations: (state, action) => {
        const repositoryId = action.payload;

        state.conversations =
            state.conversationsByRepo[repositoryId] || [];
    },

    setAiResponding: (state, action) => {
      state.aiResponding = action.payload;
    },

    setChatError: (state, action) => {
      state.error = action.payload;
    },

    clearChatError: (state) => {
      state.error = null;
    },

    removeConversation: (state, action) => {
      state.conversations = state.conversations.filter(
        (c) => c.id !== action.payload
      );

      if (state.activeConversationId === action.payload) {
        state.activeConversationId = null;
        state.activeConversation = null;
      }

      Object.keys(state.conversationsByRepo).forEach((repoId) => {
         state.conversationsByRepo[repoId] =
        state.conversationsByRepo[repoId].filter(
            c => c.id !== action.payload
        );
         });
    },
    clearConversationCacheForRepo: (state, action) => {
    const repositoryId = action.payload;

    delete state.conversationsByRepo[repositoryId];

   
    if (
        state.conversations.length > 0 &&
        state.conversationsByRepo[repositoryId] === undefined
    ) {
        state.conversations = [];
    }
},
  },
});

export const {
  setConversations,
  setActiveConversationId,
  setActiveConversation,
  clearActiveConversation,
  appendUserMessage,
  setLoadingConversations,
  setLoadingActiveConversation,
  clearConversationCacheForRepo,
  setCurrentRepoConversations,
  setConversationsForRepo,
  setAiResponding,
  setChatError,
  clearChatError,
  appendAiMessage,
  removeConversation,
} = chatSlice.actions;

export default chatSlice.reducer;