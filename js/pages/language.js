/* Language Learning and Pronunciation Studio. Both use the same lesson. */
(() => {
'use strict';
const { esc, S, LEVELS, TOPICS } = U, studio = U.page === 'pron';
let pick = null, clip = '', recorder = null, micNote = '';
const lesson = () => U.lessonAt(S.cx, S.lv), done = (c, l) => !!S.ld[U.lessonKey(c, l)];
const next = () => {
  const i = TOPICS.indexOf(S.cx);
  for (let k = 1; k <= TOPICS.length; k++) { const c = TOPICS[(i + k) % TOPICS.length]; if (!done(c, S.lv)) return { c, l: S.lv }; }
  for (const l of LEVELS) for (const c of TOPICS) if (!done(c, l)) return { c, l };
  return null;
};
const LEVEL_NAMES = { A1: 'Just starting', A2: 'Simple phrases', B1: 'Daily talk', B2: 'Most situations', C1: 'Very comfortable', C2: 'Fluent' };
const PLACE = { 'Job interviews': 4, Workplace: 4, 'School & education': 3, 'Housing & renting': 2, Transportation: 0 };
const choose = (id, label, list) => `<p><label for="${id}">${label}</label><select id="${id}" data-do="${id}">${list}</select></p>`;
const book = title => `<div class="in book"><h1>${title}</h1>${choose('topic', 'Topic', TOPICS.map(c => `<option value="${esc(c)}" ${c === S.cx ? 'selected' : ''}>${esc(c)}${!studio && done(c, S.lv) ? ' ✓' : ''}</option>`).join(''))}${choose('level', 'Level', LEVELS.map(l => `<option value="${l}" ${l === S.lv ? 'selected' : ''}>${l}: ${LEVEL_NAMES[l]}</option>`).join(''))}</div>`;
const stage = l => `<section class="scene lesson"><div class="in"><h2 id="lesson-title" tabindex="-1">${esc(l.title)}</h2>${U.bubble(l.phrase, 'big')}<div class="cast"><span class="you">${ART.person}</span><span class="clerk">${['Everyday life', 'Shopping'].includes(S.cx) ? ART.counter : ART.place(PLACE[S.cx] ?? 5)}</span></div></div></section>`;
const quiz = l => { const right = pick === l.answer; return `<fieldset class="quiz"><legend>${esc(l.question)}</legend>${l.choices.map((c, i) => `<button type="button" id="pick-${i}" data-do="pick" data-value="${i}" class="choice${pick === null ? '' : i === l.answer && right ? ' is-right' : i === pick ? ' is-wrong' : ''}" aria-pressed="${pick === i}"><span class="letter" aria-hidden="true">${'ABC'[i]}</span><span>${esc(c)}</span></button>`).join('')}</fieldset><div role="status" class="answer">${pick === null ? '' : right ? `<b>Correct.</b> ${esc(l.because)}` : '<b>Not quite.</b> Pick another answer.'}</div>`; };
const voices = () => { const list = U.voices(), now = U.voice(); return list.length > 1 ? U.more('voices', 'Change the voice', `<label for="voice">American English voices in this browser</label><select id="voice" data-do="voice">${list.map(v => `<option value="${esc(v.voiceURI)}" ${v === now ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select>`) : ''; };

const lessonPage = () => {
  const l = lesson(), n = pick === l.answer ? next() : null, d = U.lessonsDone();
  return `${book('Language Learning')}${stage(l)}
<div class="in listenbar"><div class="actions">${U.listen(l.phrase)}<a href="pronunciation.html">Record yourself</a></div></div>
<section class="in read check"><h2>Check yourself</h2>${quiz(l)}<div class="actions">${n ? `<button type="button" class="btn" id="next-lesson" data-do="lesson" data-topic="${esc(n.c)}" data-level="${n.l}">Next: ${esc(U.lessonAt(n.c, n.l).title)}</button>` : pick === l.answer ? '<p>You finished every lesson. You can do any of them again.</p>' : ''}</div></section>
<section class="in read"><h2>Words to know</h2>${U.words(l.words.split(' · ').map(x => x.split(': ')))}<p class="tip"><b>Tip.</b> ${esc(l.tip)}</p></section>
<section class="in read last">${voices()}${U.more('progress', 'Your lessons', `<p>${d} of ${U.lessonTotal} lessons done.</p><p>The level is not a test. Pick what feels right.</p>${U.keepBar()}`)}${U.more('elsewhere', 'More free lessons', U.linkList([DATA.links.usah, DATA.links.lincs]))}</section>`;
};
const studioPage = () => {
  const l = lesson(), on = recorder?.state === 'recording';
  return `${book('Pronunciation Studio')}${stage(l)}
<div class="in listenbar"><div class="actions">${U.listen(l.phrase)}</div></div>
<section class="in read check"><h2>Now you say it</h2><p>Every accent is welcome. Nobody grades you.</p><div class="actions rec"><button type="button" class="btn ${on ? 'is-on' : ''}" id="rec" data-do="rec">${on ? 'Stop recording' : clip ? 'Record again' : 'Record yourself'}</button><span role="status">${on ? 'Recording. Say the phrase, then press Stop.' : ''}</span></div>${micNote ? `<p class="problem" role="alert">${esc(micNote)}</p>` : ''}${clip ? `<div class="clip"><p id="clip-label"><b>Your recording.</b> Play it, then press Listen above to compare.</p><audio id="clip" controls src="${clip}" aria-labelledby="clip-label"></audio></div>` : ''}<p class="help">Your recording stays in this tab. We never send it anywhere. It is gone when you leave the page.</p></section>
<section class="in read last">${voices()}${U.more('tips', 'Words to know', U.words(l.words.split(' · ').map(x => x.split(': '))))}<div class="actions after"><button type="button" class="link" id="mark" data-do="mark" aria-pressed="${!!S.done.pron}">${S.done.pron ? 'Practice marked done. Undo' : 'Mark practice done'}</button><a href="language.html">Back to the lesson</a></div></section>`;
};
U.start(() => studio ? studioPage() : lessonPage());
if ('speechSynthesis' in window) speechSynthesis.addEventListener?.('voiceschanged', () => U.draw());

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
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { micNote = 'This browser can’t record. You can still listen and say it out loud.'; return U.draw(); }
  try {
    const mic = await navigator.mediaDevices.getUserMedia({ audio: true }), parts = [], mine = recorder = new MediaRecorder(mic), key = U.lessonKey(S.cx, S.lv);
    mine.ondataavailable = x => { if (x.data?.size) parts.push(x.data); };
    mine.onstop = () => { mic.getTracks().forEach(t => t.stop()); if (key !== U.lessonKey(S.cx, S.lv)) return; if (clip) URL.revokeObjectURL(clip); clip = parts.length ? URL.createObjectURL(new Blob(parts, { type: mine.mimeType || 'audio/webm' })) : ''; if (!clip) micNote = 'Nothing was recorded. Check that your microphone is on, then try again.'; U.draw('rec'); };
    mine.start();
  } catch (err) {
    micNote = { NotAllowedError: 'Your microphone is blocked. Allow it for this site in your browser settings, then try again.', SecurityError: 'Your microphone is blocked. Allow it for this site in your browser settings, then try again.', NotFoundError: 'We could not find a microphone. Connect one, then try again.', NotReadableError: 'Another app is using your microphone. Close that app, then try again.' }[err?.name] || 'The microphone did not start. Check your browser settings, then try again.';
  }
  U.draw('rec');
};
})();
