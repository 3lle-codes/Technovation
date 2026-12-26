/* Know your rights. The exact text of Alessandra's document, December 26, 2026. Do not add a fact that is not on one of the four official pages.
   One part is open at a time: rights.html#door, #letter, #helper, #scams, #daily. Without a part in the address, the door is open. */
Imminent.run(() => {
'use strict';
const { esc, t, rich, URLS } = U;
const AG = 'https://oag.ca.gov/system/files/attachments/press-docs/Know%20Your%20Immigration%20Rights%5B88%5D.pdf';
/* The cards of one part. Each card: the rule in bold, and one line that explains it. Phrases to say come first. */
const say = (...lines) => `<div class="say-first"><h3>${t('What you can say')}</h3><ul class="phrases">${lines.map((x, i) => U.phrase(x, 'say-' + (i + 1))).join('')}</ul></div>`;
const cards = (...list) => `<ol class="rules">${list.map(([rule, more], i) => `<li><span aria-hidden="true">${i + 1}</span><div><b>${rule}</b>${more ? `<p>${more}</p>` : ''}</div></li>`).join('')}</ol>`;
const source = x => `<p class="source">${x}</p>`;
/* Each part: the button, the title, and the text. */
const PARTS = {
  door: [t('Someone is at my door'), t('If immigration agents come to your door'), () => `${say('I do not consent to a search.', 'I choose to remain silent.', 'I want to speak to a lawyer.', 'I will not sign anything until I talk to a lawyer.', 'Can you show me a warrant signed by a judge?')}
${cards(
    [t('You generally do not have to open the door.'), t('You can ask the agents to show you a warrant. A judicial warrant is signed by a judge. An immigration administrative warrant is issued by immigration authorities. Do not open the door just because an agent says they have a warrant.')],
    [t('You can say you do not consent to a search.'), t('If an agent searches anyway, do not physically resist.')],
    [t('You have the right to remain silent.'), t('You do not have to answer questions about where you were born, your immigration status or how you came into the country. Do not lie, and do not show false documents.')],
    [t('Do not sign papers you do not understand or have not shown to a lawyer.'), rich('If you are detained, ask for a lawyer. The government usually does not provide a free lawyer in immigration cases. You can ask for a list of free or low-cost legal help ([see below](#helper)).')],
    [t('If you are stopped in public: stay calm.'), t('Running away can make detention more likely. You may peacefully watch and document what happens where the law allows. Do not threaten, push or block agents.')])}
<div class="callout"><h3>${t('If an agent may have acted unlawfully')}</h3><p>${rich('Call [911](tel:911) if a crime is happening or someone is in danger. Otherwise you can report it to the California Department of Justice at [oag.ca.gov/reportmisconduct](https://oag.ca.gov/reportmisconduct).')}</p></div>
${source(rich('Source: California Department of Developmental Services, “[Your Rights During Federal Immigration Enforcement](https://www.dds.ca.gov/newsletter/your-rights-during-federal-immigration-enforcement/),” October 28, 2026. Last checked December 26, 2026.'))}`],
  letter: [t('I got a letter'), t('I got a letter I don’t understand'), () => cards(
    [t('Do not sign papers you do not understand or have not shown to a lawyer.')],
    [rich('Ask a lawyer or an accredited representative to read your letter with you ([see below](#helper)).')],
    [t('We cannot read it for you, and this page cannot tell you what to do about your case.')])],
  helper: [t('Find a trusted legal helper'), t('Find a trusted legal helper'), () => `${cards(
    [t('Only two kinds of helper can give you immigration legal advice:'), t('a lawyer, or an accredited representative who works for an organization the U.S. Department of Justice has recognized. An accredited representative is not a lawyer.')],
    [t('If you are in immigration court:'), rich('the Department of Justice keeps [a list of nonprofits and lawyers](https://www.justice.gov/eoir/list-pro-bono-legal-service-providers) who give free legal help in those cases.')],
    [t('If you want to find a legal helper by place,'), rich('our [Find help near me page](find-help.html#legal) lists groups. Call first, and ask: “Do you give free or low-cost immigration legal help?”')],
    [t('The California Attorney General’s guide also points to'), rich('[lawhelpca.org](https://www.lawhelpca.org/) and [immigrationlawhelp.org](https://www.immigrationlawhelp.org/) for legal aid search.')])}
${source(rich('Sources: U.S. Department of Justice, [Executive Office for Immigration Review](https://www.justice.gov/eoir/legal-representation-icor); [Federal Trade Commission](https://consumer.ftc.gov/articles/avoid-immigration-scams-and-get-real-help). Last checked December 26, 2026.'))}`],
  scams: [t('Avoid scams'), t('Avoid scams'), () => `${say('Are you a lawyer or an accredited representative?', 'Please give me a copy of everything before I sign.', 'I need time to think about it.')}
<h3>${t('Be careful if someone:')}</h3>${cards(
    [t('calls themselves a “notario”, an accountant or a consultant and offers immigration help.'), t('In the U.S. they are not lawyers.')],
    [t('asks you to sign blank forms, or keeps your original documents.')],
    [t('charges you for official forms.'), t('USCIS forms are free.')],
    [t('has a website that looks like a government site but does not end in .gov.')],
    [t('wants payment by gift card, wire transfer, a payment app or cryptocurrency.')])}
<div class="callout"><p>${rich('If you were scammed, report it at [ReportFraud.ftc.gov](https://reportfraud.ftc.gov).')}</p></div>
${source(rich('Source: Federal Trade Commission, “[Avoid Immigration Scams and Get Real Help](https://consumer.ftc.gov/articles/avoid-immigration-scams-and-get-real-help).” Last checked December 26, 2026.'))}`],
  daily: [t('My rights at home, school and the hospital'), t('Your rights at home, at school and at the hospital'), () => `${cards(
    [t('Housing: You can apply for a home without sharing your immigration status.'), t('A landlord may ask only if you apply for federally funded affordable housing. A landlord may not threaten to tell immigration agencies about you.')],
    [t('School: Every child has the right to a free public school education, whatever their status.'), t('You never need to show a Social Security number or immigration status to enroll.')],
    [t('Health: Everyone, whatever their status, has the right to emergency medical care under federal law.')])}
${source(`${t('Source:')} ${U.out(AG, t('California Attorney General, “Know Your Immigration Rights”'))}. ${t('Last checked {date}', { date: new Date('2026-12-26T12:00').toLocaleDateString(Imminent.locale, { month: 'long', day: 'numeric', year: 'numeric' }) })}.`)}`]
};
/* “Skip to content” adds #main to the address: that must not change the part. */
let open = 'door';
const read = () => { const h = U.hash(); if (Object.hasOwn(PARTS, h)) open = h; else if (h !== 'main') open = 'door'; };
read();
U.start(() => {
  const who = ANSWERS.get().name || U.S.name, [, title, text] = PARTS[open];
  return `${U.header(t('Know your rights'), `<span id="limit">${rich('General information, not legal advice. In an emergency, call [911](tel:911).')}</span>`, { art: U.house('rights'), below: U.imi(who ? t('{name}, you have rights, whatever your status. Let’s go through the ones that matter most.', { name: esc(who) }) : t('You have rights, whatever your status. Let’s go through the ones that matter most.')) })}
${U.column(`<nav class="pick-one" aria-labelledby="pick"><h2 id="pick">${t('Pick what you need')}</h2><ul>${Object.entries(PARTS).map(([k, [button]]) => `<li><a href="#${k}" data-here ${k === open ? 'aria-current="true"' : ''}>${button}</a></li>`).join('')}</ul></nav>
<section class="part" id="${open}" aria-labelledby="part-title"><h2 id="part-title" tabindex="-1">${title}</h2>${text()}</section>
<section class="unsure"><p>${t('If something feels wrong and you are not sure who to ask:')}</p><div class="actions"><a class="btn quiet" href="${URLS.ask}">${t('Talk to Imi')}</a><a class="btn quiet" href="${URLS.find}">${t('Find help near me')}</a></div></section>`)}`;
});
/* Links inside the text ([see below](#helper)) change the part too. None of them stay in the history, so Back leaves the page. */
document.addEventListener('click', ev => { const a = ev.target.closest('.part a[href^="#"]'); if (a) a.dataset.here = ''; }, true);
['hashchange', 'imminent:here'].forEach(x => addEventListener(x, () => { if (U.hash() === 'main') return; window.speechSynthesis?.cancel(); read(); U.draw(); U.go(U.hash() ? '#part-title' : '#page-title'); }));
});
