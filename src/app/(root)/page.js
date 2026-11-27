"use client";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import dayjs from "dayjs";

import api from "@/lib/axios";

import Sidebar from "@/components/sidebar/Sidebar";
import ChatArea from "@/components/chat/ChatArea";

import { setConversations } from "@/redux/slices/conversation";

export default function Home() {
  const dispatch = useDispatch();

  const [search, setSearch] = useState("");

  const conversations = useSelector(
    (state) => state.conversation.conversations,
  );

  const currentConversationId = useSelector(
    (state) => state.conversation.currentConversationId,
  );

  const selectedChat = conversations.find(
    (conversation) => conversation.id === currentConversationId,
  );

  useEffect(() => {
    async function fetchConversations() {
      try {
        const res = await api.get("conversations");

        const chats = res.data.data.map((conversation) => {
          const name = conversation.isGroup
            ? conversation.groupName
            : conversation.otherUser?.name;

          const avatar = conversation.isGroup
            ? conversation.groupAvatar
            : conversation.otherUser?.avatar;

          return {
            ...conversation,
            name,
            avatar,
            lastMessage: conversation.latestMessage?.content,
            time: conversation.latestMessage?.createdAt
              ? dayjs(conversation.latestMessage.createdAt).format(
                  "DD MMM YYYY",
                )
              : "",
            unread: 1,
            online: true,
          };
        });

        dispatch(setConversations(chats));
      } catch (err) {
        console.error(err);
      }
    }

    fetchConversations();
  }, [dispatch]);

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar chats={conversations} search={search} setSearch={setSearch} />

      <ChatArea selectedChat={selectedChat} />
    </div>
  );
}
