/* What brings people back: the daily mission, stamps, reminders, the plan link, and the offline copy.
   The rules run in Node. The rest runs in a real browser, so it needs Playwright. Without Playwright it fails and says so. */
const test = require('node:test'), assert = require('node:assert'), http = require('http'), fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json' };
vm.runInThisContext('var DATA = {};'); ['js/lessons.js', 'data/quests.js', 'js/planner.js', 'js/mission.js', 'js/reminders.js', 'js/planlink.js'].forEach(f => vm.runInThisContext(read(f)));
let playwright; try { playwright = require('playwright'); } catch { /* the browser tests say so */ }

/* ---------- The day count ---------- */
/* 'x..x' from a first day: x is a day with a mission, a dot is a missed day. */
const from = (first, marks) => { const [y, m, d] = first.split('-').map(Number), day = i => MISSION.date(new Date(y, m - 1, d + i, 12)); return { days: [...marks].flatMap((c, i) => c === 'x' ? day(i) : []), last: day(marks.length - 1), day }; };
const count = (marks, first = '2026-03-02') => { const f = from(first, marks); return MISSION.count(f.days, f.last); };
test('day count: every day with a mission counts, and two missed days in seven are free', () => {
  assert.equal(MISSION.count([], '2026-03-02'), 0);
  for (const [marks, n] of [['x', 1], ['xxxx', 4], ['x.xxx', 4], ['x..x', 2], ['x..xxxxx..x', 7], ['xxxxx..xxxxx..', 10]]) assert.equal(count(marks), n, marks);
});
test('day count: after a third missed day in seven it starts at 1, without a word before', () => {
  for (const [marks, n] of [['x...x', 1], ['xxxx...x', 1], ['xxxx...xx', 2], ['x.x.x.x', 1], ['x.xxxx..x', 1], ['xx.............................x', 1]]) assert.equal(count(marks), n, marks);
  assert.equal(count('xxxx..'), 4, 'the second missed day is not over yet'); assert.equal(count('xxxx...'), 4, 'today can still be a mission day'); assert.equal(count('xxxx....'), 0, 'the next mission starts a new count');
});
test('day count: a new year, a leap day and daylight saving change nothing', () => {
  assert.equal(count('xxxx', '2026-12-30'), 4); assert.equal(count('x..x', '2026-12-30'), 2); assert.equal(count('x...x', '2026-12-30'), 1); assert.equal(count('xxxx', '2028-02-27'), 4);
  /* United States: the clock moves on March 8 and November 1, 2026. */
  for (const first of ['2026-03-06', '2026-10-30']) { assert.equal(count('xxxxx', first), 5); assert.equal(count('xx..x', first), 3); assert.equal(count('x...x', first), 1); }
});
test('day count: twice in one day is one day, and days in the future or broken data do not count', () => assert.equal(MISSION.count(['2026-03-02', '2026-03-02', '2026-03-09', '2026-02-31', 'x', null, 7], '2026-03-03'), 1));
test('three questions: the same all day, others the next day, at the level that was asked', () => {
  for (const lv of DATA.levels) for (let i = 0; i < 40; i++) {
    const day = from('2026-12-20', '').day(i), one = MISSION.pick(lv, day), next = MISSION.pick(lv, from('2026-12-20', '').day(i + 1)), names = one.map(x => x[0]);
    assert.deepEqual(MISSION.pick(lv, day), one); assert.equal(new Set(names).size, 3); assert.ok(one.every(x => x[1] === lv && DATA.lessons[x[0]])); assert.ok(!next.some(x => names.includes(x[0])));
  }
});

