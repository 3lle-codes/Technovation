/* The planner: turns the answers to Imi's questions into a plan. See docs/CONTRACT.md, part 6.
   plan() is pure: no page and no storage. It needs only data/quests.js, so the tests run it in Node.
   reason() and rows() use the page: the chosen language and the saved progress. */
(root => {
/* The first quest of a priority is the first one in this list, and so on. The order is from the table of buildings. */
const ORDER = {
  home: ['find-housing-help', 'understand-renting', 'utilities-services'],
  rights: ['find-reliable-legal', 'avoid-scams', 'find-legal-help', 'understand-documents'],
  work: ['employment-resources', 'prepare-resume', 'job-applications', 'interview-preparation', 'workplace-expectations'],
  english: ['english-learning', 'community-education'],
  people: ['same-language-community', 'cultural-communities', 'community-organizations', 'local-events', 'participate']
};
const tagged = tag => { const list = root.QUESTS.list.filter(q => q.tags.includes(tag)).map(q => q.id), at = id => { const i = (ORDER[tag] || []).indexOf(id); return i < 0 ? 99 : i; }; return list.sort((a, b) => at(a) - at(b)); };
/* First of each, then the second of each, and so on. */
const inTurn = lists => lists.length ? [...Array(Math.max(...lists.map(l => l.length))).keys()].flatMap(i => lists.map(l => l[i]).filter(Boolean)) : [];
const JOBS = ['employment-resources', 'prepare-resume', 'job-applications', 'interview-preparation'];
const RECENT = ['week', 'month'];
/* Why a quest is in the plan. Only an answer gives a reason. The most exact answer wins. */
const why = (id, a) => {
  const has = who => (a.household || []).includes(who), is = (key, ...values) => values.includes(a[key]) && { key: `${key}-${a[key]}` };
  const exact = {
    'find-housing-help': () => is('sleeping', 'none', 'shelter', 'family'),
    'understand-documents': () => is('urgent', 'letter', 'deadline'),
    'school-enrollment': () => has('child') && { key: 'household-child' },
    'discover-support': () => is('doctor', 'no', 'unsure') || has('under5') && { key: 'household-under5' },
    banking: () => is('bank', 'no', 'unsure'),
    transportation: () => is('transport', 'transit', 'rides', 'walk'),
    'english-learning': () => is('english', 'none', 'few'),
    'workplace-expectations': () => is('work', 'job', 'looking'),
    'understand-area': () => is('arrived', ...RECENT),
    'find-services': () => is('arrived', ...RECENT)
  }[id];
  const chosen = (a.priorities || []).find(p => root.QUESTS.get(id).tags.includes(p));
  return exact?.() || JOBS.includes(id) && is('work', 'looking') || (chosen ? { key: 'priority', values: { priority: chosen } } : null);
};
const plan = (answers, finished = () => false) => {
  /* An empty list is a skipped answer. */
  const a = { ...answers, household: answers?.household?.length ? answers.household : null }, list = root.QUESTS.list, noBed = ['shelter', 'none'].includes(a.sleeping), homeFirst = noBed || !a.sleeping && a.homeFirst;
  const urgent = [homeFirst && 'find-housing-help', ['letter', 'deadline'].includes(a.urgent) && 'understand-documents'].filter(Boolean);
  const fits = id => urgent.includes(id) || root.QUESTS.get(id).needs(a);
  const first = inTurn((a.priorities || []).map(p => tagged(p).filter(fits)));
  const rest = list.map(q => q.id).filter(fits);
  /* After the priorities: first what an answer asked for, then the others. Both in stage order. */
  const all = [...new Set([...urgent, ...first, ...rest.filter(id => why(id, a)), ...rest])], open = all.filter(id => !finished(id));
  const reasons = {}; all.forEach(id => { const r = why(id, a); if (r) reasons[id] = { key: r.key, values: r.values || {} }; });
  return { today: open[0] || null, week: open.slice(1, 4), month: open.slice(4, 8), later: open.slice(8), all, done: all.filter(id => finished(id)), reasons, helpToday: noBed || a.urgent === 'today' };
};
/* The sentence for a reason, in the chosen language. */
const reason = r => {
  if (!r) return '';
  const t = root.U.t, NEED = { home: t('A safe place to live'), work: t('Work and income'), english: t('Learning English'), school: t('My child’s school'), health: t('Health care'), people: t('People who speak my language'), rights: t('Knowing my rights'), money: t('Banking and money') };
  return {
    'sleeping-none': t('Because you don’t have a safe place tonight.'), 'sleeping-shelter': t('Because you’re in a shelter or hotel.'), 'sleeping-family': t('Because you’re staying with family or friends.'),
    'urgent-letter': t('Because you got a letter you don’t understand.'), 'urgent-deadline': t('Because a deadline is coming up.'),
    'household-child': t('Because you have a child age 5 to 17.'), 'household-under5': t('Because you have a child under 5.'),
    'doctor-no': t('Because you don’t have a way to see a doctor.'), 'doctor-unsure': t('Because you’re not sure you have a way to see a doctor.'),
    'bank-no': t('Because you don’t have a bank account in the U.S.'), 'bank-unsure': t('Because you’re not sure if you have a bank account.'),
    'transport-transit': t('Because you take the bus or train.'), 'transport-rides': t('Because you get rides from others.'), 'transport-walk': t('Because you mostly walk.'),
    'english-none': t('Because you speak almost no English.'), 'english-few': t('Because you know a few words of English.'),
    'work-job': t('Because you have a job.'), 'work-looking': t('Because you’re looking for work.'),
    'arrived-week': t('Because you arrived this week.'), 'arrived-month': t('Because you arrived this month.'),
    priority: t('Because you chose “{need}”.', { need: NEED[r.values?.priority] })
  }[r.key] || '';
};
/* All 27 tasks for the rest of the site: the plan first, then the tasks outside it. */
const rows = () => {
  const p = plan(root.ANSWERS.get()), row = (id, tier, score) => ({ task: root.U.taskById(id), tier, score, reason: reason(p.reasons[id]), group: '' });
  return [...p.all.map((id, i) => row(id, 1, i)), ...root.QUESTS.list.filter(q => !p.all.includes(q.id)).map((q, i) => row(q.id, 30, i))];
};
root.PLANNER = { plan, reason, rows };
})(typeof window === 'undefined' ? globalThis : window);
