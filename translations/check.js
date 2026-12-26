/* Finds every English sentence on the site, checks that each language has it, and writes one spreadsheet (CSV) for each language.
   Run it after you change text:  node translations/check.js
   The site does not need this file. */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
global.window = global;
['tasks', 'lessons', 'places'].forEach(f => new Function(read(`js/${f}.js`))());
const all = new Map(), add = (where, text) => { if (text && !all.has(text)) all.set(text, where); };
DATA.stages.forEach(s => { add('My Journey', s.title); add('My Journey: words under the street', s.short); s.tasks.forEach(t => { const w = `Task: ${t.title}`; [t.title, t.time, t.what, t.why, ...t.how, t.needs, ...(t.know || []).flat()].forEach(x => add(w, x)); if (t.hard) [t.hard.title, t.hard.text, ...t.hard.words.map(x => x[1])].forEach(x => add(w, x)); }); });
Object.values(DATA.links).forEach(l => [l.name, l.kind, l.detail, l.text].forEach(x => add('Links', x)));
const page = (f, where) => { for (const m of read(f).matchAll(/\b(?:t|tr|rich)\('((?:[^'\\]|\\.)*)'/g)) if (/[A-Za-z]/.test(m[1])) add(where, m[1]); };
[['core', 'Every page'], ['walk', 'The street'], ['placebox', 'Place box'], ['pages/journey', 'My Journey'], ['pages/home', 'Home'], ['pages/help', 'Immigration Support and ICE']].forEach(([f, w]) => page(`js/${f}.js`, w));
DATA.help.forEach(l => [l.name, l.kind, l.detail].forEach(x => add('Immigration Support and ICE', x)));
const info = read('js/pages/info.js'), block = info.slice(info.indexOf('const PAGES'), info.indexOf('const [title'));
for (const m of block.matchAll(/'((?:[^'\\]|\\.)*)'/g)) add('Privacy, terms and similar', m[1]);
page('js/pages/info.js', 'Privacy, terms and similar');
[['timeline', 'Build your journey'], ['communities', 'Communities'], ['profile', 'Profile'], ['search', 'Search'], ['language', 'Lessons'], ['missing', 'Page not found']].forEach(([f, w]) => page(`js/pages/${f}.js`, w));
Object.values(DATA.kinds).forEach(x => add('Communities', x)); Object.values(DATA.meet).forEach(x => add('Communities', x.name)); DATA.groups.forEach(g => { add('Communities', g.about); (g.languages || []).forEach(x => add('Communities', x)); });
for (const [topic, list] of Object.entries(DATA.lessons)) { add('Lessons', topic); list.forEach(l => { [l.title, l.question, l.because, l.tip, ...l.words.split(' · ').map(x => x.split(': ')[1])].forEach(x => add(`Lesson: ${l.phrase}`, x)); }); }
fs.readdirSync(root).filter(f => f.endsWith('.html')).forEach(f => { const title = read(f).match(/<title>(.*?)<\/title>/)[1]; add('Page title', title.replace(' | Imminent', '')); });
module.exports = { all };

if (require.main === module) {
  const cell = x => `"${String(x).replace(/"/g, '""')}"`; let problems = 0;
  const marks = s => (s.match(/\{[\w ]+\}|\]\([^)]+\)|\*\*/g) || []).sort().join();
  for (const lang of ['es', 'ko', 'zh']) {
    let list = {}, waiting = 0; new Function('Imminent', read(`js/lang/${lang}.js`))({ add: x => { list = x; } });
    for (const text of all.keys()) { if (list[text] === '') waiting++; else if (!list[text]) { problems++; console.log(`${lang}: not in the list "${text}"`); } else if (marks(text) !== marks(list[text])) { problems++; console.log(`${lang}: a link or {word} is different in "${text}"`); } }
    for (const text of Object.keys(list)) if (!all.has(text)) { problems++; console.log(`${lang}: not used any more "${text}"`); }
    /* The first character lets Excel read Korean and Chinese letters. */
    fs.writeFileSync(path.join(__dirname, `${lang}.csv`), '\ufeff' + [['Where', 'English', 'Translation', 'Better translation (reviewer)', 'Checked by'], ...[...all].map(([text, where]) => [where, text, list[text] || 'NEEDS TRANSLATION', '', ''])].map(r => r.map(cell).join(',')).join('\r\n') + '\r\n');
    if (waiting) console.log(`${lang}: ${waiting} of ${all.size} sentences need translation`);
  }
  console.log(problems ? `${problems} problems` : `All ${all.size} sentences are in the 3 language files.`); process.exit(problems ? 1 : 0);
}
