import { createAuthClient } from "better-auth/react";
import { adminClient } from "better-auth/client/plugins";

function resolveAuthBaseUrl() {
  if (import.meta.env.VITE_AUTH_URL) {
    return String(import.meta.env.VITE_AUTH_URL).replace(/\/$/, "");
  }
  const api = String(import.meta.env.VITE_API_URL || "http://localhost:5000/api");
  return api.replace(/\/api\/?$/, "") || "http://localhost:5000";
}

export const authClient = createAuthClient({
  baseURL: resolveAuthBaseUrl(),
  plugins: [adminClient()],
  // Avoid focus/refetch races that can leave useSession().isPending stuck true
  // after get-session returns null for logged-out users.
  sessionOptions: {
    refetchOnWindowFocus: false,
    refetchInterval: 0,
  },
});
