// Cambia VERSIONE ogni volta che aggiorni un corso: la app scarica la nuova copia.
const VERSIONE = 'corsi-v4';
const FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './corsi/ai-ml-nuke/index.html',
  './corsi/color-correction/esecuzioni.css',
  './corsi/color-correction/esecuzioni.js',
  './corsi/formulario-espressioni/index.html',
  './corsi/matematica/index.html',
  './corsi/percezione/cervello.html',
  './corsi/percezione/costruzione.html',
  './corsi/percezione/emozioni.html',
  './corsi/percezione/glossario.html',
  './corsi/percezione/index.html',
  './corsi/percezione/luce-colore.html',
  './corsi/percezione/occhio.html',
  './corsi/percezione/salienza.html',
  './corsi/percezione/vfx.html',
  './corsi/percezione/assets/course.js',
  './corsi/percezione/assets/glossario.js',
  './corsi/percezione/assets/salienza.js',
  './corsi/percezione/assets/scene.js',
  './corsi/percezione/assets/style.css',
  './corsi/prospettiva/index.html',
  './corsi/python-nuke/index.html',
  './corsi/color-correction/index.html'
];

self.addEventListener('install', e => {
  // Ogni file è salvato separatamente: se uno manca, gli altri vengono salvati lo stesso.
  e.waitUntil(caches.open(VERSIONE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => null)))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSIONE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Pagine: prima la rete (per avere gli aggiornamenti), poi la copia salvata se sei offline.
// Altri file (icone, caratteri): prima la copia salvata.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const isPage = req.mode === 'navigate';
  if (isPage) {
    e.respondWith(
      fetch(req).then(r => {
        const copia = r.clone();
        caches.open(VERSIONE).then(c => c.put(req, copia));
        return r;
      }).catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
    );
  } else {
    e.respondWith(
      caches.match(req).then(r => r || fetch(req).then(resp => {
        if (resp.ok || resp.type === 'opaque') {
          const copia = resp.clone();
          caches.open(VERSIONE).then(c => c.put(req, copia));
        }
        return resp;
      }))
    );
  }
});
