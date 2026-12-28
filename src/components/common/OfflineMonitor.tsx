"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useOffline } from "next/offline";
import { OfflineScreen } from "@/components/common/OfflineScreen";

function subscribeOnlineStatus(callback: () => void): () => void {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getBrowserOfflineSnapshot(): boolean {
  return !navigator.onLine;
}

function getServerOfflineSnapshot(): boolean {
  return false;
}

export function OfflineMonitor() {
  const pathname = usePathname();
  const router = useRouter();
  const nextOffline = useOffline();
  const browserOffline = useSyncExternalStore(
    subscribeOnlineStatus,
    getBrowserOfflineSnapshot,
    getServerOfflineSnapshot
  );
  const [manualOffline, setManualOffline] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);

  useEffect(() => {
    if (
      process.env.NODE_ENV === "production" &&
      "serviceWorker" in navigator
    ) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => {
          // Ignore service worker registration errors in unsupported environments
        });
    }
  }, []);

  const isOffline = nextOffline || browserOffline || manualOffline;

  const handleRetry = async () => {
    setIsRetrying(true);
    try {
      const response = await fetch("/offline", {
        method: "HEAD",
        cache: "no-store",
      });
      if (response.ok) {
        setManualOffline(false);
        router.refresh();
      }
    } catch {
      setManualOffline(true);
    } finally {
      setIsRetrying(false);
    }
  };

  if (!isOffline || pathname === "/offline") {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tidak ada koneksi internet"
      className="fixed inset-0 z-[200] overflow-y-auto bg-background"
    >
      <OfflineScreen
        onRetry={handleRetry}
        isRetrying={isRetrying}
        showHomeLinks={false}
      />
    </div>
  );
}
