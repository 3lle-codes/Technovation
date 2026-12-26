/* The 27 quests: where each one lives in the town, how long it takes, and when a plan needs it. See docs/CONTRACT.md, part 4.
   Titles are in js/tasks.js. Do not change an id: saved progress uses it.
   needs: false only when an answer makes the quest useless for this person. A skipped answer never hides a quest.
   page: the words of the new quest page. null = not written yet: the page must then show the old task, never made-up words.
   checked: the day someone last read the official page in page.source.

   The shape of page. Words marked T are translated: show them with U.rich(). A new English sentence needs a new line in js/lang/.
   Words marked EN are said aloud in English: show them as they are, with lang="en" and a Listen button. Never translate them.
     time     T   the line under the title. The cost comes from cost.
     imi      T   what Imi says: { named, plain }. named has {name} in it. Use plain when we don't know the name.
     know     T   "Know this": a list of paragraphs. [] when no right or warning applies.
     bring    T   { items: [...], note }. Each item gets a checkbox. note is the line under the list, or ''.
     steps    T   3 to 6 sentences, one action each. **Two stars** mark the action verb, the only bold words. A step is never a heading.
                  The verb stays inside its sentence, because in other languages it stands in another place.
     say      EN  "What you can say": 3 to 6 lines. ___ is a gap the person fills in. Listen must pause there, not read it.
     wrong        "If something goes wrong": { title, before, say, after, after211 }, or null. title, before and after are T (after can have a link), say is EN.
                  after211 is used in place of after in counties where 2-1-1 works only during disasters: HELPLINES.has211(county) is false.
     source       one official page: { name T, url }.
   The reason line ("Because: ...") comes from PLANNER.reason, never from here. */
(root => {
const has = (a, k) => (a.household || []).includes(k);
const Q = (id, building, minutes, tags = [], more = {}) => ({ id, building, minutes, cost: null, tags, needs: () => true, page: null, checked: null, ...more });
const SCHOOL = {
  time: 'About 20 minutes to prepare.',
  imi: {
    named: '{name}, every child in California can go to public school. You don’t have to explain your family’s story to enroll. Let’s get ready.',
    plain: 'Every child in California can go to public school. You don’t have to explain your family’s story to enroll. Let’s get ready.'
  },
  know: ['A school cannot require you to share your child’s immigration or citizenship status to enroll them. You also do not need a Social Security number.'],
  bring: {
    items: ['Something that shows your address: a lease, an energy bill, or a pay stub', 'Something that shows your child’s age: a birth certificate', 'Vaccination records, if you have them'],
    note: 'Don’t have one of these? Don’t wait. Ask the school office what else they accept.'
  },
  steps: [
    '**Find** your school district. Search your city name and “school district enrollment”. The district site lists the office phone and address.',
    '**Call or visit** the enrollment office. Use the words below.',
    '**Fill in** the forms. Ask for the form in your language, or an interpreter.',
    '**Ask** what comes next: first day, school address, bus, meals.',
    '**Come back** here and tap Done. You get a stamp.'
  ],
  say: [
    'Hello. I want to enroll my child in school. How do I start?',
    'My child is ___ years old.',
    'Which papers do I need? I don’t have a birth certificate with me. What else can I show?',
    'Can I get the form in my language, or an interpreter?',
    'What day can my child start?'
  ],
  wrong: {
    title: 'If someone asks about immigration status',
    before: 'You can say:',
    say: ['I understand this isn’t required to enroll my child. Can you show me where it says it is?'],
    after: 'If you’re stuck, call [211](tel:211) or ask for the district office.',
    after211: 'If you’re stuck, ask for the district office.'
  },
  source: { name: 'California Department of Education, enrollment toolkit', url: 'https://www.cde.ca.gov/ls/pf/if/documents/immtoolkitsafelyenroll.pdf' }
};
const list = [
  Q('understand-area', 'welcome', [20, 45], [], { needs: a => a.arrived !== 'more' }),
  Q('find-services', 'welcome', [20, 60], []),
  Q('discover-support', 'clinic', [30, 60], ['health'], { needs: a => a.doctor !== 'yes' || (a.priorities || []).includes('health') }),
  Q('first-steps', 'welcome', [10, 15], [], { needs: () => false }),
  Q('understand-documents', 'rights', [20, 45], ['rights']),
  Q('find-reliable-legal', 'rights', [20, 60], ['rights']),
  Q('find-legal-help', 'rights', [30, 90], ['rights']),
  Q('avoid-scams', 'rights', [15, 30], ['rights']),
  Q('understand-renting', 'home', [30, 60], ['home']),
  Q('find-housing-help', 'home', [20, 60], ['home'], { needs: a => a.sleeping !== 'own' || (a.priorities || []).includes('home') }),
  /* Not before there is a home to connect. */
  Q('utilities-services', 'home', [15, 45], ['home'], { needs: a => !['shelter', 'none'].includes(a.sleeping) && !(a.homeFirst && !a.sleeping) }),
  Q('transportation', 'market', [15, 30], []),
  Q('banking', 'market', [30, 60], ['money'], { needs: a => a.bank !== 'yes' || (a.priorities || []).includes('money') }),
  Q('school-enrollment', 'school', [20, 20], ['school'], { cost: 'Free.', page: SCHOOL, checked: '2026-12-25', needs: a => !a.household || has(a, 'child') || (a.priorities || []).includes('school') }),
  Q('education-options', 'school', [30, 60], []),
  Q('english-learning', 'cafe', [10, 30], ['english'], { needs: a => a.english !== 'strong' || (a.priorities || []).includes('english') }),
  Q('community-education', 'cafe', [20, 45], ['english']),
  Q('prepare-resume', 'workshop', [60, 120], ['work'], { needs: a => !a.work || a.work === 'looking' }),
  Q('job-applications', 'workshop', [30, 60], ['work'], { needs: a => !a.work || a.work === 'looking' }),
  Q('interview-preparation', 'workshop', [30, 60], ['work'], { needs: a => !a.work || a.work === 'looking' }),
  Q('workplace-expectations', 'workshop', [20, 45], ['work'], { needs: a => a.work !== 'no' }),
  Q('employment-resources', 'workshop', [20, 45], ['work'], { needs: a => !a.work || a.work === 'looking' }),
  Q('cultural-communities', 'center', [15, 45], ['people']),
  Q('local-events', 'center', [15, 30], ['people']),
  Q('community-organizations', 'center', [20, 40], ['people']),
  Q('same-language-community', 'center', [15, 45], ['people']),
  Q('participate', 'center', [15, 30], ['people'])
];
const get = id => list.find(q => q.id === id);
root.QUESTS = {
  list, get,
  title: id => root.U.taskById(id).title,
  /* Where a quest opens. When quest.html is ready, change it here only. */
  url: id => `journey.html#task-${id}`
};
})(typeof window === 'undefined' ? globalThis : window);
