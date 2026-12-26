/* Prints the plan of realistic people, to read by hand. node qa/people.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
['data/quests.js', 'js/planner.js'].forEach(f => vm.runInThisContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8')));
const P = {
  '1 single man, job, drives, own place': { arrived: 'half', household: ['me'], sleeping: 'own', work: 'job', english: 'daily', bank: 'yes', transport: 'drive', doctor: 'yes', priorities: ['work', 'money'], urgent: 'nothing' },
  '2 mother with a baby in a shelter': { arrived: 'month', household: ['under5'], sleeping: 'shelter', work: 'no', english: 'few', bank: 'no', transport: 'walk', doctor: 'no', priorities: ['home', 'health'], urgent: 'today' },
  '3 retired parent with family': { arrived: 'month', household: ['older'], sleeping: 'family', work: 'no', english: 'none', bank: 'no', transport: 'rides', doctor: 'no', priorities: ['health', 'people'], urgent: 'nothing' },
  '4 everything skipped': {},
  '5 couple, two school children, both look for work': { arrived: 'week', household: ['partner', 'child'], sleeping: 'family', work: 'looking', english: 'few', bank: 'no', transport: 'transit', doctor: 'no', priorities: ['school', 'work', 'home'], urgent: 'nothing' },
  '6 got a letter, rents, works': { arrived: 'more', household: ['me'], sleeping: 'own', work: 'job', english: 'daily', bank: 'yes', transport: 'transit', doctor: 'unsure', priorities: ['rights'], urgent: 'letter' },
  '7 student-age, strong English, wants friends': { arrived: 'half', household: ['me'], sleeping: 'own', work: 'no', english: 'strong', bank: 'yes', transport: 'transit', doctor: 'yes', priorities: ['people'], urgent: 'nothing' },
  '8 no safe place, no one else, looks for work': { arrived: 'week', household: ['me'], sleeping: 'none', work: 'looking', english: 'none', bank: 'no', transport: 'walk', doctor: 'no', priorities: ['home', 'work', 'health'], urgent: 'today' },
  '9 no children, but picks "my child’s school"': { arrived: 'half', household: ['me'], sleeping: 'own', work: 'looking', english: 'daily', bank: 'yes', transport: 'drive', doctor: 'yes', priorities: ['school', 'english'], urgent: 'nothing' },
  '10 drives, only learns English and rights': { arrived: 'more', household: ['partner'], sleeping: 'own', work: 'no', english: 'none', bank: 'yes', transport: 'drive', doctor: 'yes', priorities: ['english', 'rights'], urgent: 'deadline' },
  '8b the same person the next day (tonight answers gone)': { arrived: 'week', household: ['me'], work: 'looking', english: 'none', bank: 'no', transport: 'walk', doctor: 'no', priorities: ['work', 'health'], homeFirst: true },
  '1b person 1 the next day': { arrived: 'half', household: ['me'], work: 'job', english: 'daily', bank: 'yes', transport: 'drive', doctor: 'yes', priorities: ['work', 'money'] }
};
for (const [n, a] of Object.entries(P)) { const p = PLANNER.plan(a), f = id => id && `${id} [${p.reasons[id]?.key || '-'}]`; console.log(`\n${n}${p.helpToday ? '  HELP TODAY' : ''}\n  today: ${f(p.today)}\n  week:  ${p.week.map(f).join(', ')}\n  month: ${p.month.map(f).join(', ')}\n  later: ${p.later.join(', ')}`); }
