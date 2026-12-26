/* My Journey. The address decides which task is open: journey.html#task-banking */
Imminent.run(() => {
'use strict';
const { esc, S } = U, tr = U.t, rich = U.rich;
const hash = () => decodeURIComponent(location.hash.slice(1));
/* What the address asks for. "Skip to content" adds #main to the address: that must not change the page. */
let place = hash() === 'main' ? '' : hash();
/* The questions moved to their own page. Old links still work. */
const toQuestions = () => { if (place === 'plan') location.replace(U.URLS.ask + location.search); return place === 'plan'; };
if (toQuestions()) return;
/* “Just let me look around” comes here until the town is ready. */
const looking = new URLSearchParams(location.search).has('look') && !ANSWERS.done();
/* No task in the address, or something about the person's own tasks: the overview. Anything else: one task. */
const isOwn = h => ['personal', 'personal-tasks', 'own-new'].includes(h) || h.startsWith('task-personal-');
const isOverview = () => !place || isOwn(place);
/* The open task stays open until the address changes, also after it is finished. */
let shown = {};
const openTask = () => { if (shown.h !== place) shown = { h: place, task: pickTask() }; return shown.task; };
/* Also understands older links: #stage-housing-daily-life and #stage-3. #say-banking opens the words to say. */
const pickTask = () => {
  const h = place, t = U.taskById(h.replace(/^(task|say)-/, '')); if (t) return t;
  if (h.startsWith('stage-')) { const id = h.slice(6), i = /^\d+$/.test(id) ? id - 1 : DATA.stages.findIndex(s => s.id === id), l = U.stageTasks(i); if (l.length) return l.find(t => !U.finished(t)) || l[0]; }
  return U.nextTask() || U.TASKS[0];
};
/* One step at a time. */
let at = { task: '', step: 0 };
const stepper = t => {
  const done = S.steps[t.id] || [], n = t.how.length, isDone = U.status(t) === 'completed', next = U.after(t);
  if (at.task !== t.id) { const k = t.how.findIndex((_, i) => !done[i]); at = { task: t.id, step: isDone || k < 0 ? n : k }; }
  const k = at.step;
  /* One part of the bar for each step: finished, now, or later. */
  const bar = `<div class="bar" aria-hidden="true">${t.how.map((_, i) => `<i class="${isDone || done[i] ? 'done' : i === k ? 'now' : ''}"></i>`).join('')}</div>`;
  if (k >= n) return `<p class="step-count">${tr('All {n} steps', { n })}</p>${bar}<h2 class="step-now">${isDone ? tr('You finished this task.') : tr('That was the last step.')}</h2><div class="actions">${isDone
    ? `${next ? `<a class="btn" id="next-task" href="${U.taskUrl(next)}">${tr('Next: {task}', { task: esc(next.title) })}</a>` : ''}<button type="button" class="link" id="undo" data-do="status" data-task="${t.id}" data-value="in-progress" data-return="finish">${tr('Not done yet')}</button>${ANSWERS.done() ? `<a class="back-plan" href="${U.URLS.plan}">${tr('Back to My Plan')}</a>` : ''}`
    : `<button type="button" class="btn" id="finish" data-do="status" data-task="${t.id}" data-value="completed" data-return="next-task">${tr('Mark this task done')}</button>`}<button type="button" class="link" id="again" data-do="step-go" data-value="0">${tr('See the steps again')}</button></div>`;
  return `<p class="step-count">${tr('Step {k} of {n}', { k: k + 1, n })}</p>${bar}<h2 class="step-now ${t.how[k].length > 90 ? 'is-long' : ''}">${U.mark(esc(t.how[k]))}</h2><div class="actions"><button type="button" class="btn" id="step-next" data-do="step-done" data-task="${t.id}" data-value="${k}">${done[k] ? tr('Next step') : tr('I did this')}</button>${k ? `<button type="button" class="link" id="step-back" data-do="step-go" data-value="${k - 1}">${tr('Back')}</button>` : ''}${done[k] ? '' : `<button type="button" class="link" id="step-skip" data-do="step-go" data-value="${k + 1}">${tr('Not now, show the next one')}</button>`}</div>`;
};
const notes = t => `<label class="vh" for="notes-${esc(t.id)}">${tr('Your notes for {task}', { task: esc(t.title) })}</label><textarea id="notes-${esc(t.id)}" data-notes="${esc(t.id)}" rows="4" maxlength="1200">${esc(S.journey[t.id]?.notes || '')}</textarea><p class="help">${tr('Don’t write case or document numbers.')}</p>`;
const inside = { 'english-learning': ['language.html', tr('Language Learning: try a lesson')], 'interview-preparation': ['language.html#job-interviews', tr('Language Learning: job interviews')], 'job-applications': ['language.html#job-interviews', tr('Language Learning: job interviews')], 'find-legal-help': ['communities.html#legal', tr('Legal help around Sacramento')], 'employment-resources': ['communities.html#jobs', tr('Job help around Sacramento')], 'community-education': ['communities.html#english', tr('English classes around Sacramento')], 'find-housing-help': ['communities.html#housing', tr('Housing help around Sacramento')], 'cultural-communities': ['communities.html#culture', tr('Culture groups around Sacramento')], 'community-organizations': ['communities.html', tr('Groups around Sacramento')], 'same-language-community': ['communities.html#roots', tr('Groups around Sacramento')], 'local-events': ['communities.html#neighbors', tr('Groups with event calendars around Sacramento')], 'participate': ['communities.html#culture', tr('Groups around Sacramento')] };
const own = t => `<li class="own"><div class="floor">${U.statusMenu(t)}<details class="more" id="task-${esc(t.id)}"><summary>${esc(t.title)}</summary><div>${t.what && t.what !== t.title ? `<p>${esc(t.what)}</p>` : ''}${notes(t)}<button type="button" class="link" data-do="own-delete" data-value="${esc(t.id)}">${tr('Delete this task')}</button></div></details></div></li>`;

/* A task in a list: the circle that changes its status, its name, and its status in words. */
const row = (x, now, next) => `<li class="${x === next ? 'is-next' : ''}">${U.statusMenu(x)}<a href="${U.taskUrl(x)}" ${x === now ? 'aria-current="page"' : ''}>${esc(x.title)}<small>${x === next ? `<b>${tr('Next')}</b> · ` : ''}<span class="${{ 'not-started': 'to-do', 'in-progress': 'doing' }[U.status(x)] || ''}">${U.STATUS[U.status(x)]}</span></small></a></li>`;

const overview = () => {
  const next = U.nextTask(), head = U.header(tr('My Journey'), '', '');
  const card = !next ? `<h2>${tr('You finished every task.')}</h2>` : ANSWERS.done() || S.plan ? `<h2>${tr('Your next step')}</h2><p class="step-line">${tr('{step title} · About {time}', { 'step title': esc(next.title), time: esc(next.time) })}</p><p class="after"><a class="btn" id="go-next" href="${U.taskUrl(next)}">${tr('Start')}</a></p><p class="order">${ANSWERS.done() ? rich('Your next task follows [your plan](plan.html).') : `<a href="${U.URLS.ask}">${tr('Meet Imi')}</a>`}</p>`
    : `<h2>${tr('Just arrived? Let’s build your plan.')}</h2><p>${tr('Build your plan any time: talk to Imi in the Welcome Hall.')}</p><p class="after"><a class="btn" id="go-plan" href="${U.URLS.ask}">${tr('Meet Imi')}</a></p>`;
  return `${looking ? `<aside class="look-note" id="look-note"><div class="in"><p>${tr('Build your plan any time: talk to Imi in the Welcome Hall.')}</p><a class="btn quiet" id="look-meet" href="${U.URLS.ask}">${tr('Meet Imi')}</a></div></aside>` : ''}${head}<div class="scene">${U.street(true)}</div><div class="in under-strip"><p>${tr('Use the left and right arrow keys, or tap a building.')}</p>${U.places()}</div>` + U.reader(`${looking ? '' : `<section class="card first-step">${card}</section>`}
<section><h2 class="all-steps">${tr('All steps')}</h2>${DATA.stages.map((s, i) => { const l = U.stageTasks(i); return `<div class="block" id="stage-${s.id}"><div class="block-head">${ART.small(i)}<h3>${esc(s.title)}</h3><span>${tr('{n} of {all} done', { n: U.count(l), all: l.length })}</span></div><ul class="floors">${l.map(x => row(x, null, next)).join('')}</ul></div>`; }).join('')}</section>`,
`<section class="card" id="personal"><h2 id="own-title" tabindex="-1">${tr('Your own tasks')}</h2><p>${tr('Add anything you want to remember, like an appointment or a paper to bring.')}</p>${S.customTasks.length ? `<ul class="floors">${S.customTasks.map(own).join('')}</ul>` : ''}<form data-form="own" class="one-line"><label for="own-new">${tr('Add a task')}</label><div><input id="own-new" name="title" maxlength="100" required autocomplete="off"><button type="submit" class="btn quiet">${tr('Add')}</button></div></form></section>${U.keepBar()}`);
};

const taskPage = () => {
  const t = openTask(), county = PLACE.county(S.place || PLACE.find(S.county)), l = U.stageTasks(t.s), here = inside[t.id], next = U.after(t), near = t.related.map(U.taskById).filter(x => x.s !== t.s);
  return `<section class="scene slim" id="task-${t.id}"><div class="in"><div class="slim-text"><p class="stage"><a id="to-plan" href="${ANSWERS.done() ? U.URLS.plan : 'journey.html'}">${ANSWERS.done() ? tr('My Plan') : tr('My Journey')}</a> / <span id="stage-name">${esc(t.stage.title)}</span></p><h1 id="task-title" tabindex="-1">${esc(t.title)}</h1></div><div class="slim-art">${ART.small(t.s)}${ART.person}</div></div></section>` + U.reader(`
<section class="do" aria-label="${tr('Steps')}"><p class="what">${esc(t.what)}</p><div aria-live="polite">${stepper(t)}</div>
<p class="facts"><b>${tr('Time: {time}', { time: esc(t.time) })}</b>${t.needs ? ` · <b>${t.checked ? tr('What to bring:') : tr('What you need:')}</b> ${esc(t.needs)}` : ''}</p><p class="why"><b>${tr('Why it matters:')}</b> ${esc(t.why)}</p>${U.keepBar()}</section>
${(t.know || []).map(([title, text]) => `<section class="know"><h2>${esc(title)}</h2><p>${U.mark(esc(text))}</p></section>`).join('')}${t.hard ? `<section class="card say-card" id="say-${t.id}"><h2>${tr('What you can say')}</h2>${U.bubble(t.hard.say[0])}<div class="say-row"><span class="speaker">${ART.person}</span><div class="actions">${U.listen(t.hard.say.join(' '))}</div></div></section>` : ''}
<section id="resource-finder"><h2>${tr('Get real help')}</h2>${t.s === 1 ? U.LIMIT : ''}${here ? `<p class="inside"><a href="${here[0]}">${here[1]} →</a></p>` : ''}${U.linkList(t.links.map(id => DATA.links[id]).filter(l => !l.where || l.where.includes(county)))}${t.checked ? `<p class="help" id="checked">${tr('Last checked {date}', { date: new Date(t.checked + 'T12:00').toLocaleDateString(Imminent.locale, { month: 'long', day: 'numeric', year: 'numeric' }) })}</p>` : ''}</section>
<section>${t.hard ? U.more('hard', esc(t.hard.title), `<p>${esc(t.hard.text)}</p>${t.hard.say[1] ? `<p>${tr('You can also say:')} <b lang="en">“${esc(t.hard.say[1])}”</b></p>` : ''}${U.words(t.hard.words)}`) : ''}${U.more('mine', tr('Your notes'), notes(t))}</section>`,
`<section><h2>${tr('More in {stage name}', { 'stage name': esc(t.stage.title) })}</h2><ul class="floors">${l.map(x => row(x, t, next)).join('')}</ul>${next && next.s !== t.s ? `<p class="near"><b>${tr('Next')}</b> <a href="${U.taskUrl(next)}">${esc(next.title)}</a></p>` : ''}${near.length ? `<p class="near">${tr('Close to this task:')} ${near.map(x => `<a href="${U.taskUrl(x)}">${esc(x.title)}</a>`).join(', ')}</p>` : ''}</section>`);
};
U.start(() => isOverview() ? overview() : taskPage());

/* After the page is drawn: go to the part that the address asks for. */
const reveal = () => {
  const own = place.startsWith('task-personal-') && document.getElementById(place);
  if (own) { own.open = true; own.querySelector('summary').focus({ preventScroll: true }); own.scrollIntoView(); return; }
  if (isOwn(place)) { document.getElementById('personal').scrollIntoView(); return; }
  if (!place) { scrollTo(0, 0); document.getElementById('page-title')?.focus({ preventScroll: true }); return; }
  const title = document.getElementById('task-title'), part = document.getElementById({ 'local-help': 'resource-finder' }[place] || place);
  title.focus({ preventScroll: true });
  (part && !/^(task|stage)-/.test(place) ? part : document.querySelector('.slim')).scrollIntoView();
};
/* Opening another task draws the page again from the top, with everything closed. */
addEventListener('hashchange', () => { if (hash() === 'main') return; place = hash(); if (toQuestions()) return; document.getElementById('main').innerHTML = ''; U.draw(); reveal(); });
if (place) requestAnimationFrame(reveal);

U.act['step-go'] = b => { at.step = +b.dataset.value; U.draw(document.getElementById('step-next') ? 'step-next' : 'finish'); if (document.activeElement === document.body) document.getElementById('finish')?.focus({ preventScroll: true }); };
U.act['step-done'] = b => {
  const id = b.dataset.task, k = +b.dataset.value, s = [...(S.steps[id] || [])]; s[k] = true; S.steps[id] = s;
  if (U.status({ id }) === 'not-started') U.setStatus(id, 'in-progress');
  at.step = k + 1; U.save(); U.draw(); (document.getElementById('step-next') || document.getElementById('finish') || document.getElementById('next-task'))?.focus({ preventScroll: true });
};
U.act['own-delete'] = b => { const t = S.customTasks.find(x => x.id === b.dataset.value); if (!t || !confirm(tr('Delete “{task}” and its notes?', { task: t.title }))) return; S.customTasks = S.customTasks.filter(x => x !== t); delete S.journey[t.id]; U.save(); U.draw('own-title'); U.toast(tr('Task deleted.')); };
U.forms.own = d => { const title = d.title.trim(); if (!title) return; const id = 'personal-' + Date.now().toString(36); S.customTasks.push({ id, title, what: title, custom: true }); U.setStatus(id, 'not-started'); U.save(); U.draw('own-new'); U.toast(tr('Added: {task}', { task: title })); };
document.addEventListener('input', ev => { const id = ev.target.dataset.notes; if (id) { S.journey[id] = { status: 'not-started', date: '', ...S.journey[id], notes: ev.target.value }; U.save(); } });
});
