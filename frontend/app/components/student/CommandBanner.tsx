import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Bell, Info } from "lucide-react";
import { getPublicCommandBanner } from "@/lib/api";
import { cn } from "@/lib/utils";

export default function CommandBanner() {
  const banner = useQuery({
    queryKey: ["command", "public-banner"],
    queryFn: getPublicCommandBanner,
    staleTime: 60_000,
    refetchInterval: 120_000,
  });

  if (!banner.data?.active || !banner.data.message) return null;

  const severity = banner.data.severity || "info";
  const Icon =
    severity === "danger"
      ? AlertTriangle
      : severity === "warning"
        ? Bell
        : Info;

  return (
    <div
      className={cn(
        "mx-3 mt-3 rounded-2xl border px-3.5 py-2.5 text-sm sm:mx-4 md:mx-5",
        severity === "danger" &&
          "border-rose-500/30 bg-rose-500/10 text-rose-900 dark:text-rose-200",
        severity === "warning" &&
          "border-amber-500/30 bg-amber-500/10 text-amber-950 dark:text-amber-200",
        severity === "info" &&
          "border-primary/20 bg-primary/5 text-foreground",
      )}
      role="status"
    >
      <div className="flex items-start gap-2">
        <Icon className="mt-0.5 size-4 shrink-0" />
        <p className="leading-snug">{banner.data.message}</p>
      </div>
    </div>
  );
}
