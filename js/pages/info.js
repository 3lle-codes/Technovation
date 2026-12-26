/* Privacy, Terms, Disclaimer, Accessibility, About and Credits.
   If the site starts to save, send or load something new, change the Privacy page and its date too. */
Imminent.run(() => {
'use strict';
const { esc, t, rich } = U;
/* Put the public name and email here before the site is published. Until then the pages show a placeholder. */
const CONTACT = { name: '', email: '' };
const DATE = new Date(U.page === 'privacy' ? '2026-12-26T12:00' : '2026-12-24T12:00').toLocaleDateString(Imminent.locale, { month: 'long', day: 'numeric', year: 'numeric' });
const contact = () => CONTACT.email ? `<p>${esc(CONTACT.name)} <a href="mailto:${esc(CONTACT.email)}">${esc(CONTACT.email)}</a></p><p>${t('Do not send your immigration status, case number or documents.')}</p>` : `<p>${t('Name: [to be added]')}<br>${t('Email: [to be added]')}</p>`;
/* Text in 'quotes' is a paragraph. Text in ['a', 'list'] is a list. */
const show = x => x === contact ? contact() : Array.isArray(x) ? `<ul class="dots">${x.map(y => `<li>${rich(y)}</li>`).join('')}</ul>` : `<p>${rich(x, { date: DATE })}</p>`;
/* Each page: title, first sentence, then [heading, text] rows. */
const PAGES = {
  privacy: ['Privacy', 'Imminent has no accounts, ads or trackers. What you type stays in your browser. We can’t see it.', [
    ['What your browser saves', ['These things are saved only on the device you use:', ['your tasks, steps, notes and own tasks', 'your answers to Imi’s questions', 'finished lessons, and your topic, level and voice', 'links you saved', 'your nickname, main language, and city, county or ZIP code, if you type them', 'the days you finished a daily mission', 'the language and the text size you chose', 'List view, if you turned it on'], 'Your browser forgets your progress when you close the tab, unless you press “Keep it on this device”. The language, the text size and List view stay until you delete them.', 'When you have a plan, your browser also saves a copy of our pages, so you can open them without internet. The copy has nothing that you typed.', 'Two answers are never kept: where you sleep right now, and if something is urgent today. Your browser forgets them when you close the tab. If housing help came first in your plan, it stays first, but the reason is not saved.', 'If you wrote posts in our old practice forum, they are still saved on that device. You can see them on [Profile](profile.html#old).']],
    ['How to delete it', ['Open [Profile](profile.html#data) and press “Delete my data”. We have no copy, so we can’t get it back.', 'Other people who use the same device and browser can see what you saved. On a shared computer, delete it before you leave.']],
    ['Files and links you make', ['The calendar file has dates, names of steps, and a link to My Plan. For legal help, health and housing it only says “Your next step”. After you add it, your calendar app has it.', 'A plan link has your answers, but never your name, your place, where you sleep, or what is urgent. Anyone who has the link can see those answers.']],
    ['What we never ask for', ['We never ask for immigration status, A-numbers, passport numbers, case details or street addresses. Please don’t write them in your notes.']],
    ['Your voice', ['In Pronunciation Studio, your browser asks before it uses the microphone. Your recording stays in the open page. We never receive it. It is gone when you leave.', 'Your browser reads phrases out loud. We use a voice stored on your device if there is one. If not, your browser may send our practice phrase to the company that makes the voice. It never sends your recording.']],
    ['Who can see your visit', ['**GitHub** stores and sends you this website. It records the internet address (IP) of every visitor for security. [GitHub’s privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement)', '**OpenStreetMap** sends the map pictures. If you open the map, it can see your IP address and the part of the map you look at. The map stays off until you press “Open the map”. [OpenStreetMap’s privacy policy](https://osmfoundation.org/wiki/Privacy_Policy)', '**Other websites** see your visit when you press a link to them. They have their own rules.', 'Search on Imminent runs inside your browser. We don’t see what you look for.']],
    ['Tracking', ['We don’t follow you across websites, and we use no tools that do. So Imminent works the same when “Do Not Track” is on or off.', 'We don’t sell or share information about you.']],
    ['Children', ['Imminent is made for adults. We don’t collect information from anyone, including children under 13. Children should use it with a parent or guardian.']],
    ['Changes', ['If this page changes, we will put the new date here. If the change is important, we will also put a note on Home before it starts.', 'This page starts on {date}.']],
    ['Contact', [contact]]
  ]],
  terms: ['Terms of use', 'These are the rules for using Imminent. If you don’t agree with them, please don’t use the site.', [
    ['Who can use it', ['Anyone can use Imminent for free. If you are under 18, use it with a parent or guardian.']],
    ['What it is', ['Imminent gives general information, English practice and links. It does not give legal, medical, money or other professional advice. Read the [Disclaimer](disclaimer.html).']],
    ['Please check', ['We try to keep the information right. We can’t promise that it is complete, correct or up to date, or that the site will always work. Hours, prices and rules change. Check with the group or office before you act.']],
    ['Links to other websites', ['We don’t control the websites we link to. A link does not mean that we work with them, or that they work with us.']],
    ['How to use it', ['Please don’t:', ['break the site or try to get into other people’s devices', 'copy it to trick people, or say that you are Imminent', 'use it to charge people for “immigration services”']]],
    ['Limits on our responsibility', ['You use Imminent “as is”, at your own risk. As far as the law allows, the people who make Imminent are not responsible for losses that come from using the site or a website it links to. Nothing here takes away rights that the law says you can’t give up.']],
    ['Changes', ['We may change these terms. The new date will be on this page. These terms start on {date}.']],
    ['Contact', [contact]]
  ]],
  disclaimer: ['Disclaimer', 'Imminent gives general information. It is not legal advice.', [
    ['Not legal advice', ['We are not attorneys or accredited representatives. Using this site does not make you anyone’s client. We can’t tell you which form to file, if you qualify, or what to do in your case.', 'For your own case, talk to a licensed attorney or a DOJ-accredited representative. [Find legal help](immigration.html#legal).']],
    ['Not the government', ['Imminent is not a government website. It is not part of, or approved by, USCIS, ICE, the Department of Justice or any other agency.']],
    ['Not a partner of the groups we list', ['We list groups and websites because they may help. We don’t work for them. They don’t pay us, and they have not reviewed this site.']],
    ['Laws change', ['Immigration rules can change fast. If this site and an official page say different things, trust the official page.']],
    ['In an emergency', ['If someone is in danger, call 911. For food, housing or other help, call 211.']]
  ]],
  accessibility: ['Accessibility', 'We want everyone to be able to use Imminent, with a keyboard, a screen reader, large text or a small phone.', [
    ['Our goal', ['We aim for level AA of the [Web Content Accessibility Guidelines 2.2](https://www.w3.org/TR/WCAG22/). We have not had an outside check, so we can’t promise that we meet every rule.']],
    ['What we do', [['You can use every page with only a keyboard.', 'Text has strong contrast, and you can zoom to 200%.', 'Movement stops if your device asks for less motion.', 'Everything on the map is also in the list.']]],
    ['Problems we know about', [['We have not tested with a screen reader or with voice control yet.', 'A computer translated the Spanish, Korean and Chinese pages. A person has not checked them yet.', 'Some browsers have no English voice. Then “Listen” may not work.', 'The practice phrases have no pictures or videos in sign language.', 'Websites we link to may be harder to use.']]],
    ['Tell us about a problem', ['Tell us which page it was, and what happened.', contact]]
  ]],
  about: ['About and contact', 'Imminent helps people who are new to the United States find their next step.', [
    ['Who makes it', ['Imminent is a small, independent project. It is free. It is not a law office, a government office or an immigration service.']],
    ['How we check local groups', ['We read each group’s own website before we add it. We leave out what the website doesn’t say. Next to each group you can see the date we last checked it.', 'The list covers the Sacramento area for now. Other places can use [211](https://211.org/) or [Findhelp](https://www.findhelp.org/).', 'A place on the list does not mean that we have used the group or recommend it.']],
    ['Something is wrong?', ['Tell us if a link is broken, or if a fact is old. If you run a group on our list, you can ask us to change it or take it off.']],
    ['Contact', [contact]]
  ]],
  credits: ['Credits', 'Imminent uses the work of other people. Thank you.', [
    ['Letters', ['Figtree, by The Figtree Project Authors. [SIL Open Font License 1.1](https://openfontlicense.org/)']],
    ['Map', ['The map tool is [Leaflet](https://leafletjs.com/), BSD 2-Clause License.', 'The map pictures and data are from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), Open Database License.']],
    ['Cities and ZIP codes', ['Positions come from the [U.S. Census Bureau](https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.html). The Census Bureau does not support or approve this site.']],
    ['Drawings', ['The street, the people and the small signs were drawn for Imminent. We use no stock pictures.']]
  ]]
};
/* One line for the page header. */
const LINES = { privacy: t('What is saved on your device, data, microphone, tracking'), terms: t('The rules for using Imminent'), disclaimer: t('Not legal advice, not a government website'), accessibility: t('Keyboard, screen reader, large text'), about: t('Who makes Imminent, how we check groups, report an error'), credits: t('Fonts, map and data') };
const [title, lead, rows] = PAGES[U.page];
U.start(() => U.header(t(title), LINES[U.page], ART.small(5) + ART.person) + U.reader(`<p class="lead">${t(lead)}</p>${rows.map(([h, text]) => `<section class="info"><h2>${t(h)}</h2>${text.map(show).join('')}</section>`).join('')}`,
  `<div class="card"><h2>${t('About Imminent')}</h2><ul class="plain-list">${U.RULES.map(k => `<li>${U.link(k)}</li>`).join('')}</ul></div>`));
});
