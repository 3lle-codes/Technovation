/* All steps, one screen at a time. The address decides what is open:
   journey.html                             six groups of tasks, and the person's own tasks (#personal)
   journey.html#stage-housing-daily-life    the tasks of one group (#stage-3 works too)
   journey.html#task-banking                one task. #say-banking opens the words to say */
Imminent.run(() => {
'use strict';
const { esc, S } = U, tr = U.t, rich = U.rich;
const hash = U.hash;
/* What the address asks for. "Skip to content" adds #main to the address: that must not change the page. */
let place = hash() === 'main' ? '' : hash();
/* The questions moved to their own page. Old links still work. */
const toQuestions = () => { if (place === 'plan') location.replace(U.URLS.ask + location.search); return place === 'plan'; };
if (toQuestions()) return;
const isOwn = h => ['personal', 'personal-tasks', 'own-new'].includes(h) || h.startsWith('task-personal-');
const stageOf = h => { if (!h.startsWith('stage-')) return -1; const id = h.slice(6); return /^\d+$/.test(id) ? U.stageTasks(id - 1).length ? id - 1 : -1 : DATA.stages.findIndex(x => x.id === id); };
const screen = () => !place || place === 'all' || isOwn(place) ? 'all' : stageOf(place) >= 0 ? 'stage' : 'task';
/* Imi's questions replaced this task. */
if (place === 'task-first-steps') { location.replace(U.URLS.ask + location.search); return; }
if (new URLSearchParams(location.search).has('look') && !place) { location.replace(U.URLS.town + location.search); return; }
/* A task opened in a room of the town (?from=town) goes back to that room. */
const fromTown = new URLSearchParams(location.search).get('from') === 'town', taskUrl = x => fromTown ? QUESTS.fromTown(x.id) : U.taskUrl(x), townDoor = id => `${U.URLS.town}#${TOWN.of(id).id}`;
/* The open task stays open until the address changes, also after it is finished. */
let shown = {}, going = '';
const openTask = () => { if (shown.h !== place) shown = { h: place, task: pickTask() }; return shown.task; };
const pickTask = () => {
  const h = place, t = U.taskById(h.replace(/^(task|say)-/, '')); if (t) return t;
  return U.nextTask() || U.TASKS[0];
};
/* A task with a new quest page opens there. Old links and bookmarks still work. */
const toQuest = () => { if (screen() !== 'task') return false; const { id } = pickTask(); if (!QUESTS.isOpen(id)) return false; const to = new URL(fromTown ? QUESTS.fromTown(id) : QUESTS.url(id), location.href), lang = new URLSearchParams(location.search).get('lang'); if (lang) to.searchParams.set('lang', lang); location.replace(to.href); return true; };
if (toQuest()) return;
/* One step at a time. */
let at = { task: '', step: 0 };
const stepper = t => {
  const done = S.steps[t.id] || [], n = t.how.length, isDone = U.status(t) === 'completed', next = U.after(U.taskById(t.id));
  if (at.task !== t.id) { const k = t.how.findIndex((_, i) => !done[i]); at = { task: t.id, step: isDone || k < 0 ? n : k }; }
  const k = at.step;
  /* One part of the bar for each step: finished, now, or later. */
  const bar = `<div class="bar" aria-hidden="true">${t.how.map((_, i) => `<i class="${isDone || done[i] ? 'done' : i === k ? 'now' : ''}"></i>`).join('')}</div>`;
  if (k >= n) return `<p class="step-count">${tr('All {n} steps', { n })}</p>${bar}${isDone ? `<div class="stamped"><img src="assets/town/stamp.png" alt="" width="96" height="96" data-stamp="${t.id}"><div><h2 class="step-now">${tr('You finished this task.')}</h2><a href="${U.URLS.book}#${TOWN.of(t.id).id}">${tr('Open my Journey Book')}</a></div></div>` : `<h2 class="step-now">${tr('That was the last step.')}</h2>`}<div class="actions">${going === t.id ? '' : isDone
    ? `${next ? `<a class="btn" id="next-task" href="${taskUrl(next)}">${tr('Next: {task}', { task: esc(next.title) })}</a>` : ''}<button type="button" class="link" id="undo" data-do="status" data-task="${t.id}" data-value="in-progress" data-return="finish">${tr('Not done yet')}</button>${ANSWERS.done() ? `<a class="back-plan" href="${U.URLS.plan}">${tr('Back to My Plan')}</a>` : ''}`
    : `<button type="button" class="btn" id="finish" data-do="status" data-task="${t.id}" data-value="completed" data-return="next-task">${tr('Mark this task done')}</button>`}${going === t.id ? '' : `<button type="button" class="link" id="again" data-do="step-go" data-value="0">${tr('See the steps again')}</button>`}</div>`;
  return `<p class="step-count">${tr('Step {k} of {n}', { k: k + 1, n })}</p>${bar}<h2 class="step-now ${t.how[k].length > 90 ? 'is-long' : ''}">${U.mark(esc(t.how[k]))}</h2><div class="actions"><button type="button" class="btn" id="step-next" data-do="step-done" data-task="${t.id}" data-value="${k}">${done[k] ? tr('Next step') : tr('I did this')}</button>${k ? `<button type="button" class="link" id="step-back" data-do="step-go" data-value="${k - 1}">${tr('Back')}</button>` : ''}${done[k] ? '' : `<button type="button" class="link" id="step-skip" data-do="step-go" data-value="${k + 1}">${tr('Not now, show the next one')}</button>`}</div>`;
};
const notes = t => `<label class="vh" for="notes-${esc(t.id)}">${tr('Your notes for {task}', { task: esc(t.title) })}</label><textarea id="notes-${esc(t.id)}" data-notes="${esc(t.id)}" rows="4" maxlength="1200">${esc(S.journey[t.id]?.notes || '')}</textarea><p class="help">${tr('Don’t write case or document numbers.')}</p>`;
const inside = { 'english-learning': ['language.html', tr('Learn English: try a lesson')], 'interview-preparation': ['language.html#job-interviews', tr('Learn English: job interviews')], 'job-applications': ['language.html#job-interviews', tr('Learn English: job interviews')], 'find-legal-help': [U.URLS.find + '#legal', tr('Legal help around Sacramento')], 'employment-resources': [U.URLS.find + '#jobs', tr('Job help around Sacramento')], 'community-education': [U.URLS.find + '#english', tr('English classes around Sacramento')], 'cultural-communities': [U.URLS.find + '#culture', tr('Culture groups around Sacramento')], 'community-organizations': [U.URLS.find + '', tr('Groups around Sacramento')], 'same-language-community': [U.URLS.find + '#roots', tr('Groups around Sacramento')], 'local-events': [U.URLS.find + '#neighbors', tr('Groups with event calendars around Sacramento')], 'participate': [U.URLS.find + '#culture', tr('Groups around Sacramento')] };
/* A task in a list: the circle that changes its status, its name, and its status in words. */
const row = (x, now, next) => `<li class="task-card ${x === next ? 'is-next' : ''}">${U.statusMenu(x)}<a href="${taskUrl(x)}" ${x === now ? 'aria-current="page"' : ''}>${esc(x.title)}<small>${x === next ? `<b>${tr('Next')}</b> · ` : ''}<span class="${{ 'not-started': 'to-do', 'in-progress': 'doing' }[U.status(x)] || ''}">${U.STATUS[U.status(x)]}</span></small></a></li>`;
const doneOf = list => tr('{n} of {all} done', { n: U.count(list), all: list.length });

/* ---------- All steps: six groups ---------- */
const tile = (x, i) => `<li><a class="tile" id="tile-${x.id}" href="#stage-${x.id}">${U.house(i)}<span><b>${esc(x.title)}</b><small>${doneOf(U.stageTasks(i))}</small></span></a></li>`;
const own = x => `<li class="own"><div class="floor">${U.statusMenu(x)}${U.more('task-' + esc(x.id), esc(x.title), `${x.what && x.what !== x.title ? `<p>${esc(x.what)}</p>` : ''}${notes(x)}<button type="button" class="link" data-do="own-delete" data-value="${esc(x.id)}">${tr('Delete this task')}</button>`)}</div></li>`;
const allPage = () => `${U.header(tr('All steps'), doneOf(U.TASKS), { wide: true })}<div class="in all-page"><ul class="tiles">${DATA.stages.map(tile).join('')}</ul>
<section class="own-tasks" id="personal"><h2 id="own-title" tabindex="-1">${tr('Your own tasks')}</h2><p>${tr('Add anything you want to remember, like an appointment or a paper to bring.')}</p>${S.customTasks.length ? `<ul>${S.customTasks.map(own).join('')}</ul>` : ''}<form data-form="own" class="one-line"><label for="own-new">${tr('Add a task')}</label><div><input id="own-new" name="title" maxlength="100" required autocomplete="off"><button type="submit" class="btn quiet">${tr('Add')}</button></div></form></section></div>`;
/* ---------- One group ---------- */
const stagePage = () => { const i = stageOf(place), x = DATA.stages[i], list = U.stageTasks(i), next = U.nextTask(); return `${U.header(`<span id="stage-name">${esc(x.title)}</span>`, doneOf(list), { art: U.house(i), back: U.back(U.URLS.all, tr('All steps')) })}${U.column(`<ul class="task-cards">${list.map(y => row(y, null, next)).join('')}</ul>`)}`; };

/* In El Dorado and Sutter 2-1-1 works only during disasters. There a task says Findhelp, never “call 211”. */
const NO211 = {
  [tr('Call 2-1-1 or search online to find food, housing help, health care and other free services near you.')]: tr('Search online to find food, housing help, health care and other free services near you.'),
  [tr('Dial 2-1-1 from any phone. It is free and available in other languages. If you are hard of hearing, dial 7-1-1 and ask to be connected to 2-1-1.')]: tr('Search Findhelp for food and shelter near you. 2-1-1 works in your county only during disasters.'),
  [tr('Other counties have their own bus services. Call 2-1-1 and ask about buses in your city.')]: tr('Other counties have their own bus services.'),
  [tr('Look at the list on our Find help near me page, or call 211.')]: tr('Look at the list on our Find help near me page.')
};
const without211 = x => {
  const say = y => NO211[y] || y, links = x.links.filter(id => !['local', 'call211'].includes(id));
  return { ...x, what: say(x.what), how: x.how.map(say), know: x.know?.map(k => k.map(say)), hard: x.hard && { ...x.hard, text: say(x.hard.text) }, links: links.length < x.links.length && !links.includes('findhelp') ? [...links, 'findhelp'] : links };
};
const taskPage = () => {
  const county = PLACE.county(S.place || PLACE.find(S.county)) || ANSWERS.get().place?.county || '', open = openTask(), t = HELPLINES.has211(county) ? open : without211(open), l = U.stageTasks(t.s), here = inside[t.id], next = U.after(open), near = t.related.map(U.taskById).filter(x => x.s !== t.s);
  const way = fromTown ? U.backTo(townDoor(t.id), tr('Back to town'), 'to-town') : U.back(`${U.URLS.all}#stage-${t.stage.id}`, esc(t.stage.title));
  return U.header(esc(t.title), esc(t.what), { art: U.house(t.s), back: way, id: 'task-title' }) + U.column(`
<section class="do" id="task-${t.id}" aria-label="${tr('Steps')}"><div class="card" aria-live="polite">${stepper(t)}</div>
<p class="facts"><b>${tr('Time: {time}', { time: esc(t.time) })}</b>${t.needs ? ` · <b>${t.checked ? tr('What to bring:') : tr('What you need:')}</b> ${esc(t.needs)}` : ''}</p><p class="why"><b>${tr('Why it matters:')}</b> ${esc(t.why)}</p></section>
${(t.know || []).map(([title, text]) => `<section class="know"><h2>${esc(title)}</h2><p>${U.mark(esc(text))}</p></section>`).join('')}${t.hard ? `<section id="say-${t.id}"><h2>${tr('What you can say')}</h2><ul class="phrases">${t.hard.say.map((x, i) => U.phrase(x, 'say-' + (i + 1))).join('')}</ul></section>` : ''}
<section id="resource-finder"><h2>${tr('Get real help')}</h2>${t.s === 1 ? U.LIMIT : ''}${here ? `<p class="inside"><a href="${here[0]}">${here[1]} →</a></p>` : ''}${U.linkList(t.links.map(id => DATA.links[id]).filter(l => !l.where || l.where.includes(county)))}${t.checked ? `<p class="help" id="checked">${tr('Last checked {date}', { date: new Date(t.checked + 'T12:00').toLocaleDateString(Imminent.locale, { month: 'long', day: 'numeric', year: 'numeric' }) })}</p>` : ''}</section>
<section>${t.hard ? U.more('hard', esc(t.hard.title), `<p>${esc(t.hard.text)}</p>${U.words(t.hard.words)}`) : ''}${U.more('mine', tr('Your notes'), notes(t))}${U.more('stage', tr('More in {stage name}', { 'stage name': esc(t.stage.title) }), `<ul class="task-cards">${l.map(x => row(x, open, next)).join('')}</ul>${next && next.s !== t.s ? `<p class="near"><b>${tr('Next')}</b> <a href="${taskUrl(next)}">${esc(next.title)}</a></p>` : ''}${near.length ? `<p class="near">${tr('Close to this task:')} ${near.map(x => `<a href="${taskUrl(x)}">${esc(x.title)}</a>`).join(', ')}</p>` : ''}`)}</section>`);
};
const TITLE = document.title;
const named = () => { const x = screen() === 'stage' ? DATA.stages[stageOf(place)].title : screen() === 'task' ? openTask().title : ''; if (x) document.title = `${x} | Imminent`; else document.title = TITLE; };
U.start(() => ({ all: allPage, stage: stagePage, task: taskPage })[screen()]()); named();
/* The stamp, after the page is drawn again. From the town, the person sees only the stamp for a moment and goes back to the room. */
window.addEventListener('imminent:stamp', ev => {
  const { id } = ev.detail, here = () => screen() === 'task' && openTask().id === id && STAMPS.has(id); if (!here()) return;
  if (fromTown) going = id;
  queueMicrotask(async () => {
    if (!here()) return; if (going) document.getElementById('to-town').focus({ preventScroll: true });
    await STAMPS.play(id);
    if (going === id) setTimeout(() => { going = ''; if (here()) location.replace(townDoor(id).replace('#', `?done=${id}#`)); }, 700);
  });
});
addEventListener('pageshow', ev => { if (ev.persisted) { going = ''; U.draw(); } });

/* After the page is drawn: go to the part that the address asks for. */
const reveal = () => {
  const now = screen();
  if (now === 'task') {
    const part = /^(task|stage)-/.test(place) ? null : document.getElementById({ 'local-help': 'resource-finder' }[place] || place);
    document.getElementById('task-title').focus({ preventScroll: true }); (part || document.querySelector('.slim')).scrollIntoView(); return;
  }
  /* An old link to one of the person's own tasks opens it. */
  const mine = now === 'all' && isOwn(place) && (document.getElementById(place) || document.getElementById('personal'));
  if (mine) { if (mine.matches('details')) { mine.open = true; mine.querySelector('summary').focus({ preventScroll: true }); } mine.scrollIntoView(); return; }
  scrollTo(0, 0); if (moved) document.getElementById('page-title').focus({ preventScroll: true });
};
let moved = false;
/* Opening another task draws the page again from the top, with everything closed. */
addEventListener('hashchange', () => { if (hash() === 'main') return; place = hash(); if (toQuestions() || toQuest()) return; moved = true; document.getElementById('main').innerHTML = ''; U.draw(); named(); reveal(); });
requestAnimationFrame(reveal);

U.act['step-go'] = b => { at.step = +b.dataset.value; U.draw(document.getElementById('step-next') ? 'step-next' : 'finish'); if (document.activeElement === document.body) document.getElementById('finish')?.focus({ preventScroll: true }); };
U.act['step-done'] = b => {
  const id = b.dataset.task, k = +b.dataset.value, s = [...(S.steps[id] || [])]; s[k] = true; S.steps[id] = s;
  if (U.status({ id }) === 'not-started') U.setStatus(id, 'in-progress');
  at.step = k + 1; U.save(); U.draw(); (document.getElementById('step-next') || document.getElementById('finish') || document.getElementById('next-task'))?.focus({ preventScroll: true });
};
U.act['own-delete'] = b => { const x = S.customTasks.find(y => y.id === b.dataset.value); if (!x || !confirm(tr('Delete “{task}” and its notes?', { task: x.title }))) return; S.customTasks = S.customTasks.filter(y => y !== x); delete S.journey[x.id]; U.save(); U.draw('own-title'); U.toast(tr('Task deleted.')); };
U.forms.own = d => { const name = d.title.trim(); if (!name) return; const id = 'personal-' + Date.now().toString(36); S.customTasks.push({ id, title: name, what: name, custom: true }); U.setStatus(id, 'not-started'); U.save(); U.draw('own-new'); U.toast(tr('Added: {task}', { task: name })); };
document.addEventListener('input', ev => { const id = ev.target.dataset.notes; if (id) { S.journey[id] = { status: 'not-started', date: '', ...S.journey[id], notes: ev.target.value }; U.save(); } });
});
