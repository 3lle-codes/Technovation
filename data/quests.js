/* The 26 quests: where each one lives in the town, how long it takes, and when a plan needs it. See docs/CONTRACT.md, part 4.
   Titles are in js/tasks.js. Do not change an id: saved progress uses it.
   needs: false only when an answer makes the quest useless for this person. A skipped answer never hides a quest.
   page: the words of the new quest page. null = not written yet: the page must then show the old task, never made-up words.
   checked: the day someone last read the official pages in page.sources.

   The shape of page. Words marked T are translated: show them with U.rich(). A new English sentence needs a new line in js/lang/.
   Words marked EN are said aloud in English: show them as they are, with lang="en" and a Listen button. Never translate them.
     today    T   optional. "If today is hard": what to do at once.
     time     T   the line under the title. The cost comes from cost.
     imi      T   what Imi says: { named, plain }. named has {name} in it. Use plain when we don't know the name.
     know     T   "Know this": a list of paragraphs. [] when no right or warning applies.
     bring    T   { items: [...], note }. Each item gets a checkbox. note is the line under the list, or ''. ask: true when the list is questions: its title is then "Ask before you pay".
     steps    T   3 to 6 steps (up to 9 in company), one action each. **Two stars** mark the action verb, the only bold words. A step is never a heading.
                  The verb stays inside its sentence, because in other languages it stands in another place.
     say      EN  "What you can say": 3 to 6 lines. ___ is a gap the person fills in. Listen must pause there, not read it.
     wrong        "If something goes wrong": { title, before, say, after, after211 }, or null. title, before and after are T (after can have a link), say is EN.
                  after211 is used in place of after in counties where 2-1-1 works only during disasters: HELPLINES.has211(county) is false.
     stuck    T   optional. One line under the steps.
     company      T   optional. One question before the steps: { question, answers: [{ id, name, note, instead }] }. note is shown under the buttons.
                  instead has parts of page (today, know, steps, say, sources) that replace the usual ones after this answer.
     today, stuck and each step can also be { text, no211 }: no211 is used where 2-1-1 works only during disasters. '' leaves the line out.
     sources      1 or 2 official pages, one for each group of claims: [{ name T, url }]. School has 4, as Alessandra asked.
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
  know: [
    'A school cannot require you to share your child’s immigration or citizenship status to enroll them. You also do not need a Social Security number.',
    'Children from 6 to 18 years old must go to school, unless the law exempts them.'
  ],
  bring: {
    items: ['Something that shows your address: a lease, an energy bill, or a pay stub', 'Something that shows your child’s age: a birth certificate', 'Vaccination records, if you have them'],
    note: 'Don’t have one of these? Don’t wait. Ask the school office what else they accept.'
  },
  steps: [
    '**Find** your school and your school district in the California School Directory: [sd.cde.ca.gov/schooldirectory](https://sd.cde.ca.gov/schooldirectory). Type your city or ZIP code.',
    '**Open** your district’s website. Look for “enrollment”. Write down the office phone number and address.',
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
    after: 'If you’re stuck, call [2-1-1](tel:211) or ask for the district office.',
    after211: 'If you’re stuck, ask for the district office.'
  },
  /* The toolkit: immigration status and papers for the address. The guide: no Social Security number, and school is free. Code 48200: ages 6 to 18. The last one: the School Directory. */
  sources: [
    { name: 'California Department of Education, enrollment toolkit', url: 'https://www.cde.ca.gov/ls/pf/if/documents/immtoolkitsafelyenroll.pdf' },
    { name: 'California Attorney General, “Know Your Educational Rights”', url: 'https://oag.ca.gov/system/files/media/appendix-g-know-your-educational-rights-english.pdf' },
    { name: 'California Department of Education, Education Code 48200', url: 'https://www.cde.ca.gov/sp/eo/ce/cetransfers.asp' },
    { name: 'California Department of Education, “Find your local school”', url: 'https://ca.gov/departments/172/services/17/' }
  ]
};
const HOUSING = {
  time: 'About 20 minutes.',
  imi: { named: '{name}, a safe place to live comes first. I’ll show you where to look and what to ask.', plain: 'A safe place to live comes first. I’ll show you where to look and what to ask.' },
  today: {
    text: 'No safe place tonight? Dial [2-1-1](tel:211) and press 6 for homeless services. In an emergency, call [911](tel:911).',
    no211: '2-1-1 works in your county only during disasters. Search [Findhelp](https://www.findhelp.org) for food and shelter near you. In an emergency, call [911](tel:911).'
  },
  know: ['You can apply for a home without sharing your immigration status. A landlord may ask only if you apply for federally funded affordable housing. A landlord may not threaten to tell immigration agencies about you.'],
  bring: { items: ['Your city or ZIP code', 'A pen and paper, to write down names and phone numbers'], note: 'You don’t need papers to start asking for help.' },
  steps: [
    '**Decide** what you need first: a bed tonight, help with rent, a place to rent, or advice.',
    { text: 'A bed tonight: **dial** [2-1-1](tel:211) and press 6. If nobody answers, enter your ZIP code at [211.org](https://211.org/) to find your local number.', no211: 'A bed tonight: **search** [Findhelp](https://www.findhelp.org) for food and shelter near you.' },
    'Affordable homes: **search** the HUD Resource Locator, [resources.hud.gov](https://resources.hud.gov/). It does not show empty homes or waiting lists, so call the building’s management office.',
    'Public housing or a Housing Choice Voucher (also called Section 8): you **apply** through your local Public Housing Authority. Call [(800) 955-2232](tel:+18009552232) to find yours.',
    'Advice about your housing: **call** a HUD-approved housing counselor at [(800) 569-4287](tel:+18005694287).',
    '**Call** before you go. Ask if the office is open and if it serves your area. Write down the name of everyone you talk to.'
  ],
  say: ['Hello. I need help with housing. Who can I talk to?', 'Do you have a waiting list? How do I join it?', 'What papers do I need to bring?', 'Can I have the form in my language, or an interpreter?', 'Can you tell me why you need that information?'],
  wrong: { title: 'If something goes wrong', before: '', say: [], after: 'Treated unfairly when you look for a home? You can report housing discrimination to HUD at [1-800-669-9777](tel:+18006699777). If someone threatens to tell immigration agents about you, see [Know your rights](rights.html).', after211: '' },
  sources: [
    { name: 'HUD, “California” page', url: 'https://www.hud.gov/states/california' },
    { name: 'California Attorney General, “Know Your Immigration Rights”', url: 'https://oag.ca.gov/system/files/attachments/press-docs/Know%20Your%20Immigration%20Rights%5B88%5D.pdf' }
  ]
};
const RENTING = {
  time: 'About 15 minutes.',
  imi: { named: '{name}, before you pay for a home, know the rules about the deposit. It’s the money people most often lose.', plain: 'Before you pay for a home, know the rules about the deposit. It’s the money people most often lose.' },
  know: [
    'A landlord can ask for a deposit of no more than one month’s rent. A small landlord can ask for up to two months’ rent. A small landlord is a person (or a company owned only by people) with no more than two rental properties and no more than four rental units in total.',
    'The landlord may use the deposit for rent you did not pay, for damage that you or your guests caused, and for cleaning the home back to how it was when you moved in. The landlord may not use it for ordinary wear and tear.'
  ],
  bring: { ask: true, items: ['How much is the monthly rent?', 'How much is the deposit? Is it one month’s rent?', 'Is the landlord a small landlord (two properties or fewer, four units or fewer in total)?'], note: '' },
  steps: [
    '**Ask** the questions above. Do it before you sign or pay.',
    '**Ask** what the deposit can be used for. Ask for the answer in writing.',
    'When you plan to move out: you can **ask** the landlord for an inspection in the two weeks before you leave. You can be there. The landlord must give you a list of the deductions they plan to make.',
    'After you move out, the landlord has 21 days to send you a list of the deductions and to return the rest of your deposit. If the deductions are under $125, the landlord does not have to send the list.',
    'If the repairs take longer than 21 days, the landlord must send a good-faith estimate first, then the final list and your money within 14 days after the work is done.'
  ],
  say: ['How much is the deposit? Is it one month’s rent?', 'What can you use the deposit for?', 'Can we do an inspection before I move out?', 'Please send me the list of deductions and the rest of my deposit.'],
  wrong: { title: 'If something goes wrong', before: '', say: [], after: 'If you think the landlord kept too much money: in a court case, the landlord must prove the deductions were reasonable. If a court finds bad faith, it can award your actual loss plus up to twice the deposit. A free legal helper can look at your case. See [Know your rights, “Find a trusted legal helper”](rights.html#helper), or [Find help near me](find-help.html#legal).', after211: '' },
  sources: [{ name: 'California Attorney General, “Know Your Rights as a California Tenant: Security Deposits” (Civil Code 1950.5)', url: 'https://www.oag.ca.gov/system/files/media/Know-Your-Rights-Security-Deposits-English.pdf' }]
};
/* The parts of the utilities quest that are the same for every electric company. */
const LIHEAP = [
  'LIHEAP is a federal program. It can make a one-time payment toward an energy bill. It can also give free upgrades that lower your bill, and help in a crisis.',
  'There is not always enough money for every household. The agencies help the households that need it most first.'
];
const LAST_STEPS = [
  'For one-time help with the bill, or if a shut-off is close: **use** the Find Services In Your Area tool at [csd.ca.gov/Pages/FindServicesInYourArea.aspx?ct=Energy_Bill](https://csd.ca.gov/Pages/FindServicesInYourArea.aspx?ct=Energy_Bill). Pick your city or county and call the provider it shows.',
  '**Write down** the date, the name of the person you talked to, and what they said.'
];
const LIHEAP_PAGE = { name: 'California Department of Community Services and Development, “Low Income Home Energy Assistance Program”', url: 'https://csd.ca.gov/pages/liheapprogram.aspx' };
/* For people whose electric bill comes from SMUD. The number of the step with the Find Services tool is 8 here, not 4. */
const SMUD = {
  today: 'Got a notice that your power will be shut off in 1 or 2 days? Go to [step 8](#step-8) now.',
  know: [
    'SMUD is Sacramento’s electric company. It has its own discount, called EAPR. It takes money off your bill every month. The amount depends on your household size and income. The biggest discount is up to $105 a month, for the lowest incomes. Smaller discounts go up to $42, $20 or $10 a month.',
    'LIHEAP (below) can also help with a bill, and SMUD lists another program that gives a one-time credit to your bill, called HEAP.',
    ...LIHEAP
  ],
  steps: [
    '**Go** to [smud.org/EAPR](https://www.smud.org/EAPR). A tool on the page tells you if you qualify. If you do, you can apply online. If you prefer to talk to a person, call SMUD at [1-888-742-7683](tel:+18887427683).',
    '**Gather** papers that show your income. Ask SMUD what they accept.',
    '**Wait**. The page says it can take 2 to 4 weeks.',
    'The application comes in English, Arabic, Chinese, Russian, Spanish, Hmong, Pashto, Ukrainian and Vietnamese.',
    'For a one-time credit on your bill, **ask** about HEAP. It is run by the Community Resource Project. Apply at [communityresourceproject.org/Apply-Online](https://www.communityresourceproject.org/Apply-Online) or call [1-916-567-5200](tel:+19165675200). The households with the greatest need can be helped first.',
    'If you can’t pay all of a bill at once, **ask** SMUD about payment plans. SMUD says it offers installment plans and minimum-payment plans.',
    { text: 'If you get a shut-off notice, or you can’t find help: **use** the Find Services In Your Area tool in [step 8](#step-8) below. You can also call [2-1-1](tel:211).', no211: 'If you get a shut-off notice, or you can’t find help: **use** the Find Services In Your Area tool in [step 8](#step-8) below.' },
    ...LAST_STEPS
  ],
  say: ['Hello. I want to apply for the Energy Assistance Program Rate. Can you help me?', 'What papers do I need to show my income?', 'Can I have the form in Spanish?', 'Can I make a payment plan?'],
  sources: [{ name: 'SMUD, “Income-eligible assistance”', url: 'https://www.smud.org/EAPR' }, LIHEAP_PAGE]
};
const UTILITIES = {
  time: 'About 15 minutes.',
  imi: { named: '{name}, if the bill is hard to pay, there are programs that lower it. Let’s find yours.', plain: 'If the bill is hard to pay, there are programs that lower it. Let’s find yours.' },
  today: 'Got a notice that your power will be shut off in 1 or 2 days? Go to [step 4](#step-4) now.',
  know: [
    'CARE gives a discount on your bills: 30 to 35 percent on electric and 20 percent on gas. If you are a little over the CARE income limit, FERA takes 18 percent off your electric bill. FERA is for customers of PG&E, SCE and SDG&E.',
    ...LIHEAP
  ],
  company: {
    question: 'Who sends you your electric bill?',
    answers: [
      { id: 'smud', name: 'SMUD', instead: SMUD },
      { id: 'other', name: 'PG&E, Edison or another company' },
      { id: 'unsure', name: 'I’m not sure', note: 'Look at the top of your bill. The name there is your company. Then come back.' }
    ]
  },
  bring: { items: ['A recent bill from your electric or gas company', 'The number of people in your home', 'Your household’s income, if you know it'], note: 'If a form asks for something you don’t have, say so and ask what else they accept.' },
  steps: [
    '**Find** your electric or gas company on your bill. Call the number on the bill or open the company’s website. Ask: “How do I apply for CARE?”',
    '**Ask** if you qualify for FERA too, if CARE says no.',
    '**Ask** your utility or a community agency for a paper form if you prefer one.',
    ...LAST_STEPS
  ],
  stuck: { text: 'If you can’t find a provider, call [2-1-1](tel:211). It is free and open 24 hours a day.', no211: '' },
  say: ['Hello. I want to apply for the CARE discount. How do I do that?', 'Do I qualify for FERA?', 'I got a notice that my power will be shut off. Who can help me?', 'Can you send me the form in my language?', 'Can you say that again, more slowly?'],
  wrong: { title: 'If something goes wrong', before: '', say: [], after: 'They say no or you don’t qualify? Ask: “Is there another program I can try?” Then try the Find Services tool, because LIHEAP has different rules from CARE.', after211: '' },
  sources: [
    { name: 'California Public Utilities Commission, “CARE/FERA Program”', url: 'https://www.cpuc.ca.gov/care/' },
    LIHEAP_PAGE
  ]
};
const list = [
  Q('understand-area', 'welcome', [20, 45], [], { needs: a => a.arrived !== 'more' }),
  Q('find-services', 'welcome', [20, 60], []),
  Q('discover-support', 'clinic', [30, 60], ['health'], { needs: a => a.doctor !== 'yes' || (a.priorities || []).includes('health') }),
  Q('understand-documents', 'rights', [20, 45], ['rights']),
  Q('find-reliable-legal', 'rights', [20, 60], ['rights']),
  Q('find-legal-help', 'rights', [30, 90], ['rights']),
  Q('avoid-scams', 'rights', [15, 30], ['rights']),
  Q('understand-renting', 'home', [15, 15], ['home'], { page: RENTING, checked: '2026-12-26' }),
  Q('find-housing-help', 'home', [20, 20], ['home'], { page: HOUSING, checked: '2026-12-26', needs: a => a.sleeping !== 'own' || (a.priorities || []).includes('home') }),
  /* Not before there is a home with a bill. */
  Q('utilities-services', 'home', [15, 15], ['home'], { page: UTILITIES, checked: '2026-12-26', needs: a => !['shelter', 'none'].includes(a.sleeping) && !(a.homeFirst && !a.sleeping) }),
  Q('transportation', 'market', [15, 30], []),
  Q('banking', 'market', [30, 60], ['money'], { needs: a => a.bank !== 'yes' || (a.priorities || []).includes('money') }),
  Q('school-enrollment', 'school', [20, 20], ['school'], { cost: 'Free.', page: SCHOOL, checked: '2026-12-26', needs: a => !a.household || has(a, 'child') || (a.priorities || []).includes('school') }),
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
/* A quest opens on the new page as soon as its words are in. */
const isOpen = id => !!get(id)?.page;
root.QUESTS = {
  list, get, isOpen,
  title: id => root.U.taskById(id).title,
  /* Where a quest opens: the new quest page when its words are in, otherwise the old task page. */
  url: id => isOpen(id) ? `quest.html?id=${id}` : `journey.html#task-${id}`,
  /* The same address, for someone who comes from a room of the town and goes back there after the stamp. */
  fromTown: id => isOpen(id) ? `quest.html?id=${id}&from=town` : `journey.html?from=town#task-${id}`
};
})(typeof window === 'undefined' ? globalThis : window);
