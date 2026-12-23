// BACAPASMUIN Service Worker - PWA Offline Caching
const CACHE_NAME = "bacapasmuin-pwa-v3"

const STATIC_PRECACHE = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./BACAPASMUIN.webp",
  "./favicon.svg",
  "./opengraph.png",
]

// Install: Pre-cache core shell
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => {
        return Promise.allSettled(
          STATIC_PRECACHE.map((url) =>
            fetch(url, { cache: "reload" })
              .then((res) => {
                if (res.ok) return cache.put(url, res)
              })
              .catch((err) => {
                console.warn("[SW] Precache skipped for:", url, err)
              }),
          ),
        )
      })
      .then(() => self.skipWaiting()),
  )
})

// Activate: Clean up older caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (key !== CACHE_NAME) {
              return caches.delete(key)
            }
          }),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

// Fetch: Strategy depending on request type
self.addEventListener("fetch", (event) => {
  const { request } = event

  // Only handle GET http(s) requests
  if (request.method !== "GET") return
  if (!request.url.startsWith("http://") && !request.url.startsWith("https://")) {
    return
  }

  const url = new URL(request.url)

  // Bypass caching for Supabase, Google Auth, Google Apps Script redirects, and APIs
  if (
    url.origin !== self.location.origin ||
    url.hostname.includes("supabase.co") ||
    url.hostname.includes("google.com") ||
    url.hostname.includes("googleapis.com") ||
    url.hostname.includes("googleusercontent.com") ||
    url.pathname.startsWith("/api/")
  ) {
    return
  }

  // Handle SPA navigation: Network first, fall back to cached index.html
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", clone))
          }
          return response
        })
        .catch(() =>
          caches
            .match("./index.html")
            .then((cached) => cached || caches.match("./")),
        ),
    )
    return
  }

  // Hashed Vite assets: Cache-first (immutable)
  if (url.pathname.includes("/assets/")) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        if (cachedResponse) return cachedResponse
        return fetch(request).then((networkResponse) => {
          if (
            networkResponse &&
            networkResponse.status === 200 &&
            networkResponse.type === "basic"
          ) {
            const clone = networkResponse.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone))
          }
          return networkResponse
        })
      }),
    )
    return
  }

  // Other same-origin static files (manifest, icons): Network-first with cache fallback
  event.respondWith(
    fetch(request)
      .then((networkResponse) => {
        if (
          networkResponse &&
          networkResponse.status === 200 &&
          networkResponse.type === "basic"
        ) {
          const clone = networkResponse.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone))
        }
        return networkResponse
      })
      .catch(() => caches.match(request)),
  )
})
