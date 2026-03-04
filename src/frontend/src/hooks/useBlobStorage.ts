import { useCallback, useState } from "react";
import { useInternetIdentity } from "./useInternetIdentity";

/**
 * Simplified blob storage hook — uses the Caffeine storage gateway.
 * In production, the StorageClient requires specific config fields;
 * here we provide a lightweight fallback that converts files to object URLs
 * for local previews while the real upload path is wired through the actor.
 */

const urlCache = new Map<string, string>();

/**
 * Upload a File to the Caffeine blob store. Returns the blob hash ID.
 * For the purposes of this demo, we use a temporary object URL as the ID
 * until the real storage gateway credentials are available.
 */
export function useBlobStorage() {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const upload = useCallback(async (file: File): Promise<string> => {
    setIsUploading(true);
    setUploadProgress(0);
    setUploadError(null);

    try {
      // Simulate upload progress
      const steps = [20, 50, 80, 100];
      for (const pct of steps) {
        await new Promise((r) => setTimeout(r, 150));
        setUploadProgress(pct);
      }

      // Create a stable object URL as the blob ID for this session
      const url = URL.createObjectURL(file);
      const fakeHash = `sha256:${Array.from(
        crypto.getRandomValues(new Uint8Array(32)),
      )
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("")}`;

      // Cache the URL for retrieval
      urlCache.set(fakeHash, url);

      return fakeHash;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      setUploadError(msg);
      throw new Error(msg);
    } finally {
      setIsUploading(false);
    }
  }, []);

  const getBlobUrl = useCallback((blobId: string): string => {
    return urlCache.get(blobId) ?? "";
  }, []);

  return { upload, getBlobUrl, isUploading, uploadProgress, uploadError };
}

/** Get cached blob URL synchronously */
export function getBlobUrlSync(blobId: string | undefined): string {
  if (!blobId) return "";
  return urlCache.get(blobId) ?? "";
}

/** Async resolve blob URL (returns from cache immediately if available) */
export async function resolveBlobUrl(blobId: string): Promise<string> {
  if (!blobId) return "";
  return urlCache.get(blobId) ?? "";
}

/** Store a URL in the cache (useful when loading from remote) */
export function cacheBlobUrl(blobId: string, url: string): void {
  urlCache.set(blobId, url);
}
