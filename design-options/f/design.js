/* Design F: Say it. You move around by finishing a sentence. One ink, very large words, no boxes. */
(() => {
'use strict';
const U = UI, { esc } = U;
const NEED = ['getting started', 'papers and legal help', 'a place to live', 'school and classes', 'work', 'meeting people'];
const TOPIC = { 'Everyday life': 'everyday life', 'Job interviews': 'a job interview', 'School & education': 'school', 'Social events': 'meeting people', Shopping: 'shopping', Transportation: 'the bus and train', Healthcare: 'the doctor', 'Housing & renting': 'renting a home', Workplace: 'work' };
const mine = s => (s.charAt(0).toLowerCase() + s.slice(1)).replace(/\byour\b/g, 'my');
const bare = s => s.replace(/[“”]/g, '');
const firstOpen = i => U.stageTasks(i).find(t => !U.finished(t)) || U.stageTasks(i)[0];
const arrow = '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/* A blank in the sentence: press it to see the other choices. */
let openBlank = '';
const blank = (id, text) => { const w = text.split(' '), last = w.pop(); return `<button type="button" class="blank" id="blank-${id}" data-do="blank" data-value="${id}" aria-expanded="${openBlank === id}" aria-controls="choices">${esc(w.join(' '))} <span class="end">${esc(last)}${arrow}<i>.</i></span></button>`; };
const choices = lists => openBlank ? `<ul class="choices" id="choices">${lists[openBlank].join('')}</ul>` : '';
const speak = (text, id) => `<button type="button" class="link hear" id="${id}" data-do="say" data-value="${esc(bare(text))}">Listen</button>`;

function home() {
  const t = U.nextTask(), hard = U.TASKS.filter(x => x.obstacle).slice(0, 4);
  return `<div class="col"><h1>Know your next step in the United States.</h1><p class="lead">27 tasks for settling in. Each one tells you what to do, what to say, and who can really help.</p>
<h2 class="ask" id="ask">I need help with</h2><ul class="needs" aria-labelledby="ask">${U.STAGES.map((s, i) => { const l = U.stageTasks(i), n = U.count(l); return `<li><details id="need-${i}" ${i === t.s ? 'open' : ''}><summary><span class="need">${NEED[i]}</span><span class="n">${n === l.length ? 'all done' : `${n} of ${l.length} done`}</span></summary><ul>${l.map(x => `<li><a href="journey.html#${x.id}">I want to ${esc(mine(x.title))}</a>${U.status(x) === 'not-started' ? '' : ` <span>${U.NAMES[U.status(x)]}</span>`}</li>`).join('')}</ul></details></li>`; }).join('')}</ul>
<div class="pair"><section><h2>Every task has a way forward</h2><p>Right now you can ${esc(t.title.charAt(0).toLowerCase() + t.title.slice(1))}. It takes <span class="end">${esc(U.time(t))}</span>.</p><a class="btn" href="journey.html#${t.id}">Open this task</a> <a class="go" href="journey.html">Go to My Journey →</a></section>
<section><h2>More help</h2><ul class="plainlist"><li><a href="${U.ROOT}immigration.html">Immigration Support</a>: find a lawyer or accredited representative.</li><li><a href="${U.ROOT}ice.html">ICE information</a>: official information and rights guides.</li><li><a href="language.html">Language Learning</a>: phrases for real places.</li></ul></section></div>
<section class="hard"><div class="head"><h2>When a task gets hard</h2><a href="journey.html">Go to My Journey →</a></div><ul>${hard.map((x, i) => `<li><p class="quote">${esc(U.phrases(x)[0])}</p><p>${speak(U.phrases(x)[0], 'hear-' + i)} <a href="journey.html#${x.id}">${esc(x.obstacle.title)}</a></p></li>`).join('')}</ul></section></div>`;
}

function journey() {
  const t = U.openTask(), next = U.after(t), said = U.phrases(t), w = U.words(t);
  const lists = { need: U.STAGES.map((s, i) => `<li><a href="#${firstOpen(i).id}" ${i === t.s ? 'aria-current="true"' : ''}>${NEED[i]}</a></li>`), task: U.stageTasks(t.s).map(x => `<li>${U.icon(U.status(x))}<a href="#${x.id}" ${x === t ? 'aria-current="true"' : ''}>${esc(mine(x.title))}<span class="vh">, ${U.NAMES[U.status(x)]}</span></a></li>`) };
  return `<div class="col"><div class="sentence"><h1 class="vh">My Journey</h1><p>I need help with ${blank('need', NEED[t.s])} I want to ${blank('task', mine(t.title))}</p>${choices(lists)}</div>
<article id="${t.id}"><h2 class="vh" id="task-title" tabindex="-1">${esc(t.title)}</h2>
<div class="facts">${U.statusMenu(t, 'f', true)}<span>${esc(U.time(t))}</span><span>${U.count(U.TASKS)} of 27 tasks done</span></div>
<div class="two"><section><h3>Do this</h3>${U.stepList(t)}<div class="actions">${U.doneButton(t)}${U.finished(t) && next ? `<a href="#${next.id}">Next: ${esc(mine(next.title))}</a>` : U.skipButton(t)}</div></section>
<section>${said.length ? `<h3>Say this</h3>${said.map(p => `<p class="quote" lang="en">${esc(p)}</p>`).join('')}<p class="hearrow">${U.listen(bare(said.join(' ')))}</p>` : `<h3>Why it matters</h3><p>${esc(t.why)}</p>`}<h3>Ask these people</h3><ul class="plainlist">${U.links(t).map(l => `<li>${U.out(l.url, esc(l.name))}<br>${esc(l.kind)}</li>`).join('')}</ul></section></div>
<div class="two small">${said.length ? `<section><h3>Why it matters</h3><p>${esc(t.why)}</p></section>` : ''}<section><h3>What you may need</h3><p>${esc(t.needs)}</p></section>${t.obstacle ? `<section><h3>${esc(t.obstacle.title)}</h3><p>${esc(t.obstacle.text)}</p></section><section><h3>Words to know</h3><dl>${w.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b || '')}</dd></div>`).join('')}</dl></section>` : ''}<section class="notes">${U.notes(t)}</section></div></article></div>`;
}

function language() {
  const l = U.lesson(), S = U.state;
  const lists = { topic: Object.keys(TOPIC).map((k, i) => `<li><button type="button" id="topic-${i}" data-do="choose" data-topic="${esc(k)}" ${k === S.topic ? 'aria-current="true"' : ''}>${TOPIC[k]}</button></li>`), level: U.LEVELS.map(v => `<li><button type="button" id="level-${v}" data-do="choose" data-level="${v}" ${v === S.level ? 'aria-current="true"' : ''}>${v}${v === 'A1' ? ', beginner' : v === 'C2' ? ', expert' : ''}</button></li>`) };
  return `<div class="col"><div class="sentence"><h1 class="vh">Language Learning</h1><p>I want English for ${blank('topic', TOPIC[S.topic])} My level is ${blank('level', S.level)}</p>${choices(lists)}</div>
<h2 id="lesson-title" class="where" tabindex="-1">${esc(l.title)}</h2><p class="giant" lang="en">${esc(l.phrase)}</p><div class="actions">${U.listen(l.phrase)}<a href="${U.ROOT}pronunciation.html">Record yourself</a></div>
<div class="two"><section><h3>Check yourself</h3>${U.quiz(l)}<div class="actions">${U.nextLessonButton()}</div></section><section><h3>Words to know</h3><dl>${U.lessonWords(l).map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl><h3>Tip</h3><p>${esc(l.tip)}</p></section></div></div>`;
}
U.act.blank = b => { openBlank = openBlank === b.dataset.value ? '' : b.dataset.value; U.draw(b.id); };
U.act.choose = b => { openBlank = ''; U.act.lesson(b); };
document.addEventListener('click', ev => { if (ev.target.closest('.choices a')) { openBlank = ''; const same = ev.target.closest('a').hash === location.hash; if (same) U.draw(); } });
U.start({ home, journey, language });
})();
