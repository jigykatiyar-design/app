const CACHE = "notes-app-v5";
const FILES = ["./", "./index.html", "./style.css", "./script.js", "./icon.svg", "./icon-192.png", "./icon-512.png"];

// Install: save the files and activate immediately
self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(FILES);
    })
  );
});

// Activate: delete old caches and take control of the open app
self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE; })
            .map(function (k) { return caches.delete(k); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

// Fetch: internet first, saved files only when offline
self.addEventListener("fetch", function (e) {
  e.respondWith(
    fetch(e.request)
      .then(function (response) {
        const copy = response.clone();
        caches.open(CACHE).then(function (cache) { cache.put(e.request, copy); });
        return response;
      })
      .catch(function () {
        return caches.match(e.request);
      })
  );
});