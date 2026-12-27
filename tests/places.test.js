/* The place box and the ZIP codes: every ZIP code has a city and a county, and the list follows its rules. No browser needed. */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const run = f => vm.runInThisContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), { filename: f });
global.window = global; global.DATA = {}; global.document = { addEventListener() {}, getElementById: () => null };
const fill = (text, values = {}) => text.replace(/\{(\w+)\}/g, (all, k) => values[k] ?? all);
global.Imminent = { run: f => f() };
global.U = { esc: String, t: fill, rich: fill, PRIVATE: /passport/i };
run('js/areas.js'); run('js/placebox.js'); const noFile = window.PLACE;
const alone = { label: noFile.label(noFile.find('95746')), county: noFile.county(noFile.find('95746')), rows: noFile.search('957').length };
run('data/zip-places.js'); run('js/placebox.js');
const names = text => PLACE.search(text).map(p => PLACE.label(p)), kinds = text => PLACE.search(text).map(p => p.kind);

test('every ZIP code has a city and a county from our lists, and they fit together', () => {
  assert.deepEqual(Object.keys(DATA.zipPlaces).sort(), Object.keys(DATA.zips).sort());
  for (const [zip, [city, county]] of Object.entries(DATA.zipPlaces)) { assert.ok(DATA.cities[city], zip); if (!county) continue; assert.ok(DATA.counties[county], zip); assert.ok(DATA.cityCounty[county].includes(city), `${zip}: ${city} is in ${county}`); }
});
test('sample ZIP codes', () => {
  const want = { 95746: 'Granite Bay, Placer', 95616: 'Davis, Yolo', 95762: 'El Dorado Hills, El Dorado', 95814: 'Sacramento, Sacramento', 95691: 'West Sacramento, Yolo', 95678: 'Roseville, Placer', 95630: 'Folsom, Sacramento', 95901: 'Marysville, Yuba', 95993: 'Yuba City, Sutter', 96150: 'South Lake Tahoe, El Dorado', 95648: 'Lincoln, Placer', 95991: 'Yuba City, Sutter', 95624: 'Elk Grove, Sacramento', 95670: 'Rancho Cordova, Sacramento', 95695: 'Woodland, Yolo' };
  for (const zip in want) assert.ok(DATA.zipPlaces[zip].join(', ').endsWith(want[zip]), `${zip}: ${DATA.zipPlaces[zip]}`);
});
test('a ZIP code that is mostly outside our counties gives no county', () => { assert.equal(PLACE.county({ kind: 'zip', name: '95620' }), ''); assert.match(PLACE.label({ kind: 'zip', name: '95620' }), /^95620 · Near /); });
test('a ZIP code as a place', () => {
  const p = PLACE.find('95746'); assert.deepEqual(p, { kind: 'zip', name: '95746', label: '95746 · Granite Bay, Placer County', county: 'Placer', zip: '95746', lat: p.lat, lon: p.lon });
  assert.equal(PLACE.county({ kind: 'zip', name: '95746' }), 'Placer', 'also a place that an older version saved'); assert.equal(PLACE.find(PLACE.label(p)).name, '95746', 'its label finds it again');
});
test('the list: from 1 character, at most 6 rows, cities, then ZIP codes, then counties', () => {
  assert.deepEqual(PLACE.search(''), []); for (const q of 'abcdefghijklmnopqrstuvwxyz9') assert.ok(PLACE.search(q).length <= 6, q);
  assert.equal(PLACE.search('9').length, 6); assert.deepEqual(names('sac'), ['Sacramento, CA', 'West Sacramento, CA', 'Sacramento County, CA']);
  for (const q of ['p', 'y', 's', 'el']) { const k = kinds(q), at = { city: 0, zip: 1, county: 2 }; assert.deepEqual(k, [...k].sort((a, b) => at[a] - at[b]), q); }
});
test('every row for 957 names a city and a county', () => { assert.equal(names('957').length, 6); names('957').forEach(x => assert.match(x, /^957\d\d · .+, .+ County$/)); });
test('capitals, accents and the state do not matter', () => { assert.deepEqual(names('ÉLK-gr'), ['Elk Grove, CA']); assert.equal(PLACE.find('yolo county, ca').name, 'Yolo County'); assert.equal(PLACE.find('Davis, California').name, 'Davis'); assert.equal(PLACE.find('Chicago'), null); });
test('without data/zip-places.js a ZIP code still works', () => assert.deepEqual(alone, { label: '95746', county: '', rows: 6 }));
test('an outside place', () => { const p = { kind: 'outside', name: 'Chicago' }; assert.equal(PLACE.label(p), 'Chicago'); assert.equal(PLACE.county(p), ''); assert.match(PLACE.outsideNote('Chicago'), /We don’t have local listings for Chicago yet\. Call 2-1-1 for local help\./); assert.match(PLACE.outsideNote('x'), /href="tel:211"/); });
