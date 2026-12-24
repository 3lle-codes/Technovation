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
  const t = U.nextTask(), hard = U.TASKS.filter(x => x.obstacle), h = hard.find(x => x.s === t.s) || hard[0], some = U.count(U.TASKS) > 0;
  return `<div class="col"><h1>Know your next step in the United States.</h1><h2 class="ask" id="ask">I need help with</h2><ul class="needs" aria-labelledby="ask">${U.STAGES.map((s, i) => { const l = U.stageTasks(i), n = U.count(l); return `<li><details id="need-${i}"><summary><span class="need">${NEED[i]}</span><span class="n">${n === l.length ? 'all done' : n || i === t.s && some ? `${n} of ${l.length} done` : ''}</span></summary><ul>${l.map(x => `<li><a href="journey.html#${x.id}">I want to ${esc(mine(x.title))}</a></li>`).join('')}</ul></details></li>`; }).join('')}</ul>
<section class="next"><h2>Every task has a way forward</h2><p>${some ? 'Your next one' : 'The first one'}: ${esc(t.title.charAt(0).toLowerCase() + t.title.slice(1))}.</p><div class="actions"><a class="btn" href="journey.html#${t.id}">Open this task</a><a href="journey.html">Go to My Journey →</a></div></section>
<section class="next"><h2>When a task gets hard</h2><p class="quote" lang="en">${esc(U.phrases(h)[0])}</p><div class="actions">${speak(U.phrases(h)[0], 'hear-0')}<a href="journey.html">Go to My Journey →</a></div></section>
<section class="next"><h2>More help</h2><ul class="links"><li><a href="${U.ROOT}immigration.html">Immigration Support</a><span>Find a real lawyer or accredited representative.</span></li><li><a href="${U.ROOT}ice.html">ICE information</a><span>Official facts and rights guides.</span></li><li><a href="language.html">Language Learning</a><span>Phrases for the store, the bus and the doctor.</span></li></ul></section></div>`;
}

function journey() {
  const t = U.openTask(), next = U.after(t), said = U.phrases(t);
  const lists = { need: U.STAGES.map((s, i) => `<li><a href="#${firstOpen(i).id}" ${i === t.s ? 'aria-current="true"' : ''}>${NEED[i]}</a></li>`), task: U.stageTasks(t.s).map(x => `<li>${U.icon(U.status(x))}<a href="#${x.id}" ${x === t ? 'aria-current="true"' : ''}>${esc(mine(x.title))}<span class="vh">, ${U.NAMES[U.status(x)]}</span></a></li>`) };
  return `<div class="col"><div class="sentence"><h1 class="vh">My Journey</h1><p><span class="line">I need help with ${blank('need', NEED[t.s])}</span> <span class="line">I want to ${blank('task', mine(t.title))}</span></p>${choices(lists)}</div>
<article id="${t.id}"><section class="part"><div><h2 id="task-title" tabindex="-1"><span class="vh">${esc(t.title)}: </span>Do this</h2>${U.statusMenu(t, 'f', true)}</div><div>${U.stepList(t)}<div class="actions">${U.doneButton(t)}${U.finished(t) && next ? `<a href="#${next.id}">Next: ${esc(mine(next.title))}</a>` : U.skipButton(t)}</div></div></section>
${said.length ? `<section class="part"><h2>Say this</h2><div><p class="quote" lang="en">${esc(said[0])}</p><div class="actions">${U.listen(bare(said.join(' ')))}</div></div></section>` : ''}
<section class="part"><h2>Ask these people</h2><ul class="links">${U.links(t).map(l => `<li>${U.out(l.url, esc(l.name))}<span>${esc(l.kind)}</span></li>`).join('')}</ul></section>
<section class="part"><h2>Know more</h2><div>${U.more('why', 'Why it matters', `<p>${esc(t.why)}</p>`)}${U.more('need', 'What you may need', `<p>${esc(t.needs)}</p>`)}${t.obstacle ? U.more('hard', esc(t.obstacle.title), `<p>${esc(t.obstacle.text)}</p><dl>${U.words(t).map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b || '')}</dd>`).join('')}</dl>`) : ''}${U.more('mine', 'Your notes', U.notes(t))}</div></section></article></div>`;
}

function language() {
  const l = U.lesson(), S = U.state;
  const lists = { topic: Object.keys(TOPIC).map((k, i) => `<li><button type="button" id="topic-${i}" data-do="choose" data-topic="${esc(k)}" ${k === S.topic ? 'aria-current="true"' : ''}>${TOPIC[k]}</button></li>`), level: U.LEVELS.map(v => `<li><button type="button" id="level-${v}" data-do="choose" data-level="${v}" ${v === S.level ? 'aria-current="true"' : ''}>${v}${v === 'A1' ? ', beginner' : v === 'C2' ? ', expert' : ''}</button></li>`) };
  return `<div class="col"><div class="sentence small"><h1 class="vh">Language Learning</h1><p>I want English for ${blank('topic', TOPIC[S.topic])} My level is ${blank('level', S.level)}</p>${choices(lists)}</div>
<section class="lesson"><h2 id="lesson-title" tabindex="-1">${esc(l.title)}</h2><p class="giant" lang="en">${esc(l.phrase)}</p><div class="actions">${U.listen(l.phrase)}<a href="${U.ROOT}pronunciation.html">Record yourself</a></div></section>
<section class="part"><h2>Check yourself</h2><div>${U.quiz(l)}<div class="actions">${U.nextLessonButton()}</div></div></section>
<section class="part"><h2>Words to know</h2><div><ul class="links">${U.lessonWords(l).map(([a, b]) => `<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join('')}</ul><p class="tip"><b>Tip.</b> ${esc(l.tip)}</p></div></section></div>`;
}
U.act.blank = b => { openBlank = openBlank === b.dataset.value ? '' : b.dataset.value; U.draw(b.id); };
U.act.choose = b => { openBlank = ''; U.act.lesson(b); };
document.addEventListener('click', ev => { if (ev.target.closest('.choices a')) { openBlank = ''; const same = ev.target.closest('a').hash === location.hash; if (same) U.draw(); } });
U.start({ home, journey, language });
})();
