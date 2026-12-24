"use client";

import React from "react";
import { MessageSquare } from "lucide-react";
import { ChatSidebar } from "@/components/chat/ChatSidebar";

export default function ChatIndexPage() {
  return (
    <div className="flex-1 flex flex-col w-full h-full min-h-full">
      {/* Mobile view: show sidebar when no chat is selected */}
      <div className="flex md:hidden w-full h-full flex-1 flex-col">
        <ChatSidebar />
      </div>

      {/* Desktop view: empty state */}
      <div className="hidden md:flex flex-1 flex-col items-center justify-center w-full h-full text-center p-8 text-ink-muted">
        <div className="w-16 h-16 rounded-full bg-paper-dark/50 flex items-center justify-center mb-4">
          <MessageSquare className="w-8 h-8 opacity-50" />
        </div>
        <h2 className="font-display font-bold text-xl text-ink">Your Messages</h2>
        <p className="font-body text-sm text-ink-soft max-w-sm mt-2">
          Select a conversation from the sidebar to start chatting, or message a user from a book listing.
        </p>
      </div>
    </div>
  );
}
