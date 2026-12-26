/* The town: nine buildings and the roads between them. See docs/CONTRACT.md, part 5.
   The world is 1600 by 1000 px. A tile is 48 px. A building is 7 by 5 tiles; its door is in the middle of its bottom edge.
   Names and roles are English here. A page shows them with U.t(). */
(root => {
const TILE = 48, WIDE = 7, HIGH = 5;
const B = (id, name, x, y, helper, role) => ({ id, name, tile: { x, y }, door: { x: (x + WIDE / 2) * TILE, y: (y + HIGH) * TILE }, helper: { name: helper, role, portrait: `assets/town/portrait-${id}.png` }, get quests() { return root.QUESTS.list.filter(q => q.building === id).map(q => q.id); } });
const buildings = [
  B('welcome', 'Welcome Hall', 13, 14, 'Imi', ''),
  B('home', 'Home', 1, 0, '', 'A neighbor who has rented before'),
  B('rights', 'Rights Hall', 9, 0, '', 'A volunteer helper'),
  B('school', 'School', 18, 0, '', 'A school office clerk'),
  B('clinic', 'Clinic', 26, 0, '', 'A clinic receptionist'),
  B('workshop', 'Workshop', 1, 7, '', 'A shop owner'),
  B('market', 'Market Square', 26, 7, '', 'A bank teller and a bus driver'),
  B('cafe', 'Language Café', 1, 14, '', 'A barista'),
  B('center', 'Community Center', 26, 14, '', 'A greeter')
];
/* Roads are 2 tiles wide: [x, y, width, height] in tiles. The square is in the middle. */
const roads = [[0, 5, 33, 2], [0, 12, 33, 2], [0, 19, 33, 2], [16, 0, 2, 5], [9, 14, 2, 5], [22, 14, 2, 5]], square = [9, 7, 16, 5];
root.TOWN = { TILE, WIDE, HIGH, width: 1600, height: 1000, buildings, roads, square, get: id => buildings.find(b => b.id === id),
  /* The name in the chosen language. “Home” is also the name of our first page, and in other languages that is a different word, so the building uses the word for housing there. */
  label: b => b.id === 'home' && root.Imminent.lang !== 'en' ? root.Imminent.t('Housing') : root.Imminent.t(b.name), of: quest => buildings.find(b => b.id === root.QUESTS.get(quest)?.building) };
})(typeof window === 'undefined' ? globalThis : window);
