/* Opens every page in Spanish, Korean and Chinese and counts the visible lines that are still English.
   Run:  node tests/english-lines.js            the table, and the lines themselves with --show
         node tests/english-lines.js --json out.json --strict     --strict: exit 1 when a count is not 0
   Needs Playwright, like npm test. Pages are found by themselves: every .html file that loads js/core.js.
   Not counted: names of groups and places, addresses, phone numbers, the language names, and anything marked lang="en".
   A line counts when it is the same as on the English page, when it holds a sentence that has no translation yet,
   when it has several common English words, or (Korean, Chinese) when it has Latin words and no Korean or Chinese at all.
   Pictures, sounds and words only a screen reader says are not read here. */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), LANGS = ['es', 'ko', 'zh'], args = process.argv.slice(2), jsonFile = args.includes('--json') ? args[args.indexOf('--json') + 1] : '';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]), file = path.join(ROOT, url === '/' ? 'index.html' : url);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
});
const read = f => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : '';
const data = {}; { const w = { document: {}, location: {} }; ['js/tasks.js', 'js/places.js', 'js/areas.js', 'data/quests.js'].forEach(f => new Function('window', 'globalThis', `with (window) { ${read(f)} }`)(w, w)); Object.assign(data, w); }
const D = data.DATA, taskIds = D.stages.flatMap(s => s.tasks.map(t => t.id));
/* Names stay as they are in every language. */
const NAMES = [...(D.groups || []).flatMap(g => [g.name, g.address, g.city]), ...Object.keys(D.cities || {}), ...Object.keys(D.counties || {}),
  'English', 'Español', 'Imminent', 'Imi', 'Findhelp', 'OpenStreetMap', 'Leaflet', 'GitHub', 'USCIS', 'USA.gov', 'USAHello', 'CareerOneStop', 'LINCS', 'LawHelpCA', 'ICE.gov', 'ICE', 'HUD', 'CFPB', 'FDIC', 'Money Smart', 'FTC', 'DOJ', 'DMV', 'AB 60', 'SacRT', 'Medi-Cal', 'WEAVE', 'ZIP', 'Figtree', 'SIL Open Font License', 'Chrome', 'Safari', 'Firefox', 'ReportFraud.ftc.gov', '211.org', '211sacramento.org', '211connectingpoint.org', 'oag.ca.gov', 'RydeFreeRT', 'Transit Connect', 'Connect Card'].filter(Boolean).sort((a, b) => b.length - a.length);
