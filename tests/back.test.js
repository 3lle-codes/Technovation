/* The Back link. It opens every page in a real browser. Home, My Plan and The Town are the three top places: they have no Back. Every other page must have one that works. */
const test = require('node:test'), assert = require('node:assert'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), TOP = ['index.html', 'plan.html', 'town.html'], TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
let playwright; try { playwright = require('playwright'); } catch { /* the first check says so */ }
/* A file that only sends people to a new place is not a page. */
const PAGES = fs.readdirSync(ROOT).filter(f => f.endsWith('.html') && !/location\.replace\(/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
/* Screens inside a page, and the parent each of them must have. */
const SCREENS = [['journey.html#stage-housing-daily-life', 'journey.html'], ['journey.html#task-banking', 'journey.html'], ['language.html#a1', 'language.html'], ['quest.html?id=school-enrollment', 'journey.html'], ['rights.html#scams', 'index.html'], ['find-help.html#county', 'index.html'], ['town.html#market', 'town.html']];
const look = () => { const a = document.querySelector('.back'), h = document.querySelector('h1'), r = a?.getBoundingClientRect(); return { count: document.querySelectorAll('.back').length, words: a?.textContent.trim(), href: a?.href || '', high: r?.height, above: a && h && r.top < h.getBoundingClientRect().top, crumbs: document.querySelectorAll('.crumbs').length }; };

test('Back', { timeout: 280000 }, async t => {
  assert.ok(playwright, 'Playwright is missing, so this test could not run. Run: npm install, then npx playwright install chromium');
  const server = http.createServer((req, res) => { const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
  await new Promise(r => server.listen(0, r));
  const base = `http://localhost:${server.address().port}/`, browser = await playwright.chromium.launch({ executablePath: process.env.CHROME || undefined });
  const open = async (url, width = 390) => { const c = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block' }), page = await c.newPage(); await page.goto(base + url); await page.waitForSelector('h1'); return page; };
  const file = page => new URL(page.url()).pathname.slice(1) || 'index.html';
  try {
    assert.ok(PAGES.length >= 20, 'the pages were not found');
    for (const f of PAGES) await t.test(f, async () => {
      for (const width of [390, 1280]) {
        const page = await open(f, width), a = await page.evaluate(look);
        if (TOP.includes(f)) assert.equal(a.count, 0, `${f} is a top place and must have no Back`);
        else {
          assert.equal(a.count, 1, `${f}: one Back, not ${a.count}`); assert.match(a.words, /^Back( to .+)?$/); assert.ok(a.high >= 44, `${f}: Back is ${a.high} px high`); assert.ok(a.above, `${f}: Back is not above the h1`); assert.equal(a.crumbs, 0, `${f}: Back and a breadcrumb`);
          /* Opened from outside, so Back goes to the parent, and the parent is a real page. */
          const target = new URL(a.href).pathname.slice(1) || 'index.html'; assert.ok(PAGES.includes(target), `${f}: Back goes to ${a.href}`);
          await page.click('.back'); await page.waitForURL(u => (u.pathname.slice(1) || 'index.html') === target); await page.waitForSelector('h1');
        }
        await page.context().close();
      }
    });
    for (const [url, parent] of SCREENS) await t.test(url, async () => {
      const page = await open(url), a = await page.evaluate(look); assert.equal(a.count, 1); assert.ok(a.high >= 44); await page.click('.back'); await page.waitForTimeout(300); assert.equal(file(page), parent); assert.notEqual(page.url(), base + url); await page.context().close();
    });
    await t.test('from another page of this site, Back returns to that page', async () => {
      const page = await open('search.html'); await page.goto(base + 'about.html'); await page.waitForSelector('footer a[href="privacy.html"]'); await page.click('footer a[href="privacy.html"]'); await page.waitForURL(/privacy/); await page.waitForSelector('.back');
      await page.click('.back'); await page.waitForURL(/about/); await page.context().close();
    });
    await t.test('Question 1 goes back to Home', async () => {
      const page = await open('ask.html'); assert.equal((await page.evaluate(look)).words, 'Back to Home'); await page.click('.back'); await page.waitForTimeout(300); assert.equal(file(page), 'index.html'); await page.context().close();
    });
  } finally { await browser.close(); server.close(); }
});
