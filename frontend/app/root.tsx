import { useState } from "react";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import type { Route } from "./+types/root";
import "./app.css";
import Loader from "@/components/global/Loader";
import RouteErrorScreen from "@/components/global/RouteErrorScreen";
import { TooltipProvider } from "./components/ui/tooltip";
import { ThemeProvider } from "./components/provider/theme";
import ToastProvider from "./components/provider/toast";
import CookieConsent from "./components/legal/CookieConsent";

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.ico", sizes: "any" },
  {
    rel: "icon",
    href: "/favicon-32.png",
    type: "image/png",
    sizes: "32x32",
  },
  {
    rel: "icon",
    href: "/favicon.png",
    type: "image/png",
    sizes: "512x512",
  },
  {
    rel: "apple-touch-icon",
    href: "/apple-touch-icon.png",
    sizes: "180x180",
  },
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var storageKey = "laps-theme";
                  var defaultTheme = "light";
                  var theme = localStorage.getItem(storageKey) || defaultTheme;
                  var supportDarkMode = window.matchMedia("(prefers-color-scheme: dark)").matches;
                  
                  var root = document.documentElement;
                  root.classList.remove("light", "dark");
                  
                  if (theme === "dark" || (theme === "system" && supportDarkMode)) {
                    root.classList.add("dark");
                  } else {
                    root.classList.add("light");
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body>
        <ThemeProvider defaultTheme="light" storageKey="laps-theme">
          <TooltipProvider>{children}</TooltipProvider>
          <ToastProvider />
          <CookieConsent />
        </ThemeProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

/** First paint only — never again on dashboard tab / route switches. */
let appHasHydrated = false;

export function HydrateFallback() {
  if (appHasHydrated) return null;
  return (
    <div className="flex min-h-svh items-center justify-center bg-[#f3f4f6] dark:bg-background">
      <Loader label="Loading LAPS" />
    </div>
  );
}

export default function App() {
  // Sync flag during render so route-chunk Suspense never re-shows the logo.
  appHasHydrated = true;

  // Must be stable across re-renders — a new client each render resets every
  // query to "loading" and leaves the pulsing logo stuck on screen.
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            refetchOnWindowFocus: false,
            staleTime: 30_000,
            // Keep previous route data visible while a new page's query loads.
            placeholderData: (previousData: unknown) => previousData,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
    </QueryClientProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let status: number | undefined;
  let title = "Something went sideways";
  let description =
    "We hit an unexpected snag. You can head home or try again in a moment.";
  let detail: string | undefined;

  if (isRouteErrorResponse(error)) {
    status = error.status;
    if (error.status === 404) {
      title = "This page wandered off";
      description =
        "The link may be outdated, or the page never existed. Let’s get you back on track.";
    } else {
      title = error.statusText || "Request failed";
      description =
        "That request couldn’t be completed. Try again, or return home and continue from there.";
      if (import.meta.env.DEV) {
        detail = `${error.status} ${error.statusText}\n${typeof error.data === "string" ? error.data : ""}`.trim();
      }
    }
  } else if (error && error instanceof Error) {
    title = "Something broke on this page";
    description =
      "An unexpected error stopped this screen from loading. Reloading often clears it.";
    if (import.meta.env.DEV) {
      detail = error.stack || error.message;
    }
  }

  return (
    <RouteErrorScreen
      status={status}
      title={title}
      description={description}
      detail={detail}
    />
  );
}
