/* The place box: a text box that suggests cities, ZIP codes and counties while the person types. Nothing is sent anywhere.
   It follows the W3C combobox pattern (list autocomplete), so a keyboard and a screen reader can use it.
   Needs js/areas.js. With data/zip-places.js, a ZIP code also has a city and a county. Without that file it still works.

   A place is { kind: 'city' | 'zip' | 'county', name, label, county, zip?, lat, lon }.
   A place outside our six counties is { kind: 'outside', name }. It has no lat and no lon.

   PLACE.html(id, options)  The box as HTML. options:
     place       the place to start with, also an outside one
     hint, need  the words under the label, and the words of the error when there is text but no choice
     outside     true shows the button “I don’t live in this area”
     onPick      onPick(place) after a choice in the list. onPick(null, true) after “Clear place”. onPick(null, false) while someone changes the text
     onOutside   onOutside(name) after someone confirms a place that is not in our area
   PLACE.ready(id)     false when there is text that we can't use: the box then says what to do. true when it is empty, chosen or outside.
   PLACE.get(id)       the place, or null. It can be an outside place.
   PLACE.reset(id)     forgets what was typed
   PLACE.find(text)    a saved place, or text, as a place from our lists, or null
   PLACE.county(place) 'Placer', or '' when we don't know it (also for an outside place)
   PLACE.label(place)  '95746 · Granite Bay, Placer County', 'Davis, CA', 'Yolo County, CA', or the name of an outside place
   PLACE.outsideNote(name)  the sentence for an outside place and the 2-1-1 button, as HTML
   PLACE.search(text)  the rows of the list, best first

   When is a place outside? Only when the person presses Enter or leaves the box (or a page calls ready), nothing in our lists fits,
   and no city in our lists has almost the same letters. With almost the same letters, the box shows those cities first. */
