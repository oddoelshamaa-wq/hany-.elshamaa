importScripts(
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js",
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js"
);

firebase.initializeApp({
  apiKey: "AIzaSyD0G5AF_5sFIia6coc3HLKxv5wZh6gq9Fg",
  authDomain: "hany-elshamaa.firebaseapp.com",
  projectId: "hany-elshamaa",
  storageBucket: "hany-elshamaa.firebasestorage.app",
  messagingSenderId: "396870826349",
  appId: "1:396870826349:web:8ff58d80c11a0958938264",
  measurementId: "G-YWW2KWMRQH"
});

firebase.messaging().onBackgroundMessage((payload) => {
  const data = payload.data || {};
  if (!data.title) return;
  return self.registration.showNotification(data.title, {
    body: data.body || "حافظ على صلاتك",
    icon: "./icon.svg",
    tag: data.tag || "prayer-reminder",
    renotify: false
  });
});

const CACHE_NAME = "hany-sadaqa-v3";
const APP_FILES = [
  "./",
  "./manifest.json",
  "./icon.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_FILES))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      const appClient = clients.find((client) => "focus" in client);
      return appClient ? appClient.focus() : self.clients.openWindow("./");
    })
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          return response;
        })
        .catch(() => caches.match(event.request).then((cached) => cached || caches.match("./")))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
