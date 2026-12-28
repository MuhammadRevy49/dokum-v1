const CACHE_NAME = "dokum-offline-v2";
const OFFLINE_URL = "/offline";
const PRECACHE_ASSETS = [
  OFFLINE_URL,
  "/images/state/state-tidak-ada-internet.svg",
  "/images/logo/dokum-logo.png",
];

function extractAssetPaths(html) {
  const urls = new Set();
  const matches = html.matchAll(
    /(\/_next\/static\/[^"'\s,\\>]+\.(?:css|js|woff2)|\/_next\/image\?[^"'\s,\\>]+)/g
  );
  for (const match of matches) {
    urls.add(match[1].replace(/&amp;/g, "&"));
  }
  return Array.from(urls);
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await Promise.allSettled(
        PRECACHE_ASSETS.map((url) =>
          cache.add(new Request(url, { cache: "reload" }))
        )
      );

      try {
        const offlineRes = await cache.match(OFFLINE_URL);
        if (offlineRes) {
          const html = await offlineRes.text();
          const assetUrls = extractAssetPaths(html);
          await Promise.allSettled(
            assetUrls.map((url) => cache.add(new Request(url)))
          );
        }
      } catch {
        // Best-effort asset precaching
      }

      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith("dokum-offline-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

function isCacheableAsset(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/_next/image") ||
    url.pathname === "/images/state/state-tidak-ada-internet.svg" ||
    url.pathname === "/images/logo/dokum-logo.png"
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          return await fetch(request);
        } catch {
          const cache = await caches.open(CACHE_NAME);
          const cachedOffline = await cache.match(OFFLINE_URL);
          if (cachedOffline) return cachedOffline;
          return new Response(
            "<!doctype html><html lang='id'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>Dokum - Tidak Ada Internet</title></head><body style='font-family:sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center;text-align:center;padding:24px'><div><h1>Tidak Ada Koneksi Internet</h1><p>Periksa jaringan Anda lalu coba muat ulang.</p></div></body></html>",
            {
              status: 503,
              headers: { "Content-Type": "text/html; charset=utf-8" },
            }
          );
        }
      })()
    );
    return;
  }

  if (isCacheableAsset(url)) {
    event.respondWith(
      (async () => {
        try {
          const networkResponse = await fetch(request);
          if (networkResponse && networkResponse.ok) {
            const cache = await caches.open(CACHE_NAME);
            cache.put(request, networkResponse.clone());
          }
          return networkResponse;
        } catch {
          const cache = await caches.open(CACHE_NAME);
          const cached = await cache.match(request);
          if (cached) return cached;
          throw new Error("Asset unavailable offline");
        }
      })()
    );
  }
});
