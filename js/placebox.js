/* The place box: a text box that suggests cities, counties and ZIP codes from js/areas.js while the person types.
   It follows the W3C combobox pattern (list autocomplete), so a keyboard and a screen reader can use it.
   html: PLACE.html('near', { place, hint, onPick }). onPick(place) runs after a choice, onPick(null, true) after “Clear place”. A place is { kind, name, lat, lon }. Nothing is sent anywhere. */
Imminent.run(() => {
'use strict';
const { esc, t, rich } = U;
const KIND = { city: t('City'), county: t('County'), zip: t('ZIP code') };
/* Same length as the original text, so we know which letters to show in bold. */
const flat = s => [...s.toLowerCase()].map(c => c.normalize('NFD')[0]).map(c => /[a-z0-9]/.test(c) ? c : ' ').join('');
const tidy = s => flat(s).replace(/\s+/g, ' ').trim();
const row = (kind, name, [lat, lon]) => ({ kind, name, lat, lon, key: flat(name) });
const ALL = [
  ...Object.entries(DATA.cities).map(([n, at]) => row('city', n, at)),
  ...Object.entries(DATA.counties).map(([n, at]) => row('county', n + ' County', at)),
  ...Object.entries(DATA.zips).map(([n, at]) => row('zip', n, at))
];
const MOST = { city: 5, county: 2, zip: 5 };
const label = p => p.kind === 'zip' ? p.name : `${p.name}, CA`;
/* 0: exactly the same. 1: starts with it. 2: a later word starts with it. */
const rank = (r, q) => { const k = r.key.trim(), full = `${k} ca`; return k === q || full === q ? 0 : full.startsWith(q) ? 1 : ` ${k}`.includes(` ${q}`) ? 2 : 9; };
const search = text => {
  const q = tidy(text), digits = /^\d+$/.test(q); if (q.length < (digits ? 2 : 1)) return [];
  const found = ALL.map(r => ({ r, n: rank(r, q) })).filter(x => x.n < 9).sort((a, b) => a.n - b.n), left = { ...MOST };
  return found.filter(x => left[x.r.kind]-- > 0).slice(0, 8).map(x => x.r);
};
const place = r => ({ kind: r.kind, name: r.name, lat: r.lat, lon: r.lon });
/* A saved place, or text that an earlier version saved ("Yolo County, CA"), as a place we know. */
const find = x => { const text = typeof x === 'string' ? x : x?.name || '', hit = search(text)[0]; return hit && rank(hit, tidy(text)) === 0 && (typeof x === 'string' || hit.kind === x.kind) ? place(hit) : null; };
/* The county, if we know it for sure. A ZIP code gives no county. */
const county = p => !p ? '' : p.kind === 'county' ? p.name.replace(/ County$/, '') : p.kind === 'city' ? Object.keys(DATA.cityCounty).find(c => DATA.cityCounty[c].includes(p.name)) || '' : '';

const AREA = 'Imminent covers Sacramento, Yolo, Placer, El Dorado, Sutter and Yuba counties. For other places, call [2-1-1](tel:211) or [search Findhelp](https://www.findhelp.org).';
const boxes = {};
const note = b => b.error ? `<p class="problem" role="alert">${b.error}</p>` : b.note ? `<div class="place-note">${b.note}</div>` : '';
const options = b => b.rows.map((r, i) => { const q = tidy(b.text), at = r.key.startsWith(q) ? 0 : r.key.indexOf(' ' + q) + 1, name = label(r), n = Math.min(q.length, name.length - at); return `<li role="option" id="${b.id}-${i}" aria-selected="${i === b.on}" data-place="${b.id}" data-i="${i}"><span>${esc(name.slice(0, at))}<b>${esc(name.slice(at, at + n))}</b>${esc(name.slice(at + n))}</span><small>${KIND[r.kind]}</small></li>`; }).join('');
/* need: the words of the error when there is text but no choice. outside: shows “I don’t live in this area”. */
const html = (id, { place: chosen = null, hint = '', need = t('Choose a place from the list.'), outside = false, onPick = () => {} } = {}) => {
  const old = boxes[id], b = boxes[id] = old && old.live ? Object.assign(old, { onPick, need }) : { id, text: chosen ? label(chosen) : '', place: chosen, rows: [], on: -1, open: false, note: '', error: '', onPick, need, live: true };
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
  const digits = b.text.replace(/\D/g, ''), zip = /^\s*\d{5}\s*$/.test(b.text); b.error = b.note = '';
  b.rows = search(b.text); b.open = b.rows.length > 0; b.on = -1;
  if (!b.rows.length && zip) b.note = `<p>${rich('We don’t have ZIP code {zip} yet. Imminent covers Sacramento, Yolo, Placer, El Dorado, Sutter and Yuba counties. For other places, call [2-1-1](tel:211) or search Findhelp.', { zip: digits })}</p><p><a href="https://www.findhelp.org" target="_blank" rel="noopener noreferrer">${t('Search Findhelp')}<span class="vh"> ${t('(opens another website)')}</span></a></p>`;
  else if (!b.rows.length && tidy(b.text).length > (/^\s*\d/.test(b.text) ? 1 : 0)) b.note = `<p>${t('No match for “{text}”. Check the spelling, or try a ZIP code.', { text: esc(b.text.trim()) })}</p>`;
  show(b); document.getElementById(b.id + '-count').textContent = b.open ? t('{n} suggestions. Use the up and down arrow keys, then Enter.', { n: b.rows.length }) : '';
};
/* Is there text that is not a choice? Then say so, and return false. A page asks this before it goes on.
   A ZIP code outside our area already has its own message, so the person can go on. */
const ready = id => { const b = boxes[id]; if (!b || b.place || !b.text.trim()) return true; const zip = b.note && /^\s*\d{5}\s*$/.test(b.text); if (!zip) { b.error = b.need; b.note = ''; } close(b); show(b); return !!zip; };

const boxOf = ev => { const id = ev.target.id; return ev.target.getAttribute?.('role') === 'combobox' ? boxes[id] : null; };
document.addEventListener('input', ev => {
  const b = boxOf(ev); if (!b) return;
  const had = b.place; b.text = ev.target.value; b.place = null; if (had) b.onPick(null, false); typed(b);
});
document.addEventListener('keydown', ev => {
  const b = boxOf(ev); if (!b || ev.isComposing) return;
  if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
    ev.preventDefault(); if (!b.open) { if (b.place) return; b.rows = search(b.text); b.open = b.rows.length > 0; if (!b.open) return; }
    const n = b.rows.length; b.on = ev.key === 'ArrowDown' ? (b.on + 1) % n : (b.on <= 0 ? n : b.on) - 1; show(b);
  } else if (ev.key === 'Enter') {
    if (b.open && b.on >= 0) { ev.preventDefault(); pick(b, b.rows[b.on]); return; }
    if (b.place || !b.text.trim()) return;
    ev.preventDefault(); const same = search(b.text)[0]; if (same && rank(same, tidy(b.text)) === 0) pick(b, same);
  } else if (ev.key === 'Escape') { if (b.open) { ev.preventDefault(); close(b); show(b); } else if (b.text) { ev.preventDefault(); clear(b); } }
});
/* The message can move the page. Wait until a press has ended, so the button under the finger still gets it. */
let pressing = false;
document.addEventListener('pointerdown', () => { pressing = true; }, true);
['pointerup', 'pointercancel'].forEach(x => document.addEventListener(x, () => { pressing = false; }, true));
const left = b => { if (pressing) return setTimeout(left, 80, b); const box = document.getElementById(b.id + '-box'); if (box && boxes[b.id] === b && !box.contains(document.activeElement)) ready(b.id); };
document.addEventListener('focusout', ev => { const b = boxOf(ev); if (b) setTimeout(left, 0, b); });
/* Keeps the keyboard in the box while a row is pressed. */
document.addEventListener('mousedown', ev => { if (ev.target.closest('[data-place]')) ev.preventDefault(); });
document.addEventListener('click', ev => {
  const o = ev.target.closest('[data-place]'), c = ev.target.closest('[data-place-clear]'), x = ev.target.closest('[data-place-outside]');
  if (o) { const b = boxes[o.dataset.place]; pick(b, b.rows[o.dataset.i]); document.getElementById(b.id)?.focus({ preventScroll: true }); }
  if (c) { clear(boxes[c.dataset.placeClear]); document.getElementById(c.dataset.placeClear)?.focus(); }
  if (x) { const b = boxes[x.dataset.placeOutside]; clear(b); b.note = `<p>${rich(AREA)}</p>`; show(b); }
});
window.PLACE = { html, find, county, label, ready, reset: id => { delete boxes[id]; }, get: id => boxes[id]?.place || null };
});
