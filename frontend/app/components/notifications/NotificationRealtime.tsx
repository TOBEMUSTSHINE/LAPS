import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { socket } from "@/lib/socket";
import {
  installSoundUnlockGesture,
  playNotificationSound,
  type NotificationSoundKind,
} from "@/lib/notification-sound";
import { registerLapsServiceWorker } from "@/lib/push";

type Payload = {
  id?: string;
  type?: string;
  sound?: NotificationSoundKind;
  title?: string;
  message?: string;
  link?: string;
  priority?: string;
  broadcastId?: string;
  audienceLabel?: string;
};

/**
 * Real-time in-app delivery: invalidate queries, toast, sound.
 * Web Push is handled by the service worker when the tab is backgrounded/closed.
 */
export default function NotificationRealtime({ userId }: { userId?: string }) {
  const client = useQueryClient();

  useEffect(() => {
    const disposeUnlock = installSoundUnlockGesture();
    void registerLapsServiceWorker().catch(() => undefined);

    const onMessage = (event: MessageEvent) => {
      if (event.data?.type === "laps-notification-click" && event.data.url) {
        window.location.assign(String(event.data.url));
      }
    };
    navigator.serviceWorker?.addEventListener("message", onMessage);

    return () => {
      disposeUnlock();
      navigator.serviceWorker?.removeEventListener("message", onMessage);
    };
  }, []);

  useEffect(() => {
    if (!userId) return;

    if (!socket.connected) socket.connect();

    const eventName = `new_notification_${userId}`;
    const onNotify = (payload?: Payload) => {
      client.invalidateQueries({ queryKey: ["notifications"] });
      if (payload?.type === "dues") {
        void authClient.getSession();
        client.invalidateQueries({ queryKey: ["ai-study"] });
        client.invalidateQueries({ queryKey: ["my-dues"] });
      }

      const dedupe =
        payload?.id ||
        payload?.broadcastId ||
        `${payload?.title}-${payload?.message}`;
      const sound = payload?.sound ?? "default";
      void playNotificationSound(sound, dedupe);

      if (payload?.title) {
        const isBlast =
          payload.type === "broadcast" || payload.priority === "critical";
        toast(payload.title, {
          description: payload.message,
          duration: isBlast ? 10_000 : 4500,
          className: isBlast
            ? "border-amber-400/80! bg-amber-50! dark:bg-amber-950/40!"
            : undefined,
          action: payload.link
            ? {
                label: "Open",
                onClick: () => window.location.assign(payload.link!),
              }
            : undefined,
        });
      }
    };

    socket.on(eventName, onNotify);
    return () => {
      socket.off(eventName, onNotify);
    };
  }, [userId, client]);

  return null;
}
