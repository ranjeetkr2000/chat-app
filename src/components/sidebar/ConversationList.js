import { useDispatch } from "react-redux";

import {
  setCurrentConversation,
} from "@/redux/slices/conversation";

import ConversationItem from "./ConversationItem";

export default function ConversationList({
  chats,
  selectedChat,
}) {
  const dispatch = useDispatch();

  if (!chats.length) {
    return (
      <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
        No conversations found
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {chats.map((chat) => (
        <ConversationItem
          key={chat.id}
          chat={chat}
          isSelected={
            selectedChat?.id === chat.id
          }
          onClick={() =>
            dispatch(
              setCurrentConversation(chat.id)
            )
          }
        />
      ))}
    </div>
  );
}