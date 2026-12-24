/* Search. It runs inside the browser: what people type is never sent anywhere. */
(() => {
'use strict';
const { esc } = U;
const SAME = [['lawyer', 'attorney', 'abogado', 'legal'], ['rent', 'housing', 'apartment', 'landlord', 'lease', 'house', 'shelter'], ['bus', 'transportation', 'train', 'transit', 'ride'], ['job', 'work', 'employment', 'career', 'employer'], ['doctor', 'healthcare', 'health', 'clinic', 'hospital', 'medicine'], ['school', 'education', 'class', 'classes', 'enroll', 'kids', 'children', 'child'], ['bank', 'banking', 'money', 'account'], ['english', 'esl', 'language'], ['resume', 'cv'], ['scam', 'fraud', 'notario'], ['ice', 'raid', 'agents', 'detained', 'detention'], ['food', 'groceries', 'hungry'], ['church', 'mosque', 'temple', 'worship', 'faith', 'islamic', 'buddhist'], ['shop', 'shopping', 'store'], ['water', 'power', 'electricity', 'internet', 'utilities'], ['spanish', 'latino', 'mexican', 'latin'], ['citizenship', 'naturalization', 'citizen'], ['group', 'community', 'friends', 'people', 'culture']];
const PAGES = [['index.html', 'Home', 'Your next step'], ['journey.html', 'My Journey', '27 tasks in six places'], ['timeline.html', 'Build your journey', 'Five questions put the tasks in your order plan'], ['language.html', 'Language Learning', 'English lessons phrases'], ['pronunciation.html', 'Pronunciation Studio', 'Listen, speak and record yourself'], ['immigration.html', 'Immigration Support', 'Legal help, attorney, rights and scams'], ['ice.html', 'ICE information', 'Official pages, detainee locator and guides to your rights'], ['communities.html', 'Communities', 'Real groups around Sacramento and a map'], ['community-circle.html', 'Community Circle', 'Meet people, conversation groups and event calendars'], ['profile.html', 'Profile', 'Your saved progress and how to delete it'], ['about.html', 'About and contact', 'Who makes Imminent, how we check groups, report an error'], ['privacy.html', 'Privacy', 'What is saved on your device, data, microphone, tracking'], ['terms.html', 'Terms of use', 'The rules for using Imminent'], ['disclaimer.html', 'Disclaimer', 'Not legal advice, not a government website'], ['accessibility.html', 'Accessibility', 'Keyboard, screen reader, large text'], ['credits.html', 'Credits', 'Fonts, map and data']];
const items = [
  ...U.TASKS.map(t => ({ type: 'Tasks', url: U.taskUrl(t), name: t.title, note: t.what, more: [t.stage.title, ...t.how, ...(t.hard?.words.flat() || [])].join(' ') })),
  ...U.TOPICS.flatMap(c => DATA.lessons[c].map((l, i) => ({ type: 'English lessons', lesson: [c, U.LEVELS[DATA.lessons[c].length === 6 ? i : i * 2]], url: 'language.html', name: l.title, note: `“${l.phrase}”`, more: `${c} ${l.words}` }))),
  ...DATA.groups.map(g => ({ type: 'Groups around Sacramento', url: g.site, out: true, name: g.name, note: g.about, more: [g.city, ...(g.languages || []), ...g.kinds.map(k => DATA.kinds[k])].join(' ') })),
  ...[...new Map([...DATA.help, ...Object.values(DATA.links)].map(l => [l.url, l])).values()].map(l => ({ type: 'Outside links', url: l.url, out: true, name: l.name, note: l.detail, more: l.kind })),
  ...PAGES.map(([url, name, note]) => ({ type: 'Pages', url, name, note, more: '' }))
];
const cut = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '').split(/[^a-z0-9]+/).filter(Boolean);
const SMALL = new Set(['a', 'an', 'the', 'to', 'of', 'in', 'for', 'and', 'or', 'i', 'my', 'me', 'is', 'do', 'how', 'can', 'need', 'help', 'find', 'near', 'with', 'where', 'what', 'get', 'want', 'who']);
items.forEach(x => { x.a = cut(x.name); x.b = cut(x.note + ' ' + x.more); });
const known = new Set(items.flatMap(x => [...x.a, ...x.b]).concat(SAME.flat()));
const edits = (a, b) => { let row = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const now = [i]; for (let j = 1; j <= b.length; j++) now[j] = Math.min(now[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] !== b[j - 1])); row = now; } return row[b.length]; };
/* A word nobody uses on this site is probably a typo: use the closest word we know. */
const fix = word => { if (word.length < 4 || known.has(word) || [...known].some(k => k.startsWith(word))) return word; const max = word.length > 6 ? 2 : 1; let best = word, d = max + 1; for (const k of known) if (Math.abs(k.length - word.length) <= max) { const n = edits(word, k); if (n < d) { d = n; best = k; } } return best; };
const hit = (list, w) => list.includes(w) ? 1 : w.length > 2 && list.some(x => x.startsWith(w) || (x.length > 3 && w.startsWith(x) && w.length - x.length < 3)) ? .7 : 0;
const search = q => {
  const typed = cut(q), use = (typed.filter(w => !SMALL.has(w)).length ? typed.filter(w => !SMALL.has(w)) : typed).map(fix);
  const found = items.map(x => { let score = 0, met = 0; for (const w of use) { const near = SAME.find(s => s.includes(w)) || []; const n = Math.max(hit(x.a, w) * 10, hit(x.b, w) * 4, ...near.map(s => s === w ? 0 : hit(x.a, s) * 6), ...near.map(s => s === w ? 0 : hit(x.b, s) * 2)); score += n; if (n) met++; } return { x, score: score * met / use.length }; }).filter(r => r.score >= 1.5).sort((a, b) => b.score - a.score);
  return { found, use, changed: use.some(w => !typed.includes(w)) };
};
let q = decodeURIComponent(location.hash.slice(1)).slice(0, 80);
U.start(() => {
  const { found, use, changed } = q ? search(q) : { found: [], use: [] }, types = [...new Set(items.map(x => x.type))].filter(t => found.some(r => r.x.type === t));
  return `<section class="plain"><div class="in"><h1>Search</h1><form class="find big-find" data-form="find" role="search"><label for="q">What do you need? Try “rent”, “lawyer” or “bus”.</label><div><input id="q" name="q" type="search" maxlength="80" autocomplete="off" value="${esc(q)}"><button type="submit" class="btn">Search</button></div></form></div></section>
<section class="in read last"><h2 id="found" tabindex="-1" ${q ? '' : 'hidden'}>${found.length ? `${found.length} ${found.length === 1 ? 'result' : 'results'} for “${esc(changed ? use.join(' ') : q)}”` : `Nothing found for “${esc(q)}”`}</h2>${q && !found.length ? `<p>Try one shorter word, or start here:</p><ul class="links"><li><a href="journey.html">My Journey</a><span>All 27 tasks</span></li><li><a href="communities.html">Communities</a><span>Groups around Sacramento</span></li><li>${U.out('https://211.org/', '211')}<span>Help anywhere in the country</span></li></ul>` : ''}
${types.map(type => { const l = found.filter(r => r.x.type === type), row = ({ x }) => `<li><div>${x.out ? U.out(x.url, x.name) : `<a href="${x.url}" ${x.lesson ? `data-lesson="${esc(x.lesson.join('|'))}"` : ''}>${esc(x.name)}</a>`}<p>${esc(x.note)}</p></div></li>`; return `<h3 class="type">${type}</h3><ul class="links one">${l.slice(0, 5).map(row).join('')}</ul>${l.length > 5 ? U.more('more-' + type.replace(/\W/g, ''), `${l.length - 5} more`, `<ul class="links one">${l.slice(5).map(row).join('')}</ul>`) : ''}`; }).join('')}</section>`;
});
const show = () => { q = decodeURIComponent(location.hash.slice(1)).slice(0, 80); document.getElementById('main').innerHTML = ''; U.draw(); if (q) document.getElementById('found').focus({ preventScroll: true }); };
addEventListener('hashchange', show);
U.forms.find = d => { const h = '#' + encodeURIComponent(d.q.trim()); document.getElementById('menu').close(); if (h === location.hash) show(); else location.hash = h; };
/* A lesson result opens that exact lesson. */
document.addEventListener('click', ev => { const a = ev.target.closest('[data-lesson]'); if (a) { [U.S.cx, U.S.lv] = a.dataset.lesson.split('|'); U.save(); } });
})();
