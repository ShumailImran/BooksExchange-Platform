"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useForumTopicDetail, useReplyToTopic, queryKeys } from "@/hooks";
import {
  ArrowLeft,
  Send,
  AlertTriangle,
  Loader2,
  Clock,
  BookOpen,
  Pin,
  Lock,
} from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import Image from "next/image";
import { useAuthStore } from "@/lib/stores/authStore";
import { CommentNode } from "@/components/forum/CommentNode";
import { IForumTopic, IForumPost } from "@booksexchange/shared";

interface ForumTopicDetailContentProps {
  topicId: string;
  initialData?: {
    topic: IForumTopic;
    posts: IForumPost[];
  };
}

export function ForumTopicDetailContent({ topicId, initialData }: ForumTopicDetailContentProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);

  const [replyBody, setReplyBody] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);

  // State for sub-threading inline forms
  const [replyingToPostId, setReplyingToPostId] = useState<string | null>(null);
  const postsEndRef = useRef<HTMLDivElement>(null);

  // Fetch topic and posts with initialData fallback
  const { data = initialData, isLoading, error } = useForumTopicDetail(topicId, undefined, {
    initialData,
  });

  const topic = data?.topic;
  const topLevelPosts = data?.posts ?? [];

  const replyMutation = useReplyToTopic();

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyBody.trim()) return;
    replyMutation.mutate(
      { topicId, body: replyBody.trim(), isAnonymous },
      {
        onSuccess: () => {
          setReplyBody("");
          setReplyError(null);
          setTimeout(() => {
            postsEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }, 100);
        },
        onError: (err: any) => {
          setReplyError(err.message || "Failed to post reply.");
        },
      }
    );
  };

  const handleInlineReplySuccess = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.forum.topic(topicId) });
  };

  if (isLoading && !topic) {
    return (
      <div className="bg-paper min-h-screen flex items-center justify-center p-12">
        <Loader2 className="w-10 h-10 animate-spin text-oxblood" />
      </div>
    );
  }

  if (error || !topic) {
    return (
      <div className="bg-paper min-h-screen flex flex-col items-center justify-center p-8 text-center">
        <AlertTriangle className="w-12 h-12 text-oxblood mb-4 opacity-50" />
        <h2 className="text-xl font-bold font-display text-ink mb-2">Topic Not Found</h2>
        <p className="font-body text-ink-soft mb-6">This topic may have been removed.</p>
        <button
          onClick={() => router.push("/forum")}
          className="btn btn-ghost font-mono text-sm uppercase tracking-wider"
        >
          Return to Forum
        </button>
      </div>
    );
  }

  return (
    <div className="bg-paper min-h-screen">
      <div className="wrap section-standard max-w-4xl mx-auto flex flex-col h-full">

        {/* ── Thread Header ── */}
        <div className="mb-6 shrink-0">
          <button
            onClick={() => router.push("/forum")}
            className="flex items-center gap-2 text-ink-soft hover:text-oxblood transition-colors font-mono text-xs uppercase tracking-wider font-bold mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Discussions
          </button>

          <div className="flex items-center gap-3 mb-3 flex-wrap">
            <span className="inline-block px-3 py-1 rounded text-xs font-mono tracking-wide uppercase bg-paper-dark text-ink-soft border border-paper-line">
              {topic.category}
            </span>
            {topic.isPinned && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded text-xs font-mono tracking-wide uppercase bg-oxblood/10 text-oxblood font-bold">
                <Pin className="w-3 h-3" /> Pinned
              </span>
            )}
            {topic.isLocked && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded text-xs font-mono tracking-wide uppercase bg-ink-muted/10 text-ink-muted font-bold">
                <Lock className="w-3 h-3" /> Locked
              </span>
            )}
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink mb-2">{topic.title}</h1>

          <div className="flex flex-wrap items-center gap-4 text-sm font-body text-ink-soft">
            <div className="flex items-center gap-1.5">
              {topic.isAnonymous ? (
                <div className="w-5 h-5 rounded-full bg-ink-muted/20 flex items-center justify-center text-[10px] font-bold text-ink-soft">?</div>
              ) : (
                <Image
                  src={(topic.authorId as any)?.avatarUrl || `https://ui-avatars.com/api/?name=${(topic.authorId as any)?.username || "U"}&background=random&size=32`}
                  alt=""
                  width={20}
                  height={20}
                  className="w-5 h-5 rounded-full object-cover"
                  unoptimized
                />
              )}
              Started by <strong className="text-ink font-medium">{(topic.authorId as any)?.username || "Anonymous Reader"}</strong>
            </div>
            <span className="w-1 h-1 rounded-full bg-ink-muted/30" />
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {format(new Date(topic.createdAt), "MMM d, yyyy")}
            </span>
          </div>

          {topic.bookId && (
            <Link
              href={`/books/${(topic.bookId as any)?._id}`}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-brass/10 text-brass hover:bg-brass/20 transition-colors border border-brass/20 text-sm font-medium"
            >
              <BookOpen className="w-4 h-4" />
              Discussing: {(topic.bookId as any)?.title} by {(topic.bookId as any)?.author}
            </Link>
          )}
        </div>

        {/* ── Posts List ── */}
        <div className="bg-paper-card border border-paper-line rounded-lg overflow-hidden flex flex-col mb-6">
          <div className="overflow-y-auto p-4 sm:p-6">
            {topLevelPosts.length === 0 ? (
              <div className="p-8 text-center text-ink-soft font-body">
                <p>No replies yet. Be the first to contribute to this discussion!</p>
              </div>
            ) : (
              topLevelPosts.map((post) => (
                <CommentNode 
                  key={post._id} 
                  post={post} 
                  topicIsLocked={topic.isLocked}
                  replyingToPostId={replyingToPostId}
                  setReplyingToPostId={setReplyingToPostId}
                  topicId={topicId}
                  onReplySuccess={handleInlineReplySuccess}
                  currentUser={user}
                />
              ))
            )}
            <div ref={postsEndRef} />
          </div>
        </div>

        {/* ── Main Thread Reply Input ── */}
        {!topic.isLocked && (
          <div className="shrink-0 bg-paper-card border border-paper-line rounded-lg p-4 sm:p-5 shadow-sm">
            <h3 className="font-mono text-xs font-bold text-ink-soft uppercase tracking-wider mb-3">
              Reply to Topic
            </h3>
            {replyError && (
              <div className="mb-4 bg-oxblood/10 text-oxblood px-4 py-3 rounded-lg text-sm font-body font-medium flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {replyError}
              </div>
            )}
            <form onSubmit={handleReply}>
              <textarea
                value={replyBody}
                onChange={(e) => setReplyBody(e.target.value)}
                placeholder="Write a reply to the main thread..."
                className="w-full bg-paper border border-paper-line rounded-lg p-4 text-[15px] font-body text-ink placeholder:text-ink-muted focus:outline-none focus:border-brass/50 focus:ring-1 focus:ring-brass/50 resize-y min-h-[100px] max-h-[300px]"
                required
              />

              <div className="mt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative flex items-center">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="peer sr-only"
                    />
                    <div className="w-5 h-5 bg-paper border-2 border-paper-line rounded transition-colors peer-checked:bg-ink peer-checked:border-ink group-hover:border-ink/50"></div>
                    <div className="absolute inset-0 flex items-center justify-center text-paper opacity-0 peer-checked:opacity-100 transition-opacity">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  </div>
                  <span className="font-body font-medium text-ink text-sm">Reply Anonymously</span>
                </label>

                <button
                  type="submit"
                  disabled={replyMutation.isPending || !replyBody.trim()}
                  className="btn btn-primary w-full sm:w-auto px-6 py-2.5 flex items-center justify-center gap-2"
                >
                  {replyMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Posting...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Post Reply
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
        
        {topic.isLocked && (
          <div className="shrink-0 bg-paper-card border border-paper-line rounded-lg p-6 text-center shadow-sm">
            <p className="font-body font-medium text-ink-soft flex items-center justify-center gap-2">
              <Lock className="w-4 h-4" />
              This topic has been locked. No further replies can be added.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
