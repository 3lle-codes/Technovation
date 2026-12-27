/* Parts every page shares: saved progress, the header, the menu, the footer and small building blocks.
   Each page has its own file in js/pages/, which calls U.start(). */
Imminent.run(() => {
'use strict';
const page = document.body.dataset.page, t = Imminent.t, rich = Imminent.rich, mark = Imminent.mark;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const URLS = { home: 'index.html', journey: 'journey.html', timeline: 'ask.html', lang: 'language.html', pron: 'language.html#speak', com: 'find-help.html', acc: 'profile.html', search: 'search.html', privacy: 'privacy.html', terms: 'terms.html', disclaimer: 'disclaimer.html', accessibility: 'accessibility.html', about: 'about.html', credits: 'credits.html', lines: 'find-help.html#lines',
  ask: 'ask.html', plan: 'plan.html', all: 'journey.html', town: 'town.html', book: 'book.html', mission: 'mission.html', learn: 'language.html', find: 'find-help.html', rights: 'rights.html', settings: 'settings.html' };
/* Text size. It is remembered on this device, like the language, and set here before anything is drawn, so the text never jumps. */
const TEXT = 'imminent-text', SIZES = ['normal', 'large', 'largest'];
const textSize = next => {
  const root = document.documentElement;
  if (next) { try { if (next === 'normal') localStorage.removeItem(TEXT); else localStorage.setItem(TEXT, next); } catch { /* storage is blocked: the size stays for this page */ } }
  let size = next; if (!size) { try { size = localStorage.getItem(TEXT); } catch { /* the normal size */ } }
  if (SIZES.includes(size) && size !== 'normal') root.dataset.text = size; else delete root.dataset.text;
};
textSize();
/* List view: the town as a plain list. A choice about this device, like the text size. */
const LIST = 'imminent-list';
let asList = false; try { asList = localStorage.getItem(LIST) === '1'; } catch { /* the town */ }
const listView = next => {
  if (next === undefined) return asList;
  asList = !!next; try { if (asList) localStorage.setItem(LIST, '1'); else localStorage.removeItem(LIST); } catch { /* storage is blocked: the choice stays for this page */ }
  return asList;
};
/* The part of the address after #. A broken one, such as #%, counts as empty. */
const hash = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ''; } };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Saved progress ----------
   Two places, both inside this browser only:
   - sessionStorage: used at first. It is cleared when the tab closes.
   - localStorage: used after the person presses "Keep my progress on this device".
   The names and the format are the same as in earlier versions, so old progress still loads. */
const KEPT = 'imminent-demo-profile', KEPT_DATA = 'imminent', TAB_DATA = 'imminent-guest', LANG = 'imminent-lang';
const LEVELS = DATA.levels, TOPICS = Object.keys(DATA.lessons);
const STATUS = { 'not-started': t('Not started'), 'in-progress': t('Started'), completed: t('Done'), skipped: t('Skipped') };
const blank = () => ({ name: '', pref: 'English', lang: 'en', goal: 'settle', lv: 'A1', cx: TOPICS[0], county: '', voice: '', done: {}, ld: {}, saved: {}, steps: {}, journey: {}, customTasks: [], plan: null, place: null });
/* Old or damaged data must never break a page, so keep only what has the right shape. */
const clean = raw => {
  const p = raw?.p, out = {};
  if (!p || typeof p !== 'object') return out;
  const isObj = v => v && typeof v === 'object' && !Array.isArray(v), text = (v, max) => typeof v === 'string' ? v.slice(0, max) : '';
  for (const k of ['name', 'pref', 'lang', 'goal', 'lv', 'county', 'voice', 'cx']) if (typeof p[k] === 'string') out[k] = p[k].slice(0, 80);
  if (!LEVELS.includes(out.lv)) delete out.lv;
  if (!TOPICS.includes(out.cx)) delete out.cx;
  if (!DATA.words[out.lang]) delete out.lang;
  for (const k of ['done', 'ld', 'saved']) if (isObj(p[k])) out[k] = p[k];
  if (isObj(p.steps)) { out.steps = {}; for (const [id, v] of Object.entries(p.steps)) if (Array.isArray(v)) out.steps[id] = v.map(Boolean); }
  if (isObj(p.journey)) {
    out.journey = {};
    for (const [id, v] of Object.entries(p.journey)) if (isObj(v)) out.journey[id] = { status: STATUS[v.status] ? v.status : 'not-started', notes: text(v.notes, 2000), date: text(v.date, 20), ...(v.completedAt ? { completedAt: text(v.completedAt, 40) } : {}) };
  }
  if (Array.isArray(p.customTasks)) out.customTasks = p.customTasks.filter(t => isObj(t) && typeof t.id === 'string' && t.id.startsWith('personal-') && text(t.title, 100).trim()).map(t => ({ id: t.id, title: t.title.slice(0, 100), what: text(t.what, 240), custom: true }));
  if (isObj(p.plan)) out.plan = p.plan;
  if (isObj(p.place) && ['city', 'county', 'zip'].includes(p.place.kind) && text(p.place.name, 60) && Number.isFinite(p.place.lat) && Number.isFinite(p.place.lon)) out.place = { kind: p.place.kind, name: p.place.name.slice(0, 60), lat: p.place.lat, lon: p.place.lon };
  return out;
};
const S = blank();
let kept = false, trouble = '', blocked = false;
try {
  kept = localStorage.getItem(KEPT) !== null;
  Object.assign(S, clean(JSON.parse((kept ? localStorage.getItem(KEPT_DATA) : sessionStorage.getItem(TAB_DATA)) || '{}')));
  } catch (err) { blocked = !(err instanceof SyntaxError); trouble = t('This browser is blocking saved progress. You can still use every page.'); }
