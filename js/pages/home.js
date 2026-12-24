/* Home */
(() => {
'use strict';
const { esc, TASKS } = U;
const WAYS = [
  ['immigration.html', 'Immigration Support', 'Find a real lawyer or accredited representative.'],
  ['ice.html', 'ICE information', 'Official pages and guides to your rights.'],
  ['language.html', 'Language Learning', 'Phrases for the store, the bus and the doctor.'],
  ['communities.html', 'Communities', `${DATA.groups.length} real groups around Sacramento.`],
  ['timeline.html', 'Build your journey', 'Answer five questions. We put the tasks in your order.']
];
U.start(() => {
  const next = U.nextTask(), started = TASKS.some(t => U.status(t) !== 'not-started');
  const hard = TASKS.filter(t => t.hard), h = hard.find(t => t.s === next?.s) || hard[0];
  return `<section class="scene"><div class="in hero"><h1>Know your next step in the United States.</h1>${next ? `<a class="btn" href="${U.taskUrl(next)}">${started ? 'Continue' : 'Start'}: ${esc(next.title)}</a>` : '<a class="btn" href="journey.html">You finished every task. See your journey</a>'}</div>${U.street(next ? next.s : 5)}</section>
<section class="in talk"><div><h2>When a task gets hard</h2><p>Each hard task gives you words to say out loud, and people who can help.</p><a class="go" href="journey.html#task-${h.id}">Go to My Journey →</a></div><div>${U.bubble(h.hard.say[0])}<span class="speaker">${ART.person}</span></div></section>
<section class="in ways"><h2>Every task has a way forward</h2><ul>${WAYS.map(([url, name, text]) => `<li><a href="${url}">${name}</a><span>${text}</span></li>`).join('')}</ul><a class="go" href="journey.html">Go to My Journey →</a></section>`;
});
})();
