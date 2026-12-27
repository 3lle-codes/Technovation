/* Home, for a first visit. One column, and one thing to do: meet Imi. Someone who has a plan goes straight to it. index.html?home=1 always shows Home. */
Imminent.run(() => {
'use strict';
const { t, URLS } = U;
if (ANSWERS.done() && !new URLSearchParams(location.search).has('home')) { location.replace(URLS.plan + location.search); return; }
const tile = (picture, words) => `<li><img src="assets/town/${picture}.png" alt="" width="72" height="72" data-art><span>${words}</span></li>`;
/* In El Dorado and Sutter 2-1-1 works only during disasters, so there the button opens Findhelp. */
const local = () => HELPLINES.has211(ANSWERS.get().place?.county) ? `<a class="btn quiet" href="tel:211">${t('Local help 2-1-1')}</a>` : `<a class="btn quiet" href="https://www.findhelp.org" target="_blank" rel="noopener noreferrer">${t('Local help: Findhelp')}<span class="vh"> ${t('(opens another website)')}</span></a>`;
document.addEventListener('error', ev => { if (ev.target.matches?.('img[data-art]')) ev.target.classList.add('is-missing'); }, true);
U.start(() => `<section class="home-top"><div class="in"><img class="home-imi" src="assets/town/imi-face.png" alt="Imi" width="96" height="96" data-art>
<h1>${t('Just arrived? Let’s build your plan.')}</h1><p class="lead">${t('Answer 12 short questions. Get a plan for your first 30 days.')}</p>
<div class="home-do"><a class="btn" id="meet" href="${URLS.ask}">${t('Meet Imi')}</a><p class="home-free">${t('Free. No account. We never ask about your immigration status.')}</p><a id="look" href="${URLS.town}?look=1">${t('Just let me look around')}</a></div>
<img class="home-picture" src="assets/town/home-scene.png" alt="" width="681" height="348" data-art></div></section>
<section class="in home-part" id="how"><h2>${t('How it works')}</h2><ol class="home-tiles">${tile('imi-face', t('Answer questions'))}${tile('icon-plan', t('Get your plan'))}${tile('icon-town', t('Walk through town'))}</ol></section>
<section class="in home-part" id="now" aria-label="${t('Help lines')}"><div class="home-help"><a class="btn quiet" href="tel:911">${t('Emergency 911')}</a>${local()}<a class="btn quiet" href="tel:988">${t('Crisis 988')}</a></div><p><a class="go" href="${URLS.lines}">${t('More help lines')}</a></p></section>
<section class="in home-part"><a class="home-card" id="before-you-pay" href="${QUESTS.url('avoid-scams')}">${t('Before you pay for immigration help, read this')}</a></section>`);
});
