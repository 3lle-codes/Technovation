/* Privacy, Terms, Disclaimer, Accessibility, About and Credits.
   If the site starts to save, send or load something new, change the Privacy page and its date too. */
(() => {
'use strict';
const { esc, out } = U;
/* Put the public name and email here before the site is published. Until then the pages show a placeholder. */
const CONTACT = { name: '', email: '' };
const DATE = 'December 24, 2026';
const contact = () => CONTACT.email ? `<p>Write to ${CONTACT.name ? esc(CONTACT.name) + ' at ' : ''}<a href="mailto:${esc(CONTACT.email)}">${esc(CONTACT.email)}</a>.</p><p>Do not send your immigration status, case number or documents.</p>` : '<p>Name: [to be added]<br>Email: [to be added]</p>';
const list = l => `<ul class="dots">${l.map(x => `<li>${x}</li>`).join('')}</ul>`;
const LEGAL_HELP = '<p>For your own case, talk to a licensed attorney or a DOJ-accredited representative. <a href="immigration.html#legal">Find legal help</a>.</p>';
/* Each page: title, first sentence, then [heading, text] rows. */
const PAGES = {
  privacy: ['Privacy', 'Imminent has no accounts, ads or trackers. What you type stays in your browser. We can’t see it.', [
    ['What your browser saves', `<p>These things are saved only on the device you use:</p>${list(['your tasks, steps, notes and own tasks', 'your answers in Build your journey', 'finished lessons, and your topic, level and voice', 'links you saved', 'your nickname, main language, and city, county or ZIP code, if you type them', 'the menu language'])}<p>Your browser forgets your progress when you close the tab, unless you press “Keep it on this device”. The menu language stays until you delete it.</p><p>If you wrote posts in our old practice forum, they are still saved on that device. You can see them on <a href="community-circle.html">Community Circle</a>.</p>`],
    ['How to delete it', '<p>Open <a href="profile.html#data">Profile</a> and press “Delete my data”. We have no copy, so we can’t get it back.</p><p>Other people who use the same device and browser can see what you saved. On a shared computer, delete it before you leave.</p>'],
    ['What we never ask for', '<p>We never ask for immigration status, A-numbers, passport numbers, case details or street addresses. Please don’t write them in your notes.</p>'],
    ['Your voice', '<p>In Pronunciation Studio, your browser asks before it uses the microphone. Your recording stays in the open page. We never receive it. It is gone when you leave.</p><p>Your browser reads phrases out loud. We use a voice stored on your device if there is one. If not, your browser may send our practice phrase to the company that makes the voice. It never sends your recording.</p>'],
    ['Who can see your visit', `<p><b>GitHub</b> stores and sends you this website. It records the internet address (IP) of every visitor for security. ${out('https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement', 'GitHub’s privacy statement')}</p><p><b>OpenStreetMap</b> sends the map pictures. If you open the map, it can see your IP address and the part of the map you look at. The map stays off until you press “Open the map”. ${out('https://osmfoundation.org/wiki/Privacy_Policy', 'OpenStreetMap’s privacy policy')}</p><p><b>Other websites</b> see your visit when you press a link to them. They have their own rules.</p><p>Search on Imminent runs inside your browser. We don’t see what you look for.</p>`],
    ['Tracking', '<p>We don’t follow you across websites, and we use no tools that do. So Imminent works the same when “Do Not Track” is on or off.</p><p>We don’t sell or share information about you.</p>'],
    ['Children', '<p>Imminent is made for adults. We don’t collect information from anyone, including children under 13. Children should use it with a parent or guardian.</p>'],
    ['Changes', `<p>If this page changes, we will put the new date here. If the change is important, we will also put a note on Home before it starts.</p><p>This page starts on ${DATE}.</p>`],
    ['Contact', contact]
  ]],
  terms: ['Terms of use', 'These are the rules for using Imminent. If you don’t agree with them, please don’t use the site.', [
    ['Who can use it', '<p>Anyone can use Imminent for free. If you are under 18, use it with a parent or guardian.</p>'],
    ['What it is', '<p>Imminent gives general information, English practice and links. It does not give legal, medical, money or other professional advice. Read the <a href="disclaimer.html">Disclaimer</a>.</p>'],
    ['Please check', '<p>We try to keep the information right. We can’t promise that it is complete, correct or up to date, or that the site will always work. Hours, prices and rules change. Check with the group or office before you act.</p>'],
    ['Links to other websites', '<p>We don’t control the websites we link to. A link does not mean that we work with them, or that they work with us.</p>'],
    ['How to use it', `<p>Please don’t:</p>${list(['break the site or try to get into other people’s devices', 'copy it to trick people, or say that you are Imminent', 'use it to charge people for “immigration services”'])}`],
    ['Limits on our responsibility', '<p>You use Imminent “as is”, at your own risk. As far as the law allows, the people who make Imminent are not responsible for losses that come from using the site or a website it links to. Nothing here takes away rights that the law says you can’t give up.</p>'],
    ['Changes', `<p>We may change these terms. The new date will be on this page. These terms start on ${DATE}.</p>`],
    ['Contact', contact]
  ]],
  disclaimer: ['Disclaimer', 'Imminent gives general information. It is not legal advice.', [
    ['Not legal advice', `<p>We are not attorneys or accredited representatives. Using this site does not make you anyone’s client. We can’t tell you which form to file, if you qualify, or what to do in your case.</p>${LEGAL_HELP}`],
    ['Not the government', '<p>Imminent is not a government website. It is not part of, or approved by, USCIS, ICE, the Department of Justice or any other agency.</p>'],
    ['Not a partner of the groups we list', '<p>We list groups and websites because they may help. We don’t work for them. They don’t pay us, and they have not reviewed this site.</p>'],
    ['Laws change', '<p>Immigration rules can change fast. If this site and an official page say different things, trust the official page.</p>'],
    ['In an emergency', '<p>If someone is in danger, call 911. For food, housing or other help, call 211.</p>']
  ]],
  accessibility: ['Accessibility', 'We want everyone to be able to use Imminent, with a keyboard, a screen reader, large text or a small phone.', [
    ['Our goal', `<p>We aim for level AA of the ${out('https://www.w3.org/TR/WCAG22/', 'Web Content Accessibility Guidelines 2.2')}. We have not had an outside check, so we can’t promise that we meet every rule.</p>`],
    ['What we do', list(['You can use every page with only a keyboard.', 'Text has strong contrast, and you can zoom to 200%.', 'Movement stops if your device asks for less motion.', 'Everything on the map is also in the list.'])],
    ['Problems we know about', list(['We have not tested with a screen reader or with voice control yet.', 'Only the menu is in Spanish, Korean and Chinese. The pages are in English.', 'Some browsers have no English voice. Then “Listen” may not work.', 'The practice phrases have no pictures or videos in sign language.', 'Websites we link to may be harder to use.'])],
    ['Tell us about a problem', () => `<p>Tell us which page it was, and what happened.</p>${contact()}`]
  ]],
  about: ['About and contact', 'Imminent helps people who are new to the United States find their next step.', [
    ['Who makes it', () => `${CONTACT.name ? `<p>${esc(CONTACT.name)} makes Imminent.</p>` : ''}<p>Imminent is a small, independent project. It is free. It is not a law office, a government office or an immigration service.</p>`],
    ['How we check local groups', `<p>We read each group’s own website before we add it. We leave out what the website doesn’t say. Next to each group you can see where we read it, and the date.</p><p>The list covers the Sacramento area for now. Other places can use ${out('https://211.org/', '211')} or ${out('https://www.findhelp.org/', 'Findhelp')}.</p><p>A place on the list does not mean that we have used the group or recommend it.</p>`],
    ['Something is wrong?', '<p>Tell us if a link is broken, or if a fact is old. If you run a group on our list, you can ask us to change it or take it off.</p>'],
    ['Contact', contact]
  ]],
  credits: ['Credits', 'Imminent uses the work of other people. Thank you.', [
    ['Letters', `<p>Figtree, by The Figtree Project Authors. ${out('https://openfontlicense.org/', 'SIL Open Font License 1.1')}</p>`],
    ['Map', `<p>The map tool is ${out('https://leafletjs.com/', 'Leaflet')}, BSD 2-Clause License.</p><p>The map pictures and data are from ${out('https://www.openstreetmap.org/copyright', 'OpenStreetMap contributors')}, Open Database License.</p>`],
    ['Cities and ZIP codes', `<p>Positions come from the ${out('https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.html', 'U.S. Census Bureau')}. The Census Bureau does not support or approve this site.</p>`],
    ['Drawings', '<p>The street, the people and the small signs were drawn for Imminent. We use no stock pictures.</p>']
  ]]
};
const [title, lead, rows] = PAGES[U.page];
U.start(() => `<section class="plain"><div class="in"><h1>${title}</h1><p class="lead">${lead}</p></div></section>${rows.map(([h, html], i) => `<section class="in read info ${i === rows.length - 1 ? 'last' : ''}"><h2>${h}</h2><div>${typeof html === 'function' ? html() : html}</div></section>`).join('')}`);
})();
