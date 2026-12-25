/*
 * This file (which will be your service worker)
 * is picked up by the build system ONLY if
 * quasar.config.js > pwa > workboxMode is set to "injectManifest"
 */

declare const self: ServiceWorkerGlobalScope & typeof globalThis;

import { clientsClaim } from 'workbox-core';
import {
  precacheAndRoute,
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
} from 'workbox-precaching';
import { registerRoute, NavigationRoute } from 'workbox-routing';
import { CacheFirst } from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';

self.skipWaiting();
clientsClaim();

// Use with precache injection
precacheAndRoute(self.__WB_MANIFEST);

cleanupOutdatedCaches();

const IMAGE_CACHE = 'images';
const DISABLED_IMAGE_CACHE = 'pwa-images-disabled-v1';
const expiration = new ExpirationPlugin({
  maxEntries: 100,
  maxAgeSeconds: 30 * 24 * 60 * 60,
});
const imageStrategy = new CacheFirst({
  cacheName: IMAGE_CACHE,
  plugins: [
    new CacheableResponsePlugin({ statuses: [0, 200] }),
    {
      cacheWillUpdate: async ({ response }) =>
        /\bno-store\b/i.test(response.headers.get('Cache-Control') || '') ? null : response,
    },
    expiration,
  ],
});
const imageRequests = new Map<AbortController, Promise<void>>();
let imageCachePaused = false;
let commandQueue: Promise<void> = Promise.resolve();

self.addEventListener('message', (event) => {
  if (!event.ports[0]) return;
  if (event.data === 'clear-pwa-image-cache') {
    imageCachePaused = true;
    const pending = [...imageRequests.entries()];
    pending.forEach(([controller]) => controller.abort());
    const command = commandQueue.then(async () => {
      await caches.open(DISABLED_IMAGE_CACHE);
      await Promise.allSettled(pending.map(([, done]) => done));
      await expiration.deleteCacheAndMetadata();
      await caches.delete(IMAGE_CACHE);
    });
    commandQueue = command.catch(() => undefined);
    event.waitUntil(command.then(
      () => event.ports[0].postMessage({ ok: true }),
      (error) => event.ports[0].postMessage({ ok: false, error: String(error) }),
    ));
  } else if (event.data === 'enable-pwa-image-cache') {
    const command = commandQueue.then(async () => {
      await caches.delete(DISABLED_IMAGE_CACHE);
      imageCachePaused = false;
    });
    commandQueue = command.catch(() => undefined);
    event.waitUntil(command.then(
      () => event.ports[0].postMessage({ ok: true }),
      (error) => event.ports[0].postMessage({ ok: false, error: String(error) }),
    ));
  }
});

registerRoute(
  ({ request }) => request.destination === 'image',
  ({ event, request, url }) => {
    const controller = new AbortController();
    const operation = (async () => {
      let disabled: boolean;
      try {
        disabled = await caches.has(DISABLED_IMAGE_CACHE);
      } catch (error) {
        console.error('PWA-Bildcache konnte nicht geöffnet werden:', error);
        return { response: fetch(request), done: Promise.resolve() };
      }
      if (imageCachePaused || disabled) {
        return { response: fetch(request), done: Promise.resolve() };
      }
      const [response, done] = imageStrategy.handleAll({
        event,
        request: new Request(request, { signal: controller.signal }),
        url,
      });
      return { response, done };
    })();
    const done = operation.then((result) => result.done).finally(() => {
      imageRequests.delete(controller);
    });
    imageRequests.set(controller, done);
    event.waitUntil(done.catch((error) => {
      if (!controller.signal.aborted) console.error('PWA-Bildcache fehlgeschlagen:', error);
    }));
    return operation.then((result) => result.response);
  },
);

// The development precache does not include the navigation fallback.
if (import.meta.env.QUASAR_PROD) {
  registerRoute(
    new NavigationRoute(
      createHandlerBoundToURL(import.meta.env.QUASAR_PWA_FALLBACK_HTML),
      { denylist: [/sw\.js$/, /workbox-(.)*\.js$/] }
    )
  );
}
