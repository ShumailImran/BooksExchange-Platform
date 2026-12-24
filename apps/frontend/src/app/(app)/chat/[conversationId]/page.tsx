"use client";

import React, { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useConversations, useMessages, useSendMessage, useChatSocket } from "@/hooks";
import { useChatStore } from "@/lib/stores/chatStore";
import { useAuthStore } from "@/lib/stores/authStore";
import { useNotificationStore } from "@/lib/stores/notificationStore";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { ArrowLeft, Send, Image as ImageIcon, Loader2, MoreVertical, Ban, ShieldAlert, ShieldCheck } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { blockUser, unblockUser } from "@/lib/api/users";

export default function ChatThreadPage() {
  const { conversationId } = useParams() as { conversationId: string };
  const router = useRouter();
  
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const authLoading = useAuthStore((s) => s.isLoading);
  const updateBlockedUsers = useAuthStore((s) => s.updateBlockedUsers);

  // TanStack Query & Socket Hooks
  const { data: conversations = [] } = useConversations();
  const { data: messages = [], isLoading: messagesLoading } = useMessages(conversationId);
  const { mutateAsync: sendChatMessage } = useSendMessage();
  useChatSocket({ conversationId });

  // Client draft state
  const draft = useChatStore((s) => s.drafts[conversationId] || "");
  const setDraft = useChatStore((s) => s.setDraft);
  const clearDraft = useChatStore((s) => s.clearDraft);

  const [text, setText] = useState(draft);
  const [isSending, setIsSending] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isBlocking, setIsBlocking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const notifications = useNotificationStore((s) => s.notifications);
  const markAsRead = useNotificationStore((s) => s.markAsRead);

  // Redirect if unauthenticated
  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      router.replace(`/login?redirect=/chat/${conversationId}`);
    }
  }, [conversationId, authLoading, isAuthenticated, router]);

  // Sync draft text when switching conversations
  useEffect(() => {
    setText(draft);
  }, [conversationId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Scroll to bottom on new message
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [messages]);

  // Clear unread notification if viewing this chat
  useEffect(() => {
    const chatNotif = notifications.find(n => n.link === `/chat/${conversationId}` && !n.read);
    if (chatNotif) {
      markAsRead(chatNotif.id);
    }
  }, [messages, notifications, conversationId, markAsRead]);

  const conversation = conversations.find(c => c._id === conversationId);
  const otherUser = conversation?.participants.find(p => p && p._id !== user?._id) || conversation?.participants?.[0];

  const hasBlocked = Boolean(otherUser?._id && user?.blockedUsers?.includes(otherUser._id));

  const handleBlockToggle = async () => {
    if (!otherUser || !otherUser._id) return;
    try {
      setIsBlocking(true);
      if (hasBlocked) {
        const { blockedUsers } = await unblockUser(otherUser._id);
        updateBlockedUsers(blockedUsers);
      } else {
        const { blockedUsers } = await blockUser(otherUser._id);
        updateBlockedUsers(blockedUsers);
      }
    } catch (err) {
      console.error("Failed to toggle block status", err);
    } finally {
      setIsBlocking(false);
      setIsMenuOpen(false);
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    setText(newText);
    setDraft(conversationId, newText);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || isSending) return;
    
    setIsSending(true);
    try {
      await sendChatMessage({ conversationId, text: trimmed });
      setText("");
      clearDraft(conversationId);
    } catch (err) {
      console.error("Failed to send message", err);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col h-full bg-paper w-full min-h-0">
      {/* Header */}
      <div className="h-16 shrink-0 border-b border-paper-line bg-paper-card px-4 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/chat")}
            className="md:hidden p-2 -ml-2 text-ink hover:text-oxblood"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <div className="w-9 h-9 rounded-full bg-paper-dark flex items-center justify-center overflow-hidden border border-paper-line">
            {otherUser?.avatarUrl ? (
              <Image
                src={otherUser.avatarUrl}
                alt=""
                width={36}
                height={36}
                className="w-full h-full object-cover"
                unoptimized={otherUser.avatarUrl.includes("ui-avatars.com") || otherUser.avatarUrl.includes(".svg")}
              />
            ) : (
              <span className="font-mono text-xs font-bold text-ink-muted">
                {otherUser?.username?.charAt(0).toUpperCase() || "?"}
              </span>
            )}
          </div>
          <div>
            <h2 className="font-body font-bold text-base text-ink">
              {otherUser?.username || "Loading..."}
            </h2>
            {conversation?.bookId && (
              <Link href={`/books/${conversation.bookId._id}`} className="font-mono text-[10px] text-ink-soft hover:text-oxblood hover:underline block truncate max-w-[200px]">
                Re: {conversation.bookId.title}
              </Link>
            )}
          </div>
        </div>

        {/* Safety Menu */}
        <div className="relative">
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-2 text-ink-soft hover:text-ink hover:bg-paper-dark rounded-full transition-colors"
          >
            <MoreVertical className="w-5 h-5" />
          </button>
          
          {isMenuOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-paper-card border border-paper-line rounded-lg shadow-lg py-1 z-50">
              <button
                onClick={handleBlockToggle}
                disabled={isBlocking}
                className="w-full text-left px-4 py-2 text-sm text-oxblood hover:bg-paper-dark flex items-center gap-2"
              >
                {isBlocking ? <Loader2 className="w-4 h-4 animate-spin" /> : hasBlocked ? <ShieldCheck className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                {hasBlocked ? "Unblock User" : "Block User"}
              </button>
              <Link
                href="/disputes/new"
                className="w-full text-left px-4 py-2 text-sm text-ink hover:bg-paper-dark flex items-center gap-2"
              >
                <ShieldAlert className="w-4 h-4" />
                Report User
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-2 relative">
        {(authLoading || messagesLoading) && messages.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-ink-muted" />
          </div>
        ) : messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-ink-muted opacity-60">
            <p className="font-mono text-xs uppercase tracking-wider mb-2">No messages yet</p>
            <p className="font-body text-sm">Send a message to start the conversation.</p>
          </div>
        ) : (
          messages.map((msg, idx) => {
            // Check if previous message was from the same sender to hide avatar
            const prevMsg = messages[idx - 1];
            const showAvatar = !prevMsg || prevMsg.senderId._id !== msg.senderId._id;
            return <MessageBubble key={msg._id} message={msg} showAvatar={showAvatar} />;
          })
        )}
        <div ref={messagesEndRef} className="h-1" />
      </div>

      {/* Input Area */}
      <div className="shrink-0 p-4 bg-paper-card border-t border-paper-line">
        <form onSubmit={handleSend} className="flex items-end gap-2 max-w-4xl mx-auto">
          {/* We can add an attachment button later if needed */}
          <button
            type="button"
            className="p-3 text-ink-soft hover:text-ink hover:bg-paper-dark rounded-full transition-colors mb-0.5 shrink-0"
            title="Attach image (Coming soon)"
          >
            <ImageIcon className="w-5 h-5" />
          </button>
          
          <div className="flex-1 relative">
            <textarea
              value={text}
              onChange={handleTextChange}
              placeholder={hasBlocked ? "You have blocked this user" : "Type a message..."}
              disabled={hasBlocked}
              className="w-full bg-paper border border-paper-line rounded-2xl py-3 px-4 pl-4 pr-12 text-[15px] font-body text-ink placeholder:text-ink-muted focus:outline-none focus:border-ink/30 focus:ring-1 focus:ring-ink/30 resize-none max-h-32 disabled:opacity-50 disabled:cursor-not-allowed"
              rows={1}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(e);
                }
              }}
              style={{ minHeight: "44px" }}
            />
          </div>
          
          <button
            type="submit"
            disabled={!text.trim() || isSending || hasBlocked}
            className="p-3 mb-0.5 rounded-full bg-oxblood text-paper hover:bg-oxblood/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          >
            {isSending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 ml-0.5" />}
          </button>
        </form>
      </div>
    </div>
  );
}
