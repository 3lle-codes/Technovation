/* The street: seven buildings and a person who walks between them. It is used on Home and at the top of My Journey.
   Every building is a normal link, so nobody has to walk. Walking is a layer on top: left and right only.
   One press walks to the next door. A tap on a building walks there and opens a small card. */
Imminent.run(() => {
'use strict';
const { esc, t, TASKS } = U;
const PLACES = [
  { name: t('Start here'), line: t('Answer Imi’s questions and get your plan.'), url: U.URLS.timeline, art: () => ART.start() },
  ...[t('Find services near you and learn the basics.'), t('Find real legal help and avoid scams.'), t('Housing, money and getting around.'), t('School for children and English classes.'), t('Resumes, interviews and your rights at work.'), t('Meet people, groups and events near you.')]
    .map((line, i) => ({ name: DATA.stages[i].short, line, url: `journey.html#stage-${DATA.stages[i].id}`, art: () => ART.place(i), stage: i }))
];
const LAST = PLACES.length - 1;
/* The person stands at “Start here” on a first visit, and later at the building of the next step. */
const home = () => { const next = U.nextTask(), begun = U.S.plan || TASKS.some(x => U.status(x) !== 'not-started'); return !begun ? { at: 0, hint: t('Start here to build your journey.') } : next ? { at: next.s + 1, hint: t('Next step: {step title}', { 'step title': esc(next.title) }) } : { at: LAST, hint: '' }; };
U.street = (strip = false) => {
  const { at, hint } = home(), begun = TASKS.some(x => U.status(x) !== 'not-started');
  return `<div class="street ${strip ? 'strip' : ''} ${begun ? 'begun' : ''}" id="street" role="group" tabindex="-1" aria-label="${t('Street')}" data-at="${at}" style="--at:${at}"><div class="walkway"><div class="line"><ol role="list">${PLACES.map((p, i) => {
    const l = i ? U.stageTasks(p.stage) : [];
    return `<li class="${i === at ? 'near' : ''}"><a href="${p.url}" data-door="${i}">${p.art()}<span class="sidewalk"><b>${esc(p.name)}</b>${begun && i ? `<span>${t('{n} of {all} done', { n: U.count(l), all: l.length })}</span>` : ''}</span></a></li>`;
  }).join('')}</ol><div class="walker" aria-hidden="true"><span class="tag">${t('You')}</span><span class="body">${ART.person}</span></div></div></div><p class="street-line" data-hint="${esc(hint)}">${hint}</p><p class="vh" id="street-says" role="status"></p><div class="door-card" id="door-card" role="dialog" aria-labelledby="door-name" aria-describedby="door-line" hidden></div></div>`;
};
/* The same seven places as plain links. It opens under the street. */
U.places = () => `<details class="places" id="places"><summary>${t('Skip the walk and see the list of places')}</summary><ul class="links one">${PLACES.map(p => `<li><div><a href="${p.url}">${esc(p.name)}</a><p>${p.line}</p></div></li>`).join('')}</ul></details>`;

/* ---------- Walking ---------- */
const STEP = 800, TAP = 1200;                       /* milliseconds: from one door to the next, and the longest walk after a tap */
let timer = 0, walking = false, opener = null;
const el = () => document.getElementById('street');
const now = s => { const line = s.querySelector('.line'), w = s.querySelector('.walker'); return (parseFloat(getComputedStyle(w).left) / line.clientWidth) * PLACES.length - parseFloat(getComputedStyle(s).getPropertyValue('--foot')); };
/* On a phone the street is wider than the screen: keep the person in view. */
const follow = (s, at, quick) => { const way = s.querySelector('.walkway'), one = s.querySelector('.line').clientWidth / PLACES.length; if (way.scrollWidth > way.clientWidth) way.scrollTo({ left: (at + .5) * one - way.clientWidth / 2, behavior: quick || U.calm() ? 'auto' : 'smooth' }); };
const nearest = at => { const i = Math.min(LAST, Math.max(0, Math.round(at))); return Math.abs(at - i) <= .4 ? i : -1; };
const mark = (s, i) => s.querySelectorAll('li').forEach((li, k) => li.classList.toggle('near', k === i));
/* how: 'keys' shows and says the door prompt. 'door' opens the card. '' only walks. */
const walk = (to, how) => {
  const s = el(), from = now(s), far = Math.abs(to - from), ms = U.calm() ? 0 : how === 'keys' ? far * STEP : Math.min(TAP, far * STEP), line = s.querySelector('.street-line');
  close(false); clearTimeout(timer); s.dataset.at = to; walking = ms > 0; mark(s, -1); line.innerHTML = '';
  s.style.setProperty('--ms', ms + 'ms'); s.style.setProperty('--at', to); s.classList.toggle('is-walking', walking); s.classList.toggle('is-left', to < from); follow(s, to);
  const arrive = () => {
    walking = false; if (el() !== s) return; s.classList.remove('is-walking'); const i = nearest(to); mark(s, i); if (i < 0) return;
    if (how === 'door') return open(i);
    if (how === 'keys') { line.textContent = t('Press Enter to go in: {building}', { building: PLACES[i].name }); document.getElementById('street-says').textContent = t('{building}. {door card line} Press Enter to go in.', { building: PLACES[i].name, 'door card line': PLACES[i].line }); }
  };
  if (ms) timer = setTimeout(arrive, ms); else arrive();
};

/* ---------- The card at a door ---------- */
const card = () => document.getElementById('door-card');
const open = i => {
  const s = el(), c = card(), p = PLACES[i], li = s.querySelectorAll('li')[i].getBoundingClientRect(), box = s.getBoundingClientRect();
  c.innerHTML = `<h3 id="door-name">${esc(p.name)}</h3><p id="door-line">${p.line}</p><div class="actions"><a class="btn quiet" id="door-in" href="${p.url}">${t('Go in')}</a><button type="button" class="link" id="door-out">${t('Not now')}</button></div>`;
  c.hidden = false; const w = c.offsetWidth; c.style.left = Math.max(12, Math.min(box.width - w - 12, li.left - box.left + li.width / 2 - w / 2)) + 'px';
  document.getElementById('door-in').focus({ preventScroll: true });
};
const close = back => { const c = card(); if (!c || c.hidden) return; c.hidden = true; if (back) (opener?.isConnected ? opener : el()).focus({ preventScroll: true }); };

document.addEventListener('click', ev => {
  const s = el(); if (!s) return;
  if (ev.target.closest('#door-out')) return close(true);
  if (ev.target.closest('.door-card')) return;
  const a = ev.target.closest('[data-door]');
  /* Ctrl, Shift or Command and a click still opens the link in a new tab or window. */
  if (a) { if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey || ev.button) return; ev.preventDefault(); opener = a; return walk(+a.dataset.door, 'door'); }
  close(false);
  const way = ev.target.closest('.walkway'); if (!way) return;
  const line = s.querySelector('.line').getBoundingClientRect(), at = (ev.clientX - line.left) / line.width * PLACES.length - .5; s.focus({ preventScroll: true }); walk(Math.min(LAST, Math.max(0, at)), '');
});
document.addEventListener('keydown', ev => {
  const s = el(); if (!s || ev.ctrlKey || ev.metaKey || ev.altKey || document.getElementById('menu').open) return;
  const active = document.activeElement, inside = s.contains(active), box = s.getBoundingClientRect(), free = [document.body, document.getElementById('main')].includes(active) && box.top < innerHeight && box.bottom > 0;
  if (ev.key === 'Escape' && !card().hidden) { ev.preventDefault(); return close(true); }
  if (ev.key === 'Enter' && active === s && !walking) { const i = nearest(+s.dataset.at); if (i >= 0) { ev.preventDefault(); opener = s; open(i); } return; }
  /* Arrows also work before anything has the focus. A and D work only inside the street. */
  const way = { ArrowRight: 1, ArrowLeft: -1, ...(inside ? { d: 1, D: 1, a: -1, A: -1 } : {}) }[ev.key]; if (!way || !(inside || free)) return;
  ev.preventDefault(); if (ev.repeat && walking) return;
  const at = +s.dataset.at, to = Math.min(LAST, Math.max(0, way > 0 ? Math.floor(at + .01) + 1 : Math.ceil(at - .01) - 1)); s.focus({ preventScroll: true }); if (to !== at) walk(to, 'keys');
});
/* After a page is drawn: show the part of the street where the person stands. */
document.addEventListener('drawn', () => { clearTimeout(timer); walking = false; const s = el(); if (s) follow(s, +s.dataset.at, true); });
});
