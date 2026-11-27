import { configureStore } from "@reduxjs/toolkit";

import authReducer from "../redux/slices/auth";
import messageReducer from "../redux/slices/message";
import conversationReducer from "../redux/slices/conversation";

export const makeStore = () => {
  return configureStore({
    reducer: {
      auth: authReducer,
      message: messageReducer,
      conversation: conversationReducer,
    },
  });
};