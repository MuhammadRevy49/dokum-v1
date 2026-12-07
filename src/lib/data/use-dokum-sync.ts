"use client";

import { useMemo, useSyncExternalStore } from "react";
import { DOKUM_SYNC_CHANNEL } from "@/lib/data/local-repository";

let currentRevision = 0;
const listeners = new Set<() => void>();
let initializedBridge = false;

function notifyListeners() {
  currentRevision += 1;
  for (const listener of listeners) {
    listener();
  }
}

function ensureBridge() {
  if (initializedBridge || typeof window === "undefined") return;
  initializedBridge = true;

  window.addEventListener("dokum-store-updated", notifyListeners);
  window.addEventListener("storage", notifyListeners);

  if ("BroadcastChannel" in window) {
    const channel = new BroadcastChannel(DOKUM_SYNC_CHANNEL);
    channel.onmessage = () => notifyListeners();
  }
}

function subscribe(listener: () => void): () => void {
  ensureBridge();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getClientRevision(): number {
  return currentRevision;
}

function getServerRevision(): number {
  return -1;
}

/**
 * Subscribe to the Dokum local store (and cross-tab BroadcastChannel/storage updates)
 * without triggering React 19 `set-state-in-effect` warnings or hydration mismatches.
 */
export function useDokumQuery<T>(
  queryFn: () => T,
  serverFallback: T,
  queryKey = ""
): T {
  const revision = useSyncExternalStore(subscribe, getClientRevision, getServerRevision);
  return useMemo(() => {
    if (revision < 0) return serverFallback;
    return queryFn();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revision, queryKey]);
}

export function useDokumReady(): boolean {
  const revision = useSyncExternalStore(subscribe, getClientRevision, getServerRevision);
  return revision >= 0;
}

export function useLocalStorageString(key: string, fallback = ""): [string, (value: string) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => (typeof window === "undefined" ? fallback : window.localStorage.getItem(key) ?? fallback),
    () => fallback
  );

  const setValue = (next: string) => {
    if (typeof window === "undefined") return;
    if (next) {
      window.localStorage.setItem(key, next);
    } else {
      window.localStorage.removeItem(key);
    }
    notifyListeners();
  };

  return [value, setValue];
}
