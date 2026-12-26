/* Immigration Support and ICE information, which start with the same warning and show the disclaimer once. And the help lines by county. */
Imminent.run(() => {
'use strict';
const { t, rich } = U, ASK = 'Are you a licensed attorney or a DOJ-accredited representative?';
const list = g => U.linkList(DATA.help.filter(h => h.group === g), true);
const first = `<section class="callout"><h2>${t('Before you pay anyone')}</h2><p>${t('Look up the name on the Department of Justice list, or check the person’s law license.')}</p><p>${t('In the United States, being a notary (“notario”) does not allow a person to give immigration legal advice.')}</p></section><div class="near-top">${U.LIMIT}</div>`;
const go = (url, text) => `<li><a class="go" href="${url}">${text}</a></li>`;
const rail = other => `<section class="card"><h2>${t('What you can say')}</h2>${U.bubble(ASK)}<span class="speaker">${ART.person}</span><div class="actions">${U.listen(ASK)}</div></section><ul>${go('communities.html#legal', t('Legal help around Sacramento →'))}${other}</ul>`;
const immigration = () => U.header(t('Immigration Support'), t('Find a licensed attorney or an accredited representative.'), ART.small(1) + ART.person) + U.reader(`${first}
<section class="near-top" id="legal"><h2>${t('Find legal help')}</h2><p>${t('Some nonprofits help for free or at low cost.')}</p>${list('legal')}</section>
<section><h2>${t('Know your rights')}</h2>${list('rights')}</section>
<section><h2>${t('Work and English')}</h2>${list('work')}</section>`, rail(go('ice.html', t('ICE information →'))));
const ice = () => U.header(t('ICE information'), t('Official pages first. Then guides to your rights.'), ART.paper + ART.person) + U.reader(`${first}
<section class="near-top" id="official"><h2>${t('Official pages')}</h2>${list('official')}</section>
<section id="rights"><h2>${t('Know your rights')}</h2>${list('rights')}</section>
<section id="legal"><h2>${t('Talk to a legal professional')}</h2>${list('legal')}<p class="help">${t('Don’t send case numbers or documents to anyone until you have checked who they are.')}</p></section>`, rail(go('immigration.html', t('Immigration Support →'))));
/* Phone numbers for each county. Add a number only after reading it on the county's own page.
   El Dorado and Sutter have 2-1-1 only during disasters (California Public Utilities Commission, checked December 25, 2026). */
const LINES = [
  [t('Every county'), rich('[2-1-1](tel:211) is free and available in other languages. If you are hard of hearing, call [7-1-1](tel:711) and ask to be connected to 2-1-1. In an emergency, call [911](tel:911). For emotional crisis, call or text [988](tel:988).')],
  ['Sacramento', rich('Call [2-1-1](tel:211), or [(916) 498-1000](tel:+19164981000), or [(844) 546-1464](tel:+18445461464). 24-hour mental health crisis line: [(888) 881-4881](tel:+18888814881). WEAVE 24-hour crisis line: [(916) 920-2952](tel:+19169202952).')],
  ['Yolo', rich('Call [2-1-1](tel:211). You can also search at [211sacramento.org](https://www.211sacramento.org).')],
  ['Placer', rich('Call [2-1-1](tel:211). You can also search at [211connectingpoint.org](https://211connectingpoint.org).')],
  ['Yuba', rich('Call [2-1-1](tel:211).')],
  ['El Dorado, Sutter', rich('2-1-1 works here only during disasters. For food, shelter and other help, search [Findhelp](https://www.findhelp.org).')]
];
const lines = () => U.header(t('Help lines by county'), '', ART.small(5) + ART.person) + U.reader(`<section><dl class="lines">${LINES.map(([name, text]) => `<div><dt>${name}</dt><dd>${text}</dd></div>`).join('')}</dl></section>`, U.starts());
U.start({ ice, imm: immigration, lines }[U.page]);
});
