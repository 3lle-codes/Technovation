/* Home */
Imminent.run(() => {
'use strict';
const { esc, t, TASKS } = U;
const WAYS = [
  ['immigration.html', t('Immigration Support'), t('Find a real lawyer or accredited representative.')],
  ['ice.html', t('ICE information'), t('Official pages and guides to your rights.')],
  ['language.html', t('Language Learning'), t('Phrases for the store, the bus and the doctor.')],
  ['communities.html', t('Communities'), t('{n} real groups around Sacramento.', { n: DATA.groups.length })],
  ['timeline.html', t('Build your journey'), t('Answer five questions. We put the tasks in your order.')]
];
U.start(() => {
  const next = U.nextTask(), started = TASKS.some(x => U.status(x) !== 'not-started');
  const hard = TASKS.filter(x => x.hard), h = hard.find(x => x.s === next?.s) || hard[0];
  return `<section class="scene"><div class="in hero"><h1>${t('Know your next step in the United States.')}</h1>${next ? `<a class="btn" href="${U.taskUrl(next)}">${started ? t('Continue: {task}', { task: esc(next.title) }) : t('Start: {task}', { task: esc(next.title) })}</a>` : `<a class="btn" href="journey.html">${t('You finished every task. See your journey')}</a>`}</div>${U.street(next ? next.s : 5)}</section>
<section class="in talk"><div><h2>${t('When a task gets hard')}</h2><p>${t('Each hard task gives you words to say out loud, and people who can help.')}</p><a class="go" href="journey.html#task-${h.id}">${t('Go to My Journey →')}</a></div><div>${U.bubble(h.hard.say[0])}<span class="speaker">${ART.person}</span></div></section>
<section class="in ways"><h2>${t('Every task has a way forward')}</h2><ul>${WAYS.map(([url, name, text]) => `<li><a href="${url}">${name}</a><span>${text}</span></li>`).join('')}</ul><a class="go" href="journey.html">${t('Go to My Journey →')}</a></section>`;
});
});
