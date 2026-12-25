/* Community Circle: real places to meet people. It used to be a sample forum that only saved posts on one device.
   Anyone who wrote posts there can still read, copy and delete them at the bottom of this page. */
Imminent.run(() => {
'use strict';
const { esc, t } = U, by = id => DATA.groups.find(g => g.id === id);
const MEET = [
  [t('Practice speaking English'), ['sac-library', 'yolo-library']],
  [t('Find your culture'), ['vacos', 'latino-center', 'iu-mien', 'ua-house', 'slavic-assistance', 'sccsc']],
  [t('Meet neighbors'), ['sierra-2', 'acc', 'salam', 'buddhist-church']]
];
let old = [];
const list = ids => `<ul class="links">${ids.map(by).map(g => `<li><div>${U.out(g.site, g.name)}<p>${esc(g.about)}</p></div><div class="links-side"><span>${esc(g.id === 'yolo-library' ? 'Davis, West Sacramento' : g.city)}</span></div></li>`).join('')}</ul>`;
const posts = () => old.length ? `<section class="in read last" id="old"><h2 id="old-title" tabindex="-1">${t('Your old posts')}</h2><p>${t('Community Circle used to have a practice forum. Only you could see these posts. They are still saved on this device.')}</p>${old.map(p => U.more('post-' + esc(p.id), esc(p.h || t('Post')), `<p class="post-text">${esc(p.b)}</p>${(p.replies || []).map(r => `<p class="post-text">${t('Reply:')} ${esc(r.b)}</p>`).join('')}<button type="button" class="link" data-do="old-delete" data-value="${esc(p.id)}">${t('Delete this post')}</button>`)).join('')}</section>` : '';
U.start(() => `${U.scene(t('Community Circle'), t('Places around Sacramento where you can meet people. Come as you are.'), `${ART.place(5)}<span class="you">${ART.person}</span>`)}
${MEET.map(([title, ids], i) => `<section class="in read"><h2>${title}</h2>${i === 0 ? `<p>${t('Conversation groups at public libraries.')}</p>` : ''}${list(ids)}</section>`).join('')}
<section class="pale"><div class="in talk"><div><h2>${t('Your first message')}</h2><p>${t('Call or write before you go. This is enough.')}</p><div class="actions">${U.listen('Hi! I am new here. When do you meet, and can I visit?')}</div></div><div>${U.bubble('Hi! I am new here. When do you meet, and can I visit?')}<span class="speaker">${ART.person}</span></div></div></section>
<section class="in read ${old.length ? '' : 'last'}" id="calendars"><h2>${t('Event calendars')}</h2><p>${t('Look at the group’s own calendar for dates, prices and places.')}</p><ul class="links">${DATA.groups.filter(g => g.events).map(g => `<li>${U.out(g.events, g.name)}<span>${esc(g.city)}</span></li>`).join('')}</ul><p class="inside"><a href="communities.html">${t('See all the groups →')}</a></p></section>${posts()}`);

/* Reads the old forum's saved posts, if there are any. */
const open = () => new Promise((ok, bad) => { const q = indexedDB.open('imminent-community', 1); q.onupgradeneeded = () => { if (!q.result.objectStoreNames.contains('posts')) q.result.createObjectStore('posts', { keyPath: 'id' }); }; q.onsuccess = () => ok(q.result); q.onerror = () => bad(q.error); });
const store = async (mode, run) => { const db = await open(); try { return await new Promise((ok, bad) => { const tx = db.transaction('posts', mode), q = run(tx.objectStore('posts')); tx.oncomplete = () => ok(q.result); tx.onerror = () => bad(tx.error); }); } finally { db.close(); } };
store('readonly', s => s.getAll()).then(found => { if (found.length) { old = found; U.draw(); } }).catch(() => { /* no old posts, or storage is blocked */ });
U.act['old-delete'] = async b => { if (!confirm(t('Delete this post? You can’t get it back.'))) return; try { await store('readwrite', s => s.delete(b.dataset.value)); old = old.filter(p => p.id !== b.dataset.value); U.draw('old-title'); U.toast(t('Post deleted.')); } catch { U.toast(t('The post could not be deleted. Please try again.')); } };
});
