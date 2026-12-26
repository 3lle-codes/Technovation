/* The town: the way along the roads (numbers only), and then the real page with a keyboard, a finger, the list and reduced motion.
   The page part needs Playwright. Without Playwright it fails and says so. */
const test = require('node:test'), assert = require('node:assert'), vm = require('node:vm'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
global.window = global; ['js/tasks.js', 'data/quests.js', 'data/town.js', 'js/town.js'].forEach(f => vm.runInThisContext(fs.readFileSync(path.join(ROOT, f), 'utf8')));
const spots = [...TOWN.buildings.map(b => WALK.spot(b)), { x: 792, y: 624 }, { x: 60, y: 288 }, { x: 1540, y: 288 }, { x: 60, y: 960 }, { x: 1540, y: 960 }, { x: 657, y: 450 }, { x: 930, y: 380 }];
const pairs = spots.flatMap(a => spots.filter(b => b !== a).map(b => [a, b]));

test('no way crosses a building, the fountain or a garden, and every way arrives', () => {
  const walls = [...TOWN.buildings.map(b => [b.tile.x * 48, b.tile.y * 48, 7 * 48, 5 * 48]), ...TOWN.solid];
  pairs.forEach(([a, b]) => {
    const way = WALK.route(a, b), name = JSON.stringify([a, b]); assert.deepEqual(way.at(-1), b, name);
    way.slice(1).forEach((p, i) => { const q = way[i]; assert.ok(p.x === q.x || p.y === q.y, `not straight: ${name}`); for (let k = 0; k <= 40; k++) { const x = q.x + (p.x - q.x) * k / 40, y = q.y + (p.y - q.y) * k / 40; walls.forEach(([l, t, w, h]) => assert.ok(!(x > l && x < l + w && y > t && y < t + h), `through a wall: ${name}`)); } });
  });
});
test('a walk after a tap takes 5.5 seconds at most, and is never slower than the keys', () => pairs.forEach(([a, b]) => { const way = WALK.route(a, b); assert.ok(WALK.length(way) / WALK.speed(way) <= 5.5); assert.ok(WALK.speed(way) >= 240); }));
test('a tap on grass or a roof goes to the closest road', () => { for (let x = -50; x < 1650; x += 90) for (let y = -50; y < 1100; y += 90) { const p = WALK.nearest({ x, y }); assert.ok(WALK.free(p.x, p.y)); } });
test('a person at a door can walk left and right at once', () => TOWN.buildings.forEach(b => { const p = WALK.spot(b); assert.ok(WALK.clear(p, { x: p.x + 60, y: p.y }) && WALK.clear(p, { x: p.x - 60, y: p.y }), b.id); }));
test('with reduced motion, arrow keys reach every door', () => {
  const seen = new Set(), next = [WALK.spot(TOWN.get('welcome'))];
  while (next.length) { const p = next.pop(), k = p.x + ',' + p.y; if (seen.has(k)) continue; seen.add(k); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([x, y]) => next.push(WALK.jump(p, x, y))); }
  TOWN.buildings.forEach(b => { const p = WALK.spot(b); assert.ok(seen.has(p.x + ',' + p.y), b.id); });
});

