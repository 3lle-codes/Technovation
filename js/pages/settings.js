/* Settings: language, text size, how the town looks, and what is saved on this device. This is the only place to choose a language, besides the offer on the first visit. */
Imminent.run(() => {
'use strict';
const { S, t } = U;
const tick = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SIZES = { normal: t('Normal'), large: t('Large'), largest: t('Largest') };
const size = () => document.documentElement.dataset.text || 'normal';
const choice = (id, act, value, on, body, lang = '') => `<li><button type="button" class="setting" id="${id}" data-do="${act}" data-value="${value}" aria-pressed="${on}" ${lang ? `lang="${lang}"` : ''}><span>${body}</span>${on ? tick : ''}</button></li>`;
U.start(() => `${U.header(t('Settings'), '', ART.person)}<div class="in settings">
<section><h2 id="language">${t('Language')}</h2><ul class="setting-row" aria-labelledby="language">${Object.entries(DATA.words).map(([k, v]) => choice('lang-' + k, 'lang', k, k === S.lang, v.n, k === 'zh' ? 'zh-Hans' : k)).join('')}</ul></section>
<section><h2 id="size">${t('Text size')}</h2><ul class="setting-row" aria-labelledby="size">${Object.entries(SIZES).map(([k, name]) => choice('size-' + k, 'text-size', k, k === size(), `<b class="setting-a is-${k}" aria-hidden="true">A</b>${name}`)).join('')}</ul></section>
<section><h2 id="town">${t('The Town')}</h2><ul class="setting-row" aria-labelledby="town">${choice('town-map', 'list-view', '', !U.listView(), t('Town map'))}${choice('town-list', 'list-view', '1', U.listView(), t('List view'))}</ul></section>
<section id="data"><h2>${t('Your data')}</h2><p>${U.isKept() ? t('Your progress is saved on this device.') : t('Your progress will be lost when you close this tab.')}</p>${U.isKept() ? '' : `<button type="button" class="btn" id="keep" data-do="keep">${t('Keep it on this device')}</button>`}
<h3>${t('Delete everything')}</h3><p>${t('This erases your answers, tasks, notes, lessons, saved links, nickname, language and text size from this device. Do this before you leave a shared computer.')}</p><button type="button" class="btn quiet" id="erase" data-do="erase">${t('Delete my data')}</button></section>
<section><h2>${t('Profile')}</h2><p>${t('Your saved progress and how to delete it')}</p><a class="go" href="${U.URLS.acc}">${t('Open Profile')}</a></section></div>`);
U.act['text-size'] = b => { U.textSize(b.dataset.value); U.draw(b.id); };
U.act['list-view'] = b => { U.listView(!!b.dataset.value); U.draw(b.id); };
U.act.erase = async () => { if (!confirm(t('Delete all your Imminent data from this device? You can’t get it back.'))) return; await U.forget(); try { sessionStorage.removeItem('imminent.town'); } catch { /* nothing was saved */ } U.draw('erase'); U.toast(t('Deleted. Nothing is saved on this device now.')); };
});
