const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const { parse } = require('@vue/compiler-sfc');
const ts = require('typescript');

const source = fs.readFileSync('src/components/Album.vue', 'utf8');
const script = parse(source).descriptor.script.content.replaceAll('import.meta.url', "'file:///Album.vue'");
const compiled = ts.transpileModule(script, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;

function createAlbum() {
  const requests = [];
  const messages = [];
  const service = {
    InitbyToken() {},
    get() {
      return new Promise((resolve, reject) => requests.push({ resolve, reject }));
    },
  };
  const modules = {
    '../Services/GlobalService': { globalInfoService: { sendMessage: message => messages.push(message) } },
    '../Services/DataServices': { dataService: service },
    '../router': {},
    quasar: { useQuasar: () => ({ platform: { is: {} } }) },
    vue: require('vue'),
    'src/store/store': { getters: { user: { token: 'test' } } },
    'src/components/Titel.vue': {},
  };
  const exports = {};
  new Function('require', 'exports', compiled)((name) => {
    if (!(name in modules)) throw new Error(`Unexpected import: ${name}`);
    return modules[name];
  }, exports);
  const component = exports.default;
  const instance = {
    Album: [],
    albumRequestId: 0,
    albumLoading: false,
    currentPictures: {},
    fullscreens: {},
    alle: false,
    get albums() { return component.computed.albums.call(this); },
  };
  instance.load = component.methods.load.bind(instance);
  return { instance, requests, messages, component };
}

const media = (typ, link = '/image') => ({ typ, link, id: '1' });
const album = (medias) => ({ medias });

test('shows loading and initializes the first displayed picture or movie', async () => {
  const { instance, requests } = createAlbum();
  const loading = instance.load('2026-12-25', 0, 0);
  assert.equal(instance.albumLoading, true);
  requests[0].resolve([
    album([]),
    album([media('movie'), media('picture')]),
    album([media('movie')]),
  ]);
  await loading;
  assert.equal(instance.albumLoading, false);
  assert.deepEqual(instance.currentPictures, { 0: 'picture-0', 1: 'movie-0' });
});

test('only the latest request updates the album and loading state', async () => {
  const { instance, requests, messages } = createAlbum();
  const first = instance.load('2026-12-25', 1, -1);
  const second = instance.load('2026-12-25', 1, 1);
  requests[0].reject(new Error('old request failed'));
  await first;
  assert.equal(instance.albumLoading, true);
  assert.deepEqual(messages, []);
  const newest = [album([media('picture', '/new')])];
  requests[1].resolve(newest);
  await second;
  assert.equal(instance.albumLoading, false);
  assert.equal(instance.Album, newest);
});

test('reports a failed request and stops loading', async () => {
  const { instance, requests, messages } = createAlbum();
  const loading = instance.load('2026-12-25', 0, 0);
  const error = new Error('failed');
  requests[0].reject(error);
  await loading;
  assert.equal(instance.albumLoading, false);
  assert.equal(messages[0].error, error);
});

test('ignores a stale response after a newer request has completed', async () => {
  const { instance, requests } = createAlbum();
  const first = instance.load('2026-12-25', 1, -1);
  const second = instance.load('2026-12-25', 1, 1);
  const newest = [album([media('picture', '/new')])];
  requests[1].resolve(newest);
  await second;
  requests[0].resolve([album([media('picture', '/old')])]);
  await first;
  assert.equal(instance.Album, newest);
  assert.equal(instance.albumLoading, false);
});
