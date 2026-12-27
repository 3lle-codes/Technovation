/* Find help near me: real groups around Sacramento, nearest first, next to a map, and the help lines of each county.
   Addresses: find-help.html#legal (or another kind or way to meet people) filters the list, #group-irc shows one group, #lines shows the help lines.
   The map loads only when someone asks for it. */
Imminent.run(() => {
'use strict';
const { esc, S, t, rich } = U, GROUPS = DATA.groups, KINDS = DATA.kinds, MEET = DATA.meet;
const HELLO = 'Hi! I am new here. When do you meet, and can I visit?', FIRST = 3, FAR = 30;
const wide = matchMedia('(min-width:1024px)');
/* The place: from the address, then from Imi's questions, then from Profile. An outside place has no point, so it gives no distances. */
const asked = new URLSearchParams(location.search).get('county'), told = ANSWERS.get().place;
let spot = asked !== null ? PLACE.find(asked) : told?.name ? told : S.place || PLACE.find(S.county);
/* The three kinds that most groups have, as buttons. */
const COMMON = Object.keys(KINDS).map(k => [k, GROUPS.filter(g => g.kinds.includes(k)).length]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k);
let picked = null, filter = '', all = false, chosen = '', map = null, sheet = 'half';
const here = () => spot && Number.isFinite(spot.lat) ? spot : null;
const fromAddress = () => {
  const h = U.hash(), id = h.replace(/^group-/, '');
  if (KINDS[h] || MEET[h]) { filter = h; all = false; return '#count'; }
  if (h.startsWith('group-') && GROUPS.some(g => g.id === id)) { filter = ''; all = true; chosen = id; return '#group-' + id; }
  return h === 'lines' ? '#lines' : '';
};
const miles = ([a, b], [c, d]) => { const r = Math.PI / 180, h = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 7918 * Math.asin(Math.sqrt(h)); };
const results = () => {
  const at = here() && [spot.lat, spot.lon], list = GROUPS.filter(g => !filter || g.kinds.includes(filter) || MEET[filter]?.ids.includes(g.id)).map(g => ({ g, far: at && g.at ? miles(at, g.at) : null }));
  return at ? list.sort((a, b) => (a.far ?? 999) - (b.far ?? 999)) : list;
};

/* ---------- One group ---------- */
const day = d => new Date(d + 'T12:00').toLocaleDateString(Imminent.locale, { month: 'long', day: 'numeric', year: 'numeric' });
const kinds = g => `<p class="group-kinds">${g.kinds.map(k => KINDS[k]).join(' · ')}</p>`;
/* Directions opens a map website with the group's public address. The person's own place is not sent. */
const buttons = g => `<div class="group-buttons">${[
  g.phone && `<a class="btn" href="tel:+1${g.phone.replace(/\D/g, '')}">${t('Call')}<span class="vh"> ${esc(g.name)}, ${g.phone}</span></a>`,
  g.address && `<a class="btn quiet" href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(g.address)}" target="_blank" rel="noopener noreferrer">${t('Directions')}<span class="vh"> ${esc(g.name)} ${t('(opens another website)')}</span></a>`,
  `<a class="group-site" href="${esc(g.site)}" target="_blank" rel="noopener noreferrer">${t('Website')}<span class="vh"> ${esc(g.name)} ${t('(opens another website)')}</span></a>`
].filter(Boolean).join('')}</div>`;
const card = ({ g, far }, i) => `<li id="group-${g.id}" class="group" data-group="${g.id}" tabindex="-1" ${i >= FIRST && !all ? 'hidden' : ''} ${g.id === chosen ? 'aria-current="true"' : ''}>
<div class="group-top"><h3>${esc(g.name)}</h3>${far !== null ? `<p class="group-far">${t('{x} mi', { x: far < 10 ? far.toFixed(1) : Math.round(far) })}</p>` : ''}</div>${kinds(g)}<p>${esc(g.about)}</p>
${g.languages ? `<p>${t('Languages on their website: {list}', { list: esc(g.languages.map(x => t(x)).join(', ')) })}</p>` : ''}<p class="group-where"><span>${g.address ? esc(g.address) : g.id === 'yolo-library' ? 'Davis, West Sacramento' : t('No address on their website')}</span>${g.phone ? `<span class="together">${g.phone}</span>` : ''}</p>
${buttons(g)}<p class="group-last">${g.events ? U.out(g.events, t('Calendar')) : ''}<span>${t('Last checked {date}', { date: day(g.checked) })}</span></p></li>`;

/* ---------- The page ---------- */
const remember = p => {
  spot = p; chosen = ''; picked = null; const known = here();
  S.place = known; S.county = known ? PLACE.label(known) : ''; U.save();
  ANSWERS.set({ place: p }); window.dispatchEvent(new CustomEvent('imminent:place', { detail: p }));
  redraw('near');
};
/* While someone is still typing, the list stays as it is. */
const pick = (p, cleared) => { if (p || cleared) remember(p); };
const option = (k, name) => `<option value="${k}" ${k === filter ? 'selected' : ''}>${esc(name)}</option>`;
const form = () => `<form data-form="near" class="finder-form" novalidate>${PLACE.html('near', { place: spot, onPick: pick, onOutside: name => remember({ kind: 'outside', name }) })}<div><label for="kind">${t('What you need')}</label><select id="kind" name="kind" data-do="kind">${option('', t('Anything'))}${Object.entries(KINDS).map(([k, v]) => option(k, v)).join('')}<optgroup label="${t('Ways to meet people')}">${Object.entries(MEET).map(([k, m]) => option(k, m.name)).join('')}</optgroup></select></div><button type="submit" class="btn">${t('Show groups')}</button></form>`;
/* 2-1-1 does not work every day in every county, so the words for those counties come from data/help-lines.js. */
const nearLine = list => {
  if (!here()) return '';
  if (list.some(x => x.far !== null && x.far < FAR)) return t('Showing groups closest to {place}.', { place: esc(spot.label || PLACE.label(spot)) });
  const c = PLACE.county(spot); return HELPLINES.has211(c) ? rich('No groups listed near {place} yet. Call [2-1-1](tel:211) or search [Findhelp](https://www.findhelp.org) for more.', { place: esc(spot.name) }) : HELPLINES.today(c)[0];
};
/* One county at a time: the person's own at first. */
const lines = () => { const rows = HELPLINES.counties, c = PLACE.county(spot), now = rows[picked ?? Math.max(0, rows.findIndex(r => c && r.counties.includes(c)))]; return `<label for="county">${t('County')}</label><select id="county" data-do="county">${rows.map((r, i) => `<option value="${i}" ${r === now ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}</select><div class="card" id="county-card" role="status"><h3>${esc(now.name)}</h3><p>${now.text}</p></div>${now === rows[0] ? '' : `<p class="always">${rich('In an emergency, call [911](tel:911).')} ${rich('If you are thinking about hurting yourself, call or text [988](tel:988).')}</p>`}`; };
const arrow = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 15l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const start = fromAddress();
U.start(() => {
  const list = results(), noPoint = list.filter(x => !x.g.at).length, name = KINDS[filter] || MEET[filter]?.name;
  return U.header(t('Find help near me'), t('Groups for newcomers in the Sacramento area, with address and phone number.'), { wide: true, art: U.house('center'), below: `${form()}<div class="chips" role="group" aria-label="${t('Often used')}">${COMMON.map(k => `<button type="button" class="chip" id="chip-${k}" data-do="chip" data-value="${k}" aria-pressed="${k === filter}">${esc(KINDS[k])}</button>`).join('')}<a class="to-lines" href="#lines" data-here>${t('Help lines by county')}</a></div>` }) + `
<div class="in finder ${map ? 'is-open' : ''}" id="finder" data-sheet="${sheet}" tabindex="-1">
<section class="finder-list" aria-labelledby="count"><div class="sheet-head" id="sheet-head"><h2 id="count" tabindex="-1">${list.length === 1 ? t('1 group') : t('{n} groups', { n: list.length })}${name ? `: ${esc(name)}` : ''}</h2><button type="button" id="sheet-button" data-do="sheet" aria-controls="sheet-body" aria-expanded="${sheet === 'full'}" aria-label="${t('Show the whole list')}">${arrow}</button></div>
<div class="sheet-body" id="sheet-body">${filter === 'legal' ? U.LIMIT : ''}<p class="near-line" role="status">${nearLine(list)}</p>
<ul>${list.map(card).join('')}</ul>${list.length > FIRST && !all ? `<button type="button" class="btn quiet" id="all" data-do="all">${t('Show all {n} groups', { n: list.length })}</button>` : ''}<p class="help">${t('Call before you go. Times can change.')}</p></div></section>
<section class="finder-map" aria-label="${t('Map of the groups in the list')}">${map ? `<div id="find-map"></div><button type="button" class="btn quiet" id="map-close" data-do="map-close">${t('Close the map')}</button>` : `<div class="map-ask"><h2>${t('Map')}</h2><p>${t('The map pictures come from OpenStreetMap. If you open the map, OpenStreetMap can see your internet address (IP).')}</p>${noPoint ? `<p class="map-few">${t('Groups with no public address are only in the list ({n}).', { n: noPoint })}</p>` : ''}<button type="button" class="btn quiet" id="map-open" data-do="map">${t('Open the map')}</button></div>`}</section>
</div>
<div class="in finder-more"><div class="column"><section id="lines" tabindex="-1"><h2>${t('Help lines by county')}</h2>${lines()}</section>
<section class="first-words"><h2>${t('Your first message')}</h2><p>${t('Call or write before you go. This is enough.')}</p><ul class="phrases">${U.phrase(HELLO, 'say')}</ul></section></div></div>`;
});

/* ---------- Map ---------- */
const load = src => new Promise((ok, bad) => { const css = src.endsWith('.css'), el = document.createElement(css ? 'link' : 'script'); if (css) { el.rel = 'stylesheet'; el.href = src; } else el.src = src; el.onload = ok; el.onerror = bad; document.head.append(el); });
const PIN = '<svg viewBox="0 0 32 42" width="36" height="46" aria-hidden="true"><path d="M16 40s13-13 13-24A13 13 0 0 0 3 16c0 11 13 24 13 24z" stroke="#fff" stroke-width="2.5"/><circle cx="16" cy="16" r="5" fill="#fff"/></svg>';
/* How much of the map the list covers, in px. On a computer the list is next to the map. */
const covered = () => wide.matches ? 0 : document.querySelector('.finder-list').offsetHeight;
const room = () => ({ paddingTopLeft: [40, 80], paddingBottomRight: [40, 40 + covered()] });
/* Shows which group is chosen, in the list and on the map. */
const mark = () => {
  document.querySelectorAll('.group').forEach(li => { if (li.dataset.group === chosen) li.setAttribute('aria-current', 'true'); else li.removeAttribute('aria-current'); });
  map?.spots.forEach(({ marker, list }) => { const on = list.some(g => g.id === chosen); marker.getElement()?.classList.toggle('is-chosen', on); marker.setZIndexOffset(on ? 1000 : 0); });
};
const spotOf = id => map?.spots.find(s => s.list.some(g => g.id === id));
const reveal = id => {
  const li = document.getElementById('group-' + id); if (!li) return;
  if (li.hidden) showAll();
  /* On a phone the list scrolls inside the sheet. Moving the page too would hide the map. */
  const body = document.getElementById('sheet-body'), behavior = U.calm() ? 'auto' : 'smooth';
  if (wide.matches || !map) li.scrollIntoView({ block: 'center', behavior }); else body.scrollTo({ top: body.scrollTop + li.getBoundingClientRect().top - body.getBoundingClientRect().top - 8, behavior });
};
/* A marker that gets the focus can be outside the map's frame. The browser then moves the frame and the page: put both back, and move the map. */
const steady = () => { document.getElementById('find-map').scrollTo(0, 0); if (!wide.matches && Math.abs(document.getElementById('finder').getBoundingClientRect().top) > 24) document.getElementById('finder').scrollIntoView({ block: 'start' }); };
const popup = ({ marker, list }) => {
  chosen = list[0].id; if (!wide.matches) setSheet('half');
  const box = document.getElementById('find-map'), free = box.offsetHeight - covered();
  const p = L.popup({ offset: [0, -36], maxWidth: Math.min(340, box.offsetWidth - 76), minWidth: Math.min(280, box.offsetWidth - 76), maxHeight: Math.max(150, free - 190), autoPan: false })
    .setLatLng(marker.getLatLng()).setContent(list.map(g => `<div class="group-pop"><p class="group-name">${esc(g.name)}</p>${kinds(g)}<p>${esc(g.about)}</p>${buttons(g)}</div>`).join('')).openOn(map.leaflet);
  const el = p.getElement(), x = el.querySelector('.leaflet-popup-close-button'); x.setAttribute('aria-label', t('Close')); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', list.map(g => g.name).join(', ')); el.tabIndex = -1; el.focus({ preventScroll: true });
  /* The whole window must be in view: under the button at the top, and above the list on a phone. */
  map.leaflet.stop(); steady();
  const a = el.getBoundingClientRect(), b = box.getBoundingClientRect(), left = b.left + 12, right = b.right - 12, top = b.top + 72, bottom = b.bottom - covered() - (wide.matches ? 130 : 50);
  map.leaflet.panBy([a.left < left ? a.left - left : a.right > right ? a.right - right : 0, a.top < top ? a.top - top : a.bottom > bottom ? a.bottom - bottom : 0], { animate: !U.calm() });
  el.addEventListener('keydown', ev => { if (ev.key === 'Escape') map.leaflet.closePopup(p); });
  /* Closing it with Escape or the button puts the keyboard back on the marker. */
  p.on('remove', () => { if (el.contains(document.activeElement) || document.activeElement === document.body) marker.getElement()?.focus({ preventScroll: true }); });
  mark(); reveal(chosen);
};
const pins = () => {
  map.leaflet.closePopup(); map.layer.clearLayers();
  const spots = new Map(); results().forEach(({ g }) => { if (g.at) spots.set(g.at.join(), [...(spots.get(g.at.join()) || []), g]); });
  map.spots = [...spots.values()].map(list => {
    const names = list.map(g => g.name).join(', '), marker = L.marker(list[0].at, { title: names, autoPanOnFocus: false, icon: L.divIcon({ className: 'pin', iconSize: [36, 46], iconAnchor: [18, 45], html: PIN }) }).addTo(map.layer), one = { marker, list }, el = marker.getElement();
    el.setAttribute('aria-label', names); marker.on('click', () => popup(one));
    el.addEventListener('focus', () => { if (el.matches(':focus-visible')) { steady(); map.leaflet.panInside(marker.getLatLng(), { ...room(), animate: !U.calm() }); } });
    el.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); popup(one); } });
    return one;
  });
  if (map.spots.length) map.leaflet.fitBounds(map.spots.map(s => s.list[0].at), { ...room(), maxZoom: 14, animate: false });
  mark();
};
const openMap = async () => {
  try { if (!window.L) await Promise.all([load('assets/leaflet/leaflet.css'), load('assets/leaflet/leaflet.js')]); } catch { return U.toast(t('The map did not load. The list above has the same groups.')); }
  if (map) return;
  map = { spots: [] }; sheet = 'half'; U.draw();
  const move = !U.calm(), leaflet = L.map('find-map', { zoomControl: false, scrollWheelZoom: false, zoomAnimation: move, fadeAnimation: move, markerZoomAnimation: move, inertia: move }).setView([38.6, -121.4], 10);
  /* On a computer the zoom buttons are at the bottom, so they never cover a group's window. On a phone the list is there. */
  L.control.zoom({ position: wide.matches ? 'bottomleft' : 'topleft' }).addTo(leaflet);
  leaflet.attributionControl.setPrefix(false); Object.assign(map, { leaflet, layer: L.layerGroup().addTo(leaflet) });
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: `&copy; ${U.out('https://www.openstreetmap.org/copyright', 'OpenStreetMap')}` }).addTo(leaflet);
  /* If the map pictures are blocked, draw the county lines instead. */
  tiles.once('tileerror', async () => { await load('data/region-outline.js').catch(() => {}); if (!window.ImminentRegionOutline || map?.leaflet !== leaflet) return; leaflet.removeLayer(tiles); L.geoJSON(window.ImminentRegionOutline, { interactive: false, style: { color: '#1857a4', weight: 1.5, fillColor: '#fff', fillOpacity: .6 } }).addTo(leaflet).bringToBack(); U.toast(t('The street pictures did not load. You can still see the county lines.')); });
  pins(); if (!wide.matches) U.go('#finder');
};
/* Drawing the page again would erase an open map, so put the same map element back. */
const redraw = focus => { const box = map && document.getElementById('find-map'); U.draw(focus); if (box) { document.getElementById('find-map').replaceWith(box); map.leaflet.invalidateSize(); pins(); } };

