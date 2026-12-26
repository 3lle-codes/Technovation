/* The town: nine buildings and the roads between them. See docs/CONTRACT.md, part 5.
   The world is 1600 by 1000 px. A tile is 48 px. A building is 7 by 5 tiles; its door is in the middle of its bottom edge.
   about: what happens inside, in the words of the brief. links: other pages that belong to this building, as names in U.URLS.
   Names, roles and about are English here. A page shows them with U.t(). */
(root => {
const TILE = 48, WIDE = 7, HIGH = 5, PIXEL = 3;
/* The door in each picture, in pixels at 1x: [width, height, top]. Every door is in the middle. */
const DOORS = { welcome: [18, 20, 47], home: [12, 19, 55], rights: [16, 21, 49], school: [18, 20, 55], clinic: [20, 20, 55], workshop: [14, 20, 55], market: [14, 19, 56], cafe: [14, 19, 56], center: [36, 21, 54] };
const B = (id, name, x, y, helper, role, about, links = []) => ({ id, name, about, links, tile: { x, y }, door: { x: (x + WIDE / 2) * TILE, y: (y + HIGH) * TILE }, opening: { w: DOORS[id][0] * PIXEL, h: DOORS[id][1] * PIXEL, top: DOORS[id][2] * PIXEL }, helper: { name: helper, role, portrait: `assets/town/portrait-${id}.png` }, get quests() { return root.QUESTS.list.filter(q => q.building === id).map(q => q.id); } });
const buildings = [
  B('welcome', 'Welcome Hall', 13, 14, 'Imi', '', '', ['ask', 'plan', 'book']),
  B('home', 'Home', .5, 0, '', 'A neighbor who has rented before', 'Finding a place, renting rights, utilities', []),
  B('rights', 'Rights Hall', 8.5, 0, '', 'A volunteer helper', 'Reliable legal help, scams, documents, what to do if ICE comes', ['rights', 'ice']),
  B('school', 'School', 17.5, 0, '', 'A school office clerk', 'Enrolling a child, adult education', []),
  B('clinic', 'Clinic', 25.5, 0, '', 'A clinic receptionist', 'Finding care and coverage', []),
  B('workshop', 'Workshop', .5, 7, '', 'A shop owner', 'CV, applying, interview, workplace rules', []),
  B('market', 'Market Square', 25.5, 7, '', 'A bank teller and a bus driver', 'Bank account, buses', []),
  B('cafe', 'Language Café', .5, 14, '', 'A barista', 'The 33 English lessons', ['learn', 'mission']),
  B('center', 'Community Center', 25.5, 14, '', 'A greeter', 'People who speak your language', ['find'])
];
/* Everything is the same left and right of the middle line, x = 16.5 tiles (792 px), where the door of the Welcome Hall is.
   Roads are 2 tiles wide: [x, y, width, height] in tiles. The three long roads go to the edge of the world. The square is in the middle. */
const roads = [[0, 5, 100 / 3, 2], [0, 12, 100 / 3, 2], [0, 19, 100 / 3, 2], [9.25, 14, 2, 5], [21.75, 14, 2, 5]], square = [8.5, 7, 16, 5];
/* What stands in the square: [x, y, width, height] in pixels at 1x, from the corner of the square. Nobody can walk through these. The picture of the ground shows them. */
const inSquare = { gardens: [[8, 14, 60, 52], [188, 14, 60, 52]], fountain: [98, 16, 60, 48] };
const solid = [...inSquare.gardens, inSquare.fountain].map(([x, y, w, h]) => [square[0] * TILE + x * PIXEL, square[1] * TILE + y * PIXEL, w * PIXEL, h * PIXEL]);
/* The picture of the ground is larger than the world, so that a wide screen has no empty border. In px. */
const ground = { x: -960, y: -480, width: 3519, height: 1980 };
root.TOWN = { TILE, WIDE, HIGH, width: 1600, height: 1000, PIXEL, buildings, roads, square, inSquare, solid, ground, get: id => buildings.find(b => b.id === id),
  /* The name in the chosen language. “Home” is also the name of our first page, and in other languages that is a different word, so the building uses the word for housing there. */
  label: b => b.id === 'home' && root.Imminent.lang !== 'en' ? root.Imminent.t('Housing') : root.Imminent.t(b.name), of: quest => buildings.find(b => b.id === root.QUESTS.get(quest)?.building) };
})(typeof window === 'undefined' ? globalThis : window);
