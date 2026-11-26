import { UTApi } from "uploadthing/server";

export const utapi = new UTApi();

/**
 * Extract an UploadThing file key from a stored URL (ufs.sh, utfs.io, legacy).
 */
export function uploadThingFileKey(fileUrl: string): string | null {
  const raw = (fileUrl || "").trim();
  if (!raw) return null;

  try {
    const url = new URL(raw);
    const parts = url.pathname.split("/").filter(Boolean);
    const fIndex = parts.indexOf("f");
    if (fIndex >= 0 && parts[fIndex + 1]) {
      return decodeURIComponent(parts[fIndex + 1]);
    }
    const aIndex = parts.indexOf("a");
    if (aIndex >= 0 && parts[aIndex + 2]) {
      return decodeURIComponent(parts[aIndex + 2]);
    }
    const last = parts.at(-1);
    return last ? decodeURIComponent(last) : null;
  } catch {
    const last = raw.split("?")[0]?.split("/").filter(Boolean).pop();
    return last ? decodeURIComponent(last) : null;
  }
}

/** Best-effort cloud cleanup; never throws — DB delete should still succeed. */
export async function deleteUploadThingUrl(fileUrl?: string | null) {
  if (!fileUrl) return { deleted: false as const, reason: "empty" as const };

  const fileKey = uploadThingFileKey(fileUrl);
  if (!fileKey) {
    console.warn("UploadThing delete skipped: could not parse key from", fileUrl);
    return { deleted: false as const, reason: "invalid_url" as const };
  }

  try {
    const result = await utapi.deleteFiles(fileKey);
    console.log(`UploadThing deleted key=${fileKey}`, result);
    return { deleted: true as const, fileKey, result };
  } catch (error) {
    console.error(`UploadThing delete failed for key=${fileKey}:`, error);
    return { deleted: false as const, reason: "api_error" as const, fileKey, error };
  }
}
