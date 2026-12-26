/* The daily English mission: 3 questions a day from the lessons in js/lessons.js. See docs/CONTRACT.md, part 11.
   date(), count() and pick() are pure, so the tests run them in Node. Days are the person's own days, not UTC.
   Saved for this tab only, until the person presses “Keep it on this device”. */
(root => {
const KEY = 'imminent.mission', MANY = 3, FREE = 2, WEEK = 7;
const date = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/* One number for each day. It counts dates, not hours, so a day with 23 or 25 hours changes nothing. */
const number = day => { const [y, m, d] = day.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
const isDay = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) && new Date(x + 'T00:00:00Z').toJSON()?.slice(0, 10) === x;
/* How many days with a mission. Two missed days in any seven are free. After more, the count starts again at the next mission.
   0 = no mission yet, or the next one starts a new count. The site never says that a count was lost. */
const count = (days, today) => {
  const now = number(today), list = [...new Set(days.filter(isDay).map(number))].filter(n => n <= now).sort((a, b) => a - b);
  let run = new Set(), first = 0, last = 0;
  /* Too many missed days in the week that ends on day e? */
  const over = e => { let missed = 0; for (let x = Math.max(first, e - WEEK + 1); x <= e; x++) if (!run.has(x)) missed++; return missed > FREE; };
  const broken = until => { for (let e = last + 1; e < until; e++) if (e - last > FREE || over(e)) return true; return false; };
  for (const n of list) { if (!run.size || broken(n)) { run = new Set(); first = n; } run.add(n); last = n; }
  return run.size && !broken(now) ? run.size : 0;
};
/* The lessons of one level, 3 for each day. The same all day, and none of them again the next day. */
const pick = (level, today) => { const topics = Object.keys(root.DATA.lessons), n = number(today) * MANY; return [...Array(MANY).keys()].map(i => topics[(n + i) % topics.length]).map(topic => [topic, level]); };
root.MISSION = { KEY, MANY, date, count, pick };
if (!root.Imminent) return;

Imminent.run(() => {
'use strict';
const { esc, t, S } = U;
const store = () => U.isKept() ? localStorage : sessionStorage;
/* Old or damaged data must never break a page. at: how many questions have their right answer. */
const clean = raw => { const r = raw && typeof raw === 'object' ? raw : {}; return { days: Array.isArray(r.days) ? [...new Set(r.days.filter(isDay))].sort().slice(-2000) : [], day: isDay(r.day) ? r.day : '', lv: U.LEVELS.includes(r.lv) ? r.lv : '', at: [1, 2, 3].includes(r.at) ? r.at : 0 }; };
/* now: used when the browser blocks saving. */
let now = clean({});
const read = () => { try { const saved = store().getItem(KEY) || sessionStorage.getItem(KEY); if (saved) now = clean(JSON.parse(saved)); } catch { /* storage is blocked, or the data is damaged */ } return now; };
const write = () => { try { store().setItem(KEY, JSON.stringify(now)); if (U.isKept()) sessionStorage.removeItem(KEY); } catch { /* the mission stays in this page only */ } };
const level = () => ({ none: 'A1', few: 'A1', daily: 'A2', strong: 'B2' })[ANSWERS.get().english] || S.lv;
/* Today's mission. The level can change until the first right answer. */
const today = () => { const d = date(), m = read(); if (m.day !== d || !m.at) now = { ...m, day: d, lv: level(), at: 0 }; return { ...now, picks: pick(now.lv, now.day) }; };
const doneToday = () => read().days.includes(date());
const day = () => count(read().days, date());
/* A right answer. The third one finishes the mission of the day it began, also a few minutes after midnight. */
const right = m => { const saved = read(), at = m.at + 1; now = { ...saved, day: m.day, lv: m.lv, at }; if (at >= MANY) now.days = clean({ days: [...saved.days, m.day] }).days; write(); return { ...m, at }; };
/* One question with its answers, as in the lessons. pick is the answer the person chose, or null. */
const quiz = (l, pick) => { const ok = pick === l.answer; return `<fieldset class="quiz"><legend>${esc(l.question)}</legend>${l.choices.map((c, i) => `<button type="button" id="pick-${i}" data-do="pick" data-value="${i}" class="choice${pick === null ? '' : i === l.answer && ok ? ' is-right' : i === pick ? ' is-wrong' : ''}" aria-pressed="${pick === i}"><span class="letter" aria-hidden="true">${'ABC'[i]}</span><span lang="en">${esc(c)}</span></button>`).join('')}</fieldset><div role="status" class="answer">${pick === null ? '' : ok ? `<b>${t('Correct.')}</b> ${esc(l.because)}` : `<b>${t('Not quite.')}</b> ${t('Pick another answer.')}`}</div>`; };
const card = () => {
  const done = doneToday(), n = day();
  return `<a class="mission-card" id="mission-card" href="${U.URLS.mission}"><img src="assets/town/portrait-cafe.png" alt="" width="72" height="72"><span class="mission-what"><b>${t('Daily English mission')}</b><span>${done ? t('Come back tomorrow for 3 other questions.') : t('3 short questions. No timer.')}</span></span><span class="mission-side">${n ? `<span>${t('Day {n} in town', { n })}</span>` : ''}<b>${done ? `${U.icon('completed')}${t('Done')}` : t('Start')}</b></span></a>`;
};
Object.assign(MISSION, { today, doneToday, day, right, quiz, card });
read();
window.addEventListener('imminent:kept', write);
window.addEventListener('imminent:forgot', () => { now = clean({}); });
});
})(typeof window === 'undefined' ? globalThis : window);
