// 离线缓存：每次更新内容时把 VERSION 改一下，设备联网打开后会自动换成新版
const VERSION = 'lucas-v2.5.0';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'content/math-levels.js', 'content/hanzi.js', 'js/hanzi.js', 'content/english.js', 'js/english.js', 'content/rewards.js', 'fonts/kai.woff2', 'js/characters.js', 'js/mapart.js', 'js/math.js', 'content/logic.js', 'js/play.js', 'content/idioms.js', 'content/idioms-py.js', 'js/idiom.js', 'content/dino.js', 'content/ocean.js', 'content/ocean2.js', 'content/insect.js', 'content/dino-media.js', 'js/dino.js', 'js/voice.js', 'voice/index.json', 'js/sync.js', 'js/app.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'img/cheese.png', 'img/lucas.jpg', 'img/map/sea.webp', 'img/map/math.webp', 'img/map/logic.webp', 'img/map/hanzi.webp', 'img/map/dino.webp', 'img/map/idiom.webp', 'img/map/harbor.webp', 'img/map/english.webp',
  'voice/A01.m4a', 'voice/A02.m4a', 'voice/A03.m4a', 'voice/A04.m4a', 'voice/A05.m4a', 'voice/A06.m4a', 'voice/A07.m4a', 'voice/A08.m4a', 'voice/A09.m4a', 'voice/A10.m4a', 'voice/B01.m4a', 'voice/B02.m4a', 'voice/B03.m4a', 'voice/C03.m4a', 'voice/C05.m4a', 'voice/C06.m4a', 'voice/D01.m4a', 'voice/D03.m4a', 'voice/D04.m4a', 'js/lottie_light.min.js', 'js/anims.js',
];
// 文件指纹，由 tools/release.py 自动填写，不要手改
const HASH = {"index.html": "cb38b790ca412cfe", "manifest.webmanifest": "efd24ed42eb59919", "css/style.css": "4b63e5c1adade441", "content/math-levels.js": "69cbbce5b8532f57", "content/hanzi.js": "fe4683cb670ac1a6", "js/hanzi.js": "dc06569e49a8f64e", "content/english.js": "fcabbcd4df7bfb37", "js/english.js": "1a8e265c69f1dc55", "content/rewards.js": "a54e8a096bd41602", "fonts/kai.woff2": "ac00c6f21ccb4da3", "js/characters.js": "06417c2e08e0371f", "js/mapart.js": "22af402ed135dddc", "js/math.js": "d0c54c6cba755706", "content/logic.js": "5279ef78205ae568", "js/play.js": "85a2bff0495bb4ac", "content/idioms.js": "d51aa28bea70dc8d", "content/idioms-py.js": "70581c36dcad2f5c", "js/idiom.js": "0e7f14875ad9c440", "content/dino.js": "7b4c21e09836d6a5", "content/ocean.js": "b035211a9bca8dae", "content/ocean2.js": "8130669208cfb3cf", "content/insect.js": "d5491586bbc37df2", "content/dino-media.js": "4d62361f8cc41594", "js/dino.js": "5b4a7705ea175e21", "js/voice.js": "710d98dff9e84ea9", "voice/index.json": "4194d53ae392477e", "js/sync.js": "80a86b0483cdc08d", "js/app.js": "5c423dc1aeb10f54", "icons/icon-192.png": "c0f1a15a9cd374a1", "icons/icon-512.png": "fe199a70be3f2dae", "icons/apple-touch-icon.png": "1b02f4da8b5d6e65", "img/cheese.png": "66966a3b1f27f802", "img/lucas.jpg": "ea52277ea7214d05", "img/map/sea.webp": "67eb09220b0afe3b", "img/map/math.webp": "544d0a0eb3025115", "img/map/logic.webp": "2589131bbb7167d3", "img/map/hanzi.webp": "62832d14a7d245b6", "img/map/dino.webp": "31f92a9553487a11", "img/map/idiom.webp": "9a300bc5bbebd5a8", "img/map/harbor.webp": "bcc1da3e66120429", "img/map/english.webp": "88cbef58e6d21e62", "voice/A01.m4a": "291e9149a3cd1385", "voice/A02.m4a": "7020825469dc19af", "voice/A03.m4a": "72b2c3fff6808dc0", "voice/A04.m4a": "b7c46158be0a6369", "voice/A05.m4a": "96903f80452b53c4", "voice/A06.m4a": "ab9b403a4af834a0", "voice/A07.m4a": "d1033e993b797aee", "voice/A08.m4a": "b00de48bfe68f913", "voice/A09.m4a": "c14dce8161f63087", "voice/A10.m4a": "39d8fb69709efff3", "voice/B01.m4a": "93518606a184a390", "voice/B02.m4a": "7d0eeddc024e996c", "voice/B03.m4a": "c2c3fbfb83b731c8", "voice/C03.m4a": "a14e210c667e90cc", "voice/C05.m4a": "b0ebd3a446233072", "voice/C06.m4a": "46485c252da61bea", "voice/D01.m4a": "0cf72519bcd148be", "voice/D03.m4a": "d1df2eddda49b8e6", "voice/D04.m4a": "63df45c9cefbbb34", "js/lottie_light.min.js": "23cd2c01be3d4da8", "js/anims.js": "b0648199349fde5f"};
self.addEventListener('install', (e) => {
  e.waitUntil(download().then(() => self.skipWaiting()));
});
// 网络不稳时也能更新：每次同时下 4 个，单个失败自动重试；这次没下完，下次接着下，已经下好的不重下
// 每个文件都核对指纹：刚发布时服务器会新旧文件混着发，混着装会白屏，所以对不上就重下，绝不装进去
async function download() {
  const c = await caches.open(VERSION), todo = FILES.slice();
  const one = async (f) => {
    if (await c.match(f)) return;
    const want = HASH[f === './' ? 'index.html' : f];
    for (let n = 1; ; n++) {
      const ab = new AbortController(), t = setTimeout(() => ab.abort(), 30000);
      try {
        const res = await fetch(new Request(`${f}?h=${want}${n > 1 ? '-' + n : ''}`, { cache: 'reload' }), { signal: ab.signal });
        if (!res.ok) throw new Error(f + ' ' + res.status);
        const buf = await res.arrayBuffer();
        if (await sha(buf) !== want) throw new Error(f + ' 不是最新文件');
        await c.put(f, new Response(buf, { headers: { 'Content-Type': res.headers.get('Content-Type') || 'application/octet-stream' } })); return;
      } catch (err) { if (n >= 6) throw err; await new Promise((r) => setTimeout(r, 1500 * n)); } finally { clearTimeout(t); }
    }
  };
  const worker = async () => { while (todo.length) await one(todo.shift()); };
  // 等所有下载都停下来再报失败，这样能多存一些，下次少下一些
  const bad = (await Promise.allSettled([worker(), worker(), worker(), worker()])).find((x) => x.status === 'rejected');
  if (bad) throw bad.reason;
}
async function sha(buf) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].slice(0, 8).map((x) => x.toString(16).padStart(2, '0')).join(''); }
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== VERSION && k !== 'lucas-voice' && k !== 'lucas-dino').map((k) => caches.delete(k)));
    await self.clients.claim();
    // v2.1.0 可能装成混合版而白屏，页面自己刷新不了，这里帮它刷新
    if (keys.includes('lucas-v2.1.0')) for (const w of await self.clients.matchAll({ type: 'window' })) { if (!w.url.includes('update.html')) try { w.navigate(w.url).catch(() => { }); } catch (x) { } }
  })());
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== self.location.origin) return; // 同步请求（GitHub）直接走网络
  if (e.request.url.includes('/voice/pack-')) return; // 声音包由 js/voice.js 自己管理（按版本号存取）
  if (e.request.url.includes('/img/dino/')) return; // 恐龙图片和动画由 js/dino.js 自己管理
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request)));
});
