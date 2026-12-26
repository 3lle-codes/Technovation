/* One task. The address decides which task is open: journey.html#task-banking */
Imminent.run(() => {
'use strict';
const { esc, S } = U, tr = U.t, rich = U.rich;
const hash = U.hash;
/* What the address asks for. "Skip to content" adds #main to the address: that must not change the page. */
let place = hash() === 'main' ? '' : hash();
/* The questions moved to their own page. Old links still work. */
const toQuestions = () => { if (place === 'plan') location.replace(U.URLS.ask + location.search); return place === 'plan'; };
if (toQuestions()) return;
/* This page now shows one task. Its old first screen moved: all steps and the person's own tasks are in My Plan, the street is the town. */
const isOwn = h => ['personal', 'personal-tasks', 'own-new'].includes(h) || h.startsWith('task-personal-');
const toPlan = () => { if (place && !isOwn(place)) return false; location.replace(`${U.URLS.plan}${location.search}#${place || 'all'}`); return true; };
if (new URLSearchParams(location.search).has('look') && !place) { location.replace(U.URLS.town + location.search); return; }
if (toPlan()) return;
/* A task opened in a room of the town (?from=town) goes back to that room. */
const fromTown = new URLSearchParams(location.search).get('from') === 'town', taskUrl = x => fromTown ? U.taskUrl(x).replace('#', '?from=town#') : U.taskUrl(x), townDoor = id => `${U.URLS.town}#${TOWN.of(id).id}`;
/* The open task stays open until the address changes, also after it is finished. */
let shown = {}, going = '';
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
const inside = { 'english-learning': ['language.html', tr('Language Learning: try a lesson')], 'interview-preparation': ['language.html#job-interviews', tr('Language Learning: job interviews')], 'job-applications': ['language.html#job-interviews', tr('Language Learning: job interviews')], 'find-legal-help': [U.URLS.find + '#legal', tr('Legal help around Sacramento')], 'employment-resources': [U.URLS.find + '#jobs', tr('Job help around Sacramento')], 'community-education': [U.URLS.find + '#english', tr('English classes around Sacramento')], 'find-housing-help': [U.URLS.find + '#housing', tr('Housing help around Sacramento')], 'cultural-communities': [U.URLS.find + '#culture', tr('Culture groups around Sacramento')], 'community-organizations': [U.URLS.find + '', tr('Groups around Sacramento')], 'same-language-community': [U.URLS.find + '#roots', tr('Groups around Sacramento')], 'local-events': [U.URLS.find + '#neighbors', tr('Groups with event calendars around Sacramento')], 'participate': [U.URLS.find + '#culture', tr('Groups around Sacramento')] };
/* A task in a list: the circle that changes its status, its name, and its status in words. */
const row = (x, now, next) => `<li class="${x === next ? 'is-next' : ''}">${U.statusMenu(x)}<a href="${taskUrl(x)}" ${x === now ? 'aria-current="page"' : ''}>${esc(x.title)}<small>${x === next ? `<b>${tr('Next')}</b> · ` : ''}<span class="${{ 'not-started': 'to-do', 'in-progress': 'doing' }[U.status(x)] || ''}">${U.STATUS[U.status(x)]}</span></small></a></li>`;

/* In El Dorado and Sutter 2-1-1 works only during disasters. There a task says Findhelp, never “call 211”. */
const NO211 = {
  [tr('Call 2-1-1 or search online to find food, housing help, health care and other free services near you.')]: tr('Search online to find food, housing help, health care and other free services near you.'),
  [tr('Dial 2-1-1 from any phone. It is free and available in other languages. If you are hard of hearing, dial 7-1-1 and ask to be connected to 2-1-1.')]: tr('Search Findhelp for food and shelter near you. 2-1-1 works in your county only during disasters.'),
  [tr('Search HUD, 211 or Findhelp with your city or county.')]: tr('Search HUD or Findhelp with your city or county.'),
  [tr('Try the next county, call 211, or ask at a public library. Call before you go, to check that the group is open and serves your area.')]: tr('Try the next county, or ask at a public library. Call before you go, to check that the group is open and serves your area.'),
  [tr('Other counties have their own bus services. Call 2-1-1 and ask about buses in your city.')]: tr('Other counties have their own bus services.'),
  [tr('Look at the list on our Communities page, or call 211.')]: tr('Look at the list on our Communities page.')
};
const without211 = x => {
  const say = y => NO211[y] || y, links = x.links.filter(id => !['local', 'call211', 'tenant211'].includes(id));
  return { ...x, what: say(x.what), how: x.how.map(say), know: x.know?.map(k => k.map(say)), hard: x.hard && { ...x.hard, text: say(x.hard.text) }, links: links.length < x.links.length && !links.includes('findhelp') ? [...links, 'findhelp'] : links };
};
const taskPage = () => {
  const county = PLACE.county(S.place || PLACE.find(S.county)) || ANSWERS.get().place?.county || '', open = openTask(), t = HELPLINES.has211(county) ? open : without211(open), l = U.stageTasks(t.s), here = inside[t.id], next = U.after(open), near = t.related.map(U.taskById).filter(x => x.s !== t.s);
  return `<section class="scene slim" id="task-${t.id}"><div class="in"><div class="slim-text"><p class="stage">${fromTown ? `<a id="to-town" href="${townDoor(t.id)}">${tr('Back to town')}</a>` : `<a id="to-plan" href="${U.URLS.plan}${ANSWERS.done() ? '' : '#all'}">${ANSWERS.done() ? tr('My Plan') : tr('All steps')}</a>`} / <span id="stage-name">${esc(t.stage.title)}</span></p><h1 id="task-title" tabindex="-1">${esc(t.title)}</h1></div><div class="slim-art">${ART.small(t.s)}${ART.person}</div></div></section>` + U.reader(`
<section class="do" aria-label="${tr('Steps')}"><p class="what">${esc(t.what)}</p><div aria-live="polite">${stepper(t)}</div>
<p class="facts"><b>${tr('Time: {time}', { time: esc(t.time) })}</b>${t.needs ? ` · <b>${t.checked ? tr('What to bring:') : tr('What you need:')}</b> ${esc(t.needs)}` : ''}</p><p class="why"><b>${tr('Why it matters:')}</b> ${esc(t.why)}</p>${U.keepBar()}</section>
${(t.know || []).map(([title, text]) => `<section class="know"><h2>${esc(title)}</h2><p>${U.mark(esc(text))}</p></section>`).join('')}${t.hard ? `<section class="card say-card" id="say-${t.id}"><h2>${tr('What you can say')}</h2>${U.bubble(t.hard.say[0])}<div class="say-row"><span class="speaker">${ART.person}</span><div class="actions">${U.listen(t.hard.say.join(' '))}</div></div></section>` : ''}
<section id="resource-finder"><h2>${tr('Get real help')}</h2>${t.s === 1 ? U.LIMIT : ''}${here ? `<p class="inside"><a href="${here[0]}">${here[1]} →</a></p>` : ''}${U.linkList(t.links.map(id => DATA.links[id]).filter(l => !l.where || l.where.includes(county)))}${t.checked ? `<p class="help" id="checked">${tr('Last checked {date}', { date: new Date(t.checked + 'T12:00').toLocaleDateString(Imminent.locale, { month: 'long', day: 'numeric', year: 'numeric' }) })}</p>` : ''}</section>
<section>${t.hard ? U.more('hard', esc(t.hard.title), `<p>${esc(t.hard.text)}</p>${t.hard.say[1] ? `<p>${tr('You can also say:')} <b lang="en">“${esc(t.hard.say[1])}”</b></p>` : ''}${U.words(t.hard.words)}`) : ''}${U.more('mine', tr('Your notes'), notes(t))}</section>`,
`<section><h2>${tr('More in {stage name}', { 'stage name': esc(t.stage.title) })}</h2><ul class="floors">${l.map(x => row(x, open, next)).join('')}</ul>${next && next.s !== t.s ? `<p class="near"><b>${tr('Next')}</b> <a href="${taskUrl(next)}">${esc(next.title)}</a></p>` : ''}${near.length ? `<p class="near">${tr('Close to this task:')} ${near.map(x => `<a href="${taskUrl(x)}">${esc(x.title)}</a>`).join(', ')}</p>` : ''}</section>`);
};
U.start(taskPage);
/* The stamp, after the page is drawn again. From the town, the person sees only the stamp for a moment and goes back to the room. */
window.addEventListener('imminent:stamp', ev => {
  const { id } = ev.detail, here = () => openTask().id === id && STAMPS.has(id); if (openTask().id !== id) return;
  if (fromTown) going = id;
  queueMicrotask(async () => {
    if (!here()) return; if (going) document.getElementById('to-town').focus({ preventScroll: true });
    await STAMPS.play(id);
    if (going === id) setTimeout(() => { going = ''; if (here()) location.replace(townDoor(id)); }, 700);
  });
});
addEventListener('pageshow', ev => { if (ev.persisted) { going = ''; U.draw(); } });

/* After the page is drawn: go to the part that the address asks for. */
const reveal = () => {
  const title = document.getElementById('task-title'), part = document.getElementById({ 'local-help': 'resource-finder' }[place] || place);
  title.focus({ preventScroll: true });
  (part && !/^(task|stage)-/.test(place) ? part : document.querySelector('.slim')).scrollIntoView();
};
/* Opening another task draws the page again from the top, with everything closed. */
addEventListener('hashchange', () => { if (hash() === 'main') return; place = hash(); if (toQuestions() || toPlan()) return; document.getElementById('main').innerHTML = ''; U.draw(); reveal(); });
requestAnimationFrame(reveal);

U.act['step-go'] = b => { at.step = +b.dataset.value; U.draw(document.getElementById('step-next') ? 'step-next' : 'finish'); if (document.activeElement === document.body) document.getElementById('finish')?.focus({ preventScroll: true }); };
U.act['step-done'] = b => {
  const id = b.dataset.task, k = +b.dataset.value, s = [...(S.steps[id] || [])]; s[k] = true; S.steps[id] = s;
  if (U.status({ id }) === 'not-started') U.setStatus(id, 'in-progress');
  at.step = k + 1; U.save(); U.draw(); (document.getElementById('step-next') || document.getElementById('finish') || document.getElementById('next-task'))?.focus({ preventScroll: true });
};
document.addEventListener('input', ev => { const id = ev.target.dataset.notes; if (id) { S.journey[id] = { status: 'not-started', date: '', ...S.journey[id], notes: ev.target.value }; U.save(); } });
});
