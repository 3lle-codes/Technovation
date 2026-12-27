/* Phone numbers for urgent and local help. Used by the plan, Imi's questions and Find help near me.
   Add a number only after reading it on the county's own page. All were checked on December 25, 2026.
   El Dorado and Sutter have 2-1-1 only during disasters. Source: the California Public Utilities Commission, https://www.cpuc.ca.gov/industries-and-topics/internet-and-phone/211-information-services
   (its table marks both with *, and has none of the other four counties here; read December 26, 2026, in a copy from October 10, 2026). Keep this rule for these two only. */
Imminent.run(() => {
'use strict';
const t = Imminent.t, rich = Imminent.rich, NO211 = ['El Dorado', 'Sutter'];
window.HELPLINES = {
  checked: '2026-12-25',
  has211: county => !NO211.includes(county),
  /* The Help today card: a list of sentences as HTML. county is '' when we don't know it. */
  today: county => [
    NO211.includes(county) ? rich('2-1-1 works in your county only during disasters. Search [Findhelp](https://www.findhelp.org) for food and shelter near you.') + ' ' + rich('In an emergency, call [911](tel:911).') : rich('If today is hard: call [2-1-1](tel:211) for food, shelter and urgent help. In an emergency, call [911](tel:911).'),
    county === 'Sacramento' && rich('In Sacramento County you can also call [(916) 498-1000](tel:+19164981000).'),
    county === 'Sacramento' && rich('In Sacramento County, the WEAVE 24-hour crisis line is [(916) 920-2952](tel:+19169202952).')
  ].filter(Boolean),
  /* What Imi says at once when someone has no safe place or needs help today. */
  stop: county => NO211.includes(county) ? HELPLINES.today(county)[0] : rich('Call [2-1-1](tel:211) any time for food, shelter and urgent help. In an emergency, call [911](tel:911).'),
  counties: [
    { counties: [], name: t('Every county'), text: rich('[2-1-1](tel:211) is free and available in other languages. If you are hard of hearing, call [7-1-1](tel:711) and ask to be connected to 2-1-1. In an emergency, call [911](tel:911). For emotional crisis, call or text [988](tel:988).') },
    { counties: ['Sacramento'], name: 'Sacramento', text: rich('Call [2-1-1](tel:211), or [(916) 498-1000](tel:+19164981000), or [(844) 546-1464](tel:+18445461464). 24-hour mental health crisis line: [(888) 881-4881](tel:+18888814881). WEAVE 24-hour crisis line: [(916) 920-2952](tel:+19169202952).') },
    { counties: ['Yolo'], name: 'Yolo', text: rich('Call [2-1-1](tel:211). You can also search at [211sacramento.org](https://www.211sacramento.org).') },
    { counties: ['Placer'], name: 'Placer', text: rich('Call [2-1-1](tel:211). You can also search at [211connectingpoint.org](https://211connectingpoint.org).') },
    { counties: ['Yuba'], name: 'Yuba', text: rich('Call [2-1-1](tel:211).') },
    { counties: NO211, name: 'El Dorado, Sutter', text: rich('2-1-1 works here only during disasters. For food, shelter and other help, search [Findhelp](https://www.findhelp.org).') }
  ]
};
});
