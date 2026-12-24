import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Pin, Clock, MessageSquare, Eye } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export const TopicListItem = ({ topic }: { topic: any }) => {
  return (
    <Link
      href={`/forum/${topic._id}`}
      className="block p-4 sm:p-5 hover:bg-paper transition-colors cursor-pointer group"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          {/* Badges */}
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-block px-2 py-0.5 rounded text-[10px] font-mono tracking-wide uppercase bg-paper-dark text-ink-soft border border-paper-line">
              {topic.category}
            </span>
            {topic.isPinned && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono tracking-wide uppercase bg-oxblood/10 text-oxblood font-bold">
                <Pin className="w-3 h-3" /> Pinned
              </span>
            )}
          </div>
          {/* Title */}
          <h3 className="text-base sm:text-lg font-bold font-display text-ink group-hover:text-oxblood transition-colors truncate">
            {topic.title}
          </h3>
          {/* Author & time */}
          <div className="flex items-center gap-3 mt-1.5 text-xs font-body text-ink-soft">
            <span className="flex items-center gap-1.5">
              {topic.isAnonymous ? (
                <div className="w-4 h-4 rounded-full bg-ink-muted/20 flex items-center justify-center text-[8px] font-bold text-ink-soft">?</div>
              ) : (
                <Image
                  src={topic.authorId?.avatarUrl || `https://ui-avatars.com/api/?name=${topic.authorId?.username || "U"}&background=random&size=32`}
                  alt=""
                  width={16}
                  height={16}
                  className="w-4 h-4 rounded-full object-cover"
                  unoptimized
                />
              )}
              {topic.authorId?.username || "Anonymous Reader"}
            </span>
            <span className="w-1 h-1 rounded-full bg-ink-muted/30" />
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {formatDistanceToNow(new Date(topic.lastActivityAt), { addSuffix: true })}
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="hidden sm:flex shrink-0 items-center gap-6 text-ink-muted px-2">
          <div className="flex flex-col items-center">
            <span className="text-sm font-bold font-mono text-ink">{topic.replyCount}</span>
            <span className="text-[10px] uppercase tracking-wider font-mono">Replies</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-sm font-bold font-mono text-ink">{topic.viewCount}</span>
            <span className="text-[10px] uppercase tracking-wider font-mono">Views</span>
          </div>
        </div>
      </div>

      {/* Mobile Stats */}
      <div className="flex sm:hidden items-center gap-4 mt-3 text-xs font-body text-ink-muted">
        <span className="flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5" /> {topic.replyCount}</span>
        <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> {topic.viewCount}</span>
      </div>
    </Link>
  );
};
