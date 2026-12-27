/* My Plan: today first, then this week, then this month. The order comes from js/planner.js. All 26 tasks are in journey.html. */
Imminent.run(() => {
'use strict';
const { esc, t, rich, S, URLS } = U;
const hash = U.hash;
/* All steps and the person's own tasks moved to journey.html. Old links still work. */
if (/^(all|personal|personal-tasks|own-new|task-personal-.*)$/.test(hash())) { location.replace(URLS.all + location.search + (hash() === 'all' ? '' : '#' + hash())); return; }
const finished = id => U.finished({ id }), quest = id => QUESTS.get(id), title = id => esc(QUESTS.title(id)), place = id => esc(TOWN.label(TOWN.of(id)));
const time = id => { const [a, b] = quest(id).minutes; return a === b ? t('About {n} minutes', { n: a }) : t('About {a} to {b} minutes', { a, b }); };
/* The town or city for the title. A ZIP code is not shown: only its city, when the place box gives one. */
const city = p => !p || p.kind === 'unknown' ? '' : p.kind === 'zip' ? !p.county ? '' : (/·\s*([^,]+)/.exec(p.label) || [])[1] || '' : /^\d/.test(p.name) ? '' : p.name;
const heading = a => { const v = { name: esc(a.name), city: esc(city(a.place)) }; return a.name ? v.city ? t('{name}’s plan for settling in {city}', v) : t('{name}’s plan', v) : v.city ? t('Your plan for settling in {city}', v) : t('Your plan'); };
const top = (h1, line) => `<section class="plan-top"><div class="in"><h1 id="page-title" tabindex="-1">${h1}</h1>${line ? `<p class="plan-made">${line}</p>` : ''}</div></section>`;

/* ---------- The plan ---------- */
const row = (id, n, p) => { const why = PLANNER.reason(p.reasons[id]), done = finished(id); return `<li class="${done ? 'is-done' : ''}"><span class="step-n" aria-hidden="true">${done ? U.icon(U.status({ id })) : n}</span><div class="step-what"><a href="${QUESTS.url(id)}">${title(id)}</a>${done ? `<span class="vh"> ${U.STATUS[U.status({ id })]}</span>` : ''}${why && !done ? `<p>${why}</p>` : ''}</div><p class="step-side"><b>${place(id)}</b><span>${time(id)}</span></p>${U.statusMenu(U.taskById(id))}</li>`; };
const steps = (list, from, p) => `<ol class="steps">${list.map((id, i) => row(id, from + i, p)).join('')}</ol>`;
/* Closed at first, so that Today is the one thing to do. */
const part = (id, name, list, from, p) => list.length ? U.more(id, `<span>${name}<small>${list.length === 1 ? t('1 step') : t('{n} steps', { n: list.length })}</small></span>`, steps(list, from, p)) : '';
const today = p => {
  const id = p.today; if (!id) return `<section class="today" id="today"><h2>${t('{n} of {all} done', { n: U.count(U.TASKS), all: U.TASKS.length })}</h2><a class="btn" id="start" href="${URLS.all}">${t('All steps')}</a></section>`;
  const why = PLANNER.reason(p.reasons[id]);
  return `<section class="today" id="today"><p class="today-where">${place(id)}</p><h2>${t('Today: {quest title}', { 'quest title': title(id) })}</h2><p>${time(id)}</p>${why ? `<p>${why}</p>` : ''}<a class="btn" id="start" href="${QUESTS.url(id)}">${t('Start')}</a></section>`;
};
/* A small picture of the town. The number on a building is the first step there. It walks there in the town. */
const town = p => {
  const list = [p.today, ...p.week, ...p.month].filter(Boolean), pc = (n, of) => (n / of * 100).toFixed(2) + '%', box = ([x, y, w, h]) => `left:${pc(x * TOWN.TILE, TOWN.width)};top:${pc(y * TOWN.TILE, TOWN.height)};width:${pc(w * TOWN.TILE, TOWN.width)};height:${pc(h * TOWN.TILE, TOWN.height)}`;
  return `<section class="mini"><h2>${t('Town map')}</h2><div class="mini-town">${TOWN.roads.map(([x, y, w, h]) => w > h ? [x, y + .4, w + .4, 1.2] : [x + .4, y - 1, 1.2, h + 2]).map(r => `<i style="${box(r)}"></i>`).join('')}${TOWN.buildings.map(b => {
    const i = list.findIndex(id => TOWN.of(id) === b), house = `<img src="assets/town/building-${b.id}.png" alt="" data-art>`, at = box([b.tile.x, b.tile.y, TOWN.WIDE, TOWN.HIGH]), n = i + 1;
    return i < 0 ? `<span class="mini-house ${p.today ? 'is-dim' : ''}" style="${at}">${house}</span>` : `<a class="mini-house" style="${at}" href="${URLS.town}?walk=${b.id}" aria-label="${t('Step {k}: {step title}. {building}', { k: n, 'step title': title(list[i]), building: esc(TOWN.label(b)) })}">${house}<b>${n}</b></a>`;
  }).join('')}</div></section>`;
};
/* What we know for this county. It changes with the place. */
const local = a => {
  const p = a.place, c = p?.county || '', line = c && HELPLINES.counties.find(x => x.counties.includes(c));
  if (p?.kind === 'outside') return U.more('local', t('Help lines'), `<h3>${esc(p.name)}</h3><p>${t('We don’t have local listings for {place} yet. Call 2-1-1 for local help.', { place: esc(p.name) })}</p><p><a class="btn quiet" href="tel:211">${t('Call 2-1-1')}</a></p>`);
  return U.more('local', t('Help lines'), `<p>${line ? `<b>${esc(c)} County.</b> ` : ''}${(line || HELPLINES.counties[0]).text}</p><p><a class="go" href="${URLS.lines}">${t('More help lines')}</a></p>`);
};
/* The browser puts the site on the home screen, so the words fit every browser. Only for a kept plan: another one is not in the new icon. */
const install = () => U.isKept() && !matchMedia('(display-mode: standalone)').matches ? U.more('install', t('Add Imminent to your home screen'), `<p>${t('Open your browser’s menu or Share button. Choose “Add to Home Screen” or “Install”.')}</p><p>${t('On some phones, the new icon opens without your plan. Then answer Imi’s questions again there.')}</p>`) : '';
const book = () => U.more('book', t('Journey Book'), `<a class="book-card" href="${URLS.book}"><img src="assets/town/stamp.png" alt="" width="64" height="64"><span><b>${t('{n} of {all} done', { n: STAMPS.count(), all: STAMPS.total() })}</b><span>${t('Open my Journey Book')}</span></span></a>`);
/* Open until the person has decided: this is the only place on the page that says what happens to the plan. */
const keep = p => U.more('keep-plan', t('Keep this plan'), `${U.isKept() ? `<p>${rich('Your progress is saved on this device. [See or delete it](profile.html)')}</p>` : `<p>${t('Do this only on your own phone or computer. If you don’t, your plan is erased when you close the tab.')}</p>`}<div class="keep-buttons">${U.isKept() ? '' : `<button type="button" class="btn quiet" id="keep" data-do="keep">${t('Keep on this device')}</button>`}<button type="button" class="btn quiet" id="print" data-do="print">${t('Print or save as PDF')}</button><div id="keep-more">${REMINDERS.part(p)}${PLANLINK.part()}</div></div><p><a class="go" id="change" href="${URLS.ask}">${t('Change my answers')}</a></p>${install()}`).replace('<details ', U.isKept() ? '<details ' : '<details open ');
const planView = () => {
  const a = ANSWERS.get(), p = PLANNER.plan(a, finished), made = a.madeAt && new Date(a.madeAt), c = a.place?.county || '';
  const first = { week: t('Your first 30 days'), month: t('Your first 30 days'), half: t('Your next 3 months'), more: t('Your next 3 months') }[a.arrived];
  const date = made && !isNaN(made) ? t('Made on {date}', { date: made.toLocaleDateString(Imminent.locale, { month: 'long', day: 'numeric', year: 'numeric' }) }) : '';
  return `${top(heading(a), [first, date].filter(Boolean).map(x => `<span>${x}</span>`).join(''))}<div class="in plan-page"><div class="plan-main">${PLANLINK.note()}
${p.helpToday ? `<section class="help-today" id="help-today">${HELPLINES.today(c).map(x => `<p>${x}</p>`).join('')}</section>` : ''}${today(p)}
${part('week', t('This week'), p.week, 2, p)}${part('month', t('This month'), p.month, 5, p)}${part('later', t('Next 3 months'), p.later, 9, p)}
${p.done.length ? `<section id="done"><h2>${t('Done')}</h2>${steps(p.done, 0, p)}</section>` : ''}<p><a class="go" id="all-steps" href="${URLS.all}">${t('All steps')}</a></p></div>
<div class="plan-side">${town(p)}</div>
<section class="plan-more" id="more"><h2>${t('More')}</h2>${MISSION.card()}${book()}${keep(p)}${local(a)}</section></div>`;
};
/* Nobody has answered yet. */
const noPlan = () => `${top(t('Just arrived? Let’s build your plan.'), t('Answer 12 short questions. Get a plan for your first 30 days.'))}<div class="in plan-none">${PLANLINK.note()}<p><a class="btn" id="meet" href="${URLS.ask}">${t('Meet Imi')}</a></p></div>`;

U.act.print = () => print();
document.addEventListener('error', ev => { if (ev.target.matches?.('img[data-art]')) ev.target.classList.add('is-missing'); }, true);
/* The printed page shows every step. */
let shut = [];
addEventListener('beforeprint', () => { shut = [...document.querySelectorAll('#week, #month, #later')].filter(d => !d.open); shut.forEach(d => { d.open = true; }); });
addEventListener('afterprint', () => { shut.forEach(d => { d.open = false; }); shut = []; });
U.start(() => PLANLINK.ask() || (ANSWERS.done() ? planView() : noPlan()));
/* A page the browser kept in memory can show an old day or old stamps. */
addEventListener('pageshow', ev => { if (ev.persisted) location.reload(); });
});
