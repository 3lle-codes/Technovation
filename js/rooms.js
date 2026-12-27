/* The rooms of the town and the List view. Both show the same buildings, steps and links. See docs/CONTRACT.md, part 11.
   js/town.js decides what is on the screen: the town, a room or the list. */
Imminent.run(() => {
'use strict';
const { esc, t, rich, URLS } = U, KEY = 'imminent.town';
/* What we remember: the door the person left last (this tab only), and in which rooms Imi said hello today.
   The hellos follow the rule of all progress: this tab only, or on the device after “Keep it on this device”. */
const dayNow = () => MISSION.date();
const parse = store => { try { const x = JSON.parse(store().getItem(KEY)) || {}; return { at: TOWN.get(x.at) ? x.at : '', day: x.day, met: x.day === dayNow() && Array.isArray(x.met) ? x.met.filter(id => TOWN.get(id)) : [] }; } catch { return { at: '', met: [] }; } };
const read = () => { const a = parse(() => sessionStorage), b = U.isKept() ? parse(() => localStorage) : { met: [] }; return { at: a.at, day: dayNow(), met: [...new Set([...a.met, ...b.met])] }; };
let tab = read();
const remember = some => { tab = { ...tab, ...some }; try { sessionStorage.setItem(KEY, JSON.stringify(tab)); if (U.isKept() && localStorage.getItem('imminent')) localStorage.setItem(KEY, JSON.stringify({ day: tab.day, met: tab.met })); } catch { /* storage is blocked: the town starts at the Welcome Hall */ } };
addEventListener('imminent:forgot', () => { tab = {}; try { sessionStorage.removeItem(KEY); } catch { /* nothing was saved */ } });

/* ---------- The plan, seen from the town ----------
   The numbers are the same as on My Plan: 1 is today, then this week and this month. Without a plan there are no numbers and every building is lit. */
const plan = () => {
  if (!ANSWERS.done()) return null;
  const p = PLANNER.plan(ANSWERS.get(), id => U.finished({ id })), list = [p.today, ...p.week, ...p.month].filter(Boolean);
  return { ...p, list, number: id => list.indexOf(id) + 1, at: b => list.findIndex(id => TOWN.of(id) === b) + 1, next: p.today && TOWN.of(p.today) };
};
const stamps = b => window.STAMPS?.count(b.id) ?? b.quests.filter(id => U.status({ id }) === 'completed').length;
const title = id => esc(QUESTS.title(id)), name = b => esc(TOWN.label(b));
const time = id => { const [a, b] = QUESTS.get(id).minutes; return a === b ? t('About {n} minutes', { n: a }) : t('About {a} to {b} minutes', { a, b }); };
const url = id => esc(QUESTS.fromTown(id));
/* One line at the top of the town and of the list. With a plan: the step for today. Without: how to get one. */
const TODAY = p => t('Today: {quest title}', { 'quest title': title(p.today) });
/* In the town “Today” walks to the building. In List view it opens the step. My Plan has its own small button. */
const top = (p, room = '#welcome') => !p ? `<a class="hud-today" id="hud-today" href="${room}">${t('Build your plan any time: talk to Imi in the Welcome Hall.')}</a>` : `<div class="hud-chips">${!p.today ? '' : room === '#welcome' ? `<button type="button" class="hud-today" id="hud-today" data-do="town-walk" data-value="${p.next.id}">${TODAY(p)}</button>` : `<a class="hud-today" id="hud-today" href="${url(p.today)}">${TODAY(p)}</a>`}<a class="hud-plan" id="hud-plan" href="${URLS.plan}">${t('My Plan')}</a></div>`;
const LIST = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>', MAP = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3 21h18M5 21V10l7-6 7 6v11M10 21v-6h4v6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/* The button says where it goes. */
const toggle = () => `<button type="button" class="town-button" id="view" data-do="town-view">${U.listView() ? MAP + t('Town map') : LIST + t('List view')}</button>`;

/* ---------- Steps and other links of a building ---------- */
const state = id => { const s = U.status({ id }); return `<span class="quest-state is-${s}">${s === 'completed' ? '<img src="assets/town/stamp.png" alt="" width="32" height="32">' : U.icon(s)}${U.STATUS[s]}</span>`; };
const quest = (id, p) => { const n = p?.number(id) || 0, why = n ? PLANNER.reason(p.reasons[id]) : ''; return `<li class="quest ${n ? 'in-plan' : ''}">${n ? `<b class="number">${n}</b>` : ''}<div class="quest-what"><a href="${url(id)}">${title(id)}</a><p>${time(id)}</p>${why ? `<p class="quest-why">${why}</p>` : ''}</div>${state(id)}</li>`; };
/* The steps of the plan come first, in the order of the plan. */
const quests = (b, p) => `<ul class="quests">${[...b.quests].sort((x, y) => (p?.number(x) || 99) - (p?.number(y) || 99)).map(id => quest(id, p)).join('')}</ul>`;
const label = k => ({ ask: ANSWERS.done() ? t('Change my answers') : t('Meet Imi'), book: t('Journey Book'), mission: t('Daily English mission') })[k];
const links = b => b.links.length ? `<ul class="room-links">${b.links.filter(k => k !== 'plan' || ANSWERS.done()).map(k => `<li>${label(k) ? `<a href="${URLS[k]}">${label(k)}</a>` : U.link(k)}</li>`).join('')}</ul>` : '';

/* ---------- A room ---------- */
/* What Imi says, one bubble after the other. The words are in data/town.js. One of four, in this order:
   after a quest (right after Done), urgent (Home and Rights Hall), in your plan, not in your plan.
   Before there is a plan Imi can't say “you don't need this”, so every room says its hello. */
let justDone = '';
const spot = () => { const p = ANSWERS.get().place; return p && !['unknown', 'outside'].includes(p.kind) && p.county ? p.kind === 'zip' ? (/·\s*([^,]+)/.exec(p.label) || [])[1] || '' : p.name : ''; };
const variant = (b, p) => {
  const a = ANSWERS.get(), done = justDone && TOWN.of(justDone) === b, near = spot() ? '' : 'NoPlace';
  if (done) return 'after';
  if (b.talk.urgent && p && (p.helpToday || b.id === 'rights' && ['letter', 'deadline'].includes(a.urgent))) return 'urgent';
  if (b.id === 'welcome' && p && !p.today) return 'all';
  const k = !p || p.at(b) ? 'plan' : 'other'; return b.talk[k + near] ? k + near : k;
};
const intro = [t('Hi, I’m Imi. I help people settle in.'), t('Tell me a little and I’ll build your plan, step by step. You can skip any question.'), t('I never ask about your immigration status, and your answers stay on this device.')];
/* Each bubble: words to show, words to say aloud, and their language. A sentence that nobody translated is English. */
const lines = (b, p) => {
  if (b.id === 'welcome' && !p) return intro.map(x => ({ show: x, say: x, lang: Imminent.lang }));
  const n = STAMPS.count(), k = variant(b, p), county = ANSWERS.get().place?.county || '', list = k === 'after' && b.id === 'welcome' && n === 1 ? b.talk.afterOne : b.talk[k];
  const fill = (text, who, place) => { const x = t(text, { name: who, place, n }); return x[0].toUpperCase() + x.slice(1); };
  return list.map((text, i) => {
    /* 2-1-1 works only during disasters in El Dorado and Sutter. */
    if (b.id === 'home' && k === 'urgent' && !i && !HELPLINES.has211(county)) { const x = rich('2-1-1 works in your county only during disasters. Search [Findhelp](https://www.findhelp.org) for food and shelter near you.'); return { show: x, say: x.replace(/<span class="vh">.*?<\/span>|<[^>]+>/g, ''), lang: Imminent.lang }; }
    /* A voice that is not on the device sends the words to the company that makes it, so it never gets the name or the city. */
    return { show: fill(text, esc(ANSWERS.get().name || t('friend')), esc(spot())), full: fill(text, ANSWERS.get().name || t('friend'), spot()), say: /{place}/.test(text) ? fill(text.replace(' near {place}', ''), t('friend'), '') : fill(text, t('friend'), ''), lang: t(text) === text ? 'en' : Imminent.lang };
  });
};
let line = -1, now = null;
const PLAY = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg>';
const sheet = b => {
  const p = plan(), all = lines(b, p), last = line === all.length - 1, ask = last && b.id === 'welcome' && !p, x = all[line];
  return `<section class="sheet" id="sheet" role="dialog" aria-labelledby="sheet-who" aria-describedby="sheet-words"><img src="assets/town/imi-face.png" alt="" width="72" height="72"><div class="sheet-text"><p class="sheet-who" id="sheet-who">Imi</p><p id="sheet-words" aria-live="polite" ${x.lang === 'en' && Imminent.lang !== 'en' ? 'lang="en"' : ''}>${x.show}</p></div><div class="sheet-buttons">${ask ? `<a class="btn" id="sheet-next" href="${URLS.ask}">${t('Let’s go')}</a>` : `<button type="button" class="btn" id="sheet-next" data-do="town-next">${last ? t('Close') : t('Next')}</button>`}<button type="button" class="btn quiet sheet-listen" id="sheet-listen" data-do="town-say">${PLAY}${t('Listen')}</button>${last && !ask ? '' : `<button type="button" class="link" id="sheet-skip" data-do="town-skip">${t('Skip')}</button>`}</div></section>`;
};
/* Imi stands in every room. A tap on Imi starts the talk again. */
const DOTS = '<svg viewBox="0 0 28 24" width="28" height="24" aria-hidden="true"><path d="M2 2h24v15H16l-5 5v-5H2z" fill="#fff" stroke="#12294f" stroke-width="2" stroke-linejoin="round"/><path d="M8 9.5h.01M14 9.5h.01M20 9.5h.01" stroke="#1857a4" stroke-width="3" stroke-linecap="round"/></svg>';
const imi = `<button type="button" class="helper" id="helper" data-do="town-talk" aria-label="${t('Talk to Imi')}"><i></i>${DOTS}</button>`;
const room = b => {
  const p = plan();
  return `<section class="room-page"><div class="in room-bar">${U.backTo(URLS.town, t('Back to town'), 'leave')}${toggle()}</div>
<div class="in room-grid"><div class="room-side"><div class="room-name"><img src="assets/town/building-${b.id}.png" alt="" width="84" height="60"><h1 id="page-title" tabindex="-1">${name(b)}</h1></div><div class="room-pic"><img src="assets/town/room-${b.id}.png" alt="">${imi}<i class="room-you"></i></div></div>
<div class="board"><h2 id="board" tabindex="-1">${t('Steps')}</h2>${quests(b, p)}${links(b)}</div></div>${line >= 0 ? sheet(b) : ''}</section>`;
};
/* Opens a room. Imi says hello once a day, and always right after a finished step. After that, a tap on Imi starts the talk again.
   done: the step that was finished just now. */
const enter = (b, done = '') => { tab = { ...read(), at: b.id }; now = b; justDone = done && TOWN.of(done) === b && U.status({ id: done }) === 'completed' ? done : ''; line = tab.met.includes(b.id) && !justDone ? -1 : 0; remember({ met: [...new Set([...tab.met, b.id])] }); };
const quiet = () => window.speechSynthesis?.cancel();
const entered = () => {
  document.getElementById(line >= 0 ? 'sheet-next' : 'page-title').focus({ preventScroll: true });
  if (!U.calm()) document.querySelector('.helper').classList.add('is-waving');
};
const say = n => {
  quiet(); const was = document.getElementById('sheet'), all = lines(now, plan()); line = n < all.length ? n : -1;
  if (line < 0) { was?.remove(); const board = document.getElementById('board'), at = board.getBoundingClientRect(); board.focus({ preventScroll: true }); if (at.bottom < 80 || at.top > innerHeight - 80) board.scrollIntoView({ block: 'start' }); return; }
  if (was) was.outerHTML = sheet(now); else document.querySelector('.room-page').insertAdjacentHTML('beforeend', sheet(now));
  document.getElementById('sheet-next').focus({ preventScroll: true });
  document.documentElement.style.setProperty('--sheet', document.getElementById('sheet').offsetHeight + 40 + 'px');
};
/* Escape first closes the talk. True when there was one. */
const hush = () => { const on = line >= 0; if (on) say(99); return on; };
U.act['town-next'] = () => say(line + 1);
U.act['town-skip'] = () => say(99);
U.act['town-talk'] = () => { justDone = ''; say(0); };
U.act['town-say'] = () => { const x = lines(now, plan())[line], lang = { en: 'en-US', es: 'es-US', ko: 'ko-KR', zh: 'zh-CN' }[x.lang], local = x.lang === 'en' && U.voice()?.localService; U.say(local && x.full || x.say, false, lang); };

/* ---------- List view ---------- */
const list = () => {
  const p = plan(), n = b => p?.at(b) || 0;
  return `<section class="list-top"><div class="in"><div class="list-head"><h1 id="page-title" tabindex="-1">${t('The Town')}</h1>${toggle()}</div>${top(p, URLS.ask)}</div></section>
<div class="in list-page">${TOWN.buildings.map(b => `<section class="list-place" id="${b.id}" aria-labelledby="name-${b.id}"><div class="list-what"><img src="assets/town/building-${b.id}.png" alt="" width="112" height="80"><div><h2 id="name-${b.id}" tabindex="-1">${name(b)}</h2>${b.about ? `<p>${esc(t(b.about))}</p>` : ''}</div></div>${quests(b, p)}${links(b)}</section>`).join('')}</div>`;
};
window.ROOMS = { plan, stamps, top, toggle, name, title, tab: () => tab, remember, room, enter, entered, hush, quiet, list };
});
