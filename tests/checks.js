/* What must keep working. Each check runs inside the page, in a real browser.
   url: the page to open. local / session: what is saved in the browser before it opens. run: returns [passed, label] rows. */
const PAGES = ['index', 'journey', 'language', 'immigration', 'ice', 'help', 'communities', 'profile', 'search', 'about', 'privacy', 'terms', 'disclaimer', 'accessibility', 'credits', '404'];
/* Parts of a page that have their own address. */
const VIEWS = [['one task', 'journey.html', '#task-find-legal-help'], ['build your journey, first question', 'journey.html', '#plan'], ['Pronunciation Studio', 'language.html', '#speak'], ['one lesson', 'language.html', '#lesson']];
/* Pages that moved: old address, new page, new part. */
const MOVED = [['timeline.html', 'journey.html', '#plan'], ['pronunciation.html', 'language.html', '#speak'], ['community-circle.html', 'communities.html', '']];
/* Progress exactly as the first version of Imminent saved it, with some damaged parts. */
const OLD = { v: 1, p: { name: 'Mina', pref: 'Korean', lang: 'en', goal: 'work', lv: 'B1', done: { level: true, english: true }, ld: { 'Everyday lifeA1': 1 }, saved: { rights: true, eng: true }, county: 'Sacramento County, CA', plan: { arrival: 'new', needs: ['work', 'wrong'], children: 'no', builtAt: '2026-12-01' }, journey: { banking: { status: 'completed', notes: 'Bring ID', date: '' }, 'find-services': { status: 'odd', notes: 5 }, transportation: null }, customTasks: [{ id: 'personal-abc', title: 'Call my cousin', what: 'Ask about the bus' }, { id: 'bad', title: 'x' }], cx: 'Workplace', voice: '' } };
const kept = { 'imminent-demo-profile': '1', imminent: JSON.stringify(OLD) };

