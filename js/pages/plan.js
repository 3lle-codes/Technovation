/* My Plan. plan.html is the plan, plan.html#all is all 27 tasks. The order comes from js/planner.js. */
Imminent.run(() => {
'use strict';
const { esc, t, rich, S, URLS } = U;
const hash = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ''; } };
/* “Skip to content” adds #main to the address: that must not change the tab. */
const isAll = h => h === 'all' || ['personal', 'personal-tasks', 'own-new'].includes(h) || h.startsWith('task-personal-');
let all = isAll(hash());
/* Someone who comes straight from Imi's questions gets “here's your plan”. Everyone else gets “Welcome back”. */
const fresh = (() => { try { return new URL(document.referrer).pathname.endsWith('/' + URLS.ask) || new URL(document.referrer).searchParams.has('reveal'); } catch { return false; } })();
const finished = id => U.finished({ id }), quest = id => QUESTS.get(id), title = id => esc(QUESTS.title(id)), place = id => esc(TOWN.label(TOWN.of(id)));
const time = id => { const [a, b] = quest(id).minutes; return a === b ? t('About {n} minutes', { n: a }) : t('About {a} to {b} minutes', { a, b }); };
/* The town or city for the title. A ZIP code is not shown: only its city, when the place box gives one. */
const city = p => !p || p.kind === 'unknown' ? '' : p.kind === 'zip' ? !p.county ? '' : (/·\s*([^,]+)/.exec(p.label) || [])[1] || '' : /^\d/.test(p.name) ? '' : p.name;
const heading = a => { const v = { name: esc(a.name), city: esc(city(a.place)) }; return a.name ? v.city ? t('{name}’s plan for settling in {city}', v) : t('{name}’s plan', v) : v.city ? t('Your plan for settling in {city}', v) : t('Your plan'); };
const greeting = (a, p) => {
  if (!p.today) return '';
  const [x, y] = quest(p.today).minutes, v = { name: esc(a.name), n: x, a: x, b: y, 'quest title': title(p.today) };
  if (!fresh && !PLANLINK.came()) return a.name ? t('Welcome back, {name}. Today: {quest title}.', v) : t('Welcome back. Today: {quest title}.', v);
  if (x === y) return a.name ? t('{name}, here’s your plan. Start with step 1. It takes about {n} minutes.', v) : t('Here’s your plan. Start with step 1. It takes about {n} minutes.', v);
  return a.name ? t('{name}, here’s your plan. Start with step 1. It takes about {a} to {b} minutes.', v) : t('Here’s your plan. Start with step 1. It takes about {a} to {b} minutes.', v);
};
const imi = words => `<div class="plan-imi"><img src="assets/town/portrait-welcome.png" alt="Imi" width="72" height="72" data-art><div class="says"><p>${words}</p></div></div>`;
const top = (h1, line, words) => `<section class="plan-top"><div class="in">${words ? imi(words) : ''}<h1 id="page-title" tabindex="-1">${h1}</h1>${line ? `<p class="plan-made">${line}</p>` : ''}
<nav class="tabs" aria-label="${t('My Plan')}"><a href="${URLS.plan}" id="tab-plan" ${all ? '' : 'aria-current="page"'}>${t('Plan')}</a><a href="${URLS.plan}#all" id="tab-all" ${all ? 'aria-current="page"' : ''}>${t('All steps')}</a></nav></div></section>`;

