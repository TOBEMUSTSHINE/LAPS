import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { BellRing, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  getNotificationPrefs,
  updateNotificationPrefs,
} from "@/lib/api";
import { queryError } from "@/components/laps/format";
import {
  currentPushPermission,
  pushSupported,
  subscribeToPush,
  unsubscribeFromPush,
} from "@/lib/push";
import {
  getSoundPrefEnabled,
  setSoundPrefEnabled,
  unlockNotificationAudio,
} from "@/lib/notification-sound";
import type { NotificationPrefs } from "@/types";

const TOGGLES: { key: keyof NotificationPrefs; label: string; hint: string }[] =
  [
    {
      key: "sound",
      label: "Notification sounds",
      hint: "Play a chime when something new arrives while LAPS is open",
    },
    {
      key: "push",
      label: "Browser push",
      hint: "Allow delivery when LAPS is in the background or closed",
    },
    {
      key: "inApp",
      label: "In-app centre",
      hint: "Show alerts in the notification bell and history",
    },
    {
      key: "academic",
      label: "Academic & learning",
      hint: "Packs, quizzes, and academic notices",
    },
    {
      key: "events",
      label: "Events",
      hint: "Programme publishes and reminders",
    },
    {
      key: "admin",
      label: "Admin broadcasts",
      hint: "Association-wide announcements (recommended on)",
    },
    {
      key: "dues",
      label: "Dues updates",
      hint: "Receipt verification and payment status",
    },
    {
      key: "chat",
      label: "Messages",
      hint: "Direct message alerts",
    },
    {
      key: "routine",
      label: "Routine updates",
      hint: "Lower-priority system notices",
    },
  ];

export default function NotificationPreferences() {
  const client = useQueryClient();
  const prefsQuery = useQuery({
    queryKey: ["notification-prefs"],
    queryFn: getNotificationPrefs,
  });
  const [permission, setPermission] = useState<
    NotificationPermission | "unsupported"
  >("default");
  const [localSound, setLocalSound] = useState(true);

  useEffect(() => {
    void currentPushPermission().then(setPermission);
    setLocalSound(getSoundPrefEnabled());
  }, []);

  const save = useMutation({
    mutationFn: updateNotificationPrefs,
    onSuccess: (data) => {
      client.setQueryData(["notification-prefs"], {
        ...prefsQuery.data,
        prefs: data.prefs,
      });
      if (typeof data.prefs.sound === "boolean") {
        setSoundPrefEnabled(data.prefs.sound);
        setLocalSound(data.prefs.sound);
      }
      toast.success("Preferences saved");
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const prefs = prefsQuery.data?.prefs;
  const pushConfigured = prefsQuery.data?.pushConfigured ?? false;

  async function enablePush() {
    try {
      await unlockNotificationAudio();
      await subscribeToPush();
      setPermission("granted");
      if (prefs && !prefs.push) {
        save.mutate({ ...prefs, push: true });
      }
      toast.success("Browser notifications enabled");
    } catch (error) {
      toast.error(queryError(error));
      void currentPushPermission().then(setPermission);
    }
  }

  async function disablePush() {
    try {
      await unsubscribeFromPush();
      if (prefs) save.mutate({ ...prefs, push: false });
      toast.success("Browser push disabled on this device");
    } catch (error) {
      toast.error(queryError(error));
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-black/6 bg-white p-4 dark:border-white/10 dark:bg-card">
        <div className="flex items-start gap-3">
          <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <BellRing className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">Browser notifications</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Like WhatsApp Web — alerts can arrive even when you are logged out
              or on another site, after you grant permission once.
            </p>
            {!pushSupported() ? (
              <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">
                This browser does not support Web Push.
              </p>
            ) : !pushConfigured ? (
              <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">
                Push is not configured on the server yet (VAPID keys).
              </p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {permission === "granted" ? (
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-full"
                    onClick={() => void disablePush()}
                  >
                    Disable on this device
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    className="rounded-full"
                    onClick={() => void enablePush()}
                  >
                    Enable browser notifications
                  </Button>
                )}
                <p className="w-full text-[11px] text-muted-foreground">
                  Status: {permission}
                  {typeof window !== "undefined" &&
                  window.location.protocol !== "https:" &&
                  window.location.hostname !== "localhost"
                    ? " · HTTPS is required in production"
                    : ""}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-black/6 bg-white p-4 dark:border-white/10 dark:bg-card">
        <div className="mb-3 flex items-center gap-2">
          {localSound ? (
            <Volume2 className="size-4 text-primary" />
          ) : (
            <VolumeX className="size-4 text-muted-foreground" />
          )}
          <p className="text-sm font-semibold">Delivery preferences</p>
        </div>
        <div className="space-y-3">
          {TOGGLES.map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between gap-3 rounded-2xl bg-muted/40 px-3 py-2.5"
            >
              <div className="min-w-0">
                <Label htmlFor={`pref-${item.key}`} className="text-sm">
                  {item.label}
                </Label>
                <p className="text-[11px] text-muted-foreground">{item.hint}</p>
              </div>
              <Switch
                id={`pref-${item.key}`}
                checked={Boolean(prefs?.[item.key])}
                disabled={!prefs || save.isPending}
                onCheckedChange={(checked) => {
                  if (!prefs) return;
                  if (item.key === "sound") {
                    setSoundPrefEnabled(checked);
                    setLocalSound(checked);
                    if (checked) void unlockNotificationAudio();
                  }
                  save.mutate({ ...prefs, [item.key]: checked });
                }}
              />
            </div>
          ))}
        </div>
        {prefsQuery.isError ? (
          <p className="mt-2 text-sm text-destructive">
            {queryError(prefsQuery.error)}
          </p>
        ) : null}
      </div>
    </div>
  );
}
