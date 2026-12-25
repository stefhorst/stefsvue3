const CACHE_NAME = 'android-images-v1';
const DISABLED_CACHE_NAME = 'android-images-disabled-v1';
let cacheGeneration = 0;

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('message', (event) => {
  if (!event.ports[0]) return;
  let action;
  if (event.data === 'clear-image-cache') {
    cacheGeneration++;
    action = caches.open(DISABLED_CACHE_NAME).then(() => caches.delete(CACHE_NAME));
  } else if (event.data === 'enable-image-cache') {
    action = caches.delete(DISABLED_CACHE_NAME);
  } else {
    return;
  }
  event.waitUntil(
    action.then(
      () => event.ports[0].postMessage({ ok: true }),
      (error) => event.ports[0].postMessage({ ok: false, error: String(error) }),
    ),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (
    request.method !== 'GET' ||
    request.destination !== 'image' ||
    !['http:', 'https:'].includes(url.protocol) ||
    url.origin === self.location.origin
  ) return;

  const generation = cacheGeneration;
  const cachePromise = caches.has(DISABLED_CACHE_NAME).then((disabled) =>
    disabled ? null : caches.open(CACHE_NAME),
  ).catch((error) => {
    console.error('Bildcache konnte nicht geöffnet werden:', error);
    return null;
  });
  const update = fetch(new Request(request, { cache: 'no-cache' })).then(async (response) => {
    const cache = await cachePromise;
    if (cache) {
      try {
        if (generation !== cacheGeneration || await caches.has(DISABLED_CACHE_NAME)) return response;
        const noStore = /\bno-store\b/i.test(response.headers.get('Cache-Control') || '');
        if (noStore || response.status === 401 || response.status === 403 || response.status === 404 || response.status === 410) {
          await cache.delete(request);
        } else if (response.ok || response.type === 'opaque') {
          await cache.put(request, response.clone());
        }
      } catch (error) {
        console.error('Bildcache konnte nicht aktualisiert werden:', error);
      }
    }
    return response;
  });

  event.waitUntil(update.then(() => undefined, (error) => {
    console.debug('Bild konnte nicht aktualisiert werden:', error);
  }));
  event.respondWith((async () => {
    const cache = await cachePromise;
    if (cache) {
      try {
        const cached = await cache.match(request);
        if (cached && generation === cacheGeneration && !await caches.has(DISABLED_CACHE_NAME)) return cached;
      } catch (error) {
        console.error('Bildcache konnte nicht gelesen werden:', error);
      }
    }
    return update;
  })());
});
