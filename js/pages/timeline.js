/* Build your journey: five questions, then the tasks in a new order. It is a part of My Journey (journey.html#plan). */
Imminent.run(() => {
'use strict';
const { esc, S, t, ARRIVAL, NEEDS, CHILDREN, LEVELS } = U;
const STEPS = ['arrival', 'needs', 'children', 'english', 'place'];
const ASK = { arrival: t('How long have you been in the United States?'), needs: t('What do you need help with first?'), children: t('Do any children in your home need to go to school?'), english: t('How comfortable are you with English?'), place: t('Which county do you live in?') };
const HINT = { needs: t('Choose up to three. Start with the most important.'), children: t('This only moves the school tasks up or down.'), english: t('This is not a test. Pick what feels right.'), place: t('You can leave this empty. Never type a street address.') };
const ENGLISH = { A1: t('Just starting'), A2: t('Simple everyday phrases'), B1: t('Most daily conversations'), B2: t('Comfortable in most situations'), C1: t('Very comfortable'), C2: t('Fluent') };
let at = 0, problem = '', d = null;
const begin = () => { d = { arrival: S.plan?.arrival || '', needs: [...(S.plan?.needs || [])], children: S.plan?.children || 'skip', lv: S.done.level ? S.lv : '', county: S.county }; at = 0; problem = ''; };
const row = (type, name, value, label, on, off, mark = '') => `<label class="pick"><input type="${type}" id="${name}-${value}" name="${name}" value="${value}" data-do="answer" ${on ? 'checked' : ''} ${off ? 'disabled' : ''}><span class="pick-mark" aria-hidden="true">${mark}</span><span>${esc(label)}</span></label>`;
const answers = {
  arrival: () => Object.entries(ARRIVAL).map(([k, v]) => row('radio', 'arrival', k, v, d.arrival === k)).join(''),
  needs: () => Object.entries(NEEDS).map(([k, v]) => { const i = d.needs.indexOf(k); return row('checkbox', 'needs', k, v.label, i >= 0, i < 0 && d.needs.length > 2, i >= 0 ? i + 1 : ''); }).join(''),
  children: () => Object.entries(CHILDREN).map(([k, v]) => row('radio', 'children', k, v, d.children === k)).join(''),
  english: () => LEVELS.map(k => row('radio', 'lv', k, `${ENGLISH[k]} (${k})`, d.lv === k)).join(''),
  place: () => `<label class="vh" for="county">${t('County and state')}</label><input class="field" id="county" name="county" maxlength="80" autocomplete="off" value="${esc(d.county)}" placeholder="${t('Sacramento County, CA')}">`
};
/* One question on each screen. The bar has one part for each question. */
const wizard = () => { const k = STEPS[at], n = STEPS.length; return `${U.header(t('Build your journey'), t('Answer five questions. We put the tasks in your order.'), ART.small(0) + ART.person)}
<form class="in asked" data-form="plan" novalidate><p class="step-count" id="where" tabindex="-1">${t('Question {k} of {n}', { k: at + 1, n })}</p><div class="bar" aria-hidden="true">${STEPS.map((_, i) => `<i class="${i < at ? 'done' : i === at ? 'now' : ''}"></i>`).join('')}</div>
<h2 id="question">${esc(ASK[k])}</h2>${HINT[k] ? `<p class="hint" id="hint">${HINT[k]}</p>` : ''}<fieldset class="answers answers-${k}" aria-labelledby="question" ${HINT[k] ? 'aria-describedby="hint"' : ''}>${answers[k]()}</fieldset>${problem ? `<p class="problem" role="alert">${problem}</p>` : ''}<div class="actions"><button type="submit" class="btn">${at < n - 1 ? t('Next') : t('Show my plan')}</button>${at ? `<button type="button" class="link" data-do="plan-back">${t('Back')}</button>` : S.plan ? `<button type="button" class="link" data-do="plan-stop">${t('Keep my old plan')}</button>` : ''}</div></form>`; };
const result = () => {
  const rows = U.order(), open = rows.filter(r => !U.finished(r.task)), top = open.slice(0, 6), late = open.filter(r => r.last), place = top[0]?.task.s ?? 5;
  return U.header(t('Your journey'), top.length ? t('My Journey now follows this order.') : t('You finished every task.'), ART.small(place) + ART.person) + U.reader(`
<section><h2 id="plan-title" tabindex="-1">${t('Your first {n} tasks', { n: top.length })}</h2><ol class="plan">${top.map(r => `<li><a href="${U.taskUrl(r.task)}">${esc(r.task.title)}</a><span>${esc([...new Set(r.reasons)].join(' · ') || r.task.stage.title)}</span></li>`).join('')}</ol>${late.length ? `<p class="help">${t('We moved “{task}” to the end.', { task: late.map(r => esc(r.task.title)).join('”, “') })}</p>` : ''}</section>`,
`<div class="card">${top.length ? `<a class="btn" href="${U.taskUrl(top[0].task)}">${t('Start the first task')}</a>` : `<a class="btn" href="journey.html">${t('Go to My Journey')}</a>`}<p class="after"><button type="button" class="link" data-do="plan-edit">${t('Change my answers')}</button></p></div>${U.keepBar()}`);
};
/* My Journey shows this when the address ends in #plan. */
U.plan = { open: () => { if (S.plan) d = null; else begin(); }, view: () => d ? wizard() : result() };

const read = () => { const f = document.querySelector('[data-form="plan"]'), v = new FormData(f); for (const k of ['arrival', 'children', 'lv', 'county']) if (v.has(k)) d[k] = v.get(k).trim(); };
const show = () => { document.getElementById('main').innerHTML = ''; U.draw(); scrollTo({ top: 0 }); document.getElementById(d ? 'where' : 'plan-title')?.focus({ preventScroll: true }); };
U.act.answer = b => { problem = ''; if (b.name === 'needs') { d.needs = b.checked ? [...d.needs, b.value].slice(0, 3) : d.needs.filter(n => n !== b.value); U.draw(b.id); } else read(); };
U.act['plan-back'] = () => { read(); problem = ''; at--; show(); };
U.act['plan-stop'] = () => { d = null; show(); };
U.act['plan-edit'] = () => { begin(); show(); };
U.forms.plan = () => {
  read(); const k = STEPS[at];
  problem = k === 'arrival' && !d.arrival ? t('Choose one answer.') : k === 'needs' && !d.needs.length ? t('Choose at least one.') : k === 'place' && U.PRIVATE.test(d.county) ? t('Type only a county and state, please.') : '';
  if (problem) return U.draw();
  if (++at < STEPS.length) return show();
  S.plan = { arrival: d.arrival, needs: d.needs, children: d.children, builtAt: new Date().toISOString() };
  if (d.lv) { S.lv = d.lv; S.done.level = true; }
  S.county = d.county.slice(0, 80); S.goal = { work: 'work', english: 'learn', people: 'belong' }[d.needs[0]] || 'settle';
  d = null; U.save(); show();
};
});
