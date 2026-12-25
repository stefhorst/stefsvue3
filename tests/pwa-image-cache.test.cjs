const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const ts = require('typescript');

const source = fs.readFileSync(path.join('src-pwa', 'custom-service-worker.ts'), 'utf8');

function createWorker({ production = true, navigationFallbackAvailable = true } = {}) {
  const compiled = ts.transpileModule(source
    .replaceAll('import.meta.env.QUASAR_MODE', "'pwa'")
    .replaceAll('import.meta.env.QUASAR_PROD', String(production))
    .replaceAll('import.meta.env.QUASAR_PWA_FALLBACK_HTML', "'/index.html'"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText;
  const listeners = {};
  const stores = new Map();
  let route;
  let fetchImage = async () => ({ status: 0, headers: new Headers() });
  const caches = {
    has: async (name) => stores.has(name),
    delete: async (name) => stores.delete(name),
    open: async (name) => {
      if (!stores.has(name)) stores.set(name, new Map());
      return stores.get(name);
    },
  };
  class CacheableResponsePlugin {
    constructor({ statuses }) { this.statuses = statuses; }
    async cacheWillUpdate({ response }) {
      return this.statuses.includes(response.status) ? response : null;
    }
  }
  class CacheFirst {
    constructor(options) { this.options = options; }
    handleAll({ request }) {
      const response = fetchImage(request);
      const done = response.then(async (result) => {
        let cacheable = result;
        for (const plugin of this.options.plugins) {
          if (cacheable && plugin.cacheWillUpdate) {
            cacheable = await plugin.cacheWillUpdate({ response: cacheable });
          }
        }
        if (cacheable) (await caches.open(this.options.cacheName)).set(request.url, cacheable);
      });
      return [response, done];
    }
  }
  const modules = {
    'workbox-core': { clientsClaim() {} },
    'workbox-precaching': {
      precacheAndRoute() {},
      cleanupOutdatedCaches() {},
      createHandlerBoundToURL() {
        if (!navigationFallbackAvailable) throw new Error('Navigation fallback is not precached');
      },
    },
    'workbox-routing': {
      registerRoute: (match, handler) => { if (!route && handler) route = handler; },
      NavigationRoute: class {},
    },
    'workbox-strategies': { CacheFirst },
    'workbox-expiration': { ExpirationPlugin: class { async deleteCacheAndMetadata() {} } },
    'workbox-cacheable-response': { CacheableResponsePlugin },
  };
  const worker = {
    __WB_MANIFEST: [],
    skipWaiting() {},
    addEventListener: (type, listener) => { listeners[type] = listener; },
  };
  const load = new Function(
    'require', 'exports', 'self', 'caches', 'fetch', 'Request', 'AbortController', 'console',
    compiled,
  );
  class ImageRequest {
    constructor(request, options) { Object.assign(this, request, options); }
  }
  load((name) => modules[name], {}, worker, caches, (request) => fetchImage(request),
    ImageRequest, AbortController, console);

  return {
    stores,
    setFetch: (fn) => { fetchImage = fn; },
    request(url) {
      const pending = [];
      const request = { url, destination: 'image' };
      const response = route({
        request,
        url: new URL(url),
        event: { waitUntil: (promise) => pending.push(promise) },
      });
      return { response, complete: () => Promise.all(pending) };
    },
    async command(command) {
      let reply;
      let pending;
      listeners.message({
        data: command,
        ports: [{ postMessage: (value) => { reply = value; } }],
        waitUntil: (promise) => { pending = promise; },
      });
      await pending;
      assert.equal(reply.ok, true);
    },
  };
}

test('starts in development without a precached navigation fallback', () => {
  assert.doesNotThrow(() => createWorker({ production: false, navigationFallbackAvailable: false }));
});

test('caches opaque images but not visible no-store responses', async () => {
  const worker = createWorker();
  let request = worker.request('https://example.test/opaque.png');
  await request.response;
  await request.complete();
  assert.equal(worker.stores.get('images').has('https://example.test/opaque.png'), true);

  worker.setFetch(async () => ({ status: 200, headers: new Headers({ 'Cache-Control': 'no-store' }) }));
  request = worker.request('https://example.test/private.png');
  await request.response;
  await request.complete();
  assert.equal(worker.stores.get('images').has('https://example.test/private.png'), false);
});

test('logout aborts in-flight images and disables caching until login', async () => {
  const worker = createWorker();
  let started;
  const ready = new Promise((resolve) => { started = resolve; });
  worker.setFetch((request) => new Promise((resolve, reject) => {
    request.signal.addEventListener('abort', () => reject(new Error('aborted')), { once: true });
    started();
  }));
  const request = worker.request('https://example.test/slow.png');
  const failed = assert.rejects(request.response, /aborted/);
  await ready;
  await worker.command('clear-pwa-image-cache');
  await failed;
  assert.equal(worker.stores.has('images'), false);

  worker.setFetch(async () => ({ status: 0, headers: new Headers() }));
  const disabled = worker.request('https://example.test/disabled.png');
  await disabled.response;
  await disabled.complete();
  assert.equal(worker.stores.has('images'), false);

  await worker.command('enable-pwa-image-cache');
  const enabled = worker.request('https://example.test/enabled.png');
  await enabled.response;
  await enabled.complete();
  assert.equal(worker.stores.get('images').has('https://example.test/enabled.png'), true);
});
