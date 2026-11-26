import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertCircle,
  Bell,
  Megaphone,
  Radio,
  Settings2,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  deleteNotification,
  fetchNotifications,
  markAllNotificationsRead,
  markAsRead,
} from "@/lib/api";
import type { User } from "better-auth";
import type { Notification } from "@/types";
import { canAccessStudentApp } from "@/lib/roles";

export default function Notifications({
  user,
}: {
  user: User & { role?: string | null };
}) {
  const settingsHref = canAccessStudentApp(user.role)
    ? "/app/notifications"
    : "/laps-notifications";
  const [open, setOpen] = useState(false);
  const client = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["notifications", user.id],
    queryFn: fetchNotifications,
    refetchInterval: 60_000,
  });

  const notifications: Notification[] = data?.notifications || [];
  const unreadCount: number = data?.unreadCount || 0;
  const unreadBroadcasts = notifications.filter(
    (n) => !n.isRead && (n.type === "broadcast" || n.priority === "critical"),
  ).length;

  const invalidate = () =>
    client.invalidateQueries({ queryKey: ["notifications"] });

  const readMutation = useMutation({
    mutationFn: markAsRead,
    onSuccess: invalidate,
  });
  const readAll = useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: deleteNotification,
    onSuccess: invalidate,
  });

  // Broadcasts float to the top of the list.
  const ordered = [...notifications].sort((a, b) => {
    const aBlast = a.type === "broadcast" ? 1 : 0;
    const bBlast = b.type === "broadcast" ? 1 : 0;
    if (aBlast !== bBlast) return bBlast - aBlast;
    return (
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "relative",
            unreadBroadcasts > 0 &&
              "animate-pulse ring-2 ring-amber-400/70 ring-offset-2 ring-offset-background",
          )}
          aria-label={
            unreadCount
              ? `${unreadCount} unread notifications`
              : "Notifications"
          }
        >
          {unreadBroadcasts > 0 ? (
            <Megaphone className="size-[1.2rem] text-amber-600 dark:text-amber-400" />
          ) : (
            <Bell className="size-[1.2rem] text-slate-600 dark:text-slate-300" />
          )}
          {unreadCount > 0 ? (
            <span
              className={cn(
                "absolute right-0.5 top-0.5 flex size-4 items-center justify-center rounded-full text-[10px] font-bold text-white",
                unreadBroadcasts > 0 ? "bg-amber-500" : "bg-primary",
              )}
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          ) : null}
        </Button>
      </DialogTrigger>

      <DialogContent className="w-[calc(100%-2rem)] max-w-md gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-md">
        <div className="border-b px-5 pb-4 pt-5">
          <DialogHeader className="space-y-1 text-left">
            <div className="flex items-center justify-between gap-3 pr-6">
              <DialogTitle className="text-lg font-semibold">
                Notifications
              </DialogTitle>
              <div className="flex items-center gap-2">
                {unreadCount > 0 ? (
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                      unreadBroadcasts > 0
                        ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                        : "bg-primary/10 text-primary",
                    )}
                  >
                    {unreadCount} new
                  </span>
                ) : null}
                <Link
                  to={settingsHref}
                  onClick={() => setOpen(false)}
                  className="rounded-full p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label="Notification settings"
                >
                  <Settings2 className="size-4" />
                </Link>
              </div>
            </div>
            <DialogDescription>
              Instant updates — broadcasts, dues, events, and more.
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="max-h-[min(60vh,28rem)] overflow-y-auto">
          {isLoading ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              Loading…
            </div>
          ) : ordered.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-12 text-center text-sm text-muted-foreground">
              <span className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-muted/60">
                <Bell className="size-5 text-muted-foreground/50" />
              </span>
              You&apos;re all caught up.
            </div>
          ) : (
            <ul className="divide-y divide-black/6 dark:divide-white/10">
              {ordered.map((notif) => {
                const isBlast = notif.type === "broadcast";
                return (
                  <li key={notif._id}>
                    <div
                      className={cn(
                        "relative flex w-full items-start gap-3 px-5 py-4 transition-colors",
                        isBlast
                          ? "bg-linear-to-r from-amber-500/20 via-orange-400/10 to-transparent"
                          : !notif.isRead
                            ? "bg-primary/4 hover:bg-muted/40"
                            : "hover:bg-muted/40",
                        isBlast &&
                          !notif.isRead &&
                          "shadow-[inset_4px_0_0_0_rgb(245,158,11)]",
                      )}
                    >
                      {isBlast ? (
                        <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-md shadow-amber-500/30">
                          <Radio className="size-4 animate-pulse" />
                        </div>
                      ) : (
                        <div className="mt-0.5 shrink-0 rounded-full border border-black/6 bg-background p-2 shadow-sm dark:border-white/10">
                          {notif.type === "alert" ||
                          notif.type === "event_reminder" ? (
                            <AlertCircle className="h-4 w-4 text-red-500" />
                          ) : (
                            <Bell className="h-4 w-4 text-primary" />
                          )}
                        </div>
                      )}
                      <Link
                        to={notif.link || "/app/notifications"}
                        onClick={() => {
                          if (!notif.isRead) readMutation.mutate(notif._id);
                          setOpen(false);
                        }}
                        className="min-w-0 flex-1 space-y-1"
                      >
                        {isBlast ? (
                          <p className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.14em] text-white">
                            <Megaphone className="size-3" />
                            Broadcast
                            {notif.audienceLabel
                              ? ` · ${notif.audienceLabel}`
                              : ""}
                          </p>
                        ) : null}
                        <p
                          className={cn(
                            "text-sm font-semibold leading-tight",
                            isBlast
                              ? "text-amber-950 dark:text-amber-50"
                              : !notif.isRead
                                ? "text-foreground"
                                : "text-muted-foreground",
                          )}
                        >
                          {notif.title}
                        </p>
                        <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                          {notif.message}
                        </p>
                        <p className="mt-1 text-[10px] font-medium text-muted-foreground">
                          {new Date(notif.createdAt).toLocaleDateString()} •{" "}
                          {new Date(notif.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </Link>
                      <div className="flex shrink-0 flex-col items-end gap-2">
                        {!notif.isRead ? (
                          <div
                            className={cn(
                              "mt-2 size-2.5 rounded-full",
                              isBlast ? "bg-amber-500" : "bg-primary",
                            )}
                          />
                        ) : null}
                        <button
                          type="button"
                          className="rounded-full p-1.5 text-muted-foreground hover:bg-muted hover:text-destructive"
                          aria-label="Dismiss"
                          onClick={() => remove.mutate(notif._id)}
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {notifications.length > 0 ? (
          <div className="border-t px-4 py-3">
            <Button
              variant="ghost"
              className="h-9 w-full rounded-full text-xs font-semibold text-primary"
              onClick={() => readAll.mutate()}
              disabled={unreadCount === 0 || readAll.isPending}
            >
              Mark all as read
            </Button>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
