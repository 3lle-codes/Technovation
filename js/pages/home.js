/* Home */
Imminent.run(() => {
'use strict';
const { esc, t, TASKS } = U;
/* A small drawing, a title and one line for each way forward. */
const WAYS = [
  ['immigration.html', ART.small(1), t('Immigration Support'), t('Find a real lawyer or accredited representative.')],
  ['ice.html', ART.paper, t('ICE information'), t('Official pages and guides to your rights.')],
  ['language.html', ART.counter, t('Language Learning'), t('Phrases for the store, the bus and the doctor.')],
  ['communities.html', ART.small(5), t('Communities'), t('{n} real groups around Sacramento.', { n: DATA.groups.length })],
  ['journey.html#plan', ART.small(0), t('Build your journey'), t('Answer five questions. We put the tasks in your order.')]
];
const arrow = '<svg class="arrow" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
U.start(() => {
  const next = U.nextTask(), started = TASKS.some(x => U.status(x) !== 'not-started');
  const hard = TASKS.filter(x => x.hard), h = hard.find(x => x.s === next?.s) || hard[0];
  return `<section class="scene hero"><div class="in"><h1>${t('Know your next step in the United States.')}</h1>${next ? `<a class="btn" href="${U.taskUrl(next)}">${started ? t('Continue: {task}', { task: esc(next.title) }) : t('Start: {task}', { task: esc(next.title) })}</a>` : `<a class="btn" href="journey.html">${t('You finished every task. See your journey')}</a>`}</div>${U.street(next ? next.s : 5)}</section>
<section class="in talk"><div><h2>${t('When a task gets hard')}</h2><p>${t('Each hard task gives you words to say out loud, and people who can help.')}</p><div class="actions">${U.listen(h.hard.say[0])}</div><p class="after"><a class="go" href="journey.html#say-${h.id}">${t('See the phrases for “{task}”', { task: esc(h.title) })}</a></p></div><div>${U.bubble(h.hard.say[0])}<span class="speaker">${ART.person}</span></div></section>
<section class="in ways"><h2>${t('Every task has a way forward')}</h2><ul>${WAYS.map(([url, art, name, text]) => `<li><span class="way-art">${art}</span><div><a href="${url}">${name}</a><p>${text}</p></div>${arrow}</li>`).join('')}</ul><a class="go" href="journey.html">${t('Go to My Journey →')}</a></section>`;
});
/* On a phone the street is one row that slides sideways: start at the place where the person stands. */
const slide = () => { const row = document.querySelector('.street ol'), here = row.querySelector('.here'); row.scrollLeft = here.offsetLeft - row.offsetLeft - 46; };
slide();
});
