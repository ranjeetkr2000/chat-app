import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import {
  Message,
  MessageAvatar,
  MessageContent,
} from "@/components/ui/message";
import { Check, CheckCheck } from "lucide-react";
import { useMemo } from "react";
import { useSelector } from "react-redux";

const getTime = (date) => {
  const d = new Date(date);

  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");

  return `${hours}:${minutes}`;
};

function shouldShowAvatar(current, older) {
  if (!older) return true;
  if (current.senderId !== older.senderId) return true;

  return false;
}

export default function MessageComponent({
  message,
  isSelf,
  nextMessage,
  conversation,
  registerMessageRef,
}) {
  const currentUser = useSelector((state) => state.auth.user);

  const align = isSelf ? "end" : "";
  const variant = isSelf ? "" : "muted";

  const otherParticipant = useMemo(() => {
    if (!conversation) return null;

    return conversation.participants.find(
      (participant) => participant.userId !== currentUser.id,
    );
  }, [conversation, currentUser.id]);

  const isRead = useMemo(() => {
    if (!isSelf) return false;

    if (!otherParticipant?.lastReadMessage) return false;

    return (
      new Date(message.createdAt) <=
      new Date(otherParticipant.lastReadMessage.createdAt)
    );
  }, [isSelf, message.createdAt, otherParticipant]);

  return (
    <div
      ref={(node) => registerMessageRef(message.id, node)}
      data-message-id={message.id}
    >
      <Message align={align}>
        <MessageAvatar>
          {shouldShowAvatar(message, nextMessage) && (
            <Avatar>
              <AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" />
              <AvatarFallback>CN</AvatarFallback>
            </Avatar>
          )}
        </MessageAvatar>

        <MessageContent>
          <Bubble variant={variant}>
            <BubbleContent className="relative leading-none pr-16 whitespace-pre-wrap break-words">
              <span>
                {message.content}
              </span>

              <span className="absolute bottom-2 right-3 inline-flex items-center gap-1 text-[11px] text-muted-foreground -mb-1">
                {isSelf &&
                  (isRead ? (
                    <CheckCheck
                      className="h-3 w-3 text-sky-500"
                      strokeWidth={2.5}
                    />
                  ) : (
                    <Check className="h-3 w-3" strokeWidth={2.5} />
                  ))}
                <span>{getTime(message.createdAt)}</span>
              </span>
            </BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
    </div>
  );
}
