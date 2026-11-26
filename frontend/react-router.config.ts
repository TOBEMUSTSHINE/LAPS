import type { Config } from "@react-router/dev/config";

export default {
  // Client SPA — all app data comes from the Express API via React Query.
  // SSR navigations were blocking each tab click on a server round-trip
  // before the page could even start fetching its content.
  ssr: false,
} satisfies Config;
