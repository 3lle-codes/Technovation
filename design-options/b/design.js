/* Design B: Printed handbook. Numbered chapters, margin notes, and tabs down the edge of the page. */
(() => {
'use strict';
const U = UI, { esc } = U;
const num = t => `${t.s + 1}.${t.t + 1}`;
const firstOpen = i => U.stageTasks(i).find(t => !U.finished(t)) || U.stageTasks(i)[0];

/* The numbered tabs a printed guide has on its page edge. */
const tabs = (label, items) => `<nav class="tabs" aria-label="${label}"><ol>${items.join('')}</ol></nav>`;

function entry(t, open) {
  if (!open) return `<li class="entry"><span class="entry-n">${num(t)}</span><a href="#${t.id}">${esc(t.title)}</a><span class="entry-s">${U.status(t) === 'not-started' ? esc(U.time(t)) : U.NAMES[U.status(t)]}</span></li>`;
  const next = U.after(t), w = U.words(t);
  return `<li class="open" id="${t.id}">
<div class="open-head"><span class="entry-n">${num(t)}</span><h2 id="task-title" tabindex="-1">${esc(t.title)}</h2></div>
<div class="open-main"><p class="lead">${esc(t.what)}</p>
${U.stepList(t)}
<div class="actions">${U.doneButton(t)}${U.finished(t) && next ? `<a href="#${next.id}">Go to ${num(next)}, ${esc(next.title)}</a>` : U.skipButton(t)}</div>
${t.obstacle ? `<h3>${esc(t.obstacle.title)}</h3><p>${esc(t.obstacle.text)}</p>${U.phrases(t).map(p => `<p class="quote">${esc(p)}</p>`).join('')}` : ''}
<h3>Where to get help</h3><ol class="refs">${U.links(t).map(l => `<li>${U.out(l.url, esc(l.name))}. ${esc(l.detail)}</li>`).join('')}</ol>
<div class="notes">${U.notes(t)}</div></div>
<aside class="margin" aria-label="Notes on this task"><div><h3>Status</h3>${U.statusMenu(t, 'm', true)}</div><div><h3>Time</h3><p>${esc(U.time(t))}</p></div><div><h3>Why it matters</h3><p>${esc(t.why)}</p></div><div><h3>What you may need</h3><p>${esc(t.needs)}</p></div>
${w.length ? `<div><h3>Words to know</h3><dl>${w.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b || '')}</dd>`).join('')}</dl></div>` : ''}</aside></li>`;
}

function journey() {
  const t = U.openTask(), list = U.stageTasks(t.s), prev = U.STAGES[t.s - 1], next = U.STAGES[t.s + 1];
  return `${tabs('Chapters', U.STAGES.map((s, i) => `<li><a href="#${firstOpen(i).id}" ${i === t.s ? 'aria-current="true"' : ''}><b>${i + 1}</b><span>${esc(s.title)}</span></a></li>`))}
<div class="sheet"><header class="chapter"><span class="chapter-n" aria-hidden="true">${t.s + 1}</span><div><h1><span class="vh">My Journey, chapter ${t.s + 1}: </span>${esc(t.stage.title)}</h1><p>${esc(t.stage.summary)}</p></div><p class="chapter-count">My Journey<br>${U.count(list)} of ${list.length} done here<br>${U.count(U.TASKS)} of ${U.TASKS.length} done in all</p></header>
<ol class="entries">${list.map(x => entry(x, x === t)).join('')}</ol>
<nav class="turn" aria-label="Other chapters">${prev ? `<a href="#${firstOpen(t.s - 1).id}">← ${t.s}. ${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a href="#${firstOpen(t.s + 1).id}">${t.s + 2}. ${esc(next.title)} →</a>` : ''}</nav></div>`;
}

function home() {
  const t = U.nextTask(), hard = U.TASKS.filter(x => x.obstacle).slice(0, 4);
  return `<div class="sheet cover"><header class="cover-head"><h1>Know your next step in the United States.</h1><div><p>A guide to settling in: six chapters, 27 tasks. Each task tells you what to do, what to ask, and where to get real help.</p><p class="cover-next">You are at <b>${num(t)}</b>, ${esc(t.title)}.</p><a class="btn" href="journey.html#${t.id}">Continue at ${num(t)}</a></div></header>
<section aria-labelledby="toc-title"><div class="sec-head"><h2 id="toc-title">Every task has a way forward</h2><a href="journey.html">Go to My Journey →</a></div>
<ol class="toc">${U.STAGES.map((s, i) => `<li><h3><span>${i + 1}</span><a href="journey.html#${firstOpen(i).id}">${esc(s.title)}</a></h3><ol>${U.stageTasks(i).map(x => `<li class="${x === t ? 'here' : ''}"><span class="toc-n">${num(x)}</span><a href="journey.html#${x.id}">${esc(x.title)}</a>${U.status(x) !== 'not-started' ? `<span class="toc-s">${U.NAMES[U.status(x)]}</span>` : ''}</li>`).join('')}</ol></li>`).join('')}</ol></section>
<section aria-labelledby="hard-title"><div class="sec-head"><h2 id="hard-title">When a task gets hard</h2><a href="journey.html">Go to My Journey →</a></div>
<dl class="hard">${hard.map(x => `<div><dt>${esc(x.obstacle.title)}</dt><dd><p class="quote">${esc(U.phrases(x)[0])}</p><a href="journey.html#${x.id}">See ${num(x)}, ${esc(x.title)}</a></dd></div>`).join('')}</dl></section>
<section aria-labelledby="more-title"><div class="sec-head"><h2 id="more-title">Also in this guide</h2></div>
<ul class="also"><li><a href="${U.ROOT}immigration.html">Immigration Support</a> Find a lawyer or accredited representative, and check that they are real.</li><li><a href="${U.ROOT}ice.html">ICE information</a> Official information, and rights guides from legal nonprofits.</li><li><a href="language.html">Language Learning</a> A phrasebook for the store, the bus, the doctor and job interviews.</li></ul></section></div>`;
}

function language() {
  const l = U.lesson(), S = U.state, all = U.topicLessons(S.topic);
  return `${tabs('English level', U.LEVELS.map(v => `<li><button type="button" id="level-${v}" data-do="lesson" data-level="${v}" ${v === S.level ? 'aria-current="true"' : ''}><b>${v}</b><span>${{ A1: 'Beginner', A2: 'Elementary', B1: 'Intermediate', B2: 'Upper intermediate', C1: 'Advanced', C2: 'Expert' }[v]}</span></button></li>`))}
<div class="sheet phrasebook"><header class="book-head"><h1>Language Learning</h1><label for="topic">Topic</label><select id="topic" data-do="lesson" data-key="topic">${Object.keys(U.LESSONS).map(k => `<option ${k === S.topic ? 'selected' : ''}>${esc(k)}</option>`).join('')}</select></header>
<article class="open"><div class="open-main"><h2 id="lesson-title" tabindex="-1">${esc(l.title)}</h2><p class="phrase" lang="en">${esc(l.phrase)}</p>
<div class="actions">${U.listen(l.phrase)}<a href="${U.ROOT}pronunciation.html">Record yourself</a></div>
<h3>Check yourself</h3>${U.quiz(l)}<div class="actions">${U.nextLessonButton()}</div></div>
<aside class="margin" aria-label="Notes on this phrase"><div><h3>Words to know</h3><dl>${U.lessonWords(l).map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></div><div><h3>Tip</h3><p>${esc(l.tip)}</p></div></aside></article>
<section aria-labelledby="all-title"><div class="sec-head"><h2 id="all-title">All phrases: ${esc(S.topic)}</h2></div><ol class="phrases">${all.map((x, i) => `<li ${x.i === l.i ? 'class="here"' : ''}><span class="entry-n">${x.levels}</span><button type="button" class="link" id="phrase-${i}" data-do="lesson" data-level="${x.level}">${esc(x.title)}</button><span lang="en">${esc(x.phrase)}</span><span class="entry-s">${U.lessonDone(x) ? 'Done' : ''}</span></li>`).join('')}</ol></section></div>`;
}
U.start({ home, journey, language });
})();
