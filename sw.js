/* The offline copy. With a connection, every page comes from the network. The copy is used only when the network does not answer.
   It holds only files of this site: nothing a person typed, and nothing from other websites.
   Change VERSION when you change the list. A new file in js/, css/, data/ or assets/town/ goes in the list too: tests/return.test.js says which one is missing. */
const VERSION = '2026-12-26-1', OURS = 'imminent-', CACHE = OURS + VERSION;
const FILES = [
  '404.html', 'about.html', 'accessibility.html', 'ask.html', 'book.html', 'credits.html', 'disclaimer.html', 'find-help.html', 'ice.html', 'immigration.html', 'index.html', 'journey.html', 'language.html', 'mission.html', 'plan.html', 'privacy.html', 'profile.html', 'search.html', 'settings.html', 'terms.html', 'manifest.json',
  'css/find-help.css', 'css/plan.css', 'css/return.css', 'css/settings.css', 'css/styles.css',
  'data/help-lines.js', 'data/quests.js', 'data/town.js', 'data/zip-places.js',
  'js/answers.js', 'js/areas.js', 'js/art.js', 'js/core.js', 'js/languages.js', 'js/lessons.js', 'js/mission.js', 'js/placebox.js', 'js/places.js', 'js/planlink.js', 'js/planner.js', 'js/reminders.js', 'js/stamps.js', 'js/tasks.js',
  'js/lang/es.js', 'js/lang/ko.js', 'js/lang/zh.js',
  'js/pages/ask.js', 'js/pages/book.js', 'js/pages/find-help.js', 'js/pages/help.js', 'js/pages/home.js', 'js/pages/info.js', 'js/pages/journey.js', 'js/pages/language.js', 'js/pages/missing.js', 'js/pages/mission.js', 'js/pages/plan.js', 'js/pages/profile.js', 'js/pages/search.js', 'js/pages/settings.js',
  'assets/fonts/figtree-normal-latin-ext.woff2', 'assets/fonts/figtree-normal-latin.woff2',
  'assets/imminent-heart-logo.png', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png', 'assets/icons/icon-maskable-512.png',
  'assets/town/avatar.png', 'assets/town/building-cafe.png', 'assets/town/building-center.png', 'assets/town/building-clinic.png', 'assets/town/building-home.png', 'assets/town/building-market.png', 'assets/town/building-rights.png', 'assets/town/building-school.png', 'assets/town/building-welcome.png', 'assets/town/building-workshop.png', 'assets/town/ground.png', 'assets/town/helper-cafe.png', 'assets/town/helper-center.png', 'assets/town/helper-clinic.png', 'assets/town/helper-home.png', 'assets/town/helper-market.png', 'assets/town/helper-rights.png', 'assets/town/helper-school.png', 'assets/town/helper-workshop.png', 'assets/town/home-scene.png', 'assets/town/imi.png', 'assets/town/portrait-cafe.png', 'assets/town/portrait-center.png', 'assets/town/portrait-clinic.png', 'assets/town/portrait-home.png', 'assets/town/portrait-market.png', 'assets/town/portrait-rights.png', 'assets/town/portrait-school.png', 'assets/town/portrait-welcome.png', 'assets/town/portrait-workshop.png', 'assets/town/room-cafe.png', 'assets/town/room-center.png', 'assets/town/room-clinic.png', 'assets/town/room-home.png', 'assets/town/room-market.png', 'assets/town/room-rights.png', 'assets/town/room-school.png', 'assets/town/room-welcome.png', 'assets/town/room-workshop.png', 'assets/town/stamp.png'
];
/* The town. Another branch makes these files. The copy also installs without them, so this list can stay as it is. */
const LATER = ['town.html', 'css/town.css', 'js/town.js', 'js/rooms.js'];
const HOME = self.registration.scope, address = f => new URL(f, HOME).href, KNOWN = new Set([...FILES, ...LATER].map(address));
/* The address without ?... and #...: the folder itself is index.html. */
const plain = url => { const u = new URL(url), a = u.origin + u.pathname; return a === HOME ? address('index.html') : a; };
/* reload: past the browser's own memory, so a new version never starts with old files. */
const fetchNew = f => new Request(address(f), { cache: 'reload' });

self.addEventListener('install', ev => { self.skipWaiting(); ev.waitUntil(caches.open(CACHE).then(async c => { await c.addAll(FILES.map(fetchNew)); await Promise.allSettled(LATER.map(f => c.add(fetchNew(f)))); })); });
/* Other projects can share this web address, so remove only our own old copies. */
self.addEventListener('activate', ev => ev.waitUntil(caches.keys().then(all => Promise.all(all.filter(k => k.startsWith(OURS) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', ev => {
  const { request } = ev, url = plain(request.url);
  if (request.method !== 'GET' || !KNOWN.has(url)) return;
  ev.respondWith((async () => {
    try {
      const fresh = await fetch(request);
      /* Keep the newest one. After “Delete my data” there is no copy, and this must not start one. */
      if (fresh.ok && fresh.type === 'basic' && !fresh.redirected) { const copy = fresh.clone(); ev.waitUntil(caches.has(CACHE).then(async has => { if (has) await (await caches.open(CACHE)).put(url, copy); }).catch(() => { /* no room: the page still works */ })); }
      return fresh;
    } catch (err) {
      const saved = await caches.has(CACHE) && await (await caches.open(CACHE)).match(url);
      if (saved) return saved;
      throw err;
    }
  })());
});
