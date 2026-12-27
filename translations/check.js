/* Finds every English sentence on the site, checks that each language has it, and writes one spreadsheet (CSV) for each language.
   Run it after you change text:  node translations/check.js
   To put new sentences in the language files and take out old ones:  node translations/check.js --add
     A new sentence gets '' (needs translation). Existing translations, comments and groups stay. Running it twice changes nothing.
   New files in js/ and js/pages/ are found by themselves. The site does not need this file. */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), LANGS = ['es', 'ko', 'zh'];
const exists = f => fs.existsSync(path.join(root, f)), read = f => fs.readFileSync(path.join(root, f), 'utf8'), files = dir => exists(dir) ? fs.readdirSync(path.join(root, dir)).filter(f => f.endsWith('.js')).sort().map(f => `${dir}/${f}`) : [];
global.window = global;
['js/tasks.js', 'js/lessons.js', 'js/places.js', 'data/quests.js', 'data/town.js'].filter(exists).forEach(f => new Function(read(f))());
const all = new Map(), notLiteral = [], add = (where, text) => { if (text && !all.has(text)) all.set(text, where); };
DATA.stages.forEach(s => { add('My Journey', s.title); add('My Journey: words under the street', s.short); s.tasks.forEach(t => { const w = `Task: ${t.title}`; [t.title, t.time, t.what, t.why, ...(t.how || []), t.needs, ...(t.know || []).flat()].forEach(x => add(w, x)); if (t.hard) [t.hard.title, t.hard.text, ...t.hard.words.map(x => x[1])].forEach(x => add(w, x)); }); });
[...Object.values(DATA.links), ...DATA.help].forEach(l => [l.name, l.kind, l.detail, l.text].forEach(x => add('Links', x)));