/* ---------- The calendar file ---------- */
const PLAN = { today: 'find-housing-help', week: ['find-reliable-legal', 'discover-support', 'banking'], month: ['school-enrollment', 'prepare-resume', 'job-applications', 'transportation'] };
const parse = ics => {
  assert.ok(ics.endsWith('\r\n')); assert.doesNotMatch(ics.replace(/\r\n/g, ''), /[\r\n]/, 'every line ends with CRLF');
  ics.split('\r\n').forEach(l => assert.ok(Buffer.byteLength(l) <= 75, `${Buffer.byteLength(l)} octets: ${l}`)); assert.ok(!ics.includes('\ufffd'));
  return ics.replace(/\r\n /g, '').trim().split('\r\n').map(l => { const i = l.indexOf(':'); return [l.slice(0, i), l.slice(i + 1)]; });
};
test('the calendar file follows RFC 5545', () => {
  const now = new Date('2026-12-26T20:15:30.123Z'), odd = 'Comma, semicolon; back\\slash\nnew line ', steps = REMINDERS.list(PLAN, now).map((s, i) => ({ ...s, title: i === 1 ? odd + '학교에 자녀를 등록하세요 '.repeat(8) : i === 2 ? '为孩子注册入学'.repeat(12) : 'Learn about bank accounts' }));
  const lines = parse(REMINDERS.file(steps, 'https://3lle-codes.github.io/Technovation/plan.html', 'My Plan', now)), all = k => lines.filter(l => l[0] === k).map(l => l[1]);
  assert.deepEqual([lines[0], lines.at(-1)], [['BEGIN', 'VCALENDAR'], ['END', 'VCALENDAR']]); assert.deepEqual(all('VERSION'), ['2.0']); assert.equal(all('PRODID').length, 1);
  assert.equal(all('BEGIN').filter(x => x === 'VEVENT').length, 8); assert.equal(all('END').filter(x => x === 'VEVENT').length, 8);
  assert.equal(new Set(all('UID')).size, 8); assert.ok(all('DTSTAMP').every(x => x === '20261226T201530Z')); assert.ok(all('DTSTART').every(x => /^\d{8}T100000$/.test(x)), 'local time, with no time zone');
  assert.ok(all('SUMMARY')[1].startsWith('Comma\\, semicolon\\; back\\\\slash\\nnew line 학교')); assert.ok(all('URL').every(x => x === 'https://3lle-codes.github.io/Technovation/plan.html'));
});
test('reminders: at most one a day, from tomorrow, over a new year', () => {
  const days = REMINDERS.list(PLAN, new Date(2026, 11, 26, 23, 59)).map(s => s.day);
  assert.deepEqual(days, ['20261227', '20261229', '20261231', '20270102', '20270107', '20270112', '20270117', '20270122']); assert.equal(new Set(days).size, days.length);
  assert.deepEqual(REMINDERS.list({ today: null, week: [], month: [] }), []); assert.equal(REMINDERS.list({ today: 'banking', week: [], month: [] }, new Date(2026, 2, 7)).at(0).day, '20260308');
});
test('reminders: legal help, health and housing help are quiet', () => { assert.deepEqual(REMINDERS.list(PLAN).filter(s => s.quiet).map(s => s.id), ['find-housing-help', 'find-reliable-legal', 'discover-support']); QUESTS.list.forEach(q => assert.equal(REMINDERS.isQuiet(q.id), ['rights', 'clinic'].includes(q.building) || q.id === 'find-housing-help')); });