const everyPage = async () => {
  const rows = [], ok = (v, label) => rows.push([!!v, label]), $$ = s => [...document.querySelectorAll(s)];
  const ids = $$('[id]').map(e => e.id), twice = ids.filter((x, i) => ids.indexOf(x) !== i);
  ok(!twice.length, 'no id is used twice ' + twice);
  ok($$('h1').length === 1, 'one main title');
  ok(document.documentElement.scrollWidth <= innerWidth, 'nothing is wider than the screen');
  ok(!/undefined|\bnull\b|NaN|\[object/.test(document.body.innerText), 'no broken words in the text');
  ok($$('a,button,input,select,textarea,summary').every(e => (e.innerText || e.getAttribute('aria-label') || e.labels?.[0]?.textContent || e.textContent).trim()), 'every control has a name');
  ok($$('a[target=_blank]').every(a => a.rel.includes('noopener') && a.href.startsWith('https://')), 'outside links are safe');
  const head = document.querySelector('.slim')?.getBoundingClientRect().height;
  if (head && !document.querySelector('.slim form')) ok(head >= 96 && head <= (innerWidth < 600 ? 150 : 121), 'the page header is slim: ' + head);
  /* The first text of each part must start in the first third of its own space. */
  const empty = $$('main > section, main > .in, .column > *, .rail > *').filter(e => e.offsetParent && e.innerText.trim() && !e.matches('.vh')).filter(e => { const box = e.getBoundingClientRect(), w = document.createTreeWalker(e, 4), left = []; while (w.nextNode()) { const p = w.currentNode.parentElement; if (w.currentNode.data.trim() && p.offsetParent && !p.closest('.vh')) { const r = document.createRange(); r.selectNodeContents(w.currentNode); left.push(r.getBoundingClientRect().left); } } return Math.min(...left) > box.left + box.width / 3; });
  ok(!empty.length, 'no part has an empty left third ' + empty.map(e => e.innerText.slice(0, 20)));
  const small = $$('button,select,.btn,summary,.foot a').filter(e => e.offsetParent && e.getBoundingClientRect().height < 44);
  ok(!small.length, 'buttons are at least 44 pixels tall ' + small.map(e => e.id || e.textContent.trim()).slice(0, 3));
  const inner = [...new Set($$('a[href]').map(a => a.getAttribute('href')).filter(h => !/^(https?|tel|#)/.test(h)).map(h => h.split('#')[0]))];
  const bad = []; for (const h of inner) if (!(await fetch(h)).ok) bad.push(h);
  ok(!bad.length, 'links between pages work ' + bad);
  ok($$('.top > *').map(e => e.innerText.trim()).join() === 'Menu,Imminent,Profile', 'header is Menu, Imminent, Profile');
  document.querySelector('#menu-button').click();
  ok(document.querySelector('#menu').open && $$('.menu nav h2').length === 5 && $$('.menu nav a').length === 8, 'the menu opens with five groups');
  document.querySelector('#menu-close').click(); await new Promise(r => setTimeout(r, 60));
  ok(document.activeElement.id === 'menu-button', 'closing the menu goes back to the Menu button');
  return rows;
};

/* The same page in another language: everything translated, nothing broken or too wide. */
const translated = async () => {
  const rows = [], ok = (v, label) => rows.push([!!v, label]), $$ = s => [...document.querySelectorAll(s)], lang = Imminent.lang;
  const see = async () => { $$('details').forEach(d => { d.open = true; }); await new Promise(r => setTimeout(r, 60)); };
  await see();
  ok(document.documentElement.lang === { es: 'es', ko: 'ko', zh: 'zh-Hans' }[lang], 'the page says which language it is in');
  ok($$('h1').length === 1 && !document.querySelector('#lang-note').hidden, 'the page opens, with a note about the translation');
  ok(document.documentElement.scrollWidth <= innerWidth, 'nothing is wider than the screen ' + document.documentElement.scrollWidth);
  ok(!Imminent.missing.size, 'every sentence is translated ' + [...Imminent.missing].slice(0, 4).join(' / '));
  ok(!/undefined|\bnull\b|NaN|\[object|\{\w+\}|\]\(/.test(document.body.innerText), 'no broken words in the text');
  const cut = $$('main *, .top *, .foot *').filter(e => e.offsetParent && !e.matches('.vh, .vh *, svg *, .st-menu *') && (e.getBoundingClientRect().right > innerWidth + 1 || e.getBoundingClientRect().left < -1) && e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && !e.closest('.street, .leaflet-container'));
  ok(!cut.length, 'no text leaves the screen ' + cut.map(e => e.textContent.trim().slice(0, 30)).slice(0, 3));
  const small = $$('button,select,.btn,summary,.foot a').filter(e => e.offsetParent && e.getBoundingClientRect().height < 44);
  ok(!small.length, 'buttons are at least 44 pixels tall ' + small.map(e => e.textContent.trim()).slice(0, 3));
  return rows;
};
const LANGS = ['es', 'ko', 'zh'];

const CHECKS = [
  ...PAGES.map(p => ({ name: p, url: p + '.html', run: everyPage })),
  ...VIEWS.map(([name, page, hash]) => ({ name, url: page + hash, run: everyPage })),
  ...MOVED.map(([old, now, hash]) => ({ name: `old address ${old}`, url: old + '?lang=es', run: `[[location.pathname.endsWith('/${now}') && location.hash === '${hash}' && Imminent.lang === 'es', 'opens the new place and keeps the language: ' + location.href]]` })),
  { name: 'every task opens from its link', url: 'journey.html', run: async () => {
    const rows = [], wait = () => new Promise(r => setTimeout(r, 25));
    let good = 0; for (const t of U.TASKS) { location.hash = 'task-' + t.id; await wait(); const h = document.querySelector('#task-title'); if (h.textContent === t.title && document.activeElement === h && Math.abs(document.querySelector('.slim').getBoundingClientRect().top) < 5) good++; }
    rows.push([good === 27, `27 tasks open at the top (${good})`]);
    const links = U.TASKS.every(t => t.links.length && t.links.every(l => DATA.links[l]) && t.related.every(U.taskById)); rows.push([links, 'every task has real links']);
    location.hash = 'stage-education'; await wait(); rows.push([/school|educat/i.test(document.querySelector('#stage-name').textContent), 'stage links work']);
    location.hash = 'stage-3'; await wait(); rows.push([document.querySelector('#stage-name').textContent === DATA.stages[2].title, 'numbered stage links work']);
    location.hash = 'task-banking'; await wait(); location.hash = 'main'; await wait(); rows.push([document.querySelector('#task-title').textContent === U.taskById('banking').title, '“Skip to content” keeps the same task']);
    if (innerWidth >= 1024) { let seen = 0, all = 0; for (const t of U.TASKS) { location.hash = 'task-' + t.id; await wait(); scrollTo(0, 0); for (let k = 0; k < t.how.length; k++) { all++; if (document.querySelector('#step-next').getBoundingClientRect().bottom <= innerHeight) seen++; document.querySelector('#step-skip').click(); } } rows.push([seen === all, `“I did this” is visible without scrolling on every step (${seen} of ${all})`]); }
    location.hash = 'task-nothing'; await wait(); rows.push([!!document.querySelector('#task-title').textContent, 'a wrong link still shows a task']);
    return rows; } },
  { name: 'doing a task', url: 'journey.html#task-banking', run: async () => {
    const wait = () => new Promise(r => setTimeout(r, 25)), rows = [], q = s => document.querySelector(s), saved = () => JSON.parse(sessionStorage.getItem('imminent-guest')).p, n = U.taskById('banking').how.length;
    q('#step-next').click(); rows.push([saved().journey.banking.status === 'in-progress' && saved().steps.banking[0], 'doing a step saves it and starts the task']);
    for (let i = 1; i < n; i++) q('#step-next').click();
    rows.push([document.activeElement.id === 'finish', 'the keyboard moves to the finish button']);
    q('#finish').click(); rows.push([saved().journey.banking.status === 'completed' && q('#next-task'), 'finishing offers the next task']);
    q('#st-banking').click(); rows.push([!q('#st-banking-menu').hidden, 'the circle opens the status list']);
    q('#st-banking-menu [data-value=skipped]').click(); rows.push([saved().journey.banking.status === 'skipped' && document.activeElement.id === 'st-banking', 'the circle changes the status']);
    const a = q('#notes-banking'); a.value = 'Ask about fees'; a.dispatchEvent(new Event('input', { bubbles: true })); rows.push([saved().journey.banking.notes === 'Ask about fees', 'notes are saved']);
    rows.push([document.querySelectorAll('#keep').length === 1 && !/on this device/i.test(document.body.innerText.replace(/Keep it on this device/, '')), 'the note about saving is there once']);
    rows.push([!q('.street') && !q('#own-new') && /^More in Housing and Daily Life/.test(q('.rail').innerText), 'a task page has no street and no form for own tasks']);
    location.hash = 'personal'; await wait(); rows.push([document.querySelectorAll('.block .floors li').length === 27, 'the overview shows all 27 tasks']);
    q('#own-new').value = '<b>My task</b>'; q('[data-form=own] button').click(); rows.push([saved().customTasks.length === 1 && !q('.own b') && /<b>My task/.test(q('.own').innerText), 'own tasks are added as plain text']);
    rows.push([localStorage.getItem('imminent') === null, 'nothing is kept on the device before the person agrees']);
    q('#keep').click(); rows.push([JSON.parse(localStorage.getItem('imminent')).p.customTasks.length === 1 && !sessionStorage.getItem('imminent-guest'), 'Keep it on this device works']);
    return rows; } },
  { name: 'finishing a task from a stage link', url: 'journey.html#stage-1', run: async () => {
    const q = s => document.querySelector(s), title = q('#task-title').textContent; while (q('#step-next')) q('#step-next').click(); q('#finish').click(); const stays = q('#task-title').textContent === title && document.activeElement.id === 'next-task';
    q('#next-task').click(); await new Promise(r => setTimeout(r, 200)); return [[stays, 'the finished task stays open and offers the next one'], [document.activeElement.id === 'task-title' && q('#task-title').textContent !== title, 'the next task opens and gets the focus']]; } },
  { name: 'status words and Next', url: 'journey.html#task-banking', run: async () => {
    const wait = () => new Promise(r => setTimeout(r, 25)), q = s => document.querySelector(s), side = () => q('.rail').innerText; q('#step-next').click(); const going = /Started/.test(side()) && /Not started/.test(side());
    q('#st-transportation').click(); q('#st-transportation-menu [data-value=completed]').click(); const done = /Done/.test(side()); location.hash = 'task-understand-renting'; await wait();
    return [[going && done, 'the rail says Not started, Started and Done'], [document.querySelectorAll('.rail .is-next').length === 1 && q('.rail .is-next a').textContent.includes('Next') && q('.rail .is-next a').getAttribute('href') === U.taskUrl(U.after(U.taskById('understand-renting'))), 'one task has the Next mark']]; } },
  { name: 'first step in My Journey', url: 'journey.html', run: async () => { const wait = () => new Promise(r => setTimeout(r, 60)), q = s => document.querySelector(s), first = q('.column > section').contains(q('#go-plan')) && q('.column h2').innerText === 'Build your journey first' && q('#street').dataset.at === '0'; q('#go-plan').click(); await wait(); const asks = !!q('#plan-start'); U.S.plan = { arrival: 'new', needs: ['work'], children: 'no', builtAt: '' }; location.hash = 'personal'; await wait(); return [[first && asks, 'without a plan, the questions come first'], [!q('#go-plan') && q('.column h2').innerText === 'Your next step' && q('.step-line').innerText === `${U.nextTask().title} · About ${U.nextTask().time}` && q('#go-next').innerText === 'Start', 'with a plan, the next step comes first'], [q('#street').dataset.at === String(U.nextTask().s + 1) && /Next step: /.test(q('.street-line').innerText), 'the person stands at the next step']]; } },
  { name: 'very long words', url: 'journey.html', run: () => { const q = s => document.querySelector(s); q('#own-new').value = 'x'.repeat(100); q('[data-form=own] button').click(); return [[document.documentElement.scrollWidth <= innerWidth, 'a long word does not make the page wider']]; } },
  { name: 'old progress', url: 'profile.html', local: kept, run: () => {
    const t = document.body.innerText;
    return [[/Hello, Mina/.test(t), 'name'], [U.status({ id: 'banking' }) === 'completed' && U.S.journey.banking.notes === 'Bring ID', 'finished task and notes'], [/Tasks: 1 of 27. English lessons: 1 of 33/.test(t), 'counts'], [/Know your rights guides/.test(t) && /USAHello/.test(t), 'saved links'], [U.S.customTasks.length === 1, 'own task kept, damaged one dropped'], [U.S.plan.needs.join() === 'work', 'plan repaired'], [document.querySelector('#where').value === 'Sacramento County, CA', 'county']]; } },
  { name: 'old progress in My Journey', url: 'journey.html#task-personal-abc', local: kept, run: () => [[document.querySelector('details#task-personal-abc').open, 'link to an own task opens it'], [/Call my cousin/.test(document.body.innerText), 'own task shown'], [/follows/.test(document.querySelector('.order').textContent), 'the plan is still used']] },
  { name: 'broken saved data', url: 'index.html', local: { 'imminent-demo-profile': '1', imminent: '{broken' }, run: () => [[!!document.querySelector('.hero .btn'), 'Home still opens']] },
  { name: 'delete everything', url: 'profile.html', local: kept, run: async () => { window.confirm = () => true; document.querySelector('#forget').click(); await new Promise(r => setTimeout(r, 200)); return [[localStorage.length === 0 && sessionStorage.length === 0, 'nothing is left'], [/0 of 27/.test(document.body.innerText), 'the page shows it']]; } },
  { name: 'profile form', url: 'profile.html', run: () => { const q = s => document.querySelector(s); q('#name').value = 'me@example.com'; q('[data-form=about] .btn').click(); const refused = !!q('.problem') && !U.S.name; q('#name').value = 'Mina'; q('[data-form=about] .btn').click(); return [[refused, 'emails are refused'], [U.S.name === 'Mina', 'a nickname is saved']]; } },
  { name: 'home', url: 'index.html', run: async () => {
    const q = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], rows = [], street = q('.street').getBoundingClientRect();
    await document.fonts.ready; const filled = $$('a, button').filter(e => e.offsetParent && getComputedStyle(e).backgroundColor === 'rgb(24, 87, 164)'); rows.push([filled.length === 1 && filled[0].textContent === 'Build my journey' && filled[0].getAttribute('href') === 'journey.html#plan', 'one filled button: Build my journey ' + filled.map(e => e.textContent)]);
    rows.push([q('#build').getBoundingClientRect().bottom <= innerHeight && (innerWidth < 1000 ? street.top + 80 : street.bottom - 1) <= innerHeight, `the button and the street are in the first screen (${street.top} to ${street.bottom} of ${innerHeight})`]);
    const words = q('.hero').innerText.split(/\s+/).filter(Boolean).length - q('.under-street').innerText.split(/\s+/).length; rows.push([words < 100, 'fewer than 100 words on the first screen: ' + words]);
    q('#to-street').click(); rows.push([document.activeElement.matches('.street'), '“Walk the street” moves the keyboard to the street']);
    rows.push([$$('main h2').map(h => h.innerText.replace(/\s+/g, ' ')).join() === 'Or walk the street,How Imminent works,If you need help right now,Before you pay anyone for immigration help', 'the parts of the page, in order']); rows.push([$$('.foot-groups h2').length === 3 && $$('.foot-legal a').length === 6, 'three labelled columns and one legal row']); return rows; } },
  { name: 'the eight checked tasks', url: 'journey.html', run: async () => {
    const wait = () => new Promise(r => setTimeout(r, 25)), rows = [], eight = U.TASKS.filter(t => t.checked), text = () => document.querySelector('main').innerText, open = async id => { location.hash = 'task-' + id; await wait(); return text(); };
    rows.push([eight.map(t => t.id).sort().join() === 'avoid-scams,discover-support,find-reliable-legal,find-services,school-enrollment,transportation,understand-renting,workplace-expectations' && eight.every(t => t.how.length === 3), 'eight tasks with three steps']);
    for (const t of eight) { const x = await open(t.id); const how = []; while (document.querySelector('#step-next')) { how.push(document.querySelector('.step-now').innerText); document.querySelector('#step-next').click(); } rows.push([x.includes('Last checked December 25, 2026') && !/\]\(|\*\*|undefined/.test(x + how) && how.length === 3 && [...document.querySelectorAll('#resource-finder .links a')].length > 0, 'date, three steps and links: ' + t.title]); }
    const work = await open('workplace-expectations'); rows.push([/\$16\.90/.test(U.taskById('workplace-expectations').how[0]) && /\$17\.40/.test(U.taskById('workplace-expectations').how[0]) && /unlawful/.test(work), 'both minimum wages']);
    const none = await open('find-services'); U.S.place = PLACE.find('Davis'); location.hash = 'task-banking'; await wait(); const yolo = await open('find-services'); U.S.place = PLACE.find('Elk Grove'); location.hash = 'task-banking'; await wait(); const sac = await open('find-services');
    rows.push([!/211 Sacramento/.test(none) && /211 Sacramento/.test(yolo) && !/498-1000/.test(yolo) && /Or call \(916\) 498-1000/.test(sac), 'local 2-1-1 links only for the right counties']); return rows; } },
  ...['index.html', 'journey.html'].map(url => ({ name: `walk the street (${url})`, url, run: async () => {
    const q = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], rows = [], s = () => q('#street'), key = k => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })), at = () => +s().dataset.at, card = () => q('#door-card');
    const names = ['Start here', 'First steps', 'Legal help', 'Housing', 'School', 'Work', 'Community'];
    rows.push([s().getAttribute('role') === 'group' && s().getAttribute('aria-label') === 'Street' && $$('.sidewalk b').map(b => b.textContent).join() === names.join() && $$('[data-door]').every(a => a.matches('a[href]') && a.tabIndex === 0 && a.offsetWidth >= 48), 'a group called Street with seven links']);
    rows.push([q('.walker').getAttribute('aria-hidden') === 'true' && at() === 0 && q('.street-line').innerText === 'Start here to build your journey.', 'on a first visit the person stands at Start here']);
    s().focus(); key('ArrowRight'); rows.push([at() === 1 && q('.street-line').innerText === 'Press Enter to go in: First steps' && q('#street-says').textContent === 'First steps. Find services near you and learn the basics. Press Enter to go in.' && $$('.near').length === 1 && q('.near b').textContent === 'First steps', 'Right walks to the next door and says it']);
    key('d'); key('D'); key('a'); rows.push([at() === 2, 'A and D walk too']); key('Enter'); rows.push([!card().hidden && card().innerText.replace(/\s+/g, ' ').trim() === 'Legal help Find real legal help and avoid scams. Go in Not now' && document.activeElement.id === 'door-in' && document.activeElement.getAttribute('href') === 'journey.html#stage-documents-legal', 'Enter opens the card with two buttons']);
    key('Escape'); rows.push([card().hidden && document.activeElement === s(), 'Escape closes the card']); for (let i = 0; i < 9; i++) key('ArrowRight'); rows.push([at() === 6, 'the street ends at Community']);
    if (innerWidth < 700) { const w = q('.walker').getBoundingClientRect(); rows.push([q('.walkway').scrollWidth > innerWidth && w.left >= 0 && w.right <= innerWidth, 'on a phone the street slides, and the person stays in view']); }
    const door = q('[data-door="3"]'); door.click(); const c = card().getBoundingClientRect(); rows.push([at() === 3 && !card().hidden && c.left >= 0 && c.right <= innerWidth && c.top >= 0 && /Housing/.test(card().innerText), 'a tap on a building walks there and opens its card, inside the screen']); q('#door-out').click(); rows.push([card().hidden && document.activeElement === door, 'Not now goes back to the building']);
    const line = q('.line').getBoundingClientRect(); q('.line').dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: line.left + line.width * .93, clientY: line.top + 5 })); rows.push([at() > 5.5 && card().hidden, 'a tap beside a building only walks']);
    rows.push([getComputedStyle(s()).getPropertyValue('--ms') === '0ms' && !s().matches('.is-walking') && getComputedStyle(q('.walker .body svg')).animationName === 'none', 'with less motion, the person appears at the new place without walking']);
    const list = [...q('#places').querySelectorAll('a')]; q('#places').open = true; rows.push([list.map(a => a.textContent).join() === names.join() && list.every((a, i) => a.getAttribute('href') === $$('[data-door]')[i].getAttribute('href')) && q('#places summary').innerText === 'Skip the walk and see the list of places', 'the list has the same seven places']);
    const plain = new DOMParser().parseFromString(await (await fetch(location.pathname)).text(), 'text/html').querySelector('noscript').innerHTML; rows.push([names.every(n => plain.includes('>' + n + '</a>')), 'without scripts, the same seven places are links']);
    rows.push([document.documentElement.scrollWidth <= innerWidth, 'nothing is wider than the screen']); return rows; } })),
  { name: 'walking takes the right time', url: 'index.html', motion: 'no-preference', run: async () => {
    const q = s => document.querySelector(s), s = q('#street'), ms = () => parseFloat(s.style.getPropertyValue('--ms')), wait = n => new Promise(r => setTimeout(r, n)), key = k => s.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })), still = document.getAnimations().filter(a => s.contains(a.effect.target)).length;
    s.focus(); key('ArrowRight'); const one = ms(), moving = s.matches('.is-walking') && q('.street-line').innerText === ''; await wait(one + 80); const there = !s.matches('.is-walking') && /First steps/.test(q('.street-line').innerText); q('[data-door="6"]').click(); const tap = ms(), early = q('#door-card').hidden; await wait(tap + 80);
    return [[still === 0, 'nothing moves on its own'], [moving && there && one * 6 <= 6000, `the whole street takes ${one * 6 / 1000} seconds with the keys`], [tap <= 1200 && early && !q('#door-card').hidden, `a tap takes ${tap / 1000} seconds, then the card opens`]]; } },
  { name: 'lessons', url: 'language.html', run: async () => {
    const q = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], wait = () => new Promise(r => setTimeout(r, 40)), rows = [], open = async b => { b.click(); await wait(); };
    rows.push([$$('.route .stop').length === 33 && !$$('details .stop').length && $$('.route .stop').every(b => b.offsetParent), 'all 33 lessons are in view on the route, none in a closed part']);
    rows.push([$$('.station .sign > b').map(b => b.textContent).join() === U.LEVELS.join() && $$('.route .is-next').length === 1, 'the route goes from A1 to C2 and has one place to continue']);
    rows.push([$$('.chip').length === 10 && q('.chips').getBoundingClientRect().top < q('.route').getBoundingClientRect().top, 'the topics are above the route']);
    q('#chip-shopping').click(); rows.push([$$('.route .stop').length === 3 && q('#chip-shopping').getAttribute('aria-pressed') === 'true', 'a topic shows only its lessons']); q('#chip-all').click();
    await open(q('#continue')); const l = U.lessonAt(U.S.cx, U.S.lv); rows.push([q('.big p').textContent === l.phrase && document.activeElement.id === 'lesson-title', 'Start opens the lesson']);
    q('#pick-' + (l.answer + 1) % 3).click(); rows.push([/Not quite/.test(q('.answer').textContent), 'a wrong answer can be tried again']);
    q('#pick-' + l.answer).click(); rows.push([/Correct/.test(q('.answer').textContent) && U.lessonsDone() === 1, 'the right answer is saved']);
    const before = q('#lesson-title').textContent; await open(q('#next-lesson')); rows.push([q('#lesson-title').textContent !== before, 'the next lesson opens']);
    let good = 0; const all = Object.values(DATA.lessons).flat(); for (let i = 0; i < 33; i++) { location.hash = ''; await wait(); const name = $$('.route .stop')[i].querySelector('b').textContent; await open($$('.route .stop')[i]); if (q('#lesson-title').textContent === name && all.some(x => x.phrase === q('.big p').textContent)) good++; }
    rows.push([good === 33, `every lesson opens (${good} of 33)`]);
    U.S.lv = 'B1'; location.hash = ''; await wait(); rows.push([/B1/.test(q('.here .sign').textContent), 'the place to continue follows the person’s level']);
    speechSynthesis.getVoices = () => ['One', 'Two with a very long name that would not fit on a small phone screen'].map(name => ({ name, voiceURI: name, lang: 'en-US', localService: true })); location.hash = 'lesson'; await wait(); const s = q('#voice').getBoundingClientRect(); rows.push([s.left >= 0 && s.right <= innerWidth, 'the voice list fits the screen']);
    return rows; } },
  { name: 'recording', url: 'language.html#speak', run: async () => { const q = s => document.querySelector(s), wait = ms => new Promise(r => setTimeout(r, ms)); q('#rec').click(); for (let i = 0; i < 40 && !/Stop/.test(q('#rec').textContent) && !q('.problem'); i++) await wait(100); await wait(300); const on = /Stop/.test(q('#rec').textContent); if (on) { q('#rec').click(); await wait(500); } return [[on ? !!q('#clip') : !!q('.problem'), on ? 'records and plays back' : 'explains why the microphone did not start']]; } },
  { name: 'place box', url: 'journey.html#plan', run: async () => {
    const q = s => document.querySelector(s), wait = ms => new Promise(r => setTimeout(r, ms || 20)), rows = [], box = () => q('#where-live'), names = () => [...document.querySelectorAll('#where-live-list [role=option] span')].map(x => x.textContent), note = () => q('#where-live-note').innerText;
    const type = v => { box().focus(); box().value = v; box().dispatchEvent(new Event('input', { bubbles: true })); }, key = k => box().dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
    q('#plan-start').click(); for (let i = 0; i < 3; i++) q('#plan-skip').click();
    rows.push([box().getAttribute('role') === 'combobox' && box().getAttribute('aria-autocomplete') === 'list' && box().getAttribute('aria-controls') === q('[role=listbox]').id && box().labels[0].innerText === 'City, county or ZIP code', 'the box has the right roles and a real label']);
    type('sac'); rows.push([names().join() === 'Sacramento, CA,Sacramento County, CA,West Sacramento, CA' && box().getAttribute('aria-expanded') === 'true', 'sac: ' + names()]);
    rows.push([q('#where-live-count').textContent === '3 suggestions. Use the up and down arrow keys, then Enter.' && q('#where-live-count').getAttribute('role') === 'status', 'the number of suggestions is announced']);
    rows.push([[...document.querySelectorAll('[role=option] b')].every(x => x.textContent.toLowerCase() === 'sac') && [...document.querySelectorAll('[role=option]')].every(x => x.offsetHeight >= 48 && parseFloat(getComputedStyle(x).fontSize) >= 18), 'typed letters are bold, and rows are at least 48 pixels tall']);
    key('ArrowDown'); const one = q('[aria-selected=true]'); rows.push([one.id === box().getAttribute('aria-activedescendant') && one.innerText.startsWith('Sacramento, CA'), 'Down goes to the first row']);
    key('ArrowUp'); rows.push([q('[aria-selected=true]').innerText.startsWith('West Sacramento'), 'Up goes to the last row']); key('Enter'); rows.push([box().value === 'West Sacramento, CA' && !names().length && !q('#where-live-clear').hidden && PLACE.get('where-live').kind === 'city', 'Enter picks the row']);
    q('#where-live-clear').click(); rows.push([box().value === '' && document.activeElement === box() && !PLACE.get('where-live'), 'Clear place empties the box']);
    type('dav'); key('Escape'); const shut = !names().length && box().value === 'dav'; key('Escape'); rows.push([shut && box().value === '', 'Escape closes the list, then clears the text']);
    type('9'); const few = names().length; type('957'); rows.push([!few && names().length === 5 && names().every(x => /^957\d\d$/.test(x)), '957 lists ZIP codes: ' + names()]);
    type('95758'); key('Escape'); key('Enter'); rows.push([PLACE.get('where-live')?.name === '95758' && q('[data-form=plan]'), 'Enter on a complete ZIP code picks it, also when the list is closed']);
    type('ÉLK-gr'); rows.push([names().join() === 'Elk Grove, CA', 'accents, capitals and punctuation don’t matter']); type('yolo county, ca'); rows.push([names()[0] === 'Yolo County, CA', 'a county with its state']);
    type('zzz'); rows.push([/No match for “zzz”. Check the spelling, or try a ZIP code./.test(note()) && !q('.problem'), 'no match: a message, and no red while typing']);
    type('90210'); rows.push([/We don’t have ZIP code 90210 yet/.test(note()) && q('#where-live-note a[href="https://www.findhelp.org"]'), 'a ZIP code outside the area']);
    type('dav'); box().blur(); await wait(60); rows.push([q('.problem')?.innerText === 'Choose a place from the list, or skip this question.', 'leaving with text but no choice explains what to do']);
    q('.asked .btn').click(); rows.push([/Question 4/.test(q('#where').innerText), 'Next waits for a choice']); q('[data-place-outside]').click(); rows.push([/Imminent covers Sacramento/.test(note()) && box().value === '', '“I don’t live in this area” says where to look']); q('.asked .btn').click(); rows.push([/Question 5/.test(q('#where').innerText), 'and the person can go on']);
    const max = innerWidth > 860 ? 8 : 5; q('[data-do=plan-back]').click(); type('m'); const l = q('[role=listbox]'); rows.push([names().length <= 8 && l.clientHeight <= max * 60, 'the list is not too tall: ' + l.clientHeight]); rows.push([document.documentElement.scrollWidth <= innerWidth, 'the list fits the screen']);
    return rows; } },
  { name: 'build your journey', url: 'journey.html#plan', run: async () => {
    const q = s => document.querySelector(s), next = () => q('.asked .btn').click(), rows = [], seen = [], saved = () => (sessionStorage.getItem('imminent-guest') || '') + (localStorage.getItem('imminent') || '');
    rows.push([q('h1').innerText === 'Build your journey' && /Five short questions/.test(q('.asked').innerText) && /911/.test(q('.asked').innerText), 'the start card']); q('#plan-start').click();
    const screen = title => { seen.push(document.querySelector('main').innerText); rows.push([q('#question').textContent === title && document.querySelectorAll('.bar i').length === 5 && /Question \d of 5/.test(q('#where').textContent) && document.activeElement.id === 'where', 'one question: ' + title]); if (innerWidth >= 1024) rows.push([q('.asked .btn').getBoundingClientRect().bottom <= innerHeight, 'the button is visible without scrolling']); };
    screen('When did you arrive in the United States?'); q('#arrival-new').click(); next(); screen('What do you need help with first?');
    rows.push([[...document.querySelectorAll('.pick')].map(x => x.innerText.trim()).join() === 'A place to live,Immigration or legal help,Finding a job,School for my children,Learning English,Banking and money,Getting around,Health care,Meeting people', 'nine needs in order']);
    ['health', 'work', 'housing'].forEach(n => q('#needs-' + n).click()); rows.push([q('#needs-legal').disabled && /Uncheck one to choose another/.test(q('.asked').innerText), 'three needs at most, with a message']); next();
    screen('How would you describe your English?'); rows.push([document.querySelectorAll('.pick').length === 5, 'five choices for English']); q('#lv-A2').click(); next(); screen('Where do you live?');
    const box = q('#where-live'); box.focus(); box.value = 'Sacramento'; box.dispatchEvent(new Event('input', { bubbles: true })); q('[role=option]').click(); next(); screen('Is anything urgent today?');
    q('#urgent-food').click(); q('#urgent-none').click(); rows.push([!q('#urgent-food').checked && q('#urgent-none').checked, '“None of these” clears the others']); q('#urgent-safety').click(); q('#urgent-food').click(); rows.push([!q('#urgent-none').checked && q('.asked .btn').textContent === 'Show my plan', 'the last button is Show my plan']); next();
    rows.push([!seen.some(x => /\b[ABC][12]\b/.test(x)), 'no level code is visible in the questions']);
    const order = U.order().map(r => r.task.id); rows.push([order.slice(0, 5).join() === 'understand-area,find-services,discover-support,employment-resources,prepare-resume' && order.at(-1) === 'school-enrollment', 'the order follows the answers: ' + order.slice(0, 6)]);
    const steps = () => [...document.querySelectorAll('#plan-steps li')], t = steps().map(x => x.innerText.replace(/\s+/g, ' '));
    rows.push([q('h1').innerText === 'Your first 6 steps' && steps().length === 6 && /You arrived recently, so this comes first. · About/.test(t[0]) && /You chose “Health care”. · About/.test(t[2]) && /You chose “Finding a job”/.test(t[3]), 'six steps, each with one reason and a time']);
    rows.push([/Showing places near Sacramento\./.test(q('main').innerText) && U.S.place.kind === 'city' && Object.keys(U.S.place).join() === 'kind,name,lat,lon', 'the place is saved and shown']);
    rows.push([/\(916\) 498-1000/.test(q('#today').innerText) && /\(916\) 920-2952/.test(q('#today').innerText) && !/health centers/.test(q('#today').innerText), 'Help for today shows only what was chosen']);
    q('#keep').click(); rows.push([!/urgent|safety|"food/i.test(saved()) && !!localStorage.getItem('imminent') && q('#today'), 'urgent answers are not saved, also after “Keep it on this device”']);
    q('#plan-steps .st-button').click(); q('#plan-steps [data-value=completed]').click(); rows.push([steps().length === 6 && !/Understand your local area/.test(steps()[0].innerText), 'a finished step is replaced by the next one']);
    q('#all-steps').open = true; rows.push([steps().length + document.querySelectorAll('#all-steps .plan li').length === 27, 'all 27 steps']);
    q('#plan-edit').click(); rows.push([/Question 1/.test(q('#where').innerText) && q('#arrival-new').checked, 'Change my answers starts with the old answers']); for (let i = 0; i < 3; i++) next(); rows.push([q('#where-live').value === 'Sacramento, CA', 'the place is still there']); q('#plan-skip').click(); rows.push([q('#urgent-food') && !document.querySelector('.pick input:checked'), 'urgent answers start empty']);
    return rows; } },
  { name: 'a plan with no answers, and older plans', url: 'journey.html#plan', run: async () => {
    const q = s => document.querySelector(s), rows = [], reasons = () => U.order().map(r => r.reason), at = id => U.order().findIndex(r => r.task.id === id); q('#plan-start').click(); for (let i = 0; i < 5; i++) q('#plan-skip').click();
    rows.push([q('h1').innerText === 'Your first 6 steps' && U.order().every((r, i) => r.task === U.TASKS[i]) && reasons()[0] === 'A good place to start.' && reasons()[4] === 'Helps you stay safe.' && !q('#today') && !/Showing places/.test(q('main').innerText), 'every question skipped: the usual order and reasons']);
    U.S.plan = { arrival: 'year', needs: ['school'], children: 'no', builtAt: '' }; rows.push([U.order()[0].task.id === 'school-enrollment' && reasons()[0] === 'You chose “School for my children”.' && U.order().slice(-4).every(r => r.task.s === 0 && r.reason === 'You may have done this already.'), 'more than a year: Getting Started moves down; an old answer about children is ignored']);
    U.S.plan = { arrival: 'new', needs: ['health', 'english'], builtAt: '' }; U.S.lv = 'A1'; U.S.done.level = true; const one = U.order(); rows.push([one.every(r => typeof r.reason === 'string' && r.reason) && one[1].reason === 'You arrived recently, so this comes first.' && one.find(r => r.task.id === 'english-learning').reason === 'You chose “Learning English”.' && at('education-options') < 26, 'each step has the reason of its strongest rule']);
    return rows; } },
  { name: 'help for today outside Sacramento County', url: 'journey.html#plan', run: async () => {
    const q = s => document.querySelector(s), go = name => { q('#plan-start') ? q('#plan-start').click() : q('#plan-edit').click(); for (let i = 0; i < 3; i++) q('#plan-skip').click(); const b = q('#where-live'); b.focus(); b.value = name; b.dispatchEvent(new Event('input', { bubbles: true })); q('[role=option]').click(); q('.asked .btn').click(); ['food', 'doctor', 'safety'].forEach(k => q('#urgent-' + k).click()); q('.asked .btn').click(); return q('#today').innerText; };
    const davis = go('Davis'), placerville = go('Placerville'); return [[/2-1-1/.test(davis) && !/916/.test(davis) && /health center near you/.test(davis), 'Davis: no Sacramento County numbers'], [/only during disasters/.test(placerville) && /Findhelp/.test(placerville) && !/916/.test(placerville), 'El Dorado County: Findhelp, because 2-1-1 works there only during disasters']]; } },
  { name: 'communities', url: 'communities.html', run: async () => {
    const q = s => document.querySelector(s), first = () => q('.groups h3').innerText, near = v => { q('#near').focus(); q('#near').value = v; q('#near').dispatchEvent(new Event('input', { bubbles: true })); }, rows = [];
    rows.push([DATA.groups.every(g => g.site.startsWith('https://') && g.source.startsWith('https://') && g.checked), 'every group has a website, a source and a date']);
rows.push([q('h1').innerText === 'Find groups near you' && q('label[for=near]').innerText === 'City, county or ZIP code', 'heading and label']);
    near('dav'); const o = q('[role=option]').getBoundingClientRect(); rows.push([document.elementFromPoint(o.left + 20, o.top + 20)?.closest('[role=option]'), 'the list of places is not cut off or covered']); q('[role=option]').click(); rows.push([/Showing groups closest to Davis\./.test(q('.near-status').innerText) && /\d miles away/.test(q('.groups').innerText) && document.activeElement.id === 'near', 'choosing Davis shows the closest first: ' + first()]);
    near('95678'); q('#near').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); rows.push([/closest to 95678/.test(q('.near-status').innerText) && U.S.place.kind === 'zip', 'ZIP codes work: ' + first()]);
    near('South Lake'); q('[role=option]').click(); rows.push([/No groups listed near South Lake Tahoe yet. Call 2-1-1 or search Findhelp/.test(q('.near-status').innerText), 'far away: 2-1-1 and Findhelp']);
    near('Chicago'); q('.near-form .btn').click(); rows.push([/Choose a place from the list/.test(q('#near-note').innerText), 'a place we don’t know is explained']); rows.push([/Call before you go. Times can change./.test(q('#list-part').innerText), 'the line under the list']);
    near('dav'); q('[role=option]').click(); q('#near-clear').click(); rows.push([!q('.near-status').innerText && !/miles away/.test(q('.groups').innerText), 'clearing the place clears the distances']); for (const k in DATA.meet) { q('#chip-' + k).click(); const got = [...document.querySelectorAll('.groups li')].map(x => x.id.slice(6)).sort().join(); rows.push([got === [...DATA.meet[k].ids].sort().join() && q('#chip-' + k).getAttribute('aria-pressed') === 'true', 'quick filter: ' + DATA.meet[k].name]); }
    q('#chip-all').click(); q('#all').click(); rows.push([document.querySelectorAll('.calendar a').length === DATA.groups.filter(g => g.events).length, 'every group with a calendar has a Calendar link']);
    rows.push([!!q('.rail #say') && q('.slim #near') && q('.slim #kind'), 'the filters are in the header, and “Your first message” has Listen']);
    q('#kind').value = 'legal'; q('#kind').dispatchEvent(new Event('change', { bubbles: true })); q('#all')?.click(); const n = DATA.groups.filter(g => g.kinds.includes('legal')); rows.push([document.querySelectorAll('.groups li').length === n.length, 'legal help list']);
    rows.push([!performance.getEntriesByType('resource').some(e => /openstreetmap|leaflet/.test(e.name)), 'no map files before asking']);
    q('#view-map').click(); rows.push([!q('.groups').offsetParent && q('#map-open').offsetParent && /OpenStreetMap/.test(q('#map-part').innerText) && !performance.getEntriesByType('resource').some(e => /leaflet/.test(e.name)), 'the Map button shows the note first, and no map yet']);
    q('#map-open').click(); await new Promise(r => setTimeout(r, 1200)); const spots = new Set(n.filter(g => g.at).map(g => g.at.join())).size; rows.push([document.querySelectorAll('.pin').length === spots, 'the map has the same groups as the list']);
    q('#kind').value = 'faith'; q('#kind').dispatchEvent(new Event('change', { bubbles: true })); await new Promise(r => setTimeout(r, 300)); rows.push([document.querySelectorAll('.pin').length === new Set(DATA.groups.filter(g => g.kinds.includes('faith') && g.at).map(g => g.at.join())).size, 'the map follows the filter']); q('#view-list').click(); q('#view-map').click(); rows.push([!!q('#map .pin') && q('#map').offsetHeight > 200, 'the map is still there after List and Map']);
    return rows; } },
  { name: 'old forum posts', url: 'profile.html', run: async () => {
    const db = await new Promise(ok => { const r = indexedDB.open('imminent-community', 1); r.onupgradeneeded = () => r.result.createObjectStore('posts', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); }); await new Promise(ok => { const tx = db.transaction('posts', 'readwrite'); tx.objectStore('posts').put({ id: 'p1', h: 'Hello', b: 'My old post' }); tx.oncomplete = ok; }); db.close();
    const f = document.createElement('iframe'); f.src = 'profile.html?again'; document.body.append(f); await new Promise(r => setTimeout(r, 1200)); const d = f.contentDocument, shown = /Your old posts/.test(d.body.textContent) && /My old post/.test(d.body.textContent); f.contentWindow.confirm = () => true; d.querySelector('[data-do=old-delete]')?.click(); await new Promise(r => setTimeout(r, 400));
    return [[shown, 'old posts can still be read'], [!/My old post/.test(d.body.textContent), 'and deleted']]; } },
  { name: 'search', url: 'search.html', run: async () => {
    const rows = [], ask = async w => { location.hash = encodeURIComponent(w); await new Promise(r => setTimeout(r, 60)); return document.querySelector('main').innerText; };
    for (const [w, want] of [['lawyer', /legal help/i], ['rent', /renting a home/], ['bus', /Get around Sacramento/], ['lawer', /legal help/i], ['transportaton', /Get around Sacramento/], ['doctor', /health/i], ['english class', /English/], ['notario', /scams/i], ['library', /Library/], ['spanish', /Latino/]]) rows.push([want.test(await ask(w)), `“${w}” finds something useful`]);
    rows.push([/Nothing found/.test(await ask('zzzzqq')), 'an empty result offers another way']); rows.push([/<img/.test(await ask('<img src=x onerror=alert(1)>')) && !document.querySelector('main img'), 'typed code stays text']); return rows; } },
  ...['immigration', 'ice'].map(p => ({ name: `warning first (${p})`, url: p + '.html', run: () => {
    const $$ = s => [...document.querySelectorAll(s)], text = document.querySelector('main').innerText, saves = $$('.can-save li').map(li => li.querySelector('.save')); saves[0].click();
    return [[document.querySelector('.column').firstElementChild.matches('.callout') && $$('.callout').length === 1, '“Before you pay anyone” comes first, once'], [text.split('not legal advice').length === 2, 'the disclaimer is shown once'], [saves.every(Boolean) && Object.values(U.S.saved).filter(Boolean).length === 1 && /Saved/.test($$('.save')[0].innerText), 'every link has a Save button that works']]; } })),
  { name: 'legal pages', url: 'immigration.html', run: async () => {
    const names = ['about', 'privacy', 'terms', 'disclaimer', 'accessibility', 'credits'], foot = [...document.querySelectorAll('.foot a')].map(a => a.getAttribute('href')), short = () => /not legal advice/.test(document.querySelector('main').innerText), see = async u => { const f = document.createElement('iframe'); f.src = u; document.body.append(f); await new Promise(r => setTimeout(r, 900)); return /not legal advice/.test(f.contentDocument.querySelector('main').innerText); };
    const [ice, task, com] = await Promise.all(['ice.html', 'journey.html#task-find-legal-help', 'communities.html#legal'].map(see));
    return [[names.every(n => foot.includes(n + '.html')), 'all six are in the footer'], [short() && ice && task && com, 'every immigration page has the short disclaimer']]; } },
  { name: 'languages', url: 'index.html', run: async () => {
    const f = document.createElement('iframe'), wait = ms => new Promise(r => setTimeout(r, ms)), q = s => f.contentDocument.querySelector(s); f.src = 'index.html?frame'; document.body.append(f); await wait(700);
    q('#lang-ko').click(); await wait(900); const rows = [[q('#menu-button').innerText.trim() === '메뉴' && /[가-힣]/.test(q('.menu').textContent) && !q('#lang-note').hidden && localStorage.getItem('imminent-lang') === 'ko', 'the whole page changes to Korean']];
    q('#lang-note button').click(); await wait(900); rows.push([q('#menu-button').innerText.trim() === 'Menu' && q('#lang-note').hidden, 'and back to English']); return rows; } },
  { name: 'first visit in another language', url: 'index.html', run: async () => {
    const f = document.createElement('iframe'), wait = ms => new Promise(r => setTimeout(r, ms)); document.body.append(f); await wait(50);
    const html = (await (await fetch('index.html')).text()).replace('<head>', `<head><base href="${location.href}"><script>Object.defineProperty(navigator, 'languages', { value: ['fr-FR', 'es-MX', 'en-US'] })<\/script>`);
    f.contentDocument.open(); f.contentDocument.write(html); f.contentDocument.close(); await wait(900);
    const b = f.contentDocument.querySelector('#lang-note button'); return [[document.querySelector('#lang-note').hidden, 'English browsers see no offer'], [b && b.textContent === 'Leer en español' && b.lang === 'es', 'a Spanish browser gets a link to Spanish']]; } },
  ...LANGS.flatMap(l => PAGES.map(p => ({ name: `${p} (${l})`, url: `${p}.html?lang=${l}`, run: translated }))),
  ...LANGS.map(l => ({ name: `first screen of Home (${l})`, url: `index.html?lang=${l}`, run: async () => { await document.fonts.ready; const low = document.querySelector('#build').getBoundingClientRect().bottom; return [[low <= innerHeight, `the button is in the first screen (${low} of ${innerHeight})`]]; } })),
  ...LANGS.flatMap(l => VIEWS.map(([name, page, hash]) => ({ name: `${name} (${l})`, url: `${page}?lang=${l}${hash}`, run: translated }))),
  ...LANGS.map(l => ({ name: `every task and lesson (${l})`, url: `journey.html?lang=${l}`, run: async () => {
    const wide = []; for (const x of U.TASKS) { location.hash = 'task-' + x.id; await new Promise(r => setTimeout(r, 25)); document.querySelectorAll('details').forEach(d => { d.open = true; }); if (document.documentElement.scrollWidth > innerWidth) wide.push(x.id); }
    return [[!wide.length, 'no task is wider than the screen ' + wide], [!Imminent.missing.size, 'every sentence is translated ' + [...Imminent.missing].slice(0, 4).join(' / ')]]; } })),
  ...LANGS.map(l => ({ name: `search (${l})`, url: `search.html?lang=${l}`, run: async () => {
    const rows = [], WORDS = { es: [['abogado', 'find-legal-help'], ['renta', 'understand-renting'], ['autobús', 'transportation'], ['escuela', 'school-enrollment'], ['trabajo', 'job']], ko: [['변호사', 'find-legal-help'], ['월세', 'understand-renting'], ['버스', 'transportation'], ['학교', 'school-enrollment'], ['영어 수업', 'english']], zh: [['律师', 'find-legal-help'], ['房租', 'understand-renting'], ['公交', 'transportation'], ['学校', 'school-enrollment'], ['找律师', 'find-legal-help']] };
    for (const [w, want] of WORDS[Imminent.lang]) { location.hash = encodeURIComponent(w); await new Promise(r => setTimeout(r, 60)); const got = [...document.querySelectorAll('main .links a')].map(a => a.getAttribute('href')).join(' '); rows.push([got.includes(want), `“${w}” finds ${want}: ${got.slice(0, 160)}`]); }
    return rows; } }))
];
module.exports = { PAGES, CHECKS };
