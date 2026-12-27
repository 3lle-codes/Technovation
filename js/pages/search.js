/* Search. It runs inside the browser: what people type is never sent anywhere. */
Imminent.run(() => {
'use strict';
const { esc, t } = U;
const SAME = [['lawyer', 'attorney', 'legal', 'abogado', 'abogada', '변호사', '律师'], ['rent', 'housing', 'apartment', 'landlord', 'lease', 'house', 'shelter', 'renta', 'alquiler', 'vivienda', 'casa', 'apartamento', '월세', '집', '房租', '租房'], ['bus', 'transportation', 'train', 'transit', 'ride', 'autobus', 'camion', 'transporte', 'tren', '버스', '교통', '公交', '交通'], ['job', 'work', 'employment', 'career', 'employer', 'trabajo', 'empleo'], ['doctor', 'healthcare', 'health', 'clinic', 'hospital', 'medicine', 'medico', 'salud', 'clinica', '의사', '병원', '医生', '医院'], ['school', 'education', 'class', 'classes', 'enroll', 'kids', 'children', 'child', 'escuela', 'ninos', 'hijos', 'clases', '학교', '学校', '上学'], ['bank', 'banking', 'money', 'account', 'banco', 'dinero', 'cuenta'], ['english', 'esl', 'language', 'ingles', 'idioma'], ['resume', 'cv'], ['scam', 'fraud', 'notario', 'estafa', 'fraude', '사기', '诈骗'], ['ice', 'raid', 'agents', 'detained', 'detention', 'redada', 'agentes', 'detenido'], ['food', 'groceries', 'hungry', 'comida', 'alimentos'], ['church', 'mosque', 'temple', 'worship', 'faith', 'islamic', 'buddhist', 'iglesia', 'templo', 'mezquita'], ['shop', 'shopping', 'store', 'tienda'], ['water', 'power', 'electricity', 'internet', 'utilities', 'agua', 'luz', 'electricidad'], ['spanish', 'latino', 'mexican', 'latin'], ['citizenship', 'naturalization', 'citizen', 'ciudadania'], ['group', 'community', 'friends', 'people', 'culture']];
const A = U.URLS;
/* The address, the name, one line about it, and English words that also find it. */
const PAGES = [
  [A.home, t('Home'), t('Your next step'), 'Home Your next step'],
  [A.plan, t('My Plan'), t('Today, this week, and all steps'), 'My Plan My Journey 26 tasks steps today this week this month'],
  [A.ask, t('Build your journey'), t('Questions that put the tasks in your order'), 'Build your journey questions Imi plan order'],
  [A.town, t('The Town'), t('Walk the town and visit its buildings'), 'The Town walk street buildings map'],
  [A.book, t('Journey Book'), t('You get a stamp for each task you finish.'), 'Journey Book stamp stamps finished tasks done'],
  [A.mission, t('Daily English mission'), t('3 short questions. No timer.'), 'Daily English mission questions quiz practice every day today'],
  [A.learn, t('Learn English'), t('Lessons with phrases for daily life'), 'Learn English Language Learning English lessons with phrases for daily life'],
  [A.pron, t('Pronunciation Studio'), t('Listen, speak and record yourself'), 'Pronunciation Studio Listen, speak and record yourself'],
  [A.find, t('Find help near me'), t('Real groups around Sacramento, event calendars and a map'), 'Find help near me Communities Community Circle Real groups around Sacramento, event calendars and a map Meet people, conversation groups'],
  [A.lines, t('Help lines by county'), t('Phone numbers for urgent and local help'), 'Help lines by county Phone numbers for urgent and local help emergency crisis 911 2-1-1 988 food shelter'],
  [A.rights, t('Know your rights'), t('Legal help and scam warnings'), 'Know your rights Legal help and scam warnings attorney lawyer immigration ICE agents at my door warrant letter notario school hospital landlord'],
  [A.settings, t('Settings'), t('Language, text size, your data, and Profile'), 'Settings language text size large letters delete data Spanish Korean Chinese'],
  [A.acc, t('Profile'), t('Your saved progress and how to delete it'), 'Profile Your saved progress and how to delete it'],
  [A.about, t('About and contact'), t('Who makes Imminent, how we check groups, report an error'), 'About and contact Who makes Imminent, how we check groups, report an error'],
  [A.privacy, t('Privacy'), t('What is saved on your device, data, microphone, tracking'), 'Privacy What is saved on your device, data, microphone, tracking'],
  [A.terms, t('Terms of use'), t('The rules for using Imminent'), 'Terms of use The rules for using Imminent'],
  [A.disclaimer, t('Disclaimer'), t('Not legal advice, not a government website'), 'Disclaimer Not legal advice, not a government website'],
  [A.accessibility, t('Accessibility'), t('Keyboard, screen reader, large text'), 'Accessibility Keyboard, screen reader, large text'],
  [A.credits, t('Credits'), t('Fonts, map and data'), 'Credits Fonts, map and data']
];
/* TYPES is also the order of the results. */
const TYPES = { task: t('Tasks'), lesson: t('English lessons'), group: t('Groups around Sacramento'), link: t('Outside links'), page: t('Pages') };
/* No page has more than 5 links to other websites. One of them is 2-1-1, next to the results. */
const MOST = 4;
const all = o => o ? Object.values(o).filter(v => typeof v === 'string').join(' ') : '';
/* The words of a text, without its web addresses. */
const plain = x => x.replace(/\]\([^)]*\)/g, ']');
/* A quest with its own page: its words are in data/quests.js. In English too, for people who type English. */
const quest = x => { const p = QUESTS.get(x.id).page, line = s => s.text || s, parts = [p, ...(p.company?.answers || []).map(y => y.instead).filter(Boolean)], words = [...new Set([...parts.flatMap(y => [...y.know, ...y.steps.map(line)]), ...p.bring.items, p.wrong.after])]; return { type: 'task', url: U.taskUrl(x), name: x.title, note: t(p.imi.plain), more: [x.stage.title, ...words, ...words.map(y => t(y))].map(plain).concat(all(x.en)).join(' ') }; };
const items = [
  ...U.TASKS.map(x => QUESTS.isOpen(x.id) ? quest(x) : ({ type: 'task', url: U.taskUrl(x), name: x.title, note: x.what, more: [x.stage.title, ...x.how.map(plain), ...(x.know || []).flat().map(plain), ...(x.hard?.words.flat() || []), all(x.en), x.en?.how.join(' ')].join(' ') })),
  ...U.TOPICS.flatMap(c => DATA.lessons[c].map((l, i) => ({ type: 'lesson', lesson: [c, U.LEVELS[DATA.lessons[c].length === 6 ? i : i * 2]], url: A.learn + '#lesson', name: l.title, note: `“${l.phrase}”`, more: [c, t(c), l.words, all(l.en)].join(' ') }))),
  ...DATA.groups.map(g => ({ type: 'group', url: `${A.find}#group-${g.id}`, name: g.name, note: g.about, more: [g.city, ...(g.languages || []).flatMap(x => [x, t(x)]), ...g.kinds.map(k => DATA.kinds[k]), g.en?.about].join(' ') })),
  ...[...new Map([...DATA.help, ...Object.values(DATA.links).filter(l => l.url && !l.where)].map(l => [l.url, l])).values()].map(l => ({ type: 'link', url: l.url, out: true, name: l.name, note: l.detail || l.kind, more: [l.kind, all(l.en)].join(' ') })),
  ...PAGES.map(([url, name, note, en]) => ({ type: 'page', url, name, note, more: en }))
];
/* 2-1-1, 2 1 1 and 211 are the same word. */
const cut = s => s.toLowerCase().replace(/\b2[- ]1[- ]1\b/g, '211').normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/[’']/g, '').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const SMALL = new Set(['a', 'an', 'the', 'to', 'of', 'in', 'for', 'and', 'or', 'i', 'my', 'me', 'is', 'do', 'how', 'can', 'need', 'help', 'find', 'near', 'with', 'where', 'what', 'get', 'want', 'who', 'de', 'la', 'el', 'los', 'las', 'un', 'una', 'para', 'con', 'en', 'mi', 'como', 'donde', 'necesito', 'ayuda', 'buscar', 'busco', 'quiero']);
items.forEach(x => { x.a = cut(x.name); x.b = cut(x.note + ' ' + x.more); });
const known = new Set(items.flatMap(x => [...x.a, ...x.b]).concat(SAME.flat()));
const edits = (a, b) => { let row = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const now = [i]; for (let j = 1; j <= b.length; j++) now[j] = Math.min(now[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] !== b[j - 1])); row = now; } return row[b.length]; };
/* A word nobody uses on this site is probably a typo: use the closest word we know. */
/* Korean and Chinese words are compared in pairs of letters, because endings change and Chinese has no spaces. */
const ASIAN = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/;
const pairs = w => w.length < 3 ? [w] : [...w].slice(1).map((c, i) => w[i] + c);
const part = (list, w) => { const text = list.join(' '), p = pairs(w), n = p.filter(x => text.includes(x)).length / p.length; return n >= .5 ? n : 0; };
const fix = word => { if (ASIAN.test(word) || word.length < 4 || known.has(word) || [...known].some(k => k.startsWith(word))) return word; const max = word.length > 6 ? 2 : 1; let best = word, d = max + 1; for (const k of known) if (Math.abs(k.length - word.length) <= max) { const n = edits(word, k); if (n < d) { d = n; best = k; } } return best; };
const hit = (list, w) => ASIAN.test(w) ? part(list, w) : list.includes(w) ? 1 : w.length > 2 && list.some(x => x.startsWith(w) || (x.length > 3 && w.startsWith(x) && w.length - x.length < 3)) ? .7 : 0;
const search = q => {
  const typed = cut(q), main = typed.filter(w => !SMALL.has(w) && (w.length > 1 || ASIAN.test(w))), use = (main.length ? main : typed).map(fix);
  let found = items.map(x => { let score = 0, met = 0; for (const w of use) { const near = SAME.find(s => s.includes(w)) || []; const n = Math.max(hit(x.a, w) * 10, hit(x.b, w) * 4, ...near.map(s => s === w ? 0 : hit(x.a, s) * 6), ...near.map(s => s === w ? 0 : hit(x.b, s) * 2)); score += n; if (n) met++; } return { x, score: score * met / use.length }; }).filter(r => r.score >= 1.5).sort((a, b) => b.score - a.score);
  let links = 0; found = found.filter(r => r.x.type !== 'link' || links++ < MOST);
  return { found, use, changed: use.some(w => !typed.includes(w)) };
};
let q = U.hash().slice(0, 80);
U.start(() => {
  const { found, use, changed } = q ? search(q) : { found: [], use: [] }, types = Object.keys(TYPES).filter(k => found.some(r => r.x.type === k));
  return U.header(t('Search'), t('Tasks, lessons, groups and links on this site')) + U.column(`<form class="find" data-form="find" role="search"><label for="q">${t('What do you need? Try “rent”, “lawyer” or “bus”.')}</label><div><input id="q" name="q" type="search" maxlength="80" autocomplete="off" value="${esc(q)}"><button type="submit" class="btn">${t('Search')}</button></div></form>
<section class="near-top"><h2 id="found" tabindex="-1" ${q ? '' : 'hidden'}>${found.length ? t('Results for “{word}”: {n}', { word: esc(changed ? use.join(' ') : q), n: found.length }) : t('Nothing found for “{word}”', { word: esc(q) })}</h2>${q && !found.length ? `<p>${t('Try one shorter word, or start from one of these pages.')}</p>` : ''}
${types.map(type => { const l = found.filter(r => r.x.type === type), row = ({ x }) => `<li><div>${x.out ? U.out(x.url, x.name) : `<a href="${x.url}" ${x.lesson ? `data-lesson="${esc(x.lesson.join('|'))}"` : ''}>${esc(x.name)}</a>`}<p>${esc(x.note)}</p></div></li>`; return `<h3 class="type">${TYPES[type]}</h3><ul class="links one">${l.slice(0, 5).map(row).join('')}</ul>${l.length > 5 ? U.more('more-' + type, t('{n} more', { n: l.length - 5 }), `<ul class="links one">${l.slice(5).map(row).join('')}</ul>`) : ''}`; }).join('')}</section>${q && found.length ? '' : U.starts()}`);
});
const show = () => { q = U.hash().slice(0, 80); document.getElementById('main').innerHTML = ''; U.draw(); if (q) document.getElementById('found').focus({ preventScroll: true }); };
addEventListener('hashchange', show);
U.forms.find = d => { const h = '#' + encodeURIComponent(d.q.trim()); document.getElementById('find-box').close(); if (h === location.hash) show(); else location.hash = h; };
/* A lesson result opens that exact lesson. */
document.addEventListener('click', ev => { const a = ev.target.closest('[data-lesson]'); if (a) { [U.S.cx, U.S.lv] = a.dataset.lesson.split('|'); U.save(); } });
});