/* ---------- The plan link ---------- */
const ANA = { name: 'Ana', lang: 'es', arrived: 'week', place: { kind: 'city', name: 'Elk Grove', label: 'Elk Grove, Sacramento County', county: 'Sacramento', lat: 38.4, lon: -121.4 }, household: ['partner', 'child'], sleeping: 'shelter', work: 'looking', english: 'few', bank: 'no', transport: 'transit', doctor: 'unsure', priorities: ['school', 'home', 'money'], urgent: 'letter', done: true, homeFirst: true, madeAt: '2026-12-25T10:00:00.000Z' };
const SHARED = ['arrived', 'household', 'work', 'english', 'bank', 'transport', 'doctor', 'priorities'], some = a => Object.fromEntries(SHARED.map(k => [k, a[k] ?? null]));
test('plan link: there and back, and nothing private in it', () => {
  const code = PLANLINK.write(ANA); assert.equal(code, '1.a0.h13.w1.e1.b1.t1.d2.p307'); assert.deepEqual(PLANLINK.read(code), some(ANA));
  assert.equal(PLANLINK.write({ ...ANA, name: 'Zoe', place: null, sleeping: 'none', urgent: 'today', homeFirst: false, madeAt: null, lang: 'ko' }), code, 'the private answers change nothing');
  assert.equal(PLANLINK.write({}), '1'); assert.deepEqual(PLANLINK.read('1'), some({}));
});
test('plan link: every answer in js/answers.js has a code', () => {
  const src = read('js/answers.js'), lists = Object.assign({}, ...['ONE', 'MANY'].map(k => new Function(`return ${new RegExp(`const (?:ONE.*?)?${k} = (\\{.*?\\});`, 's').exec(src)[1]}`)()));
  SHARED.forEach(k => lists[k].forEach(v => { const a = { [k]: ['household', 'priorities'].includes(k) ? [v] : v }; assert.deepEqual(PLANLINK.read(PLANLINK.write(a)), some(a), `${k} ${v}`); }));
});
test('plan link: anything else is refused', () => ['', '2.a0', '1.a9', '1.a01', '1.a0.a1', '1.z1', '1.h9', '1.constructor', '1.a0<script>', '1.__proto__', '1.a0 ', '1.a0\n', '1' + '.a0'.repeat(400), '%E0%A4%A', null, undefined, {}, ['1']].forEach(x => assert.equal(PLANLINK.read(x), null, String(x).slice(0, 20))));

