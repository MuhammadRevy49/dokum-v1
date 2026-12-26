"use client";

import { Suspense, useState } from "react";
import { UpgradePlanDialog } from "@/components/common/UpgradePlanDialog";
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
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground md:h-screen md:flex-row md:overflow-hidden">
      <Suspense
        fallback={
          <div className="hidden md:block w-[244px] h-full shrink-0 rounded-r-2xl border-r border-sidebar-border bg-sidebar" />
        }
      >
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        />
      </Suspense>

      <div className="flex min-w-0 flex-1 flex-col md:h-full md:overflow-hidden">
        <Suspense
          fallback={
            <div className="h-16 shrink-0 border-b border-border bg-card" />
          }
        >
          <Navbar
            onOpenCreateEvent={() => setCreateOpen(true)}
            onOpenUpgradePro={() => setUpgradeOpen(true)}
          />
        </Suspense>

        <div className="flex-1 md:overflow-y-auto">
          <main className="mx-auto w-full max-w-[1240px] px-4 py-6 pb-24 sm:px-6 lg:px-8 md:py-7 md:pb-10">
            {children}
          </main>
        </div>
      </div>

      <Suspense fallback={null}>
        <MobileBottomNav />
      </Suspense>
      <CreateEventModal open={createOpen} onOpenChange={setCreateOpen} />
      <UpgradePlanDialog open={upgradeOpen} onOpenChange={setUpgradeOpen} />
    </div>
  );
}
