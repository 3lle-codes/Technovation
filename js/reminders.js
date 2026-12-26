/* Reminders for the person's own calendar: a file with the next steps. See docs/CONTRACT.md, part 11.
   list() and file() are pure, so the tests run them in Node. Nothing is sent anywhere: the browser makes the file. */
(root => {
/* How many days from now each reminder comes: this week's steps every 2 days, this month's every 5. So never two in one day. */
const AFTER = [1, 3, 5, 7, 12, 17, 22, 27], HOUR = '100000';
/* Other people may see the calendar. These steps only say “Your next step”. */
const QUIET = ['rights', 'clinic'], isQuiet = id => id === 'find-housing-help' || QUIET.includes(root.QUESTS.get(id).building);
const two = n => String(n).padStart(2, '0');
const list = (plan, now = new Date()) => [plan.today, ...plan.week, ...plan.month].filter(Boolean).slice(0, AFTER.length).map((id, i) => { const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + AFTER[i], 12); return { id, quiet: isQuiet(id), date, day: `${date.getFullYear()}${two(date.getMonth() + 1)}${two(date.getDate())}` }; });

/* ---------- The file: iCalendar, RFC 5545 ---------- */
const text = s => String(s).replace(/[\\;,]/g, '\\$&').replace(/\r\n|\r|\n/g, '\\n');
/* A line has at most 75 octets. A longer one goes on in the next line, after a space. A letter is never cut in two. */
const fold = line => { let out = '', size = 0; for (const c of line) { const n = new TextEncoder().encode(c).length; if (size + n > 75) { out += '\r\n '; size = 1; } out += c; size += n; } return out; };
/* The time has no time zone, so it is 10 in the morning where the person is. The UID has the day, so two files never give two reminders with a different UID on one day. */
const file = (steps, url, name, now = new Date()) => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Imminent//My Plan//EN', 'CALSCALE:GREGORIAN',
  ...steps.flatMap(s => ['BEGIN:VEVENT', `UID:imminent-${s.day}@${new URL(url).hostname}`, `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${s.day}T${HOUR}`, 'DURATION:PT15M', `SUMMARY:${text(s.title)}`, `DESCRIPTION:${text(`${name}: ${url}`)}`, `URL:${url}`, 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${text(s.title)}`, 'TRIGGER:PT0S', 'END:VALARM', 'END:VEVENT']),
  'END:VCALENDAR'].map(l => fold(l) + '\r\n').join('');
root.REMINDERS = { list, file, isQuiet };
if (!root.Imminent) return;

Imminent.run(() => {
'use strict';
const { esc, t } = U;
let open = false, ready = false, steps = [];
const titled = plan => list(plan).map(s => ({ ...s, title: s.quiet ? t('Your next step') : QUESTS.title(s.id) }));
/* The button, and what is in the file before anyone downloads it. */
REMINDERS.part = plan => {
  steps = titled(plan); if (!steps.length) return '';
  return `<button type="button" class="btn quiet" id="reminders" data-do="reminders" aria-expanded="${open}">${t('Add reminders to my calendar')}</button>${open ? `<div class="keep-panel"><p>${t('This file has the reminders below. Each one is at 10 a.m. and has a link to My Plan.')}</p>${steps.some(s => s.quiet) ? `<p>${t('Some only say “Your next step”, because other people may see your calendar.')}</p>` : ''}<ul class="reminder-days">${steps.map(s => `<li><b>${s.date.toLocaleDateString(Imminent.locale, { month: 'short', day: 'numeric' })}</b><span>${esc(s.title)}</span></li>`).join('')}</ul><button type="button" class="btn" id="reminders-file" data-do="reminders-file">${t('Download the file')}</button><p role="status" class="keep-told">${ready ? t('Open the file to add the reminders to your calendar.') : ''}</p></div>` : ''}`;
};
U.act.reminders = () => { open = !open; ready = false; U.draw('reminders'); };
U.act['reminders-file'] = () => {
  const url = URL.createObjectURL(new Blob([file(steps, new URL(U.URLS.plan, document.baseURI).href, t('My Plan'))], { type: 'text/calendar;charset=utf-8' })), a = document.createElement('a');
  a.href = url; a.download = 'imminent.ics'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  ready = true; U.draw('reminders-file');
};
});
})(typeof window === 'undefined' ? globalThis : window);
