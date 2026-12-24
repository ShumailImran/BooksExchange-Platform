import { apiClient } from "./client";
import { IForumTopic, IForumPost } from "@booksexchange/shared";

export async function getTopics(category?: string, search?: string): Promise<IForumTopic[]> {
  const params = new URLSearchParams();
  if (category) params.append("category", category);
  if (search) params.append("search", search);

  const res = await apiClient.get<{ topics: IForumTopic[] }>(`/forum/topics?${params.toString()}`);
  return res.data.topics;
}

export async function createTopic(
  title: string,
  category: string,
  isAnonymous: boolean,
  bookId?: string
): Promise<IForumTopic> {
  const res = await apiClient.post<{ message: string; topic: IForumTopic }>("/forum/topics", {
    title,
    category,
    isAnonymous,
    bookId,
  });
  return res.data.topic;
}

export async function getTopicPosts(topicId: string, parentId?: string): Promise<{ topic: IForumTopic; posts: IForumPost[] }> {
  const url = parentId ? `/forum/topics/${topicId}/posts?parentId=${parentId}` : `/forum/topics/${topicId}/posts`;
  const res = await apiClient.get<{ topic: IForumTopic; posts: IForumPost[] }>(url);
  return res.data;
}

export async function replyToTopic(topicId: string, body: string, isAnonymous: boolean, parentPostId?: string): Promise<IForumPost> {
  const res = await apiClient.post<{ message: string; post: IForumPost }>(`/forum/topics/${topicId}/posts`, {
    body,
    isAnonymous,
    parentPostId,
  });
  return res.data.post;
}

export async function flagPost(postId: string): Promise<void> {
  await apiClient.post(`/forum/posts/${postId}/flag`);
}

export async function togglePostLike(postId: string): Promise<{ message: string; post: IForumPost }> {
  const res = await apiClient.post<{ message: string; post: IForumPost }>(`/forum/posts/${postId}/like`);
  return res.data;
}

export async function editPost(postId: string, body: string): Promise<IForumPost> {
  const res = await apiClient.put<{ message: string; post: IForumPost }>(`/forum/posts/${postId}`, { body });
  return res.data.post;
}

export async function deletePost(postId: string): Promise<IForumPost> {
  const res = await apiClient.delete<{ message: string; post: IForumPost }>(`/forum/posts/${postId}`);
  return res.data.post;
}
