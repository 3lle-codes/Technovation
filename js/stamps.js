/* Stamps for the Journey Book. A stamp is a finished task, so there is no list of stamps to save. See docs/CONTRACT.md, part 11.
   play() shows the stamp for 600 ms: on the picture with data-stamp="<id>" if the page has one, otherwise in the middle of the screen. */
Imminent.run(() => {
'use strict';
const has = id => U.status({ id }) === 'completed', TIME = 600;
const ids = building => building ? TOWN.get(building)?.quests || [] : TOWN.buildings.flatMap(b => b.quests);
window.STAMPS = {
  has,
  count: building => ids(building).filter(has).length,
  total: building => ids(building).length,
  play: id => new Promise(ok => {
    let el = [...document.querySelectorAll('[data-stamp]')].find(x => x.dataset.stamp === id), extra = null;
    if (!el) { extra = document.createElement('div'); extra.className = 'stamp-over'; extra.innerHTML = '<img src="assets/town/stamp.png" alt="" width="128" height="128">'; document.body.append(extra); el = extra.firstChild; }
    el.classList.add('is-new');
    setTimeout(() => { el.classList.remove('is-new'); extra?.remove(); ok(); }, TIME);
  })
};
});
