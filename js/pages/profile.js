/* Profile: what this device remembers, and a way to delete it. There are no accounts. */
Imminent.run(() => {
'use strict';
const { esc, S, t, rich, LEVELS } = U, LANGS = ['English', 'Spanish', 'Korean', 'Chinese', 'Other'];
let problem = '', old = [];
const all = [...DATA.help];
/* Community Circle used to be a practice forum. Its posts were saved only on the person's own device: they can still be read and deleted here. */
const posts = () => old.length ? `<section id="old"><h2 id="old-title" tabindex="-1">${t('Your old posts')}</h2><p>${t('Community Circle used to have a practice forum. Only you could see these posts. They are still saved on this device.')}</p>${old.map(p => U.more('post-' + esc(p.id), esc(p.h || t('Post')), `<p class="post-text">${esc(p.b)}</p>${(p.replies || []).map(r => `<p class="post-text">${t('Reply:')} ${esc(r.b)}</p>`).join('')}<button type="button" class="link" data-do="old-delete" data-value="${esc(p.id)}">${t('Delete this post')}</button>`)).join('')}</section>` : '';
U.start(() => {
  const saved = all.filter(h => S.saved[h.id]), done = U.count(U.TASKS), next = U.nextTask(), kept = U.isKept();
  return U.header(S.name ? t('Hello, {name}', { name: esc(S.name) }) : t('Profile'), kept ? t('Your progress is saved on this device.') : t('You can keep your progress on this device.'), ART.person) + U.reader(`
<section><p>${t('Imminent has no accounts and no passwords.')}</p><div class="actions after">${kept ? (next ? `<a class="btn" href="${U.taskUrl(next)}">${t('Continue: {task}', { task: esc(next.title) })}</a>` : '') : `<button type="button" class="btn" id="keep" data-do="keep">${t('Keep my progress on this device')}</button>`}</div></section>
<section><h2>${t('What you have done')}</h2><ul class="floors">${DATA.stages.map((s, i) => { const l = U.stageTasks(i); return `<li>${U.icon(l.every(U.finished) ? 'completed' : l.some(x => U.status(x) !== 'not-started') ? 'in-progress' : 'not-started')}<a href="journey.html#stage-${s.id}">${esc(s.title)}</a><span class="side">${t('{n} of {all} done', { n: U.count(l), all: l.length })}</span></li>`; }).join('')}</ul><p class="help">${t('Tasks: {a} of {b}. English lessons: {c} of {d}.', { a: done, b: U.TASKS.length, c: U.lessonsDone(), d: U.lessonTotal })}</p></section>
<section id="about"><h2>${t('About you')}</h2><p>${t('All of this is optional. It stays on this device.')}</p><form data-form="about" class="fields" novalidate><div><label for="name">${t('Nickname')}</label><input class="field" id="name" name="name" maxlength="30" autocomplete="off" value="${esc(S.name)}" aria-describedby="name-help"><p class="help" id="name-help">${t('Not your full name.')}</p></div><div><label for="pref">${t('Main language')}</label><select id="pref" name="pref">${LANGS.map(x => `<option value="${x}" ${x === S.pref ? 'selected' : ''}>${{ English: 'English', Spanish: 'Español', Korean: '한국어', Chinese: '中文' }[x] || t('Other')}</option>`).join('')}</select></div><div><label for="where">${t('City, county or ZIP code')}</label><input class="field" id="where" name="county" maxlength="80" autocomplete="off" value="${esc(S.county)}" aria-describedby="where-help"><p class="help" id="where-help">${t('Not your street address.')}</p></div><div><label for="lv">${t('English level')}</label><select id="lv" name="lv">${LEVELS.map(x => `<option ${x === S.lv ? 'selected' : ''}>${x}</option>`).join('')}</select></div>${problem ? `<p class="problem" role="alert">${problem}</p>` : ''}<button type="submit" class="btn">${t('Save')}</button></form></section>
${posts()}<section id="data"><h2>${t('Delete everything')}</h2><p>${t('This erases your tasks, notes, lessons, saved links and nickname from this device. Do this before you leave a shared computer.')}</p><button type="button" class="btn quiet" id="forget" data-do="forget">${t('Delete my data')}</button><p class="help">${t('We never ask for immigration status, A-numbers, passport numbers or documents.')}</p></section>`,
`<section class="card" id="saved"><h2>${t('Links you saved')}</h2>${saved.length ? U.linkList(saved, true) : `<p>${rich('Nothing yet. Press Save next to a link on [Immigration Support](immigration.html).')}</p>`}</section>`);
});
U.forms.about = d => {
  problem = [d.name, d.county].some(x => U.PRIVATE.test(x)) ? t('Please take out emails, phone numbers and ID numbers.') : '';
  Object.assign(S, { name: problem ? S.name : d.name.trim(), pref: d.pref, county: problem ? S.county : d.county.trim() });
  if (d.lv !== S.lv) { S.lv = d.lv; S.done.level = true; }
  if (!problem) U.save();
  U.draw(); if (!problem) U.toast(U.isKept() ? t('Saved on this device.') : t('Saved until you close this tab.'));
};
U.act.forget = async () => { if (!confirm(t('Delete all your Imminent data from this device? You can’t get it back.'))) return; await U.forget(); old = []; U.draw(); U.toast(t('Deleted. Nothing is saved on this device now.')); document.getElementById('main').focus(); };

/* Reads the old forum's saved posts, if there are any. */
const open = () => new Promise((ok, bad) => { const q = indexedDB.open('imminent-community', 1); q.onupgradeneeded = () => { if (!q.result.objectStoreNames.contains('posts')) q.result.createObjectStore('posts', { keyPath: 'id' }); }; q.onsuccess = () => ok(q.result); q.onerror = () => bad(q.error); });
const store = async (mode, run) => { const db = await open(); try { return await new Promise((ok, bad) => { const tx = db.transaction('posts', mode), q = run(tx.objectStore('posts')); tx.oncomplete = () => ok(q.result); tx.onerror = () => bad(tx.error); }); } finally { db.close(); } };
store('readonly', s => s.getAll()).then(found => { if (found.length) { old = found; U.draw(); } }).catch(() => { /* no old posts, or storage is blocked */ });
U.act['old-delete'] = async b => { if (!confirm(t('Delete this post? You can’t get it back.'))) return; try { await store('readwrite', s => s.delete(b.dataset.value)); old = old.filter(p => p.id !== b.dataset.value); U.draw('old-title'); U.toast(t('Post deleted.')); } catch { U.toast(t('The post could not be deleted. Please try again.')); } };
});
