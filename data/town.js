/* The town: nine buildings and the roads between them. See docs/CONTRACT.md, part 5.
   The world is 1600 by 1000 px. A tile is 48 px. A building is 7 by 5 tiles; its door is in the middle of its bottom edge.
   about: what happens inside, in the words of the brief. links: other pages that belong to this building, as names in U.URLS.
   talk: what Imi says there, the exact text of the brief. plan, other, after, urgent: one bubble for each sentence group. js/rooms.js picks one.
   {name} is the visitor, {place} the city, {n} the number of stamps. Imi is the only character. Never a law, a deadline or a fact.
   Names, about and talk are English here. A page shows them with U.t(). */
(root => {
const TILE = 48, WIDE = 7, HIGH = 5, PIXEL = 3;
/* The door in each picture, in pixels at 1x: [width, height, top]. Every door is in the middle. */
const DOORS = { welcome: [18, 20, 47], home: [12, 19, 55], rights: [16, 21, 49], school: [18, 20, 55], clinic: [20, 20, 55], workshop: [14, 20, 55], market: [14, 19, 56], cafe: [14, 19, 56], center: [36, 21, 54] };
const TALK = {
  welcome: { plan: ['Welcome back, {name}. Your plan is ready.', 'Want to see it, or change your answers?'], other: ['Hi {name}. Anything I can change in your plan?'], after: ['That’s {n} stamps in your Journey Book. Nice work.'], afterOne: ['That’s 1 stamp in your Journey Book. Nice work.'],
    all: ['{name}, you finished every step in your plan. That took real work.', 'Want to see what comes next, or change your answers?'] },
  home: { plan: ['Hi {name}. Finding a place to live is a big step.', 'I’ll go through it with you, one piece at a time.'], other: ['Nothing here is urgent for you right now.', 'Look around if you like.'], after: ['Stamp earned. One less thing to carry.'], urgent: ['If you need a place to sleep tonight, call 2-1-1 now.', 'I’ll be here when you’re ready.'] },
  rights: { plan: ['Hi {name}. I’m not a lawyer, and I can’t give legal advice.', 'I can show you how to find free, trusted help.'], other: ['This is the room to come to if something feels wrong.', 'You don’t need it today.'], after: ['Well done. Knowing this is a kind of protection.'], urgent: ['If you got a letter you don’t understand, start here.', 'We’ll find out who can read it with you for free.'] },
  workshop: { plan: ['Hi {name}. Let’s get you ready for work.', 'Your CV, how to apply, and what to expect.'], other: ['Work comes later for you. Take a look anyway.'], after: ['Stamp earned. One step closer to a paycheck.'] },
  school: { plan: ['Hi {name}. Every child can go to school here.', 'Let’s see what you need to get started.'], other: ['Nothing here for you right now.', 'Adults can find classes here too.'], after: ['Stamp earned. That was a big one.'] },
  clinic: { plan: ['Hi {name}. Let’s find you a way to see a doctor.', 'It’s easier to do before you feel sick.'], other: ['No visit is needed today.', 'It helps to know where this room is.'], after: ['Stamp earned. You’ve got care covered.'] },
  market: { plan: ['Hi {name}. Money and getting around.', 'Two things that make everything else easier.'], other: ['Nothing here is urgent for you.', 'Come back when you need a bus or a bank.'], after: ['Stamp earned. You’re moving.'] },
  cafe: { plan: ['Hi {name}. Ready for some English?', 'Three short questions. No timer.'], other: ['Want to practise anyway?', 'Three questions, any time you like.'], after: ['Nice. See you tomorrow for the next three.'] },
  /* noPlace: without “near {place}”, when we don't know the city or have no groups there. */
  center: { plan: ['Hi {name}. Meeting people who speak your language helps.', 'Here are groups near {place}.'], planNoPlace: ['Hi {name}. Meeting people who speak your language helps.', 'Here are groups.'], other: ['This is where to find people near {place}.', 'Come back any time.'], otherNoPlace: ['This is where to find people.', 'Come back any time.'], after: ['Stamp earned. You’re not doing this alone.'] }
};
const B = (id, name, x, y, about, links = []) => ({ id, name, about, links, talk: TALK[id], tile: { x, y }, door: { x: (x + WIDE / 2) * TILE, y: (y + HIGH) * TILE }, opening: { w: DOORS[id][0] * PIXEL, h: DOORS[id][1] * PIXEL, top: DOORS[id][2] * PIXEL }, get quests() { return root.QUESTS.list.filter(q => q.building === id).map(q => q.id); } });
const buildings = [
  B('welcome', 'Welcome Hall', 13, 14, '', ['ask', 'plan', 'book']),
  B('home', 'Home', .5, 0, 'Finding a place, renting rights, utilities', []),
  B('rights', 'Rights Hall', 8.5, 0, 'Reliable legal help, scams, documents', ['rights']),
  B('school', 'School', 17.5, 0, 'Enrolling a child, adult education', []),
  B('clinic', 'Clinic', 25.5, 0, 'Finding care and coverage', []),
  B('workshop', 'Workshop', .5, 7, 'CV, applying, interview, workplace rules', []),
  B('market', 'Market Square', 25.5, 7, 'Bank account, buses', []),
  B('cafe', 'Language Café', .5, 14, 'The 33 English lessons', ['learn', 'mission']),
  B('center', 'Community Center', 25.5, 14, 'People who speak your language', ['find'])
];
/* Everything is the same left and right of the middle line, x = 16.5 tiles (792 px), where the door of the Welcome Hall is.
   Roads are 2 tiles wide: [x, y, width, height] in tiles. The three long roads go to the edge of the world. The square is in the middle. */
const roads = [[0, 5, 100 / 3, 2], [0, 12, 100 / 3, 2], [0, 19, 100 / 3, 2], [9.25, 14, 2, 5], [21.75, 14, 2, 5]], square = [8.5, 7, 16, 5];
/* What stands in the square: [x, y, width, height] in pixels at 1x, from the corner of the square. Nobody can walk through these. The picture of the ground shows them. */
const inSquare = { gardens: [[8, 14, 60, 52], [188, 14, 60, 52]], fountain: [98, 16, 60, 48] };
const solid = [...inSquare.gardens, inSquare.fountain].map(([x, y, w, h]) => [square[0] * TILE + x * PIXEL, square[1] * TILE + y * PIXEL, w * PIXEL, h * PIXEL]);
/* The picture of the ground is larger than the world, so that a wide screen has no empty border. In px. */
const ground = { x: -1440, y: -480, width: 4479, height: 1980 };
root.TOWN = { TILE, WIDE, HIGH, width: 1600, height: 1000, PIXEL, buildings, roads, square, inSquare, solid, ground, get: id => buildings.find(b => b.id === id),
  /* The name in the chosen language. “Home” is also the name of our first page, and in other languages that is a different word, so the building uses the word for housing there. */
  label: b => b.id === 'home' && root.Imminent.lang !== 'en' ? root.Imminent.t('Housing') : root.Imminent.t(b.name), of: quest => buildings.find(b => b.id === root.QUESTS.get(quest)?.building) };
})(typeof window === 'undefined' ? globalThis : window);
