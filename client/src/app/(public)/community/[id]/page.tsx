import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { DiscussionThread } from "@/components/discussion-thread";
import { api } from "@/lib/api";
import { getToken } from "@/lib/session";
import type { ApiResponse, DiscussionDetail } from "@/types";

interface Props {
  params: Promise<{ id: string }>;
}

async function getDiscussion(
  id: string,
  token?: string
): Promise<DiscussionDetail | null> {
  try {
    const res = await api.get<ApiResponse<DiscussionDetail>>(
      `/api/community/${id}`,
      { token, revalidate: 0 }
    );
    return res.data;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const discussion = await getDiscussion(id);
  if (!discussion) return { title: "Discussion Not Found" };
  return {
    title: discussion.title,
    description: discussion.body || `Community discussion by ${discussion.author}`,
  };
}

export default async function DiscussionDetailPage({ params }: Props) {
  const [{ id }, token] = await Promise.all([params, getToken()]);
  const discussion = await getDiscussion(id, token ?? undefined);

  if (!discussion) notFound();

  return (
    <DiscussionThread
      initialDiscussion={discussion}
      isAuthenticated={Boolean(token)}
    />
  );
}
