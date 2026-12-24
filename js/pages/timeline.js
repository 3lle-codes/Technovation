/* Build your journey: five questions, then the tasks in a new order. */
(() => {
'use strict';
const { esc, S, ARRIVAL, NEEDS, CHILDREN, LEVELS } = U;
const STEPS = ['arrival', 'needs', 'children', 'english', 'place'];
const ASK = { arrival: 'How long have you been in the United States?', needs: 'What do you need help with first?', children: 'Do any children in your home need to go to school?', english: 'How comfortable are you with English?', place: 'Which county do you live in?' };
const HINT = { needs: 'Choose up to three. Start with the most important.', children: 'This only moves the school tasks up or down.', english: 'This is not a test. Pick what feels right.', place: 'You can leave this empty. Never type a street address.' };
const ENGLISH = { A1: 'Just starting', A2: 'Simple everyday phrases', B1: 'Most daily conversations', B2: 'Comfortable in most situations', C1: 'Very comfortable', C2: 'Fluent' };
let at = 0, problem = '', d = null;
const begin = () => { d = { arrival: S.plan?.arrival || '', needs: [...(S.plan?.needs || [])], children: S.plan?.children || 'skip', lv: S.done.level ? S.lv : '', county: S.county }; at = 0; problem = ''; };
if (!S.plan) begin();
const row = (type, name, value, label, on, off, mark = '') => `<label class="pick"><input type="${type}" id="${name}-${value}" name="${name}" value="${value}" data-do="answer" ${on ? 'checked' : ''} ${off ? 'disabled' : ''}><span class="pick-mark" aria-hidden="true">${mark}</span><span>${esc(label)}</span></label>`;
const answers = {
  arrival: () => Object.entries(ARRIVAL).map(([k, v]) => row('radio', 'arrival', k, v, d.arrival === k)).join(''),
  needs: () => Object.entries(NEEDS).map(([k, v]) => { const i = d.needs.indexOf(k); return row('checkbox', 'needs', k, v.label, i >= 0, i < 0 && d.needs.length > 2, i >= 0 ? i + 1 : ''); }).join(''),
  children: () => Object.entries(CHILDREN).map(([k, v]) => row('radio', 'children', k, v, d.children === k)).join(''),
  english: () => LEVELS.map(k => row('radio', 'lv', k, `${ENGLISH[k]} (${k})`, d.lv === k)).join(''),
  place: () => `<label class="vh" for="county">County and state</label><input class="field" id="county" name="county" maxlength="80" autocomplete="off" value="${esc(d.county)}" placeholder="Sacramento County, CA">`
};
const wizard = () => { const k = STEPS[at]; return `<section class="scene ask"><div class="in"><h1>Build your journey</h1><div class="ask-row"><span class="speaker">${ART.person}</span>${U.bubble(ASK[k])}</div></div></section>
<form class="in read asked" data-form="plan" novalidate><p class="step-count" id="where" tabindex="-1">Question ${at + 1} of ${STEPS.length}</p><fieldset><legend class="vh">${esc(ASK[k])}</legend>${HINT[k] ? `<p class="hint">${HINT[k]}</p>` : ''}${answers[k]()}</fieldset>${problem ? `<p class="problem" role="alert">${problem}</p>` : ''}<div class="actions"><button type="submit" class="btn">${at < STEPS.length - 1 ? 'Next' : 'Show my plan'}</button>${at ? '<button type="button" class="link" data-do="plan-back">Back</button>' : S.plan ? '<button type="button" class="link" data-do="plan-stop">Keep my old plan</button>' : ''}</div></form>`; };
const result = () => {
  const rows = U.order(), open = rows.filter(r => !U.finished(r.task)), top = open.slice(0, 6), late = open.filter(r => r.last), place = top[0]?.task.s ?? 5;
  return `${U.scene('Your journey', top.length ? `Start with “${esc(top[0].task.title)}”. My Journey now follows this order.` : 'You finished every task.', `${ART.place(place)}<span class="you">${ART.person}</span>`, top.length ? `<a class="btn" href="${U.taskUrl(top[0].task)}">Start the first task</a>` : '<a class="btn" href="journey.html">Go to My Journey</a>')}
<section class="in read"><h2 id="plan-title" tabindex="-1">Your first ${top.length} tasks</h2><ol class="plan">${top.map(r => `<li><a href="${U.taskUrl(r.task)}">${esc(r.task.title)}</a><span>${esc([...new Set(r.reasons)].join('. ') || r.task.stage.title)}</span></li>`).join('')}</ol>${late.length ? `<p class="help">We moved “${late.map(r => esc(r.task.title)).join('”, “')}” to the end.</p>` : ''}<div class="actions after"><button type="button" class="link" data-do="plan-edit">Change my answers</button></div></section>
<section class="in read last">${U.keepBar()}</section>`;
};
U.start(() => d ? wizard() : result());

const read = () => { const f = document.querySelector('[data-form="plan"]'), v = new FormData(f); for (const k of ['arrival', 'children', 'lv', 'county']) if (v.has(k)) d[k] = v.get(k).trim(); };
const show = () => { document.getElementById('main').innerHTML = ''; U.draw(); scrollTo({ top: 0 }); document.getElementById(d ? 'where' : 'plan-title')?.focus({ preventScroll: true }); };
U.act.answer = b => { problem = ''; if (b.name === 'needs') { d.needs = b.checked ? [...d.needs, b.value].slice(0, 3) : d.needs.filter(n => n !== b.value); U.draw(b.id); } else read(); };
U.act['plan-back'] = () => { read(); problem = ''; at--; show(); };
U.act['plan-stop'] = () => { d = null; show(); };
U.act['plan-edit'] = () => { begin(); show(); };
U.forms.plan = () => {
  read(); const k = STEPS[at];
  problem = k === 'arrival' && !d.arrival ? 'Choose one answer.' : k === 'needs' && !d.needs.length ? 'Choose at least one.' : k === 'place' && U.PRIVATE.test(d.county) ? 'Type only a county and state, please.' : '';
  if (problem) return U.draw();
  if (++at < STEPS.length) return show();
  S.plan = { arrival: d.arrival, needs: d.needs, children: d.children, builtAt: new Date().toISOString() };
  if (d.lv) { S.lv = d.lv; S.done.level = true; }
  S.county = d.county.slice(0, 80); S.goal = { work: 'work', english: 'learn', people: 'belong' }[d.needs[0]] || 'settle';
  d = null; U.save(); show();
};
})();
