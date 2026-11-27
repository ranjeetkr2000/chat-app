"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { useSelector } from "react-redux";
import InfiniteScroll from "react-infinite-scroll-component";

import socket from "@/lib/socket";

import MessageComponent from "./Message";
import { Spinner } from "../ui/spinner";

export default function MessageArea({
  messages,
  fetchOlderMessages,
  hasMore,
  conversation,
}) {
  const user = useSelector((state) => state.auth.user);

  const observerRef = useRef(null);

  const messageRefs = useRef(new Map());

  const visibleMessages = useRef(new Set());

  const lastEmittedMessageId = useRef(null);

  const me = useMemo(() => {
    if (!conversation) return null;

    return conversation.participants.find(
      (participant) => participant.userId === user.id,
    );
  }, [conversation, user.id]);

  const otherParticipant = useMemo(() => {
    if (!conversation) return null;

    return conversation.participants.find(
      (participant) => participant.userId !== user.id,
    );
  }, [conversation, user.id]);

  const emitReadReceipt = useCallback(
    (message) => {
      if (!conversation) return;

      if (lastEmittedMessageId.current === message.id) return;

      lastEmittedMessageId.current = message.id;

      socket.emit("messages:read", {
        conversationId: conversation.id,
        lastReadMessageId: message.id,
      });
    },
    [conversation],
  );

  const updateReadPointer = useCallback(() => {
    if (!conversation) return;

    if (!otherParticipant) return;

    const visibleIds = visibleMessages.current;

    const newestVisibleIncoming = messages.find((message) => {
      if (!visibleIds.has(message.id)) return false;

      if (message.senderId === user.id) return false;

      return true;
    });

    if (!newestVisibleIncoming) return;

    if (
      otherParticipant?.lastReadMessage &&
      new Date(newestVisibleIncoming.createdAt) <=
        new Date(otherParticipant.lastReadMessage.createdAt)
    ) {
      return;
    }

    emitReadReceipt(newestVisibleIncoming);
  }, [messages, user.id, conversation, otherParticipant, emitReadReceipt]);

  /**
   * Intersection callback
   */
  const handleIntersection = useCallback(
    (entries) => {
      for (const entry of entries) {
        const messageId = entry.target.dataset.messageId;

        if (!messageId) continue;

        if (entry.isIntersecting) {
          visibleMessages.current.add(messageId);
        } else {
          visibleMessages.current.delete(messageId);
        }
      }

      updateReadPointer();
    },
    [updateReadPointer],
  );

  /**
   * Create observer
   */
  useEffect(() => {
    observerRef.current = new IntersectionObserver(handleIntersection, {
      root: document.getElementById("scrollableDiv"),
      threshold: 0.7,
    });
    const messageRefVal = messageRefs.current;
    const visibleMessagesVal = visibleMessages.current;

    return () => {
      observerRef.current?.disconnect();
      messageRefVal.clear();
      visibleMessagesVal.clear();
    };
  }, [handleIntersection]);

  useEffect(() => {
    const observer = observerRef.current;

    if (!observer) return;

    observer.disconnect();

    visibleMessages.current.clear();

    for (const [, element] of messageRefs.current) {
      observer.observe(element);
    }

    return () => observer.disconnect();
  }, [messages]);

  const registerMessageRef = useCallback((messageId, node) => {
    if (!node) {
      const previous = messageRefs.current.get(messageId);

      if (previous) {
        observerRef.current?.unobserve(previous);
      }

      messageRefs.current.delete(messageId);

      return;
    }

    messageRefs.current.set(messageId, node);

    observerRef.current?.observe(node);
  }, []);

  useEffect(() => {
    if (!conversation) return;

    lastEmittedMessageId.current = otherParticipant?.lastReadMessageId ?? null;
  }, [conversation, user.id]);

  return (
    <div
      id="scrollableDiv"
      className="flex-1 overflow-auto flex flex-col-reverse p-5"
    >
      <InfiniteScroll
        dataLength={messages.length}
        next={fetchOlderMessages}
        hasMore={hasMore}
        inverse
        loader={
          <div className="flex justify-center py-2">
            <Spinner />
          </div>
        }
        scrollableTarget="scrollableDiv"
        className="flex flex-col-reverse gap-2"
      >
        {messages.map((message, index) => (
          <MessageComponent
            key={message.id}
            message={message}
            isSelf={message.senderId === user.id}
            nextMessage={messages[index + 1]}
            conversation={conversation}
            registerMessageRef={registerMessageRef}
          />
        ))}
      </InfiniteScroll>
    </div>
  );
}
