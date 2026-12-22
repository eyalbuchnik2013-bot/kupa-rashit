// שומר את כל המשחקים במכשיר, כדי שהאפליקציה תיפתח גם בלי אינטרנט. את V ואת FILES כותב tools/stamp.cjs
const V = '4334f855';
const FILES = ["./","app.js?v=4334f855","arcade.css?v=4334f855","arcade.js?v=4334f855","hatref-talks.js?v=4334f855","hatref.css?v=4334f855","hatref.html?v=4334f855","hatref.js?v=4334f855","hub.js?v=4334f855","jaja-signs.js?v=4334f855","jaja.css?v=4334f855","jaja.html?v=4334f855","jaja.js?v=4334f855","kupait-2000.html?v=4334f855","kupait-art.js?v=4334f855","kupait-stages.js?v=4334f855","kupait.css?v=4334f855","kupait.js?v=4334f855","players.css?v=4334f855","players.js?v=4334f855","revenge.css?v=4334f855","revenge.js?v=4334f855","shared.css?v=4334f855","shared.js?v=4334f855","app.webmanifest","icon-180.png","icon-192.png","icon-512.png"];
const CACHE = 'kupa-' + V, FONTS = 'kupa-fonts', HOME = new URL('./', location).href;

addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
  const home = await (await c.match(HOME)).text();
  if (!home.includes('?v=' + V)) { await caches.delete(CACHE); throw new Error('האתר עוד באמצע עדכון'); } // ננסה שוב בכניסה הבאה
  await saveFonts(home).catch(() => {});
  await skipWaiting();
})()));

addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (/^kupa-/.test(k) && k !== CACHE && k !== FONTS) await caches.delete(k);
  await clients.claim();
})()));

// הגופנים מגיעים מגוגל, ונשמרים פעם אחת
async function font(url) {
  const c = await caches.open(FONTS), old = await c.match(url); if (old) return old;
  const r = await fetch(url, { mode: 'cors', credentials: 'omit' }); if (r.ok) await c.put(url, r.clone()); return r;
}
async function saveFonts(home) {
  const link = home.match(/https:\/\/fonts\.googleapis\.com\/css2[^"]+/); if (!link) return;
  const css = await (await font(link[0].replace(/&amp;/g, '&'))).text();
  const files = [...css.matchAll(/\/\* (hebrew|latin) \*\/[^}]*?url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map(m => m[2]);
  await Promise.all([...new Set(files)].map(font));
}

// דף הבית: קודם מהאינטרנט, כדי לקבל עדכונים. אם אין חיבור או שהוא איטי, מה ששמור
async function page(r) {
  const c = await caches.open(CACHE), saved = await c.match(r); if (saved && r.url.includes('?v=')) return saved;
  const old = await c.match(r, { ignoreSearch: true }) || (/\/(index\.html)?$/.test(new URL(r.url).pathname) ? await c.match(HOME) : undefined);
  const net = fetch(r).then(x => x.ok || !old ? x : old); if (!old) return net;
  return Promise.race([net.catch(() => old), new Promise(f => setTimeout(f, 3500, old))]);
}
addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') return e.respondWith(font(r.url));
  if (!r.url.startsWith(HOME)) return;
  if (r.mode === 'navigate') return e.respondWith(page(r));
  e.respondWith(caches.open(CACHE).then(c => c.match(r)).then(x => x || fetch(r)));
});
