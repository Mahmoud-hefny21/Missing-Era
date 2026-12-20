// Offline support for public pages. Admin, API, non-GET and cross-origin requests always use the network.
// The page registers this file with ?v=<deploy>, so each deploy gets its own cache and activate deletes the old ones.
const CACHE = "missing-era-" + (new URL(self.location).searchParams.get("v") || "1");
const OFFLINE = "/offline";

// The offline page must hydrate without the network, so its build files are cached with it.
async function precache() {
  const cache = await caches.open(CACHE);
  const page = await fetch(OFFLINE);
  if (!page.ok) throw Error("Offline page unavailable");
  const html = await page.clone().text();
  const assets = new Set(html.match(/\/_next\/static\/[^"'\s\\)]+/g));
  await Promise.all([...assets].map((u) => cache.add(u).catch(() => {})));
  await cache.put(OFFLINE, page);
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

function store(request, response) {
  if (
    response.ok &&
    response.type === "basic" &&
    // The proxy marks signed-in pages, which may hold staff-only links.
    response.headers.get("x-offline") !== "skip"
  ) {
    const copy = response.clone();
    caches.open(CACHE).then((cache) => cache.put(request, copy));
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin ||
    /^\/(admin|api)(\/|$)/.test(url.pathname)
  )
    return;
  if (url.pathname.startsWith("/_next/static/")) {
    // Build files are content-hashed, so a cached copy never goes stale.
    event.respondWith(
      caches
        .match(request)
        .then((hit) => hit || fetch(request).then((r) => store(request, r))),
    );
  } else if (request.mode === "navigate") {
    // Fresh page when online; the last visited copy, then the offline page, when not.
    event.respondWith(
      fetch(request)
        .then((r) => store(request, r))
        .catch(() =>
          caches.match(request).then((hit) => hit || caches.match(OFFLINE)),
        ),
    );
  }
});
