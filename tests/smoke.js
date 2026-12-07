/* Imminent smoke test.
   Run: npm test   (needs Playwright: npm install, then npx playwright install chromium)
   Serves the site from the repo root, loads every page, and checks the
   content and behaviour the redesign must keep. Exits non-zero on failure. */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const PAGES = ['index', 'journey', 'immigration', 'ice', 'language', 'pronunciation', 'communities', 'community-circle', 'timeline', 'profile'];
const TASK_IDS = ['understand-area', 'find-services', 'discover-support', 'first-steps', 'understand-documents', 'find-reliable-legal', 'find-legal-help', 'avoid-scams', 'understand-renting', 'find-housing-help', 'utilities-services', 'transportation', 'banking', 'school-enrollment', 'education-options', 'english-learning', 'community-education', 'prepare-resume', 'job-applications', 'interview-preparation', 'workplace-expectations', 'employment-resources', 'cultural-communities', 'local-events', 'community-organizations', 'same-language-community', 'participate'];
const STAGE_IDS = ['getting-started', 'documents-legal', 'housing-daily-life', 'education', 'employment', 'community'];
// External CDNs (Leaflet, Google Fonts) may be unreachable in CI or sandboxes; ignore those errors.
const IGNORED = /unpkg\.com|fonts\.(googleapis|gstatic)\.com|ERR_TUNNEL|ERR_NAME_NOT_RESOLVED|Failed to load resource/;

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  const file = path.join(ROOT, url === '/' ? 'index.html' : url);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

