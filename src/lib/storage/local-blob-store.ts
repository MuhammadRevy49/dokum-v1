const DB_NAME = "dokum_local_media_v1";
const STORE_NAME = "blobs";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB tidak tersedia di environment ini."));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveLocalBlob(key: string, file: Blob): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(file, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Best effort in local mode; thumbnail Data URL remains available.
  }
}

export async function getLocalBlobUrl(key: string): Promise<string | null> {
  try {
    const db = await openDb();
    const blob = await new Promise<Blob | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result as Blob | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (!blob) return null;
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

export async function deleteLocalBlobs(keys: string[]): Promise<void> {
  if (keys.length === 0) return;
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      for (const key of keys) {
        store.delete(key);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore cleanup failures in local mode
  }
}

export async function clearAllLocalBlobs(): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
}

/**
 * Compress an uploaded event cover image to 16:9 JPEG Data URL for event cards.
 */
export async function compressEventThumbnail16x9(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    return createFallbackFileSvg(file.name, file.type);
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const targetW = 800;
        const targetH = 450;
        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          resolve(createFallbackFileSvg(file.name, file.type));
          return;
        }

        // Center-crop to 16:9
        const srcRatio = img.width / img.height;
        const dstRatio = targetW / targetH;
        let sx = 0;
        let sy = 0;
        let sw = img.width;
        let sh = img.height;

        if (srcRatio > dstRatio) {
          sw = img.height * dstRatio;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / dstRatio;
          sy = (img.height - sh) / 2;
        }

        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve(createFallbackFileSvg(file.name, file.type));
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(createFallbackFileSvg(file.name, file.type));
    };

    img.src = objectUrl;
  });
}

/**
 * Create a lightweight JPEG thumbnail Data URL in the browser so galleries stay fast
 * and remain persistent in local mode without bloating localStorage.
 */
export async function createClientThumbnail(file: File, maxDimension = 480): Promise<string> {
  if (!file.type.startsWith("image/")) {
    return createFallbackFileSvg(file.name, file.type || "video/file");
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          resolve(createFallbackFileSvg(file.name, file.type));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.78);
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve(createFallbackFileSvg(file.name, file.type));
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(createFallbackFileSvg(file.name, file.type));
    };

    img.src = objectUrl;
  });
}

function createFallbackFileSvg(fileName: string, mimeType: string): string {
  const label = mimeType.startsWith("video/") ? "VIDEO" : "MEDIA";
  const safeName = fileName.slice(0, 22).replace(/[<>&"']/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360">
    <rect width="480" height="360" fill="#18181b"/>
    <rect x="24" y="24" width="432" height="312" rx="16" fill="#27272a" stroke="#3f3f46" stroke-width="2"/>
    <text x="240" y="166" fill="#a1a1aa" font-family="DM Sans, sans-serif" font-size="22" font-weight="700" text-anchor="middle">${label}</text>
    <text x="240" y="204" fill="#e4e4e7" font-family="DM Sans, sans-serif" font-size="14" text-anchor="middle">${safeName}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
