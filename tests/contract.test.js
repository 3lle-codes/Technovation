/* The shared data must fit together: every task has a quest, every quest has a building. */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
global.window = global; ['js/tasks.js', 'data/quests.js', 'data/town.js'].forEach(f => vm.runInThisContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8')));
const tasks = DATA.stages.flatMap(s => s.tasks);
test('all 27 tasks are quests with the same ids', () => assert.deepEqual(QUESTS.list.map(q => q.id).sort(), tasks.map(t => t.id).sort()));
test('nine buildings hold every quest once', () => { assert.equal(TOWN.buildings.length, 9); assert.deepEqual(TOWN.buildings.flatMap(b => b.quests).sort(), tasks.map(t => t.id).sort()); });
test('buildings are inside the world and never on a road or on each other', () => {
  const boxes = TOWN.buildings.map(b => [b.tile.x, b.tile.y, TOWN.WIDE, TOWN.HIGH]), meet = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
  boxes.forEach((a, i) => { assert.ok((a[0] + a[2]) * TOWN.TILE <= TOWN.width && (a[1] + a[3]) * TOWN.TILE <= TOWN.height); [...boxes.slice(i + 1), ...TOWN.roads, TOWN.square].forEach(b => assert.ok(!meet(a, b), a + ' meets ' + b)); });
});
test('a skipped answer hides nothing except the task that the questions replace', () => assert.deepEqual(QUESTS.list.filter(q => !q.needs({})).map(q => q.id), ['first-steps']));
