// Service Worker（由 content-tools/build.js 從 sw-template.js 產生，請勿直接修改 dist/sw.js）
// - 安裝時把核心檔與全部音檔一次快取（v1）；音檔每個單位一個快取，以後要改成只下載選定的單位，只需改這裡
// - 有新版時不自動接手，等頁面送 SKIP_WAITING（使用者點「有更新，點此套用」）
// - 音檔檔名是內容 hash，不會變，所以單位快取跨版本沿用，只補新的、刪掉不再用的
const VERSION = "2cc2dbc60b9c";
const CORE = ["./","app/cards/common.js","app/cards/dialogue-them.js","app/cards/kana.js","app/cards/registry.js","app/cards/sentence.js","app/cards/vocab.js","app/engine/backup.js","app/engine/choices.js","app/engine/dates.js","app/engine/display.js","app/engine/items.js","app/engine/projection.js","app/engine/session.js","app/engine/srs.js","app/main.js","app/screens/backup.js","app/screens/home.js","app/screens/session.js","app/screens/settings.js","app/state.js","app/storage/db.js","app/ui/dom.js","app/ui/player.js","app/ui/ruby.js","app/update.js","data/content.json","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","index.html","manifest.webmanifest","shared/kana.js","shared/schema.js","styles.css"];
const UNITS = {"kana-1":["audio/00cd42ae4f1fa0ff.mp3","audio/10292b19c54fb293.mp3","audio/13828be9e19c78eb.mp3","audio/1b746e4e994478de.mp3","audio/248f728401bcabe7.mp3","audio/26291b3a5c9445f9.mp3","audio/2700108abc01061b.mp3","audio/2e7f21582eff269a.mp3","audio/3e6666998cda7ddf.mp3","audio/44977eafb0858045.mp3","audio/4bcf3aad2cce7208.mp3","audio/507fc4169d332f99.mp3","audio/52cd7a5f9b3792d9.mp3","audio/5a1fe35728c0d391.mp3","audio/5cce479170559f9d.mp3","audio/5e6245cde1c28914.mp3","audio/6d3ced3a20aad8d7.mp3","audio/6d5ff9644c0ac59e.mp3","audio/847060da931c22ae.mp3","audio/8752e27ad5cb0777.mp3","audio/8c39aa51ee6ea87a.mp3","audio/9e9be045e94b47c4.mp3","audio/b7095d06cc5a9281.mp3","audio/c0ab9489ff6fd8c9.mp3","audio/c8b0418eb4c84027.mp3","audio/cefe8b2c81c0b461.mp3","audio/e474cca4cb91c102.mp3","audio/e98b676d1c669eb5.mp3","audio/ea0b975bacaf7086.mp3","audio/f144420c2c3a54de.mp3"],"konbini":["audio/015396890a2abca9.mp3","audio/03375fb11f4155df.mp3","audio/06d1d3c7bff437e7.mp3","audio/0714b7d71e54962c.mp3","audio/0ad728373c82a6e6.mp3","audio/0c46c744d98b98b3.mp3","audio/0eab87ba4d88bb6a.mp3","audio/1a16e0fc44f742c3.mp3","audio/1c7ad5aab4b7d63c.mp3","audio/20bbbe1ad0379d9d.mp3","audio/2118321deb410279.mp3","audio/22f006c51b6a4ea1.mp3","audio/258f4a29985f5747.mp3","audio/28705c0642c0a753.mp3","audio/2e58d728e03190a4.mp3","audio/323ef3889b6e99a3.mp3","audio/3b909742d553e0ba.mp3","audio/3c49cf1ccb3e42bf.mp3","audio/3dcb75d1f8e59a0c.mp3","audio/4279e4df427269a7.mp3","audio/42babe84f2940e03.mp3","audio/49f6e92b40a67308.mp3","audio/4c463b0ab60057bb.mp3","audio/4e4e60934204f902.mp3","audio/529b0c6e786821c1.mp3","audio/5940549947f8a11d.mp3","audio/606ecd4fbd61c07c.mp3","audio/61501a8b7577a1d9.mp3","audio/629a451a8b388350.mp3","audio/634231328d69a4e3.mp3","audio/6cda9a44c36f96c8.mp3","audio/6f29076f24ad4775.mp3","audio/71753b7390c476c5.mp3","audio/78a52c274335440d.mp3","audio/829275841c117b90.mp3","audio/82d1997673b14b64.mp3","audio/84ba1f358b668699.mp3","audio/84df61c2ffe950ac.mp3","audio/8d3a18a5554642f9.mp3","audio/8dd26036f41cc310.mp3","audio/8eb9b5c3354563c9.mp3","audio/8ed49548ad2cd71c.mp3","audio/96611b017706ab3c.mp3","audio/96868406b378158f.mp3","audio/97872ad343259c27.mp3","audio/99740c4bde929b76.mp3","audio/9bddf5219e268ab2.mp3","audio/aae2f7bc5d65671e.mp3","audio/c0c96f94aff5ebf4.mp3","audio/c8d3f622520d96e6.mp3","audio/cafec9215ad28f31.mp3","audio/cb9b43abff3f53ac.mp3","audio/cd664d3845eadb36.mp3","audio/cd7d5eea21136a57.mp3","audio/ceca78efbe7f6181.mp3","audio/d47299006684d2c7.mp3","audio/dfaa570d9e442ffe.mp3","audio/e636c055fda45262.mp3","audio/eabbb5c87ccdac3d.mp3","audio/eae9c627725ba9d0.mp3","audio/ee834b64236b328d.mp3","audio/f15b5d14ea84ac7c.mp3","audio/f280a2a18cd46089.mp3","audio/f29e0ea3111bcb39.mp3","audio/fd32d001e16fc381.mp3"]};
const CORE_CACHE = `core-${VERSION}`;
const unitCache = (unit) => `unit-${unit}`;
const abs = (path) => new URL(path, self.registration.scope).href;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const core = await caches.open(CORE_CACHE);
    await core.addAll(CORE.map((p) => new Request(p, { cache: 'reload' })));
    for (const [unit, files] of Object.entries(UNITS)) {
      const cache = await caches.open(unitCache(unit));
      const missing = [];
      for (const f of files) if (!(await cache.match(abs(f)))) missing.push(f);
      await cache.addAll(missing);
    }
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keep = new Set([CORE_CACHE, ...Object.keys(UNITS).map(unitCache)]);
    for (const name of await caches.keys()) {
      if (!keep.has(name)) await caches.delete(name);
    }
    for (const [unit, files] of Object.entries(UNITS)) {
      const wanted = new Set(files.map(abs));
      const cache = await caches.open(unitCache(unit));
      for (const req of await cache.keys()) if (!wanted.has(req.url)) await cache.delete(req);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith(caches.open(CORE_CACHE).then((c) => c.match(abs('./'))).then((hit) => hit || fetch(req)));
    return;
  }
  // 先找本版的核心檔，再找單位音檔；都沒有才連網（不會拿到舊版的核心檔）
  event.respondWith((async () => {
    for (const name of [CORE_CACHE, ...Object.keys(UNITS).map(unitCache)]) {
      const hit = await (await caches.open(name)).match(req, { ignoreSearch: true });
      if (hit) return hit;
    }
    return fetch(req);
  })());
});