Imminent.run(() => {
'use strict';
const { esc, t, rich } = U;
const flat = s => [...s.toLowerCase()].map(c => c.normalize('NFD')[0]).map(c => /[a-z0-9]/.test(c) ? c : ' ').join('');
const tidy = s => flat(s).replace(/\s+/g, ' ').trim().replace(/ california$/, ' ca');
const ZIPS = DATA.zipPlaces || {}, MOST = 6;
const row = (kind, name, [lat, lon]) => ({ kind, name, lat, lon, key: flat(name).trim() });
const CITIES = Object.entries(DATA.cities).map(([n, at]) => row('city', n, at));
/* The order of the list: cities, then ZIP codes, then counties if there is room. */
const LISTS = [CITIES, Object.entries(DATA.zips).map(([n, at]) => row('zip', n, at)), Object.entries(DATA.counties).map(([n, at]) => row('county', n + ' County', at))];
/* The county, if we know it for sure. */
const county = p => !p ? '' : p.kind === 'county' ? p.name.replace(/ County$/, '') : p.kind === 'city' ? Object.keys(DATA.cityCounty).find(c => DATA.cityCounty[c].includes(p.name)) || '' : p.kind === 'zip' ? ZIPS[p.name]?.[1] || '' : '';
const label = p => p.kind === 'zip' ? ZIPS[p.name] ? ZIPS[p.name][1] ? `${p.name} · ${ZIPS[p.name][0]}, ${ZIPS[p.name][1]} County` : `${p.name} · ${t('Near {place}', { place: ZIPS[p.name][0] })}` : p.name : ['city', 'county'].includes(p.kind) ? `${p.name}, CA` : p.name || '';
/* 0: exactly the same. 1: starts with it. 2: a later word starts with it. */
const rank = (r, q) => { const full = `${r.key} ca`; return r.key === q || full === q ? 0 : full.startsWith(q) ? 1 : r.kind !== 'zip' && ` ${r.key}`.includes(` ${q}`) ? 2 : 9; };
const search = text => { const q = tidy(text); return q ? LISTS.flatMap(list => list.map(r => ({ r, n: rank(r, q) })).filter(x => x.n < 9).sort((a, b) => a.n - b.n)).slice(0, MOST).map(x => x.r) : []; };
/* The row that is exactly this text. “Sacramento” is the city, “Sacramento County” the county. */
const exact = text => { const q = tidy(text.replace(/^(\d{5}) ·.*$/, '$1').replace(/^\s*(\d{5})-\d{4}\s*$/, '$1')); return LISTS.flat().find(r => rank(r, q) === 0) || null; };
/* Cities with almost the same letters, for spelling mistakes: “Sacremento”, “Rosevile”. */
const edits = (a, b) => { let line = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const now = [i]; for (let j = 1; j <= b.length; j++) now[j] = Math.min(now[j - 1] + 1, line[j] + 1, line[j - 1] + (a[i - 1] !== b[j - 1])); line = now; } return line[b.length]; };
const near = text => { const q = tidy(text).replace(/ ca$/, ''); if (q.length < 4 || /\d/.test(q)) return []; const most = q.length < 6 ? 1 : q.length < 10 ? 2 : 3; return CITIES.map(r => ({ r, n: edits(q, r.key) })).filter(x => x.n <= most).sort((a, b) => a.n - b.n).slice(0, 3).map(x => x.r); };
const place = r => ({ kind: r.kind, name: r.name, label: label(r), county: county(r), ...(r.kind === 'zip' ? { zip: r.name } : {}), lat: r.lat, lon: r.lon });
/* A saved place, or text that an earlier version saved ("Yolo County, CA"), as a place we know. */
const find = x => { const hit = exact(typeof x === 'string' ? x : x?.name || ''); return hit && (typeof x === 'string' || hit.kind === x.kind) ? place(hit) : null; };

const AREA = 'Imminent covers Sacramento, Yolo, Placer, El Dorado, Sutter and Yuba counties. For other places, call [2-1-1](tel:211) or [search Findhelp](https://www.findhelp.org).';
const outsideNote = name => `<p>${t('We don’t have local listings for {place} yet. Call 2-1-1 for local help.', { place: esc(name) })}</p><a class="btn" href="tel:211">${t('Call 2-1-1')}</a>`;
const boxes = {};
const note = b => b.error ? `<p class="problem" role="alert">${b.error}</p>` : b.note ? `<div class="place-note">${b.note}</div>` : '';
/* The typed letters are bold. */
const bold = (name, key, q) => { const at = key.startsWith(q) ? 0 : (' ' + key).indexOf(' ' + q), n = at < 0 ? 0 : Math.min(q.length, name.length - at), i = Math.max(at, 0); return `${esc(name.slice(0, i))}<b>${esc(name.slice(i, i + n))}</b>${esc(name.slice(i + n))}`; };
const side = r => r.kind === 'county' ? t('County') : r.kind === 'city' ? `${county(r)} County` : ZIPS[r.name] ? '' : t('ZIP code');
const options = b => b.rows.map((r, i) => `<li role="option" id="${b.id}-${i}" aria-selected="${i === b.on}" data-place="${b.id}" data-i="${i}"><span>${bold(label(r), r.key, tidy(b.text))}</span>${side(r) ? `<small>${side(r)}</small>` : ''}</li>`).join('');
const html = (id, { place: given = null, hint = '', need = t('Choose a place from the list.'), outside = false, onPick = () => {}, onOutside = () => {} } = {}) => {
  const chosen = given?.name ? given : null, old = boxes[id], b = boxes[id] = old && old.live ? Object.assign(old, { onPick, onOutside, need }) : { id, text: chosen ? label(chosen) : '', place: chosen, rows: [], on: -1, open: false, note: chosen?.kind === 'outside' ? outsideNote(chosen.name) : '', error: '', onPick, onOutside, need, live: true };
  b.rows = []; b.open = false; b.on = -1;
  return `<div class="place" id="${id}-box"><label for="${id}">${t('City, county or ZIP code')}</label>${hint ? `<p class="help" id="${id}-hint">${hint}</p>` : ''}<div class="place-line"><input class="field" id="${id}" type="text" role="combobox" inputmode="search" enterkeyhint="done" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="60" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}-list" aria-describedby="${hint ? `${id}-hint ` : ''}${id}-note" placeholder="${t('For example: Elk Grove or 95758')}" value="${esc(b.text)}"><button type="button" class="place-clear" id="${id}-clear" data-place-clear="${id}" aria-label="${t('Clear place')}" ${b.place ? '' : 'hidden'}><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button><ul role="listbox" id="${id}-list" aria-label="${t('City, county or ZIP code')}" hidden></ul></div><p class="vh" id="${id}-count" role="status"></p><div id="${id}-note" aria-live="polite">${note(b)}</div>${outside ? `<button type="button" class="link" data-place-outside="${id}">${t('I don’t live in this area')}</button>` : ''}</div>`;
};
const show = b => {
  const el = x => document.getElementById(b.id + x), input = el(''); if (!input) return;
  el('-list').hidden = !b.open; el('-list').innerHTML = b.open ? options(b) : '';
  input.setAttribute('aria-expanded', b.open); input.classList.toggle('is-bad', !!b.error);
  if (b.open && b.on >= 0) { input.setAttribute('aria-activedescendant', `${b.id}-${b.on}`); el('-' + b.on).scrollIntoView({ block: 'nearest' }); } else input.removeAttribute('aria-activedescendant');
  if (input.value !== b.text) input.value = b.text;
  el('-clear').hidden = !b.place; if (b.seen !== b.note + b.error) { b.seen = b.note + b.error; el('-note').innerHTML = note(b); }
};
const close = b => { b.open = false; b.on = -1; b.rows = []; };
const pick = (b, r) => { b.place = place(r); b.text = label(r); b.note = b.error = ''; close(b); show(b); b.onPick(b.place); };
const clear = b => { const had = b.place; b.place = null; b.text = b.note = b.error = ''; close(b); show(b); if (had) b.onPick(null, true); };
const typed = b => {
  const digits = /^\s*\d/.test(b.text); b.error = b.note = '';
  b.rows = search(b.text); if (!b.rows.length) b.rows = near(b.text); b.open = b.rows.length > 0; b.on = -1;
  if (!b.rows.length && !/^\s*\d{5}\s*$/.test(b.text) && tidy(b.text).length > (digits ? 1 : 0)) b.note = `<p>${t('No match for “{text}”. Check the spelling, or try a ZIP code.', { text: esc(b.text.trim()) })}</p>`;
  show(b); document.getElementById(b.id + '-count').textContent = b.open ? b.rows.length === 1 ? t('1 suggestion. Use the down arrow key, then Enter.') : t('{n} suggestions. Use the up and down arrow keys, then Enter.', { n: b.rows.length }) : '';
};
/* The person says that this place is right, and it is not in our lists. */
const goOutside = b => { const name = b.text.trim().replace(/\s+/g, ' '); b.place = { kind: 'outside', name }; b.error = ''; b.note = outsideNote(name); close(b); show(b); b.onOutside(name); };
/* The person is done with the box: Enter, leaving it, or Next. Is the text a place we can use? If not, say what to do. */
const settle = b => {
  if (b.place || !b.text.trim()) return true;
  const hit = exact(b.text), q = tidy(b.text), alike = near(b.text), zip = /^\d{5}$/.test(q);
  if (hit) { pick(b, hit); return true; }
  /* Letters only, or a whole ZIP code. An address, a phone number or half a word is not a place. */
  if (!search(b.text).length && !alike.length && (zip || (/^[^\d@]{3,}$/.test(b.text.trim()) && !U.PRIVATE?.test(b.text)))) { goOutside(b); return true; }
  b.error = b.note = '';
  if (alike.length && !search(b.text).length) b.note = `<p>${t('No match for “{text}”. Check the spelling, or try a ZIP code.', { text: esc(b.text.trim()) })}</p><p class="place-near">${alike.map(r => `<button type="button" class="link" data-place-near="${b.id}" data-name="${esc(r.name)}">${esc(label(r))}</button>`).join('')}<button type="button" class="link" data-place-outside="${b.id}">${t('I don’t live in this area')}</button></p>`;
  else b.error = b.need;
  close(b); show(b); return false;
};
const ready = id => !boxes[id] || settle(boxes[id]);

const boxOf = ev => { const id = ev.target.id; return ev.target.getAttribute?.('role') === 'combobox' ? boxes[id] : null; };
document.addEventListener('input', ev => {
  const b = boxOf(ev); if (!b) return;
  const had = b.place; b.text = ev.target.value; b.place = null; if (had) b.onPick(null, false); typed(b);
});
document.addEventListener('keydown', ev => {
  const b = boxOf(ev); if (!b || ev.isComposing) return;
  if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
    ev.preventDefault(); if (!b.open) { if (b.place) return; b.rows = search(b.text); if (!b.rows.length) b.rows = near(b.text); b.open = b.rows.length > 0; if (!b.open) return; }
    const n = b.rows.length; b.on = ev.key === 'ArrowDown' ? (b.on + 1) % n : (b.on <= 0 ? n : b.on) - 1; show(b);
  } else if (ev.key === 'Enter') {
    if (b.open && b.on >= 0) { ev.preventDefault(); pick(b, b.rows[b.on]); return; }
    if (b.place || !b.text.trim()) return;
    ev.preventDefault();
    /* Half a word with the list open: the person can still choose. */
    if (!b.open || exact(b.text)) settle(b); else if (!search(b.text).length) settle(b);
  } else if (ev.key === 'Escape') { if (b.open) { ev.preventDefault(); close(b); show(b); } else if (b.text) { ev.preventDefault(); clear(b); } }
});
/* The message can move the page. Wait until a press has ended, so the button under the finger still gets it. */
let pressing = false;
document.addEventListener('pointerdown', () => { pressing = true; }, true);
['pointerup', 'pointercancel'].forEach(x => document.addEventListener(x, () => { pressing = false; }, true));
const left = b => { if (pressing) return setTimeout(left, 80, b); const box = document.getElementById(b.id + '-box'); if (box && boxes[b.id] === b && !box.contains(document.activeElement)) settle(b); };
document.addEventListener('focusout', ev => { const b = boxOf(ev); if (b) setTimeout(left, 0, b); });
/* Keeps the keyboard in the box while a row is pressed. */
document.addEventListener('mousedown', ev => { if (ev.target.closest('[data-place]')) ev.preventDefault(); });
document.addEventListener('click', ev => {
  const o = ev.target.closest('[data-place]'), c = ev.target.closest('[data-place-clear]'), x = ev.target.closest('[data-place-outside]'), n = ev.target.closest('[data-place-near]');
  if (o) { const b = boxes[o.dataset.place]; pick(b, b.rows[o.dataset.i]); document.getElementById(b.id)?.focus({ preventScroll: true }); }
  if (c) { clear(boxes[c.dataset.placeClear]); document.getElementById(c.dataset.placeClear)?.focus(); }
  if (n) { const b = boxes[n.dataset.placeNear]; pick(b, CITIES.find(r => r.name === n.dataset.name)); document.getElementById(b.id)?.focus({ preventScroll: true }); }
  if (x) { const b = boxes[x.dataset.placeOutside], own = !b.place && !search(b.text).length && /^[^\d@]{3,}$/.test(b.text.trim()); if (own) goOutside(b); else { clear(b); b.note = `<p>${rich(AREA)}</p>`; show(b); } }
});
window.PLACE = { html, find, county, label, ready, search, outsideNote, reset: id => { delete boxes[id]; }, get: id => boxes[id]?.place || null };
});
