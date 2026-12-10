"use client";

import { useState, useTransition } from "react";
import { updateUserRoleAction } from "@/actions/admin";
import { useToast } from "@/components/toast-provider";
import type { AdminUser } from "@/types";

export function AdminUsersTable({
  initialUsers,
}: {
  initialUsers: AdminUser[];
}) {
  const { showToast } = useToast();
  const [users, setUsers] = useState(initialUsers);
  const [isPending, startTransition] = useTransition();

  function handleToggleRole(user: AdminUser) {
    const nextRole = user.role === "ADMIN" ? "STUDENT" : "ADMIN";
    startTransition(async () => {
      const res = await updateUserRoleAction(user.id, nextRole);
      if (!res.success) {
        showToast(res.error ?? "Could not update role.", "error");
        return;
      }
      setUsers((curr) =>
        curr.map((u) => (u.id === user.id ? { ...u, role: nextRole } : u))
      );
      showToast(`${user.name} is now ${nextRole}.`, "success");
    });
  }

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">
          Users &amp; Enrollments
        </h1>
        <p className="text-xs text-gray-500 dark:text-neutral-400 mt-0.5">
          View registered learners, earned certificates, and manage platform roles.
        </p>
      </div>

      <div className="bg-white dark:bg-neutral-950 rounded-2xl border border-gray-100 dark:border-neutral-800 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 dark:border-neutral-800 text-left text-xs">
              <th className="px-5 py-3.5 font-medium text-gray-500 dark:text-neutral-400">
                User
              </th>
              <th className="px-5 py-3.5 font-medium text-gray-500 dark:text-neutral-400">
                Role
              </th>
              <th className="px-5 py-3.5 font-medium text-gray-500 dark:text-neutral-400">
                Enrollments
              </th>
              <th className="px-5 py-3.5 font-medium text-gray-500 dark:text-neutral-400">
                Certificates
              </th>
              <th className="px-5 py-3.5 font-medium text-gray-500 dark:text-neutral-400">
                Quiz Attempts
              </th>
              <th className="px-5 py-3.5 font-medium text-gray-500 dark:text-neutral-400 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 dark:divide-neutral-900">
            {users.map((u) => (
              <tr
                key={u.id}
                className="hover:bg-gray-50 dark:hover:bg-neutral-900/60 transition-colors"
              >
                <td className="px-5 py-3">
                  <p className="font-semibold text-gray-900 dark:text-white text-xs">
                    {u.name}
                  </p>
                  <p className="text-[11px] text-gray-400 dark:text-neutral-500">
                    {u.email}
                  </p>
                </td>
                <td className="px-5 py-3">
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                      u.role === "ADMIN"
                        ? "bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300"
                        : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                    }`}
                  >
                    {u.role}
                  </span>
                </td>
                <td className="px-5 py-3 text-xs text-gray-600 dark:text-neutral-300">
                  {u.enrollmentsCount}
                </td>
                <td className="px-5 py-3 text-xs text-gray-600 dark:text-neutral-300">
                  {u.certificatesCount}
                </td>
                <td className="px-5 py-3 text-xs text-gray-600 dark:text-neutral-300">
                  {u.quizAttemptsCount}
                </td>
                <td className="px-5 py-3 text-right">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleToggleRole(u)}
                    className="text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 dark:border-neutral-700 hover:bg-gray-50 dark:hover:bg-neutral-900 text-gray-700 dark:text-neutral-200 disabled:opacity-50"
                  >
                    {u.role === "ADMIN" ? "Set Student" : "Make Admin"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
