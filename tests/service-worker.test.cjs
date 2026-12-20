const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');

function makeWorker({ cacheNames = [], fetchImpl = async () => ({ ok: true, clone() { return this; } }) } = {}) {
  const listeners = {};
  const deleted = [];
  const puts = [];
  const added = [];
  const cache = {
    async addAll(urls) { added.push(...urls); },
    async put(request, response) { puts.push({ request, response }); }
  };
  const caches = {
    async open() { return cache; },
    async keys() { return cacheNames; },
    async delete(name) { deleted.push(name); return true; },
    async match() { return undefined; }
  };
  const self = {
    registration: { scope: 'https://owner.github.io/frostline/' },
    clients: { async claim() {} },
    skipWaiting: async () => {},
    addEventListener(name, fn) { listeners[name] = fn; }
  };
  const context = { self, caches, fetch: fetchImpl, URL, Response, console };
  vm.runInNewContext(source, context, { filename: 'sw.js' });
  return { listeners, deleted, puts, added, cache };
}

test('activation removes only obsolete Frostline caches', async () => {
  const worker = makeWorker({ cacheNames: ['frostline-v1', 'another-project-cache', 'unrelated'] });
  let pending;
  worker.listeners.activate({ waitUntil(promise) { pending = promise; } });
  await pending;
  assert.deepEqual(worker.deleted, ['frostline-v1']);
});

test('install precaches only same-origin app files', async () => {
  const worker = makeWorker();
  let pending;
  worker.listeners.install({ waitUntil(promise) { pending = promise; } });
  await pending;
  assert.ok(worker.added.length > 0);
  assert.ok(worker.added.every(url => url.startsWith('https://owner.github.io/frostline/')));
});

test('external API requests are left to the network and never cached', () => {
  const worker = makeWorker();
  let responded = false;
  worker.listeners.fetch({
    request: { method: 'GET', url: 'https://api.open-meteo.com/v1/forecast?latitude=64.8&longitude=-147.7', destination: 'empty' },
    respondWith() { responded = true; }
  });
  assert.equal(responded, false);
  assert.equal(worker.puts.length, 0);
});

test('same-origin API-like fetches with empty destination are not cached', () => {
  const worker = makeWorker();
  let responded = false;
  worker.listeners.fetch({
    request: { method: 'GET', url: 'https://owner.github.io/frostline/private-data?x=1', destination: 'empty' },
    respondWith() { responded = true; }
  });
  assert.equal(responded, false);
  assert.equal(worker.puts.length, 0);
});

test('same-origin static assets use the network and are cached', async () => {
  const worker = makeWorker();
  let pending;
  worker.listeners.fetch({
    request: { method: 'GET', url: 'https://owner.github.io/frostline/js/app.js', destination: 'script' },
    respondWith(promise) { pending = promise; }
  });
  assert.ok(pending);
  await pending;
  assert.equal(worker.puts.length, 1);
});
