import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getActivityLogs } from "@/lib/api";
import CustomPagination from "@/components/global/CustomPagination";
import GlobalSearch from "@/components/global/GlobalSearch";
import {
  DashCard,
  DashPage,
  PageHeader,
} from "@/components/dashboard/shell";
import type { ActivityLog } from "@/types";
import {
  activityDetailsMatter,
  plainActivityDetails,
} from "@/lib/activity-copy";
import { cn } from "@/lib/utils";
import { format, isToday, isYesterday, isThisWeek } from "date-fns";
import {
  Activity,
  Ban,
  ChevronDown,
  Maximize2,
  Pencil,
  Plus,
  Trash2,
  UserPlus,
  type LucideIcon,
} from "lucide-react";

export function meta() {
  return [{ title: "System Activities · LAPS" }];
}

type FeedGroup = {
  label: string;
  items: ActivityLog[];
};

function asDate(value: Date | string) {
  return new Date(value);
}

function groupLogs(logs: ActivityLog[]): FeedGroup[] {
  const buckets: Record<string, ActivityLog[]> = {
    Today: [],
    Yesterday: [],
    "This week": [],
    Earlier: [],
  };

  for (const log of logs) {
    const date = asDate(log.createdAt);
    if (isToday(date)) buckets.Today.push(log);
    else if (isYesterday(date)) buckets.Yesterday.push(log);
    else if (isThisWeek(date, { weekStartsOn: 1 })) buckets["This week"].push(log);
    else buckets.Earlier.push(log);
  }

  return Object.entries(buckets)
    .filter(([, items]) => items.length > 0)
    .map(([label, items]) => ({ label, items }));
}

function actionMeta(action: string): {
  Icon: LucideIcon;
  tone: string;
  verb: string;
} {
  const key = action.toLowerCase();
  if (key.includes("ban") || key.includes("unban")) {
    return {
      Icon: Ban,
      tone: "bg-rose-500 text-white",
      verb: key.includes("unban") ? "unbanned" : "banned",
    };
  }
  if (key.includes("delete") || key.includes("remove")) {
    return {
      Icon: Trash2,
      tone: "bg-rose-500 text-white",
      verb: "deleted",
    };
  }
  if (key.includes("create") || key.includes("add") || key.includes("register")) {
    return {
      Icon: UserPlus,
      tone: "bg-emerald-500 text-white",
      verb: "created",
    };
  }
  if (key.includes("update") || key.includes("edit") || key.includes("change")) {
    return {
      Icon: Pencil,
      tone: "bg-sky-500 text-white",
      verb: "updated",
    };
  }
  if (key.includes("new") || key.includes("post")) {
    return {
      Icon: Plus,
      tone: "bg-primary text-primary-foreground",
      verb: "added",
    };
  }
  return {
    Icon: Activity,
    tone: "bg-slate-500 text-white",
    verb: "recorded",
  };
}

