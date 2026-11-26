import {
  generateReactHelpers,
  generateUploadButton,
  generateUploadDropzone,
} from "@uploadthing/react";

/** VITE_API_URL is usually `http://host:port/api` — don't append `/api` twice. */
function resolveUploadthingUrl() {
  const raw = String(
    import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  ).replace(/\/$/, "");
  if (raw.endsWith("/api")) return `${raw}/uploadthing`;
  if (raw.endsWith("/api/uploadthing")) return raw;
  return `${raw}/api/uploadthing`;
}

const uploadUrl = resolveUploadthingUrl();

function requestUrl(input: RequestInfo | URL): string {
  if (typeof input === "string") return input;
  if (input instanceof URL) return input.href;
  return input.url;
}

/**
 * Cookies are only needed for our API (better-auth session).
 * UploadThing ingest hosts return ACAO: * and reject credentials: "include".
 */
const uploadFetch: typeof fetch = (input, init) => {
  const url = requestUrl(input);
  const isOurApi =
    url.startsWith(uploadUrl) ||
    url.includes("/api/uploadthing") ||
    url.startsWith("/") ;

  return fetch(input, {
    ...init,
    credentials: isOurApi ? "include" : "omit",
  });
};

export const UploadButton = generateUploadButton({
  url: uploadUrl,
  fetch: uploadFetch,
});
export const UploadDropzone = generateUploadDropzone({
  url: uploadUrl,
  fetch: uploadFetch,
});

export const { useUploadThing, uploadFiles } = generateReactHelpers({
  url: uploadUrl,
  fetch: uploadFetch,
});
