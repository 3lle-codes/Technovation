/* Learn English. The address decides what is open:
   language.html           the next lesson, the topics and the six levels
   language.html#shopping  the lessons of one topic
   language.html#a1        the lessons of one level
   language.html#lesson    the lesson the person chose last
   language.html#speak     the same lesson in Pronunciation Studio, where people record themselves */
Imminent.run(() => {
'use strict';
const { esc, S, t, LEVELS, TOPICS } = U;
const slug = c => c.toLowerCase().replace(/[^a-z]+/g, '-');
let mode = 'route', only = '', level = '', pick = null, clip = '', recorder = null, micNote = '';
const readAddress = () => { const h = location.hash.slice(1); level = LEVELS.find(l => l.toLowerCase() === h) || ''; mode = h === 'lesson' || h === 'speak' ? h : level ? 'level' : 'route'; if (mode === 'route') only = TOPICS.find(c => slug(c) === h) || ''; };
readAddress();

/* Easy lessons first. A topic with 3 lessons has one for each pair of levels (A1 and A2, B1 and B2, C1 and C2). */
const short = c => DATA.lessons[c].length < 6;
const ROUTE = LEVELS.flatMap((l, i) => TOPICS.filter(c => !short(c) || i % 2 === 0).map(c => ({ c, l, i })));
const lessonOf = s => U.lessonAt(s.c, s.l), done = s => !!S.ld[U.lessonKey(s.c, s.l)];
const covers = (s, level) => { const k = LEVELS.indexOf(level); return s.i === k || (short(s.c) && s.i + 1 === k); };
const stops = topic => ROUTE.filter(s => !topic || s.c === topic);
/* Where to continue: the first lesson not done yet, starting at the person's level. */
const point = topic => { const k = LEVELS.indexOf(S.lv), open = stops(topic).filter(s => !done(s)); return open.find(s => s.i + (short(s.c) ? 1 : 0) >= k) || open[0] || null; };
const LEVEL_NAMES = { A1: t('Just starting'), A2: t('Simple phrases'), B1: t('Daily talk'), B2: t('Most situations'), C1: t('Very comfortable'), C2: t('Fluent') };
const lesson = () => U.lessonAt(S.cx, S.lv);
const goTo = s => `data-do="lesson" data-topic="${esc(s.c)}" data-level="${s.l}"`;

/* ---------- The first screen, a topic or a level ---------- */
const stop = (s, now, small) => `<li><button type="button" class="stop ${s === now ? 'is-next' : ''}" id="stop-${slug(s.c)}-${s.l}" ${goTo(s)}>${U.icon(done(s) ? 'completed' : 'not-started')}<span><b>${esc(lessonOf(s).title)}</b><small>${small(s)}</small></span></button></li>`;
const chip = (id, value, name, on) => `<button type="button" class="chip" id="chip-${id}" data-do="topic" data-value="${esc(value)}" aria-pressed="${on}">${esc(name)}</button>`;
const levelOf = s => `${s.l}${short(s.c) ? `–${LEVELS[s.i + 1]}` : ''}: ${LEVEL_NAMES[s.l]}`;
const doneIn = list => t('{n} of {all} done', { n: list.filter(done).length, all: list.length });
const levelCard = l => { const here = stops('').filter(s => s.l === l); return `<li><a class="level" id="level-${l}" href="#${l.toLowerCase()}"><b>${l}</b><span>${LEVEL_NAMES[l]}<small>${doneIn(here)}</small></span></a></li>`; };
const nextCard = now => now ? `<section class="today" id="next"><p class="today-where">${t('Next lesson')}</p><h2>${esc(lessonOf(now).title)}</h2><p>${esc(t(now.c))} · ${levelOf(now)}</p><button type="button" class="btn" id="continue" ${goTo(now)}>${t('Start')}</button></section>` : `<section class="card"><p><b>${only ? t('You finished this topic.') : t('You finished every lesson. You can do any of them again.')}</b></p></section>`;
const routePage = () => {
  const now = point(only);
  return U.header(t('Learn English'), t('Phrases for the store, the bus and the doctor.'), { art: U.house('cafe') }) + U.column(`${nextCard(now)}
<section class="near-top"><h2>${t('Topics')}</h2><div class="chips" role="group" aria-label="${t('Topic')}">${chip('all', '', t('All topics'), !only)}${TOPICS.map(c => chip(slug(c), c, t(c), c === only)).join('')}</div></section>
${only ? `<section class="near-top"><h2>${esc(t(only))}</h2><ul class="stops">${stops(only).map(s => stop(s, now, levelOf)).join('')}</ul></section>` : `<section class="near-top"><h2>${t('Levels')}</h2><ul class="levels">${LEVELS.map(levelCard).join('')}</ul><p class="help">${t('The level is not a test. Pick what feels right.')}</p></section>`}
<section>${MISSION.card()}</section>
<section><h2>${t('More free lessons')}</h2>${U.linkList([DATA.links.usah, DATA.links.lincs])}</section>`);
};
const levelPage = () => { const list = stops('').filter(s => s.l === level); return U.header(`${level}: ${LEVEL_NAMES[level]}`, doneIn(list), { art: U.house('cafe'), back: U.back(U.URLS.learn, t('Learn English')) }) + U.column(`<ul class="stops">${list.map(s => stop(s, point(''), x => esc(t(x.c)))).join('')}</ul>`); };

/* ---------- One lesson, in two modes ---------- */
const voices = () => { const list = U.voices(), now = U.voice(); return list.length > 1 ? `<section><label for="voice">${t('American English voices in this browser')}</label><select id="voice" data-do="voice">${list.map(v => `<option value="${esc(v.voiceURI)}" ${v === now ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select></section>` : ''; };
const lessonPart = l => {
  const n = pick === l.answer ? point(only) || point('') : null;
  return `<section class="check"><h2>${t('Check yourself')}</h2>${MISSION.quiz(l, pick)}<div class="actions">${n ? `<button type="button" class="btn" id="next-lesson" ${goTo(n)}>${t('Next: {task}', { task: esc(lessonOf(n).title) })}</button>` : pick === l.answer ? `<p>${t('You finished every lesson. You can do any of them again.')}</p>` : ''}</div></section>`;
};
const speakPart = () => {
  const on = recorder?.state === 'recording';
  return `<section class="check"><h2>${t('Now you say it')}</h2><p>${t('Every accent is welcome. Nobody grades you.')}</p><div class="actions rec"><button type="button" class="btn ${on ? 'is-on' : ''}" id="rec" data-do="rec">${on ? t('Stop recording') : clip ? t('Record again') : t('Record yourself')}</button><span role="status">${on ? t('Recording. Say the phrase, then press Stop.') : ''}</span></div>${micNote ? `<p class="problem" role="alert">${esc(micNote)}</p>` : ''}${clip ? `<div class="clip"><p id="clip-label"><b>${t('Your recording.')}</b> ${t('Play it, then press Listen above to compare.')}</p><audio id="clip" controls src="${clip}" aria-labelledby="clip-label"></audio></div>` : ''}<p class="help">${t('Your recording stays in this tab. We never send it anywhere. It is gone when you leave the page.')}</p><p class="after"><button type="button" class="link" id="mark" data-do="mark" aria-pressed="${!!S.done.pron}">${S.done.pron ? t('Practice marked done. Undo') : t('Mark practice done')}</button></p></section>`;
};
const lessonPage = () => {
  const l = lesson(), here = stops(S.cx).find(s => covers(s, S.lv)), now = point(S.cx), tab = (id, name) => `<a href="#${id}" data-here ${mode === id ? 'aria-current="page"' : ''}>${name}</a>`;
  return U.header(esc(l.title), esc(t(S.cx)), { id: 'lesson-title', art: U.house('cafe'), back: U.back(U.URLS.learn, t('Learn English')) }) + U.column(`
<section><nav class="toggle modes" aria-label="${t('Lesson or Pronunciation Studio')}">${tab('lesson', t('Lesson'))}${tab('speak', t('Pronunciation Studio'))}</nav>
<div class="card big"><p lang="en">“${esc(l.phrase)}”</p><div class="actions">${U.listen(l.phrase)}</div></div></section>
${mode === 'speak' ? speakPart() : lessonPart(l)}
<section><h2>${t('Words to know')}</h2>${U.words(U.vocabulary(l))}<p class="tip"><b>${t('Tip.')}</b> ${esc(l.tip)}</p></section>
<section>${U.more('topic', t('More in this topic'), `<ul class="stops">${stops(S.cx).map(s => stop(s, now === here ? null : now, levelOf).replace('<button', s === here ? '<button aria-current="true"' : '<button')).join('')}</ul>`)}</section>${voices()}`);
};
addEventListener('pageshow', ev => { if (ev.persisted) location.reload(); });
U.start(() => mode === 'route' ? routePage() : mode === 'level' ? levelPage() : lessonPage());
if (window.speechSynthesis) speechSynthesis.addEventListener?.('voiceschanged', () => { if (['lesson', 'speak'].includes(mode)) U.draw(); });

/* ---------- Buttons ---------- */
const quiet = () => { if (recorder?.state === 'recording') recorder.stop(); };
const fresh = () => { document.getElementById('main').innerHTML = ''; U.draw(); scrollTo(0, 0); document.querySelector('h1').focus({ preventScroll: true }); };
['hashchange', 'imminent:here'].forEach(x => addEventListener(x, () => { if (location.hash === '#main') return; quiet(); readAddress(); fresh(); }));
U.act.topic = b => { only = b.dataset.value; history.replaceState(history.state, '', location.pathname + location.search + (only ? '#' + slug(only) : '')); U.draw(b.id); };
U.act.lesson = b => {
  const s = ROUTE.find(x => x.c === b.dataset.topic && x.l === b.dataset.level); quiet();
  S.cx = s.c; if (!covers(s, S.lv)) { S.lv = s.l; S.done.level = true; }
  pick = null; micNote = ''; if (clip) URL.revokeObjectURL(clip); clip = ''; U.save();
  const to = mode === 'speak' ? '#speak' : '#lesson'; if (location.hash === to) fresh(); else location.hash = to;
};
U.act.pick = b => { pick = +b.dataset.value; if (pick === lesson().answer) { S.ld[U.lessonKey(S.cx, S.lv)] = 1; S.done.english = true; U.save(); } U.draw(b.id); };
U.act.voice = b => { S.voice = b.value; U.save(); };
U.act.mark = b => { S.done.pron = !S.done.pron; U.save(); U.draw(b.id); };
U.act.rec = async () => {
  if (recorder?.state === 'recording') { recorder.stop(); return; }
  micNote = '';
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { micNote = t('This browser can’t record. You can still listen and say it out loud.'); return U.draw(); }
  try {
    const mic = await navigator.mediaDevices.getUserMedia({ audio: true }), parts = [], mine = recorder = new MediaRecorder(mic), key = U.lessonKey(S.cx, S.lv);
    mine.ondataavailable = x => { if (x.data?.size) parts.push(x.data); };
    mine.onstop = () => { mic.getTracks().forEach(x => x.stop()); if (key !== U.lessonKey(S.cx, S.lv)) return; if (clip) URL.revokeObjectURL(clip); clip = parts.length ? URL.createObjectURL(new Blob(parts, { type: mine.mimeType || 'audio/webm' })) : ''; if (!clip) micNote = t('Nothing was recorded. Check that your microphone is on, then try again.'); U.draw('rec'); };
    mine.start();
  } catch (err) {
    micNote = { NotAllowedError: t('Your microphone is blocked. Allow it for this site in your browser settings, then try again.'), SecurityError: t('Your microphone is blocked. Allow it for this site in your browser settings, then try again.'), NotFoundError: t('We could not find a microphone. Connect one, then try again.'), NotReadableError: t('Another app is using your microphone. Close that app, then try again.') }[err?.name] || t('The microphone did not start. Check your browser settings, then try again.');
  }
  U.draw('rec');
};
});
