/* Runs every check in tests/checks.js in a real browser, on a phone size and a computer size.
   Faster: run parts at the same time. WIDTH=360 npm test (one size), PART=1/2 npm test (the first half of the checks).
   Run: npm test   (needs Playwright: npm install, then npx playwright install chromium) */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const { CHECKS } = require('./checks.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
const [part, of] = (process.env.PART || '1/1').split('/').map(Number);
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]), file = path.join(ROOT, url === '/' ? 'index.html' : url);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
});
(async () => {
  await new Promise(r => server.listen(0, r));
  const base = `http://localhost:${server.address().port}/`, browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  let failed = 0;
  try {
    for (const width of process.env.WIDTH ? [+process.env.WIDTH] : [360, 768, 1280]) for (const c of CHECKS.filter((_, i) => i % of === part - 1)) {
      const context = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: c.motion || 'reduce' }), page = await context.newPage(), errors = [];
      page.on('pageerror', e => errors.push(e.message));
      /* Anything the console shows in red counts too. Map pictures are the only exception, because some networks block them. */
      page.on('console', m => { if (m.type() === 'error' && !/tile\.openstreetmap\.org/.test(m.location().url + m.text())) errors.push(m.text() + ' ' + m.location().url); });
      if (c.local) await context.addInitScript(d => { for (const k in d) localStorage.setItem(k, d[k]); }, c.local);
      await page.goto(base + c.url); await page.waitForSelector('h1');
      const rows = await page.evaluate(c.run).catch(e => [[false, e.message]]);
      rows.push([!errors.length, 'no errors in the console ' + errors.join(' | ')]);
      for (const [ok, label] of rows) if (!ok) { failed++; console.log(`FAIL ${width} ${c.name}: ${label}`); }
      console.log(`${rows.every(r => r[0]) ? 'ok  ' : 'FAIL'} ${width} ${c.name}`);
      await context.close();
    }
  } finally { await browser.close(); server.close(); }
  console.log(failed ? `${failed} checks failed` : 'All checks passed'); process.exit(failed ? 1 : 0);
})();
