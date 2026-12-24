/* Parts the designs share: saved demo state, the header, the menu, and the button actions.
   Each design has its own design.js, which decides what the pages look like.
   This is a mock-up. It keeps its own demo progress and never touches real saved progress. */
(() => {
'use strict';
const { STAGES, LINKS, LESSONS, LEVELS } = IM;
const ROOT = '../../';
const page = document.body.dataset.page;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- Demo state ---------- */
const KEY = 'imminent-design-demo';
const TASKS = STAGES.flatMap((stage, s) => stage.tasks.map((task, t) => ({ ...task, stage, s, t })));
TASKS.forEach((task, i) => { task.n = i + 1; });
const blank = () => ({ status: {}, steps: {}, notes: {}, lessons: {}, topic: 'Everyday life', level: 'A1', pick: null, step: 0 });
const sample = () => {
  const s = blank();
  TASKS.slice(0, 8).forEach(t => { s.status[t.id] = 'completed'; });
  s.status['understand-renting'] = 'in-progress';
  s.steps['understand-renting'] = [true];
  return s;
};
const asked = new URLSearchParams(location.search).get('state');
let state;
try { state = !asked && JSON.parse(sessionStorage.getItem(KEY)); } catch { state = null; }
state = state || (asked === 'new' ? blank() : sample());
state.pick = null; state.step = 0;
const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage is blocked: the page still works */ } };
save();

/* ---------- Questions the designs ask ---------- */
const NAMES = { 'not-started': 'Not started', 'in-progress': 'In progress', completed: 'Done', skipped: 'Skipped' };
const status = task => state.status[task.id] || 'not-started';
const finished = task => ['completed', 'skipped'].includes(status(task));
const taskById = id => TASKS.find(t => t.id === id);
const nextTask = () => TASKS.find(t => !finished(t)) || TASKS[0];
const openTask = () => taskById(decodeURIComponent(location.hash.slice(1))) || nextTask();
const count = list => list.filter(t => status(t) === 'completed').length;
const stageTasks = s => TASKS.filter(t => t.s === s);
const steps = task => state.steps[task.id] || [];
const after = task => TASKS[task.n] || null;
const time = task => task.time.split(';')[0].replace(/ to learn.*| to find.*/, '');
const words = task => (task.obstacle?.vocabulary || []).map(w => w.split(' — '));
const phrases = task => (task.obstacle?.phrase || '').split(' · ').filter(Boolean);
const links = task => task.resources.map(id => LINKS[id]).filter(Boolean).map(l => {
  const [org, rest] = l.name.split(' — ');
  return { ...l, org, rest };
});

const topicLessons = topic => {
  const list = LESSONS[topic];
  return list.map((l, i) => ({ ...l, topic, i, level: list.length === 6 ? LEVELS[i] : LEVELS[i * 2], levels: list.length === 6 ? LEVELS[i] : `${LEVELS[i * 2]}–${LEVELS[i * 2 + 1]}` }));
};
const lessonAt = (topic, level) => { const list = topicLessons(topic), i = LEVELS.indexOf(level); return list[list.length === 6 ? i : i >> 1]; };
const lesson = () => lessonAt(state.topic, state.level);
const lessonKey = l => `${l.topic}/${l.i}`;
const lessonDone = l => !!state.lessons[lessonKey(l)];
const lessonWords = l => l.words.split(' · ').map(w => w.split(': '));
const nextLesson = () => {
  const topics = Object.keys(LESSONS), at = topics.indexOf(state.topic);
  for (let i = 1; i <= topics.length; i++) { const l = lessonAt(topics[(at + i) % topics.length], state.level); if (!lessonDone(l)) return l; }
  return null;
};

