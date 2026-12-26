/* The rooms of the town and the List view. Both show the same buildings, steps and links. See docs/CONTRACT.md, part 11.
   js/town.js decides what is on the screen: the town, a room or the list. */
Imminent.run(() => {
'use strict';
const { esc, t, URLS } = U, KEY = 'imminent.town';
/* What this tab remembers: the door the person left last, and which helpers already said hello. */
const read = () => { try { const x = JSON.parse(sessionStorage.getItem(KEY)) || {}; return { at: TOWN.get(x.at) ? x.at : '', met: Array.isArray(x.met) ? x.met : [] }; } catch { return {}; } };
let tab = read();
const remember = some => { tab = { ...tab, ...some }; try { sessionStorage.setItem(KEY, JSON.stringify(tab)); } catch { /* storage is blocked: the town starts at the Welcome Hall */ } };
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
const url = id => { const u = new URL(QUESTS.url(id), location.href); u.searchParams.set('from', 'town'); return esc(u.pathname.split('/').pop() + u.search + u.hash); };
/* One line at the top of the town and of the list. With a plan: the step for today. Without: how to get one. */
const top = (p, room = '#welcome') => !p ? `<a class="hud-today" id="hud-today" href="${room}">${t('Build your plan any time: talk to Imi in the Welcome Hall.')}</a>` : `<a class="hud-today" id="hud-today" href="${URLS.plan}">${p.today ? t('Today: {quest title}', { 'quest title': title(p.today) }) : t('My Plan')}</a>`;
const LIST = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>', MAP = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3 21h18M5 21V10l7-6 7 6v11M10 21v-6h4v6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>', BACK = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M20 12H5M11 5.5L4.5 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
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
/* What the helper says, one bubble after the other. Only words from the brief: the helpers have no other text yet. */
const lines = (b, p) => {
  const who = ANSWERS.get().name, v = { name: esc(who), 'quest title': p?.today ? title(p.today) : '' }, why = p?.today && PLANNER.reason(p.reasons[p.today]), today = p?.next === b ? [`${t('Today: {quest title}', v)}.${why ? ' ' + why : ''}`] : [];
  if (b.id !== 'welcome') return [t(b.about), ...today];
  if (p) return p.today ? [who ? t('Welcome back, {name}. Today: {quest title}.', v) : t('Welcome back. Today: {quest title}.', v)] : [t('{n} of {all} done', { n: U.count(U.TASKS), all: U.TASKS.length })];
  return [t('Hi, I’m Imi. I help people settle in.'), t('Tell me a little and I’ll build your plan, step by step. You can skip any question.'), t('I never ask about your immigration status, and your answers stay on this device.')];
};
const helper = b => b.helper.name || esc(t(b.helper.role));
let line = -1, now = null;
const sheet = b => {
  const all = lines(b, plan()), last = line === all.length - 1, ask = last && b.id === 'welcome' && !ANSWERS.done();
  return `<section class="sheet" id="sheet" role="dialog" aria-labelledby="sheet-who" aria-describedby="sheet-words"><img src="${b.helper.portrait}" alt="" width="72" height="72"><div class="sheet-text"><p class="sheet-who" id="sheet-who">${helper(b)}</p><p id="sheet-words" aria-live="polite">${all[line]}</p></div><div class="sheet-buttons">${ask ? `<a class="btn" id="sheet-next" href="${URLS.ask}">${t('Let’s go')}</a>` : `<button type="button" class="btn" id="sheet-next" data-do="town-next">${last ? t('Close') : t('Next')}</button>`}${last && !ask ? '' : `<button type="button" class="link" id="sheet-skip" data-do="town-skip">${t('Skip')}</button>`}</div></section>`;
};
const room = b => {
  const p = plan();
  return `<section class="room-page"><div class="in room-bar"><a class="town-button" id="leave" href="${URLS.town}">${BACK}${t('Back to town')}</a>${toggle()}</div>
<div class="in room-grid"><div class="room-side"><h1 id="page-title" tabindex="-1">${name(b)}</h1><div class="room-pic"><img src="assets/town/room-${b.id}.png" alt=""><button type="button" class="helper is-${b.id}" id="helper" data-do="town-talk" aria-label="${helper(b)}"><i style="background-image:url(assets/town/${b.id === 'welcome' ? 'imi' : `helper-${b.id}`}.png)"></i><svg viewBox="0 0 28 24" width="28" height="24" aria-hidden="true"><path d="M2 2h24v15H16l-5 5v-5H2z" fill="#fff" stroke="#12294f" stroke-width="2" stroke-linejoin="round"/><path d="M8 9.5h.01M14 9.5h.01M20 9.5h.01" stroke="#1857a4" stroke-width="3" stroke-linecap="round"/></svg></button><i class="room-you"></i></div></div>
<div class="board"><h2 id="board" tabindex="-1">${t('Steps')}</h2>${quests(b, p)}${links(b)}</div></div>${line >= 0 ? sheet(b) : ''}</section>`;
};
/* Opens a room. The helper speaks the first time. After that, a tap on the helper starts the talk again. */
const enter = b => { const met = tab.met || []; now = b; line = met.includes(b.id) ? -1 : 0; remember({ at: b.id, met: [...new Set([...met, b.id])] }); };
const entered = () => {
  document.getElementById(line >= 0 ? 'sheet-next' : 'page-title').focus({ preventScroll: true });
  if (now.id === 'welcome' && !U.calm()) document.querySelector('.helper').classList.add('is-waving');
};
const say = n => {
  const was = document.getElementById('sheet'), all = lines(now, plan()); line = n < all.length ? n : -1;
  if (line < 0) { was?.remove(); document.getElementById('board').focus({ preventScroll: true }); return; }
  if (was) was.outerHTML = sheet(now); else document.querySelector('.room-page').insertAdjacentHTML('beforeend', sheet(now));
  document.getElementById('sheet-next').focus({ preventScroll: true });
};
/* Escape first closes the talk. True when there was one. */
const hush = () => { const on = line >= 0; if (on) say(99); return on; };
U.act['town-next'] = () => say(line + 1);
U.act['town-skip'] = () => say(99);
U.act['town-talk'] = () => say(0);

/* ---------- List view ---------- */
const list = () => {
  const p = plan(), n = b => p?.at(b) || 0;
  return `<section class="list-top"><div class="in"><div class="list-head"><h1 id="page-title" tabindex="-1">${t('The Town')}</h1>${toggle()}</div>${top(p, URLS.ask)}</div></section>
<div class="in list-page">${TOWN.buildings.map(b => `<section class="list-place" id="${b.id}" aria-labelledby="name-${b.id}"><div class="list-what"><img src="assets/town/building-${b.id}.png" alt="" width="168" height="120"><h2 id="name-${b.id}" tabindex="-1">${name(b)}</h2>${b.about ? `<p>${esc(t(b.about))}</p>` : ''}${links(b)}</div><div>${quests(b, p)}</div></section>`).join('')}</div>`;
};
window.ROOMS = { plan, stamps, top, toggle, name, title, tab: () => tab, remember, room, enter, entered, hush, list };
});
