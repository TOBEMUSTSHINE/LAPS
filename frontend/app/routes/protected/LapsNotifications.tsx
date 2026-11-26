import { useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Megaphone, Radio, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { broadcastNotification } from "@/lib/api";
import { ACADEMIC_LEVELS, queryError } from "@/components/laps/format";
import {
  DashCard,
  DashPage,
  PageHeader,
} from "@/components/dashboard/shell";
import NotificationPreferences from "@/components/notifications/NotificationPreferences";

export function meta() {
  return [{ title: "Broadcast · LAPS" }];
}

export default function LapsNotifications() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [link, setLink] = useState("/app/notifications");
  const [level, setLevel] = useState("all");

  const audience = useMemo(
    () => (level === "all" ? "All students" : level),
    [level],
  );

  const send = useMutation({
    mutationFn: () =>
      broadcastNotification({
        title,
        message,
        link,
        academicLevel: level,
      }),
    onSuccess: (result) => {
      toast.success(`Broadcast sent to ${result.sent} student(s)`);
      setTitle("");
      setMessage("");
    },
    onError: (error) => toast.error(queryError(error)),
  });

  return (
    <DashPage className="space-y-4">
      <PageHeader
        title="Broadcast centre"
        subtitle="Blast a message to every student — or one academic level. Shows as an impossible-to-miss alert in their bell."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <DashCard className="space-y-3 rounded-3xl! p-4 sm:p-5">
          <div className="space-y-1.5">
            <Label>Audience</Label>
            <Select value={level} onValueChange={setLevel}>
              <SelectTrigger className="h-11 rounded-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All students</SelectItem>
                {ACADEMIC_LEVELS.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item} only
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Title</Label>
            <Input
              className="h-11 rounded-full"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Mid-semester clinic schedule"
              maxLength={120}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Message</Label>
            <Textarea
              className="min-h-32 rounded-2xl"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Write the announcement students will see…"
              maxLength={2000}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Open link (optional)</Label>
            <Input
              className="h-11 rounded-full"
              value={link}
              onChange={(event) => setLink(event.target.value)}
              placeholder="/app/events"
            />
          </div>
          <Button
            className="h-11 w-full rounded-full"
            disabled={!title.trim() || !message.trim() || send.isPending}
            onClick={() => send.mutate()}
          >
            <Send className="size-4" />
            {send.isPending ? "Sending…" : `Send to ${audience}`}
          </Button>
        </DashCard>

        <DashCard className="rounded-3xl! space-y-3 p-4 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Bell preview
          </p>
          <div className="relative overflow-hidden rounded-[1.35rem] bg-linear-to-r from-amber-500/25 via-orange-400/15 to-transparent p-4 shadow-[inset_4px_0_0_0_rgb(245,158,11)]">
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-md shadow-amber-500/30">
                <Radio className="size-4 animate-pulse" />
              </div>
              <div className="min-w-0 space-y-1">
                <p className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.14em] text-white">
                  <Megaphone className="size-3" />
                  Broadcast · {audience}
                </p>
                <p className="text-sm font-semibold text-amber-950 dark:text-amber-50">
                  {title.trim() || "Your title appears here"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {message.trim() ||
                    "Students will see this message with sound + browser push where enabled."}
                </p>
              </div>
            </div>
          </div>
          <ul className="space-y-2 text-xs text-muted-foreground">
            <li>• In-app: amber pulse on the bell + sticky broadcast card</li>
            <li>• Sound: attention chime (if the student left sounds on)</li>
            <li>
              • Browser push: delivered even if they are logged out or on another
              site (when subscribed)
            </li>
          </ul>
        </DashCard>
      </div>

      <div className="space-y-2">
        <h2 className="text-base font-semibold">Your notification settings</h2>
        <p className="text-sm text-muted-foreground">
          Enable browser push on this device so you also receive alerts when the
          dashboard is closed.
        </p>
        <NotificationPreferences />
      </div>
    </DashPage>
  );
}
