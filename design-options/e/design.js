/* Design E: Cut paper. Large blue sheets with space between them, and one big step at a time. */
(() => {
'use strict';
const U = UI, { esc } = U;
const firstOpen = i => U.stageTasks(i).find(t => !U.finished(t)) || U.stageTasks(i)[0];
const stages = here => `<div class="stages">${U.STAGES.map((s, i) => { const l = U.stageTasks(i), n = U.count(l); return `<a class="b stage s${i}" href="journey.html#${firstOpen(i).id}" ${i === here ? 'aria-current="true"' : ''}><span><b>${esc(s.title)}</b><span>${n === l.length ? 'All done' : `${n} of ${l.length} done`}</span></span>${ART[i]}</a>`; }).join('')}</div>`;
function home() {
  const t = U.nextTask(), hard = U.TASKS.filter(x => x.obstacle), h = hard.find(x => x.s === t.s) || hard[0], some = U.count(U.TASKS) > 0;
  return `<div class="wall"><section class="b blue hero"><div><h1>Know your next step in the United States.</h1><a class="btn" href="journey.html#${t.id}">${some ? 'Continue' : 'Start'}: ${esc(t.title)}</a></div>${ART[t.s]}</section>
<div class="head"><h2>Every task has a way forward</h2><a href="journey.html">Go to My Journey →</a></div>${stages()}
<section class="b navy say"><h2>When a task gets hard</h2><p lang="en">${esc(U.phrases(h)[0])}</p><a href="journey.html">Go to My Journey →</a></section>
<section class="col"><h2>More help</h2><ul class="links"><li><a href="${U.ROOT}immigration.html">Immigration Support</a><span>Find a real lawyer or accredited representative.</span></li><li><a href="${U.ROOT}ice.html">ICE information</a><span>Official facts and rights guides.</span></li><li><a href="language.html">Language Learning</a><span>Phrases for the store, the bus and the doctor.</span></li></ul></section></div>`;
}
function journey() {
  const t = U.openTask(), said = U.phrases(t);
  return `<h1 class="vh">My Journey</h1><div class="wall"><div class="pair" id="${t.id}"><header class="b task s${t.s}"><div><h2 id="task-title" tabindex="-1">${esc(t.title)}</h2><p>${esc(t.what)}</p></div>${ART[t.s]}</header><section class="step">${U.stepper(t)}</section></div>
${said.length ? `<section class="b navy say"><h2>What you can say</h2><p lang="en">${esc(said[0])}</p><div class="actions">${U.listen(said.join(' ').replace(/[“”]/g, ''))}</div></section>` : ''}
<section class="col"><h2>Get real help</h2><ul class="links">${U.links(t).map(x => `<li>${U.out(x.url, esc(x.name))}<span>${esc(x.kind)}</span></li>`).join('')}</ul></section>
<section class="col">${U.more('why', 'Why it matters', `<p>${esc(t.why)}</p>`)}${U.more('need', 'What you may need', `<p>${esc(t.needs)}</p>`)}${t.obstacle ? U.more('hard', esc(t.obstacle.title), `<p>${esc(t.obstacle.text)}</p><dl>${U.words(t).map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b || '')}</dd>`).join('')}</dl>`) : ''}${U.more('mine', 'Your notes', U.notes(t))}</section>
<section class="col"><h2>${esc(t.stage.title)}</h2><ul class="rows">${U.stageTasks(t.s).map(x => `<li>${U.statusMenu(x, 'e')}<a href="#${x.id}" ${x === t ? 'aria-current="page"' : ''}>${esc(x.title)}</a></li>`).join('')}</ul></section>
<div class="head"><h2>Other stages</h2></div>${stages(t.s)}</div>`;
}
function language() {
  const l = U.lesson(), S = U.state, p = S.pick;
  return `<div class="wall"><div class="pickbar"><h1>Language Learning</h1><p><label for="topic">Topic</label><select id="topic" data-do="lesson" data-key="topic">${Object.keys(U.LESSONS).map(k => `<option ${k === S.topic ? 'selected' : ''}>${esc(k)}</option>`).join('')}</select></p><p><label for="level">Level</label><select id="level" data-do="lesson" data-key="level">${U.LEVELS.map(v => `<option ${v === S.level ? 'selected' : ''}>${v}</option>`).join('')}</select></p></div>
<section class="b blue phrase"><h2 id="lesson-title" tabindex="-1">${esc(l.title)}</h2><p lang="en">${esc(l.phrase)}</p><div class="actions">${U.listen(l.phrase)}<a href="${U.ROOT}pronunciation.html">Record yourself</a></div></section>
<div class="head"><h2>${esc(l.question)}</h2></div><div class="answers">${l.choices.map((c, i) => `<button type="button" id="pick-${i}" data-do="pick" data-value="${i}" class="b choice ${p === null ? '' : i === l.answer && p === i ? 'is-right' : i === p ? 'is-wrong' : ''}" aria-pressed="${p === i}"><b aria-hidden="true">${'ABC'[i]}</b><span>${esc(c)}</span></button>`).join('')}</div>
<div class="result"><div role="status" class="answer">${p === null ? '' : p === l.answer ? `<b>Correct.</b> ${esc(l.because)}` : '<b>Not quite.</b> Pick another answer.'}</div>${U.nextLessonButton()}</div>
<section class="col"><h2>Words to know</h2><ul class="links">${U.lessonWords(l).map(([a, b]) => `<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join('')}</ul><p class="tip"><b>Tip.</b> ${esc(l.tip)}</p></section></div>`;
}
U.start({ home, journey, language });
})();
