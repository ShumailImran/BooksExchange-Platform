"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getTopicPosts, replyToTopic, flagPost, togglePostLike, editPost, deletePost } from "@/lib/api/forum";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import {
  Send, AlertTriangle, Loader2, Flag, MessageSquareReply, X, ThumbsUp, MessageCircle, Edit2, Trash2, MoreVertical
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export const CommentNode = ({
  post,
  depth = 0,
  topicIsLocked,
  replyingToPostId,
  setReplyingToPostId,
  topicId,
  onReplySuccess,
  currentUser
}: {
  post: any;
  depth?: number;
  topicIsLocked: boolean;
  replyingToPostId: string | null;
  setReplyingToPostId: (id: string | null) => void;
  topicId: string;
  onReplySuccess: () => void;
  currentUser: any;
}) => {
  const queryClient = useQueryClient();
  const isMaxDepth = depth >= 4;
  
  // Local state for the inline reply
  const [localReplyBody, setLocalReplyBody] = useState("");
  const [localIsAnonymous, setLocalIsAnonymous] = useState(false);
  const [localReplyError, setLocalReplyError] = useState<string | null>(null);

  // Lazy loading children state
  const [showReplies, setShowReplies] = useState(false);

  // Edit / Delete / Dropdown State
  const [isEditing, setIsEditing] = useState(false);
  const [editBody, setEditBody] = useState(post.body);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: React.ReactNode;
    isDestructive?: boolean;
    type?: "confirm" | "alert";
    confirmText?: string;
    onConfirm?: () => void;
  }>({ isOpen: false, title: "", message: "" });
  
  const isOwner = currentUser?._id && post.authorId?._id && currentUser._id === post.authorId._id;

  // Handle click outside to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isDropdownOpen]);

  // Optimistic UI for Likes
  const initialHasLiked = currentUser && post.upvotes?.includes(currentUser._id);
  const initialLikeCount = post.upvotes?.length || 0;
  
  const [localHasLiked, setLocalHasLiked] = useState(initialHasLiked);
  const [localLikeCount, setLocalLikeCount] = useState(initialLikeCount);

  // Sync local state if props change from a fresh fetch
  React.useEffect(() => {
    setLocalHasLiked(currentUser && post.upvotes?.includes(currentUser._id));
    setLocalLikeCount(post.upvotes?.length || 0);
  }, [post.upvotes, currentUser]);

  const { data: childrenData, isLoading: isLoadingChildren } = useQuery({
    queryKey: ["forum-topic", topicId, "children", post._id],
    queryFn: () => getTopicPosts(topicId, post._id),
    enabled: showReplies,
  });

  const replyMutation = useMutation({
    mutationFn: () => replyToTopic(topicId, localReplyBody.trim(), localIsAnonymous, post._id),
    onSuccess: () => {
      setLocalReplyBody("");
      setLocalReplyError(null);
      setReplyingToPostId(null);
      setShowReplies(true);
      queryClient.invalidateQueries({ queryKey: ["forum-topic", topicId, "children", post._id] });
      onReplySuccess();
    },
    onError: (err: any) => {
      setLocalReplyError(err.message || "Failed to post reply.");
    },
  });

  const flagMutation = useMutation({
    mutationFn: () => flagPost(post._id),
    onSuccess: () => {
      setModalConfig({
        isOpen: true,
        type: "alert",
        title: "Post Flagged",
        message: "Post has been flagged and will be reviewed by moderators.",
        onConfirm: () => {}
      });
    },
  });

  const likeMutation = useMutation({
    mutationFn: () => togglePostLike(post._id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["forum-topic", topicId] });
    },
  });

  const editMutation = useMutation({
    mutationFn: () => editPost(post._id, editBody.trim()),
    onSuccess: () => {
      setIsEditing(false);
      queryClient.invalidateQueries({ queryKey: ["forum-topic", topicId] });
      queryClient.invalidateQueries({ queryKey: ["forum-topic", topicId, "children"] });
    },
    onError: (err: any) => {
      setModalConfig({
        isOpen: true,
        type: "alert",
        title: "Edit Failed",
        message: err.message || "Failed to edit post.",
        isDestructive: true,
        onConfirm: () => {}
      });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: () => deletePost(post._id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["forum-topic", topicId] });
      queryClient.invalidateQueries({ queryKey: ["forum-topic", topicId, "children"] });
    },
    onError: (err: any) => {
      setModalConfig({
        isOpen: true,
        type: "alert",
        title: "Delete Failed",
        message: err.message || "Failed to delete post.",
        isDestructive: true,
        onConfirm: () => {}
      });
    }
  });

  const handleLocalReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!localReplyBody.trim()) return;
    replyMutation.mutate();
  };

  const handleEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editBody.trim()) return;
    editMutation.mutate();
  };

  const handleDelete = () => {
    setModalConfig({
      isOpen: true,
      type: "confirm",
      title: "Delete Comment",
      message: "Are you sure you want to delete this comment? This action cannot be undone.",
      isDestructive: true,
      confirmText: "Delete",
      onConfirm: () => deleteMutation.mutate()
    });
  };

  const handleFlag = () => {
    setModalConfig({
      isOpen: true,
      type: "confirm",
      title: "Report Comment",
      message: "Are you sure you want to flag this post for moderation?",
      isDestructive: true,
      confirmText: "Report",
      onConfirm: () => flagMutation.mutate()
    });
  };

  const handleLike = () => {
    if (!currentUser) {
      setModalConfig({
        isOpen: true,
        type: "alert",
        title: "Sign In Required",
        message: "You must be logged in to like posts.",
        onConfirm: () => {}
      });
      return;
    }
    
    // Optimistic Update
    setLocalHasLiked(!localHasLiked);
    setLocalLikeCount(localHasLiked ? localLikeCount - 1 : localLikeCount + 1);

    // Fire actual request
    likeMutation.mutate();
  };

  return (
    <div className={`flex gap-3 sm:gap-4 group ${post.flaggedForReview ? "opacity-50" : ""} ${depth > 0 ? (isMaxDepth ? "pl-2" : "pl-4 sm:pl-8 border-l border-paper-line ml-2 sm:ml-4 mt-4") : "mt-6 first:mt-0"}`}>
      {/* Avatar */}
      <div className="shrink-0 mt-1">
        {post.isDeleted || post.isAnonymous ? (
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-ink-muted/10 border border-paper-line flex items-center justify-center text-xs font-bold text-ink-soft">
            ?
          </div>
        ) : (
          <Image
            src={post.authorId?.avatarUrl || `https://ui-avatars.com/api/?name=${post.authorId?.username || "U"}&background=random&size=64`}
            alt=""
            width={40}
            height={40}
            className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover border border-paper-line"
            unoptimized
          />
        )}
      </div>
      
      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between mb-1">
          <div className="flex items-center gap-2">
            <span className={`font-bold font-body text-sm sm:text-base ${post.isDeleted ? "text-ink-muted italic" : "text-ink"}`}>
              {post.isDeleted ? "[deleted user]" : (post.authorId?.username || "Anonymous Reader")}
            </span>
            <span className="text-[10px] sm:text-xs font-mono text-ink-muted flex items-center gap-1.5">
              {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
              {post.editHistory && post.editHistory.length > 0 && !post.isDeleted && (
                <span className="italic opacity-70">(Edited)</span>
              )}
            </span>
          </div>

          {/* 3-Dot Dropdown at Top Right */}
          {!post.isDeleted && !isEditing && (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="p-1.5 -mr-1.5 -mt-1 text-ink-muted hover:text-ink transition-colors rounded-full hover:bg-ink/5 focus:outline-none"
                aria-label="More options"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {isDropdownOpen && (
                <div className="absolute right-0 top-full w-36 bg-paper-card border border-paper-line rounded-lg shadow-lg py-1.5 z-10 animate-in fade-in zoom-in duration-100">
                  {isOwner ? (
                    <>
                      <button
                        onClick={() => { setIsDropdownOpen(false); setIsEditing(true); }}
                        className="w-full text-left px-4 py-2 text-[11px] font-mono font-bold uppercase tracking-wider text-ink hover:bg-ink/5 flex items-center gap-2 transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => { setIsDropdownOpen(false); handleDelete(); }}
                        className="w-full text-left px-4 py-2 text-[11px] font-mono font-bold uppercase tracking-wider text-oxblood hover:bg-oxblood/5 flex items-center gap-2 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => { setIsDropdownOpen(false); handleFlag(); }}
                      className="w-full text-left px-4 py-2 text-[11px] font-mono font-bold uppercase tracking-wider text-oxblood hover:bg-oxblood/5 flex items-center gap-2 transition-colors"
                    >
                      <Flag className="w-3.5 h-3.5" /> Report
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
        
        {post.flaggedForReview ? (
          <div className="bg-paper-dark p-3 rounded-lg border border-paper-line text-ink-soft text-sm font-body italic flex items-center gap-2">
            <Flag className="w-4 h-4" />
            This post is currently under moderator review.
          </div>
        ) : post.isDeleted ? (
          <div className="bg-paper-dark/50 p-3 rounded-lg border border-paper-line/50 text-ink-muted text-sm font-body italic flex items-center gap-2">
            [This comment has been deleted]
          </div>
        ) : isEditing ? (
          <form onSubmit={handleEdit} className="mt-2 mb-3">
             <textarea
                value={editBody}
                onChange={(e) => setEditBody(e.target.value)}
                className="w-full bg-paper border border-brass/50 rounded-lg p-3 text-sm font-body text-ink focus:outline-none focus:ring-1 focus:ring-brass/50 resize-y min-h-[80px]"
                required
                autoFocus
              />
              <div className="mt-2 flex items-center gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => { setIsEditing(false); setEditBody(post.body); }}
                  className="btn btn-ghost px-3 py-1 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editMutation.isPending || !editBody.trim() || editBody.trim() === post.body}
                  className="btn btn-primary px-3 py-1 text-xs flex items-center gap-1.5"
                >
                  {editMutation.isPending && <Loader2 className="w-3 h-3 animate-spin" />}
                  Save Changes
                </button>
              </div>
          </form>
        ) : (
          <div className="text-ink font-body whitespace-pre-wrap text-sm sm:text-[15px] leading-relaxed">
            {post.body}
          </div>
        )}

        {/* Action Bar */}
        {!topicIsLocked && !post.flaggedForReview && !post.isDeleted && !isEditing && (
          <div className="mt-2 flex flex-col gap-2">
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Like Button */}
              <button
                onClick={handleLike}
                className={`text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors px-2 py-1 rounded-md -ml-2 ${
                  localHasLiked ? "text-oxblood bg-oxblood/10" : "text-ink-muted hover:text-oxblood hover:bg-oxblood/5"
                }`}
              >
                <ThumbsUp className={`w-3.5 h-3.5 ${localHasLiked ? "fill-oxblood" : ""}`} />
                {localLikeCount}
              </button>

              {/* Reply Button */}
              <button
                onClick={() => setReplyingToPostId(post._id)}
                className="text-xs font-mono font-bold uppercase tracking-wider text-ink-muted hover:text-brass flex items-center gap-1.5 transition-colors px-2 py-1 rounded-md"
              >
                <MessageSquareReply className="w-3.5 h-3.5" />
                Reply
              </button>
            </div>

            {/* View Replies Button on its own row below actions */}
            {post.replyCount > 0 && (
              <div className="mt-1">
                {!showReplies ? (
                  <button
                    onClick={() => setShowReplies(true)}
                    className="inline-flex text-[11px] font-mono font-bold uppercase tracking-wider text-ink-soft hover:text-ink items-center gap-1.5 transition-colors bg-paper-dark border border-paper-line px-2.5 py-1 rounded-full"
                  >
                    <MessageCircle className="w-3 h-3" />
                    View {post.replyCount} {post.replyCount === 1 ? "Reply" : "Replies"}
                  </button>
                ) : (
                  <button
                    onClick={() => setShowReplies(false)}
                    className="inline-flex text-[11px] font-mono font-bold uppercase tracking-wider text-ink-muted hover:text-ink items-center gap-1.5 transition-colors px-2 py-1"
                  >
                    Hide Replies
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Action Bar when Deleted but has replies */}
        {post.isDeleted && post.replyCount > 0 && (
           <div className="mt-2 flex flex-wrap items-center gap-2 sm:gap-4">
              {/* View Replies Button */}
              {!showReplies && (
                <button
                  onClick={() => setShowReplies(true)}
                  className="text-[11px] font-mono font-bold uppercase tracking-wider text-ink-soft hover:text-ink flex items-center gap-1.5 transition-colors bg-paper-dark border border-paper-line px-2.5 py-1 rounded-full"
                >
                  <MessageCircle className="w-3 h-3" />
                  View {post.replyCount} {post.replyCount === 1 ? "Reply" : "Replies"}
                </button>
              )}
              
              {showReplies && (
                 <button
                  onClick={() => setShowReplies(false)}
                  className="text-[11px] font-mono font-bold uppercase tracking-wider text-ink-muted hover:text-ink flex items-center gap-1.5 transition-colors px-2 py-1"
                >
                  Hide Replies
                </button>
              )}
           </div>
        )}

        {/* Inline Reply Box for this specific comment */}
        {replyingToPostId === post._id && !post.isDeleted && (
          <div className="mt-4 mb-2 bg-paper-dark border border-paper-line rounded-lg p-3 sm:p-4 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono font-bold text-ink-soft uppercase tracking-wider">
                Replying to {post.authorId?.username || "Anonymous Reader"}
              </span>
              <button
                onClick={() => setReplyingToPostId(null)}
                className="text-ink-muted hover:text-oxblood transition-colors p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            {localReplyError && (
              <div className="mb-3 bg-oxblood/10 text-oxblood px-3 py-2 rounded text-xs font-body font-medium flex items-center gap-2">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                {localReplyError}
              </div>
            )}
            
            <form onSubmit={handleLocalReply}>
              <textarea
                value={localReplyBody}
                onChange={(e) => setLocalReplyBody(e.target.value)}
                placeholder="Write your reply..."
                className="w-full bg-paper border border-paper-line rounded-lg p-3 text-sm font-body text-ink placeholder:text-ink-muted focus:outline-none focus:border-brass/50 focus:ring-1 focus:ring-brass/50 resize-y min-h-[80px]"
                required
                autoFocus
              />
              <div className="mt-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={localIsAnonymous}
                    onChange={(e) => setLocalIsAnonymous(e.target.checked)}
                    className="w-4 h-4 rounded border-paper-line text-ink focus:ring-ink"
                  />
                  <span className="font-body text-ink text-xs">Reply Anonymously</span>
                </label>
                <button
                  type="submit"
                  disabled={replyMutation.isPending || !localReplyBody.trim()}
                  className="btn btn-primary px-4 py-1.5 text-xs flex items-center justify-center gap-2"
                >
                  {replyMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  Post Reply
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Children Comments Loader & Render */}
        {showReplies && (
          <div className="mt-2 relative">
            {/* Loading State */}
            {isLoadingChildren && (
              <div className="flex items-center gap-2 p-4 text-ink-muted text-xs font-mono uppercase tracking-wider">
                <Loader2 className="w-3 h-3 animate-spin" />
                Loading Replies...
              </div>
            )}
            
            {/* Thread Line for children if not loading */}
            {!isLoadingChildren && childrenData?.posts && childrenData.posts.length > 0 && (
              <div className="absolute left-0 top-0 bottom-0 w-px bg-paper-line sm:hidden" />
            )}
            
            {/* Child Comments */}
            {childrenData?.posts && childrenData.posts.map((childPost: any) => (
              <CommentNode 
                key={childPost._id} 
                post={childPost} 
                depth={depth + 1} 
                topicIsLocked={topicIsLocked}
                replyingToPostId={replyingToPostId}
                setReplyingToPostId={setReplyingToPostId}
                topicId={topicId}
                onReplySuccess={onReplySuccess}
                currentUser={currentUser}
              />
            ))}
          </div>
        )}

        <ConfirmModal
          isOpen={modalConfig.isOpen}
          onClose={() => setModalConfig({ ...modalConfig, isOpen: false })}
          title={modalConfig.title}
          message={modalConfig.message}
          type={modalConfig.type}
          isDestructive={modalConfig.isDestructive}
          onConfirm={modalConfig.onConfirm || (() => {})}
          confirmText={modalConfig.confirmText || "Confirm"}
        />
      </div>
    </div>
  );
};