/* ---------- Small shared pieces ---------- */
const icon = st => `<svg class="ico ico-${st}" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">${{
  'not-started': '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/>',
  'in-progress': '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 6.5a5.5 5.5 0 0 1 0 11z" fill="currentColor"/>',
  completed: '<circle cx="12" cy="12" r="9.5" fill="currentColor"/><path d="M7.6 12.3l3 3 5.8-6.2" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  skipped: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/><path d="M8.5 12h7" stroke="currentColor" stroke-width="2"/>'
}[st]}</svg>`;
const statusMenu = (task, where = 'list', withText = false) => {
  const id = `st-${where}-${task.id}`, st = status(task);
  return `<span class="st"><button type="button" id="${id}" class="st-button" data-do="menu-status" aria-expanded="false" aria-controls="${id}-menu" aria-label="${NAMES[st]}. Change status of ${esc(task.title)}">${icon(st)}${withText ? `<span>${NAMES[st]}</span>` : ''}</button><span class="st-menu" id="${id}-menu" hidden>${Object.keys(NAMES).map(k => `<button type="button" id="${id}-${k}" data-do="status" data-task="${task.id}" data-value="${k}" data-return="${id}" aria-pressed="${k === st}">${icon(k)}<span>${NAMES[k]}</span></button>`).join('')}</span></span>`;
};
const stepList = task => `<ol class="steps">${task.how.map((text, i) => `<li><label><input type="checkbox" id="step-${task.id}-${i}" data-do="step" data-task="${task.id}" data-value="${i}" ${steps(task)[i] ? 'checked' : ''}><span class="step-n" aria-hidden="true">${i + 1}</span><span class="step-text">${esc(text)}</span></label></li>`).join('')}</ol>`;
const doneButton = (task, label = 'Mark as done', undo = 'Done. Undo') => status(task) === 'completed'
  ? `<button type="button" class="btn btn-quiet" id="done-${task.id}" data-do="status" data-task="${task.id}" data-value="in-progress">${undo}</button>`
  : `<button type="button" class="btn" id="done-${task.id}" data-do="status" data-task="${task.id}" data-value="completed">${label}</button>`;
const skipButton = task => finished(task) ? '' : `<button type="button" class="link" id="skip-${task.id}" data-do="status" data-task="${task.id}" data-value="skipped">Skip this task</button>`;
const out = (url, text) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${text}<span class="vh"> (opens another website)</span></a>`;
const notes = task => `<label for="notes-${task.id}">Your notes</label><textarea id="notes-${task.id}" data-do="notes" data-task="${task.id}" rows="3" maxlength="1200" aria-describedby="notes-help">${esc(state.notes[task.id] || '')}</textarea><p class="help" id="notes-help">Saved on this device only. Do not write case or document numbers.</p>`;
const listen = (text, label = 'Listen') => `<button type="button" class="listen" id="say" data-do="say" data-value="${esc(text)}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg>${label}</button><button type="button" class="link" id="say-slow" data-do="say" data-slow="1" data-value="${esc(text)}">Listen slowly</button>`;
const quiz = l => {
  const p = state.pick, right = p === l.answer;
  return `<fieldset class="quiz"><legend>${esc(l.question)}</legend>${l.choices.map((c, i) => `<button type="button" id="pick-${i}" data-do="pick" data-value="${i}" class="choice${p === null ? '' : i === l.answer && right ? ' is-right' : i === p ? ' is-wrong' : ''}" aria-pressed="${p === i}"><span class="letter" aria-hidden="true">${'ABC'[i]}</span><span>${esc(c)}</span></button>`).join('')}</fieldset>
  <div role="status" class="answer">${p === null ? '' : right ? `<b>Correct.</b> ${esc(l.because)}` : '<b>Not quite.</b> Pick another answer.'}</div>`;
};
const nextLessonButton = () => { const n = nextLesson(); return state.pick === lesson().answer && n ? `<button type="button" class="btn" id="next-lesson" data-do="lesson" data-topic="${esc(n.topic)}" data-level="${state.level}">Next lesson: ${esc(n.title)}</button>` : ''; };

