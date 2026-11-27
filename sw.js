// Service worker: deixa o app funcionando offline.
// Ao publicar uma nova versão, aumente o número em VERSION para os usuários receberem a atualização.
const VERSION = 'evolua-v4';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css',
  './js/app.js',
  './js/store.js',
  './js/calc.js',
  './js/utils.js',
  './js/ui.js',
  './js/charts.js',
  './js/domain.js',
  './js/data/exercises.js',
  './js/data/programs.js',
  './js/data/foods.js',
  './js/data/meals.js',
  './js/views/onboarding.js',
  './js/views/dashboard.js',
  './js/views/treino.js',
  './js/views/sessao.js',
  './js/views/dieta.js',
  './js/views/evolucao.js',
  './js/views/perfil.js',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Rede primeiro (sempre a versão mais nova quando online); cache quando offline
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('./index.html')))
  );
});
