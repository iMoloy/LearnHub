import { redirect } from "next/navigation";
import { AdminUsersTable } from "@/components/admin-users-table";
import { api } from "@/lib/api";
import { getToken } from "@/lib/session";
import type { AdminUser, ApiResponse } from "@/types";

export default async function AdminUsersPage() {
  const token = await getToken();
  if (!token) redirect("/admin/login");

  let users: AdminUser[] = [];
  try {
    const res = await api.get<ApiResponse<AdminUser[]>>("/api/admin/users", {
      token,
      revalidate: 0,
    });
    users = res.data;
  } catch {
    users = [];
  }

  return <AdminUsersTable initialUsers={users} />;
}
