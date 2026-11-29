import { createAuthClient } from "better-auth/react";
import { adminClient } from "better-auth/client/plugins";
import { getAuthToken, setAuthToken } from "@/lib/auth-token";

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
  fetchOptions: {
    credentials: "include",
    // iOS Safari/WebKit blocks cross-site cookies; Bearer keeps the session.
    auth: {
      type: "Bearer",
      token: () => getAuthToken() || "",
    },
    onSuccess: (ctx) => {
      const authToken = ctx.response.headers.get("set-auth-token");
      if (authToken) setAuthToken(authToken);
    },
  },
  // Avoid focus/refetch races that can leave useSession().isPending stuck true
  // after get-session returns null for logged-out users.
  sessionOptions: {
    refetchOnWindowFocus: false,
    refetchInterval: 0,
  },
});
