const CACHE = "notes-app-v1";
const FILES = ["./", "./index.html", "./style.css", "./script.js", "./icon.svg"];

// Save the app files when installed
self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(FILES);
    })
  );
});

// Serve saved files first, so the app works offline
self.addEventListener("fetch", function (e) {
  e.respondWith(
    caches.match(e.request).then(function (cached) {
      return cached || fetch(e.request);
    })
  );
});