/* ---------- The list as a sheet over the map (phones and tablets) ----------
   Three heights: low (only the title), half, and full. The button and Escape work with a keyboard. A finger can also pull the title. */
const setSheet = to => { sheet = to; const el = document.getElementById('finder'); el.dataset.sheet = to; el.style.removeProperty('--pull'); document.getElementById('sheet-button').setAttribute('aria-expanded', to === 'full'); };
let pull = null;
document.addEventListener('pointerdown', ev => { const head = ev.target.closest('#sheet-head'); if (head && map && !wide.matches && !ev.target.closest('button')) { pull = { y: ev.clientY, was: head.parentElement.offsetHeight }; head.setPointerCapture(ev.pointerId); } });
document.addEventListener('pointermove', ev => { if (pull) { const el = document.getElementById('finder'); el.classList.add('is-pulled'); el.style.setProperty('--pull', Math.max(64, Math.min(el.offsetHeight - 64, pull.was + pull.y - ev.clientY)) + 'px'); } });
['pointerup', 'pointercancel'].forEach(x => document.addEventListener(x, ev => {
  if (!pull) return; const el = document.getElementById('finder'), now = document.querySelector('.finder-list').offsetHeight / el.offsetHeight, still = Math.abs(ev.clientY - pull.y) < 6;
  pull = null; el.classList.remove('is-pulled'); setSheet(still ? (sheet === 'half' ? 'full' : 'half') : now < .28 ? 'low' : now < .68 ? 'half' : 'full');
}));
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && map && !wide.matches && sheet === 'full' && ev.target.closest?.('.finder-list')) { setSheet('half'); document.getElementById('sheet-button').focus(); } });

