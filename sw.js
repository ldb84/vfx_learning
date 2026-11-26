// Cambia VERSIONE ogni volta che aggiorni un corso: la app scarica la nuova copia.
const VERSIONE = 'corsi-v5';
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
  './corsi/color-correction/index.html',
  './corsi/color-correction/img/fig01.png',
  './corsi/color-correction/img/fig02.png',
  './corsi/color-correction/img/fig03.png',
  './corsi/color-correction/img/fig04.png',
  './corsi/color-correction/img/fig05.png',
  './corsi/color-correction/img/fig06.png',
  './corsi/color-correction/img/fig07.png',
  './corsi/color-correction/img/fig08.png',
  './corsi/color-correction/img/fig09.png',
  './corsi/color-correction/img/fig10.png',
  './corsi/color-correction/img/fig11.png',
  './corsi/color-correction/img/fig12.png',
  './corsi/color-correction/img/fig13.png',
  './corsi/color-correction/img/fig14.png',
  './corsi/color-correction/img/fig15.png',
  './corsi/color-correction/img/fig16.png',
  './corsi/color-correction/img/fig17.png',
  './corsi/color-correction/img/fig18.png',
  './corsi/color-correction/img/fig19.png',
  './corsi/color-correction/img/fig20.png',
  './corsi/color-correction/img/fig21.png',
  './corsi/color-correction/img/fig22.png',
  './corsi/color-correction/img/fig23.png',
  './corsi/color-correction/img/fig24.png',
  './corsi/color-correction/img/fig25.png',
  './corsi/color-correction/img/fig26.png',
  './corsi/color-correction/img/fig27.png',
  './corsi/color-correction/img/fig28.png',
  './corsi/color-correction/img/fig29.png',
  './corsi/color-correction/img/fig30.png',
  './corsi/color-correction/img/fig31.png',
  './corsi/color-correction/img/fig32.png',
  './corsi/color-correction/img/fig33.png',
  './corsi/color-correction/img/fig34.png',
  './corsi/color-correction/img/fig35.png',
  './corsi/color-correction/img/fig36.png',
  './corsi/color-correction/img/fig37.png',
  './corsi/color-correction/img/fig38.png',
  './corsi/color-correction/img/fig39.png',
  './corsi/color-correction/img/fig40.png'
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
