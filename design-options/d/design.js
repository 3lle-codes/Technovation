/* Design D: Your street. The six stages are six places on one street, drawn like the logo. */
(() => {
'use strict';
const U = UI, { esc } = U;
const firstOpen = i => U.stageTasks(i).find(t => !U.finished(t)) || U.stageTasks(i)[0];
const bare = s => s.replace(/[“”]/g, '');
const bubble = (text, cls = '') => `<div class="bubble ${cls}"><p lang="en">${esc(bare(text))}</p><svg viewBox="0 0 50 40" aria-hidden="true"><path d="M4 3Q12 22 4 37 28 30 42 3" fill="#fff" stroke="#1d1d22" stroke-width="4.5" stroke-linejoin="round"/></svg></div>`;
const street = here => `<nav class="street" aria-label="Stages of My Journey"><ol>${U.STAGES.map((s, i) => { const l = U.stageTasks(i), n = U.count(l);
  return `<li class="${here === i ? 'here' : ''}"><a href="journey.html#${firstOpen(i).id}">${here === i ? `<span class="you">${ART.person}</span>` : ''}${ART.place(i)}<span class="sidewalk"><b>${esc(s.title)}</b><span>${n === l.length ? 'All done' : `${n} of ${l.length} done`}</span></span></a></li>`; }).join('')}</ol></nav>`;

function home() {
  const t = U.nextTask(), hard = U.TASKS.filter(x => x.obstacle), h = hard.find(x => x.s === t.s) || hard[0], some = U.count(U.TASKS) > 0;
  return `<section class="scene"><div class="in hero"><h1>Know your next step in the United States.</h1><a class="btn" href="journey.html#${t.id}">${some ? 'Continue' : 'Start'}: ${esc(t.title)}</a></div>${street(t.s)}</section>
<section class="in talk"><div><h2>When a task gets hard</h2><p>Each task gives you words to say out loud.</p><a href="journey.html">Go to My Journey →</a></div><div>${bubble(U.phrases(h)[0])}<span class="speaker">${ART.person}</span></div></section>
<section class="in ways"><h2>Every task has a way forward</h2><ul><li><a href="${U.ROOT}immigration.html">Immigration Support</a><span>Find a real lawyer or accredited representative.</span></li><li><a href="${U.ROOT}ice.html">ICE information</a><span>Official facts and rights guides.</span></li><li><a href="language.html">Language Learning</a><span>Phrases for the store, the bus and the doctor.</span></li></ul><a class="go" href="journey.html">Go to My Journey →</a></section>`;
}

function journey() {
  const t = U.openTask(), said = U.phrases(t), others = U.stageTasks(t.s);
  return `<h1 class="vh">My Journey</h1><section class="scene place" id="${t.id}"><div class="in"><div><p class="stage">${esc(t.stage.title)}</p><h2 id="task-title" tabindex="-1">${esc(t.title)}</h2><p class="lead">${esc(t.what)}</p></div><div class="building">${ART.place(t.s)}<span class="you">${ART.person}</span></div></div></section>
<section class="in do">${U.stepper(t)}</section>
${said.length ? `<section class="pale"><div class="in talk"><div><h2>What you can say</h2><div class="actions">${U.listen(bare(said.join(' ')))}</div></div><div>${bubble(said[0], 'mid')}<span class="speaker">${ART.person}</span></div></div></section>` : ''}
<section class="in read"><h2>Get real help</h2><ul class="links">${U.links(t).map(l => `<li>${U.out(l.url, esc(l.name))}<span>${esc(l.kind)}</span></li>`).join('')}</ul></section>
<section class="in read">${U.more('why', 'Why it matters', `<p>${esc(t.why)}</p>`)}${U.more('need', 'What you may need', `<p>${esc(t.needs)}</p>`)}${t.obstacle ? U.more('hard', esc(t.obstacle.title), `<p>${esc(t.obstacle.text)}</p><dl>${U.words(t).map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b || '')}</dd>`).join('')}</dl>`) : ''}${U.more('mine', 'Your notes', U.notes(t))}</section>
<section class="in read"><h2>In this building</h2><ul class="floors">${others.map(x => `<li>${U.statusMenu(x, 'd')}<a href="#${x.id}" ${x === t ? 'aria-current="page"' : ''}>${esc(x.title)}</a></li>`).join('')}</ul></section>
<section class="scene end"><div class="in"><h2>Walk to another place</h2></div>${street(t.s)}</section>`;
}

function language() {
  const l = U.lesson(), S = U.state;
  const spot = { 'Job interviews': 4, Workplace: 4, 'School & education': 3, 'Housing & renting': 2, Transportation: 0 }[S.topic] ?? 5;
  return `<div class="in book"><h1>Language Learning</h1><p><label for="topic">Topic</label><select id="topic" data-do="lesson" data-key="topic">${Object.keys(U.LESSONS).map(k => `<option ${k === S.topic ? 'selected' : ''}>${esc(k)}</option>`).join('')}</select></p><p><label for="level">Level</label><select id="level" data-do="lesson" data-key="level">${U.LEVELS.map(v => `<option ${v === S.level ? 'selected' : ''}>${v}</option>`).join('')}</select></p></div>
<section class="scene lesson"><div class="in"><h2 id="lesson-title" tabindex="-1">${esc(l.title)}</h2>${bubble(l.phrase, 'big')}<div class="cast"><span class="you">${ART.person}</span><span class="clerk">${['Everyday life', 'Shopping'].includes(S.topic) ? ART.counter : ART.place(spot)}</span></div></div></section>
<div class="in listenbar"><div class="actions">${U.listen(l.phrase)}<a href="${U.ROOT}pronunciation.html">Record yourself</a></div></div>
<section class="in read check"><h2>Check yourself</h2>${U.quiz(l)}<div class="actions">${U.nextLessonButton()}</div></section>
<section class="in read"><h2>Words to know</h2><dl class="words">${U.lessonWords(l).map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl><p class="tip"><b>Tip.</b> ${esc(l.tip)}</p></section>`;
}
U.start({ home, journey, language });
})();