const COMMON = /\b(the|and|you|your|with|for|of|is|are|this|that|what|how|from|not|to|we|it|when|where|can|do|or|if|an|at|on)\b/gi;
const withoutNames = line => NAMES.reduce((s, n) => s.split(n).join(' '), line).replace(/https?:\S+|\b[\w.-]+\.(?:org|com|gov|net|edu)\b\S*/g, ' ');
const flat = s => s.replace(/\*\*/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

/* Runs in the page: every visible line. A link or bold word belongs to the line around it. */
const seeLines = async () => {
  document.querySelectorAll('details').forEach(d => { d.open = true; }); await new Promise(r => setTimeout(r, 40));
  const own = document.documentElement.lang, blocks = new Map();
  const hidden = e => !e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || e.closest('.vh, .skip, script, style, noscript, title, desc');
  const other = e => { const l = e.closest('[lang]'); return l && l !== document.documentElement && l.lang !== own; };
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const n = walk.currentNode, e = n.parentElement; if (!n.data.trim() || hidden(e)) continue;
    let b = e; while (b.parentElement && !(b instanceof SVGElement) && getComputedStyle(b).display === 'inline') b = b.parentElement;
    blocks.set(b, (blocks.get(b) || '') + (other(e) ? ' … ' : n.data));
  }
  const lines = [...blocks.values(), ...[...document.querySelectorAll('[placeholder]')].filter(e => !hidden(e) && !other(e)).map(e => e.placeholder), document.title];
  return [...new Set(lines.map(x => x.replace(/\s+/g, ' ').trim()).filter(x => /[A-Za-z]{2}/.test(x)))];
};
const isEnglish = (line, english, lang, same, waiting) => {
  if (same.has(line)) return false;
  const rest = withoutNames(line); if (!/[A-Za-z]{2}/.test(rest)) return false;
  if (english.has(line) || waiting.some(w => line.includes(w))) return true;
  if (lang !== 'es' && !/[\u3131-\uD7A3\u4E00-\u9FFF]/.test(line)) return true;
  return new Set((rest.match(COMMON) || []).map(x => x.toLowerCase())).size >= 3;
};
(async () => {
  await new Promise(r => server.listen(0, r));
  const base = `http://localhost:${server.address().port}/`, browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const pages = fs.readdirSync(ROOT).filter(f => f.endsWith('.html') && /js\/core\.js/.test(read(f))).sort();
  /* Parts of a page with their own address. A row with many addresses counts each different line once. */
  const rows = [['Menu (every page)', pages.slice(0, 1), true], ...pages.map(p => [p, [p]])];
  const extra = [['journey.html', 'journey.html, first question', ['journey.html#plan']], ['journey.html', 'journey.html, 27 tasks', taskIds.map(id => `journey.html#task-${id}`)], ['language.html', 'language.html, a lesson', ['language.html#lesson']], ['language.html', 'language.html, speaking', ['language.html#speak']], ['quest.html', 'quest.html, new quests', data.QUESTS.list.filter(q => q.page).map(q => `quest.html?id=${q.id}`)]];
  extra.filter(x => pages.includes(x[0])).forEach(x => rows.push(x.slice(1)));
  const seen = {}, missing = {}, problems = [], jobs = ['en', ...LANGS].flatMap(lang => rows.map(row => [lang, row]));
  const work = async () => {
    for (let job; (job = jobs.shift());) {
      const [lang, [name, urls, menu]] = job, context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', locale: 'en-US' }), page = await context.newPage();
      await context.addInitScript(l => localStorage.setItem('imminent-lang', l), lang); const lines = new Set();
      try {
        for (const url of urls) {
          await page.goto('about:blank'); await page.goto(base + url); await page.waitForSelector('h1', { state: 'attached', timeout: 10000 });
          if (menu) { await page.click('#menu-button'); await page.evaluate(() => { document.querySelectorAll('body > *:not(#menu)').forEach(e => { e.style.display = 'none'; }); }); }
          (await page.evaluate(seeLines)).forEach(x => lines.add(x)); (await page.evaluate(() => [...Imminent.missing])).forEach(x => (missing[lang] ||= new Set()).add(x));
        }
      } catch (e) { problems.push(`${name} (${lang}): ${e.message.split('\n')[0]}`); }
      ((seen[name] ||= {})[lang]) = [...lines]; await context.close();
    }
  };
  try { await Promise.all([1, 2, 3].map(work)); } finally { await browser.close(); server.close(); }
  const table = {}, total = Object.fromEntries(LANGS.map(l => [l, new Set()]));
  for (const lang of LANGS) {
    let list = {}; new Function('Imminent', read(`js/lang/${lang}.js`))({ add: x => { list = x; } });
    /* Some words are the same in both languages: a person or a computer wrote that on purpose. */
    const same = new Set(Object.entries(list).filter(([k, v]) => k === v).map(([k]) => flat(k))), waiting = Object.keys(list).filter(k => !list[k]).flatMap(k => flat(k).split(/\{[\w ]+\}/)).map(x => x.trim()).filter(x => x.length > 14);
    for (const [name] of rows) { const english = new Set(seen[name]?.en || []); (table[name] ||= {})[lang] = (seen[name]?.[lang] || []).filter(x => isEnglish(x, english, lang, same, waiting)); table[name][lang].forEach(x => total[lang].add(x)); }
  }
  const wide = Math.max(...rows.map(r => r[0].length)), put = (name, cells) => console.log(name.padEnd(wide) + cells.map(c => String(c).padStart(6)).join(''));
  put('Lines still in English', LANGS); rows.forEach(([name]) => put(name, LANGS.map(l => table[name][l].length))); put('Different lines in all', LANGS.map(l => total[l].size));
  if (args.includes('--show')) for (const l of LANGS) { console.log(`\n${l}`); total[l].forEach(x => console.log(`  ${x}`)); }
  LANGS.forEach(l => missing[l]?.size && console.log(`${l}: ${missing[l].size} sentences are not in js/lang/${l}.js at all: ${[...missing[l]].slice(0, 3).join(' / ')}`));
  problems.forEach(x => console.log(`Could not read ${x}`));
  if (jsonFile) fs.writeFileSync(path.resolve(jsonFile), JSON.stringify({ madeAt: new Date().toISOString(), totals: Object.fromEntries(LANGS.map(l => [l, total[l].size])), pages: table, missing: Object.fromEntries(LANGS.map(l => [l, [...missing[l] || []]])), problems }, null, 1));
  process.exit(args.includes('--strict') && (problems.length || LANGS.some(l => total[l].size)) ? 1 : 0);
})();
