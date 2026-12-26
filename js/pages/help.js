/* Immigration Support and ICE information, which start with the same warning and show the disclaimer once. */
Imminent.run(() => {
'use strict';
const { t, rich } = U, ASK = 'Are you a licensed attorney or a DOJ-accredited representative?';
const list = g => U.linkList(DATA.help.filter(h => h.group === g), true);
const first = `<section class="callout"><h2>${t('Before you pay anyone')}</h2><p>${t('Look up the name on the Department of Justice list, or check the person’s law license.')}</p><p>${t('In the United States, being a notary (“notario”) does not allow a person to give immigration legal advice.')}</p></section><div class="near-top">${U.LIMIT}</div>`;
const go = (url, text) => `<li><a class="go" href="${url}">${text}</a></li>`;
const rail = other => `<section class="card"><h2>${t('What you can say')}</h2>${U.bubble(ASK)}<span class="speaker">${ART.person}</span><div class="actions">${U.listen(ASK)}</div></section><ul>${go(U.URLS.find + '#legal', t('Legal help around Sacramento →'))}${other}</ul>`;
const immigration = () => U.header(t('Immigration Support'), t('Find a licensed attorney or an accredited representative.'), ART.small(1) + ART.person) + U.reader(`${first}
<section class="near-top" id="legal"><h2>${t('Find legal help')}</h2><p>${t('Some nonprofits help for free or at low cost.')}</p>${list('legal')}</section>
<section><h2>${t('Know your rights')}</h2>${list('rights')}</section>
<section><h2>${t('Work and English')}</h2>${list('work')}</section>`, rail(go('ice.html', t('ICE information →'))));
const ice = () => U.header(t('ICE information'), t('Official pages first. Then guides to your rights.'), ART.paper + ART.person) + U.reader(`${first}
<section class="near-top" id="official"><h2>${t('Official pages')}</h2>${list('official')}</section>
<section id="rights"><h2>${t('Know your rights')}</h2>${list('rights')}</section>
<section id="legal"><h2>${t('Talk to a legal professional')}</h2>${list('legal')}<p class="help">${t('Don’t send case numbers or documents to anyone until you have checked who they are.')}</p></section>`, rail(go('immigration.html', t('Immigration Support →'))));
U.start(U.page === 'ice' ? ice : immigration);
});
