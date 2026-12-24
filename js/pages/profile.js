/* Profile: what this device remembers, and a way to delete it. There are no accounts. */
(() => {
'use strict';
const { esc, S, LEVELS } = U, LANGS = ['English', 'Spanish', 'Korean', 'Chinese', 'Other'];
let problem = '';
const all = [...DATA.help];
U.start(() => {
  const saved = all.filter(h => S.saved[h.id]), done = U.count(U.TASKS), next = U.nextTask(), kept = U.isKept();
  return `${U.scene(S.name ? `Hello, ${esc(S.name)}` : 'Profile', kept ? 'Your progress is saved on this device. There is no account and no password.' : 'Imminent has no accounts. You can keep your progress on this device.', ART.person, kept ? (next ? `<a class="btn" href="${U.taskUrl(next)}">Continue: ${esc(next.title)}</a>` : '') : '<button type="button" class="btn" id="keep" data-do="keep">Keep my progress on this device</button>')}
<section class="in read"><h2>What you have done</h2><ul class="floors">${DATA.stages.map((s, i) => { const l = U.stageTasks(i); return `<li>${U.icon(l.every(U.finished) ? 'completed' : l.some(t => U.status(t) !== 'not-started') ? 'in-progress' : 'not-started')}<a href="journey.html#stage-${s.id}">${esc(s.title)}</a><span class="side">${U.count(l)} of ${l.length} done</span></li>`; }).join('')}</ul><p class="help">${done} of ${U.TASKS.length} tasks and ${U.lessonsDone()} of ${U.lessonTotal} English lessons.</p></section>
<section class="in read"><h2>Links you saved</h2>${saved.length ? U.linkList(saved, true) : '<p>Nothing yet. Press Save next to a link on <a href="immigration.html">Immigration Support</a>.</p>'}</section>
<section class="in read" id="about"><h2>About you</h2><p>All of this is optional. It stays on this device.</p><form data-form="about" class="fields" novalidate><div><label for="name">Nickname</label><input class="field" id="name" name="name" maxlength="30" autocomplete="off" value="${esc(S.name)}" aria-describedby="name-help"><p class="help" id="name-help">Not your full name.</p></div><div><label for="pref">Main language</label><select id="pref" name="pref">${LANGS.map(x => `<option ${x === S.pref ? 'selected' : ''}>${x}</option>`).join('')}</select></div><div><label for="where">City, county or ZIP code</label><input class="field" id="where" name="county" maxlength="80" autocomplete="off" value="${esc(S.county)}" aria-describedby="where-help"><p class="help" id="where-help">Not your street address.</p></div><div><label for="lv">English level</label><select id="lv" name="lv">${LEVELS.map(x => `<option ${x === S.lv ? 'selected' : ''}>${x}</option>`).join('')}</select></div>${problem ? `<p class="problem" role="alert">${problem}</p>` : ''}<button type="submit" class="btn">Save</button></form></section>
<section class="in read last" id="data"><h2>Delete everything</h2><p>This erases your tasks, notes, lessons, saved links and nickname from this device. Do this before you leave a shared computer.</p><button type="button" class="btn quiet" id="forget" data-do="forget">Delete my data</button><p class="help">We never ask for immigration status, A-numbers, passport numbers or documents.</p></section>`;
});
U.forms.about = d => {
  problem = [d.name, d.county].some(x => U.PRIVATE.test(x)) ? 'Please take out emails, phone numbers and ID numbers.' : '';
  Object.assign(S, { name: problem ? S.name : d.name.trim(), pref: d.pref, county: problem ? S.county : d.county.trim() });
  if (d.lv !== S.lv) { S.lv = d.lv; S.done.level = true; }
  if (!problem) U.save();
  U.draw(); if (!problem) U.toast(U.isKept() ? 'Saved on this device.' : 'Saved until you close this tab.');
};
U.act.forget = async () => { if (!confirm('Delete all your Imminent data from this device? You can’t get it back.')) return; await U.forget(); U.draw(); U.toast('Deleted. Nothing is saved on this device now.'); document.getElementById('main').focus(); };
})();
