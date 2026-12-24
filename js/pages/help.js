/* Immigration Support and ICE information */
(() => {
'use strict';
const list = g => U.linkList(DATA.help.filter(h => h.group === g), true);
const LIMIT = 'This is general information, not legal advice. We can’t tell you which form to file, if you qualify, or what to do in your case. A licensed attorney or a DOJ-accredited representative can.';
const immigration = () => `${U.scene('Immigration Support', 'Find a licensed attorney or an accredited representative. Some nonprofits help for free or at low cost.', ART.place(1), '<a class="btn" href="#legal">Find legal help</a>')}
<section class="in read" id="legal"><h2>Find legal help</h2><p class="limit">${LIMIT}</p><p class="inside"><a href="communities.html#legal">Legal help around Sacramento →</a></p>${list('legal')}</section>
<section class="pale"><div class="in talk"><div><h2>Before you pay anyone</h2><p>Look up the name on the Department of Justice list, or check the person’s law license.</p><p>In the United States, being a notary (“notario”) does not allow a person to give immigration legal advice.</p></div><div>${U.bubble('Are you a licensed attorney or a DOJ-accredited representative?')}<span class="speaker">${ART.person}</span></div></div></section>
<section class="in read"><h2>Know your rights</h2><p class="inside"><a href="ice.html">ICE information →</a></p>${list('rights')}</section>
<section class="in read last"><h2>Work and English</h2>${list('work')}</section>`;
const ice = () => `<section class="plain"><div class="in"><h1>ICE information</h1><p class="lead">Official pages first. Then guides to your rights, and people who can give legal advice.</p></div></section>
<section class="in read" id="official"><h2>Official pages</h2><p class="limit">${LIMIT}</p>${list('official')}</section>
<section class="in read" id="rights"><h2>Know your rights</h2>${list('rights')}</section>
<section class="in read last" id="legal"><h2>Talk to a legal professional</h2><p class="inside"><a href="communities.html#legal">Legal help around Sacramento →</a></p>${list('legal')}<p class="help">Don’t send case numbers or documents to anyone until you have checked who they are.</p></section>`;
U.start(U.page === 'ice' ? ice : immigration);
})();
