/* Imi's questions: an opening screen, then 12 questions, one on each screen. The words are from Alessandra's brief.
   The address says which question is open: ask.html#3. So Back in the browser, a reload and a change of language all come to the right place.
   Every answer is saved in ANSWERS as soon as the person picks it. */
Imminent.run(() => {
'use strict';
const { esc, t, rich, S, URLS } = U, LAST = 12, WORDS = DATA.words;
const NAME = () => ANSWERS.get().name;
/* key: where the answer is saved. many: more than one answer. says: Imi's words, which are also the title of the page. */
const ASK = [null,
  { key: 'lang', says: () => NAME() ? t('Nice to meet you, {name}. Which language is easiest for you to read?', { name: NAME() }) : t('Nice to meet you. Which language is easiest for you to read?'), why: t('So everything here is in your language.'), choices: [['en', WORDS.en.n], ['es', WORDS.es.n], ['ko', WORDS.ko.n], ['zh', WORDS.zh.n], ['other', t('Another language')]] },
  { key: 'arrived', says: () => t('When did you arrive in the U.S.?'), why: t('The first weeks and the later months need different steps.'), choices: [['week', t('This week')], ['month', t('This month')], ['half', t('1 to 6 months ago')], ['more', t('More than 6 months ago')]] },
  { key: 'place', says: () => t('Where will you live? Type a city or ZIP code.'), why: t('So I show help near you.') },
  { key: 'household', many: true, says: () => t('Who is moving with you?'), why: t('Kids, partners and older family need different steps.'), choices: [['me', t('Just me')], ['partner', t('A partner')], ['under5', t('A child under 6')], ['child', t('A child 6 to 18')], ['older', t('An older family member')]] },
  { key: 'sleeping', says: () => t('Where are you sleeping right now?'), why: t('If tonight is hard, I’ll put help first.'), stop: 'none', choices: [['own', t('My own place')], ['family', t('With family or friends')], ['shelter', t('A shelter or hotel')], ['none', t('I don’t have a safe place tonight')]] },
  { key: 'work', says: () => t('What is your work situation?'), why: t('To start with the right job steps.'), choices: [['job', t('I have a job')], ['looking', t('I’m looking for work')], ['no', t('Not looking right now')]] },
  { key: 'english', says: () => t('How is your English today?'), why: t('To pick lessons that fit.'), choices: [['none', t('Almost none')], ['few', t('A few words')], ['daily', t('Daily things')], ['strong', t('Strong')]] },
  { key: 'bank', says: () => t('Do you have a bank account in the U.S.?'), why: t('Many things, like pay and rent, are easier with one.'), choices: [['yes', t('Yes')], ['no', t('No')], ['unsure', t('Not sure')]] },
  { key: 'transport', says: () => t('How do you get around?'), why: t('To show the right transport steps.'), choices: [['drive', t('I drive')], ['transit', t('Bus or train')], ['rides', t('Rides from others')], ['walk', t('I mostly walk')]] },
  { key: 'doctor', says: () => t('Do you have a way to see a doctor?'), why: t('Care is easier to find before you’re sick.'), choices: [['yes', t('Yes')], ['no', t('No')], ['unsure', t('Not sure')]] },
  { key: 'priorities', many: true, says: () => t('What matters most in your first month? Pick up to 3.'), why: t('So I put those first.'), choices: [['home', t('A safe place to live')], ['work', t('Work and income')], ['english', t('Learning English')], ['school', t('My child’s school')], ['health', t('Health care')], ['people', t('People who speak my language')], ['rights', t('Knowing my rights')], ['money', t('Banking and money')]] },
  { key: 'urgent', says: () => t('Is anything urgent today?'), why: t('I’d rather help with that first.'), stop: 'today', choices: [['today', t('I need help today (food, a bed, safety)')], ['deadline', t('A deadline is coming up')], ['letter', t('I got a letter I don’t understand')], ['nothing', t('Nothing urgent')]] }
];
/* The address: '' is the opening screen, 5 is a question, 5-help is the message about help today. */
const hash = U.hash;
let at = 0, stopped = false, before = 0, leaving = 0, problem = '', shown = false;
const read = () => { const [, n, help] = hash().match(/^(\d+)(-help)?$/) || []; at = +n <= LAST ? +n : 0; stopped = !!(help && ASK[at]?.stop); shown = false; problem = ''; PLACE.reset('ask-place'); };

/* ---------- Drawing ---------- */
const CHECK = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 12.5l4.6 4.6L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/* Back, and Imi above the question. Imi speaks only when it is something that the question does not say. */
const top = (words = '') => `${ANSWERS.done() ? U.backTo(URLS.plan, t('Back to My Plan')) : U.backTo(URLS.home, t('Back to {place}', { place: U.pageName('home') }))}<div class="ask-imi"><img src="assets/town/imi-face.png" alt="Imi" width="72" height="72" data-art>${words ? `<div class="says"><p>${words}</p></div>` : ''}</div>`;
const answer = (q, [value, label], given) => {
  const on = q.many ? (given || []).includes(value) : given === value, rank = q.key === 'priorities' && on ? given.indexOf(value) + 1 : 0;
  return `<label class="reply"><input type="${q.many ? 'checkbox' : 'radio'}" id="ask-${q.key}-${value}" name="${q.key}" value="${value}" data-do="reply" autocomplete="off" ${on ? 'checked' : ''} ${q.key === 'priorities' && !on && given?.length > 2 ? 'disabled' : ''}><span class="reply-mark" aria-hidden="true">${rank || CHECK}</span><span ${q.key === 'lang' && WORDS[value] ? `lang="${value === 'zh' ? 'zh-Hans' : value}"` : ''}>${esc(label)}</span></label>`;
};
const given = q => { const a = ANSWERS.get(); return q.key === 'lang' && !a.lang && Imminent.chosen ? Imminent.lang : a[q.key]; };
/* A saved place from Communities or Profile is a good first guess. */
const placeNow = () => { const p = ANSWERS.get().place; return p ? (p.kind === 'unknown' ? null : p) : S.place || PLACE.find(S.county); };
const placeBox = () => { const p = ANSWERS.get().place; return `<div class="ask-place" id="ask-place-part">${PLACE.html('ask-place', { place: placeNow(), onPick: picked, onOutside: name => { ANSWERS.set({ place: { kind: 'outside', name } }); document.getElementById('place-unknown').checked = false; } })}</div>
<label class="reply"><input type="checkbox" id="place-unknown" data-do="unknown" autocomplete="off" ${p?.kind === 'unknown' ? 'checked' : ''}><span class="reply-mark" aria-hidden="true">${CHECK}</span><span>${t('I’m not sure yet')}</span></label>`; };
/* The words under the answers that depend on what is picked now. */
const note = q => { const v = given(q); return q.key === 'lang' && v === 'other' ? rich('We don’t have that language yet. Call 2-1-1 and ask for an interpreter.') : q.key === 'priorities' && v?.length > 2 ? t('You can choose up to three. Uncheck one to choose another.') : ''; };
const buttons = (next, skip = true) => `<div class="ask-buttons"><button type="button" class="link" id="ask-back" data-do="ask-back">${t('Back')}</button><button type="submit" class="btn" id="ask-next">${next}</button>${skip ? `<button type="button" class="link" id="ask-skip" data-do="ask-skip">${t('Skip')}</button>` : '<span></span>'}</div>`;
const opening = () => `<section class="ask"><div class="ask-side">${top(t('Hi, I’m Imi. I help people settle in. Tell me a little and I’ll build your plan, step by step. You can skip any question. I never ask about your immigration status, and your answers stay on this device.'))}<form class="ask-card" data-form="ask-name" novalidate autocomplete="off"><h1 id="ask-title" tabindex="-1"><label for="ask-name">${t('What should I call you?')}</label></h1><p class="ask-why" id="ask-name-help">${t('A first name or nickname is fine.')}</p>
<input class="field" id="ask-name" name="name" type="text" maxlength="30" autocomplete="off" autocapitalize="words" spellcheck="false" value="${esc(NAME() || S.name)}" aria-describedby="ask-name-help ask-problem"><p class="problem" id="ask-problem" role="alert">${problem}</p>
<div class="actions"><button type="submit" class="btn" id="ask-next">${t('Let’s go')}</button><a class="look" href="${URLS.town}?look=1">${t('Just let me look around')}</a></div></form></div></section>`;
const question = () => {
  const q = ASK[at];
  return `<section class="ask"><div class="ask-side">${top(at === LAST ? t('Almost there.') : '')}<form class="ask-card" data-form="ask" novalidate autocomplete="off">
<div class="ask-bar" aria-hidden="true"><i style="width:${at / LAST * 100}%"></i></div><p class="ask-count">${t('Question {k} of {n}', { k: at, n: LAST })}</p><h1 id="ask-title" tabindex="-1">${esc(q.says())}</h1><p class="ask-why" id="ask-why"><b>${t('Why I ask:')}</b> ${q.why}</p>${q.key === 'household' ? `<p class="ask-all" id="ask-all">${t('Pick all that apply.')}</p>` : ''}
${q.key === 'place' ? placeBox() : `<fieldset class="replies" aria-labelledby="ask-title" aria-describedby="ask-why${q.key === 'household' ? ' ask-all' : ''}">${q.choices.map(c => answer(q, c, given(q))).join('')}</fieldset><p class="ask-note" id="ask-note" role="status">${note(q)}</p>`}
${buttons(t('Next'))}</form></div></section>`;
};
const help = () => HELPLINES.stop(ANSWERS.get().place?.county || '');
const stop = () => `<section class="ask is-stop"><div class="ask-side">${top()}<form class="ask-card" data-form="ask-go">
<h1 id="ask-title" tabindex="-1">${help()}</h1>${buttons(t('Keep going'), false)}</form></div></section>`;
const leavingWords = words => `<div class="ask-imi"><img src="assets/town/imi-face.png" alt="" width="72" height="72" data-art><div class="says"><p>${words}</p></div></div>`;
const goodbye = () => `<section class="ask is-last" id="ask-last">${leavingWords(`<span role="heading" aria-level="1" id="ask-title" tabindex="-1">${NAME() ? t('Thanks, {name}. Give me a moment. I’m walking your plan through town.', { name: esc(NAME()) }) : t('Thanks. Give me a moment. I’m walking your plan through town.')}</span>`)}<button type="button" class="link" data-do="ask-plan">${t('Skip')}</button></section>`;
/* Without saved data the next page can't know the answers. Say so before the first question. */
const noSaving = () => `<section class="ask"><div class="ask-side">${top()}<div class="ask-card"><h1 id="ask-title" tabindex="-1">${t('This browser does not let us save your plan.')}</h1><p class="ask-why">${t('Allow this site to save data in your browser settings, then open this page again. You can also read all steps without a plan.')}</p><div class="actions"><a class="btn" id="ask-all-steps" href="${URLS.all}">${t('All steps')}</a></div></div></div></section>`;
const view = () => !U.canSave() ? noSaving() : leaving ? goodbye() : !at ? opening() : stopped ? stop() : question();
/* A new screen starts at the top, with the keyboard on its title. */
/* The height of what is above this page: the question fills the rest of the window. */
const fit = () => document.documentElement.style.setProperty('--bar-top', Math.round(document.getElementById('main').getBoundingClientRect().top + scrollY) + 'px');
addEventListener('resize', fit); document.fonts?.ready.then(fit); document.addEventListener('drawn', fit);
const show = () => {
  document.getElementById('main').innerHTML = ''; U.draw(); scrollTo(0, 0); document.getElementById('ask-title').focus({ preventScroll: true });
  if (!U.calm()) {
    document.querySelector('.ask-bar i')?.animate([{ width: before / LAST * 100 + '%' }, { width: at / LAST * 100 + '%' }], { duration: 160, easing: 'ease-out' });
    document.querySelector('.ask-card')?.animate([{ opacity: 0, transform: `translateX(${at < before ? -20 : 20}px)` }, { opacity: 1, transform: 'none' }], { duration: 160, easing: 'ease-out' });
    document.querySelector('.ask').classList.add('is-new');
  }
  before = at;
};

/* ---------- Moving ---------- */
const open = to => { location.hash = to; };
const finish = () => {
  const a = ANSWERS.get(); ANSWERS.finish();
  /* Lessons, Communities and Profile use these. */
  if (a.english) { S.lv = { none: 'A1', few: 'A1', daily: 'A2', strong: 'B2' }[a.english]; S.done.level = true; }
  if (a.place?.lat) { S.place = { kind: a.place.kind, name: a.place.name, lat: a.place.lat, lon: a.place.lon }; S.county = PLACE.label(S.place); }
  U.save();
  if (U.calm()) return toPlan();
  leaving = setTimeout(fade, 2600); show();
};
const toPlan = () => { clearTimeout(leaving); location.href = URLS.plan; };
/* The plan lights up in the town, then My Plan opens. In List view My Plan opens at once. */
const toTown = () => { location.href = U.listView() ? URLS.plan : `${URLS.town}?reveal=1`; };
const fade = () => { const el = document.getElementById('ask-last'); el.classList.add('is-going'); leaving = setTimeout(toTown, 300); };
const next = () => at === LAST ? finish() : open(at + 1);
const picked = p => { if (p) { ANSWERS.set({ place: { ...p, county: p.county || PLACE.county(p), label: p.label || PLACE.label(p) } }); document.getElementById('place-unknown').checked = false; } else ANSWERS.set({ place: null }); };
/* True when the person can go on. The place box decides which text is a place. It refuses addresses, phone numbers and half words, and helps with spelling.
   A place outside our area is fine: the box says so, and the person sees that sentence once before the next question. */
const placeReady = () => {
  if (document.getElementById('place-unknown').checked) return true;
  const before = PLACE.get('ask-place'); if (!PLACE.ready('ask-place')) return false;
  const p = PLACE.get('ask-place'); if (!p) { ANSWERS.set({ place: null }); return true; }
  if (p.kind !== 'outside') { picked(p); return true; }
  ANSWERS.set({ place: { kind: 'outside', name: p.name } }); if (before || shown) return true;
  shown = true; return false;
};
U.act.reply = b => {
  const q = ASK[at], now = given(q) || [];
  if (!q.many) ANSWERS.set({ [q.key]: b.value });
  else {
    /* “Just me” and the others exclude each other. */
    const others = q.key !== 'household' ? now : b.value === 'me' ? [] : now.filter(v => v !== 'me'), list = b.checked ? [...others.filter(v => v !== b.value), b.value] : now.filter(v => v !== b.value);
    ANSWERS.set({ [q.key]: list.length ? list : null });
    document.querySelectorAll('.reply input').forEach(i => { const k = list.indexOf(i.value); i.checked = k >= 0; if (q.key !== 'priorities') return; i.disabled = k < 0 && list.length > 2; i.nextElementSibling.innerHTML = k < 0 ? CHECK : k + 1; });
  }
  const line = document.getElementById('ask-note'), words = note(q); if (line.innerHTML !== words) line.innerHTML = words;
};
U.act.unknown = b => { if (!b.checked) return ANSWERS.set({ place: null }); const box = document.getElementById('ask-place'); if (box.value) { box.value = ''; box.dispatchEvent(new Event('input', { bubbles: true })); } ANSWERS.set({ place: { kind: 'unknown' } }); };
U.act['ask-back'] = () => open(stopped ? at : at > 1 ? at - 1 : '');
U.act['ask-skip'] = () => { ANSWERS.set({ [ASK[at].key]: null }); next(); };
U.act['ask-plan'] = toPlan;
U.forms['ask-name'] = d => {
  const name = (d.name || '').trim(); problem = U.PRIVATE.test(name) ? t('Please take out emails, phone numbers and ID numbers.') : '';
  if (problem) { document.getElementById('ask-problem').textContent = problem; document.getElementById('ask-name').focus(); return; }
  ANSWERS.set({ name }); S.name = name; U.save(); open(1);
};
U.forms['ask-go'] = next;
U.forms.ask = () => {
  const q = ASK[at], v = given(q);
  if (q.key === 'place') { if (placeReady()) next(); return; }
  if (q.stop && v === q.stop) return open(at + '-help');
  if (q.key === 'lang' && v) { ANSWERS.set({ lang: v }); const to = v === 'other' ? 'en' : v; if (to !== Imminent.lang) { history.pushState(null, '', '#2'); S.lang = to; U.save(); return Imminent.setLang(to); } }
  next();
};
addEventListener('hashchange', () => { if (hash() === 'main') { history.replaceState(null, '', at ? '#' + at + (stopped ? '-help' : '') : location.pathname + location.search); return; } if (leaving) return; read(); show(); });
/* Back from the plan: the browser can show this page exactly as it was. */
addEventListener('pageshow', ev => { if (ev.persisted && leaving) { leaving = 0; read(); show(); } });
document.addEventListener('click', ev => { if (leaving && ev.target.closest('main')) toPlan(); });
/* Typing a place takes the check away from “I’m not sure yet”. */
document.addEventListener('input', ev => { if (ev.target.id !== 'ask-place' || !ev.isTrusted) return; document.getElementById('place-unknown').checked = false; });
/* Enter is Next. In a list of suggestions, Enter picks one first. */
document.addEventListener('keydown', ev => {
  if (ev.key !== 'Enter' || ev.isComposing || document.getElementById('menu').open) return;
  if (leaving) { ev.preventDefault(); return toPlan(); }
  const el = ev.target, form = document.querySelector('.ask-card'), box = el.id === 'ask-place';
  if (box ? ev.defaultPrevented && !PLACE.get('ask-place') : [document.body, document.getElementById('main'), document.getElementById('ask-title')].includes(el)) { ev.preventDefault(); form.requestSubmit(); }
});
document.addEventListener('error', ev => { if (ev.target.matches?.('img[data-art]')) ev.target.classList.add('is-missing'); }, true);
read(); before = at; U.start(view);
});
