/* The link rule: a page has at most 5 links to other websites, and each of them says that it opens another website.
   It opens every page and every task in a real browser, so it needs Playwright. Without Playwright it fails and says so. */
const test = require('node:test'), assert = require('node:assert'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), MOST = 5, TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
/* Links that are not counted, and why. They must still say that they open another website. */
const NOT_COUNTED = { 'find-help.html': ['.group a, .group-pop a', 'each group is its own record, with its own Directions, Website and Calendar'] };
/* Pages that may have more, and why. */
const MAY_HAVE_MORE = { 'immigration.html': 'the new rights.html will replace it', 'ice.html': 'the new rights.html will replace it' };
let playwright; try { playwright = require('playwright'); } catch { /* the first test says so */ }

const read = skip => {
  document.querySelectorAll('details').forEach(d => { d.open = true; });
  const out = [...document.querySelectorAll('a[href]')].filter(a => /^https?:$/.test(a.protocol) && a.origin !== location.origin);
  return { count: skip ? out.filter(a => !a.matches(skip)).length : out.length, silent: out.filter(a => !/opens another website/.test(a.getAttribute('aria-label') || a.textContent)).map(a => a.href), title: document.querySelector('h1')?.textContent };
};
test('no page has too many links to other websites', { timeout: 170000 }, async t => {
  assert.ok(playwright, 'Playwright is missing, so this test could not run. Run: npm install, then npx playwright install chromium');
  const server = http.createServer((req, res) => { const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
  await new Promise(r => server.listen(0, r));
  const base = `http://localhost:${server.address().port}/`, browser = await playwright.chromium.launch({ executablePath: process.env.CHROME || undefined }), bad = [];
  const check = (name, file, r) => {
    if (!r.title) bad.push(`${name}: the page did not open`);
    if (r.count > MOST && !MAY_HAVE_MORE[file]) bad.push(`${name}: ${r.count} links to other websites, at most ${MOST}`);
    if (r.silent.length) bad.push(`${name}: does not say that it opens another website: ${r.silent.join(', ')}`);
  };
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
    /* A file that only sends people to a new place is not a page. */
    const files = fs.readdirSync(ROOT).filter(f => f.endsWith('.html') && !/location\.replace\(/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
    for (const f of files) { await page.goto(base + f); await page.waitForSelector('h1'); check(f, f, await page.evaluate(read, NOT_COUNTED[f]?.[0])); }
    for (const q of ['legal', 'english', 'job']) { await page.goto(`${base}search.html?${q}#${q}`); await page.waitForSelector('h1'); check(`search for “${q}”`, 'search.html', await page.evaluate(read, '')); }
    /* The place with the most help lines, and the map with an open window. */
    await page.goto(base + 'find-help.html?county=South Lake Tahoe'); await page.click('#map-open'); await page.waitForSelector('.pin'); await page.locator('.pin').last().focus(); await page.keyboard.press('Enter'); await page.waitForSelector('.group-pop');
    check('find-help.html with the map', 'find-help.html', await page.evaluate(read, NOT_COUNTED['find-help.html'][0]));
    await page.goto(base + 'journey.html#task-banking'); await page.waitForSelector('h1');
    const tasks = await page.evaluate(() => U.TASKS.map(x => [x.id, QUESTS.url(x.id)])); assert.equal(tasks.length, 27);
    for (const [id, url] of tasks) { await page.goto('about:blank'); await page.goto(base + url); await page.waitForSelector('h1'); check(`task ${id}`, '', await page.evaluate(read, '')); }
  } finally { await browser.close(); server.close(); }
  assert.deepEqual(bad, []);
});
