/* The page people see when an address is wrong. */
Imminent.run(() => {
'use strict';
const { t } = U;
U.start(() => U.header(t('We can’t find that page'), t('Your saved progress is safe.'), ART.small(0) + ART.person) + U.reader(
  `<section><p>${t('The link may be old, or the address may have a typing mistake.')}</p><form class="find after" data-form="find" role="search"><label for="q">${t('What do you need? Try “rent”, “lawyer” or “bus”.')}</label><div><input id="q" name="q" type="search" maxlength="80" autocomplete="off"><button type="submit" class="btn">${t('Search')}</button></div></form><p class="after"><a class="go" href="index.html">${t('Go to Home')}</a></p></section>`, U.starts()));
});
