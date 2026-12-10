import { redirect } from "next/navigation";
import { AdminCommunityModeration } from "@/components/admin-community-moderation";
import { api } from "@/lib/api";
import { getToken } from "@/lib/session";
import type { ApiResponse, Discussion } from "@/types";

export default async function AdminCommunityPage() {
  const token = await getToken();
  if (!token) redirect("/admin/login");

  let discussions: Discussion[] = [];
  try {
    const res = await api.get<ApiResponse<Discussion[]>>("/api/community", {
      token,
      revalidate: 0,
    });
    discussions = res.data;
  } catch {
    discussions = [];
  }

  return <AdminCommunityModeration initialDiscussions={discussions} />;
}