/* ---------- Choices ---------- */
/* Choosing a card: a click on it, or the keyboard going into it. */
const choose = ev => {
  const li = map && ev.target.closest?.('.group'); if (!li || chosen === li.dataset.group) return;
  chosen = li.dataset.group; mark(); const s = spotOf(chosen); if (!s) return;
  const open = map.leaflet.getSize(), at = map.leaflet.latLngToContainerPoint(s.marker.getLatLng());
  if (at.x < 30 || at.x > open.x - 30 || at.y < 70 || at.y > open.y - covered() - 20) map.leaflet.panInside(s.marker.getLatLng(), { ...room(), animate: !U.calm() });
};
document.addEventListener('click', choose);
document.addEventListener('focusin', choose);
const showAll = () => { all = true; document.querySelectorAll('.group[hidden]').forEach(li => { li.hidden = false; }); document.getElementById('all')?.remove(); };
U.act.map = async () => { await openMap(); if (map) (wide.matches ? document.querySelector('.leaflet-container') : document.getElementById('count')).focus({ preventScroll: true }); };
U.act['map-close'] = () => { map.leaflet.remove(); map = null; chosen = ''; U.draw('map-open'); document.getElementById('map-open').scrollIntoView({ block: 'center' }); };
U.act.sheet = () => setSheet(sheet === 'full' ? 'half' : 'full');
U.act.county = b => { picked = +b.value; redraw('county'); };
/* A second press takes the filter away. */
U.act.chip = b => { filter = filter === b.dataset.value ? '' : b.dataset.value; all = false; chosen = ''; redraw(b.id); };
U.act.kind = b => { filter = b.value; all = false; chosen = ''; redraw('kind'); };
U.act.all = () => { showAll(); document.querySelectorAll('.group')[FIRST].focus({ preventScroll: true }); };
U.forms.near = () => { if (PLACE.ready('near')) U.go('#count'); };
wide.addEventListener('change', () => { if (map) { map.leaflet.closePopup(); map.leaflet.invalidateSize(); } });
['hashchange', 'imminent:here'].forEach(x => addEventListener(x, () => { const to = fromAddress(); if (!to) return; if (to !== '#lines') redraw(); U.go(to); }));
if (start) requestAnimationFrame(() => U.go(start));
});
