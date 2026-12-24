// Guarda o app para abrir sem internet. As músicas não passam por aqui: ficam no próprio navegador.
const CACHE = 'infinittracks-8';
const ARQUIVOS = ['./', 'stretch.js', 'lame.js', 'archivo.woff2', 'acordes.js', 'voz-super.mp3', 'voz-cadu.mp3', 'voz-dii.mp3', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png', 'icone-180.png',
  'demo-voz.mp3', 'demo-bateria.mp3', 'demo-baixo.mp3', 'demo-guitarra.mp3', 'demo-piano.mp3', 'demo-outros.mp3'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => /^(multipista|infinittracks)-/.test(k) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const chave = r.mode === 'navigate' ? './' : r;
  const rede = (r.mode === 'navigate' ? fetch(r.url, { cache: 'no-cache' }) : fetch(r)).then(async x => { if (x.ok && x.status === 200) (await caches.open(CACHE)).put(chave, x.clone()); return x; });
  if (r.mode === 'navigate') {
    // A página tenta a versão nova primeiro. Sem internet, ou se demorar, usa a guardada.
    const espera = new Promise(ok => setTimeout(ok, 4000)).then(() => caches.match(chave)).then(x => x || rede);
    e.respondWith(Promise.race([rede, espera]).catch(() => caches.match(chave)).then(x => x || Response.error()));
  } else {
    e.respondWith(caches.match(chave).then(x => x || rede));
    e.waitUntil(rede.catch(() => {}));
  }
});
