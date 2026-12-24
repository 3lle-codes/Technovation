/* Design A: Calm workspace. A quiet list on the left, one page of work on the right. */
(() => {
'use strict';
const U = UI, { esc } = U;

/* The left list. On a phone it folds into one line that says where you are. */
const side = (title, line, now, body) => `<aside class="side"><div class="side-head"><div class="side-title">${title}</div><p>${line}</p></div>
<details class="side-fold pick" id="side-fold"><summary><span>${now}</span><span class="change">Change</span></summary>${body}</details><div class="side-open">${body.replace(/ (id|for)="/g, ' $1="d-')}</div></aside>`;

const stageList = current => `<nav aria-label="Stages and tasks">${U.STAGES.map((s, i) => {
  const list = U.stageTasks(i);
  return `<details class="stage" id="stage-${i}" ${i === current.s ? 'open' : ''}><summary><span class="stage-name">${esc(s.title)}</span><span class="stage-count">${U.count(list)}/${list.length}</span></summary><ul>${list.map(t => `<li><a href="#${t.id}" ${t === current ? 'aria-current="page"' : ''}>${U.icon(U.status(t))}<span>${esc(t.title)}<span class="vh">, ${U.NAMES[U.status(t)]}</span></span></a></li>`).join('')}</ul></details>`;
}).join('')}</nav>`;

const linkRows = task => `<ul class="rows">${U.links(task).map(l => `<li>${U.out(l.url, esc(l.name))}<span>${esc(l.kind)}</span></li>`).join('')}</ul>`;

function journey() {
  const t = U.openTask(), next = U.after(t), w = U.words(t);
  return `<div class="ws">${side('<h1>My Journey</h1>', `${U.count(U.TASKS)} of ${U.TASKS.length} tasks done`, `Task ${t.t + 1} of ${U.stageTasks(t.s).length} in ${esc(t.stage.title)}`, stageList(t))}
<article class="page" id="${t.id}">
<h2 id="task-title" tabindex="-1">${esc(t.title)}</h2>
<p class="lead">${esc(t.what)}</p>
<dl class="props"><div><dt>Status</dt><dd>${U.statusMenu(t, 'prop', true)}</dd></div><div><dt>Time</dt><dd>${esc(U.time(t))}</dd></div><div><dt>Stage</dt><dd>${t.s + 1}. ${esc(t.stage.title)}</dd></div><div><dt>Why it matters</dt><dd>${esc(t.why)}</dd></div></dl>
<h3>What to do</h3>
${U.stepList(t)}
<div class="actions">${U.doneButton(t)}${U.finished(t) && next ? `<a class="next" href="#${next.id}">Next task: ${esc(next.title)}</a>` : U.skipButton(t)}</div>
<h3>What you may need</h3><p>${esc(t.needs)}</p>
${t.obstacle ? `<details class="toggle" id="hard"><summary>${esc(t.obstacle.title)}</summary><div><p>${esc(t.obstacle.text)}</p>${U.phrases(t).map(p => `<p class="say">You can say: <b>${esc(p)}</b></p>`).join('')}<dl class="words">${w.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b || '')}</dd></div>`).join('')}</dl></div></details>` : ''}
<h3>Trusted links</h3>${linkRows(t)}
<div class="notes">${U.notes(t)}</div>
</article></div>`;
}

function home() {
  const t = U.nextTask();
  const hard = U.TASKS.filter(x => x.obstacle).slice(0, 4);
  return `<div class="home">
<header class="home-head"><h1>Know your next step in the United States.</h1><p class="lead">Imminent is a list of 27 tasks for settling in, from finding a clinic to renting a home. Each one tells you what to do and links to a source you can trust.</p></header>
<div class="home-cols"><section class="today" aria-labelledby="next-title"><p class="today-top">${U.statusMenu(t, 'home', true)}<span>${esc(U.time(t))}</span></p>
<h2 id="next-title"><a href="journey.html#${t.id}">${esc(t.title)}</a></h2><p>${esc(t.what)}</p>${U.stepList(t)}<div class="actions"><a class="btn" href="journey.html#${t.id}">Open this task</a></div></section>
<section class="stages" aria-labelledby="stages-title"><h2 id="stages-title">Every task has a way forward</h2><ul>${U.STAGES.map((s, i) => { const list = U.stageTasks(i), n = U.count(list), first = list.find(x => !U.finished(x)) || list[0];
    return `<li><a href="journey.html#${first.id}"><span>${esc(s.title)}</span><span class="stage-count">${n === list.length ? 'All done' : `${n} of ${list.length} done`}</span></a></li>`; }).join('')}</ul><a class="more" href="journey.html">Go to My Journey →</a></section></div>
<section class="hard" aria-labelledby="hard-title"><div class="hard-head"><h2 id="hard-title">When a task gets hard</h2><a class="more" href="journey.html">Go to My Journey →</a></div><dl>${hard.map(x => `<div><dt><a href="journey.html#${x.id}">${esc(x.obstacle.title)}</a></dt><dd>You can say: ${esc(U.phrases(x)[0])}</dd></div>`).join('')}</dl></section>
<section aria-labelledby="more-title"><h2 id="more-title">More help</h2><ul class="rows">
<li><a href="${U.ROOT}immigration.html">Immigration Support</a><span>Find a lawyer or accredited representative, and check that they are real.</span></li>
<li><a href="${U.ROOT}ice.html">ICE information</a><span>Official information, and rights guides from legal nonprofits.</span></li>
<li><a href="language.html">Language Learning</a><span>Phrases for the store, the bus, the doctor and job interviews.</span></li></ul></section></div>`;
}

function language() {
  const l = U.lesson(), S = U.state;
  const pick = `<div class="level"><label for="level">Your English level</label><select id="level" data-do="lesson" data-key="level">${U.LEVELS.map(v => `<option ${v === S.level ? 'selected' : ''}>${v}</option>`).join('')}</select><p class="help">A1 is beginner. C2 is expert.</p></div>
<nav aria-label="Topics"><ul class="topics">${Object.keys(U.LESSONS).map((k, i) => { const ls = U.topicLessons(k); return `<li><button type="button" id="topic-${i}" data-do="lesson" data-topic="${esc(k)}" ${k === S.topic ? 'aria-current="true"' : ''}><span>${esc(k)}</span><span class="stage-count">${ls.filter(U.lessonDone).length}/${ls.length}</span></button></li>`; }).join('')}</ul></nav>`;
  return `<div class="ws">${side('<h1>Language Learning</h1>', 'Pick a topic. Learn one phrase at a time.', `${esc(S.topic)}, level ${S.level}`, pick)}
<article class="page lesson">
<h2 id="lesson-title" tabindex="-1">${esc(l.title)}</h2>
<p class="phrase" lang="en">${esc(l.phrase)}</p>
<div class="actions">${U.listen(l.phrase)}<a href="${U.ROOT}pronunciation.html">Record yourself</a></div>
<dl class="props"><div><dt>Words</dt><dd><dl class="words">${U.lessonWords(l).map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></dd></div><div><dt>Tip</dt><dd>${esc(l.tip)}</dd></div></dl>
<h3>Check yourself</h3>${U.quiz(l)}<div class="actions">${U.nextLessonButton()}</div>
</article></div>`;
}
U.start({ home, journey, language });
})();
