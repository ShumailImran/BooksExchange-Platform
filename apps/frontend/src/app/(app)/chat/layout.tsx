import React from "react";
import { ChatSidebar } from "@/components/chat/ChatSidebar";

export const metadata = {
  title: "Messages | BooksExchange",
  description: "Direct messaging",
};

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex-1 bg-paper py-4 sm:py-6 flex flex-col min-h-0">
      <div className="wrap flex-1 flex flex-col w-full h-[calc(100vh-130px)] min-h-[550px]">
        <div className="bg-paper-card border border-paper-line rounded-lg shadow-card overflow-hidden flex flex-1 flex-col md:flex-row h-full items-stretch min-h-0">
          {/* Sidebar - hidden on mobile if we are in a conversation */}
          <div className="hidden md:flex flex-col w-80 lg:w-96 shrink-0 self-stretch min-h-0">
            <ChatSidebar />
          </div>

          {/* Main Chat Area */}
          <div className="flex-1 flex flex-col bg-paper relative overflow-hidden self-stretch min-h-0">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
