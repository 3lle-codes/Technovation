/* The page people see when an address is wrong. */
Imminent.run(() => {
'use strict';
const { t } = U;
U.start(() => `<section class="plain"><div class="in"><h1>${t('We can’t find that page')}</h1><p class="lead">${t('The link may be old, or the address may have a typing mistake. Your saved progress is safe.')}</p><p class="actions"><a class="btn" href="index.html">${t('Go to Home')}</a></p></div></section>
<section class="in read last"><h2>${t('Look for it here')}</h2><form class="find big-find" data-form="find" role="search"><label for="q">${t('What do you need? Try “rent”, “lawyer” or “bus”.')}</label><div><input id="q" name="q" type="search" maxlength="80" autocomplete="off"><button type="submit" class="btn">${t('Search')}</button></div></form><ul class="links"><li><a href="journey.html">${t('My Journey')}</a><span>${t('All 27 tasks')}</span></li><li><a href="immigration.html#legal">${t('Find legal help')}</a><span>${t('Immigration Support')}</span></li><li>${U.out('https://211.org/', '211')}<span>${t('Help anywhere in the country')}</span></li></ul></section>`);
});
