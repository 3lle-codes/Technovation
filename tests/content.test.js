/* The words of the new quest pages must follow the template. No browser needed. The shape of page is described at the top of data/quests.js. */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const { all, questText } = require('../translations/check.js');
/* Quests whose words Alessandra has delivered. Add an id here only when her words are in. */
const DELIVERED = ['school-enrollment'];
/* Her own sentences that are 20 words or longer. We report them and don't change them. */
const LONG_ON_PURPOSE = [];
const plain = s => s.replace(/\*\*/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
const sentences = s => plain(s).split(/(?<=[.?!]”?)\s+/).filter(Boolean), length = s => s.split(/\s+/).filter(w => /[\p{L}\p{N}_]/u.test(w)).length;
const pages = QUESTS.list.filter(q => q.page), said = q => [...q.page.say, ...(q.page.wrong?.say || [])], words = q => [...questText(q), ...said(q)];
const isText = s => typeof s === 'string' && s.trim() === s && s.length > 0, each = run => pages.forEach(q => run(q.page, q.id, q));

test('only quests with delivered words have a page', () => assert.deepEqual(pages.map(q => q.id), DELIVERED));
test('every part of the template is there, with the right shape', () => each((p, id) => {
  assert.deepEqual(Object.keys(p).sort(), ['bring', 'imi', 'know', 'say', 'source', 'steps', 'time', 'wrong'], id);
  assert.ok([p.time, p.imi.named, p.imi.plain, p.bring.note, p.source.name, ...p.know, ...p.bring.items, ...p.steps, ...p.say].every(isText), id); assert.ok(p.bring.items.length, id);
  assert.ok(p.imi.named.includes('{name}') && !p.imi.plain.includes('{'), id);
  if (p.wrong) assert.ok(isText(p.wrong.title) && isText(p.wrong.after) && p.wrong.say.every(isText), id);
}));
test('3 to 6 steps, each starts with its bold action verb and has no other bold words', () => each((p, id) => { assert.ok(p.steps.length >= 3 && p.steps.length <= 6, id); p.steps.forEach(s => assert.match(s, /^\*\*[A-Z][^*]*\*\* [^*]+$/)); }));
test('3 to 6 lines to say', () => each((p, id) => assert.ok(p.say.length >= 3 && p.say.length <= 6, id)));
test('every sentence has fewer than 20 words', () => pages.forEach(q => assert.deepEqual(words(q).flatMap(sentences).filter(s => length(s) >= 20 && !LONG_ON_PURPOSE.includes(s)), [], q.id)));
test('one official source, over https, with a date that is not in the future', () => each((p, id, q) => {
  assert.deepEqual(Object.keys(p.source).sort(), ['name', 'url']); assert.equal(new URL(p.source.url).protocol, 'https:', id);
  assert.match(q.checked || '', /^\d{4}-\d{2}-\d{2}$/, id); assert.ok(new Date(q.checked) <= new Date(), id);
  words(q).forEach(s => assert.ok(!/\]\(https?:/.test(s), `${id}: no second outside link`));
}));
test('no "you should consider", and no note to ourselves in the live words', () => pages.forEach(q => words(q).forEach(s => { assert.doesNotMatch(s, /you should consider/i); assert.doesNotMatch(s, /\[check\]|\(check\)|\bcheck:|\bCHECK\b|unconfirmed|\bTODO\b|\bTBC\b/i); })));
test('where 2-1-1 works only during disasters, there is a sentence without it', () => each((p, id) => { if (/2-?1-?1/.test(plain(p.wrong?.after || ''))) { assert.ok(isText(p.wrong.after211), id); assert.doesNotMatch(p.wrong.after211, /2-?1-?1/); } }));
test('translations/check.js finds every word to translate, and keeps what is said aloud in English', () => pages.forEach(q => { questText(q).forEach(s => assert.ok(all.has(s), s)); said(q).forEach(s => assert.ok(!all.has(s), s)); }));
/* Catches a new part of page that nobody added to questText. */
test('no text in page is forgotten', () => each((p, id, q) => {
  const known = new Set([...words(q), p.source.url]), look = x => typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(look) : [];
  assert.deepEqual(look(p).filter(s => !known.has(s)), [], id);
}));
test('all three language files have the same sentences', () => {
  const keys = ['es', 'ko', 'zh'].map(l => { let list; new Function('Imminent', fs.readFileSync(path.join(__dirname, `../js/lang/${l}.js`), 'utf8'))({ add: x => { list = x; } }); return Object.keys(list).sort(); });
  assert.deepEqual(keys[1], keys[0]); assert.deepEqual(keys[2], keys[0]);
});
