/* Parts every page shares: saved progress, the header, the menu, the footer and small building blocks.
   Each page has its own file in js/pages/, which calls U.start(). */
(() => {
'use strict';
const page = document.body.dataset.page;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const URLS = { home: 'index.html', journey: 'journey.html', timeline: 'timeline.html', lang: 'language.html', pron: 'pronunciation.html', imm: 'immigration.html', ice: 'ice.html', com: 'communities.html', circle: 'community-circle.html', acc: 'profile.html', search: 'search.html', privacy: 'privacy.html', terms: 'terms.html', disclaimer: 'disclaimer.html', accessibility: 'accessibility.html', about: 'about.html', credits: 'credits.html' };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Saved progress ----------
   Two places, both inside this browser only:
   - sessionStorage: used at first. It is cleared when the tab closes.
   - localStorage: used after the person presses "Keep my progress on this device".
   The names and the format are the same as in earlier versions, so old progress still loads. */
const KEPT = 'imminent-demo-profile', KEPT_DATA = 'imminent', TAB_DATA = 'imminent-guest', LANG = 'imminent-lang';
const LEVELS = DATA.levels, TOPICS = Object.keys(DATA.lessons);
const STATUS = { 'not-started': 'Not started', 'in-progress': 'In progress', completed: 'Done', skipped: 'Skipped' };
const blank = () => ({ name: '', pref: 'English', lang: 'en', goal: 'settle', lv: 'A1', cx: TOPICS[0], county: '', voice: '', done: {}, ld: {}, saved: {}, steps: {}, journey: {}, customTasks: [], plan: null });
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
  return out;
};
const S = blank();
let kept = false, trouble = '';
try {
  kept = localStorage.getItem(KEPT) !== null;
  Object.assign(S, clean(JSON.parse((kept ? localStorage.getItem(KEPT_DATA) : sessionStorage.getItem(TAB_DATA)) || '{}')));
  const lang = localStorage.getItem(LANG); if (DATA.words[lang]) S.lang = lang;
} catch { trouble = 'This browser is blocking saved progress. You can still use every page.'; }
const save = () => {
  const data = JSON.stringify({ v: 1, p: S });
  try {
    if (kept) { localStorage.setItem(KEPT, '1'); localStorage.setItem(KEPT_DATA, data); sessionStorage.removeItem(TAB_DATA); } else sessionStorage.setItem(TAB_DATA, data);
    trouble = '';
  } catch { trouble = 'Your last change could not be saved in this browser. It will be lost when you leave this page.'; }
  document.getElementById('trouble').textContent = trouble;
};
const keep = () => { kept = true; save(); };
const forget = async () => {
  try {
    [KEPT, KEPT_DATA, 'immily', LANG].forEach(k => localStorage.removeItem(k));
    [TAB_DATA, 'imminent-profile'].forEach(k => sessionStorage.removeItem(k));
    indexedDB.deleteDatabase('imminent-community');
  } catch { /* nothing was saved */ }
  kept = false; Object.assign(S, blank());
};
/* Looks for things people should not type here: A-numbers, Social Security numbers, emails, phone numbers. */
const PRIVATE = /\b[aA][-\s]?\d{8,9}\b|\b\d{3}-\d{2}-\d{4}\b|[\w.+-]+@[\w-]+\.\w+|\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b|passport|alien registration|receipt number|case number/i;

/* ---------- Tasks ---------- */
const TASKS = DATA.stages.flatMap((stage, s) => stage.tasks.map(t => ({ ...t, stage, s })));
const taskById = id => TASKS.find(t => t.id === id);
const status = t => S.journey[t.id]?.status || 'not-started';
const finished = t => ['completed', 'skipped'].includes(status(t));
const setStatus = (id, value) => {
  S.journey[id] = { notes: '', date: '', ...S.journey[id], status: value };
  if (value === 'completed') S.journey[id].completedAt = new Date().toISOString();
};
const count = list => list.filter(t => status(t) === 'completed').length;
const stageTasks = s => TASKS.filter(t => t.s === s);

/* Build your journey. It only changes the order of the tasks and says why. */
const ARRIVAL = { new: 'Less than 3 months', settling: '3 to 12 months', year: 'More than a year' };
const NEEDS = {
  housing: { label: 'A place to live', tasks: ['find-housing-help', 'understand-renting', 'utilities-services'] },
  legal: { label: 'Immigration or legal questions', tasks: ['find-reliable-legal', 'avoid-scams', 'find-legal-help', 'understand-documents'] },
  work: { label: 'Finding work', tasks: ['employment-resources', 'prepare-resume', 'job-applications', 'interview-preparation', 'workplace-expectations'] },
  school: { label: 'School for children', tasks: ['school-enrollment', 'education-options'] },
  english: { label: 'Learning English', tasks: ['english-learning', 'community-education'] },
  money: { label: 'Money and banking', tasks: ['banking'] },
  transport: { label: 'Getting around', tasks: ['transportation'] },
  people: { label: 'Meeting people', tasks: ['same-language-community', 'cultural-communities', 'community-organizations', 'local-events', 'participate'] }
};
const CHILDREN = { yes: 'Yes', no: 'No', skip: 'I prefer not to say' };
const cleanPlan = raw => {
  const needs = Array.isArray(raw?.needs) ? [...new Set(raw.needs.filter(n => NEEDS[n]))].slice(0, 3) : [], arrival = ARRIVAL[raw?.arrival] ? raw.arrival : '';
  return arrival || needs.length ? { arrival, needs, children: CHILDREN[raw.children] ? raw.children : 'skip', builtAt: typeof raw.builtAt === 'string' ? raw.builtAt.slice(0, 40) : '' } : null;
};
S.plan = cleanPlan(S.plan);
const order = () => {
  const plan = S.plan, rows = TASKS.map((task, i) => ({ task, tier: 10, score: i, reasons: [], last: false }));
  if (!plan) return rows;
  const row = Object.fromEntries(rows.map(r => [r.task.id, r]));
  const lift = (id, tier, score, reason) => { const r = row[id]; if (tier < r.tier) { r.tier = tier; r.score = score; } r.reasons.push(reason); };
  if (plan.arrival === 'new') ['understand-area', 'find-services'].forEach((id, k) => lift(id, 0, k, 'You arrived recently'));
  plan.needs.forEach((n, rank) => NEEDS[n].tasks.forEach((id, k) => lift(id, 1 + rank, k, `You chose “${NEEDS[n].label}”`)));
  if (['A1', 'A2'].includes(S.lv)) lift('english-learning', 4, 0, `Your English level is ${S.lv}`);
  if (plan.arrival === 'year') stageTasks(0).forEach(t => { if (row[t.id].tier === 10) row[t.id].tier = 20; row[t.id].reasons.push('You may have done this already'); });
  if (plan.children === 'no') Object.assign(row['school-enrollment'], { tier: 30, last: true, reasons: ['No children need school'] });
  return rows.sort((a, b) => a.tier - b.tier || a.score - b.score);
};
const nextTask = () => order().map(r => r.task).find(t => !finished(t));
const after = t => { const list = order().map(r => r.task), i = list.indexOf(t); return [...list.slice(i + 1), ...list.slice(0, i)].find(x => !finished(x)); };
const taskUrl = t => `journey.html#task-${t.id}`;

/* ---------- Lessons ---------- */
const lessonAt = (topic, level) => { const l = DATA.lessons[topic], i = LEVELS.indexOf(level); return l[l.length === 6 ? i : i >> 1]; };
const lessonKey = (topic, level) => topic + (DATA.lessons[topic].length === 6 ? level : LEVELS[(LEVELS.indexOf(level) >> 1) * 2]);
const lessonTotal = Object.values(DATA.lessons).reduce((n, l) => n + l.length, 0);
const lessonsDone = () => Object.values(S.ld).filter(Boolean).length;
/* Voices stored on the device come first. Other voices send the phrase to the company that makes them. */
const voices = () => { const all = 'speechSynthesis' in window ? speechSynthesis.getVoices().filter(v => /^en[-_]US$/i.test(v.lang)) : [], own = all.filter(v => v.localService); return own.length ? own : all; };
const voice = () => { const list = voices(); return list.find(v => v.voiceURI === S.voice) || list.find(v => v.default) || list[0]; };
const say = (text, slow) => {
  if (!('speechSynthesis' in window)) return toast('This browser can’t read out loud. You can still read the words.');
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = slow ? .6 : .9;
  const v = voice(); if (v) u.voice = v;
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
  return `<span class="st"><button type="button" id="${id}" class="st-button" data-do="menu-status" aria-expanded="false" aria-controls="${id}-menu" aria-label="${STATUS[st]}. Change status of ${esc(t.title)}">${icon(st)}</button><span class="st-menu" id="${id}-menu" hidden>${Object.keys(STATUS).map(k => `<button type="button" data-do="status" data-task="${esc(t.id)}" data-value="${k}" data-return="${id}" aria-pressed="${k === st}">${icon(k)}<span>${STATUS[k]}</span></button>`).join('')}</span></span>`;
};
const out = (url, name) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)}<span class="vh"> (opens another website)</span></a>`;
const saveLink = r => `<button type="button" class="link" id="save-${r.id}" data-do="save-link" data-value="${r.id}" aria-pressed="${!!S.saved[r.id]}">${S.saved[r.id] ? 'Saved. Undo' : 'Save'}<span class="vh">: ${esc(r.name)}</span></button>`;
const linkList = (list, canSave) => `<ul class="links">${list.map(l => `<li><div>${out(l.url, l.name)}<p>${esc(l.detail)}</p></div><div class="links-side"><span>${esc(l.kind)}</span>${canSave ? saveLink(l) : ''}</div></li>`).join('')}</ul>`;
const more = (id, title, html) => `<details class="more" id="${id}"><summary>${title}</summary><div>${html}</div></details>`;
const bubble = (text, cls = '') => `<div class="bubble ${cls}"><p lang="en">${esc(text)}</p><svg viewBox="0 0 50 40" aria-hidden="true"><path d="M4 3Q12 22 4 37 28 30 42 3" fill="#fff" stroke="#1d1d22" stroke-width="4.5" stroke-linejoin="round"/></svg></div>`;
const listen = text => `<button type="button" class="btn listen" id="say" data-do="say" data-value="${esc(text)}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg>Listen</button><button type="button" class="link" id="say-slow" data-do="say" data-slow="1" data-value="${esc(text)}">Listen slowly</button>`;
const words = list => `<dl class="words">${list.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
/* The short disclaimer. It goes on every page about immigration. */
const LIMIT = '<p class="limit">This is general information, not legal advice. We can’t tell you which form to file, if you qualify, or what to do in your case. A licensed attorney or a DOJ-accredited representative can. <a href="disclaimer.html">Read the disclaimer</a></p>';
/* The blue sky at the top of a page, with a drawing. */
const scene = (title, lead, art, extra = '') => `<section class="scene place"><div class="in"><div><h1>${title}</h1><p class="lead">${lead}</p>${extra}</div><div class="building">${art}</div></div></section>`;
/* The street with the six stages. here = the stage where the person stands. */
const street = here => `<nav class="street" aria-label="Stages of My Journey"><ol>${DATA.stages.map((s, i) => {
  const l = stageTasks(i), left = l.filter(t => !finished(t)), n = count(l);
  return `<li class="${here === i ? 'here' : ''}"><a href="${taskUrl(left[0] || l[0])}">${here === i ? `<span class="you">${ART.person}</span>` : ''}${ART.place(i)}<span class="sidewalk"><b>${esc(s.title)}</b><span>${left.length ? `${n} of ${l.length} done` : 'All done'}</span></span></a></li>`;
}).join('')}</ol></nav>`;
const keepBar = () => kept
  ? `<p class="keep">Your progress is saved on this device. <a href="profile.html">See or delete it</a></p>`
  : `<p class="keep">Your progress will be lost when you close this tab. <button type="button" class="link" id="keep" data-do="keep">Keep it on this device</button></p>`;

/* ---------- Header, menu and footer ---------- */
const uiLang = () => S.lang === 'zh' ? 'zh-Hans' : S.lang;
const w = k => DATA.words[S.lang][k] || DATA.words.en[k] || '';
const pageName = k => DATA.pageNames[k]?.[S.lang] || DATA.pageNames[k]?.en || { search: 'Search', pron: 'Pronunciation Studio', privacy: 'Privacy', terms: 'Terms of use', disclaimer: 'Disclaimer', accessibility: 'Accessibility', about: 'About and contact', credits: 'Credits' }[k];
const MENU = ['home', 'journey', 'lang', 'imm', 'ice', 'com', 'circle', 'timeline'];
const FOOT = ['journey', 'timeline', 'lang', 'pron', 'imm', 'ice', 'com', 'circle', 'acc', 'search'];
const RULES = ['about', 'privacy', 'terms', 'disclaimer', 'accessibility', 'credits'];
const link = k => `<a href="${URLS[k]}" ${k === page ? 'aria-current="page"' : ''} ${DATA.pageNames[k] ? `lang="${uiLang()}"` : ''}>${esc(pageName(k))}</a>`;
const frame = () => {
  const L = `lang="${uiLang()}"`;
  document.getElementById('top').innerHTML = `<button type="button" class="menu-button" id="menu-button" ${L} aria-haspopup="dialog" aria-controls="menu"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3 6.5h18M3 12h18M3 17.5h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>${esc(w('menu'))}</span></button>
