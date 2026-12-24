"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useConversations } from "@/hooks";
import { useAuthStore } from "@/lib/stores/authStore";
import { MessageSquare, User as UserIcon } from "lucide-react";

export function ChatSidebar() {
  const { data: conversations = [], isLoading } = useConversations();
  const user = useAuthStore((s) => s.user);
  const authLoading = useAuthStore((s) => s.isLoading);
  const pathname = usePathname();

  const activeId = pathname.split("/").pop(); // Gets conversationId from /chat/:id

  if ((authLoading || isLoading) && conversations.length === 0) {
    return (
      <div className="w-full h-full flex-1 p-4 border-r border-paper-line bg-paper/50 flex flex-col animate-pulse min-h-0">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-paper-dark" />
            <div className="flex-1">
              <div className="h-4 bg-paper-dark rounded w-24 mb-2" />
              <div className="h-3 bg-paper-dark rounded w-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="w-full h-full flex-1 border-r border-paper-line bg-paper flex flex-col min-h-0">
      <div className="p-4 border-b border-paper-line">
        <h2 className="font-display font-bold text-lg text-ink flex items-center gap-2">
          <MessageSquare className="w-5 h-5" />
          Messages
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col">
        {conversations.length === 0 ? (
          <div className="flex-1 h-full p-6 text-center text-ink-muted flex flex-col items-center justify-center">
            <MessageSquare className="w-8 h-8 mb-2 opacity-30" />
            <p className="font-mono text-xs uppercase tracking-wider">No conversations yet</p>
          </div>
        ) : (
          <ul className="divide-y divide-dashed divide-paper-line">
            {conversations.map((convo) => {
              const otherUser = convo.participants.find((p) => p._id !== user?._id) || convo.participants[0];
              const isActive = activeId === convo._id;

              return (
                <li key={convo._id}>
                  <Link
                    href={`/chat/${convo._id}`}
                    className={`block p-4 transition-colors hover:bg-paper-dark/40 ${
                      isActive ? "bg-paper-dark/60 border-l-2 border-oxblood" : "border-l-2 border-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-paper-dark flex items-center justify-center overflow-hidden border border-paper-line shrink-0">
                        {otherUser?.avatarUrl ? (
                          <Image
                            src={otherUser.avatarUrl}
                            alt=""
                            width={40}
                            height={40}
                            className="w-full h-full object-cover"
                            unoptimized={otherUser.avatarUrl.includes("ui-avatars.com") || otherUser.avatarUrl.includes(".svg")}
                          />
                        ) : (
                          <UserIcon className="w-5 h-5 text-ink-muted" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1 mb-0.5">
                          <h3 className="font-body font-bold text-sm text-ink truncate">
                            {otherUser?.username || "Unknown User"}
                          </h3>
                          {convo.lastMessage && (
                            <span className="font-mono text-[9px] text-ink-muted whitespace-nowrap">
                              {new Date(convo.lastMessage.sentAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                            </span>
                          )}
                        </div>
                        <p className={`text-xs truncate ${
                          convo.lastMessage ? "text-ink-soft" : "text-ink-muted italic"
                        }`}>
                          {convo.lastMessage ? convo.lastMessage.text : "No messages yet"}
                        </p>
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
