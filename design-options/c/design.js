/* Design C: Route map. The journey is one line. Stages are stations and tasks are stops. */
(() => {
'use strict';
const U = UI, { esc } = U;
const firstOpen = i => U.stageTasks(i).find(t => !U.finished(t)) || U.stageTasks(i)[0];
const dot = kind => `<span class="dot dot-${kind}" aria-hidden="true"></span>`;
const kindOf = (t, here) => t === here ? 'here' : U.status(t) === 'completed' ? 'done' : U.status(t) === 'skipped' ? 'skip' : 'todo';

/* The strip across the top: always shows the whole line and where you are. */
const strip = (label, items) => `<nav class="strip" aria-label="${label}"><ol style="--n:${items.length}">${items.map(x => `<li class="${x.done ? 'done' : ''} ${x.here ? 'here' : ''}">${x.html(dot(x.here ? 'here' : x.done ? 'done' : 'todo'))}</li>`).join('')}</ol></nav>`;

function journey() {
  const t = U.openTask(), list = U.stageTasks(t.s), next = U.after(t), w = U.words(t);
  const stop = x => `<li class="stop is-${kindOf(x)}">${dot(kindOf(x))}<a href="#${x.id}">${esc(x.title)}</a><span>${U.status(x) === 'not-started' ? esc(U.time(x)) : U.NAMES[U.status(x)]}</span></li>`;
  return `<div class="sign"><div class="in">${strip('Stages', U.STAGES.map((s, i) => { const l = U.stageTasks(i); return { here: i === t.s, done: l.every(U.finished), html: d => `<a href="#${firstOpen(i).id}" ${i === t.s ? 'aria-current="true"' : ''}>${d}<span class="strip-name">${esc(s.title)}</span><span class="strip-count">${U.count(l)} of ${l.length}</span></a>` }; }))}
<div class="sign-main"><h1>My Journey</h1><p class="where"><span class="where-stage">${esc(t.stage.title)}, </span>stop ${t.t + 1} of ${list.length}</p><h2 id="task-title" tabindex="-1">${esc(t.title)}</h2><p class="sign-what">${esc(t.what)}</p></div></div></div>
<div class="in ride" id="${t.id}"><div class="line">
${t.t ? `<details class="behind" id="behind"><summary>${dot('done')}<span>${t.t} earlier ${t.t === 1 ? 'stop' : 'stops'} in this stage</span></summary><ol>${list.slice(0, t.t).map(stop).join('')}</ol></details>` : ''}
<section class="here-block" aria-labelledby="do-title">${dot('here')}<h3 id="do-title">What to do at this stop</h3>${U.stepList(t)}<div class="actions">${U.doneButton(t, 'Mark this stop done', 'Done. Undo')}${U.skipButton(t)}</div></section>
<ol class="ahead">${list.slice(t.t + 1).map((x, i) => i ? stop(x) : `<li class="stop next-stop is-${kindOf(x)}">${dot(kindOf(x))}<span>Next stop</span><a href="#${x.id}">${esc(x.title)}</a></li>`).join('')}
${U.STAGES[t.s + 1] ? `<li class="stop station">${dot('station')}<span>Next stage</span><a href="#${firstOpen(t.s + 1).id}">${esc(U.STAGES[t.s + 1].title)}</a></li>` : `<li class="stop station">${dot('station')}<b>End of the line. You can go back to any stop.</b></li>`}</ol></div>
<aside class="platform" aria-label="Help at this stop"><section><h3>Why it matters</h3><p>${esc(t.why)}</p></section><section><h3>What you may need</h3><p>${esc(t.needs)}</p></section>
${t.obstacle ? `<section><h3>${esc(t.obstacle.title)}</h3>${U.phrases(t).map(p => `<p>You can say: <b>${esc(p)}</b></p>`).join('')}<details class="more-help" id="hard"><summary>More on this, and words to know</summary><p>${esc(t.obstacle.text)}</p><dl>${w.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b || '')}</dd>`).join('')}</dl></details></section>` : ''}
<section><h3>Trusted links</h3><ul class="links">${U.links(t).map(l => `<li>${U.out(l.url, esc(l.name))}<span>${esc(l.kind)}</span></li>`).join('')}</ul></section>
<section class="notes">${U.notes(t)}</section></aside></div>`;
}

function home() {
  const t = U.nextTask(), hard = U.TASKS.filter(x => x.obstacle).slice(0, 4);
  return `<div class="in home"><header class="home-head"><h1>Know your next step in the United States.</h1><p>Settling in is 27 tasks. Here they are as stops on one line. Go in order, or start at the stop you need today.</p></header>
<section class="here-sign" aria-labelledby="here-title"><p>${U.count(U.TASKS) ? 'You are here' : 'Start here'}: ${esc(t.stage.title)}, stop ${t.t + 1} of ${U.stageTasks(t.s).length}</p><h2 id="here-title">${esc(t.title)}</h2><a class="btn" href="journey.html#${t.id}">Go to this stop</a></section>
<section aria-labelledby="map-title"><div class="head"><h2 id="map-title">Every task has a way forward</h2><a href="journey.html">Go to My Journey →</a></div>
<ol class="map">${U.STAGES.map((s, i) => { const l = U.stageTasks(i), done = l.every(U.finished), here = i === t.s; return `<li class="${done ? 'done' : ''} ${here ? 'here' : ''}"><details class="branch" id="branch-${i}" ${here ? 'open' : ''}><summary>${dot(here ? 'here' : done ? 'done' : 'todo')}<h3>${esc(s.title)}</h3><span class="map-count">${U.count(l)} of ${l.length} done</span></summary><ol>${l.map(x => `<li class="is-${kindOf(x, t)}">${dot(kindOf(x, t))}<a href="journey.html#${x.id}">${esc(x.title)}<span class="vh">, ${U.NAMES[U.status(x)]}</span></a></li>`).join('')}</ol></details></li>`; }).join('')}</ol></section>
<section aria-labelledby="hard-title"><div class="head"><h2 id="hard-title">When a task gets hard</h2><a href="journey.html">Go to My Journey →</a></div><ul class="hard">${hard.map(x => `<li><a href="journey.html#${x.id}">${esc(x.obstacle.title)}</a><p>You can say: ${esc(U.phrases(x)[0])}</p></li>`).join('')}</ul></section>
<section aria-labelledby="more-title"><div class="head"><h2 id="more-title">Other lines</h2></div><ul class="hard"><li><a href="${U.ROOT}immigration.html">Immigration Support</a><p>Find a lawyer or accredited representative, and check that they are real.</p></li><li><a href="${U.ROOT}ice.html">ICE information</a><p>Official information, and rights guides from legal nonprofits.</p></li><li><a href="language.html">Language Learning</a><p>Phrases for the store, the bus, the doctor and job interviews.</p></li><li><a href="${U.ROOT}communities.html">Communities</a><p>Groups and places near you.</p></li></ul></section></div>`;
}

/* A lesson is a short ride with three stops. Only one is open at a time. */
function language() {
  const l = U.lesson(), S = U.state, all = U.topicLessons(S.topic);
  const parts = [
    ['Listen and repeat', `<div class="actions">${U.listen(l.phrase)}<a href="${U.ROOT}pronunciation.html">Record yourself</a></div><p class="tip">${esc(l.tip)}</p>`, 'Next: words'],
    ['Learn the words', `<dl class="words">${U.lessonWords(l).map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`, 'Next: check yourself'],
    ['Check yourself', `${U.quiz(l)}<div class="actions">${U.nextLessonButton()}</div>`]
  ];
  return `<div class="sign"><div class="in">${strip(`Lessons in ${esc(S.topic)}`, all.map((x, i) => ({ here: x.i === l.i, done: U.lessonDone(x), html: d => `<button type="button" id="stop-${i}" data-do="lesson" data-level="${x.level}" ${x.i === l.i ? 'aria-current="true"' : ''}>${d}<span class="strip-name">${esc(x.title)}</span><span class="strip-count">${x.levels}</span></button>` })))}
<div class="sign-main"><h1>Language Learning</h1><p class="where"><span class="where-stage">${esc(S.topic)}, </span>level ${l.levels}</p><h2 id="lesson-title" tabindex="-1">${esc(l.title)}</h2><p class="phrase" lang="en">${esc(l.phrase)}</p></div></div></div>
<div class="in ride"><ol class="line parts">${parts.map(([name, body, go], i) => `<li class="part ${i === S.step ? 'is-open' : ''}">${dot(i === S.step ? 'here' : i < S.step ? 'done' : 'todo')}<h3><button type="button" id="part-${i}" data-do="part" data-value="${i}" aria-expanded="${i === S.step}">${name}</button></h3>${i === S.step ? `<div class="part-body">${body}${go ? `<button type="button" class="btn btn-quiet go" id="go-${i}" data-do="part" data-value="${i + 1}">${go}</button>` : ''}</div>` : ''}</li>`).join('')}</ol>
<aside class="platform"><section aria-labelledby="lines-title"><h3 id="lines-title">Change topic</h3><ul class="topics">${Object.keys(U.LESSONS).map((k, i) => { const ls = U.topicLessons(k); return `<li><button type="button" id="topic-${i}" data-do="lesson" data-topic="${esc(k)}" ${k === S.topic ? 'aria-current="true"' : ''}><span>${esc(k)}</span><span>${ls.filter(U.lessonDone).length} of ${ls.length}</span></button></li>`; }).join('')}</ul></section></aside></div>`;
}
U.start({ home, journey, language });
if (matchMedia('(min-width:1000px)').matches) document.querySelectorAll('.branch').forEach(d => { d.open = true; });
})();