<a class="brand" href="index.html" aria-label="Imminent, home"><img src="assets/imminent-heart-logo.png" alt="" width="44" height="42"><span>Imminent</span></a><a class="account" ${L} href="profile.html">${esc(pageName('acc'))}</a>`;
  document.getElementById('menu').innerHTML = `<div class="menu-in"><button type="button" class="menu-close" id="menu-close" ${L}><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>${esc(w('close'))}</button>
<form class="find" data-form="find" role="search"><label for="menu-q">Search Imminent</label><div><input id="menu-q" name="q" type="search" autocomplete="off" maxlength="80"><button type="submit" class="btn">Search</button></div></form>
<nav aria-label="Pages"><ul>${MENU.map(k => `<li>${link(k)}</li>`).join('')}</ul></nav>
<div class="menu-lang"><p id="lang-label" ${L}>${esc(w('language'))}</p><ul aria-labelledby="lang-label">${Object.entries(DATA.words).map(([k, v]) => `<li><button type="button" id="lang-${k}" lang="${k === 'zh' ? 'zh-Hans' : k}" data-do="lang" data-value="${k}" ${k === S.lang ? 'aria-current="true"' : ''}>${v.n}</button></li>`).join('')}</ul></div></div>`;
  document.getElementById('foot').innerHTML = `<p ${L}>${esc(w('proto'))}</p><nav aria-label="All pages"><ul>${FOOT.map(k => `<li>${link(k)}</li>`).join('')}</ul></nav><nav aria-label="About Imminent"><ul>${RULES.map(k => `<li>${link(k)}</li>`).join('')}</ul></nav>`;
  const note = document.getElementById('lang-note'); note.hidden = S.lang === 'en'; note.lang = uiLang(); note.textContent = w('untr');
};
document.body.insertAdjacentHTML('afterbegin', `<a class="skip" href="#main">Skip to content</a><header class="top" id="top"></header><dialog class="menu" id="menu" aria-label="Menu"></dialog><p class="note-bar" id="lang-note" hidden></p><p class="note-bar" id="trouble" role="status"></p>`);
document.body.insertAdjacentHTML('beforeend', '<footer class="foot" id="foot"></footer><p class="toast" id="toast" role="status"></p>');
const main = document.getElementById('main'), menu = document.getElementById('menu');
frame();
document.getElementById('trouble').textContent = trouble;
menu.addEventListener('close', () => document.getElementById('menu-button').focus());
let toastTimer;
const toast = text => { const el = document.getElementById('toast'); el.textContent = text; clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.textContent = ''; }, 6000); };

/* ---------- Drawing a page ---------- */
let view;
const draw = focusId => {
  const open = [...main.querySelectorAll('details[id]')].map(d => [d.id, d.open]), focus = focusId || document.activeElement?.id;
  main.innerHTML = view();
  open.forEach(([id, was]) => { const d = document.getElementById(id); if (d) d.open = was; });
  if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
};
/* Moves the page and the keyboard to one element. */
const go = selector => { const el = document.querySelector(selector); if (!el) return; el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' }); };

/* ---------- Buttons ---------- */
const closeStatus = () => document.querySelectorAll('.st-button[aria-expanded="true"]').forEach(b => { b.setAttribute('aria-expanded', 'false'); b.nextElementSibling.hidden = true; });
const act = {
  'menu-status': b => { const was = b.getAttribute('aria-expanded') === 'true'; closeStatus(); if (!was) { b.setAttribute('aria-expanded', 'true'); b.nextElementSibling.hidden = false; b.nextElementSibling.querySelector('[aria-pressed="true"]').focus(); } },
  status: b => { setStatus(b.dataset.task, b.dataset.value); save(); draw(b.dataset.return || b.id); },
  say: b => say(b.dataset.value, b.dataset.slow),
  keep: () => { keep(); draw(); toast('Saved. Your progress will be here next time you open this browser.'); },
  'save-link': b => { S.saved[b.dataset.value] = !S.saved[b.dataset.value]; save(); draw(b.id); },
  lang: b => { S.lang = b.dataset.value; try { localStorage.setItem(LANG, S.lang); } catch { /* storage is blocked */ } save(); frame(); document.getElementById(b.id)?.focus(); }
};
const forms = { find: d => { menu.close(); location.href = 'search.html#' + encodeURIComponent((d.q || '').trim()); } };
document.addEventListener('click', ev => {
  if (!ev.target.closest('.st')) closeStatus();
  if (ev.target.closest('#menu-button')) { menu.showModal(); return; }
  if (ev.target === menu || ev.target.closest('#menu-close')) { menu.close(); return; }
  if (ev.target.closest('.menu nav a')) menu.close();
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
  page, S, esc, URLS, LEVELS, TOPICS, STATUS, TASKS, ARRIVAL, NEEDS, CHILDREN, PRIVATE, act, forms, save, forget, draw, go, toast, calm,
  isKept: () => kept, keep, taskById, status, finished, setStatus, count, stageTasks, order, nextTask, after, taskUrl,
  lessonAt, lessonKey, lessonTotal, lessonsDone, voices, voice, say, icon, statusMenu, out, saveLink, linkList, more, bubble, listen, words, LIMIT, scene, street, keepBar,
  start(v) { view = v; draw(); const id = decodeURIComponent(location.hash.slice(1)); if (id && page !== 'journey') document.getElementById(id)?.scrollIntoView(); }
};
})();