S.lang = Imminent.lang;
const save = () => {
  const data = JSON.stringify({ v: 1, p: S });
  try {
    if (kept) { localStorage.setItem(KEPT, '1'); localStorage.setItem(KEPT_DATA, data); sessionStorage.removeItem(TAB_DATA); } else sessionStorage.setItem(TAB_DATA, data);
    trouble = '';
  } catch { trouble = t('Your last change could not be saved in this browser. It will be lost when you leave this page.'); }
  document.getElementById('trouble').textContent = trouble;
};
const tell = name => window.dispatchEvent(new CustomEvent('imminent:' + name));
const keep = () => { kept = true; save(); tell('kept'); };
const forget = async () => {
  try {
    [KEPT, KEPT_DATA, 'immily', LANG, TEXT, LIST, 'imminent.mission', 'imminent.town'].forEach(k => localStorage.removeItem(k));
    [TAB_DATA, 'imminent-profile', 'imminent.mission', 'imminent.town'].forEach(k => sessionStorage.removeItem(k));
    indexedDB.deleteDatabase('imminent-community');
  } catch { /* nothing was saved */ }
  kept = false; asList = false; Object.assign(S, blank()); textSize(); tell('forgot');
  await noOffline();
};
/* The offline copy (sw.js). It holds only the files of the site, never what a person typed. It starts when there is a plan or kept progress to open later. */
const WORKER = navigator.serviceWorker && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname)) ? navigator.serviceWorker : null;
const offline = () => { if (WORKER && (kept || window.ANSWERS?.done())) WORKER.register('sw.js').catch(() => { /* the site works without it */ }); };
const noOffline = async () => {
  if (!WORKER) return;
  try {
    const site = await WORKER.getRegistration(), busy = site?.installing;
    if (busy) await new Promise(ok => { busy.addEventListener('statechange', ok, { once: true }); setTimeout(ok, 3000); });
    await site?.unregister();
    for (const name of await caches.keys()) if (name.startsWith('imminent-')) await caches.delete(name);
  } catch { /* there was no copy */ }
};
if (document.readyState === 'complete') setTimeout(offline); else addEventListener('load', () => setTimeout(offline));
window.addEventListener('imminent:kept', offline);
/* Looks for things people should not type here: A-numbers, Social Security numbers, emails, phone numbers. */
const PRIVATE = /\b[aA][-\s]?\d{8,9}\b|\b\d{3}-\d{2}-\d{4}\b|[\w.+-]+@[\w-]+\.\w+|\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b|passport|alien registration|receipt number|case number/i;

/* ---------- Text in the chosen language ----------
   Phrases to say in English, names of groups and web addresses stay as they are. x.en keeps the English for search. */
const local = (x, fields) => { x.en = { ...x }; for (const f of fields) if (x[f]) x[f] = Array.isArray(x[f]) ? x[f].map(y => t(y)) : t(x[f]); return x; };
if (S.lang !== 'en') {
  [...Object.values(DATA.links), ...DATA.help].forEach(l => local(l, ['name', 'kind', 'detail', 'text']));
  DATA.groups.forEach(g => local(g, ['about']));
  for (const k in DATA.kinds) DATA.kinds[k] = t(DATA.kinds[k]);
  for (const k in DATA.meet) DATA.meet[k].name = t(DATA.meet[k].name);
  DATA.stages.forEach(s => { s.title = t(s.title); s.short = t(s.short); s.tasks.forEach(x => { local(x, ['title', 'time', 'what', 'why', 'how', 'needs']); if (x.know) x.know = x.know.map(k => k.map(y => t(y))); if (x.hard) { local(x.hard, ['title', 'text']); x.hard.words = x.hard.words.map(([a, b]) => [a, t(b)]); } }); });
  Object.values(DATA.lessons).flat().forEach(l => local(l, ['title', 'question', 'because', 'tip']));
}
const vocabulary = l => l.words.split(' · ').map(x => x.split(': ')).map(([a, b]) => [a, t(b)]);

