/* 保安管理 点検記録 — Service Worker（オフライン起動用）
   アプリ本体はインストール時に、資料の写真は裏で1枚ずつキャッシュする（写真が無くても失敗しない）。
   index.html を更新したら CACHE の番号を上げること。 */
const CACHE = 'hoan-v9';
const ASSETS = ['./', './index.html', './manifest.json'];
const PHOTOS = ['battery', 'contri', 'contri-back', 'dcleak-setup', 'dgr-hikari-ldg', 'dgr-k2gs', 'dgr-k2gs-back',
  'dgr-ltr-m', 'dgr-ltr-m-term', 'dgr-mdg-a3v', 'dgr-togami-ltr', 'dgr-toko', 'earth-checker', 'gen-oil',
  'gen-panel', 'gr-agf1', 'gr-agf1-back', 'gr-gcl-r2', 'gr-ltr-m1', 'gr-mgr-a3v', 'lfa-agd-n5',
  'lfa-kawamura', 'lfa-national', 'lfa-omron', 'lfa-tateisi', 'mcm8000', 'megger-kew3442',
  'megger-musashi', 'mr8880', 'mr8880-ports', 'ocr-k2ca', 'ocr-k2ca-back', 'ocr-k2ca-do', 'ocr-k2oc',
  'ocr-moc-2ti', 'ocr-moc-a1t', 'ocr-moc-a3t', 'oiltest-color', 'oiltest-kit', 'ovgr-cvg1',
  'ovgr-rpr-k2zc', 'ovgr-rpr-omron', 'pcs-breaker', 'pcs-inside', 'pcs-terminal', 'pf-link', 'set1000',
  'terminal-kit', 'tester-dgr1000kd', 'tester-dgr3050', 'tester-gcr6n', 'tester-ip701g',
  'tester-ipr-meter', 'tester-ipr-power', 'tester-rdf5a', 'tester-vcbt', 'tr-inside', 'uvr-muv-a3v',
  'uvr-muv-back', 'uvr-muv-e1v', 'zct-mitsubishi', 'zct-terminal'].map((f) => './img/' + f + '.jpg');

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS).then(() => {
      PHOTOS.forEach((u) => c.add(u).catch(() => {}));   // 写真は待たない・失敗しても無視
    })).then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => {
      if (res && res.ok && new URL(e.request.url).origin === location.origin) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
