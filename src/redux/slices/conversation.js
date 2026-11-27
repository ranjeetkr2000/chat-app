import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  conversations: [],
  currentConversationId: null,
};

export const conversationsSlice = createSlice({
  name: "conversation",

  initialState,

  reducers: {
    setConversations(state, action) {
      state.conversations = action.payload;
    },

    addConversation(state, action) {
      state.conversations.unshift(action.payload);
    },

    updateConversation(state, action) {
      const conversation = action.payload;

      const index = state.conversations.findIndex(
        (c) => c.id === conversation.id
      );

      if (index !== -1) {
        state.conversations[index] = {
          ...state.conversations[index],
          ...conversation,
        };
      }
    },

    setCurrentConversation(state, action) {
      state.currentConversationId = action.payload;
    },

    clearCurrentConversation(state) {
      state.currentConversationId = null;
    },

    updateParticipantReadReceipt(state, action) {
      const {
        conversationId,
        userId,
        lastReadMessage,
      } = action.payload;

      const conversation = state.conversations.find(
        (c) => c.id === conversationId
      );

      if (!conversation) return;

      const participant = conversation.participants.find(
        (p) => p.userId === userId
      );

      if (!participant) return;

      participant.lastReadMessage = lastReadMessage;
    },
  },
});

export const {
  setConversations,
  addConversation,
  updateConversation,
  setCurrentConversation,
  clearCurrentConversation,
  updateParticipantReadReceipt,
} = conversationsSlice.actions;

export default conversationsSlice.reducer;