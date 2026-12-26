/* Home, for a first visit. It asks one thing: meet Imi. Someone who has a plan goes straight to it. index.html?home=1 always shows Home. */
Imminent.run(() => {
'use strict';
const { esc, t, rich, URLS } = U;
if (ANSWERS.done() && !new URLSearchParams(location.search).has('home')) { location.replace(URLS.plan + location.search); return; }
/* Three real samples: a step of a plan, a question from a lesson, and a group from the directory. */
const LESSON = DATA.lessons['Everyday life'][0], GROUP = DATA.groups.find(g => g.id === 'opening-doors');
let pick = null;
const samples = () => { const right = pick === LESSON.answer; return `<div class="samples">
<div class="sample sample-plan"><p>${rich('Today: **{quest title}**, about {n} minutes', { 'quest title': esc(QUESTS.title('school-enrollment')), n: QUESTS.get('school-enrollment').minutes[0] })}</p></div>
<div class="sample sample-ask"><h3 id="sample-q">${esc(LESSON.question)}</h3><fieldset aria-labelledby="sample-q">${LESSON.choices.map((c, i) => `<button type="button" class="reply" id="sample-${i}" data-do="sample" data-value="${i}" aria-pressed="${pick === i}" lang="en">${esc(c)}</button>`).join('')}</fieldset><p role="status">${pick === null ? '' : right ? `<b>${t('Correct.')}</b> ${esc(LESSON.because)}` : `<b>${t('Not quite.')}</b> ${t('Pick another answer.')}`}</p></div>
<div class="sample sample-group"><h3>${esc(GROUP.name)}</h3><p class="kinds">${GROUP.city} · ${GROUP.kinds.map(k => esc(DATA.kinds[k])).join(', ')}</p><p>${esc(GROUP.about)}</p></div></div>`; };
document.addEventListener('error', ev => { if (ev.target.matches?.('img[data-art]')) ev.target.classList.add('is-missing'); }, true);
U.start(() => `<section class="home-top"><div class="in"><div><h1>${t('Just arrived? Let’s build your plan.')}</h1><p class="lead">${t('Imi asks a few questions, then gives you a step-by-step plan for your first 30 days. It’s free. You don’t need an account. We never ask about your immigration status.')}</p>
<div class="home-do"><a class="btn" id="meet" href="${URLS.ask}">${t('Meet Imi')}</a><a id="look" href="${URLS.town}?look=1">${t('Just let me look around')}</a></div></div>
<div class="home-picture"><img src="assets/town/home-scene.png" alt="" width="560" height="460" data-art></div></div></section>
<section class="in home-get" id="what-you-get"><h2>${t('What you get')}</h2>${samples()}</section>
<div class="in pair home-pair"><section id="before-you-pay"><h2>${t('Before you pay anyone for immigration help')}</h2><p>${t('In the United States, only a lawyer, or an accredited representative who works for an organization recognized by the Department of Justice, can give you legal advice about immigration. A “notario” or “notary public” here is not a lawyer. Official government forms are free.')}</p><p><a class="go" href="${QUESTS.url('avoid-scams')}">${t('How to find real help and avoid scams')}</a></p></section>
<section id="now"><h2>${t('If you need help right now')}</h2><ul><li>${rich('In an emergency, call [911](tel:911).')}</li><li>${rich('For food, shelter or other local help, call [2-1-1](tel:211). It is free, and help is available in other languages. If you are hard of hearing, call [7-1-1](tel:711) and ask to be connected to 2-1-1.')}</li><li>${rich('If you are thinking about hurting yourself, call or text [988](tel:988).')}</li></ul><p><a class="go" href="${URLS.lines}">${t('More help lines for your county')}</a></p></section></div>
<p class="in also">${rich('Imminent is also in <span lang="es">Español</span>, <span lang="ko">한국어</span> and <span lang="zh-Hans">中文</span>. Open [Settings](settings.html) to change language.')}</p>`);
U.act.sample = b => { pick = +b.dataset.value; U.draw(b.id); };
});
