/* The 27 quests: where each one lives in the town, how long it takes, and when a plan needs it. See docs/CONTRACT.md, part 4.
   Titles are in js/tasks.js. Do not change an id: saved progress uses it.
   needs: false only when an answer makes the quest useless for this person. A skipped answer never hides a quest.
   page: the words of the new quest page. null = not written yet. */
(root => {
const has = (a, k) => (a.household || []).includes(k);
const Q = (id, building, minutes, tags = [], more = {}) => ({ id, building, minutes, cost: null, tags, needs: () => true, page: null, checked: null, ...more });
const list = [
  Q('understand-area', 'welcome', [20, 45], [], { needs: a => a.arrived !== 'more' }),
  Q('find-services', 'welcome', [20, 60], []),
  Q('discover-support', 'clinic', [30, 60], ['health'], { needs: a => a.doctor !== 'yes' }),
  Q('first-steps', 'welcome', [10, 15], [], { needs: () => false }),
  Q('understand-documents', 'rights', [20, 45], ['rights']),
  Q('find-reliable-legal', 'rights', [20, 60], ['rights']),
  Q('find-legal-help', 'rights', [30, 90], ['rights']),
  Q('avoid-scams', 'rights', [15, 30], ['rights']),
  Q('understand-renting', 'home', [30, 60], ['home']),
  Q('find-housing-help', 'home', [20, 60], ['home'], { needs: a => a.sleeping !== 'own' || (a.priorities || []).includes('home') }),
  Q('utilities-services', 'home', [15, 45], ['home']),
  Q('transportation', 'market', [15, 30], []),
  Q('banking', 'market', [30, 60], ['money'], { needs: a => a.bank !== 'yes' }),
  Q('school-enrollment', 'school', [20, 20], ['school'], { cost: 'Free.', needs: a => !a.household || has(a, 'child') || (a.priorities || []).includes('school') }),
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
