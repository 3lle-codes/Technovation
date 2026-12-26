/* Language Learning. It has two modes that use the same lesson: the lesson, and Pronunciation Studio (language.html#speak). */
Imminent.run(() => {
'use strict';
const { esc, S, t, LEVELS, TOPICS } = U;
let studio = location.hash === '#speak', pick = null, clip = '', recorder = null, micNote = '';
const lesson = () => U.lessonAt(S.cx, S.lv), done = (c, l) => !!S.ld[U.lessonKey(c, l)];
const next = () => {
  const i = TOPICS.indexOf(S.cx);
  for (let k = 1; k <= TOPICS.length; k++) { const c = TOPICS[(i + k) % TOPICS.length]; if (!done(c, S.lv)) return { c, l: S.lv }; }
  for (const l of LEVELS) for (const c of TOPICS) if (!done(c, l)) return { c, l };
  return null;
};
const LEVEL_NAMES = { A1: t('Just starting'), A2: t('Simple phrases'), B1: t('Daily talk'), B2: t('Most situations'), C1: t('Very comfortable'), C2: t('Fluent') };
const PLACE = { 'Job interviews': 4, Workplace: 4, 'School & education': 3, 'Housing & renting': 2, Transportation: 0 };
const choose = (id, label, list) => `<p><label for="${id}">${label}</label><select id="${id}" data-do="${id}">${list}</select></p>`;
const book = title => `<div class="in book"><h1 tabindex="-1">${title}</h1>${choose('topic', t('Topic'), TOPICS.map(c => `<option value="${esc(c)}" ${c === S.cx ? 'selected' : ''}>${esc(t(c))}${!studio && done(c, S.lv) ? ' ✓' : ''}</option>`).join(''))}${choose('level', t('Level'), LEVELS.map(l => `<option value="${l}" ${l === S.lv ? 'selected' : ''}>${l}: ${LEVEL_NAMES[l]}</option>`).join(''))}</div>`;
const stage = l => `<section class="scene lesson"><div class="in"><h2 id="lesson-title" tabindex="-1">${esc(l.title)}</h2>${U.bubble(l.phrase, 'big')}<div class="cast"><span class="you">${ART.person}</span><span class="clerk">${['Everyday life', 'Shopping'].includes(S.cx) ? ART.counter : ART.place(PLACE[S.cx] ?? 5)}</span></div></div></section>`;
const quiz = l => { const right = pick === l.answer; return `<fieldset class="quiz"><legend>${esc(l.question)}</legend>${l.choices.map((c, i) => `<button type="button" id="pick-${i}" data-do="pick" data-value="${i}" class="choice${pick === null ? '' : i === l.answer && right ? ' is-right' : i === pick ? ' is-wrong' : ''}" aria-pressed="${pick === i}"><span class="letter" aria-hidden="true">${'ABC'[i]}</span><span lang="en">${esc(c)}</span></button>`).join('')}</fieldset><div role="status" class="answer">${pick === null ? '' : right ? `<b>${t('Correct.')}</b> ${esc(l.because)}` : `<b>${t('Not quite.')}</b> ${t('Pick another answer.')}`}</div>`; };
const voices = () => { const list = U.voices(), now = U.voice(); return list.length > 1 ? U.more('voices', t('Change the voice'), `<label for="voice">${t('American English voices in this browser')}</label><select id="voice" data-do="voice">${list.map(v => `<option value="${esc(v.voiceURI)}" ${v === now ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select>`) : ''; };

const lessonPage = () => {
  const l = lesson(), n = pick === l.answer ? next() : null, d = U.lessonsDone();
  return `${book(t('Language Learning'))}${stage(l)}
<div class="in listenbar"><div class="actions">${U.listen(l.phrase)}<a href="language.html#speak">${t('Record yourself')}</a></div></div>
<section class="in read check"><h2>${t('Check yourself')}</h2>${quiz(l)}<div class="actions">${n ? `<button type="button" class="btn" id="next-lesson" data-do="lesson" data-topic="${esc(n.c)}" data-level="${n.l}">${t('Next: {task}', { task: esc(U.lessonAt(n.c, n.l).title) })}</button>` : pick === l.answer ? `<p>${t('You finished every lesson. You can do any of them again.')}</p>` : ''}</div></section>
<section class="in read"><h2>${t('Words to know')}</h2>${U.words(U.vocabulary(l))}<p class="tip"><b>${t('Tip.')}</b> ${esc(l.tip)}</p></section>
<section class="in read last">${voices()}${U.more('progress', t('Your lessons'), `<p>${t('{n} of {all} lessons done.', { n: d, all: U.lessonTotal })}</p><p>${t('The level is not a test. Pick what feels right.')}</p>${U.keepBar()}`)}${U.more('elsewhere', t('More free lessons'), U.linkList([DATA.links.usah, DATA.links.lincs]))}</section>`;
};
const studioPage = () => {
  const l = lesson(), on = recorder?.state === 'recording';
  return `${book(t('Pronunciation Studio'))}${stage(l)}
<div class="in listenbar"><div class="actions">${U.listen(l.phrase)}</div></div>
<section class="in read check"><h2>${t('Now you say it')}</h2><p>${t('Every accent is welcome. Nobody grades you.')}</p><div class="actions rec"><button type="button" class="btn ${on ? 'is-on' : ''}" id="rec" data-do="rec">${on ? t('Stop recording') : clip ? t('Record again') : t('Record yourself')}</button><span role="status">${on ? t('Recording. Say the phrase, then press Stop.') : ''}</span></div>${micNote ? `<p class="problem" role="alert">${esc(micNote)}</p>` : ''}${clip ? `<div class="clip"><p id="clip-label"><b>${t('Your recording.')}</b> ${t('Play it, then press Listen above to compare.')}</p><audio id="clip" controls src="${clip}" aria-labelledby="clip-label"></audio></div>` : ''}<p class="help">${t('Your recording stays in this tab. We never send it anywhere. It is gone when you leave the page.')}</p></section>
<section class="in read last">${voices()}${U.more('tips', t('Words to know'), U.words(U.vocabulary(l)))}<div class="actions after"><button type="button" class="link" id="mark" data-do="mark" aria-pressed="${!!S.done.pron}">${S.done.pron ? t('Practice marked done. Undo') : t('Mark practice done')}</button><a href="language.html#lesson">${t('Back to the lesson')}</a></div></section>`;
};
U.start(() => studio ? studioPage() : lessonPage());
if (window.speechSynthesis) speechSynthesis.addEventListener?.('voiceschanged', () => U.draw());

addEventListener('hashchange', () => { const to = { '#speak': true, '#lesson': false, '': false }[location.hash]; if (to === undefined) return; if (recorder?.state === 'recording') recorder.stop(); studio = to; document.getElementById('main').innerHTML = ''; U.draw(); scrollTo(0, 0); document.querySelector('h1').focus({ preventScroll: true }); });

const change = (c, l) => { if (recorder?.state === 'recording') recorder.stop(); S.cx = c; if (l !== S.lv) S.done.level = true; S.lv = l; pick = null; micNote = ''; if (clip) URL.revokeObjectURL(clip); clip = ''; U.save(); };
U.act.topic = b => { change(b.value, S.lv); U.draw('topic'); };
U.act.level = b => { change(S.cx, b.value); U.draw('level'); };
U.act.lesson = b => { change(b.dataset.topic, b.dataset.level); U.draw(); U.go('#lesson-title'); };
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
