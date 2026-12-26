/* Shared by the QA scripts: a small local server and a browser. Run any script from the repository root, for example: node qa/axe.js */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
exports.OUT = process.env.OUT || '/tmp/qa';
exports.wait = ms => new Promise(r => setTimeout(r, ms));
exports.PAGES = fs.readdirSync(ROOT).filter(f => f.endsWith('.html') && !/location\.replace/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
/* One person who answered everything, for My Plan. */
exports.ANA = { name: 'Ana', lang: 'en', arrived: 'week', place: { kind: 'zip', name: '95758', zip: '95758', label: '95758 · Elk Grove, Sacramento County', county: 'Sacramento', lat: 38.43, lon: -121.44 }, household: ['partner', 'child'], sleeping: 'family', work: 'looking', english: 'few', bank: 'no', transport: 'transit', doctor: 'no', priorities: ['school', 'work', 'health'], urgent: 'nothing', done: true, madeAt: '2026-12-26T12:00:00.000Z' };
exports.start = async run => {
  const server = http.createServer((q, s) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
  await new Promise(r => server.listen(0, r));
  const base = `http://localhost:${server.address().port}/`, browser = await chromium.launch();
  /* A new person on a new device. answers: what they told Imi before. */
  const visit = async (width, { answers = null, height = width < 600 ? 844 : width === 1470 ? 830 : 800, ...more } = {}) => { const c = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', serviceWorkers: 'block', ...more }); if (answers) await c.addInitScript(a => { if (!sessionStorage.getItem('imminent.answers')) sessionStorage.setItem('imminent.answers', a); }, JSON.stringify(answers)); const page = await c.newPage(); page.errors = []; page.on('pageerror', e => page.errors.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/openstreetmap/.test(m.text() + m.location().url)) page.errors.push(m.text()); }); return page; };
  try { await run({ base, browser, visit }); } finally { await browser.close(); server.close(); }
};
