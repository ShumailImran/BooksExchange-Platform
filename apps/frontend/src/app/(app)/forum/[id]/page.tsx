import { cache, Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTopicPosts } from "@/lib/api/forum";
import { ForumTopicDetailContent } from "@/components/forum/ForumTopicDetailContent";
import { ForumTopicSkeleton } from "@/components/forum/ForumTopicSkeleton";

const getCachedTopic = cache(async (id: string) => {
  try {
    return await getTopicPosts(id);
  } catch {
    return null;
  }
});

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const data = await getCachedTopic(id);

  if (!data?.topic) {
    return {
      title: "Topic Not Found | BooksExchange Forum",
      description: "Discussion topic not found in community forum.",
    };
  }

  const { topic } = data;
  return {
    title: `${topic.title} | BooksExchange Forum`,
    description: `Discussion in ${topic.category} on BooksExchange. ${topic.replyCount || 0} community replies.`,
    openGraph: {
      title: `${topic.title} | BooksExchange Forum`,
      description: `Discussion in ${topic.category} on BooksExchange.`,
    },
    twitter: {
      card: "summary_large_image",
      title: `${topic.title} | BooksExchange Forum`,
      description: `Discussion in ${topic.category} on BooksExchange.`,
    },
  };
}

export default async function ForumTopicPage({ params }: PageProps) {
  const { id } = await params;
  const initialData = await getCachedTopic(id);

  if (!initialData?.topic) {
    notFound();
  }

  return (
    <Suspense fallback={<ForumTopicSkeleton />}>
      <ForumTopicDetailContent topicId={id} initialData={initialData} />
    </Suspense>
  );
}
