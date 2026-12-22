// 离线缓存：每次更新内容时把 VERSION 改一下，设备联网打开后会自动换成新版
const VERSION = 'lucas-v2.1.0';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'content/math-levels.js', 'content/hanzi.js', 'js/hanzi.js', 'content/english.js', 'js/english.js', 'content/rewards.js', 'fonts/kai.woff2', 'js/characters.js', 'js/mapart.js', 'js/math.js', 'content/logic.js', 'js/play.js', 'js/voice.js', 'voice/index.json', 'js/sync.js', 'js/app.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'img/cheese.png', 'img/lucas.jpg',
  'voice/A01.m4a', 'voice/A02.m4a', 'voice/A03.m4a', 'voice/A04.m4a', 'voice/A05.m4a', 'voice/A06.m4a', 'voice/A07.m4a', 'voice/A08.m4a', 'voice/A09.m4a', 'voice/A10.m4a', 'voice/B01.m4a', 'voice/B02.m4a', 'voice/B03.m4a', 'voice/C03.m4a', 'voice/C05.m4a', 'voice/C06.m4a', 'voice/D01.m4a', 'voice/D03.m4a', 'voice/D04.m4a', 'js/lottie_light.min.js', 'js/anims.js',
];
self.addEventListener('install', (e) => {
  e.waitUntil(download().then(() => self.skipWaiting()));
});
// 网络不稳时也能更新：每次同时下 4 个，单个失败自动重试；这次没下完，下次接着下，已经下好的不重下
async function download() {
  const c = await caches.open(VERSION), todo = FILES.slice();
  const one = async (f) => {
    if (await c.match(f)) return;
    for (let n = 1; ; n++) {
      const ab = new AbortController(), t = setTimeout(() => ab.abort(), 30000);
      try {
        // cache: 'reload'：跳过浏览器缓存，保证存进去的都是最新文件
        const res = await fetch(new Request(f, { cache: 'reload' }), { signal: ab.signal });
        if (!res.ok) throw new Error(f + ' ' + res.status);
        await c.put(f, res); return;
      } catch (err) { if (n >= 5) throw err; await new Promise((r) => setTimeout(r, 800 * n)); } finally { clearTimeout(t); }
    }
  };
  const worker = async () => { while (todo.length) await one(todo.shift()); };
  // 等所有下载都停下来再报失败，这样能多存一些，下次少下一些
  const bad = (await Promise.allSettled([worker(), worker(), worker(), worker()])).find((x) => x.status === 'rejected');
  if (bad) throw bad.reason;
}
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== 'lucas-voice').map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== self.location.origin) return; // 同步请求（GitHub）直接走网络
  if (e.request.url.includes('/voice/pack-')) return; // 声音包由 js/voice.js 自己管理（按版本号存取）
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request)));
});
