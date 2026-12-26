/* What a person told Imi. See docs/CONTRACT.md, part 3.
   Saved for this tab only, until the person presses “Keep it on this device”.
   Two answers are about tonight (sleeping, urgent). They are never kept: they go away when the tab closes.
   What stays is homeFirst: the housing step keeps its place at the top. It does not say why. */
Imminent.run(() => {
'use strict';
const KEY = 'imminent.answers', TONIGHT = ['sleeping', 'urgent'];
const ONE = { lang: ['en', 'es', 'ko', 'zh', 'other'], arrived: ['week', 'month', 'half', 'more'], sleeping: ['own', 'family', 'shelter', 'none'], work: ['job', 'looking', 'no'], english: ['none', 'few', 'daily', 'strong'], bank: ['yes', 'no', 'unsure'], transport: ['drive', 'transit', 'rides', 'walk'], doctor: ['yes', 'no', 'unsure'], urgent: ['today', 'deadline', 'letter', 'nothing'] };
const MANY = { household: ['me', 'partner', 'under5', 'child', 'older'], priorities: ['home', 'work', 'english', 'school', 'health', 'people', 'rights', 'money'] };
const text = (v, max) => typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null;
const cleanPlace = p => {
  if (!p || typeof p !== 'object') return null;
  if (p.kind === 'unknown') return { kind: 'unknown' };
  const name = text(p.name, 60); if (!name) return null;
  if (p.kind === 'outside') return { kind: 'outside', name };
  return ['city', 'county', 'zip'].includes(p.kind) && Number.isFinite(p.lat) && Number.isFinite(p.lon) ? { kind: p.kind, name, label: text(p.label, 80) || name, county: text(p.county, 30) || '', ...(p.kind === 'zip' ? { zip: name } : {}), lat: p.lat, lon: p.lon } : null;
};
/* Old or damaged data must never break a page, so keep only values we know. */
const clean = raw => {
  const r = raw && typeof raw === 'object' ? raw : {}, a = { name: text(r.name, 30), place: cleanPlace(r.place), done: r.done === true, homeFirst: r.homeFirst === true, madeAt: text(r.madeAt, 40) };
  for (const k in ONE) a[k] = ONE[k].includes(r[k]) ? r[k] : null;
  for (const k in MANY) a[k] = Array.isArray(r[k]) ? [...new Set(r[k].filter(v => MANY[k].includes(v)))] : null;
  if (a.priorities) a.priorities = a.priorities.slice(0, 3);
  return a;
};
const read = store => { try { return JSON.parse(store().getItem(KEY)) || {}; } catch { return {}; } };
const tab = () => sessionStorage, device = () => localStorage;
let now = clean({ ...read(device), ...read(tab) });
const write = () => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(now));
    if (U.isKept()) { const long = { ...now }; TONIGHT.forEach(k => { delete long[k]; }); localStorage.setItem(KEY, JSON.stringify(long)); }
  } catch { /* storage is blocked: the answers stay in this page only */ }
};
const tell = () => window.dispatchEvent(new CustomEvent('imminent:answers', { detail: { ...now } }));
window.ANSWERS = {
  get: () => ({ ...now }),
  set: some => { now = clean({ ...now, ...some, ...('sleeping' in some ? { homeFirst: ['shelter', 'none'].includes(some.sleeping) } : {}) }); write(); tell(); },
  any: () => ['arrived', 'place', 'household', 'sleeping', 'work', 'english', 'bank', 'transport', 'doctor', 'priorities', 'urgent'].some(k => Array.isArray(now[k]) ? now[k].length : now[k]),
  done: () => now.done,
  finish: () => { now = clean({ ...now, done: true, madeAt: new Date().toISOString() }); write(); tell(); },
  clear: () => { now = clean({}); try { sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); } catch { /* nothing was saved */ } tell(); }
};
window.addEventListener('imminent:kept', write);
window.addEventListener('imminent:forgot', () => ANSWERS.clear());
});