/* ---------- Tasks ---------- */
const TASKS = DATA.stages.flatMap((stage, s) => stage.tasks.map(task => ({ ...task, stage, s })));
const taskById = id => TASKS.find(t => t.id === id);
const status = t => S.journey[t.id]?.status || 'not-started';
const finished = t => ['completed', 'skipped'].includes(status(t));
/* A finished task is a stamp. There is no second list of stamps: this is the only place that knows. */
const setStatus = (id, value) => {
  const isNew = value === 'completed' && S.journey[id]?.status !== 'completed';
  S.journey[id] = { notes: '', date: '', ...S.journey[id], status: value };
  if (isNew) S.journey[id].completedAt = new Date().toISOString();
  if (isNew && taskById(id)) window.dispatchEvent(new CustomEvent('imminent:stamp', { detail: { id } }));
};
const count = list => list.filter(t => status(t) === 'completed').length;
const stageTasks = s => TASKS.filter(t => t.s === s);

/* Build your journey. It only changes the order of the tasks and says why. */
const ARRIVAL = { new: t('Less than 3 months ago'), settling: t('Between 3 and 12 months ago'), year: t('More than a year ago') };
const NEEDS = {
  housing: { label: t('A place to live'), tasks: ['find-housing-help', 'understand-renting', 'utilities-services'] },
  legal: { label: t('Immigration or legal help'), tasks: ['find-reliable-legal', 'avoid-scams', 'find-legal-help', 'understand-documents'] },
  work: { label: t('Finding a job'), tasks: ['employment-resources', 'prepare-resume', 'job-applications', 'interview-preparation', 'workplace-expectations'] },
  school: { label: t('School for my children'), tasks: ['school-enrollment'] },
  english: { label: t('Learning English'), tasks: ['english-learning', 'community-education'] },
  money: { label: t('Banking and money'), tasks: ['banking'] },
  transport: { label: t('Getting around'), tasks: ['transportation'] },
  health: { label: t('Health care'), tasks: ['find-services', 'discover-support'] },
  people: { label: t('Meeting people'), tasks: ['same-language-community', 'cultural-communities', 'community-organizations', 'local-events', 'participate'] }
};
/* What a step says when no answer moved it: one sentence for each stage. */
const USUAL = [t('A good place to start.'), t('Helps you stay safe.'), t('Helps with everyday life.'), t('Helps you learn.'), t('Helps you find work.'), t('Helps you meet people.')];
/* Every question can be skipped, so a plan can have no answers. An older plan can also have an answer about children: we ignore it. */
const cleanPlan = raw => raw && typeof raw === 'object' ? {
  arrival: Object.hasOwn(ARRIVAL, raw.arrival) ? raw.arrival : '',
  needs: Array.isArray(raw.needs) ? [...new Set(raw.needs.filter(n => typeof n === 'string' && Object.hasOwn(NEEDS, n)))].slice(0, 3) : [],
  builtAt: typeof raw.builtAt === 'string' ? raw.builtAt.slice(0, 40) : ''
} : null;
S.plan = cleanPlan(S.plan);
/* Lower tier = earlier. Only the strongest rule that moved a step gives its reason, so each step has one reason. */
const order = () => {
  /* After Imi's questions, the new planner decides. Before them, an older plan still works. */
  if (window.PLANNER && window.ANSWERS?.done()) return PLANNER.rows();
  const plan = S.plan, rows = TASKS.map((task, i) => ({ task, tier: 10, score: i, reason: USUAL[task.s], group: '' }));
  if (!plan) return rows;
  const row = Object.fromEntries(rows.map(r => [r.task.id, r]));
  const move = (id, tier, score, reason, group = '') => { const r = row[id]; if (r.tier === 10 || tier < r.tier) Object.assign(r, { tier, score, reason, group }); };
  if (plan.arrival === 'new') ['understand-area', 'find-services'].forEach((id, k) => move(id, 0, k, t('You arrived recently, so this comes first.')));
  plan.needs.forEach((n, rank) => NEEDS[n].tasks.forEach((id, k) => move(id, 1 + rank, k, t('You chose “{need}”.', { need: NEEDS[n].label }))));
  if (S.done.level && ['A1', 'A2'].includes(S.lv)) move('english-learning', 4, 0, t('You said your English is just starting.'));
  if (plan.arrival === 'year') stageTasks(0).forEach(({ id }, k) => move(id, 20, k, t('You may have done this already.'), 'done'));
  if ((plan.arrival || plan.needs.length) && !plan.needs.includes('school')) move('school-enrollment', 30, 0, t('Only if you have children at home.'));
  return rows.sort((a, b) => a.tier - b.tier || a.score - b.score);
};
const nextTask = () => order().map(r => r.task).find(t => !finished(t));
const after = t => { const list = order().map(r => r.task), i = list.indexOf(t); return [...list.slice(i + 1), ...list.slice(0, i)].find(x => !finished(x)); };
const taskUrl = t => QUESTS.url(t.id);