/* ---------- The plan ---------- */
const row = (id, n, p) => { const why = PLANNER.reason(p.reasons[id]), done = finished(id); return `<li class="${done ? 'is-done' : ''}"><span class="step-n" aria-hidden="true">${done ? U.icon(U.status({ id })) : n}</span><div class="step-what"><a href="${QUESTS.url(id)}">${title(id)}</a>${done ? `<span class="vh"> ${U.STATUS[U.status({ id })]}</span>` : ''}${why && !done ? `<p>${why}</p>` : ''}</div><p class="step-side"><b>${place(id)}</b><span>${time(id)}</span></p>${U.statusMenu(U.taskById(id))}</li>`; };
const steps = (list, from, p) => `<ol class="steps">${list.map((id, i) => row(id, from + i, p)).join('')}</ol>`;
const part = (id, name, list, from, p) => list.length ? `<section id="${id}"><h2>${name}</h2>${steps(list, from, p)}</section>` : '';
const today = p => {
  const id = p.today; if (!id) return `<section class="today" id="today"><h2>${t('{n} of {all} done', { n: p.done.length, all: p.all.length })}</h2><a class="btn" id="start" href="${URLS.plan}#all">${t('All steps')}</a></section>`;
  const why = PLANNER.reason(p.reasons[id]);
  return `<section class="today" id="today"><p class="today-where">${place(id)}</p><h2>${t('Today: {quest title}', { 'quest title': title(id) })}</h2><p>${time(id)}</p>${why ? `<p>${why}</p>` : ''}<a class="btn" id="start" href="${QUESTS.url(id)}">${t('Start')}</a></section>`;
};
/* A small picture of the town. The number on a building is the first step there. It walks there in the town. */
const town = p => {
  const list = [p.today, ...p.week, ...p.month].filter(Boolean), pc = (n, of) => (n / of * 100).toFixed(2) + '%', box = ([x, y, w, h]) => `left:${pc(x * TOWN.TILE, TOWN.width)};top:${pc(y * TOWN.TILE, TOWN.height)};width:${pc(w * TOWN.TILE, TOWN.width)};height:${pc(h * TOWN.TILE, TOWN.height)}`;
  return `<section class="mini"><h2>${t('Town map')}</h2><div class="mini-town">${TOWN.roads.map(([x, y, w, h]) => w > h ? [x, y + .4, w + .4, 1.2] : [x + .4, y - 1, 1.2, h + 2]).map(r => `<i style="${box(r)}"></i>`).join('')}${TOWN.buildings.map(b => {
    const i = list.findIndex(id => TOWN.of(id) === b), house = `<img src="assets/town/building-${b.id}.png" alt="" data-art>`, at = box([b.tile.x, b.tile.y, TOWN.WIDE, TOWN.HIGH]), n = i + 1;
    return i < 0 ? `<span class="mini-house is-dim" style="${at}">${house}</span>` : `<a class="mini-house" style="${at}" href="${URLS.town}?walk=${b.id}" aria-label="${t('Step {k}: {step title}. {building}', { k: n, 'step title': title(list[i]), building: esc(TOWN.label(b)) })}">${house}<b>${n}</b></a>`;
  }).join('')}</div></section>`;
};
/* What we know for this county. It changes with the place. */
const local = a => {
  const p = a.place, c = p?.county || '', line = c && HELPLINES.counties.find(x => x.counties.includes(c));
  if (p?.kind === 'outside') return `<section id="local"><h2>${esc(p.name)}</h2><p>${t('We don’t have local listings for {place} yet. Call 211 for local help.', { place: esc(p.name) })}</p><p><a class="btn quiet" href="tel:211">${t('Call 211')}</a></p></section>`;
  return `<section id="local"><h2>${t('Help lines by county')}</h2>${line ? `<p><b>${esc(c)} County</b></p>` : ''}<p>${(line || HELPLINES.counties[0]).text}</p><p><a class="go" href="${URLS.lines}">${t('More help lines for your county')}</a></p></section>`;
};
/* The browser puts the site on the home screen, so the words fit every browser. Only for a kept plan: another one is not in the new icon. */
const install = () => U.isKept() && !matchMedia('(display-mode: standalone)').matches ? U.more('install', t('Add Imminent to your home screen'), `<p>${t('Open your browser’s menu or Share button. Choose “Add to Home Screen” or “Install”.')}</p><p>${t('On some phones, the new icon opens without your plan. Then answer Imi’s questions again there.')}</p>`) : '';
const book = () => `<section id="book"><h2>${t('Journey Book')}</h2><a class="book-card" href="${URLS.book}"><img src="assets/town/stamp.png" alt="" width="64" height="64"><span><b>${t('{n} of {all} done', { n: STAMPS.count(), all: STAMPS.total() })}</b><span>${t('Open my Journey Book')}</span></span></a></section>`;
const keep = p => `<section id="keep-plan"><h2>${t('Keep this plan')}</h2>${U.isKept() ? `<p>${rich('Your progress is saved on this device. [See or delete it](profile.html)')}</p>` : `<p>${t('Do this only on your own phone or computer. If you don’t, your plan is erased when you close the tab.')}</p>`}<div class="keep-buttons">${U.isKept() ? '' : `<button type="button" class="btn" id="keep" data-do="keep">${t('Keep on this device')}</button>`}<button type="button" class="btn quiet" id="print" data-do="print">${t('Print or save as PDF')}</button><div id="keep-more">${REMINDERS.part(p)}${PLANLINK.part()}</div></div><p><a class="go" id="change" href="${URLS.ask}">${t('Change my answers')}</a></p>${install()}</section>`;
const planView = () => {
  const a = ANSWERS.get(), p = PLANNER.plan(a, finished), made = a.madeAt && new Date(a.madeAt), c = a.place?.county || '';
  const first = { week: t('Your first 30 days'), month: t('Your first 30 days'), half: t('Your next 3 months'), more: t('Your next 3 months') }[a.arrived];
  const date = made && !isNaN(made) ? t('Made on {date}', { date: made.toLocaleDateString(Imminent.locale, { month: 'long', day: 'numeric', year: 'numeric' }) }) : '';
  return `${top(heading(a), [first, date].filter(Boolean).map(x => `<span>${x}</span>`).join(''), greeting(a, p))}<div class="in plan-page"><div class="plan-main">${PLANLINK.note()}
${today(p)}${p.helpToday ? `<section class="help-today" id="help-today">${HELPLINES.today(c).map(x => `<p>${x}</p>`).join('')}</section>` : ''}
${MISSION.card()}
${part('week', t('This week'), p.week, 2, p)}<div class="only-narrow">${town(p)}</div>${part('month', t('This month'), p.month, 5, p)}
${p.later.length ? `<section>${U.more('later', t('Next 3 months'), steps(p.later, 9, p))}</section>` : ''}${p.done.length ? `<section id="done"><h2>${t('Done')}</h2>${steps(p.done, 0, p)}</section>` : ''}</div>
<div class="plan-side"><div class="only-wide">${town(p)}</div>${book()}${keep(p)}${local(a)}</div></div>`;
};
/* Nobody has answered yet. */
const noPlan = () => `${top(t('Just arrived? Let’s build your plan.'), '', '')}<div class="in plan-none">${PLANLINK.note()}<p class="lead">${t('Imi asks a few questions, then gives you a step-by-step plan for your first 30 days. It’s free. You don’t need an account. We never ask about your immigration status.')}</p><p><a class="btn" id="meet" href="${URLS.ask}">${t('Meet Imi')}</a></p></div>`;

