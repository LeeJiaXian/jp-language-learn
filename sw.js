// Service Worker（由 content-tools/build.js 從 sw-template.js 產生，請勿直接修改 dist/sw.js）
// - 安裝時把核心檔與全部音檔一次快取（v1）；音檔每個單位一個快取，以後要改成只下載選定的單位，只需改這裡
// - 有新版時不自動接手，等頁面送 SKIP_WAITING（使用者點「有更新，點此套用」）
// - 音檔檔名是內容 hash，不會變，所以單位快取跨版本沿用，只補新的、刪掉不再用的
const VERSION = "9e2a4aa2ce79";
const CORE = ["./","app/cards/common.js","app/cards/dialogue-them.js","app/cards/kana.js","app/cards/price.js","app/cards/registry.js","app/cards/sentence.js","app/cards/vocab.js","app/engine/backup.js","app/engine/choices.js","app/engine/dates.js","app/engine/display.js","app/engine/items.js","app/engine/projection.js","app/engine/session.js","app/engine/srs.js","app/main.js","app/screens/backup.js","app/screens/home.js","app/screens/session.js","app/screens/settings.js","app/state.js","app/storage/db.js","app/ui/dom.js","app/ui/player.js","app/ui/ruby.js","app/update.js","data/content.json","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","index.html","manifest.webmanifest","shared/kana.js","shared/numbers.js","shared/schema.js","styles.css"];
const UNITS = {"kana-1":["audio/00cd42ae4f1fa0ff.mp3","audio/10292b19c54fb293.mp3","audio/13828be9e19c78eb.mp3","audio/1b746e4e994478de.mp3","audio/26291b3a5c9445f9.mp3","audio/2700108abc01061b.mp3","audio/2e7f21582eff269a.mp3","audio/3e6666998cda7ddf.mp3","audio/44977eafb0858045.mp3","audio/4bcf3aad2cce7208.mp3","audio/507fc4169d332f99.mp3","audio/52cd7a5f9b3792d9.mp3","audio/5a1fe35728c0d391.mp3","audio/5cce479170559f9d.mp3","audio/5e6245cde1c28914.mp3","audio/6d3ced3a20aad8d7.mp3","audio/83cee0bb80208147.mp3","audio/8752e27ad5cb0777.mp3","audio/8c39aa51ee6ea87a.mp3","audio/917c7cd290d969c2.mp3","audio/9e9be045e94b47c4.mp3","audio/b7095d06cc5a9281.mp3","audio/c0ab9489ff6fd8c9.mp3","audio/c1db976b1f166275.mp3","audio/c8b0418eb4c84027.mp3","audio/cefe8b2c81c0b461.mp3","audio/e474cca4cb91c102.mp3","audio/e98b676d1c669eb5.mp3","audio/ea0b975bacaf7086.mp3","audio/eb05327f4ed38fd3.mp3"],"kana-2":["audio/0b67f04c939b7062.mp3","audio/17e0013db2c53730.mp3","audio/209e161f339d79ec.mp3","audio/2e41d26302089831.mp3","audio/36b13db1e6a8c93b.mp3","audio/36ef325c2611daaa.mp3","audio/3a226b4fa5b88646.mp3","audio/42f6acee403d5cef.mp3","audio/4481c965edb56497.mp3","audio/490d03e644853c08.mp3","audio/496cdbcd9e834cc1.mp3","audio/49a75bad09438c00.mp3","audio/4d5ae72668efc29a.mp3","audio/5443e50aed01f7e5.mp3","audio/6fb2bb7247ded1d8.mp3","audio/733a6d25a830a4d0.mp3","audio/87edb897fb88b807.mp3","audio/8841141d048d0c6b.mp3","audio/8f7c73d7203fd346.mp3","audio/93acec8c8cd60420.mp3","audio/941161dd49b83011.mp3","audio/9de6415539dc177d.mp3","audio/bfce86b46e123aa9.mp3","audio/c4609efa97899b81.mp3","audio/cfe921f6c30ff692.mp3","audio/e3036739aca13eb3.mp3","audio/e812336350176e70.mp3","audio/f9e6877a1d2bf9ea.mp3","audio/fa85d89912f0cc1a.mp3","audio/fc1353e172a1f1bb.mp3"],"konbini":["audio/015396890a2abca9.mp3","audio/03375fb11f4155df.mp3","audio/06d1d3c7bff437e7.mp3","audio/0714b7d71e54962c.mp3","audio/0ad728373c82a6e6.mp3","audio/0c46c744d98b98b3.mp3","audio/0cf7a97cc049c72d.mp3","audio/0eab87ba4d88bb6a.mp3","audio/1a16e0fc44f742c3.mp3","audio/1a2d7a7691631d6c.mp3","audio/1c7ad5aab4b7d63c.mp3","audio/20bbbe1ad0379d9d.mp3","audio/2118321deb410279.mp3","audio/22f006c51b6a4ea1.mp3","audio/258f4a29985f5747.mp3","audio/28705c0642c0a753.mp3","audio/2e58d728e03190a4.mp3","audio/323ef3889b6e99a3.mp3","audio/3b909742d553e0ba.mp3","audio/3c49cf1ccb3e42bf.mp3","audio/3dcb75d1f8e59a0c.mp3","audio/4279e4df427269a7.mp3","audio/42babe84f2940e03.mp3","audio/49f6e92b40a67308.mp3","audio/4c463b0ab60057bb.mp3","audio/4e4e60934204f902.mp3","audio/529b0c6e786821c1.mp3","audio/5940549947f8a11d.mp3","audio/606ecd4fbd61c07c.mp3","audio/61501a8b7577a1d9.mp3","audio/629a451a8b388350.mp3","audio/634231328d69a4e3.mp3","audio/6cda9a44c36f96c8.mp3","audio/6f29076f24ad4775.mp3","audio/71753b7390c476c5.mp3","audio/78a52c274335440d.mp3","audio/829275841c117b90.mp3","audio/82d1997673b14b64.mp3","audio/84ba1f358b668699.mp3","audio/84df61c2ffe950ac.mp3","audio/8d3a18a5554642f9.mp3","audio/8dd26036f41cc310.mp3","audio/8eb9b5c3354563c9.mp3","audio/8ed49548ad2cd71c.mp3","audio/96611b017706ab3c.mp3","audio/96868406b378158f.mp3","audio/97872ad343259c27.mp3","audio/99740c4bde929b76.mp3","audio/9bddf5219e268ab2.mp3","audio/aae2f7bc5d65671e.mp3","audio/c0c96f94aff5ebf4.mp3","audio/c8d3f622520d96e6.mp3","audio/cafec9215ad28f31.mp3","audio/cd664d3845eadb36.mp3","audio/cd7d5eea21136a57.mp3","audio/ceca78efbe7f6181.mp3","audio/d47299006684d2c7.mp3","audio/dfaa570d9e442ffe.mp3","audio/e636c055fda45262.mp3","audio/eae9c627725ba9d0.mp3","audio/ee834b64236b328d.mp3","audio/f15b5d14ea84ac7c.mp3","audio/f280a2a18cd46089.mp3","audio/f29e0ea3111bcb39.mp3","audio/fd32d001e16fc381.mp3"],"numbers":["audio/0138706b9a114bec.mp3","audio/0238ca77978297e6.mp3","audio/02ce17fe9fdd7121.mp3","audio/0ea52df1f625f126.mp3","audio/2174e9c0d6d6f87d.mp3","audio/2230061e8356ee8c.mp3","audio/2917223c9efa731b.mp3","audio/295e087f0a9c4dd1.mp3","audio/29cebb64f3d8fb3e.mp3","audio/2a0f0b8e5254d2c1.mp3","audio/3028cee12aa729e2.mp3","audio/3380ec265baea682.mp3","audio/370d5a84cb3c845c.mp3","audio/3906f80418d36972.mp3","audio/392d524c1bd82ebe.mp3","audio/3d96d1d2168a96d9.mp3","audio/401ad93b4e0394ab.mp3","audio/42b286c2655dfde9.mp3","audio/42f6ce9d92eecf22.mp3","audio/54a24f6a4d193904.mp3","audio/57b87903d17a8064.mp3","audio/585514b4d244f7fc.mp3","audio/5c5a06d45c2eb311.mp3","audio/5d90d0f63b9e9995.mp3","audio/5dcfe91e102cf502.mp3","audio/5ddbcf7309c48b2e.mp3","audio/5dea60a3dc6ee733.mp3","audio/6baba56deca624cd.mp3","audio/73791326dba394ed.mp3","audio/78cef5a84a1ad1b4.mp3","audio/7983a088aafade62.mp3","audio/7b1bc89eb53f8178.mp3","audio/7c2aae45c4246bb4.mp3","audio/7e480c2f2d03b684.mp3","audio/895b19b82a9d2f76.mp3","audio/8dfbaf61f541b777.mp3","audio/8fa2eb6c431c73b5.mp3","audio/92e79b1c93665fc2.mp3","audio/952edd7e0dcd3612.mp3","audio/a4db6497d56c5d82.mp3","audio/a6e172f5b58f9071.mp3","audio/a7076045e883ee03.mp3","audio/adb5e684000c6e07.mp3","audio/b158b1205d06c33b.mp3","audio/b79500f64cdd1318.mp3","audio/bc11f08ae429cc2f.mp3","audio/be6e7b2cdc15bcac.mp3","audio/c049ae919dd53d73.mp3","audio/c265c6dc002d352f.mp3","audio/c273caeb543b4d72.mp3","audio/c35d46a48efa12d5.mp3","audio/c4387552d823a21a.mp3","audio/c772d8bf0f3c22ce.mp3","audio/c818132e477465ac.mp3","audio/cafe656a703df9c7.mp3","audio/d5cec3f3a6395f32.mp3","audio/d65363deb67a0fe9.mp3","audio/e4dce923dc6f26ef.mp3","audio/e5990b23f8f68743.mp3","audio/e9f7ebd5a8c001a3.mp3","audio/eb4185ca1840c212.mp3","audio/f295cadc9f44b210.mp3"],"restaurant":["audio/00852d8e717886c5.mp3","audio/03bdc91b8cbe57a6.mp3","audio/09a7d9d95778f112.mp3","audio/0eab87ba4d88bb6a.mp3","audio/1085656e633eb8e0.mp3","audio/18d23cdd7f042d33.mp3","audio/19b727e068162eb6.mp3","audio/1c71e0ce06593d88.mp3","audio/1c88db700df8c49c.mp3","audio/1e48cf6d662464e1.mp3","audio/36063c20ba5424c7.mp3","audio/3912b7ed57aa00dd.mp3","audio/41cd92363d13b9c9.mp3","audio/4366a1e4d12b95e5.mp3","audio/556bea2c6e6b5af0.mp3","audio/59b4769221ea5032.mp3","audio/59c3afc6a4b89a0b.mp3","audio/65f894ad9540bd31.mp3","audio/67d79812a274ad86.mp3","audio/697774081c74d20e.mp3","audio/6e5891f65eebe4b6.mp3","audio/6fb30b8d1e94e39f.mp3","audio/7b77f06bccbf2d81.mp3","audio/807825e8f394fafe.mp3","audio/83311fb126128ef9.mp3","audio/862a3d10f023f3ae.mp3","audio/86dc5cbda78570a4.mp3","audio/87d20c53603c14fc.mp3","audio/8a2b71e2ad065711.mp3","audio/8d191a6f950b8475.mp3","audio/9632f97f316fa837.mp3","audio/97748105a95d72f8.mp3","audio/9b357e4b4c5d4510.mp3","audio/9f5318b01120fc16.mp3","audio/a0410f5d0dc21586.mp3","audio/a0a5bc72cdc9c916.mp3","audio/a8410755ac1894e3.mp3","audio/aeaba5576261d106.mp3","audio/aee8d0e9e66ab520.mp3","audio/b6a27d5969821fcb.mp3","audio/bce5f19946c9b04e.mp3","audio/bd01e0a7b820b195.mp3","audio/c3e9dfdd67c4c67a.mp3","audio/c743767b6ec5803d.mp3","audio/c908dd9f9cda0f67.mp3","audio/ca2c6d698fc9543a.mp3","audio/cf3ae59153280bcb.mp3","audio/d05f58889427cd36.mp3","audio/d70805cacf378c0a.mp3","audio/de38ac3d51283fdb.mp3","audio/e55f5638ac81eae2.mp3","audio/e63f5fbda29da90b.mp3","audio/e6d19f16181893f5.mp3","audio/ea5957e26c292605.mp3","audio/eda47b62fc4574f5.mp3","audio/fa2d84a33f70e2a9.mp3","audio/fb583e47ad79d092.mp3","audio/fc0ec88866a9b9ca.mp3"]};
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
