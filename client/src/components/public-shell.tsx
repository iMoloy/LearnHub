"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Sidebar } from "@/components/sidebar";
import { Topbar, type TopbarUser } from "@/components/topbar";
import {
  CommandPalette,
  type CommandCourseItem,
} from "@/components/command-palette";

function subscribeSidebar(cb: () => void) {
  window.addEventListener("learnhub-sidebar", cb);
  return () => window.removeEventListener("learnhub-sidebar", cb);
}

function getSidebarCollapsed() {
  return localStorage.getItem("learnhub_sidebar_collapsed") === "1";
}

function getSidebarServerSnapshot() {
  return false;
}

export function PublicShell({
  user,
  courses = [],
  children,
}: {
  user: TopbarUser | null;
  courses?: CommandCourseItem[];
  children: React.ReactNode;
}) {
  const collapsed = useSyncExternalStore(
    subscribeSidebar,
    getSidebarCollapsed,
    getSidebarServerSnapshot
  );
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function toggleCollapse() {
    const next = !collapsed;
    localStorage.setItem("learnhub_sidebar_collapsed", next ? "1" : "0");
    window.dispatchEvent(new Event("learnhub-sidebar"));
  }

  return (
    <div className="min-h-screen flex bg-[#f8f9fa] dark:bg-black transition-colors">
      <Sidebar collapsed={collapsed} onToggleCollapse={toggleCollapse} />
      <div
        className={`flex flex-col flex-1 min-w-0 transition-all duration-200 ${
          collapsed ? "md:ml-[72px]" : "md:ml-[220px]"
        }`}
      >
        <Topbar
          user={user}
          sidebarCollapsed={collapsed}
          onOpenCommand={() => setCommandOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6 mt-14">{children}</main>
      </div>

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        courses={courses}
        isAdmin={user?.role === "ADMIN"}
      />
    </div>
  );
}
