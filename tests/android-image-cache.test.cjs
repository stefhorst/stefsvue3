const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join('public', 'android-image-cache-sw.js'), 'utf8');

function createWorker() {
  const listeners = {};
  const stores = new Map();
  let fetchImage = async () => new Response('first');
  const caches = {
    has: async (name) => stores.has(name),
    delete: async (name) => stores.delete(name),
    open: async (name) => {
      if (!stores.has(name)) stores.set(name, new Map());
      const entries = stores.get(name);
      return {
        match: async (request) => entries.get(request.url)?.clone(),
        put: async (request, response) => entries.set(request.url, response.clone()),
        delete: async (request) => entries.delete(request.url),
      };
    },
  };
  vm.runInNewContext(source, {
    self: {
      location: { origin: 'http://localhost' },
      addEventListener: (type, listener) => { listeners[type] = listener; },
    },
    caches,
    URL,
    Request: class {
      constructor(request) { return request; }
    },
    fetch: (request) => fetchImage(request),
    console,
  });

  return {
    caches,
    setFetch: (fn) => { fetchImage = fn; },
    request() {
      let response;
      const pending = [];
      listeners.fetch({
        request: { url: 'https://example.test/image.png', method: 'GET', destination: 'image' },
        waitUntil: (promise) => pending.push(promise),
        respondWith: (promise) => { response = promise; },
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

test('returns cached images while refreshing and when offline', async () => {
  const worker = createWorker();
  let request = worker.request();
  assert.equal(await (await request.response).text(), 'first');
  await request.complete();

  worker.setFetch(async () => new Response('updated'));
  request = worker.request();
  assert.equal(await (await request.response).text(), 'first');
  await request.complete();

  worker.setFetch(async () => { throw new Error('offline'); });
  request = worker.request();
  assert.equal(await (await request.response).text(), 'updated');
  await request.complete();
});

test('logout prevents in-flight requests from restoring cached images', async () => {
  const worker = createWorker();
  let finishFetch;
  worker.setFetch(() => new Promise((resolve) => { finishFetch = resolve; }));
  const request = worker.request();
  await worker.command('clear-image-cache');
  finishFetch(new Response('private'));
  await request.response;
  await request.complete();
  assert.equal(await worker.caches.has('android-images-v1'), false);

  const disabledRequest = worker.request();
  finishFetch(new Response('private'));
  await disabledRequest.response;
  await disabledRequest.complete();
  assert.equal(await worker.caches.has('android-images-v1'), false);
});

test('does not store no-store responses', async () => {
  const worker = createWorker();
  worker.setFetch(async () => new Response('private', { headers: { 'Cache-Control': 'no-store' } }));
  const request = worker.request();
  assert.equal(await (await request.response).text(), 'private');
  await request.complete();
  const cache = await worker.caches.open('android-images-v1');
  assert.equal(await cache.match({ url: 'https://example.test/image.png' }), undefined);
});
