/* My Journey. The address decides which task is open: journey.html#task-banking */
Imminent.run(() => {
'use strict';
const { esc, S } = U, tr = U.t, rich = U.rich;
const hash = () => decodeURIComponent(location.hash.slice(1));
/* Also understands older links: #stage-housing-daily-life and #stage-3. */
/* The open task stays open until the address changes, also after it is finished. */
let shown = {};
const openTask = () => { const h = hash(); if (shown.h !== h) shown = { h, task: pickTask() }; return shown.task; };
const pickTask = () => {
  const h = hash();
  if (h.startsWith('task-')) { const t = U.taskById(h.slice(5)); if (t) return t; }
  if (h.startsWith('stage-')) { const id = h.slice(6), i = /^\d+$/.test(id) ? id - 1 : DATA.stages.findIndex(s => s.id === id), l = U.stageTasks(i); if (l.length) return l.find(t => !U.finished(t)) || l[0]; }
  return U.nextTask() || U.TASKS[0];
};
/* One step at a time. */
let at = { task: '', step: 0 };
const stepper = t => {
  const done = S.steps[t.id] || [], n = t.how.length, isDone = U.status(t) === 'completed', next = U.after(t);
  if (at.task !== t.id) { const k = t.how.findIndex((_, i) => !done[i]); at = { task: t.id, step: isDone || k < 0 ? n : k }; }
  const k = at.step;
  if (k >= n) return `<p class="step-count">${tr('All {n} steps', { n })}</p><p class="step-now">${isDone ? tr('You finished this task.') : tr('That was the last step.')}</p><div class="actions">${isDone
    ? `${next ? `<a class="btn" id="next-task" href="${U.taskUrl(next)}">${tr('Next: {task}', { task: esc(next.title) })}</a>` : ''}<button type="button" class="link" id="undo" data-do="status" data-task="${t.id}" data-value="in-progress" data-return="finish">${tr('Not done yet')}</button>`
    : `<button type="button" class="btn" id="finish" data-do="status" data-task="${t.id}" data-value="completed" data-return="next-task">${tr('Mark this task done')}</button>`}<button type="button" class="link" id="again" data-do="step-go" data-value="0">${tr('See the steps again')}</button></div>`;
  return `<p class="step-count">${tr('Step {k} of {n}', { k: k + 1, n })}</p><p class="step-now">${esc(t.how[k])}</p><div class="actions"><button type="button" class="btn" id="step-next" data-do="step-done" data-task="${t.id}" data-value="${k}">${done[k] ? tr('Next step') : tr('I did this')}</button>${k ? `<button type="button" class="link" id="step-back" data-do="step-go" data-value="${k - 1}">${tr('Back')}</button>` : ''}${done[k] ? '' : `<button type="button" class="link" id="step-skip" data-do="step-go" data-value="${k + 1}">${tr('Not now, show the next one')}</button>`}</div>`;
};
const notes = t => `<label class="vh" for="notes-${esc(t.id)}">${tr('Your notes for {task}', { task: esc(t.title) })}</label><textarea id="notes-${esc(t.id)}" data-notes="${esc(t.id)}" rows="4" maxlength="1200">${esc(S.journey[t.id]?.notes || '')}</textarea><p class="help">${tr('Only on this device. Don’t write case or document numbers.')}</p>`;
const inside = { 'english-learning': ['language.html', tr('Language Learning: try a lesson')], 'interview-preparation': ['language.html', tr('Language Learning: job interviews')], 'job-applications': ['language.html', tr('Language Learning: job interviews')], 'find-legal-help': ['communities.html#legal', tr('Legal help around Sacramento')], 'employment-resources': ['communities.html#jobs', tr('Job help around Sacramento')], 'discover-support': ['communities.html#newcomer', tr('Newcomer groups around Sacramento')], 'community-education': ['communities.html#english', tr('English classes around Sacramento')], 'find-housing-help': ['communities.html#housing', tr('Housing help around Sacramento')], 'cultural-communities': ['communities.html#culture', tr('Culture groups around Sacramento')], 'community-organizations': ['communities.html', tr('Groups around Sacramento')], 'same-language-community': ['community-circle.html', tr('Community Circle: places to meet people')], 'local-events': ['community-circle.html#calendars', tr('Event calendars around Sacramento')], 'participate': ['communities.html#culture', tr('Groups around Sacramento')] };
const own = t => `<li class="own"><div class="floor">${U.statusMenu(t)}<details class="more" id="task-${esc(t.id)}"><summary>${esc(t.title)}</summary><div>${t.what && t.what !== t.title ? `<p>${esc(t.what)}</p>` : ''}${notes(t)}<button type="button" class="link" data-do="own-delete" data-value="${esc(t.id)}">${tr('Delete this task')}</button></div></details></div></li>`;

U.start(() => {
  const t = openTask(), l = U.stageTasks(t.s), here = inside[t.id];
  return `<h1 class="vh">${tr('My Journey')}</h1><section class="scene place" id="task-${t.id}"><div class="in"><div><p class="stage">${esc(t.stage.title)}</p><h2 id="task-title" tabindex="-1">${esc(t.title)}</h2><p class="lead">${esc(t.what)}</p></div><div class="building">${ART.place(t.s)}<span class="you">${ART.person}</span></div></div></section>
<section class="in do" aria-label="${tr('Steps')}"><div aria-live="polite">${stepper(t)}</div>${U.keepBar()}</section>
${t.hard ? `<section class="pale"><div class="in talk"><div><h2>${tr('What you can say')}</h2><div class="actions">${U.listen(t.hard.say.join(' '))}</div></div><div>${U.bubble(t.hard.say[0])}<span class="speaker">${ART.person}</span></div></div></section>` : ''}
<section class="in read" id="resource-finder"><h2>${tr('Get real help')}</h2>${t.s === 1 ? U.LIMIT : ''}${here ? `<p class="inside"><a href="${here[0]}">${here[1]} →</a></p>` : ''}${U.linkList(t.links.map(id => DATA.links[id]))}</section>
<section class="in read">${U.more('why', tr('Why it matters'), `<p>${esc(t.why)}</p>`)}${U.more('need', tr('What you need'), `<p>${esc(t.needs)}</p><p>${tr('Time: {time}', { time: esc(t.time) })}</p>`)}${t.hard ? U.more('hard', esc(t.hard.title), `<p>${esc(t.hard.text)}</p>${t.hard.say[1] ? `<p>${tr('You can also say:')} <b lang="en">“${esc(t.hard.say[1])}”</b></p>` : ''}${U.words(t.hard.words)}`) : ''}${U.more('mine', tr('Your notes'), notes(t))}</section>
<section class="in read"><h2>${tr('In this building')}</h2><ul class="floors">${l.map(x => `<li>${U.statusMenu(x)}<a href="${U.taskUrl(x)}" ${x === t ? 'aria-current="page"' : ''}>${esc(x.title)}</a></li>`).join('')}</ul>${t.related.some(id => U.taskById(id).s !== t.s) ? `<p class="near">${tr('Close to this task:')} ${t.related.map(U.taskById).filter(x => x.s !== t.s).map(x => `<a href="${U.taskUrl(x)}">${esc(x.title)}</a>`).join(', ')}</p>` : ''}</section>
<section class="in read" id="personal"><h2 id="own-title" tabindex="-1">${tr('Your own tasks')}</h2>${S.customTasks.length ? `<ul class="floors">${S.customTasks.map(own).join('')}</ul>` : ''}<form data-form="own" class="one-line"><label for="own-new">${tr('Add something only you need to do')}</label><div><input id="own-new" name="title" maxlength="100" required autocomplete="off"><button type="submit" class="btn">${tr('Add task')}</button></div></form></section>
<section class="scene end"><div class="in"><h2>${tr('Walk to another place')}</h2><p class="order">${S.plan ? rich('Your next task follows [your plan](timeline.html).') : rich('Not sure where to go? [Build your journey](timeline.html) with five questions.')}</p></div>${U.street(t.s)}</section>`;
});

const reveal = smooth => { const h = hash(); if (/^(task|stage)-/.test(h)) { const own = document.querySelector(`details#${CSS.escape(h)}`); if (own) { own.open = true; own.querySelector('summary').focus({ preventScroll: true }); own.scrollIntoView(); } else if (smooth) U.go('#task-title'); else { document.getElementById('task-title').focus({ preventScroll: true }); document.querySelector('.place').scrollIntoView(); } } else if (h) document.getElementById({ 'personal-tasks': 'personal', 'local-help': 'resource-finder' }[h] || h)?.scrollIntoView(); };
/* Opening another task draws the page again from the top, with everything closed. */
addEventListener('hashchange', () => { document.getElementById('main').innerHTML = ''; U.draw(); reveal(false); });
if (location.hash) requestAnimationFrame(() => reveal(false));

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