/* Sentences written in page code: t('...'), tr('...') and rich('...'). \' inside a sentence is an apostrophe. */
const page = (f, where) => {
  const code = read(f);
  for (const m of code.matchAll(/\b(?:t|tr|rich)\(\s*'((?:[^'\\]|\\.)*)'/g)) if (/[A-Za-z]/.test(m[1])) add(where, m[1].replace(/\\(['\\])/g, '$1'));
  for (const m of code.matchAll(/\b(?:t|tr|rich)\(\s*(["`].{0,50})/g)) notLiteral.push(`${f}: ${m[1]}`);
};
/* The screen a file belongs to. A file that is not here gets the title of the page that loads it. */
const WHERE = { 'js/core.js': 'Every page', 'js/placebox.js': 'Place box', 'js/pages/journey.js': 'All steps', 'js/pages/home.js': 'Home', 'js/pages/info.js': 'Privacy, terms and similar', 'js/pages/profile.js': 'Profile', 'js/pages/search.js': 'Search', 'js/pages/language.js': 'Learn English', 'js/pages/missing.js': 'Page not found',
  'data/help-lines.js': 'Help lines', 'js/planner.js': 'My Plan: reasons', 'js/answers.js': 'Imi’s questions', 'js/pages/ask.js': 'Imi’s questions', 'js/pages/plan.js': 'My Plan', 'js/pages/find-help.js': 'Find help near me', 'js/pages/settings.js': 'Settings', 'js/town.js': 'The town', 'js/rooms.js': 'The town: rooms', 'js/pages/quest.js': 'Quest page', 'js/pages/rights.js': 'Know your rights', 'js/stamps.js': 'Journey Book', 'js/mission.js': 'Daily mission', 'js/reminders.js': 'Reminders' };
const html = fs.readdirSync(root).filter(f => f.endsWith('.html')).sort(), titleOf = f => (read(f).match(/<title>(.*?)<\/title>/s)?.[1] || '').replace(' | Imminent', '');
const whereOf = f => { if (WHERE[f]) return WHERE[f]; const users = html.filter(h => read(h).includes(`"${f}"`)); return users.length === 1 && titleOf(users[0]) || path.basename(f, '.js').replace(/-/g, ' ').replace(/^./, c => c.toUpperCase()); };
/* Not page text: task, lesson and group data are read above and below. languages.js only has examples and words that core.js has too. Place names are never translated. */
const DATA_FILES = ['js/tasks.js', 'js/lessons.js', 'js/places.js', 'js/areas.js', 'js/languages.js', 'data/quests.js', 'data/town.js', 'data/zip-places.js', 'data/region-outline.js'];
const found = [...files('js'), ...files('js/pages'), ...files('data')].filter(f => !DATA_FILES.includes(f)), first = Object.keys(WHERE).filter(f => found.includes(f));
[...first, ...found.filter(f => !first.includes(f))].forEach(f => {
  if (f === 'js/pages/info.js') { const info = read(f), a = info.indexOf('const PAGES'), b = info.indexOf('const [title'); if (a >= 0 && b > a) for (const m of info.slice(a, b).matchAll(/'((?:[^'\\]|\\.)*)'/g)) add(WHERE[f], m[1]); }
  page(f, whereOf(f));
});

/* The new quest pages. What is said aloud in English (say) stays in English, so it is not in the list. */
const both = x => x?.text ? [x.text, x.no211] : [x];
const insteadText = x => x ? [...both(x.today), ...x.know, ...x.steps.flatMap(both), ...x.sources.map(s => s.name)] : [];
const questText = q => { const p = q.page; return [q.cost, ...(p ? [p.time, p.imi.named, p.imi.plain, ...p.know, ...p.bring.items, p.bring.note, ...both(p.today), ...p.steps.flatMap(both), ...both(p.stuck), p.wrong?.title, p.wrong?.before, p.wrong?.after, p.wrong?.after211, ...p.sources.map(s => s.name), ...(p.company ? [p.company.question, ...p.company.answers.flatMap(a => [a.name, a.note, ...insteadText(a.instead)])] : [])] : [])].filter(Boolean); };
const quests = global.QUESTS?.list || [], titles = Object.fromEntries(DATA.stages.flatMap(s => s.tasks).map(t => [t.id, t.title]));
quests.forEach(q => questText(q).forEach(x => add(`Quest: ${titles[q.id]}`, x)));
(global.TOWN?.buildings || []).forEach(b => [b.name, b.about, ...Object.values(b.talk).flat().filter(Boolean)].forEach(x => add('The town', x)));

Object.values(DATA.kinds || {}).forEach(x => add('Communities', x)); Object.values(DATA.meet || {}).forEach(x => add('Communities', x.name)); (DATA.groups || []).forEach(g => { add('Communities', g.about); (g.languages || []).forEach(x => add('Communities', x)); });
for (const [topic, list] of Object.entries(DATA.lessons)) { add('Lessons', topic); list.forEach(l => { [l.title, l.question, l.because, l.tip, ...l.words.split(' · ').map(x => x.split(': ')[1])].forEach(x => add(`Lesson: ${l.phrase}`, x)); }); }
html.forEach(f => add('Page title', titleOf(f)));
module.exports = { all, questText };

if (require.main === module) {
  const cell = x => `"${String(x).replace(/"/g, '""')}"`; let problems = 0;
  const marks = s => (s.match(/\{[\w ]+\}|\]\([^)]+\)|\*\*/g) || []).sort().join();
  const parse = code => { let list = {}; new Function('Imminent', code)({ add: x => { list = x; } }); return list; };
  const HEAD = '/* Needs translation: a person has not translated these yet, so people see the English. Write the translation between the empty quotes. */';
  const LINE = /^'((?:[^'\\]|\\.)*)': '(?:[^'\\]|\\.)*',?\s*$/, plain = s => s.replace(/\\(['\\])/g, '$1'), quote = s => `'${s.replace(/[\\']/g, '\\$&')}'`;
  if (process.argv.includes('--add')) {
    const gone = new Map(), ready = [];
    for (const lang of LANGS) {
      const file = `js/lang/${lang}.js`, code = read(file), before = parse(code), end = code.lastIndexOf('\n});'), fresh = [...all.keys()].filter(x => !(x in before));
      if (end < 0) throw new Error(`${file} does not end with "});". Nothing was changed.`);
      let lines = code.slice(0, end).split('\n').filter(l => { const m = l.match(LINE), key = m && plain(m[1]); if (!m || all.has(key)) return true; gone.set(key, [...(gone.get(key) || []), lang]); return false; });
      if (fresh.length) {
        const last = lines.findLastIndex(l => LINE.test(l)); if (last >= 0) lines[last] = lines[last].replace(/,?\s*$/, ',');
        if (lines.findLast(l => l.startsWith('/*')) !== HEAD) lines.push('', HEAD);
        lines.push(...fresh.map(x => `${quote(x)}: '',`));
      }
      const next = lines.join('\n') + code.slice(end), after = parse(next);
      /* Look again before writing: every sentence is there, nothing old is left, and no translation changed. */
      if (Object.keys(after).length !== all.size || [...all.keys()].some(x => after[x] !== (before[x] ?? ''))) throw new Error(`${file}: the new list would be wrong. Nothing was changed.`);
      ready.push([file, code, next]); console.log(`${lang}: ${fresh.length} added, ${Object.keys(before).filter(x => !all.has(x)).length} removed`);
    }
    ready.forEach(([file, code, next]) => { if (code !== next) fs.writeFileSync(path.join(root, file), next); });
    if (gone.size) { console.log(`Removed, because the site does not use them any more (${gone.size}):`); gone.forEach((langs, x) => console.log(`  ${x}${langs.length < LANGS.length ? ` (${langs.join(', ')})` : ''}`)); }
  }
  for (const lang of LANGS) {
    const list = parse(read(`js/lang/${lang}.js`)); let waiting = 0;
    for (const text of all.keys()) { if (list[text] === '') waiting++; else if (!list[text]) { problems++; console.log(`${lang}: not in the list "${text}"`); } else if (marks(text) !== marks(list[text])) { problems++; console.log(`${lang}: a link or {word} is different in "${text}"`); } }
    for (const text of Object.keys(list)) if (!all.has(text)) { problems++; console.log(`${lang}: not used any more "${text}"`); }
    /* The first character lets Excel read Korean and Chinese letters. */
    fs.writeFileSync(path.join(__dirname, `${lang}.csv`), '\ufeff' + [['Where', 'English', 'Translation', 'Better translation (reviewer)', 'Checked by'], ...[...all].map(([text, where]) => [where, text, list[text] || 'NEEDS TRANSLATION', '', ''])].map(r => r.map(cell).join(',')).join('\r\n') + '\r\n');
    if (waiting) console.log(`${lang}: ${waiting} of ${all.size} sentences need translation`);
  }
  notLiteral.forEach(x => { problems++; console.log(`Write this sentence in 'single quotes', or it can't be translated: ${x}`); });
  console.log(problems ? `${problems} problems. For new or old sentences run: node translations/check.js --add` : `All ${all.size} sentences are in the 3 language files.`); process.exit(problems ? 1 : 0);
}