let playwright; try { playwright = require('playwright'); } catch { /* the test says so */ }
const ANSWERS = { name: 'Mina', arrived: 'week', household: ['child'], work: 'looking', bank: 'no', priorities: ['home', 'work', 'school'], done: true, madeAt: '2026-12-26T10:00:00Z' };
test('the town in a browser', { timeout: 170000 }, async t => {
  assert.ok(playwright, 'Playwright is missing, so this test could not run. Run: npm install, then npx playwright install chromium');
  const server = http.createServer((req, res) => { const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
  await new Promise(r => server.listen(0, r));
  const base = `http://localhost:${server.address().port}/`, browser = await playwright.chromium.launch({ executablePath: process.env.CHROME || undefined }), errors = [];
  /* A new visitor. plan: this person has answered Imi's questions. */
  const visit = async (url, { plan = true, ...options } = {}) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...options });
    if (plan) await context.addInitScript(a => { if (!sessionStorage.getItem('imminent.answers')) sessionStorage.setItem('imminent.answers', a); }, JSON.stringify(ANSWERS));
    const page = await context.newPage(); page.on('pageerror', e => errors.push(`${url}: ${e.message}`)); await page.goto(base + url); await page.waitForSelector('h1', { state: 'attached' }); return page;
  };
  /* Where the person is, from what is on the screen. */
  const where = page => page.evaluate(() => { const [x, y] = document.getElementById('you').style.transform.match(/-?\d+/g).map(Number); return { x: x + 24, y: y + 24 }; });
  try {
    await t.test('walks to each of the nine doors with only the keyboard, and goes in', async () => {
      const page = await visit('town.html');
      for (const [i, b] of TOWN.buildings.entries()) {
        const way = WALK.route(await where(page), WALK.spot(b));
        for (const p of way.slice(1)) for (let tries = 0; tries < 6; tries++) {
          const now = await where(page), dx = p.x - now.x, dy = p.y - now.y; if (Math.abs(dx) < 14 && Math.abs(dy) < 14) break;
          const [key, far] = Math.abs(dx) > Math.abs(dy) ? [dx > 0 ? i % 2 ? 'd' : 'ArrowRight' : i % 2 ? 'a' : 'ArrowLeft', Math.abs(dx)] : [dy > 0 ? i % 2 ? 's' : 'ArrowDown' : i % 2 ? 'w' : 'ArrowUp', Math.abs(dy)];
          await page.keyboard.down(key); await page.waitForTimeout(Math.max(20, far / 240 * 1000 - 25)); await page.keyboard.up(key); await page.waitForTimeout(40);
        }
        assert.equal(await page.locator('#enter').getAttribute('href'), '#' + b.id, JSON.stringify([way, await where(page)])); assert.match(await page.locator('#town-says').textContent(), /Press Enter to go in/);
        await page.keyboard.press('Enter'); await page.waitForSelector('#leave'); assert.equal(await page.locator('h1').textContent(), b.name); assert.equal(await page.locator('.quest').count(), b.quests.length);
        /* The first Escape ends the talk, the second leaves the room. */
        await page.keyboard.press('Escape'); assert.equal(await page.locator('#sheet').count(), 0); assert.ok(await page.locator('#leave').count());
        await page.keyboard.press('Escape'); await page.waitForSelector('#you'); assert.deepEqual(await where(page), { x: b.door.x, y: b.door.y + 18 }, 'comes back to the same door');
      }
      await page.context().close();
    });
    await t.test('Tab and Enter work without walking', async () => {
      const page = await visit('town.html'), names = [];
      for (let i = 0; i < 30 && names.length < 9; i++) { await page.keyboard.press('Tab'); const id = await page.evaluate(() => document.activeElement.matches('.place-link') && document.activeElement.id); if (id) names.push(id); }
      assert.equal(names.length, 9); await page.keyboard.press('Enter'); await page.waitForSelector('#leave'); assert.equal(await page.locator('h1').textContent(), 'Community Center');
      await page.goBack(); await page.waitForSelector('#you'); await page.context().close();
    });
    await t.test('the helper speaks, and speaks again only when asked', async () => {
      const page = await visit('town.html#welcome', { plan: false }); await page.waitForSelector('#sheet'); await page.keyboard.press('Enter'); await page.keyboard.press('Enter');
      assert.equal(await page.locator('#sheet-next').getAttribute('href'), 'ask.html'); await page.click('#sheet-skip', { timeout: 500 }).catch(() => {}); await page.click('#leave'); await page.click('#enter'); await page.waitForSelector('#leave'); assert.equal(await page.locator('#sheet').count(), 0);
      await page.click('#helper'); assert.equal(await page.locator('#sheet').count(), 1); await page.click('#sheet-skip'); assert.equal(await page.locator('#sheet').count(), 0); await page.context().close();
    });
    await t.test('a tap on a phone walks to a building, and Enter goes in', async () => {
      const page = await visit('town.html', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await page.tap('#go-to'); await page.tap('[data-do=town-walk][data-value=clinic]'); await page.waitForTimeout(600); assert.equal(await page.locator('#enter').isVisible() && await page.locator('#enter').getAttribute('href') === '#clinic', false, 'it walks, it does not jump');
      await page.waitForFunction(() => document.getElementById('enter').getAttribute('href') === '#clinic' && !document.getElementById('enter').hidden, null, { timeout: 6000 }); await page.waitForTimeout(500);
      const you = await page.locator('#you').boundingBox(); await page.touchscreen.tap(you.x - 60, you.y + 70); await page.waitForTimeout(700); assert.equal(await page.locator('#enter').isVisible(), false, 'a tap on the road walks there'); const market = await page.locator('#go-market .place-pic').boundingBox(); await page.touchscreen.tap(Math.min(360, market.x + 168), market.y + 60);
      await page.waitForFunction(() => document.getElementById('enter').getAttribute('href') === '#market' && !document.getElementById('enter').hidden, null, { timeout: 6000 }); await page.waitForTimeout(500); await page.tap('#enter'); await page.waitForSelector('#leave'); await page.context().close();
    });
    await t.test('List view has the same buildings and steps, and is remembered', async () => {
      const page = await visit('town.html'); await page.click('#view'); assert.equal(await page.locator('.list-place').count(), 9); assert.equal(await page.locator('.quest').count(), 27);
      await page.goto(base + 'town.html#school'); await page.waitForSelector('.list-place'); assert.equal(await page.evaluate(() => document.activeElement.id), 'name-school');
      await page.goto(base + 'settings.html'); assert.equal(await page.locator('#town-list').getAttribute('aria-pressed'), 'true'); await page.click('#town-map'); await page.goto(base + 'town.html'); await page.waitForSelector('#you'); await page.context().close();
    });
    await t.test('the reveal ends in My Plan, and one tap skips it', async () => {
      const page = await visit('town.html?reveal=1'); await page.waitForSelector('.is-lit'); await page.waitForURL(/plan\.html/, { timeout: 7000 });
      await page.goto(base + 'town.html?reveal=1'); await page.waitForSelector('#skip'); const from = Date.now(); await page.mouse.click(300, 500); await page.waitForURL(/plan\.html/); assert.ok(Date.now() - from < 2000);
      await page.goto(base + 'town.html?walk=home'); await page.waitForFunction(() => document.activeElement.id === 'enter', null, { timeout: 7000 }); assert.equal(await page.locator('#enter').getAttribute('href'), '#home'); await page.context().close();
      const nobody = await visit('plan.html', { plan: false }); await nobody.goto(base + 'town.html?reveal=1'); await nobody.waitForURL(/plan\.html/); await nobody.context().close();
    });
    await t.test('with reduced motion the person is there at once and nothing moves', async () => {
      const page = await visit('town.html', { reducedMotion: 'reduce' }); await page.click('#go-to'); await page.click('[data-do=town-walk][data-value=home]'); await page.waitForTimeout(60); assert.deepEqual(await where(page), { x: 192, y: 258 });
      await page.keyboard.press('ArrowDown'); await page.waitForTimeout(60); assert.equal(await page.locator('#enter').getAttribute('href'), '#workshop'); assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
      await page.goto(base + 'town.html?reveal=1'); await page.waitForURL(/plan\.html/); await page.context().close();
    });
    await t.test('no sideways scroll, in every language, with the largest letters', async () => {
      for (const width of [360, 768, 1470]) for (const lang of ['en', 'es', 'ko', 'zh']) for (const url of ['town.html', 'town.html#rights', 'town.html#welcome']) {
        const page = await visit(`${url.split('#')[0]}?lang=${lang}${url.includes('#') ? '#' + url.split('#')[1] : ''}`, { viewport: { width, height: 800 } }); await page.evaluate(() => { document.documentElement.dataset.text = 'largest'; dispatchEvent(new Event('resize')); });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${url} ${lang} ${width}`);
        const small = await page.evaluate(() => [...document.querySelectorAll('#main a, #main button')].filter(e => e.offsetParent && !e.closest('.quest,dialog:not([open])')).filter(e => { const r = e.getBoundingClientRect(); return r.height < 44 || r.width < 44; }).map(e => e.id || e.textContent)); assert.deepEqual(small, [], `${url} ${lang} ${width}`); await page.context().close();
      }
    });
    assert.deepEqual(errors, []);
  } finally { await browser.close(); server.close(); }
});