/* ---------- All steps ---------- */
const notes = x => `<label class="vh" for="notes-${esc(x.id)}">${t('Your notes for {task}', { task: esc(x.title) })}</label><textarea id="notes-${esc(x.id)}" data-notes="${esc(x.id)}" rows="4" maxlength="1200">${esc(S.journey[x.id]?.notes || '')}</textarea><p class="help">${t('Don’t write case or document numbers.')}</p>`;
const own = x => `<li class="own"><div class="floor">${U.statusMenu(x)}<details class="more" id="task-${esc(x.id)}"><summary>${esc(x.title)}</summary><div>${x.what && x.what !== x.title ? `<p>${esc(x.what)}</p>` : ''}${notes(x)}<button type="button" class="link" data-do="own-delete" data-value="${esc(x.id)}">${t('Delete this task')}</button></div></details></div></li>`;
const line = (x, next) => `<li class="${x === next ? 'is-next' : ''}">${U.statusMenu(x)}<a href="${QUESTS.url(x.id)}">${esc(x.title)}<small>${x === next ? `<b>${t('Next')}</b> · ` : ''}<span class="${{ 'not-started': 'to-do', 'in-progress': 'doing' }[U.status(x)] || ''}">${U.STATUS[U.status(x)]}</span></small></a></li>`;
const allView = () => {
  const next = U.nextTask();
  return `${top(t('All steps'), t('{n} of {all} done', { n: U.count(U.TASKS), all: U.TASKS.length }), '')}<div class="in plan-page"><div class="plan-main">${DATA.stages.map((s, i) => { const l = U.stageTasks(i); return `<section class="stage-part"><div class="stage-head"><h2>${esc(s.title)}</h2><span>${t('{n} of {all} done', { n: U.count(l), all: l.length })}</span></div><ul class="floors">${l.map(x => line(x, next)).join('')}</ul></section>`; }).join('')}</div>
<div class="plan-side"><section id="personal"><h2 id="own-title" tabindex="-1">${t('Your own tasks')}</h2><p>${t('Add anything you want to remember, like an appointment or a paper to bring.')}</p>${S.customTasks.length ? `<ul class="floors">${S.customTasks.map(own).join('')}</ul>` : ''}<form data-form="own" class="one-line"><label for="own-new">${t('Add a task')}</label><div><input id="own-new" name="title" maxlength="100" required autocomplete="off"><button type="submit" class="btn quiet">${t('Add')}</button></div></form></section>${U.keepBar()}</div></div>`;
};

