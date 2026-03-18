const CACHE = "bucaventa-v4";
const ASSETS = ["/", "/index.html", "/manifest.json"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ));
  self.clients.claim();
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});

// ── Recibir mensaje desde la app para mostrar notificación ──
self.addEventListener("message", e => {
  if (e.data?.type === "SHOW_NOTIFICATION") {
    const { title, body, badge, icon, tag } = e.data;
    self.registration.showNotification(title, {
      body,
      icon: icon || "/icon-192.png",
      badge: "/icon-192.png",
      tag: tag || "bv-msg",
      renotify: true,
      vibrate: [200, 100, 200],
      data: { url: "/" }
    });
  }

  if (e.data?.type === "SET_BADGE") {
    if (navigator.setAppBadge) {
      const count = e.data.count;
      if (count > 0) navigator.setAppBadge(count);
      else navigator.clearAppBadge();
    }
  }
});

// ── Al tocar la notificación: abrir la app ──
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
      for (const c of list) {
        if (c.url.includes(self.location.origin)) return c.focus();
      }
      return clients.openWindow("/");
    })
  );
});
