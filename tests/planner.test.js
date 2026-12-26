/* The planner without a page: six people, and the rules of docs/CONTRACT.md, part 6. */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
['data/quests.js', 'js/planner.js'].forEach(f => vm.runInThisContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8')));
const { plan } = PLANNER, IDS = QUESTS.list.map(q => q.id), order = (a, done) => { const p = plan(a, done); return [p.today, ...p.week, ...p.month, ...p.later].filter(Boolean); };
const NONE = { name: null, lang: null, arrived: null, place: null, household: null, sleeping: null, work: null, english: null, bank: null, transport: null, doctor: null, priorities: null, urgent: null };
const PEOPLE = {
  'a family that just arrived': [{ arrived: 'week', household: ['partner', 'under5', 'child'], sleeping: 'family', work: 'looking', english: 'few', bank: 'no', transport: 'transit', doctor: 'no', priorities: ['school', 'home', 'health'], urgent: 'nothing' },
    ['school-enrollment', 'find-housing-help', 'discover-support', 'understand-renting', 'utilities-services', 'understand-area', 'find-services', 'transportation'], false],
  'no safe place tonight': [{ arrived: 'month', household: ['me'], sleeping: 'none', work: 'looking', bank: 'no', priorities: ['work', 'money'], urgent: 'today' },
    ['find-housing-help', 'employment-resources', 'banking', 'prepare-resume', 'job-applications', 'interview-preparation', 'workplace-expectations', 'understand-area'], true],
  'a letter and a job': [{ arrived: 'half', household: ['me'], sleeping: 'own', work: 'job', english: 'daily', bank: 'yes', transport: 'drive', doctor: 'yes', priorities: ['rights', 'english'], urgent: 'letter' },
    ['understand-documents', 'find-reliable-legal', 'english-learning', 'avoid-scams', 'community-education', 'find-legal-help', 'workplace-expectations', 'understand-area'], false],
  'in a shelter, with a deadline': [{ sleeping: 'shelter', priorities: ['health'], urgent: 'deadline' },
    ['find-housing-help', 'understand-documents', 'discover-support', 'understand-area', 'find-services', 'find-reliable-legal', 'find-legal-help', 'avoid-scams'], true],
  'here for a while, wants friends': [{ arrived: 'more', household: ['older'], sleeping: 'own', work: 'no', english: 'strong', bank: 'yes', transport: 'walk', doctor: 'yes', priorities: ['people'], urgent: 'nothing' },
    ['same-language-community', 'cultural-communities', 'community-organizations', 'local-events', 'participate', 'transportation', 'find-services', 'understand-documents'], false],
  'skipped every question': [NONE, ['understand-area', 'find-services', 'discover-support', 'understand-documents', 'find-reliable-legal', 'find-legal-help', 'avoid-scams', 'understand-renting'], false]
};
for (const [name, [answers, first, help]] of Object.entries(PEOPLE)) test(name, () => {
  const p = plan({ ...NONE, ...answers }), got = [p.today, ...p.week, ...p.month];
  assert.deepEqual(got, first); assert.equal(p.week.length, 3); assert.equal(p.month.length, 4); assert.equal(p.helpToday, help);
  const all = order(answers); assert.equal(new Set(all).size, all.length); assert.ok(all.every(id => IDS.includes(id)) && !all.includes('first-steps'));
});
test('the next day, housing stays first without a reason', () => { const p = plan({ ...NONE, homeFirst: true, work: 'looking' }); assert.equal(p.today, 'find-housing-help'); assert.equal(p.reasons['find-housing-help'], undefined); assert.equal(p.helpToday, false); assert.ok(!p.all.includes('utilities-services')); });
test('steps with a reason come before steps with none', () => { const p = plan({ ...NONE, english: 'none', bank: 'no' }); assert.deepEqual([p.today, ...p.week].map(id => !!p.reasons[id]), [true, true, false, false]); });
test('a priority the person already has still counts', () => assert.equal(plan({ ...NONE, bank: 'yes', priorities: ['money'] }).today, 'banking'));
test('skipping everything gives no reason, and nothing breaks', () => [NONE, {}, null, undefined, { household: [], priorities: [] }].forEach(a => { assert.deepEqual(plan(a).reasons, {}); assert.equal(order(a).length, 26); assert.equal(plan(a).helpToday, false); }));
test('other answers change the order, and so does the order of the priorities', () => {
  assert.equal(plan({ priorities: ['work', 'english'] }).today, 'employment-resources'); assert.equal(plan({ priorities: ['english', 'work'] }).today, 'english-learning');
  assert.notDeepEqual(order({ priorities: ['people'] }), order({ priorities: ['rights'] }));
});
test('an answer can take a quest out of the plan', () => {
  const out = (a, id) => assert.ok(!order(a).includes(id) && order({}).includes(id), id);
  out({ bank: 'yes' }, 'banking'); out({ doctor: 'yes' }, 'discover-support'); out({ household: ['me'] }, 'school-enrollment'); out({ work: 'no' }, 'workplace-expectations'); out({ work: 'job' }, 'prepare-resume'); out({ english: 'strong' }, 'english-learning'); out({ sleeping: 'own' }, 'find-housing-help'); out({ arrived: 'more' }, 'understand-area');
});
test('each reason comes from an answer', () => {
  const r = plan({ household: ['child', 'under5'], bank: 'no', work: 'looking', priorities: ['rights'] }).reasons;
  assert.equal(r['school-enrollment'].key, 'household-child'); assert.equal(r['discover-support'].key, 'household-under5'); assert.equal(r.banking.key, 'bank-no'); assert.equal(r['prepare-resume'].key, 'work-looking');
  assert.deepEqual(r['avoid-scams'], { key: 'priority', values: { priority: 'rights' } }); assert.equal(r['local-events'], undefined); assert.equal(r.transportation, undefined);
});
test('help comes first when tonight is hard', () => {
  for (const sleeping of ['none', 'shelter']) for (const urgent of [null, 'nothing', 'letter', 'today']) { const p = plan({ sleeping, urgent, priorities: ['work'] }); assert.equal(p.today, 'find-housing-help'); assert.ok(p.helpToday); }
  assert.ok(plan({ urgent: 'today' }).helpToday); assert.ok(!plan({ urgent: 'letter' }).helpToday); assert.equal(plan({ urgent: 'deadline', priorities: ['home'] }).today, 'understand-documents');
});
test('today is always a quest that is not finished', () => {
  const a = { priorities: ['work'] }, all = order(a), done = new Set([all[0], all[2]]), p = plan(a, id => done.has(id));
  assert.equal(p.today, all[1]); assert.deepEqual(p.week, all.slice(3, 6)); assert.deepEqual(p.done, [all[0], all[2]]);
  const end = plan(a, () => true); assert.equal(end.today, null); assert.deepEqual([end.week, end.month, end.later], [[], [], []]);
});
test('every quest can be reached: rows() has all 27, the plan first', () => {
  for (const [a] of Object.values(PEOPLE)) {
    global.ANSWERS = { get: () => a }; global.U = { t: (s, v) => v ? s.replace(/\{(\w+)\}/g, (_, k) => v[k]) : s, taskById: id => ({ id }) };
    const rows = PLANNER.rows(), ids = rows.map(r => r.task.id);
    assert.deepEqual([...ids].sort(), [...IDS].sort()); assert.deepEqual(ids.slice(0, order(a).length), order(a)); assert.ok(rows.every(r => typeof r.reason === 'string' && !/undefined|null|\{/.test(r.reason)));
    Object.values(plan(a).reasons).forEach(r => assert.match(PLANNER.reason(r), /^Because you|^Because a deadline/));
  }
});