/* One step at a time. Used by D and E. */
let at = { task: '', step: 0 };
const stepper = t => {
  const done = steps(t), n = t.how.length, isDone = status(t) === 'completed', next = after(t);
  if (at.task !== t.id) { const k = t.how.findIndex((_, i) => !done[i]); at = { task: t.id, step: isDone || k < 0 ? n : k }; }
  const k = at.step;
  if (k >= n) return `<div class="stepper" aria-live="polite"><p class="step-count">${n} of ${n} steps</p><p class="step-now">${isDone ? 'You finished this task.' : 'That was the last step.'}</p><div class="actions">${isDone && next ? `<a class="btn" href="#${next.id}">Next task: ${esc(next.title)}</a>` : ''}${doneButton(t, 'Mark this task done')}<button type="button" class="link" id="step-back" data-do="step-go" data-value="0">See the steps again</button></div></div>`;
  return `<div class="stepper" aria-live="polite"><p class="step-count">Step ${k + 1} of ${n}</p><p class="step-now">${esc(t.how[k])}</p><div class="actions"><button type="button" class="btn" id="step-next" data-do="step-done" data-task="${t.id}" data-value="${k}">${done[k] ? 'Next step' : 'Done, next step'}</button>${k ? `<button type="button" class="link" id="step-back" data-do="step-go" data-value="${k - 1}">Back</button>` : ''}</div></div>`;
};
const more = (id, title, html) => `<details class="more" id="${id}"><summary>${title}</summary><div>${html}</div></details>`;

/* ---------- Header, menu, footer: same structure in every design ---------- */
const MENU = [['Home', 'home.html', 'home'], ['My Journey', 'journey.html', 'journey'], ['Language Learning', 'language.html', 'language'], ['Immigration Support', ROOT + 'immigration.html'], ['ICE information', ROOT + 'ice.html'], ['Communities', ROOT + 'communities.html'], ['Build your journey', ROOT + 'timeline.html']];
document.body.insertAdjacentHTML('afterbegin', `<a class="skip" href="#main">Skip to content</a>
<header class="top"><button type="button" class="menu-button" id="menu-button" aria-expanded="false" aria-controls="menu"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 6.5h18M3 12h18M3 17.5h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>Menu</span></button>
<a class="brand" href="home.html" aria-label="Imminent, home"><img src="${ROOT}assets/imminent-heart-logo.png" alt="" width="44" height="42"><span>Imminent</span></a>
<a class="account" href="${ROOT}profile.html">Profile</a></header>
<dialog class="menu" id="menu" aria-label="Menu"><div class="menu-in"><button type="button" class="menu-close" id="menu-close"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>Close</button>
<nav aria-label="Pages"><ul>${MENU.map(([n, u, p]) => `<li><a href="${u}" ${p === page ? 'aria-current="page"' : ''}>${n}</a></li>`).join('')}</ul></nav>
<div class="menu-lang"><p id="lang-label">Language</p><ul aria-labelledby="lang-label"><li><button type="button" aria-current="true">English</button></li><li><button type="button" lang="es" data-do="lang">Español</button></li><li><button type="button" lang="ko" data-do="lang">한국어</button></li><li><button type="button" lang="zh-Hans" data-do="lang">中文</button></li></ul><p class="help" role="status" id="lang-note"></p></div></div></dialog>`);
document.body.insertAdjacentHTML('beforeend', `<footer class="foot"><p>Imminent is an educational prototype, not immigration or legal advice.</p><ul><li><a href="journey.html">My Journey</a></li><li><a href="${ROOT}immigration.html">Immigration Support</a></li><li><a href="${ROOT}ice.html">ICE information</a></li><li><a href="../index.html">Compare the designs</a></li></ul></footer>`);
const main = document.getElementById('main'), menu = document.getElementById('menu'), menuButton = document.getElementById('menu-button');
menuButton.addEventListener('click', () => { menu.showModal(); menuButton.setAttribute('aria-expanded', 'true'); });
menu.addEventListener('close', () => { menuButton.setAttribute('aria-expanded', 'false'); menuButton.focus(); });
menu.addEventListener('click', ev => { if (ev.target === menu || ev.target.closest('#menu-close')) menu.close(); });

/* ---------- Drawing ---------- */
let views;
const draw = focusId => {
  const open = [...main.querySelectorAll('details[id]')].map(d => [d.id, d.open]);
  const keep = focusId || document.activeElement?.id;
  main.innerHTML = views[page]();
  open.forEach(([id, was]) => { const d = document.getElementById(id); if (d) d.open = was; });
  if (keep) document.getElementById(keep)?.focus({ preventScroll: true });
};
const go = selector => { const el = document.querySelector(selector); if (!el) return; el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'start' }); };

