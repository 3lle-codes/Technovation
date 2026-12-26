/* A link that makes the same plan on another phone, or for a friend: plan.html#p=1.a0.h13.w1. See docs/CONTRACT.md, part 11.
   The part after # never goes to a server. It never has the name, the place, where someone sleeps, what is urgent, or a date.
   Anyone can write such a link, so read() takes only the short codes below, and ANSWERS cleans them again. */
(root => {
/* One letter for each question, one digit for each answer. Never change the order: old links use it. */
const CODES = { a: ['arrived', ['week', 'month', 'half', 'more']], h: ['household', ['me', 'partner', 'under5', 'child', 'older'], true], w: ['work', ['job', 'looking', 'no']], e: ['english', ['none', 'few', 'daily', 'strong']], b: ['bank', ['yes', 'no', 'unsure']], t: ['transport', ['drive', 'transit', 'rides', 'walk']], d: ['doctor', ['yes', 'no', 'unsure']], p: ['priorities', ['home', 'work', 'english', 'school', 'health', 'people', 'rights', 'money'], true] };
const write = a => ['1', ...Object.entries(CODES).flatMap(([c, [key, values]]) => { const digits = [a[key] ?? []].flat().map(v => values.indexOf(v)).filter(i => i >= 0).join(''); return digits ? c + digits : []; })].join('.');
/* The answers in a link, or null when it is not one of our links. A question that is not in the link is a skipped one. */
const read = code => {
  if (typeof code !== 'string' || !/^1(\.[a-z]\d{1,8}){0,8}$/.test(code)) return null;
  const a = Object.fromEntries(Object.values(CODES).map(([key]) => [key, null])), seen = new Set();
  for (const [c, ...digits] of code.split('.').slice(1)) {
    const [key, values, many] = Object.hasOwn(CODES, c) ? CODES[c] : []; if (!key || seen.has(c) || !many && digits.length > 1) return null;
    seen.add(c); const found = digits.map(d => values[d]); if (found.includes(undefined)) return null;
    a[key] = many ? found : found[0];
  }
  return a;
};
root.PLANLINK = { read, write };
if (!root.Imminent) return;

Imminent.run(() => {
'use strict';
const { esc, t, rich } = U;
let open = false, asked = null, state = '';
const link = () => new URL(`${U.URLS.plan}#p=${write(ANSWERS.get())}`, document.baseURI).href.replace(/\?[^#]*/, '');
const use = a => { ANSWERS.set(a); ANSWERS.finish(); asked = null; state = 'came'; };
/* A plan link in the address. It leaves the address at once, so the answers don't stay in the history. */
const take = () => {
  if (!location.hash.startsWith('#p=')) return false;
  const code = location.hash.slice(3), a = read(code); history.replaceState(history.state, '', location.pathname + location.search);
  asked = null; state = a ? '' : 'bad';
  if (a && !(ANSWERS.done() && write(ANSWERS.get()) === code)) { if (ANSWERS.done()) asked = a; else use(a); }
  return true;
};
take();
Object.assign(PLANLINK, {
  link, came: () => state === 'came',
  /* The question before a plan is replaced. '' when there is nothing to ask. */
  ask: () => asked ? `<section class="in link-ask"><h1 id="page-title" tabindex="-1">${t('Open the plan from this link?')}</h1><p class="lead">${t('It replaces the plan you have now. Your name, your place and your finished tasks stay.')}</p><div class="actions"><button type="button" class="btn" id="link-open" data-do="link-open">${t('Open this plan')}</button><button type="button" class="btn quiet" id="link-no" data-do="link-no">${t('Keep my plan')}</button></div></section>` : '',
  note: () => state === 'came' ? `<p class="link-note">${rich('This plan came from a link. [Change the answers](ask.html) to make it yours.')}</p>` : state === 'bad' ? `<p class="link-note" role="alert">${t('This plan link is not complete. Ask for it again.')}</p>` : '',
  part: () => `<button type="button" class="btn quiet" id="friend" data-do="friend" aria-expanded="${open}">${t('Send to a friend')}</button>${open ? `<div class="keep-panel"><label for="friend-link">${t('Copy this link:')}</label><input class="field" id="friend-link" readonly value="${esc(link())}"><p>${t('Your friend will see a plan made from your answers. The link does not have your name, your place, where you sleep, or what is urgent.')}</p></div>` : ''}`
});
U.act.friend = async () => {
  if (open) { open = false; return U.draw('friend'); }
  open = true; let copied = false;
  try { await navigator.clipboard.writeText(link()); copied = true; } catch { /* the browser blocks copying: the link is there to copy by hand */ }
  U.draw(copied ? 'friend' : 'friend-link'); if (copied) U.toast(t('Link copied.')); else document.getElementById('friend-link').select();
};
document.addEventListener('focusin', ev => { if (ev.target.id === 'friend-link') ev.target.select(); });
const show = () => { U.draw(); scrollTo(0, 0); document.getElementById('page-title').focus({ preventScroll: true }); };
U.act['link-open'] = () => { use(asked); show(); };
U.act['link-no'] = () => { asked = null; show(); };
addEventListener('hashchange', () => { if (take()) show(); });
window.addEventListener('imminent:forgot', () => { asked = null; state = ''; open = false; });
});
})(typeof window === 'undefined' ? globalThis : window);
