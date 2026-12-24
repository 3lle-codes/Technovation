/* Design E: Cut paper. Solid blocks of blue that fit together, and one big step at a time. */
(() => {
'use strict';
const U = UI, { esc } = U;
const firstOpen = i => U.stageTasks(i).find(t => !U.finished(t)) || U.stageTasks(i)[0];
let at = { task: '', step: 0 };                       /* which step is on screen */
const more = `<section class="b white more"><h2>More help</h2><ul><li><a href="${U.ROOT}immigration.html">Immigration Support</a> Find a lawyer or accredited representative, and check that they are real.</li><li><a href="${U.ROOT}ice.html">ICE information</a> Official information, and rights guides from legal nonprofits.</li><li><a href="language.html">Language Learning</a> Phrases for the store, the bus, the doctor and job interviews.</li></ul></section>`;

function home() {
  const t = U.nextTask(), hard = U.TASKS.filter(x => x.obstacle).slice(0, 4), some = U.count(U.TASKS) > 0;
  return `<div class="wall home"><header class="b sky title"><h1>Know your next step in the United States.</h1><p>27 tasks for settling in. Each one goes one small step at a time, and links to a source you can trust.</p></header>
<section class="b blue now" aria-labelledby="now-title">${ART[t.s]}<div><p>${some ? 'You are here' : 'Start here'}</p><h2 id="now-title">${esc(t.title)}</h2><a class="btn flip" href="journey.html#${t.id}">Open this task</a></div></section>
<div class="b white bar"><h2>Every task has a way forward</h2><a href="journey.html">Go to My Journey →</a></div>
${U.STAGES.map((s, i) => { const l = U.stageTasks(i), n = U.count(l); return `<a class="b stage s${i}" href="journey.html#${firstOpen(i).id}"><span><b>${esc(s.title)}</b><span>${n === l.length ? 'All done' : `${n} of ${l.length} done`}</span></span>${ART[i]}</a>`; }).join('')}
<div class="b navy bar hard-bar"><h2>When a task gets hard, say this</h2><a href="journey.html">Go to My Journey →</a></div>
${hard.map((x, i) => `<section class="b say y${i}"><p>${esc(U.phrases(x)[0])}</p><a href="journey.html#${x.id}">${esc(x.obstacle.title)}</a></section>`).join('')}${more}</div>`;
}

function journey() {
  const t = U.openTask(), l = U.stageTasks(t.s), next = U.after(t), done = U.steps(t), n = t.how.length;
  if (at.task !== t.id) { const k = t.how.findIndex((_, i) => !done[i]); at = { task: t.id, step: U.status(t) === 'completed' || k < 0 ? n : k }; }
  const k = at.step, end = k >= n;
  return `<div class="wall work"><nav class="tabs" aria-label="Stages">${U.STAGES.map((s, i) => `<a class="b s${i}" href="#${firstOpen(i).id}" ${i === t.s ? 'aria-current="true"' : ''}>${ART[i]}<span>${esc(s.title)}</span></a>`).join('')}</nav>
<header class="b s${t.s} task" id="${t.id}"><div><h1>My Journey</h1><h2 id="task-title" tabindex="-1">${esc(t.title)}</h2><p>${esc(t.what)}</p></div>${ART[t.s]}</header>
<section class="b white step" aria-live="polite"><ol class="dots" aria-label="Steps">${t.how.map((x, i) => `<li><button type="button" id="part-${i}" data-do="step-go" data-value="${i}" ${i === k ? 'aria-current="step"' : ''} class="${done[i] ? 'is-done' : ''}"><span class="vh">Step ${i + 1}${done[i] ? ', done' : ''}</span><span aria-hidden="true">${done[i] ? '✓' : i + 1}</span></button></li>`).join('')}</ol>
${end ? `<p class="big">${U.status(t) === 'completed' ? 'You finished this task.' : 'That was the last step.'}</p><div class="actions">${U.status(t) === 'completed' && next ? `<a class="btn" href="#${next.id}">Next task: ${esc(next.title)}</a>` : ''}${U.doneButton(t, 'Mark this task done')}</div>`
    : `<p class="big">${esc(t.how[k])}</p><div class="actions"><button type="button" class="btn" id="step-next" data-do="step-done" data-value="${k}">${done[k] ? 'Next step' : 'Done, next step'}</button>${k ? `<button type="button" class="link" id="step-back" data-do="step-go" data-value="${k - 1}">Back</button>` : ''}${U.skipButton(t)}</div>`}</section>
<section class="b pale half"><h3>Why it matters</h3><p>${esc(t.why)}</p><p class="time">Time: ${esc(U.time(t))}</p></section>
<section class="b white half"><h3>What you may need</h3><p>${esc(t.needs)}</p></section>
${t.obstacle ? `<section class="b navy say wide"><h3>${esc(t.obstacle.title)}, say this</h3>${U.phrases(t).map(p => `<p>${esc(p)}</p>`).join('')}<div class="actions">${U.listen(U.phrases(t).join(' '))}</div><details id="hard"><summary>More help and words to know</summary><p class="plain">${esc(t.obstacle.text)}</p><dl>${U.words(t).map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b || '')}</dd>`).join('')}</dl></details></section>` : ''}
<section class="b sky half list"><h3>Trusted links</h3><ul>${U.links(t).map(x => `<li>${U.out(x.url, esc(x.name))}<span>${esc(x.kind)}</span></li>`).join('')}</ul></section>
<section class="b white half list"><h3>All tasks in ${esc(t.stage.title)}</h3><ul>${l.map(x => `<li class="row">${U.statusMenu(x, 'e')}<a href="#${x.id}" ${x === t ? 'aria-current="page"' : ''}>${esc(x.title)}</a></li>`).join('')}</ul></section>
<section class="b pale wide notes">${U.notes(t)}</section></div>`;
}

function language() {
  const l = U.lesson(), S = U.state, p = S.pick;
  return `<div class="wall lesson"><div class="b white bar pickbar"><h1>Language Learning</h1><label for="topic">Topic</label><select id="topic" data-do="lesson" data-key="topic">${Object.keys(U.LESSONS).map(k => `<option ${k === S.topic ? 'selected' : ''}>${esc(k)}</option>`).join('')}</select><label for="level">Level</label><select id="level" data-do="lesson" data-key="level">${U.LEVELS.map(v => `<option ${v === S.level ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
<section class="b blue phrase"><h2 id="lesson-title" tabindex="-1">${esc(l.title)}</h2><p lang="en">${esc(l.phrase)}</p><div class="actions">${U.listen(l.phrase)}<a href="${U.ROOT}pronunciation.html">Record yourself</a></div></section>
<div class="words">${U.lessonWords(l).map(([a, b], i) => `<section class="b ${i ? 'pale' : 'sky'}"><h3>${esc(a)}</h3><p>${esc(b)}</p></section>`).join('')}<section class="b white"><h3>Tip</h3><p>${esc(l.tip)}</p></section></div>
<div class="b navy bar ask"><h2>${esc(l.question)}</h2></div>
<div class="answers">${l.choices.map((c, i) => `<button type="button" id="pick-${i}" data-do="pick" data-value="${i}" class="b choice ${['pale', 'sky', 'pale'][i]} ${p === null ? '' : i === l.answer && p === i ? 'is-right' : i === p ? 'is-wrong' : ''}" aria-pressed="${p === i}"><b aria-hidden="true">${'ABC'[i]}</b><span>${esc(c)}</span></button>`).join('')}</div>
<div class="b white result"><div role="status" class="answer">${p === null ? 'Pick an answer.' : p === l.answer ? `<b>Correct.</b> ${esc(l.because)}` : '<b>Not quite.</b> Pick another answer.'}</div>${U.nextLessonButton()}</div></div>`;
}
U.act['step-go'] = b => { at.step = +b.dataset.value; U.draw('part-' + at.step); };
U.act['step-done'] = b => {
  const t = U.openTask(), i = +b.dataset.value, s = [...U.steps(t)]; s[i] = true; U.state.steps[t.id] = s;
  if (U.status(t) === 'not-started') U.state.status[t.id] = 'in-progress';
  at.step = i + 1; U.draw(at.step < t.how.length ? 'step-next' : 'done-' + t.id);
};
U.start({ home, journey, language });
})();
