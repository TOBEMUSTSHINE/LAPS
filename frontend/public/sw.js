/* LAPS Service Worker — Web Push + notification click routing */

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(Promise.resolve());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let data = {
    title: "LAPS",
    body: "You have a new update",
    url: "/app/notifications",
    tag: "laps-general",
    icon: "/favicon.png",
    badge: "/favicon-32.png",
  };

  try {
    if (event.data) {
      const parsed = event.data.json();
      data = { ...data, ...parsed };
    }
  } catch {
    try {
      const text = event.data?.text();
      if (text) data.body = text;
    } catch {
      /* ignore */
    }
  }

  const options = {
    body: data.body || "Open LAPS for details",
    icon: data.icon || "/favicon.png",
    badge: data.badge || "/favicon-32.png",
    tag: data.tag || "laps-general",
    renotify: Boolean(data.type === "broadcast" || data.priority === "critical"),
    requireInteraction: Boolean(
      data.type === "broadcast" || data.priority === "critical",
    ),
    data: {
      url: data.url || "/app/notifications",
      type: data.type,
      notificationId: data.notificationId,
    },
    vibrate:
      data.type === "broadcast" || data.priority === "critical"
        ? [120, 60, 120]
        : [80],
  };

  event.waitUntil(self.registration.showNotification(data.title || "LAPS", options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = event.notification.data?.url || "/app/notifications";

  event.waitUntil(
    (async () => {
      const all = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });
      for (const client of all) {
        if ("focus" in client) {
          await client.focus();
          if ("navigate" in client) {
            try {
              await client.navigate(target);
              return;
            } catch {
              /* fall through */
            }
          }
          client.postMessage({ type: "laps-notification-click", url: target });
          return;
        }
      }
      await self.clients.openWindow(target);
    })(),
  );
});
