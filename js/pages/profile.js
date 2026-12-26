/* Profile: what this device remembers, and a way to delete it. There are no accounts. */
Imminent.run(() => {
'use strict';
const { esc, S, t, rich, LEVELS } = U, LANGS = ['English', 'Spanish', 'Korean', 'Chinese', 'Other'];
let problem = '', old = [];
const all = [...DATA.help];
/* Community Circle used to be a practice forum. Its posts were saved only on the person's own device: they can still be read and deleted here. */
const posts = () => old.length ? `<div id="old"><h3 id="old-title" tabindex="-1">${t('Your old posts')}</h3><p>${t('Community Circle used to have a practice forum. Only you could see these posts. They are still saved on this device.')}</p>${old.map(p => U.more('post-' + esc(p.id), esc(p.h || t('Post')), `<p class="post-text">${esc(p.b)}</p>${(p.replies || []).map(r => `<p class="post-text">${t('Reply:')} ${esc(r.b)}</p>`).join('')}<button type="button" class="link" data-do="old-delete" data-value="${esc(p.id)}">${t('Delete this post')}</button>`)).join('')}</div>` : '';
U.start(() => {
  const saved = all.filter(h => S.saved[h.id]), done = U.count(U.TASKS), next = U.nextTask(), kept = U.isKept();
  return U.header(S.name ? t('Hello, {name}', { name: esc(S.name) }) : t('Profile'), t('Imminent has no accounts and no passwords.')) + U.column(`
<section class="card" id="about"><h2>${t('About you')}</h2><p>${t('All of this is optional.')}</p><form data-form="about" class="fields" novalidate><div><label for="name">${t('Nickname')}</label><input class="field" id="name" name="name" maxlength="30" autocomplete="off" value="${esc(S.name)}" aria-describedby="name-help"><p class="help" id="name-help">${t('Not your full name.')}</p></div><div><label for="pref">${t('Main language')}</label><select id="pref" name="pref">${LANGS.map(x => `<option value="${x}" ${x === S.pref ? 'selected' : ''}>${{ English: 'English', Spanish: 'Español', Korean: '한국어', Chinese: '中文' }[x] || t('Other')}</option>`).join('')}</select></div>${PLACE.html('where', { place: S.place || PLACE.find(S.county), hint: t('Not your street address.') })}<div><label for="lv">${t('English level')}</label><select id="lv" name="lv">${LEVELS.map(x => `<option ${x === S.lv ? 'selected' : ''}>${x}</option>`).join('')}</select></div>${problem ? `<p class="problem" role="alert">${problem}</p>` : ''}<button type="submit" class="btn">${t('Save')}</button></form></section>
<section class="card" id="done"><h2>${t('What you have done')}</h2><p>${t('Tasks: {a} of {b}. English lessons: {c} of {d}.', { a: done, b: U.TASKS.length, c: U.lessonsDone(), d: U.lessonTotal })}</p>${next ? `<p><a class="btn quiet" id="next-task" href="${U.taskUrl(next)}">${t('Continue: {task}', { task: esc(next.title) })}</a></p>` : ''}<p><a class="go" href="${U.URLS.all}">${t('All steps')}</a></p>
<h3 id="saved">${t('Links you saved')}</h3>${saved.length ? U.linkList(saved, true) : `<p>${t('Nothing yet.')}</p>`}</section>
<section class="card" id="data"><h2>${t('Your data')}</h2><p>${kept ? t('Your progress is saved on this device.') : t('Your progress will be lost when you close this tab.')}</p>${kept ? '' : `<button type="button" class="btn" id="keep" data-do="keep">${t('Keep it on this device')}</button>`}${posts()}
<h3>${t('Delete everything')}</h3><p>${t('This erases your answers, tasks, notes, lessons, saved links, nickname, language and text size from this device. Do this before you leave a shared computer.')}</p><button type="button" class="btn quiet" id="forget" data-do="forget">${t('Delete my data')}</button><p class="help">${t('We never ask for immigration status, A-numbers, passport numbers or documents.')}</p></section>`);
});
U.forms.about = d => {
  if (!PLACE.ready('where')) return;
  const place = PLACE.get('where');
  problem = U.PRIVATE.test(d.name) ? t('Please take out emails, phone numbers and ID numbers.') : '';
  Object.assign(S, { name: problem ? S.name : d.name.trim(), pref: d.pref, place, county: place ? PLACE.label(place) : '' });
  if (d.lv !== S.lv) { S.lv = d.lv; S.done.level = true; }
  if (!problem) { U.save(); ANSWERS.set({ name: S.name, place }); }
  U.draw(); if (!problem) U.toast(U.isKept() ? t('Saved on this device.') : t('Saved until you close this tab.'));
};
U.act.forget = async () => { if (!confirm(t('Delete all your Imminent data from this device? You can’t get it back.'))) return; await U.forget(); PLACE.reset('where'); old = []; U.draw(); U.toast(t('Deleted. Nothing is saved on this device now.')); document.getElementById('main').focus(); };

/* Reads the old forum's saved posts, if there are any. */
const open = () => new Promise((ok, bad) => { const q = indexedDB.open('imminent-community', 1); q.onupgradeneeded = () => { if (!q.result.objectStoreNames.contains('posts')) q.result.createObjectStore('posts', { keyPath: 'id' }); }; q.onsuccess = () => ok(q.result); q.onerror = () => bad(q.error); });
const store = async (mode, run) => { const db = await open(); try { return await new Promise((ok, bad) => { const tx = db.transaction('posts', mode), q = run(tx.objectStore('posts')); tx.oncomplete = () => ok(q.result); tx.onerror = () => bad(tx.error); }); } finally { db.close(); } };
store('readonly', s => s.getAll()).then(found => { if (found.length) { old = found; U.draw(); } }).catch(() => { /* no old posts, or storage is blocked */ });
U.act['old-delete'] = async b => { if (!confirm(t('Delete this post? You can’t get it back.'))) return; try { await store('readwrite', s => s.delete(b.dataset.value)); old = old.filter(p => p.id !== b.dataset.value); U.draw('old-title'); U.toast(t('Post deleted.')); } catch { U.toast(t('The post could not be deleted. Please try again.')); } };
});
