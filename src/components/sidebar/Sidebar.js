import { useState } from "react";

import { useSelector } from "react-redux";

import ConversationList from "./ConversationList";
import ConversationsSearchBar from "./ConversationsSearchBar";
import SearchResults from "./SearchResults";
import SidebarHeader from "./SidebarHeader";

export default function Sidebar({
  chats,
  search,
  setSearch,
}) {
  const [mode, setMode] = useState("default");

  const currentConversationId = useSelector(
    (state) => state.conversation.currentConversationId
  );

  const selectedChat = chats.find(
    (chat) => chat.id === currentConversationId
  );

  const onSearchChange = (value) => {
    setSearch(value);
    setMode(value ? "search" : "default");
  };

  return (
    <div className="w-full max-w-sm border-r flex flex-col">
      <SidebarHeader />

      <ConversationsSearchBar
        search={search}
        onSearchChange={onSearchChange}
        mode={mode}
      />

      {mode === "search" && (
        <SearchResults
          query={search}
          selectedChat={selectedChat}
        />
      )}

      {mode === "default" && (
        <ConversationList
          chats={chats}
          selectedChat={selectedChat}
        />
      )}
    </div>
  );
}