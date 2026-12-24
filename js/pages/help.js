/* Immigration Support and ICE information */
Imminent.run(() => {
'use strict';
const { t, rich } = U;
const list = g => U.linkList(DATA.help.filter(h => h.group === g), true);
const immigration = () => `${U.scene(t('Immigration Support'), t('Find a licensed attorney or an accredited representative. Some nonprofits help for free or at low cost.'), ART.place(1), `<a class="btn" href="#legal">${t('Find legal help')}</a>`)}
<section class="in read" id="legal"><h2>${t('Find legal help')}</h2>${U.LIMIT}<p class="inside"><a href="communities.html#legal">${t('Legal help around Sacramento →')}</a></p>${list('legal')}</section>
<section class="pale"><div class="in talk"><div><h2>${t('Before you pay anyone')}</h2><p>${t('Look up the name on the Department of Justice list, or check the person’s law license.')}</p><p>${t('In the United States, being a notary (“notario”) does not allow a person to give immigration legal advice.')}</p></div><div>${U.bubble('Are you a licensed attorney or a DOJ-accredited representative?')}<span class="speaker">${ART.person}</span></div></div></section>
<section class="in read"><h2>${t('Know your rights')}</h2><p class="inside"><a href="ice.html">${t('ICE information →')}</a></p>${list('rights')}</section>
<section class="in read last"><h2>${t('Work and English')}</h2>${list('work')}</section>`;
const ice = () => `<section class="plain"><div class="in"><h1>${t('ICE information')}</h1><p class="lead">${t('Official pages first. Then guides to your rights, and people who can give legal advice.')}</p></div></section>
<section class="in read" id="official"><h2>${t('Official pages')}</h2>${U.LIMIT}${list('official')}</section>
<section class="in read" id="rights"><h2>${t('Know your rights')}</h2>${list('rights')}</section>
<section class="in read last" id="legal"><h2>${t('Talk to a legal professional')}</h2><p class="inside"><a href="communities.html#legal">${t('Legal help around Sacramento →')}</a></p>${list('legal')}<p class="help">${t('Don’t send case numbers or documents to anyone until you have checked who they are.')}</p></section>`;
U.start(U.page === 'ice' ? ice : immigration);
});
