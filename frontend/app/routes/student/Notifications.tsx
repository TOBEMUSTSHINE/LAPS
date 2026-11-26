import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import { toast } from "sonner";
import { Bell, Megaphone, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fetchNotifications, markAsRead } from "@/lib/api";
import { formatWhen, queryError } from "@/components/laps/format";
import type { Notification } from "@/types";
import { DashCard, DashPage, PageHeader } from "@/components/dashboard/shell";
import NotificationPreferences from "@/components/notifications/NotificationPreferences";
import { cn } from "@/lib/utils";

export function meta() {
  return [{ title: "Notifications · LAPS" }];
}

export default function StudentNotifications() {
  const client = useQueryClient();
  const notes = useQuery({
    queryKey: ["notifications"],
    queryFn: fetchNotifications,
  });
  const read = useMutation({
    mutationFn: markAsRead,
    onSuccess: () => client.invalidateQueries({ queryKey: ["notifications"] }),
    onError: (error) => toast.error(queryError(error)),
  });
  const list = (notes.data?.notifications ?? []) as Notification[];
  const ordered = [...list].sort((a, b) => {
    const aBlast = a.type === "broadcast" ? 1 : 0;
    const bBlast = b.type === "broadcast" ? 1 : 0;
    if (aBlast !== bBlast) return bBlast - aBlast;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <DashPage>
      <PageHeader
        title="Notifications"
        subtitle={`${notes.data?.unreadCount ?? 0} unread · enable browser push so alerts reach you even when LAPS is closed`}
      />

      <NotificationPreferences />

      {notes.isError && (
        <p className="text-sm text-destructive">{queryError(notes.error)}</p>
      )}
      <div className="grid gap-3">
        {ordered.map((note) => {
          const isBlast = note.type === "broadcast";
          return (
            <DashCard
              key={note._id}
              className={cn(
                "flex items-start justify-between gap-3",
                note.isRead && "opacity-70",
                isBlast &&
                  "border-amber-400/50! bg-linear-to-r from-amber-500/15 via-orange-400/5 to-transparent shadow-[inset_4px_0_0_0_rgb(245,158,11)]",
              )}
            >
              <div className="flex gap-3">
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-2xl",
                    isBlast
                      ? "bg-amber-500 text-white shadow-md shadow-amber-500/30"
                      : "bg-primary/8 text-primary",
                  )}
                >
                  {isBlast ? (
                    <Radio className="size-4 animate-pulse" />
                  ) : (
                    <Bell className="size-4" />
                  )}
                </span>
                <div>
                  {isBlast ? (
                    <p className="mb-1 inline-flex items-center gap-1 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.14em] text-white">
                      <Megaphone className="size-3" />
                      Broadcast
                      {note.audienceLabel ? ` · ${note.audienceLabel}` : ""}
                    </p>
                  ) : null}
                  <p className="font-semibold">{note.title}</p>
                  <p className="text-sm text-muted-foreground">{note.message}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatWhen(note.createdAt)}
                  </p>
                  {note.link ? (
                    <Link
                      to={note.link}
                      className="mt-1 inline-block text-xs font-semibold text-primary"
                      onClick={() => {
                        if (!note.isRead) read.mutate(note._id);
                      }}
                    >
                      Open related page
                    </Link>
                  ) : null}
                </div>
              </div>
              {!note.isRead && (
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-full"
                  onClick={() => read.mutate(note._id)}
                >
                  Mark read
                </Button>
              )}
            </DashCard>
          );
        })}
        {notes.isSuccess && list.length === 0 && (
          <DashCard>
            <p className="py-6 text-center text-sm text-muted-foreground">
              You are all caught up.
            </p>
          </DashCard>
        )}
      </div>
    </DashPage>
  );
}