/* ---------- Lessons ---------- */
const lessonAt = (topic, level) => { const l = DATA.lessons[topic], i = LEVELS.indexOf(level); return l[l.length === 6 ? i : i >> 1]; };
const lessonKey = (topic, level) => topic + (DATA.lessons[topic].length === 6 ? level : LEVELS[(LEVELS.indexOf(level) >> 1) * 2]);
const lessonTotal = Object.values(DATA.lessons).reduce((n, l) => n + l.length, 0);
const lessonsDone = () => Object.values(S.ld).filter(Boolean).length;
/* Voices stored on the device come first. Other voices send the phrase to the company that makes them. */
const voices = () => { const all = window.speechSynthesis ? speechSynthesis.getVoices().filter(v => /^en[-_]US$/i.test(v.lang)) : [], own = all.filter(v => v.localService); return own.length ? own : all; };
const voice = () => { const list = voices(); return list.find(v => v.voiceURI === S.voice) || list.find(v => v.default) || list[0]; };
/* lang: for words that are translated. English to practise is always American English. */
const say = (text, slow, lang = 'en-US') => {
  if (!window.speechSynthesis) return toast(t('This browser can’t read out loud. You can still read the words.'));
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.rate = slow ? .6 : .9;
  const v = lang === 'en-US' ? voice() : speechSynthesis.getVoices().filter(x => x.lang.slice(0, 2) === lang.slice(0, 2)).sort((a, b) => b.localService - a.localService)[0]; if (v) u.voice = v;
  speechSynthesis.speak(u);
};

