/* Build your journey: a start card, five questions, then the first six steps. It is a part of My Journey (journey.html#plan). */
Imminent.run(() => {
'use strict';
const { esc, S, t, rich, ARRIVAL, NEEDS } = U;
const STEPS = ['arrival', 'needs', 'english', 'place', 'urgent'];
const ASK = { arrival: t('When did you arrive in the United States?'), needs: t('What do you need help with first?'), english: t('How would you describe your English?'), place: t('Where do you live?'), urgent: t('Is anything urgent today?') };
const HINT = { arrival: t('This helps us decide which steps come first.'), needs: t('Choose up to three. You can change this later.'), english: t('There is no wrong answer. This only changes which lessons we suggest.'), place: t('Start typing, then choose from the list. We only use this to show places near you.'), urgent: t('Choose any that apply. We will put help for these at the top of your plan.') };
/* The levels are for the code only. C2 is on the Language Learning page. */
const ENGLISH = { A1: t('I know a few words'), A2: t('I can manage simple everyday talk'), B1: t('I can talk about familiar things, but I get stuck'), B2: t('I talk well and want to improve for work or study'), C1: t('I speak English comfortably') };
const URGENT = { food: t('I need food or a place to sleep tonight'), doctor: t('I need to see a doctor soon'), safety: t('I’m afraid for my safety'), none: t('None of these') };
/* at: -1 is the start card. d: the answers while someone answers. today: the urgent answers. They stay in this variable: never save them. */
let at = -1, d = null, today = [];
const begin = first => { d = { arrival: S.plan?.arrival || '', needs: [...(S.plan?.needs || [])], lv: S.done.level ? S.lv : '', place: S.place || PLACE.find(S.county), urgent: [] }; at = first; PLACE.reset('where-live'); };
const row = (type, name, value, label, on, off, mark = '') => `<label class="pick"><input type="${type}" id="${name}-${value}" name="${name}" value="${value}" data-do="answer" autocomplete="off" ${on ? 'checked' : ''} ${off ? 'disabled' : ''}><span class="pick-mark" aria-hidden="true">${mark}</span><span>${esc(label)}</span></label>`;
const answers = {
  arrival: () => Object.entries(ARRIVAL).map(([k, v]) => row('radio', 'arrival', k, v, d.arrival === k)).join(''),
  needs: () => Object.entries(NEEDS).map(([k, v]) => { const i = d.needs.indexOf(k); return row('checkbox', 'needs', k, v.label, i >= 0, i < 0 && d.needs.length > 2, i >= 0 ? i + 1 : ''); }).join(''),
  english: () => Object.entries(ENGLISH).map(([k, v]) => row('radio', 'lv', k, v, d.lv === k)).join(''),
  urgent: () => Object.entries(URGENT).map(([k, v]) => row('checkbox', 'urgent', k, v, d.urgent.includes(k), false, d.urgent.includes(k) ? '✓' : '')).join('')
};
const title = () => U.header(t('Build your journey'), '', ART.small(0) + ART.person);
const oldPlan = () => S.plan ? `<button type="button" class="link" data-do="plan-stop">${t('Keep my old plan')}</button>` : '';
const start = () => `${title()}<section class="in asked"><p class="lead">${t('Five short questions. You can skip any of them. We don’t ask about your immigration status, and your answers stay on this device.')}</p><div class="actions"><button type="button" class="btn" id="plan-start" data-do="plan-start">${t('Start')}</button>${oldPlan()}</div><p class="help">${rich('In an emergency, call [911](tel:911).')}</p></section>`;
/* One question on each screen. The bar has one part for each question. */
const wizard = () => { const k = STEPS[at], n = STEPS.length, last = at === n - 1; return `${title()}
<form class="in asked" data-form="plan" novalidate autocomplete="off"><p class="step-count" id="where" tabindex="-1">${t('Question {k} of {n}', { k: at + 1, n })}</p><div class="bar" aria-hidden="true">${STEPS.map((_, i) => `<i class="${i < at ? 'done' : i === at ? 'now' : ''}"></i>`).join('')}</div>
<h2 id="question">${ASK[k]}</h2>${k === 'place' ? `<div class="answers answers-place">${PLACE.html('where-live', { place: d.place, hint: HINT.place, need: t('Choose a place from the list, or skip this question.'), outside: true, onPick: p => { d.place = p; } })}</div>` : `<p class="hint" id="hint">${HINT[k]}</p><fieldset class="answers answers-${k}" aria-labelledby="question" aria-describedby="hint">${answers[k]()}</fieldset>`}${k === 'needs' ? `<p class="hint" role="status">${d.needs.length > 2 ? t('You can choose up to three. Uncheck one to choose another.') : ''}</p>` : ''}
<div class="actions"><button type="submit" class="btn">${last ? t('Show my plan') : t('Next')}</button>${at ? `<button type="button" class="link" data-do="plan-back">${t('Back')}</button>` : ''}<button type="button" class="link" id="plan-skip" data-do="plan-skip">${t('Skip this question')}</button>${at ? '' : oldPlan()}</div></form>`; };

/* ---------- The plan ---------- */
const place = () => S.place || PLACE.find(S.county);
const web = (url, text) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${text}<span class="vh"> ${t('(opens another website)')}</span></a>`;
/* The numbers for Sacramento County show only when the chosen place is in that county. El Dorado and Sutter have 2-1-1 only during disasters. */
const help = () => {
  const c = PLACE.county(place()), sac = c === 'Sacramento', no211 = ['El Dorado', 'Sutter'].includes(c), say = (...x) => x.filter(Boolean).join(' ');
  const TODAY = {
    food: () => no211 ? rich('2-1-1 works in your county only during disasters. Search [Findhelp](https://www.findhelp.org) for food and shelter near you.') : say(rich('Call [2-1-1](https://www.211.org) for food and shelter. It is free and confidential, and help is available in other languages.'), sac && rich('In Sacramento County you can also call [(916) 498-1000](tel:+19164981000).')),
    doctor: () => say(t('Community health centers treat people with or without insurance and charge by what you can pay.'), web('https://findahealthcenter.hrsa.gov/', t('Find a health center near you.'))),
    safety: () => say(rich('If you are in danger right now, call [911](tel:911).'), !no211 && rich('You can also call [2-1-1](https://www.211.org) for help finding a safe place.'), sac && rich('In Sacramento County, the WEAVE 24-hour crisis line is [(916) 920-2952](tel:+19169202952).'))
  };
  const list = today.filter(k => TODAY[k]); return list.length ? `<section class="callout" id="today"><h2>${t('Help for today')}</h2>${list.map(k => `<p>${TODAY[k]()}</p>`).join('')}</section>` : '';
};
const step = r => `<li><div><a href="${U.taskUrl(r.task)}">${esc(r.task.title)}</a><span>${t('{reason} · About {time}', { reason: esc(r.reason), time: esc(r.task.time) })}</span></div>${U.statusMenu(r.task)}</li>`;
/* The steps after the first six, in the same order. The ones people may have done already have their own title. */
const rest = list => { const later = list.filter(r => r.group === 'done'), other = list.filter(r => r.group !== 'done'), ol = l => l.length ? `<ol class="plan">${l.map(step).join('')}</ol>` : ''; return ol(other) + (later.length ? `<h3 class="type">${t('You may have done these already')}</h3>${ol(later)}` : ''); };
const result = () => {
  const rows = U.order(), open = rows.filter(r => !U.finished(r.task)), top = open.slice(0, 6), p = place();
  return U.header(t('Your first {n} steps', { n: top.length }), top.length ? t('Start with step 1, or pick the one that matters most today.') : t('You finished every task.'), ART.small(top[0]?.task.s ?? 5) + ART.person) + U.reader(`
${help()}<section id="first" ${today.length ? '' : 'class="near-top"'}>${p ? `<p class="near-place"><a href="communities.html">${t('Showing places near {place}.', { place: esc(p.name) })}</a></p>` : ''}${top.length ? `<a class="btn" id="start-first" href="${U.taskUrl(top[0].task)}">${t('Start step 1')}</a>` : `<a class="btn" href="journey.html">${t('Go to My Journey')}</a>`}
<ol class="plan first" id="plan-steps">${top.map(step).join('')}</ol>${U.more('all-steps', t('See all {n} steps', { n: U.TASKS.length }), rest(rows.filter(r => !top.includes(r))))}</section>`,
`<p><button type="button" class="link" id="plan-edit" data-do="plan-edit">${t('Change my answers')}</button></p>${U.isKept() ? U.keepBar() : `<section class="card"><h2>${t('Keep this plan on this device')}</h2><p>${t('Do this only on your own phone or computer. On a shared or library computer, your plan is erased when you close the tab.')}</p><p class="after"><button type="button" class="btn quiet" id="keep" data-do="keep">${t('Keep it on this device')}</button></p></section>`}`);
};
/* My Journey shows this when the address ends in #plan. */
U.plan = { open: () => { if (S.plan) d = null; else begin(-1); }, view: () => d ? at < 0 ? start() : wizard() : result() };

const show = () => { document.getElementById('main').innerHTML = ''; U.draw(); scrollTo({ top: 0 }); document.getElementById(d && at >= 0 ? 'where' : 'page-title')?.focus({ preventScroll: true }); };
const next = () => {
  if (++at < STEPS.length) return show();
  S.plan = { arrival: d.arrival, needs: d.needs, builtAt: new Date().toISOString() };
  if (d.lv) { S.lv = d.lv; S.done.level = true; }
  S.place = d.place; S.county = d.place ? PLACE.label(d.place) : ''; S.goal = { work: 'work', english: 'learn', people: 'belong' }[d.needs[0]] || 'settle';
  today = d.urgent.filter(k => k !== 'none'); d = null; U.save(); show();
};
U.act.answer = b => {
  if (b.name === 'needs') d.needs = b.checked ? [...d.needs, b.value].slice(0, 3) : d.needs.filter(n => n !== b.value);
  else if (b.name === 'urgent') d.urgent = !b.checked ? d.urgent.filter(n => n !== b.value) : b.value === 'none' ? ['none'] : [...d.urgent.filter(n => n !== 'none'), b.value];
  else { d[b.name] = b.value; return; }
  U.draw(b.id);
};
U.act['plan-start'] = () => { at = 0; show(); };
U.act['plan-back'] = () => { at--; show(); };
U.act['plan-skip'] = () => { const k = STEPS[at]; if (k === 'place') PLACE.reset('where-live'); Object.assign(d, { arrival: { arrival: '' }, needs: { needs: [] }, english: { lv: '' }, place: { place: null }, urgent: { urgent: [] } }[k]); next(); };
U.act['plan-stop'] = () => { d = null; show(); };
U.act['plan-edit'] = () => { begin(0); show(); };
U.forms.plan = () => { if (STEPS[at] !== 'place' || PLACE.ready('where-live')) next(); };
});
