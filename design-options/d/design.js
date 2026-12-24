/* Design D: Your street. The six stages are six places on one street, drawn like the logo. */
(() => {
'use strict';
const U = UI, { esc } = U;
const firstOpen = i => U.stageTasks(i).find(t => !U.finished(t)) || U.stageTasks(i)[0];
const check = on => `<svg class="tick" viewBox="0 0 30 30" aria-hidden="true"><path d="M4 5Q15 3 26 5 27 15 25 26 15 27 4 25 3 15 4 5Z" fill="${on ? '#1857a4' : '#fff'}" stroke="#1d1d22" stroke-width="2.6"/>${on ? '<path d="M8 15l5 6L23 8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' : ''}</svg>`;
const bubble = (html, cls = '') => `<div class="bubble ${cls}">${html}<svg viewBox="0 0 50 40" aria-hidden="true"><path d="M4 3Q12 22 4 37 28 30 42 3" fill="#fff" stroke="#1d1d22" stroke-width="4.5" stroke-linejoin="round"/></svg></div>`;

function home() {
  const t = U.nextTask(), hard = U.TASKS.filter(x => x.obstacle).slice(0, 4), some = U.count(U.TASKS) > 0;
  return `<section class="scene"><div class="in"><h1>Know your next step in the United States.</h1></div>
<nav class="street" aria-label="Stages of My Journey"><ol>${U.STAGES.map((s, i) => { const l = U.stageTasks(i), n = U.count(l), here = i === t.s;
    return `<li class="${here ? 'here' : ''}"><a href="journey.html#${firstOpen(i).id}">${here ? `<span class="you">${ART.person}</span>` : ''}${ART.place(i)}<span class="sidewalk"><b>${esc(s.title)}</b><span>${n === l.length ? 'All done' : `${n} of ${l.length} done`}</span></span></a></li>`; }).join('')}</ol></nav></section>
<div class="in"><section class="next" aria-labelledby="next-title"><div><h2 id="next-title">${some ? 'You are here' : 'Start here'}: ${esc(t.title.charAt(0).toLowerCase() + t.title.slice(1))}</h2><p>${esc(t.what)}</p><a class="btn" href="journey.html#${t.id}">Open this task</a></div>
<p class="about">Imminent has 27 tasks for settling in. Each one tells you what to do, what to say, and where to get real help. Go in order, or walk to the place you need.</p></section>
<section aria-labelledby="hard-title"><div class="head"><h2 id="hard-title">When a task gets hard</h2><a href="journey.html">Go to My Journey →</a></div><p>Take these words with you.</p>
<ul class="says">${hard.map(x => `<li>${bubble(`<p>${esc(U.phrases(x)[0].replace(/[“”]/g, ''))}</p>`)}<a href="journey.html#${x.id}">${esc(x.obstacle.title)}</a></li>`).join('')}</ul></section>
<section aria-labelledby="way-title"><div class="head"><h2 id="way-title">Every task has a way forward</h2><a href="journey.html">Go to My Journey →</a></div>
<ul class="other"><li><a href="${U.ROOT}immigration.html">Immigration Support</a><span>Find a lawyer or accredited representative, and check that they are real.</span></li><li><a href="${U.ROOT}ice.html">ICE information</a><span>Official information, and rights guides from legal nonprofits.</span></li><li><a href="language.html">Language Learning</a><span>Phrases for the store, the bus, the doctor and job interviews.</span></li></ul></section></div>`;
}

/* The stage is a building and each task is a floor. A light turns on when the task is done. */
const floors = t => `<nav class="building" aria-label="Tasks in ${esc(t.stage.title)}"><svg class="roof" viewBox="0 0 320 54" preserveAspectRatio="none" aria-hidden="true"><path d="M6 51Q80 30 160 5 240 28 314 51Z" fill="#1857a4" stroke="#1d1d22" stroke-width="5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>
<p>${esc(t.stage.title)}</p><ol>${U.stageTasks(t.s).map(x => `<li><a href="#${x.id}" ${x === t ? 'aria-current="page"' : ''}><svg class="window is-${U.status(x)}" viewBox="0 0 40 44" aria-hidden="true"><path d="M4 4Q20 2 36 4 38 22 36 40 20 42 4 40 2 22 4 4Z"/><path d="M20 4V40M4 22H36"/></svg><span>${esc(x.title)}<small>${U.NAMES[U.status(x)]}</small></span></a></li>`).join('')}</ol></nav>`;

function journey() {
  const t = U.openTask(), next = U.after(t), w = U.words(t), said = U.phrases(t);
  return `<div class="strip"><nav class="in" aria-label="Stages"><h1>My Journey</h1><ol>${U.STAGES.map((s, i) => `<li><a href="#${firstOpen(i).id}" ${i === t.s ? 'aria-current="true"' : ''}>${ART.place(i)}<span>${esc(s.title)}</span></a></li>`).join('')}</ol></nav></div>
<div class="in work" id="${t.id}"><article><h2 id="task-title" tabindex="-1">${esc(t.title)}</h2><p class="lead">${esc(t.what)}</p>
<div class="meta">${U.statusMenu(t, 'd', true)}<span>${esc(U.time(t))}</span></div>
<h3>What to do</h3><ol class="steps">${t.how.map((x, i) => `<li><label><input type="checkbox" id="step-${t.id}-${i}" data-do="step" data-task="${t.id}" data-value="${i}" ${U.steps(t)[i] ? 'checked' : ''}>${check(U.steps(t)[i])}<span class="step-text">${esc(x)}</span></label></li>`).join('')}</ol>
<div class="actions">${U.doneButton(t)}${U.finished(t) && next ? `<a href="#${next.id}">Next: ${esc(next.title)}</a>` : U.skipButton(t)}</div>
${said.length ? `<section class="talk"><h3>What you can say</h3>${said.map(p => bubble(`<p lang="en">${esc(p.replace(/[“”]/g, ''))}</p>`)).join('')}<div class="talker">${ART.person}<div>${U.listen(said.join(' ').replace(/[“”]/g, ''))}</div></div></section>` : ''}
<h3>Trusted links</h3><ul class="other">${U.links(t).map(l => `<li>${U.out(l.url, esc(l.name))}<span>${esc(l.kind)}</span></li>`).join('')}</ul></article>
<aside>${floors(t)}<h3>Why it matters</h3><p>${esc(t.why)}</p><h3>What you may need</h3><p>${esc(t.needs)}</p>
${t.obstacle ? `<details id="hard"><summary>${esc(t.obstacle.title)}</summary><p>${esc(t.obstacle.text)}</p><dl>${w.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b || '')}</dd>`).join('')}</dl></details>` : ''}<div class="notes">${U.notes(t)}</div></aside></div>`;
}

function language() {
  const l = U.lesson(), S = U.state;
  return `<div class="in book"><div class="book-head"><h1>Language Learning</h1><p><label for="topic">Topic</label><select id="topic" data-do="lesson" data-key="topic">${Object.keys(U.LESSONS).map(k => `<option ${k === S.topic ? 'selected' : ''}>${esc(k)}</option>`).join('')}</select></p><p><label for="level">Level</label><select id="level" data-do="lesson" data-key="level">${U.LEVELS.map(v => `<option ${v === S.level ? 'selected' : ''}>${v}</option>`).join('')}</select></p></div></div>
<section class="scene lesson-scene"><div class="in"><h2 id="lesson-title" tabindex="-1">${esc(l.title)}</h2>${bubble(`<p lang="en">${esc(l.phrase)}</p>`, 'big')}<div class="cast"><span class="you">${ART.person}</span><span class="listen-row">${U.listen(l.phrase)}<a href="${U.ROOT}pronunciation.html">Record yourself</a></span>${['Everyday life', 'Shopping'].includes(S.topic) ? `<span class="clerk">${ART.counter}</span>` : `<span class="clerk place">${ART.place({ 'Job interviews': 4, Workplace: 4, 'School & education': 3, 'Housing & renting': 2, Transportation: 0 }[S.topic] ?? 5)}</span>`}</div></div></section>
<div class="in learn"><section><h3>Check yourself</h3>${U.quiz(l)}<div class="actions">${U.nextLessonButton()}</div></section><section><h3>Words to know</h3><dl>${U.lessonWords(l).map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl><h3>Tip</h3><p>${esc(l.tip)}</p></section></div>`;
}
U.start({ home, journey, language });
})();
