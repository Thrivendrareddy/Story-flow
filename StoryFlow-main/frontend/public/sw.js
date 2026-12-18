const CACHE_NAME = "storyflow-static-v3";
const PUBLIC_STATIC_ASSETS = [
  "/favicon.ico",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/pwa-register.js",
  "/firebase-messaging-sw.js",
];

const OFFLINE_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>StoryFlow Offline</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 24px; color: #1f2937; }
    h1 { margin-bottom: 8px; font-size: 22px; }
    p { margin: 0; line-height: 1.5; }
  </style>
</head>
<body>
  <h1>You are offline</h1>
  <p>Reconnect to continue your StoryFlow learning session.</p>
</body>
</html>`;

function isApiRequest(url) {
  return url.pathname.startsWith("/api/");
}

function isPublicStatic(url) {
  return PUBLIC_STATIC_ASSETS.includes(url.pathname);
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PUBLIC_STATIC_ASSETS);
    }),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
        ),
    ),
  );
  self.clients.claim();
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

async function cacheFirstStatic(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  if (cached) {
    return cached;
  }

  const response = await fetch(request);
  if (response && response.ok) {
    await cache.put(request, response.clone());
  }
  return response;
}

async function networkOnlyNavigation(request) {
  try {
    return await fetch(request);
  } catch {
    return new Response(OFFLINE_HTML, {
      status: 503,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  }
}

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") {
    return;
  }

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  // Never cache auth/data APIs.
  if (isApiRequest(url)) {
    return;
  }

  // Avoid caching personalized HTML.
  if (event.request.mode === "navigate") {
    event.respondWith(networkOnlyNavigation(event.request));
    return;
  }

  if (isPublicStatic(url)) {
    event.respondWith(cacheFirstStatic(event.request));
  }
});