/* ---------- Actions ---------- */
const closeStatus = () => document.querySelectorAll('.st-button[aria-expanded="true"]').forEach(b => { b.setAttribute('aria-expanded', 'false'); b.nextElementSibling.hidden = true; });
const act = {
  'menu-status': b => { const was = b.getAttribute('aria-expanded') === 'true'; closeStatus(); if (!was) { b.setAttribute('aria-expanded', 'true'); b.nextElementSibling.hidden = false; b.nextElementSibling.querySelector('[aria-pressed="true"]').focus(); } },
  status: b => { state.status[b.dataset.task] = b.dataset.value; draw(b.dataset.return || 'done-' + b.dataset.task); },
  step: b => { const id = b.dataset.task, s = [...steps(taskById(id))]; s[b.dataset.value] = b.checked; state.steps[id] = s; if (b.checked && status(taskById(id)) === 'not-started') state.status[id] = 'in-progress'; draw(b.id); },
  pick: b => { state.pick = +b.dataset.value; const l = lesson(); if (state.pick === l.answer) state.lessons[lessonKey(l)] = true; draw(b.id); },
  lesson: b => { if (b.dataset.topic) state.topic = b.dataset.topic; if (b.dataset.level) state.level = b.dataset.level; state.pick = null; state.step = 0; draw(); document.querySelectorAll('details.pick').forEach(d => { d.open = false; }); go('#lesson-title'); },
  part: b => { state.step = +b.dataset.value; draw('part-' + state.step); },
  say: b => {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(b.dataset.value); u.lang = 'en-US'; u.rate = b.dataset.slow ? .6 : .9;
    const v = speechSynthesis.getVoices().find(x => /^en[-_]US$/i.test(x.lang)); if (v) u.voice = v;
    speechSynthesis.speak(u);
  },
  'step-go': b => { at.step = +b.dataset.value; draw('step-next'); },
  'step-done': b => { const t = taskById(b.dataset.task), i = +b.dataset.value, s = [...steps(t)]; s[i] = true; state.steps[t.id] = s; if (status(t) === 'not-started') state.status[t.id] = 'in-progress'; at.step = i + 1; draw(at.step < t.how.length ? 'step-next' : 'done-' + t.id); },
  lang: () => { document.getElementById('lang-note').textContent = 'Languages come in Phase 7. This mock-up is in English.'; }
};
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-do]');
  if (!ev.target.closest('.st')) closeStatus();
  if (b && b.tagName === 'BUTTON') { act[b.dataset.do]?.(b); save(); }
});
document.addEventListener('change', ev => { const b = ev.target.closest('input[data-do],select[data-do]'); if (b) { if (b.tagName === 'SELECT') b.dataset[b.dataset.key] = b.value; act[b.dataset.do]?.(b); save(); } });
document.addEventListener('input', ev => { if (ev.target.dataset.do === 'notes') { state.notes[ev.target.dataset.task] = ev.target.value; save(); } });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape') { const b = document.querySelector('.st-button[aria-expanded="true"]'); closeStatus(); b?.focus(); } });
/* A task address, such as journey.html#banking, always opens that task and moves to it. */
window.addEventListener('hashchange', () => { if (page === 'journey' && taskById(decodeURIComponent(location.hash.slice(1)))) { main.innerHTML = ''; draw(); go('#task-title'); } });

window.UI = {
  STAGES, TASKS, LEVELS, LESSONS, ROOT, NAMES, esc, state, status, finished, nextTask, openTask, count, stageTasks, steps, after, time, words, phrases, links,
  topicLessons, lesson, lessonDone, lessonWords, icon, statusMenu, stepList, doneButton, skipButton, out, notes, listen, quiz, nextLessonButton,
  act, draw, go, stepper, more,
  start(v) { views = v; draw(); if (page === 'journey' && location.hash) requestAnimationFrame(() => go('#task-title')); }
};
})();
