/* 离线缓存:页面与样式装包,卡图/PDF 首次访问后缓存 */
const VERSION = "ylbx-v2";
const CORE = [
  "index.html",
  "experience.html",
  "gallery.html",
  "host.html",
  "feedback.html",
  "qr.html",
  "about.html",
  "css/site.css",
  "css/host-feedback.css",
  "js/cards-data.js",
  "js/site.js",
  "js/experience.js",
  "js/gallery.js",
  "js/archive-canvas.js",
  "js/host.js",
  "js/feedback.js",
  "js/qrcode.js",
  "js/qr.js",
  "manifest.webmanifest",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  e.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req)
        .then((res) => {
          if (res.ok && (url.pathname.includes("/assets/"))) {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match("index.html"));
    })
  );
});
