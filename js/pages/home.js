/* Home. It asks one thing: build your journey. The street is the second way in. */
Imminent.run(() => {
'use strict';
const { t, rich } = U;
const PLAN = U.URLS.timeline;
const STEPS = [
  [t('Answer five questions'), t('When you arrived, what you need first, your English, and where you live. Skip any question you prefer not to answer.')],
  [t('Get your first steps'), t('A short list in a sensible order. Each step says what to bring and where to get real help.')],
  [t('Check them off at your own pace'), t('Come back any time. On a shared computer, your list is erased when you close the tab unless you choose “Keep it on this device”.')]
];
U.start(() => `<section class="scene hero"><div class="in"><h1>${t('Settling in the United States? Start with five questions.')}</h1><p class="lead">${t('We’ll turn your answers into a short list of what to do first, near where you live. It takes about 2 minutes. You don’t need an account.')}</p>
<div class="actions"><a class="btn" id="build" href="${PLAN}">${t('Build my journey')}</a><button type="button" class="link" id="to-street" data-do="to-street">${t('Already know what you need? Walk the street')}</button></div><p class="fine">${t('Private by default. We never ask about your immigration status.')}</p>
<h2 id="street-title">${t('Or walk the street')}</h2></div>${U.street(U.nextTask()?.s ?? 5)}
<p class="in under-street">${t('Each building is one part of settling in. Use the left and right arrow keys, or tap a building.')}</p></section>
<section class="in how"><h2>${t('How Imminent works')}</h2><ol role="list">${STEPS.map(([title, text]) => `<li><h3>${title}</h3><p>${text}</p></li>`).join('')}</ol><p class="after"><a class="btn quiet" href="${PLAN}">${t('Build my journey')}</a></p></section>
<div class="in pair"><section id="now"><h2>${t('If you need help right now')}</h2><ul><li>${rich('In an emergency, call [911](tel:911).')}</li><li>${rich('For food, shelter or other local help, call [2-1-1](tel:211). It is free, and help is available in other languages. If you are hard of hearing, call [7-1-1](tel:711) and ask to be connected to 2-1-1.')}</li><li>${rich('If you are thinking about hurting yourself, call or text [988](tel:988).')}</li></ul><p><a class="go" href="${U.URLS.lines}">${t('More help lines for your county')}</a></p></section>
<section id="before-you-pay"><h2>${t('Before you pay anyone for immigration help')}</h2><p>${t('In the United States, only a lawyer, or an accredited representative who works for an organization recognized by the Department of Justice, can give you legal advice about immigration. A “notario” or “notary public” here is not a lawyer. Official government forms are free.')}</p><p><a class="go" href="journey.html#task-avoid-scams">${t('How to find real help and avoid scams')}</a></p></section></div>
<p class="in also">${rich('Imminent is also in <span lang="es">Español</span>, <span lang="ko">한국어</span> and <span lang="zh-Hans">中文</span>. Open the menu to change language.')}</p>`);
U.act['to-street'] = () => U.go('.street');
/* On a phone the street is one row that slides sideways: start at the place where the person stands. */
const slide = () => { const row = document.querySelector('.street ol'), here = row.querySelector('.here'); row.scrollLeft = here.offsetLeft - row.offsetLeft - 46; };
slide();
});
