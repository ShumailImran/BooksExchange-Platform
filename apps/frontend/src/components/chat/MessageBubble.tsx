import React from "react";
import Image from "next/image";
import { PopulatedChatMessage } from "@/lib/api/chat";
import { useAuthStore } from "@/lib/stores/authStore";
import { User as UserIcon } from "lucide-react";

interface MessageBubbleProps {
  message: PopulatedChatMessage;
  showAvatar?: boolean;
}

export function MessageBubble({ message, showAvatar = true }: MessageBubbleProps) {
  const { user } = useAuthStore();
  const isMine = user?._id === message.senderId._id;

  const timeString = new Date(message.createdAt).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className={`flex w-full ${isMine ? "justify-end" : "justify-start"} mb-4`}>
      <div className={`flex max-w-[85%] md:max-w-[70%] ${isMine ? "flex-row-reverse" : "flex-row"} gap-2 items-end`}>
        
        {/* Avatar */}
        {showAvatar && (
          <div className="w-6 h-6 rounded-full bg-paper-dark flex items-center justify-center overflow-hidden border border-paper-line shrink-0 mb-1">
            {message.senderId.avatarUrl ? (
              <Image
                src={message.senderId.avatarUrl}
                alt=""
                width={24}
                height={24}
                className="w-full h-full object-cover"
                unoptimized={message.senderId.avatarUrl.includes("ui-avatars.com") || message.senderId.avatarUrl.includes(".svg")}
              />
            ) : (
              <UserIcon className="w-3.5 h-3.5 text-ink-muted" />
            )}
          </div>
        )}
        {!showAvatar && <div className="w-6 shrink-0" />}

        {/* Bubble */}
        <div className="flex flex-col">
          {!isMine && showAvatar && (
            <span className="font-mono text-[9px] uppercase tracking-wider text-ink-muted ml-1 mb-0.5">
              {message.senderId.username}
            </span>
          )}
          
          <div
            className={`px-4 py-2.5 rounded-2xl ${
              isMine
                ? "bg-oxblood text-paper rounded-br-sm shadow-sm"
                : "bg-paper-dark/60 text-ink border border-paper-line rounded-bl-sm"
            }`}
          >
            <p className="font-body text-[15px] leading-snug whitespace-pre-wrap break-words">
              {message.text}
            </p>
          </div>
          
          <div className={`flex items-center mt-1 ${isMine ? "justify-end mr-1" : "justify-start ml-1"}`}>
            <span className="font-mono text-[9px] text-ink-muted">{timeString}</span>
            {isMine && (
              <span className="ml-1 text-[9px] text-ink-muted italic">
                {message.status === "read" ? "Read" : "Sent"}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
