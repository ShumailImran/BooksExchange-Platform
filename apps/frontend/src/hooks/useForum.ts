import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getTopics,
  getTopicPosts,
  createTopic,
  replyToTopic,
  togglePostLike,
} from "@/lib/api/forum";
import { queryKeys } from "./queryKeys";

import type { IForumTopic, IForumPost } from "@booksexchange/shared";

/**
 * Fetch forum topics list filtered by optional category and search query
 */
export function useForumTopics(
  category?: string,
  search?: string,
  options?: { initialData?: IForumTopic[]; enabled?: boolean }
) {
  return useQuery({
    queryKey: queryKeys.forum.topics(category, search),
    queryFn: () => getTopics(category, search),
    enabled: options?.enabled ?? true,
    initialData: options?.initialData,
  });
}

/**
 * Fetch a forum topic and its nested reply posts
 */
export function useForumTopicDetail(
  topicId: string | undefined | null,
  parentId?: string,
  options?: { initialData?: { topic: IForumTopic; posts: IForumPost[] }; enabled?: boolean }
) {
  return useQuery({
    queryKey: queryKeys.forum.topic(topicId || ""),
    queryFn: () => getTopicPosts(topicId!, parentId),
    enabled: Boolean(topicId) && (options?.enabled ?? true),
    initialData: options?.initialData,
  });
}

/**
 * Mutation to create a new forum topic
 */
export function useCreateTopic() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      title,
      category,
      isAnonymous,
      bookId,
    }: {
      title: string;
      category: string;
      isAnonymous: boolean;
      bookId?: string;
    }) => createTopic(title, category, isAnonymous, bookId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["forum", "topics"] });
    },
  });
}

/**
 * Mutation to reply to a forum topic
 */
export function useReplyToTopic() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      topicId,
      body,
      isAnonymous,
      parentPostId,
    }: {
      topicId: string;
      body: string;
      isAnonymous: boolean;
      parentPostId?: string;
    }) => replyToTopic(topicId, body, isAnonymous, parentPostId),
    onSuccess: (_, { topicId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.forum.topic(topicId) });
      queryClient.invalidateQueries({ queryKey: ["forum", "topics"] });
    },
  });
}

/**
 * Mutation to like/unlike a forum post
 */
export function useTogglePostLike() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ postId }: { postId: string; topicId?: string }) =>
      togglePostLike(postId),
    onSuccess: (_, { topicId }) => {
      if (topicId) {
        queryClient.invalidateQueries({ queryKey: queryKeys.forum.topic(topicId) });
      }
    },
  });
}