/* ---------- The offline list and the manifest ---------- */
const worker = () => { const box = { self: { registration: { scope: 'https://x.test/a/' }, addEventListener() {} }, URL, Set }; vm.runInNewContext(read('sw.js') + ';self.lists = { FILES };', box); return box.self.lists; };
const real = fs.readdirSync(ROOT).filter(f => f.endsWith('.html') && read(f).includes('js/core.js'));
test('every file in sw.js exists', t => {
  const { FILES } = worker(); assert.deepEqual([...FILES].filter(f => !fs.existsSync(path.join(ROOT, f))), []); assert.equal(new Set(FILES).size, FILES.length);
  /* Only the files of the town may be missing, until its branch is merged. */
});
test('every page, and every file it loads, is in sw.js', () => {
  const { FILES } = worker(), have = new Set(FILES), need = new Set(real);
  real.forEach(f => [...read(f).matchAll(/(?:src|href)="((?:js|css|data|assets)\/[^"]+|manifest\.json)"/g)].forEach(m => need.add(m[1])));
  for (const [dir, end] of [['js/lang', '.js'], ['assets/town', '.png'], ['assets/fonts', '.woff2']]) fs.readdirSync(path.join(ROOT, dir)).filter(f => f.endsWith(end)).forEach(f => need.add(`${dir}/${f}`));
  assert.deepEqual([...need].filter(f => !have.has(f)), [], 'add these to FILES in sw.js, and change VERSION');
});
test('the manifest is right, and every page links to it', () => {
  const m = JSON.parse(read('manifest.json')), size = f => { const b = fs.readFileSync(path.join(ROOT, f)); return `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`; };
  assert.ok([m.start_url, m.scope, ...m.icons.map(i => i.src)].every(x => !/^\/|:/.test(x)), 'addresses are relative, because the site is in a folder'); m.icons.forEach(i => assert.equal(size(i.src), i.sizes));
  assert.ok(m.icons.some(i => i.sizes === '192x192') && m.icons.some(i => i.sizes === '512x512' && !i.purpose) && m.icons.some(i => i.purpose === 'maskable'));
  assert.deepEqual(real.filter(f => !read(f).includes('<link rel="manifest" href="manifest.json">')), []);
});

/* ---------- In a browser ---------- */
test('in a browser', { timeout: 170000 }, async t => {
  assert.ok(playwright, 'Playwright is missing, so this test could not run. Run: npm install, then npx playwright install chromium');
  /* In a folder, as on GitHub Pages. */
  const DIR = '/Technovation/', server = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = u.startsWith(DIR) ? path.join(ROOT, u.slice(DIR.length)) : ''; if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(r => server.listen(0, r)); const base = `http://localhost:${server.address().port}${DIR}`, browser = await playwright.chromium.launch({ executablePath: process.env.CHROME || undefined });
  /* A new person. errors: every error on a page. */
  const visit = async (more = {}) => { const c = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block', ...more }); c.errors = []; c.on('page', p => p.on('pageerror', e => c.errors.push(e.message))); return c; };
  const open = async (c, url, page) => { const p = page || await c.newPage(); if (page) await p.goto('about:blank'); await p.goto(base + url); await p.waitForSelector('h1'); return p; };
  const answer = (p, a = ANA) => p.evaluate(x => { ANSWERS.set(x); ANSWERS.finish(); }, a), state = p => p.evaluate(() => ({ day: MISSION.day(), done: MISSION.doneToday(), plan: ANSWERS.done(), stamps: STAMPS.count(), at: MISSION.today().at }));
  const right = p => p.evaluate(() => { const m = MISSION.today(); return U.lessonAt(...m.picks[m.at]).answer; });
  const mission = async (p, n = 3) => { for (let i = 0; i < n; i++) { await p.click('#pick-' + await right(p)); await p.click('#mission-next'); } };
  const finish = async p => { while (await p.$('#step-next')) await p.click('#step-next'); await p.click('#finish'); };
  const run = (name, f) => t.test(name, f);
  try {
    await run('not kept: a reload keeps the state, a closed tab forgets it', async () => {
      const c = await visit(), p = await open(c, 'mission.html'); await answer(p); await mission(p, 2); await p.reload(); assert.match(await p.textContent('#mission-n'), /Question 3 of 3/); await mission(p, 1); assert.match(await p.textContent('#mission-n'), /Day 1 in town/);
      await open(c, 'journey.html#task-banking', p); await finish(p); await p.reload(); assert.deepEqual(await state(p), { day: 1, done: true, plan: true, stamps: 1, at: 3 });
      assert.equal(await p.evaluate(() => localStorage.length), 0); await p.close(); const later = await open(c, 'plan.html'); assert.deepEqual(await state(later), { day: 0, done: false, plan: false, stamps: 0, at: 0 }); assert.deepEqual(c.errors, []); await c.close();
    });
    await run('kept: a closed tab changes nothing, also when Keep was pressed on another page', async () => {
      const c = await visit(), p = await open(c, 'mission.html'); await answer(p); await mission(p); await open(c, 'journey.html#task-banking', p); await finish(p); await open(c, 'settings.html', p); await p.click('#keep'); await p.close();
      const later = await open(c, 'plan.html'); assert.deepEqual(await state(later), { day: 1, done: true, plan: true, stamps: 1, at: 3 }); assert.match(await later.textContent('#mission-card'), /Day 1 in town.*Done/s); assert.deepEqual(c.errors, []); await c.close();
    });
    await run('a fake clock in Sacramento: local days, daylight saving, two free days, then a quiet new start', async () => {
      const c = await visit({ timezoneId: 'America/Los_Angeles' }), p = await c.newPage(); await p.clock.install({ time: new Date('2026-03-07T10:00:00-08:00') }); await open(c, 'mission.html', p); await p.evaluate(() => U.keep()); await mission(p);
      const at = async (time, n) => { await p.clock.setFixedTime(new Date(time)); await open(c, 'mission.html', p); await mission(p); assert.equal(await p.textContent('#mission-n'), `Day ${n} in town`, time); };
      /* 11 in the evening on March 8 is already March 9 in UTC. */
      await at('2026-03-08T23:00:00-07:00', 2); await at('2026-03-09T00:10:00-07:00', 3);
      await at('2026-03-12T09:00:00-07:00', 4);
      await p.clock.setFixedTime(new Date('2026-03-17T09:00:00-07:00')); await open(c, 'plan.html', p); await answer(p); await p.reload(); assert.doesNotMatch(await p.textContent('#main'), /Day \d|lost|missed|broke/i); await at('2026-03-17T09:05:00-07:00', 1); assert.deepEqual(c.errors, []); await c.close();
    });
    await run('a wrong answer can be tried again, and the questions stay the same all day', async () => {
      const c = await visit(), p = await open(c, 'mission.html'), r = await right(p), q = await p.textContent('legend'); await p.click(`#pick-${(r + 1) % 3}`); assert.match(await p.textContent('.answer'), /Not quite\. Pick another answer\./); assert.equal(await p.$('#mission-next'), null); assert.equal((await state(p)).at, 0);
      await p.reload(); assert.equal(await p.textContent('legend'), q); await p.click(`#pick-${r}`); assert.match(await p.textContent('.answer'), /^Correct\./); assert.deepEqual(c.errors, []); await c.close();
    });
    await run('damaged data breaks nothing', async () => {
      for (const bad of ['{', '[]', '"x"', '{"days":"x","day":5,"at":99}', '{"days":[1,null,"2026-99-99"],"day":"2026-02-31","lv":"Z9","at":-1}']) { const c = await visit(); await c.addInitScript(x => { try { sessionStorage.setItem('imminent.mission', x); } catch { /* about:blank */ } }, bad); const p = await c.newPage(); await p.goto(base + 'mission.html'); await p.waitForSelector('.quiz'); assert.deepEqual(c.errors, [], bad); await c.close(); }
    });
    await run('stamp: it plays on the task page, stays in the Journey Book, and Undo takes it away', async () => {
      const c = await visit({ reducedMotion: 'no-preference' }), p = await open(c, 'journey.html#task-banking'); await p.evaluate(() => { window.played = []; ['animationstart', 'animationend'].forEach(k => addEventListener(k, ev => played.push([k, ev.target.dataset.stamp, ev.elapsedTime]))); }); await finish(p); await p.waitForTimeout(1600);
      assert.deepEqual(await p.evaluate(() => played.slice(0, 1)), [['animationstart', 'banking', 0]]); assert.equal(await p.evaluate(() => { const i = document.querySelector('[data-stamp]'); i.classList.add('is-new'); const x = getComputedStyle(i).animationDuration; i.classList.remove('is-new'); return x; }), '0.6s');
      await p.emulateMedia({ reducedMotion: 'reduce' }); assert.equal(await p.evaluate(() => { const i = document.querySelector('[data-stamp]'); i.classList.add('is-new'); const x = getComputedStyle(i).animationName; i.classList.remove('is-new'); return x; }), 'none', 'reduced motion: nothing moves'); assert.match(p.url(), /journey\.html#task-banking$/); assert.equal(await p.$('.is-new'), null); assert.ok(await p.$('#next-task'));
      await open(c, 'book.html#market', p); assert.equal(await p.locator('.stamp-place').count(), 27); assert.equal(await p.locator('.has-stamp').count(), 1); assert.match(await p.textContent('#market'), /1 of 2 done/);
      await open(c, 'journey.html#task-banking', p); await p.click('#undo'); await open(c, 'book.html', p); assert.equal(await p.locator('.has-stamp').count(), 0); assert.deepEqual(c.errors, []); await c.close();
    });
    await run('stamp: from the town it goes back to the building, but not when it is opened again', async () => {
      const c = await visit(), p = await open(c, 'journey.html?from=town#task-banking'); assert.equal(await p.getAttribute('#to-town', 'href'), 'town.html#market'); await finish(p); assert.equal(await p.locator('.do .btn, #undo').count(), 0, 'no choices that go away by themselves'); await p.waitForURL(/town\.html#market$/, { waitUntil: 'commit' });
      await open(c, 'journey.html?from=town#task-banking', p); await p.waitForSelector('#undo'); await p.waitForTimeout(1600); assert.match(p.url(), /journey/, 'opened again, a finished task stays'); assert.match(await p.getAttribute('#next-task', 'href'), /from=town/); await p.click('#undo'); assert.ok(await p.$('#finish')); await c.close();
    });
    await run('the calendar file says first what is in it, and has no private words', async () => {
      const c = await visit(), p = await open(c, 'plan.html'); await answer(p); await p.reload(); await p.click('#reminders'); assert.match(await p.textContent('.keep-panel'), /This file has the reminders below/); assert.equal(await p.locator('.reminder-days li').count(), 8);
      const [file] = await Promise.all([p.waitForEvent('download'), p.click('#reminders-file')]); assert.equal(file.suggestedFilename(), 'imminent.ics'); const ics = fs.readFileSync(await file.path(), 'utf8'); parse(ics); assert.ok(ics.replace(/\r\n /g, '').includes(base + 'plan.html'));
      assert.match(ics, /SUMMARY:Your next step/); assert.doesNotMatch(ics.replace(/\r\n /g, ''), /Ana|immigra|lawyer|legal|document|housing help|health|scam|shelter|find-|discover-/i); assert.deepEqual(c.errors, []); await c.close();
    });
    await run('plan link: a friend gets the same steps, without private answers', async () => {
      const c = await visit({ permissions: ['clipboard-read', 'clipboard-write'] }), p = await open(c, 'plan.html'); await answer(p, { ...ANA, sleeping: null, urgent: null }); await p.reload(); await p.evaluate(() => ANSWERS.set({ sleeping: 'own' })); await p.evaluate(() => U.draw()); await p.click('#friend');
      const link = await p.evaluate(() => navigator.clipboard.readText()); assert.equal(link, base + 'plan.html#p=1.a0.h13.w1.e1.b1.t1.d2.p307'); assert.equal(await p.inputValue('#friend-link'), link); assert.match(await p.textContent('#toast'), /Link copied/);
      const f = await visit(), q = await open(f, link.slice(base.length)); assert.equal(q.url(), base + 'plan.html', 'the answers leave the address'); assert.match(await q.textContent('.link-note'), /came from a link/);
      const got = await q.evaluate(() => ANSWERS.get()); assert.deepEqual(some(got), some(ANA)); assert.deepEqual([got.name, got.place, got.sleeping, got.urgent, got.homeFirst, got.lang], [null, null, null, null, false, null]); assert.equal(await q.textContent('#today h2'), 'Today: Enroll your child in school'); assert.deepEqual([...c.errors, ...f.errors], []); await c.close(); await f.close();
    });
    await run('plan link: it asks before it replaces a plan', async () => {
      const c = await visit(), p = await open(c, 'plan.html'); await answer(p); await open(c, 'plan.html#p=1.a3.p5', p); assert.match(await p.textContent('h1'), /Open the plan from this link/); assert.equal(await p.evaluate(() => ANSWERS.get().arrived), 'week');
      await p.click('#link-no'); assert.match(await p.textContent('h1'), /Ana’s plan/); assert.equal(await p.evaluate(() => ANSWERS.get().arrived), 'week');
      await p.evaluate(() => { location.hash = '#p=1.a3.p5'; }); await p.click('#link-open'); const a = await p.evaluate(() => ANSWERS.get()); assert.deepEqual([a.arrived, a.priorities, a.bank, a.name, a.place.name, a.sleeping], ['more', ['people'], null, 'Ana', 'Elk Grove', 'shelter']); assert.deepEqual(c.errors, []); await c.close();
    });
    await run('plan link: a broken or hostile link changes nothing', async () => {
      for (const bad of ['', '1.a9', '%E0%A4%A', '%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E', '1.a0"><script>alert(1)</script>', '1' + '.p7'.repeat(3000)]) { const c = await visit(), p = await open(c, 'plan.html#p=' + bad); assert.match(await p.textContent('.link-note'), /not complete/); assert.equal(await p.evaluate(() => ANSWERS.done()), false); assert.equal(p.url(), base + 'plan.html'); assert.equal(await p.locator('#main script, #main img[src=x]').count(), 0); assert.deepEqual(c.errors, []); await c.close(); }
    });
    await run('plan link: when copying is blocked, the link is there to copy by hand', async () => {
      const c = await visit(); await c.addInitScript(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('blocked')) } }); }); const p = await open(c, 'plan.html'); await answer(p); await p.reload(); await p.click('#friend'); await p.waitForSelector('#friend-link');
      assert.deepEqual(await p.evaluate(() => { const f = document.activeElement; return [f.id, f.readOnly, f.selectionEnd - f.selectionStart === f.value.length]; }), ['friend-link', true, true]); assert.doesNotMatch(await p.textContent('#toast'), /copied/i); assert.deepEqual(c.errors, []); await c.close();
    });
    await run('offline: the plan, tasks, lessons, mission and Journey Book open. Delete my data removes everything', async () => {
      const c = await visit({ serviceWorkers: 'allow' }), p = await open(c, 'index.html'); await p.waitForTimeout(300); assert.equal(await p.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length), 0, 'no copy before there is a plan');
      await answer(p); await p.evaluate(async () => { U.keep(); U.listView(true); U.textSize('large'); await caches.open('imminent-old'); await caches.open('another-project'); });
      await open(c, 'plan.html', p); await p.evaluate(async () => { await navigator.serviceWorker.ready; while (!navigator.serviceWorker.controller || await caches.has('imminent-old')) await new Promise(r => setTimeout(r, 50)); });
      assert.deepEqual((await p.evaluate(() => caches.keys())).length, 2); await open(c, 'mission.html', p); await mission(p);
      await c.setOffline(true); server.closeAllConnections();
      for (const [url, sel] of [['plan.html', '#today'], ['plan.html?x=1', '#today'], ['journey.html#task-banking', '#step-next'], ['language.html#lesson', '.quiz'], ['mission.html', '.mission-end'], ['book.html', '.stamp-place'], ['settings.html', '#erase'], ['ask.html', 'h1']]) { await open(c, url, p); await p.waitForSelector(sel); assert.ok(await p.evaluate(() => [...document.images].every(i => i.complete && i.naturalWidth)), url); assert.ok(await p.evaluate(() => document.fonts.ready.then(() => document.fonts.check('16px Figtree')))); }
      await open(c, 'plan.html', p); await p.reload(); assert.match(await p.textContent('h1'), /Ana’s plan/);
      await c.setOffline(false); await open(c, 'settings.html', p); p.on('dialog', d => d.accept()); await p.click('#erase'); await p.waitForFunction(() => /Deleted/.test(document.getElementById('toast').textContent));
      const left = () => p.evaluate(async () => ({ local: localStorage.length, tab: sessionStorage.length, caches: await caches.keys(), workers: (await navigator.serviceWorker.getRegistrations()).length })); const nothing = { local: 0, tab: 0, caches: ['another-project'], workers: 0 };
      assert.deepEqual(await left(), nothing); await open(c, 'index.html', p); await p.waitForTimeout(500); assert.deepEqual(await left(), nothing, 'the next page does not start it again'); assert.deepEqual(c.errors, []); await c.close();
    });
    await run('online, a new version of a page wins over the copy', async () => {
      const c = await visit({ serviceWorkers: 'allow' }), p = await open(c, 'plan.html'); await answer(p); await p.reload(); await p.evaluate(async () => { await navigator.serviceWorker.ready; while (!navigator.serviceWorker.controller) await new Promise(r => setTimeout(r, 50)); const k = (await caches.keys())[0]; await (await caches.open(k)).put(new URL('plan.html', location).href, new Response('<h1>old</h1>', { headers: { 'Content-Type': 'text/html' } })); });
      await p.reload(); await p.waitForSelector('#today'); assert.deepEqual(c.errors, []); await c.close();
    });
  } finally { await browser.close(); server.close(); server.closeAllConnections(); }
});
