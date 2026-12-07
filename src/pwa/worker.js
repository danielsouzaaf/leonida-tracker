/* global self, caches, fetch, URL */

const manifest = /* precache */ { version: '', files: [] }
const scope = self.registration.scope
const prefix = `leonida-tracker:${scope}:`
const cacheName = prefix + manifest.version
const assets = new Set(manifest.files.map((file) => new URL(file, scope).href))
const index = new URL('index.html', scope)

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(cacheName).then((cache) => cache.addAll([...assets])),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(
        keys
          .filter((key) => key.startsWith(prefix) && key !== cacheName)
          .map((key) => caches.delete(key)),
      )
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  const isAppNavigation =
    request.mode === 'navigate' &&
    url.origin === index.origin &&
    (url.pathname === index.pathname ||
      url.pathname === new URL(scope).pathname)
  const asset = isAppNavigation ? index.href : request.url
  if (!assets.has(asset)) return

  event.respondWith(
    (async () => {
      const cache = await caches.open(cacheName)
      return (await cache.match(asset)) ?? fetch(request)
    })(),
  )
})
