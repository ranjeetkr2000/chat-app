import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  byConversation: {},
  loading: {},
};

export const messageSlice = createSlice({
  name: "message",

  initialState,

  reducers: {
    setMessages: (state, action) => {
      const { conversationId, messages, hasMore } = action.payload;

      state.byConversation[conversationId] = {
        messages,
        hasMore
      };
    },

    prependMessages: (state, action) => {
      const { conversationId, messages, hasMore } = action.payload;

      if (!state.byConversation[conversationId]) {
        state.byConversation[conversationId] = {
          messages: [],
          hasMore: true,
        };
      }

      state.byConversation[conversationId].messages = [
        ...state.byConversation[conversationId].messages,
        ...messages
      ];
      state.byConversation[conversationId].hasMore = hasMore;
    },

    addMessage: (state, action) => {
      const message = action.payload;
      const conversationId = message.conversationId;

      if (!state.byConversation[conversationId]) {
        state.byConversation[conversationId] = {
          messages: [],
          hasMore: true,
        };
      }

      // Prevent duplicate messages (HTTP + Socket)
      const exists = state.byConversation[conversationId].messages.some(
        (m) => m.id === message.id,
      );

      if (!exists) {
        state.byConversation[conversationId].messages.unshift(message);
      }
    },

    updateMessage: (state, action) => {
      const message = action.payload;
      const conversationId = message.conversationId;

      const messages = state.byConversation[conversationId].messages;

      if (!messages) return;

      const index = messages.findIndex(
        (m) => m.id === message.id,
      );

      if (index !== -1) {
        messages[index] = message;
      }
    },

    deleteMessage: (state, action) => {
      const { conversationId, messageId } = action.payload;

      const messages = state.byConversation[conversationId].messages;

      if (!messages) return;

      state.byConversation[conversationId].messages = messages.filter(
        (m) => m.id !== messageId,
      );
    },

    clearMessages: (state, action) => {
      delete state.byConversation[action.payload];
    },

    clearAllMessages: (state) => {
      state.byConversation = {};
    },
  },
});

export const {
  setMessages,
  prependMessages,
  addMessage,
  updateMessage,
  deleteMessage,
  clearMessages,
  clearAllMessages,
} = messageSlice.actions;

export default messageSlice.reducer;