/* ---------- Building blocks ---------- */
const icon = st => `<svg class="ico ico-${st}" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">${{
  'not-started': '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/>',
  'in-progress': '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 6.5a5.5 5.5 0 0 1 0 11z" fill="currentColor"/>',
  completed: '<circle cx="12" cy="12" r="9.5" fill="currentColor"/><path d="M7.6 12.3l3 3 5.8-6.2" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  skipped: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/><path d="M8.5 12h7" stroke="currentColor" stroke-width="2"/>'
}[st]}</svg>`;
const statusMenu = t => {
  const id = `st-${esc(t.id)}`, st = status(t);
  return `<span class="st"><button type="button" id="${id}" class="st-button" data-do="menu-status" aria-expanded="false" aria-controls="${id}-menu" aria-label="${esc(U.t('{status}. Change status of {task}', { status: STATUS[st], task: t.title }))}">${icon(st)}</button><span class="st-menu" id="${id}-menu" hidden>${Object.keys(STATUS).map(k => `<button type="button" data-do="status" data-task="${esc(t.id)}" data-value="${k}" data-return="${id}" aria-pressed="${k === st}">${icon(k)}<span>${STATUS[k]}</span></button>`).join('')}</span></span>`;
};
const out = (url, name) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)}<span class="vh"> ${t('(opens another website)')}</span></a>`;
const saveLink = r => `<button type="button" class="btn quiet save" id="save-${r.id}" data-do="save-link" data-value="${r.id}" aria-pressed="${!!S.saved[r.id]}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 3.5h12v17l-6-4.5-6 4.5z" fill="${S.saved[r.id] ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>${S.saved[r.id] ? t('Saved. Undo') : t('Save')}<span class="vh">: ${esc(r.name)}</span></button>`;
const linkList = (list, canSave) => `<ul class="links ${canSave ? 'can-save' : ''}">${list.map(l => l.text ? `<li><p class="say-call">${mark(l.text)}</p></li>` : `<li><div>${out(l.url, l.name)}${l.detail ? `<p>${esc(l.detail)}</p>` : ''}${canSave ? `<span>${esc(l.kind)}</span>` : ''}</div>${canSave ? saveLink(l) : `<div class="links-side"><span>${esc(l.kind)}</span></div>`}</li>`).join('')}</ul>`;
const more = (id, title, html) => `<details class="more" id="${id}"><summary>${title}</summary><div>${html}</div></details>`;
/* A phrase to say in English, with its Listen button. */
const phrase = (text, id) => `<li class="phrase"><p lang="en">“${esc(text)}”</p>${listen(text, id)}</li>`;
/* Imi says something. It must be something that the page does not say. */
const imi = words => `<div class="plan-imi"><img src="assets/town/imi-face.png" alt="Imi" width="72" height="72" data-art><div class="says"><p>${words}</p></div></div>`;
/* A small building from the town: its id, or the number of a stage. */
const HOUSES = ['welcome', 'rights', 'home', 'school', 'workshop', 'center'];
const house = b => `<img class="house" src="assets/town/building-${HOUSES[b] || b}.png" alt="" width="112" height="80" data-art>`;
/* ___ in a phrase is a gap that the person fills in: Listen pauses there. */
const listen = (text, id = 'say') => `<button type="button" class="btn listen" id="${id}" data-do="say" data-value="${esc(text.replace(/_+/g, '…'))}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg>${t('Listen')}</button><button type="button" class="link" id="${id}-slow" data-do="say" data-slow="1" data-value="${esc(text.replace(/_+/g, '…'))}">${t('Listen slowly')}</button>`;
const words = list => `<dl class="words">${list.map(([a, b]) => `<div><dt lang="en">${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
/* The short disclaimer. It goes on every page about immigration. */
const LIMIT = `<p class="limit">${rich('This is general information, not legal advice. We can’t tell you which form to file, if you qualify, or what to do in your case. A licensed attorney or a DOJ-accredited representative can. [Read the disclaimer](disclaimer.html)')}</p>`;
/* ---------- Back ----------
   Every page has it, except Home, My Plan and The Town. It is above the title.
   When the person came from another page of this site, it says “Back” and goes there. Otherwise it goes to the page above this one, and says its name. */
const PARENT = { ask: 'home', journey: 'plan', quest: 'all', book: 'plan', mission: 'learn', lang: 'home', find: 'home', rights: 'home', settings: 'home', acc: 'settings' };
const ARROW = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M20 12H5M11 5.5L4.5 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let walked = false; addEventListener('hashchange', () => { walked = true; });
/* Is there an earlier page of this site in this tab? */
const came = () => { let ours = walked; try { ours ||= new URL(document.referrer).origin === location.origin; } catch { /* from nowhere, or from another site */ } return ours && (window.navigation?.entries ? navigation.canGoBack : history.length > 1); };
/* Always the same place, with its name. */
const backTo = (url, words, id = 'back') => `<a class="back" id="${id}" href="${url}">${ARROW}<span>${words}</span></a>`;
/* url and name: the page above this one, for a page that has more than one screen. */
const back = (url, name) => { const k = PARENT[page] || 'home', here = came(); return `<a class="back" id="back" href="${url || URLS[k]}" ${here ? 'data-back' : ''}>${ARROW}<span>${here ? t('Back') : t('Back to {place}', { place: name || esc(NAMES[k] || pageName(k)) })}</span></a>`; };
/* The top of every page: Back, the title, one sentence at most, and a small building. o: { art, back, above, below, id, wide }. wide is for pages with tiles or a map. */
const header = (title, line = '', { art = '', back: way = back(), above = '', below = '', id = 'page-title', wide = false } = {}) => `<section class="slim ${wide ? 'is-wide' : ''}"><div class="in">${way}<div class="slim-row"><div class="slim-text">${above}<h1 id="${id}" tabindex="-1">${title}</h1>${line ? `<p>${line}</p>` : ''}</div>${art}</div>${below}</div></section>`;
/* One column to read, never wider than about 75 letters. */
const column = html => `<div class="in column">${html}</div>`;
/* Three places to start, for Search and for the page people see when an address is wrong. */
const starts = () => `<section class="card"><h2>${t('Start here')}</h2><ul class="links one"><li><a href="${URLS.all}">${t('All steps')}</a><p>${t('All 26 tasks')}</p></li><li><a href="${URLS.find}#legal">${t('Find legal help')}</a><p>${t('Find help near me')}</p></li><li>${out('https://211.org/', '2-1-1')}<p>${t('Help anywhere in the country')}</p></li></ul></section>`;

/* ---------- Header, menu and footer ---------- */
const w = k => DATA.words[S.lang][k] || DATA.words.en[k] || '';
const pageName = k => DATA.pageNames[k]?.[S.lang] || DATA.pageNames[k]?.en || { all: t('All steps'), search: t('Search'), pron: t('Pronunciation Studio'), privacy: t('Privacy'), terms: t('Terms of use'), disclaimer: t('Disclaimer'), accessibility: t('Accessibility'), about: t('About and contact'), credits: t('Credits'), lines: t('Help lines by county') }[k];
/* The six places of the site: name, one line, drawing, and the pages that belong to it (data-page). The first page is the one the row opens. */
const MENU = [
  ['plan', t('My Plan'), t('Today, this week, and all steps'), '<path d="M10 5.5h11M10 12h11M10 18.5h11M3 5.5l1.5 1.5L7 4M3 12l1.5 1.5L7 10.5M3 18.5l1.5 1.5L7 17"/>', ['plan', 'ask', 'journey', 'quest', 'book']],
  ['town', t('The Town'), t('Walk the town and visit its buildings'), '<path d="M2.5 21h19M4.5 21v-9l5-4 5 4v9M8 21v-4.5h3V21M14.5 21V3h5v18M17 7v.01M17 11v.01M17 15v.01"/>', ['town']],
  ['learn', t('Learn English'), t('Lessons, daily mission, and pronunciation'), '<path d="M3 4.5h18v12.5h-9L7 21v-4H3zM8.5 13.5l3.5-6 3.5 6M9.7 11.5h4.6"/>', ['lang', 'english', 'learn', 'mission']],
  ['find', t('Find help near me'), t('Groups, a map, and help lines by county'), '<path d="M12 21.5s7.5-7 7.5-12.2a7.5 7.5 0 0 0-15 0c0 5.2 7.5 12.2 7.5 12.2z"/><circle cx="12" cy="9.3" r="2.7"/>', ['find']],
  ['rights', t('Know your rights'), t('Legal help and scam warnings'), '<path d="M12 3v18M7.5 21h9M4 6.5h16M4 6.5l-2.5 7h5zM20 6.5l-2.5 7h5zM1.5 13.5a2.5 2.5 0 0 0 5 0M17.5 13.5a2.5 2.5 0 0 0 5 0"/>', ['rights']],
  ['settings', t('Settings'), t('Language, text size, your data, and Profile'), '<path d="M3 7h9.5M18.5 7H21M3 17h3.5M12.5 17H21"/><circle cx="15.5" cy="7" r="3"/><circle cx="9.5" cy="17" r="3"/>', ['settings']]
];
const NAMES = Object.fromEntries(MENU);
const RULES = ['about', 'privacy', 'terms', 'disclaimer', 'accessibility', 'credits'];
const isHere = k => k === page || MENU.find(([id]) => id === k)?.[4][0] === page;
const link = k => `<a href="${URLS[k]}" ${isHere(k) ? 'aria-current="page"' : ''}>${esc(NAMES[k] || pageName(k))}</a>`;
const LENS = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>', CROSS = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const frame = () => {
  document.getElementById('top').innerHTML = `<button type="button" class="menu-button" id="menu-button" aria-haspopup="dialog" aria-controls="menu"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3 6.5h18M3 12h18M3 17.5h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>${esc(w('menu'))}</span></button>
<a class="brand" href="${URLS.home}" aria-label="${t('Imminent, home')}"><img src="assets/imminent-heart-logo.png" alt="" width="44" height="42"><span>Imminent</span></a><div class="top-side"><button type="button" class="find-button" id="find-button" aria-haspopup="dialog" aria-controls="find-box" aria-label="${t('Search')}">${LENS}</button><a class="account" href="${URLS.acc}" ${page === 'acc' ? 'aria-current="page"' : ''}>${esc(pageName('acc'))}</a></div>`;
  /* aria-current is "page" on the page itself, and "true" on another page of the same place (Imi’s questions are part of My Plan). */
  document.getElementById('menu').innerHTML = `<div class="menu-head"><p>${esc(w('menu'))}</p><button type="button" class="menu-close" id="menu-close" aria-label="${esc(w('close'))}">${CROSS}</button></div>
<nav aria-label="${t('Pages')}"><ul>${MENU.map(([k, name, about, drawing, pages]) => `<li><a href="${URLS[k]}" ${pages.includes(page) ? `aria-current="${isHere(k) ? 'page' : 'true'}"` : ''}><svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${drawing}</svg><span><b>${name}</b><small>${about}</small></span></a></li>`).join('')}</ul></nav>`;
  document.getElementById('find-box').innerHTML = `<form class="find" data-form="find" role="search"><label for="find-q">${t('What do you need? Try “rent”, “lawyer” or “bus”.')}</label><div><input id="find-q" name="q" type="search" autocomplete="off" maxlength="80"><button type="submit" class="btn">${t('Search')}</button></div></form><button type="button" class="menu-close" id="find-close" aria-label="${t('Close search')}">${CROSS}</button>`;
  /* The languages are links, so they can be copied. A click changes the language at once. */
  const other = k => { const u = new URL(location.href); u.searchParams.set('lang', k); return esc(u.pathname.split('/').pop() + u.search + u.hash); };
  document.getElementById('foot').innerHTML = `<nav aria-label="${t('About Imminent')}"><ul>${RULES.map(k => `<li>${link(k)}</li>`).join('')}</ul></nav><p>${esc(w('proto'))}</p><nav aria-label="${t('Language')}"><ul>${Object.entries(DATA.words).map(([k, v]) => `<li><a href="${other(k)}" data-lang="${k}" lang="${k === 'zh' ? 'zh-Hans' : k}" ${k === S.lang ? 'aria-current="true"' : ''}>${v.n}</a></li>`).join('')}</ul></nav>`;
  const legal = ['privacy', 'terms', 'disclaimer'].includes(page), note = document.getElementById('lang-note'); note.hidden = S.lang === 'en';
  /* First visit, and the browser is in one of our languages: offer it. */
  const offer = Imminent.chosen ? '' : (navigator.languages || []).map(x => x.slice(0, 2)).find(x => x === 'en' || DATA.words[x]);
  if (offer && offer !== 'en') { note.hidden = false; note.innerHTML = `<button type="button" class="link" lang="${offer === 'zh' ? 'zh-Hans' : offer}" data-do="lang" data-value="${offer}">${{ es: 'Leer en español', ko: '한국어로 보기', zh: '查看简体中文' }[offer]}</button>`; }
  if (S.lang !== 'en') note.innerHTML = `${t('A computer translated this page. A person has not checked it yet.')} ${legal ? t('The English page is the official one.') + ' ' : ''}<button type="button" class="link" lang="en" data-do="lang" data-value="en">Read it in English</button>`;
};
document.body.insertAdjacentHTML('afterbegin', `<a class="skip" href="#main">${t('Skip to content')}</a><header class="top" id="top"></header><dialog class="menu" id="menu" aria-label="${t('Menu')}"></dialog><dialog class="find-box" id="find-box" aria-label="${t('Search Imminent')}"></dialog><aside aria-label="${t('Notes about this page')}"><p class="note-bar" id="lang-note" hidden></p><p class="note-bar" id="trouble" role="status"></p></aside>`);
document.body.insertAdjacentHTML('beforeend', '<footer class="foot" id="foot"></footer><p class="toast" id="toast" role="status"></p>');
const main = document.getElementById('main'), menu = document.getElementById('menu'), findBox = document.getElementById('find-box');
frame();
document.getElementById('trouble').textContent = trouble;
/* The focus goes back to the button that opened the menu or the search box. Inside, Tab goes around and never leaves. */
[[menu, 'menu-button'], [findBox, 'find-button']].forEach(([box, button]) => {
  box.addEventListener('close', () => { if (document.activeElement === document.body || box.contains(document.activeElement)) document.getElementById(button).focus(); });
  box.addEventListener('keydown', ev => {
    if (ev.key !== 'Tab') return;
    const all = [...box.querySelectorAll('a[href],button,input')], edge = ev.shiftKey ? all[0] : all.at(-1);
    if (document.activeElement === edge || !box.contains(document.activeElement)) { ev.preventDefault(); (ev.shiftKey ? all.at(-1) : all[0]).focus(); }
  });
});
let toastTimer;
const toast = text => { const el = document.getElementById('toast'); el.textContent = text; clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.textContent = ''; }, 6000); };