let failures = 0;
const check = (ok, label) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`); if (!ok) failures++; };

(async () => {
  await new Promise(r => server.listen(0, r));
  const base = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  try {
    // 1. Every page renders without script errors and keeps the three-part header.
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    let errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && !IGNORED.test(m.text())) errors.push(m.text()); });
    for (const name of PAGES) {
      errors = [];
      await page.goto(base + name + '.html');
      await page.waitForSelector('#app main');
      const header = await page.$$eval('.site-header .header-inner > *', els => els.map(el => el.className));
      const mainText = await page.$eval('#main', el => el.innerText.trim().length);
      check(errors.length === 0, `${name}: no script errors ${errors.join(' | ')}`);
      check(mainText > 200, `${name}: main content rendered`);
      check(header.length === 3 && /menu-toggle/.test(header[0]) && /brand/.test(header[1]) && /profile-toggle/.test(header[2]), `${name}: header is Menu / Imminent / Profile`);
      check(await page.$('footer') !== null && await page.$('main footer') === null, `${name}: footer sits outside <main>`);
    }

    // 2. Journey keeps all 27 tasks and 6 stages.
    await page.goto(base + 'journey.html');
    const taskIds = await page.$$eval('article.task[id^="task-"]', els => els.map(el => el.id.slice(5)));
    check(TASK_IDS.every(id => taskIds.includes(id)) && taskIds.length === 27, `journey: all 27 task ids render (${taskIds.length})`);
    const stageIds = await page.$$eval('[id^="stage-"][class*="stage-panel"]', els => els.map(el => el.id.slice(6)));
    check(STAGE_IDS.every(id => stageIds.includes(id)), `journey: all 6 stages render (${stageIds.length})`);

    // 3. Deep links open the right task.
    await page.goto(base + 'journey.html#task-banking');
    await page.waitForTimeout(150);
    check(await page.$eval('#task-panel-banking', el => !el.hidden), 'journey: #task-banking deep link opens that task');

    // 4. Guest progress survives page changes in the same tab.
    const guest = await (await browser.newContext()).newPage();
    await guest.goto(base + 'journey.html#task-understand-area');
    await guest.waitForTimeout(150);
    await guest.click('#status-dot-understand-area');
    await guest.click('#status-menu-understand-area [data-v="completed"]');
    await guest.goto(base + 'immigration.html');
    await guest.goto(base + 'journey.html#task-understand-area');
    await guest.waitForTimeout(150);
    check(await guest.$eval('#task-understand-area', el => el.dataset.status) === 'completed', 'guest: progress kept across pages in one tab');

    // 5. User text is escaped.
    await guest.goto(base + 'journey.html');
    await guest.fill('[data-f="personalTask"] [name="title"]', '<img src=x onerror="window.__xss=1">');
    await guest.click('[data-f="personalTask"] button[type="submit"]');
    await guest.waitForTimeout(150);
    check(!(await guest.evaluate(() => window.__xss)) && (await guest.$('.personal-stage img')) === null, 'personal task title is escaped');

    // 6. A demo profile keeps its name and progress in a new tab, and can be deleted.
    const demoCtx = await browser.newContext();
    const demo = await demoCtx.newPage();
    demo.on('dialog', d => d.accept());
    await demo.goto(base + 'profile.html');
    await demo.fill('[data-f="acct"] [name="name"]', 'Mina');
    await demo.press('[data-f="acct"] [name="name"]', 'Enter');
    await demo.waitForTimeout(150);
    await demo.goto(base + 'journey.html#task-banking');
    await demo.waitForTimeout(150);
    await demo.click('#status-dot-banking');
    await demo.click('#status-menu-banking [data-v="in-progress"]');
    const tab2 = await demoCtx.newPage();
    tab2.on('dialog', d => d.accept());
    await tab2.goto(base + 'journey.html#task-banking');
    await tab2.waitForTimeout(150);
    check(await tab2.$eval('#task-banking', el => el.dataset.status) === 'in-progress', 'demo profile: progress kept in a new tab');
    await tab2.goto(base + 'profile.html');
    check(await tab2.$eval('#nm', el => el.value) === 'Mina', 'demo profile: name kept in a new tab');
    const del = await tab2.$('[data-a="out"]');
    check(del !== null, 'demo profile: delete-data button available in a new tab');
    if (del) {
      await del.click();
      await tab2.waitForTimeout(150);
      check(await tab2.evaluate(() => localStorage.getItem('imminent') === null && localStorage.getItem('imminent-demo-profile') === null), 'demo profile: delete removes stored data');
    }

    // 7. Damaged or older saved data does not blank the page.
    const bad = await (await browser.newContext()).newPage();
    await bad.goto(base + 'journey.html');
    await bad.evaluate(() => sessionStorage.setItem('imminent-guest', JSON.stringify({ p: { customTasks: [{ id: 'personal-bad', title: 'x' }, 'junk', null], journey: { banking: 'oops', 'find-services': { status: 'weird' } } } })));
    await bad.reload();
    check(await bad.$$eval('article.task[id^="task-"]', els => els.length) === 28, 'damaged saved data is repaired on load');

    // 8. The status circle opens a menu and sets the status.
    await guest.goto(base + 'journey.html#task-transportation');
    await guest.waitForTimeout(200);
    await guest.click('#status-dot-transportation');
    await guest.click('#status-menu-transportation [data-v="completed"]');
    await guest.waitForTimeout(100);
    check(await guest.$eval('#task-transportation', el => el.dataset.status) === 'completed' && await guest.$('#status-menu-transportation') === null, 'status circle menu sets a task to completed');
    check(await guest.evaluate(() => document.activeElement && document.activeElement.id) === 'status-dot-transportation', 'focus returns to the status circle');

    // 9. A personal task can be deleted, and is not counted in progress.
    guest.on('dialog', d => d.accept());
    await guest.goto(base + 'journey.html');
    await guest.fill('[data-f="personalTask"] [name="title"]', 'Call the library');
    await guest.click('[data-f="personalTask"] button[type="submit"]');
    await guest.waitForTimeout(200);
    const caption = await guest.$eval('.journey-progress-caption', el => el.textContent);
    check(/of 27 tasks/.test(caption), `personal tasks are not counted in progress (${caption.trim()})`);
    const before = await guest.$$eval('.task-personal', els => els.length);
    await guest.locator('.task-personal [data-a="deleteTask"]').last().click();
    await guest.waitForTimeout(150);
    check(await guest.$$eval('.task-personal', els => els.length) === before - 1, 'personal task can be deleted');

    // 10. Task cards have no status dropdown or target date.
    check(await guest.$$eval('select[id^="status-"], input[type="date"]', els => els.length) === 0, 'journey: no status dropdown or date field');
    // 11. Build Your Journey reorders My Journey.
    const plan = await (await browser.newContext()).newPage();
    plan.on('pageerror', e => { failures++; console.log('FAIL build journey script error', e.message); });
    await plan.goto(base + 'timeline.html');
    await plan.click('.byj-option:has(input[value="year"])');
    await plan.click('.byj-form button[type="submit"]');
    await plan.click('.byj-option:has(input[value="work"])');
    await plan.click('.byj-option:has(input[value="housing"])');
    await plan.click('.byj-form button[type="submit"]');
    await plan.click('.byj-option:has(input[value="no"])');
    await plan.click('.byj-form button[type="submit"]');
    await plan.click('.byj-form button[type="submit"]');
    await plan.click('.byj-form button[type="submit"]');
    check(await plan.$('#byj-check-title') !== null, 'build journey: check-your-answers step shows');
    await plan.click('.byj-form button[type="submit"]');
    await plan.waitForTimeout(200);
    const firstPlanned = await plan.$eval('.byj-plan-item [data-taskid]', el => el.dataset.taskid);
    check(firstPlanned === 'employment-resources', `build journey: first need comes first (${firstPlanned})`);
    await plan.goto(base + 'journey.html');
    const nextId = await plan.$eval('.next-up [data-taskid]', el => el.dataset.taskid);
    check(nextId === 'employment-resources', `build journey: My Journey Next up follows the plan (${nextId})`);

    // 12. Community Circle: post, reply, mark answer, edit, delete; others' posts can be reported.
    const cc = await (await browser.newContext()).newPage();
    cc.on('pageerror', e => { failures++; console.log('FAIL circle script error', e.message); });
    cc.on('dialog', d => d.accept());
    await cc.goto(base + 'profile.html');
    await cc.fill('#nm', 'Mina');
    await cc.click('[data-f="acct"] button');
    await cc.goto(base + 'community-circle.html');
    await cc.click('[data-a="compose"]');
    await cc.fill('#ph', 'Where can I take ESL classes?');
    await cc.fill('#pb', 'Looking for free evening classes near Sacramento.');
    await cc.click('[data-f="post"] button[type="submit"]');
    await cc.waitForTimeout(200);
    check(await cc.$eval('.post .post-kind', el => el.textContent) === 'Question', 'circle: new post is a question');
    await cc.click('[data-a="circleToggle"]');
    await cc.fill('[data-f="reply"] textarea', 'The public library lists adult school classes.');
    await cc.click('[data-f="reply"] button[type="submit"]');
    await cc.waitForTimeout(200);
    check(await cc.$$eval('.reply', els => els.length) === 1, 'circle: reply saved');
    await cc.click('[data-a="circleAnswer"]');
    await cc.waitForTimeout(150);
    check(await cc.$('.post-state') !== null && await cc.$('.reply.is-answer') !== null, 'circle: reply marked as the answer');
    await cc.click('[data-a="circleEdit"]');
    await cc.fill('.composer-edit [name="h"]', 'Where can I take free ESL classes?');
    await cc.click('.composer-edit button[type="submit"]');
    await cc.waitForTimeout(150);
    await cc.reload();
    await cc.waitForTimeout(300);
    check(await cc.$eval('.post h3', el => el.textContent) === 'Where can I take free ESL classes?' && /1 reply/.test(await cc.$eval('[data-a="circleToggle"]', el => el.textContent)), 'circle: edit and reply survive a reload');
    await cc.evaluate(() => new Promise(r => { const q = indexedDB.open('imminent-community', 1); q.onsuccess = () => { const tx = q.result.transaction('posts', 'readwrite'); tx.objectStore('posts').put({ id: 'other', mine: false, a: 'Sam', k: 'Experience', l: 'English', t: 'Housing', h: 'Renting my first apartment', b: 'Ask for the lease in writing.', createdAt: '2020-01-01T00:00:00Z', replies: [] }); tx.oncomplete = () => { q.result.close(); r(); }; }; }));
    await cc.reload();
    await cc.waitForTimeout(300);
    check(await cc.$('#post-other [data-a="circleEdit"]') === null && await cc.$('#post-other [data-a="circleReport"]') !== null, "circle: others' posts can be reported, not edited");
    await cc.click('#post-other [data-a="circleReport"]');
    await cc.waitForTimeout(150);
    check(await cc.$('#post-other.post-hidden') !== null, 'circle: reported post is hidden');
    await cc.click('.post:not(#post-other) [data-a="circleDelete"]');
    await cc.waitForTimeout(150);
    check(await cc.$$eval('.post', els => els.length) === 1, 'circle: own post deleted');
    // 13. Language Learning: level switching, lesson completion, Next lesson, phone layout.
    const ll = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
    ll.on('pageerror', e => { failures++; console.log('FAIL language script error', e.message); });
    await ll.goto(base + 'language.html');
    const levelSizes = await ll.$$eval('.level-pick button', els => els.map(el => { const r = el.getBoundingClientRect(); return Math.min(r.width, r.height); }));
    check(levelSizes.length === 6 && levelSizes.every(s => s >= 44), `language: A1–C2 buttons are at least 44px (${levelSizes.map(Math.round).join(',')})`);
    check(await ll.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'language: no sideways scrolling at 390px');
    check(await ll.$eval('#topic-list', el => getComputedStyle(el).display) === 'none', 'language: topics fold into one button at 390px');
    await ll.click('#topic-toggle');
    await ll.click('.topic-option:has-text("Job interviews")');
    check(await ll.$eval('#topic-toggle b', el => el.textContent) === 'Job interviews' && await ll.$eval('#lesson-title', el => el.textContent) === 'Introductions', 'language: topic picker changes the lesson');
    await ll.click('#level-B1');
    check(await ll.$eval('#level-B1', el => el.getAttribute('aria-pressed')) === 'true' && await ll.$eval('#lesson-title', el => el.textContent) === 'Your strengths', 'language: switching level changes the lesson');
    await ll.click('.quiz-option.quiz-option >> nth=1');
    const wrong = await ll.$('.quiz-option.incorrect');
    if (wrong) { await ll.click('#try-again'); }
    const answer = await ll.evaluate(() => [...document.querySelectorAll('.quiz-option')].findIndex(b => /staying organized|work strength/i.test(b.textContent)));
    await ll.click(`#quiz-${answer}`);
    check(await ll.$('.lesson-done') !== null && /1 of 33/.test(await ll.$eval('.learning-progress-copy p', el => el.textContent)), 'language: a correct answer completes the lesson');
    check(await ll.$eval('#level-B1 small', el => el.textContent) === '1/9', 'language: level shows its progress');
    await ll.click('#next-lesson');
    check(await ll.$eval('#topic-toggle b', el => el.textContent) === 'School & education' && await ll.$eval('#level-B1', el => el.getAttribute('aria-pressed')) === 'true', 'language: Next lesson moves to the next topic at the same level');
    await ll.reload();
    check(/1 of 33/.test(await ll.$eval('.learning-progress-copy p', el => el.textContent)), 'language: lesson progress kept after reload');

    // 15. Phone layout: home stage numbers stay on one line, the Chinese Profile button fits, language buttons are tappable.
    for (const width of [360, 390]) {
      const ph = await (await browser.newContext({ viewport: { width, height: 844 } })).newPage();
      await ph.goto(base + 'index.html');
      const numHeights = await ph.$$eval('.stage-index-num', els => els.map(el => { const lh = parseFloat(getComputedStyle(el).lineHeight) || parseFloat(getComputedStyle(el).fontSize) * 1.3; return el.getBoundingClientRect().height <= lh + 2; }));
      check(numHeights.length === 6 && numHeights.every(Boolean), `home: stage numbers stay on one line at ${width}px`);
      await ph.evaluate(() => localStorage.setItem('imminent-lang', 'zh'));
      await ph.reload();
      const prof = await ph.$eval('.profile-toggle', el => ({ text: el.textContent.trim(), h: el.getBoundingClientRect().height }));
      check(prof.text === '登录' && prof.h <= 48, `header: Chinese header reads 登录 when signed out and stays one line at ${width}px (${prof.text}, ${Math.round(prof.h)}px)`);
      await ph.evaluate(() => localStorage.setItem('imminent-demo-profile', '1'));
      await ph.reload();
      check(await ph.$eval('.profile-toggle', el => el.textContent.trim()) === '账号', `header: Chinese header reads 账号 with a demo profile at ${width}px`);
      await ph.evaluate(() => localStorage.removeItem('imminent-demo-profile'));
      await ph.reload();
      await ph.click('.menu-toggle');
      await ph.waitForTimeout(300);
      const langSizes = await ph.$$eval('.nav-language-option', els => els.map(el => { const r = el.getBoundingClientRect(); return Math.min(r.width, r.height); }));
      check(langSizes.length === 4 && langSizes.every(s => s >= 44), `menu: language buttons are at least 44px at ${width}px (${langSizes.map(Math.round).join(',')})`);
      await ph.context().close();
    }

    // 14. Pronunciation Studio: recording works, and a blocked microphone explains itself.
    const recCtx = await browser.newContext({ permissions: ['microphone'] });
    const rp = await recCtx.newPage();
    rp.on('pageerror', e => { failures++; console.log('FAIL pronunciation script error', e.message); });
    await rp.goto(base + 'pronunciation.html');
    await rp.click('#rec-button');
    await rp.waitForSelector('#rec-button.is-recording', { timeout: 3000 }).catch(() => {});
    check(await rp.$('#rec-button.is-recording') !== null, 'pronunciation: recording starts');
    await rp.waitForTimeout(600);
    await rp.click('#rec-button');
    await rp.waitForSelector('#your-clip', { timeout: 3000 }).catch(() => {});
    check(await rp.$('#your-clip') !== null, 'pronunciation: recording can be played back');
    const denied = await (await browser.newContext()).newPage();
    await denied.addInitScript(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('denied', 'NotAllowedError')); });
    await denied.goto(base + 'pronunciation.html');
    await denied.click('#rec-button');
    await denied.waitForTimeout(150);
    check(/Microphone access is blocked/.test(await denied.$eval('.mic-message', el => el.textContent).catch(() => '')), 'pronunciation: blocked microphone shows a clear message');
  } finally {
    await browser.close();
    server.close();
  }
  console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
  process.exit(failures ? 1 : 0);
})().catch(err => { console.error(err); process.exit(1); });
