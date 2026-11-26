import { useQuery } from "@tanstack/react-query";
import { getActivityLogs } from "@/lib/api";
import {
  FileText,
  UserPlus,
  Activity,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { plainActivityDetails } from "@/lib/activity-copy";
import { formatDistanceToNow } from "date-fns";
import { DashCard } from "@/components/dashboard/shell";
import { Link } from "react-router";

const getActionConfig = (action: string) => {
  const a = action.toLowerCase();
  if (a.includes("create") || a.includes("register")) {
    return {
      icon: UserPlus,
      color:
        "bg-orange-100 text-orange-600 dark:bg-orange-500/15 dark:text-orange-300",
    };
  }
  if (a.includes("election") || a.includes("event") || a.includes("article")) {
    return {
      icon: FileText,
      color:
        "bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300",
    };
  }
  if (a.includes("dues") || a.includes("paid") || a.includes("verify")) {
    return {
      icon: CheckCircle2,
      color:
        "bg-green-100 text-green-600 dark:bg-emerald-500/15 dark:text-emerald-300",
    };
  }
  if (a.includes("error") || a.includes("ban")) {
    return {
      icon: AlertCircle,
      color: "bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-300",
    };
  }
  return {
    icon: Activity,
    color: "bg-muted text-muted-foreground",
  };
};

export function RecentActivity({
  embedded = false,
  delay = 0,
}: {
  embedded?: boolean;
  delay?: number;
}) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["activities-log", 1],
    queryFn: () => getActivityLogs({ page: 1, limit: 5 }),
    placeholderData: (previousData) => previousData,
  });

  const body = (
    <>
      {!embedded ? (
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold tracking-tight">
              Recent activity
            </h2>
            <p className="text-xs text-muted-foreground">
              Latest actions across the portal
            </p>
          </div>
          <Link to="/activities-log" className="text-xs font-semibold text-primary">
            Full log
          </Link>
        </div>
      ) : null}

      {isLoading ? (
        <div className="flex items-center justify-center py-10">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : isError ? (
        <p className="py-6 text-center text-xs text-red-500">
          Error loading activities.
        </p>
      ) : (
        <div className="space-y-4">
          {(data?.res || []).length === 0 ? (
            <div className="py-10 text-center">
              <Activity className="mx-auto mb-2 h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm italic text-muted-foreground">
                No recent activity found.
              </p>
            </div>
          ) : (
            (data?.res || []).map((log) => {
              const { icon: Icon, color } = getActionConfig(log.action);
              const details = plainActivityDetails(log.action, log.details);
              const actionKey = log.action
                .trim()
                .toLowerCase()
                .replace(/[.!]+$/, "");
              const detailKey = details
                .trim()
                .toLowerCase()
                .replace(/[.!]+$/, "");
              const showDetails =
                Boolean(details) &&
                detailKey !== actionKey &&
                (detailKey.length > actionKey.length + 12 ||
                  !detailKey.startsWith(actionKey));
              return (
                <div key={log._id} className="flex gap-3">
                  <div
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl",
                      color,
                    )}
                  >
                    <Icon size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {log.action}
                      </p>
                      <span className="shrink-0 text-[10px] font-medium uppercase text-muted-foreground">
                        {formatDistanceToNow(new Date(log.createdAt), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">
                        {log.user?.name}
                      </span>
                      {showDetails ? ` · ${details}` : ""}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </>
  );

  if (embedded) return body;
  return <DashCard delay={delay}>{body}</DashCard>;
}
