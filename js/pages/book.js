/* The Journey Book: the nine buildings, a stamp for each finished task, and an empty place for each open one.
   Only for the person: nothing to share, nobody to compare with. book.html#home goes to that building. */
Imminent.run(() => {
'use strict';
const { esc, t } = U;
const place = id => { const has = STAMPS.has(id), st = U.status({ id }), seen = ['in-progress', 'skipped'].includes(st); return `<li><a class="stamp-place ${has ? 'has-stamp' : ''}" href="${QUESTS.url(id)}">${has ? '<img src="assets/town/stamp.png" alt="" width="96" height="96">' : '<i aria-hidden="true"></i>'}<span><b>${esc(QUESTS.title(id))}</b><small ${seen ? '' : 'class="vh"'}>${U.STATUS[st]}</small></span></a></li>`; };
const building = b => `<section class="book-page" id="${b.id}" aria-labelledby="book-${b.id}"><div class="book-place"><img src="assets/town/building-${b.id}.png" alt="" width="224" height="160"><div><h2 id="book-${b.id}">${esc(TOWN.label(b))}</h2><p>${t('{n} of {all} done', { n: STAMPS.count(b.id), all: STAMPS.total(b.id) })}</p></div></div><ul class="stamp-places">${b.quests.map(place).join('')}</ul></section>`;
U.start(() => `${U.header(t('Journey Book'), `${t('You get a stamp for each task you finish.')} <b class="together">${t('{n} of {all} done', { n: STAMPS.count(), all: STAMPS.total() })}</b>`, '<img class="house" src="assets/town/building-welcome.png" alt="" width="112" height="80">')}<div class="in book">${TOWN.buildings.map(building).join('')}<div class="book-end">${ANSWERS.done() ? `<a class="btn quiet" href="${U.URLS.plan}">${t('Back to My Plan')}</a>` : ''}${U.keepBar()}</div></div>`);
/* A page the browser kept in memory can show old stamps. */
addEventListener('pageshow', ev => { if (ev.persisted) location.reload(); });
});