/* ---------- Drawing a page ---------- */
let view;
const draw = focusId => {
  const open = [...main.querySelectorAll('details[id]')].map(d => [d.id, d.open]), focus = focusId || document.activeElement?.id;
  main.innerHTML = view();
  open.forEach(([id, was]) => { const d = document.getElementById(id); if (d) d.open = was; });
  if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  document.dispatchEvent(new Event('drawn'));
};
/* Moves the page and the keyboard to one element. */
const go = selector => { const el = document.querySelector(selector); if (!el) return; el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' }); };

/* ---------- Buttons ---------- */
const closeStatus = () => document.querySelectorAll('.st-button[aria-expanded="true"]').forEach(b => { b.setAttribute('aria-expanded', 'false'); b.nextElementSibling.hidden = true; });
const act = {
  'menu-status': b => { const was = b.getAttribute('aria-expanded') === 'true'; closeStatus(); if (!was) { b.setAttribute('aria-expanded', 'true'); b.nextElementSibling.hidden = false; b.nextElementSibling.querySelector('[aria-pressed="true"]').focus(); } },
  status: b => { setStatus(b.dataset.task, b.dataset.value); save(); draw(b.dataset.return || b.id); },
  say: b => say(b.dataset.value, b.dataset.slow),
  keep: () => { keep(); draw(); toast(t('Saved. Your progress will be here next time you open this browser.')); },
  'save-link': b => { S.saved[b.dataset.value] = !S.saved[b.dataset.value]; save(); draw(b.id); },
  lang: b => { S.lang = b.dataset.value; save(); Imminent.setLang(S.lang); }
};
const forms = { find: d => { findBox.close(); location.href = URLS.search + '#' + encodeURIComponent((d.q || '').trim()); } };
document.addEventListener('click', ev => {
  if (!ev.target.closest('.st')) closeStatus();
  /* The button gets the focus first, so the browser gives it back when the box closes. */
  const opener = ev.target.closest('#menu-button,#find-button'); if (opener) opener.focus({ preventScroll: true });
  if (ev.target.closest('#menu-button')) { menu.showModal(); return; }
  if (ev.target.closest('#find-button')) { findBox.showModal(); document.getElementById('find-q').focus(); return; }
  if (ev.target === menu || ev.target.closest('#menu-close')) { menu.close(); return; }
  if (ev.target === findBox || ev.target.closest('#find-close')) { findBox.close(); return; }
  if (ev.target.closest('.menu nav a')) menu.close();
  /* Links that act on this page. With Ctrl, Cmd or Shift the browser opens them in a new tab as usual. */
  const a = ev.target.closest('a'), plain = a && !ev.defaultPrevented && !(ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey);
  if (plain && 'back' in a.dataset) { ev.preventDefault(); history.back(); return; }
  if (plain && a.dataset.lang) { ev.preventDefault(); act.lang({ dataset: { value: a.dataset.lang } }); return; }
  /* “Skip to content” and the tabs of a page (data-here) leave nothing in the history, so Back always leaves the page. */
  if (plain && a.matches('.skip')) { ev.preventDefault(); main.focus(); main.scrollIntoView(); return; }
  if (plain && 'here' in a.dataset) { ev.preventDefault(); history.replaceState(history.state, '', a.getAttribute('href')); dispatchEvent(new Event('imminent:here')); return; }
  const b = ev.target.closest('button[data-do]'); if (b) act[b.dataset.do]?.(b);
});
document.addEventListener('change', ev => { const b = ev.target.closest('select[data-do],input[data-do]'); if (b) act[b.dataset.do]?.(b); });
document.addEventListener('submit', ev => { const f = ev.target.closest('form[data-form]'); if (f) { ev.preventDefault(); forms[f.dataset.form]?.(Object.fromEntries(new FormData(f)), f); } });
document.addEventListener('keydown', ev => {
  const open = document.querySelector('.st-button[aria-expanded="true"]'); if (!open) return;
  if (ev.key === 'Escape') { closeStatus(); open.focus(); return; }
  const items = [...open.nextElementSibling.children], i = items.indexOf(document.activeElement), step = { ArrowDown: 1, ArrowUp: -1 }[ev.key];
  if (step && i >= 0) { ev.preventDefault(); items[(i + step + items.length) % items.length].focus(); }
});

window.U = {
  page, S, esc, t, rich, mark, URLS, LEVELS, TOPICS, STATUS, TASKS, ARRIVAL, NEEDS, PRIVATE, act, forms, save, forget, textSize, listView, draw, go, toast, calm, hash, canSave: () => !blocked,
  isKept: () => kept, keep, taskById, status, finished, setStatus, count, stageTasks, order, nextTask, after, taskUrl,
  lessonAt, lessonKey, vocabulary, lessonTotal, lessonsDone, voices, voice, say, icon, statusMenu, out, saveLink, linkList, more, phrase, imi, house, listen, words, LIMIT, back, backTo, header, column, starts, link, pageName,
  start(v) { view = v; if (S.lang !== 'en') document.title = document.title.split(' | ').map(x => x === 'Imminent' ? x : t(x)).join(' | '); draw(); const id = hash(); if (id && page !== 'journey') document.getElementById(id)?.scrollIntoView(); }
};
});