function FeedItem({ log }: { log: ActivityLog }) {
  const { Icon, tone } = actionMeta(log.action);
  const date = asDate(log.createdAt);
  const when = format(date, "EEEE, h:mma");
  const role = log.user?.role?.replaceAll("_", " ") || "member";
  const details = plainActivityDetails(log.action, log.details);
  const hasDetails = activityDetailsMatter(log.action, details);
  const name = log.user?.name || "Someone";

  return (
    <div className="relative flex gap-3 pb-6 last:pb-0">
      <div className="relative z-10 flex w-8 shrink-0 justify-center pt-0.5">
        <span
          className={cn(
            "flex size-7 items-center justify-center rounded-full shadow-sm ring-4 ring-background",
            tone,
          )}
        >
          <Icon className="size-3.5" />
        </span>
      </div>

      <div className="min-w-0 flex-1">
        {hasDetails ? (
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm leading-snug text-foreground">
                <span className="font-semibold">{name}</span>
                <span className="text-muted-foreground"> · </span>
                <span className="font-semibold text-primary">{log.action}</span>
              </p>
              <ChevronDown className="mt-0.5 size-4 shrink-0 text-muted-foreground/50" />
            </div>
            <p className="text-xs text-muted-foreground">
              {when}
              <span className="mx-1.5 text-muted-foreground/40">·</span>
              <span className="capitalize">{role}</span>
              {log.user?.email ? (
                <>
                  <span className="mx-1.5 text-muted-foreground/40">›</span>
                  <span>{log.user.email}</span>
                </>
              ) : null}
            </p>
            <div className="relative rounded-xl border border-black/8 bg-muted/30 px-3.5 py-3 dark:border-white/10 dark:bg-white/5">
              <p className="line-clamp-3 pr-6 text-sm leading-relaxed text-foreground/90">
                {details}
              </p>
              <Maximize2 className="absolute bottom-2.5 right-2.5 size-3.5 text-muted-foreground/45" />
            </div>
          </div>
        ) : (
          <div className="space-y-1 pt-0.5">
            <p className="text-sm leading-snug text-foreground">
              <span className="font-semibold">{name}</span>
              <span className="text-muted-foreground"> · </span>
              <span className="font-medium text-primary">{log.action}</span>
            </p>
            <p className="text-xs text-muted-foreground">
              {when}
              <span className="mx-1.5 text-muted-foreground/40">·</span>
              <span className="capitalize">{role}</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

const ActivitiesLog = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const limit = 20;

  const { data, isLoading, isError } = useQuery({
    queryKey: ["activities-log", page],
    queryFn: () => getActivityLogs({ page, limit }),
    placeholderData: (previousData) => previousData,
  });

  const logs = data?.res || [];
  const pagination = data?.pagination;

  const filteredLogs = useMemo(
    () =>
      logs.filter((log) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
          log.action.toLowerCase().includes(q) ||
          log.details?.toLowerCase().includes(q) ||
          log.user?.name?.toLowerCase().includes(q)
        );
      }),
    [logs, search],
  );

  const groups = useMemo(() => groupLogs(filteredLogs), [filteredLogs]);

  if (isError) {
    return (
      <div className="p-8 text-center font-semibold text-destructive">
        Error loading activity logs.
      </div>
    );
  }

  if (isLoading && logs.length === 0) {
    return (
      <div className="space-y-3 p-1">
        <div className="h-8 w-40 animate-pulse rounded-lg bg-muted/70" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-16 animate-pulse rounded-2xl bg-muted/60" />
        ))}
      </div>
    );
  }

  return (
    <DashPage className="min-w-0">
      <PageHeader
        title="System Activities"
        subtitle="A history of actions recorded across the LAPS admin portal."
      />

      <DashCard className="space-y-5 p-4! sm:p-5!">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold">
              {filteredLogs.length} shown
            </p>
            <p className="text-xs text-muted-foreground">
              Timeline of admin actions, bans, and membership changes.
            </p>
          </div>
          <GlobalSearch
            search={search}
            setSearch={setSearch}
            title="Search activities…"
            className="sm:max-w-sm"
          />
        </div>

        {groups.length === 0 ? (
          <div className="rounded-2xl border border-dashed px-4 py-14 text-center text-sm text-muted-foreground">
            No activity logs found.
          </div>
        ) : (
          <div className="space-y-8">
            {groups.map((group) => (
              <section key={group.label}>
                <h2 className="mb-4 text-sm font-semibold text-foreground">
                  {group.label}
                </h2>
                <div className="relative">
                  {/* Continuous timeline rail — no gaps between items */}
                  <div
                    aria-hidden
                    className="absolute bottom-3 left-4 top-3 w-px -translate-x-1/2 bg-border"
                  />
                  <div>
                    {group.items.map((log) => (
                      <FeedItem key={log._id} log={log} />
                    ))}
                  </div>
                </div>
              </section>
            ))}
          </div>
        )}

        <CustomPagination
          loading={isLoading}
          totalPages={pagination?.totalPages || 0}
          currentPage={pagination?.currentPage || 0}
          setPage={setPage}
        />
      </DashCard>
    </DashPage>
  );
};

export default ActivitiesLog;
