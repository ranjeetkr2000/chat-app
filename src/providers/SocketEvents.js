"use client";

import { useEffect } from "react";
import { useDispatch } from "react-redux";

import socket from "@/lib/socket";

import { addMessage } from "@/redux/slices/message";

import { updateParticipantReadReceipt } from "@/redux/slices/conversation";

export default function SocketEvents({ children }) {
  const dispatch = useDispatch();

  useEffect(() => {
    const onNewMessage = (message) => {
      dispatch(addMessage(message));
    };

    const onMessagesRead = ({ conversationId, userId, lastReadMessageId }) => {
      dispatch(
        updateParticipantReadReceipt({
          conversationId,
          userId,
          lastReadMessageId,
        }),
      );
    };

    socket.on("message:new", onNewMessage);

    socket.on("messages:read", onMessagesRead);

    return () => {
      socket.off("message:new", onNewMessage);

      socket.off("messages:read", onMessagesRead);
    };
  }, [dispatch]);

  return children;
}
