"use client";

import { Suspense, useState } from "react";
import { CreateEventModal } from "@/components/events/CreateEventModal";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";

export default function DashboardShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Suspense
        fallback={
          <div className="hidden md:block w-[244px] shrink-0 border-r border-sidebar-border bg-sidebar" />
        }
      >
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        />
      </Suspense>

      <div className="flex min-w-0 flex-1 flex-col">
        <Suspense
          fallback={
            <div className="h-16 shrink-0 border-b border-border bg-card" />
          }
        >
          <Navbar onOpenCreateEvent={() => setCreateOpen(true)} />
        </Suspense>

        <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 md:pb-10">
          {children}
        </main>
      </div>

      <Suspense fallback={null}>
        <MobileBottomNav />
      </Suspense>
      <CreateEventModal open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