U.act.print = () => print();
U.act['own-delete'] = b => { const x = S.customTasks.find(y => y.id === b.dataset.value); if (!x || !confirm(t('Delete “{task}” and its notes?', { task: x.title }))) return; S.customTasks = S.customTasks.filter(y => y !== x); delete S.journey[x.id]; U.save(); U.draw('own-title'); U.toast(t('Task deleted.')); };
U.forms.own = d => { const name = d.title.trim(); if (!name) return; const id = 'personal-' + Date.now().toString(36); S.customTasks.push({ id, title: name, what: name, custom: true }); U.setStatus(id, 'not-started'); U.save(); U.draw('own-new'); U.toast(t('Added: {task}', { task: name })); };
document.addEventListener('input', ev => { const id = ev.target.dataset.notes; if (id) { S.journey[id] = { status: 'not-started', date: '', ...S.journey[id], notes: ev.target.value }; U.save(); } });
document.addEventListener('error', ev => { if (ev.target.matches?.('img[data-art]')) ev.target.classList.add('is-missing'); }, true);
/* The tab “Plan” takes #all out of the address without loading the page again. */
const turn = () => { document.getElementById('main').innerHTML = ''; U.draw(); scrollTo(0, 0); document.getElementById(all ? 'tab-all' : 'tab-plan').focus({ preventScroll: true }); };
document.addEventListener('click', ev => { if (!ev.target.closest('#tab-plan') || ev.ctrlKey || ev.metaKey || ev.shiftKey) return; ev.preventDefault(); if (all) { history.pushState(null, '', location.pathname + location.search); all = false; turn(); } });
const moved = () => { if (hash() === 'main') return; const now = isAll(hash()); if (now !== all) { all = now; turn(); } };
addEventListener('hashchange', moved); addEventListener('popstate', moved);
/* The printed page shows every step. */
let shut = false;
addEventListener('beforeprint', () => { const d = document.getElementById('later'); shut = d && !d.open; if (d) d.open = true; });
addEventListener('afterprint', () => { if (shut) document.getElementById('later').open = false; });
U.start(() => PLANLINK.ask() || (all ? allView() : ANSWERS.done() ? planView() : noPlan()));
/* A page the browser kept in memory can show an old day or old stamps. */
addEventListener('pageshow', ev => { if (ev.persisted) location.reload(); });
/* An old link to one of the person's own tasks opens it. */
if (hash().startsWith('task-personal-')) { const el = document.getElementById(hash()); if (el) { el.open = true; el.querySelector('summary').focus({ preventScroll: true }); el.scrollIntoView(); } }
});
