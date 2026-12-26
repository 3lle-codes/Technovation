/* Today's mission: one question on each screen, then the day count. Wrong answers can be tried again. No timer, no points. */
Imminent.run(() => {
'use strict';
const { esc, t } = U;
let m = MISSION.today(), at = m.at, choice = null;
let end = MISSION.doneToday();
const lesson = k => U.lessonAt(...m.picks[k]);
const cafe = '<div class="cafe" aria-hidden="true"><img src="assets/town/room-cafe.png" alt=""><img class="cafe-helper" src="assets/town/helper-cafe.png" alt=""></div>';
const question = () => {
  const l = lesson(at), right = choice === l.answer;
  return `<section class="mission"><div class="ask-bar" aria-hidden="true"><i style="width:${(at + right) / MISSION.MANY * 100}%"></i></div><h2 class="mission-n" id="mission-n" tabindex="-1">${t('Question {k} of {n}', { k: at + 1, n: MISSION.MANY })}</h2>
<div class="mission-say"><p lang="en">“${esc(l.phrase)}”</p><div class="actions">${U.listen(l.phrase)}</div></div>
${MISSION.quiz(l, choice)}${right ? `<div class="actions"><button type="button" class="btn" id="mission-next" data-do="mission-next">${t('Next')}</button></div>` : ''}</section>`;
};
const finish = () => {
  const n = MISSION.day(), words = m.picks.flatMap((_, k) => U.vocabulary(lesson(k)));
  return `<section class="mission mission-end"><h2 id="mission-n" tabindex="-1">${n ? t('Day {n} in town', { n }) : t('Done')}</h2><p class="lead">${t('Come back tomorrow for 3 other questions.')}</p><div class="actions">${ANSWERS.done() ? `<a class="btn" href="${U.URLS.plan}">${t('Back to My Plan')}</a>` : ''}<a class="btn quiet" href="${U.URLS.learn}">${t('Learn English')}</a></div></section>
<section><h2>${t('Words to know')}</h2>${U.words(words)}</section>`;
};
U.start(() => { const n = MISSION.day(); return `${U.header(t('Daily English mission'), t('3 short questions. No timer.'), '<img class="house" src="assets/town/building-cafe.png" alt="" width="112" height="80">')}${U.reader(end ? finish() : question(), `${cafe}${n && !end ? `<p class="cafe-day">${t('Day {n} in town', { n })}</p>` : ''}${U.keepBar()}`)}`; });
const show = () => { U.draw('mission-n'); document.querySelector('.slim').scrollIntoView(); };
U.act.pick = b => {
  /* After the right answer the question is closed. */
  if (choice === lesson(at).answer) return;
  choice = +b.dataset.value; if (choice === lesson(at).answer) m = MISSION.right(m);
  U.draw(b.id); document.getElementById('mission-next')?.scrollIntoView({ block: 'nearest', behavior: U.calm() ? 'auto' : 'smooth' });
};
U.act['mission-next'] = () => { choice = null; if (at + 1 >= MISSION.MANY) end = true; else at++; show(); };
/* The page stayed open until another day: that day has its own questions. */
const again = () => { if (document.hidden || MISSION.date() === m.day) return; m = MISSION.today(); at = m.at; choice = null; end = MISSION.doneToday(); U.draw(); };
document.addEventListener('visibilitychange', again);
addEventListener('pageshow', ev => { if (ev.persisted) location.reload(); });
});
