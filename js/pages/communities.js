/* Communities: real groups around Sacramento, nearest first, as a list or on a map. The map loads only when someone asks for it. */
Imminent.run(() => {
'use strict';
const { esc, S, t, rich } = U, GROUPS = DATA.groups, KINDS = DATA.kinds, MEET = DATA.meet;
const HELLO = 'Hi! I am new here. When do you meet, and can I visit?';
const asked = new URLSearchParams(location.search).get('county');
/* kind: what the person needs. meet: a quick filter. Only one of the two is used at a time. */
let near = (asked ?? S.county ?? '').trim().slice(0, 80), kind = '', meet = '', all = false, view = 'list', map = null;
const fromAddress = () => { const h = location.hash.slice(1); if (!KINDS[h] && !MEET[h]) return false; kind = KINDS[h] ? h : ''; meet = MEET[h] ? h : ''; all = false; return true; };
/* Turns "95814", "Davis, CA" or "Placer County" into a point, using only the list in js/areas.js. */
const find = text => {
  const typed = text.toLowerCase().replace(/[.,]/g, ' ').replace(/\b(california|ca)\b/g, ' ').replace(/\s+/g, ' ').trim();
  if (!typed) return null;
  const zip = typed.match(/\b\d{5}\b/)?.[0]; if (zip) return DATA.zips[zip] || null;
  const c = typed.replace(/ county$/, ''), hit = o => Object.keys(o).find(k => k.toLowerCase() === c);
  if (/ county$/.test(typed) && hit(DATA.counties)) return DATA.counties[hit(DATA.counties)];
  return DATA.cities[hit(DATA.cities)] || DATA.counties[hit(DATA.counties)] || null;
};
const miles = ([a, b], [c, d]) => { const r = Math.PI / 180, h = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 7918 * Math.asin(Math.sqrt(h)); };
const results = () => {
  const from = find(near), list = GROUPS.filter(g => (!kind || g.kinds.includes(kind)) && (!meet || MEET[meet].ids.includes(g.id))).map(g => ({ g, far: from && g.at ? miles(from, g.at) : null }));
  return from ? list.sort((a, b) => (a.far ?? 999) - (b.far ?? 999)) : list;
};
const day = d => new Date(d + 'T12:00').toLocaleDateString(Imminent.locale, { month: 'long', day: 'numeric', year: 'numeric' });
const row = ({ g, far }) => `<li id="group-${g.id}"><h3>${U.out(g.site, g.name)}</h3><p>${esc(g.about)}</p>${g.languages ? `<p>${t('Languages on their website: {list}', { list: esc(g.languages.map(x => t(x)).join(', ')) })}</p>` : ''}
<p class="where">${[g.address ? esc(g.address) : g.id === 'yolo-library' ? 'Davis, West Sacramento' : t('No address on their website'), g.phone && `<a href="tel:+1${g.phone.replace(/\D/g, '')}">${g.phone}</a>`, far !== null && (far < 1.5 ? t('About 1 mile away') : t('About {n} miles away', { n: Math.round(far) }))].filter(Boolean).map(x => `<span>${x}</span>`).join('')}</p>
<p class="where small">${g.events ? `<span class="calendar">${U.out(g.events, t('Calendar'))}</span>` : ''}<span>${U.out(g.source, t('Where we read this'))}, ${day(g.checked)}</span></p></li>`;
const chip = (id, name, on) => `<button type="button" class="chip" id="chip-${id || 'all'}" data-do="chip" data-value="${id}" aria-pressed="${on}">${name}</button>`;
const tab = (id, name) => `<button type="button" id="view-${id}" data-do="view" data-value="${id}" aria-pressed="${view === id}">${name}</button>`;
const filter = () => `<form data-form="near" class="near-form"><div><label for="near">${t('Your city, county or ZIP code')}</label><input class="field" id="near" name="near" maxlength="80" autocomplete="off" value="${esc(near)}"></div><div><label for="kind">${t('What you need')}</label><select id="kind" name="kind" data-do="kind"><option value="">${t('Anything')}</option>${Object.entries(KINDS).map(([k, v]) => `<option value="${k}" ${k === kind ? 'selected' : ''}>${v}</option>`).join('')}</select></div><button type="submit" class="btn">${t('Show groups')}</button></form>`;
fromAddress();
U.start(() => {
  const list = results(), shown = all ? list : list.slice(0, 6), lost = near && !find(near), mapped = list.filter(x => x.g.at).length, only = kind ? KINDS[kind] : meet ? MEET[meet].name : '';
  return U.header(t('Communities'), t('Real groups around Sacramento.'), ART.small(5) + ART.person, '', filter()) + U.reader(`
<section class="results">${lost ? `<div class="limit" role="alert"><p>${rich('**We don’t know that place yet.** Our list covers Sacramento, Yolo, Placer, El Dorado, Sutter and Yuba counties. In other places, use [211](https://211.org/) or [Findhelp](https://www.findhelp.org/). They cover the whole country.')}</p></div>` : ''}
<div class="chips" role="group" aria-label="${t('Ways to meet people')}">${chip('', t('All groups'), !kind && !meet)}${Object.entries(MEET).map(([k, m]) => chip(k, m.name, meet === k)).join('')}</div>
<div class="results-head"><h2 id="count" tabindex="-1">${list.length === 1 ? t('1 group') : t('{n} groups', { n: list.length })}${only ? `: ${esc(only)}` : ''}</h2><div class="toggle" role="group" aria-label="${t('List or map')}">${tab('list', t('List'))}${tab('map', t('Map'))}</div></div>
${kind === 'legal' ? U.LIMIT : ''}
<div id="list-part" ${view === 'list' ? '' : 'hidden'}><p class="help">${find(near) ? t('Closest to {place} first.', { place: esc(near) }) + ' ' : ''}${t('We read each one’s own website before adding it. Call before you go: hours and services change.')}</p>
<ul class="groups">${shown.map(row).join('')}</ul>${list.length > shown.length ? `<button type="button" class="btn quiet" id="all" data-do="all">${t('Show all {n} groups', { n: list.length })}</button>` : ''}</div>
<div id="map-part" ${view === 'map' ? '' : 'hidden'}><p class="map-note">${t('The map pictures come from OpenStreetMap. If you open the map, OpenStreetMap can see your internet address (IP).')} ${mapped < list.length ? t('Groups with no public address are only in the list ({n}).', { n: list.length - mapped }) : ''}</p>${map ? '' : `<button type="button" class="btn" id="map-open" data-do="map">${t('Open the map')}</button>`}<div id="map" ${map ? '' : 'hidden'} role="region" aria-label="${t('Map of the groups in the list')}"></div></div></section>`,
`<section class="card"><h2>${t('Your first message')}</h2><p>${t('Call or write before you go. This is enough.')}</p>${U.bubble(HELLO)}<span class="speaker">${ART.person}</span><div class="actions">${U.listen(HELLO)}</div></section>`);
});

/* ---------- Map ---------- */
const load = src => new Promise((ok, bad) => { const css = src.endsWith('.css'), el = document.createElement(css ? 'link' : 'script'); if (css) { el.rel = 'stylesheet'; el.href = src; } else el.src = src; el.onload = ok; el.onerror = bad; document.head.append(el); });
const pins = () => {
  map.pins.clearLayers();
  const spots = new Map(); results().forEach(({ g }) => { if (g.at) spots.set(g.at.join(), [...(spots.get(g.at.join()) || []), g]); });
  spots.forEach(list => {
    const names = list.map(g => g.name).join(', ');
    L.marker(list[0].at, { title: names, alt: names, icon: L.divIcon({ className: 'pin', iconSize: [36, 46], iconAnchor: [18, 45], popupAnchor: [0, -40], html: '<svg viewBox="0 0 32 42" width="36" height="46" aria-hidden="true"><path d="M16 40s13-13 13-24A13 13 0 0 0 3 16c0 11 13 24 13 24z" fill="#1857a4" stroke="#1d1d22" stroke-width="2.5"/><circle cx="16" cy="16" r="5" fill="#fff"/></svg>' }) })
      .bindPopup(list.map(g => `<p><b>${U.out(g.site, g.name)}</b><br>${esc(g.address)}</p>`).join('')).addTo(map.pins);
  });
  if (spots.size) map.leaflet.fitBounds([...spots.values()].map(l => l[0].at), { padding: [40, 40], maxZoom: 14 });
};
const openMap = async () => {
  const box = document.getElementById('map');
  try { if (!window.L) await Promise.all([load('assets/leaflet/leaflet.css'), load('assets/leaflet/leaflet.js')]); } catch { return U.toast(t('The map did not load. The list above has the same groups.')); }
  box.hidden = false; document.getElementById('map-open')?.remove();
  const leaflet = L.map(box, { scrollWheelZoom: false }).setView([38.6, -121.4], 10);
  map = { leaflet, pins: L.layerGroup().addTo(leaflet) };
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(leaflet);
  /* If the map pictures are blocked, draw the county lines instead. */
  tiles.once('tileerror', async () => { await load('data/region-outline.js').catch(() => {}); if (!window.ImminentRegionOutline || !map) return; map.leaflet.removeLayer(tiles); L.geoJSON(window.ImminentRegionOutline, { interactive: false, style: { color: '#1857a4', weight: 1.5, fillColor: '#fff', fillOpacity: .6 } }).addTo(map.leaflet).bringToBack(); U.toast(t('The street pictures did not load. You can still see the county lines.')); });
  pins();
};
/* Drawing the page again would erase an open map, so put the same map element back. */
const redraw = focus => { const box = map && document.getElementById('map'); U.draw(focus); if (box) { document.getElementById('map').replaceWith(box); if (view === 'map') { map.leaflet.invalidateSize(); pins(); } } };
U.act.map = async () => { await openMap(); if (map) { const box = document.getElementById('map'); box.tabIndex = -1; box.focus({ preventScroll: true }); } };
U.act.view = b => { view = b.dataset.value; redraw(b.id); };
U.act.chip = b => { meet = b.dataset.value; kind = ''; all = false; redraw(b.id); };
U.act.kind = b => { kind = b.value; meet = ''; all = false; redraw('kind'); };
U.act.all = () => { all = true; const n = results()[6]?.g.id; redraw(); document.querySelector(`#group-${n} a`)?.focus({ preventScroll: true }); };
U.forms.near = d => { near = d.near.trim(); if (d.kind) meet = ''; kind = d.kind; all = false; if (U.PRIVATE.test(near)) { near = ''; U.toast(t('Type only a city, county or ZIP code.')); } else if (find(near) || !near) { S.county = near; U.save(); } redraw(); if (!near || find(near)) U.go('#count'); };
addEventListener('hashchange', () => { if (fromAddress()) { redraw(); U.go('#count'); } });
if (kind || meet) requestAnimationFrame(() => U.go('#count'));
});
