// 웹책 오프라인 저장. 판 번호는 assemble.py가 index.html·version.json과 함께 찍는다.
// 책 본문은 늘 인터넷에서 새로 받고, 인터넷이 없을 때만 저장본을 연다.
const VERSION = 'survival-ocean-vol1-202612050030';
const FONTS = 'survival-ocean-vol1-fonts';
const CORE = ["./", "index.html", "manifest.json", "vendor/page-flip.browser.js", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "img/art-voyage-prologue.png", "img/bg-base-entrance.webp", "img/bg-damaged-warehouse.webp", "img/bg-deep-trench.webp", "img/bg-glacial-passage-one.webp", "img/bg-glacial-passage-two.webp", "img/bg-glacial.webp", "img/bg-hydrothermal-vent.webp", "img/bg-midwater-coral.webp", "img/bg-nest-shipwreck.webp", "img/bg-shallows.webp", "img/bg-shipwreck-interior.webp", "img/bg-underworld-badlands.webp", "img/bg-underworld-dim.webp", "img/bg-underworld-three.webp", "img/cast-final-clash.png", "img/cast-hero-mystery.png", "img/cast-trio.png", "img/plate-boss-loot.png", "img/plate-cooking.png", "img/plate-deep-fish.png", "img/plate-minerals.png", "img/plate-submarines-core.png", "img/plate-submarines-special.png", "img/scene-abyss-dragon.png", "img/scene-gelaton-warehouse.png", "img/scene-helicoprion.png", "img/scene-mechadion-1890.png", "img/scene-mx3-encounter.png", "img/scene-water-dragon.png", "audio/base-entrance-battle.mp3", "audio/current_and_stone.mp3", "audio/light_through_the_fissure.mp3", "audio/morning_at_the_reef.mp3", "audio/mx3_battle.mp3", "audio/pressure_and_salt.mp3", "audio/pressure_at_twelve_fathoms.mp3", "audio/serrated_mandibles.mp3", "audio/the_sunken_throne.mp3", "audio/the_weight_of_water.mp3"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== FONTS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTS).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  if (url.pathname.endsWith('/version.json')) return;
  if (req.mode === 'navigate' || url.pathname.endsWith('/index.html')) {
    const fresh = new URL('index.html', self.registration.scope); fresh.searchParams.set('t', Date.now());
    e.respondWith(fetch(fresh, { cache: 'no-store' }).then(r => { if (!r.ok) throw r; const copy = r.clone(); caches.open(VERSION).then(c => c.put('index.html', copy)); return r; })
      .catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return r; })));
});
