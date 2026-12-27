/* The town you walk through. See docs/CONTRACT.md, part 11.
   Part 1, WALK, is only numbers: where a person can stand, and the way along the roads. It has no page, so the tests run it in Node.
   Part 2 is the page. The buildings are ordinary links. The person is a small picture that CSS moves. */
(root => {
const { TILE, roads, square, solid, buildings, width } = root.TOWN, px = r => r.map(v => v * TILE);
const SPEED = 240, LONGEST = 5.3, REACH = 48, HALF = 24;
/* Where the middle of the person can be: [left, top, right, bottom]. */
const zones = [
  ...roads.map(px).map(([x, y, w, h]) => w > h ? [HALF, y + 18, width - 40, y + 62] : [x + 18, y - TILE, x + w - 18, y + h + TILE]),
  ...[px(square)].map(([x, y, w, h]) => [x + 18, y - TILE, x + w - 18, y + h + TILE]),
  ...buildings.map(b => [b.door.x - 16, b.door.y + 14, b.door.x + 16, b.door.y + 60])
];
const blocked = solid.map(([x, y, w, h]) => [x - 14, y - 16, x + w + 14, y + h + 14]);
const within = ([l, t, r, b], x, y) => x >= l && x <= r && y >= t && y <= b;
const free = (x, y) => zones.some(z => within(z, x, y)) && !blocked.some(z => x > z[0] && x < z[2] && y > z[1] && y < z[3]);
const clear = (a, b) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 6) || 1; for (let i = 0; i <= n; i++) if (!free(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false; return true; };
/* In front of a door */
const spot = b => ({ x: b.door.x, y: b.door.y + 18 });
const nearest = p => {
  if (free(p.x, p.y)) return p;
  let best = null, least = Infinity;
  const look = (x, y) => { const d = Math.hypot(x - p.x, y - p.y); if (d < least && free(x, y)) { best = { x, y }; least = d; } };
  zones.forEach(([l, t, r, b]) => { for (let x = l; x <= r; x += 12) for (let y = t; y <= b; y += 6) look(x, y); look(Math.min(r, Math.max(l, p.x)), Math.min(b, Math.max(t, p.y))); });
  return best;
};
/* The middle of every road, and the two ways through the square, between the fountain and the gardens. */
const flat = roads.filter(r => r[2] > r[3]).map(r => (r[1] + r[3] / 2) * TILE), upright = [...roads.filter(r => r[2] < r[3]).map(r => (r[0] + r[2] / 2) * TILE), (solid[0][0] + solid[0][2] + solid[2][0]) / 2, (solid[2][0] + solid[2][2] + solid[1][0]) / 2];
/* The best way from a to b. It uses only straight lines, left, right, up and down, and prefers the middle of the road and few turns. */
const route = (from, to) => {
  const a = nearest(from), b = nearest(to), xs = [...new Set([...upright, a.x, b.x])].sort((x, y) => x - y), ys = [...new Set([...flat, a.y, b.y])].sort((x, y) => x - y);
  const key = (i, j, d) => i + ',' + j + ',' + d, start = [xs.indexOf(a.x), ys.indexOf(a.y)], end = [xs.indexOf(b.x), ys.indexOf(b.y)], cost = new Map(), before = new Map(), open = [[0, ...start, '']], done = new Set();
  while (open.length) {
    open.sort((x, y) => y[0] - x[0]); const [c, i, j, d] = open.pop(), k = key(i, j, d); if (done.has(k)) continue; done.add(k);
    if (i === end[0] && j === end[1]) { const way = []; for (let at = k; at; at = before.get(at)) { const [x, y] = at.split(','); way.unshift({ x: xs[x], y: ys[y] }); } return way.filter((p, n) => !n || n === way.length - 1 || !(way[n - 1].x === p.x && p.x === way[n + 1].x) && !(way[n - 1].y === p.y && p.y === way[n + 1].y)); }
    [[1, 0, 'h'], [-1, 0, 'h'], [0, 1, 'v'], [0, -1, 'v']].forEach(([x, y, turn]) => {
      const p = i + x, q = j + y; if (p < 0 || q < 0 || p >= xs.length || q >= ys.length || !clear({ x: xs[i], y: ys[j] }, { x: xs[p], y: ys[q] })) return;
      const middle = turn === 'h' ? flat.includes(ys[j]) : upright.includes(xs[i]), next = c + (Math.abs(xs[p] - xs[i]) + Math.abs(ys[q] - ys[j])) * (middle ? 1 : 2) + (d && d !== turn ? 24 : 0), to = key(p, q, turn);
      if (next < (cost.get(to) ?? Infinity)) { cost.set(to, next); before.set(to, k); open.push([next, p, q, turn]); }
    });
  }
  return [a];
};
const length = way => way.reduce((n, p, i) => i ? n + Math.hypot(p.x - way[i - 1].x, p.y - way[i - 1].y) : 0, 0);
/* A long walk goes faster, so no walk takes more than 5.5 seconds. */
const speed = way => Math.max(SPEED, length(way) / LONGEST);
/* The door that the person can open from here. It is measured from the head, because that is the side of the door. */
const near = p => buildings.map(b => [Math.hypot(b.door.x - p.x, b.door.y - (p.y - HALF)), b]).filter(([d]) => d <= REACH).sort((a, b) => a[0] - b[0])[0]?.[1] || null;
/* With reduced motion an arrow key goes to the next door in that direction. The middle of the square is a stop too. */
const jump = (p, x, y) => {
  const stops = [...buildings.map(spot), { x: buildings[0].door.x, y: flat[1] }];
  return stops.map(s => ({ s, ahead: (s.x - p.x) * x + (s.y - p.y) * y, side: Math.abs((s.x - p.x) * y) + Math.abs((s.y - p.y) * x) })).filter(o => o.ahead > 20 && o.side < (x ? 60 : 420)).sort((a, b) => a.ahead + a.side - b.ahead - b.side)[0]?.s || p;
};
root.WALK = { SPEED, free, clear, spot, nearest, route, length, speed, near, jump };
})(typeof window === 'undefined' ? globalThis : window);

if (typeof document !== 'undefined') Imminent.run(() => {
'use strict';
const { t, esc, URLS } = U, $ = id => document.getElementById(id), main = $('main'), search = new URLSearchParams(location.search);
const hash = () => { const h = U.hash(); return h === 'main' ? null : h; };
const calm = U.calm;

/* ---------- The picture of the town ---------- */
const lamp = (b, side, banner) => `<img class="lamp is-${side}" src="assets/town/${banner ? 'lamp-banner' : 'lamp'}.png" alt="" width="66" height="108">`;
/* First a lamp at the left, then one at the right, then the banners when every step of the building is done. */
const lights = b => { const n = Math.min(3, Math.ceil(ROOMS.stamps(b) / b.quests.length * 3)); return n ? lamp(b, 'left', n > 2) + (n > 1 ? lamp(b, 'right', n > 2) : '') : ''; };
/* The link has its own label, because the name on the screen is hidden while its building is almost out of view. */
const house = (b, p, inside) => {
  const n = p?.at(b) || 0, dim = p && !n && b.id !== 'welcome' && !(b.quests.length && ROOMS.stamps(b)), { w, h, top } = b.opening;
  return `<li class="spot ${dim ? 'is-dim' : ''} ${p?.next === b ? 'is-today' : ''}" data-id="${b.id}" style="left:${b.tile.x * TOWN.TILE}px;top:${b.tile.y * TOWN.TILE}px;z-index:${b.door.y}">${inside ? '<div class="place-link">' : `<a class="place-link" id="go-${b.id}" href="#${b.id}" aria-label="${n ? n + ' ' : ''}${esc(TOWN.label(b))}">`}<img class="place-pic" src="assets/town/building-${b.id}.png" alt="" width="336" height="240"><i class="place-door" style="width:${w}px;height:${h}px;top:${top}px"></i><span class="place-name">${n ? `<b class="number">${n}</b> ` : ''}<span>${ROOMS.name(b)}</span></span>${inside ? '</div>' : '</a>'}${lights(b)}</li>`;
};
const G = TOWN.ground;
const world = (p, inside = '') => `<div class="world" id="world"><img class="ground" src="assets/town/ground.png" alt="" width="${G.width}" height="${G.height}" style="left:${G.x}px;top:${G.y}px"><ul class="places">${TOWN.buildings.map(b => house(b, p, inside)).join('')}</ul>${inside || `<i class="goal" id="goal" hidden></i><i class="you" id="you"></i><a class="enter" id="enter" hidden>${t('Enter')}</a>`}</div>`;
/* The small map: the roads, the nine buildings and the person as a dot. A tap walks to the nearest building.
   It repeats what the buildings and “Go to” already offer, so the keyboard and screen readers skip it. */
const EDGE = { x: -40, y: -60, w: 1664, h: 1100 };
const map = p => `<div class="town-map" id="town-map" aria-hidden="true"><svg viewBox="${EDGE.x} ${EDGE.y} ${EDGE.w} ${EDGE.h}">${[...TOWN.roads, TOWN.square].map(([x, y, w, h]) => `<rect class="map-road" x="${x * TOWN.TILE}" y="${y * TOWN.TILE}" width="${w * TOWN.TILE}" height="${h * TOWN.TILE}"/>`).join('')}${TOWN.buildings.map(b => `<image class="${p?.next === b ? 'is-today' : ''}" href="assets/town/building-${b.id}.png" x="${b.tile.x * TOWN.TILE}" y="${b.tile.y * TOWN.TILE}" width="336" height="240"/>`).join('')}${p?.next ? `<rect class="map-today" x="${p.next.tile.x * TOWN.TILE - 8}" y="${p.next.tile.y * TOWN.TILE - 8}" width="352" height="256" rx="20"/>` : ''}<circle class="map-you" id="map-you" r="54"/></svg></div>`;
const stage = () => {
  const p = ROOMS.plan();
  return `<section class="town" id="town" tabindex="-1" aria-labelledby="page-title"><h1 class="vh" id="page-title">${t('The Town')}</h1><div class="hud" id="hud">${ROOMS.top(p)}<div class="hud-side"><button type="button" class="town-button" id="go-to" data-do="town-list" aria-haspopup="dialog">${t('Go to')}</button>${ROOMS.toggle()}</div></div>
${world(p)}${map(p)}<p class="hint" id="hint">${matchMedia('(pointer:coarse)').matches ? t('Tap a building') : t('Arrow keys, or tap a building')}</p><p class="vh" id="town-says" role="status"></p>
<dialog class="goto" id="goto" aria-labelledby="goto-title"><div class="goto-head"><h2 id="goto-title">${t('Go to')}</h2><button type="button" class="goto-close" data-do="town-list-close" aria-label="${t('Close')}"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div><ul>${TOWN.buildings.map(b => `<li><button type="button" data-do="town-walk" data-value="${b.id}"><img src="assets/town/building-${b.id}.png" alt="" width="112" height="80"><span>${ROOMS.name(b)}</span>${p?.at(b) ? `<b class="number">${p.at(b)}</b>` : ''}</button></li>`).join('')}</ul></dialog></section>`;
};

/* ---------- Walking ---------- */
let you = { x: 0, y: 0 }, face = 0, way = [], pace = 0, goal = null, arrived = null, door = null, told = null, frame = 0, last = 0, cam = null, look = null, size = { w: 0, h: 0, top: 0, bottom: 0 }, hint = 0, names = [], zoom = 1;
const keys = new Map(), ROW = { down: 0, left: 1, right: 2, up: 3 };
const measure = () => {
  const el = $('town'); if (!el) return;
  el.style.setProperty('--town-top', Math.round(el.getBoundingClientRect().top + scrollY) + 'px');
  const hud = $('hud'), bottomOf = e => e.getBoundingClientRect().bottom - el.getBoundingClientRect().top, end = () => bottomOf(hud.matches('.is-tight') ? $('hud-today') || hud.firstElementChild : hud.firstElementChild);
  /* A small phone with large letters: only “Today” stays at the top. The other buttons go to the bottom, in the place of the small map, so none of them covers a name. */
  if (hud) { hud.classList.remove('is-tight'); hud.classList.toggle('is-tight', matchMedia('(max-width:760px)').matches && end() > el.clientHeight * .25); }
  const box = el.getBoundingClientRect(), map = $('town-map')?.getBoundingClientRect(), small = map?.width ? map : { top: Infinity, width: 0 }, low = hud?.matches('.is-tight') ? $('view').getBoundingClientRect().top : Infinity;
  /* On a wide screen the pictures are drawn at 2 times their size, not 3, so more of the town fits. The numbers of the town stay the same. */
  zoom = matchMedia('(min-width:1200px)').matches ? 2 / 3 : 1; const beside = (size.w = el.clientWidth) / 2 - TOWN.width * zoom / 2 > small.width + 24;
  /* On a computer the buttons are in a bar. The names need 30 under it. With empty grass beside the town, the hint and the small map stand there, and nothing needs room at the bottom. */
  const bar = hud && matchMedia('(min-width:761px)').matches; $('hint')?.classList.toggle('is-beside', beside);
  size = { w: size.w, h: el.clientHeight, top: bar ? bottomOf(hud) + 30 : hud ? end() + 36 : 40, bottom: beside ? -24 : box.bottom - Math.min(small.top, low, box.bottom - 48) + 12 };
  names = TOWN.buildings.map(b => { const name = document.querySelector(`.spot[data-id=${b.id}] .place-name`); return { el: name, b, wide: name.offsetWidth, high: name.offsetHeight }; });
};
/* The camera is in the numbers of the town. It keeps the person in the middle and stops at the edges of the town. Above and below there is room for the buttons. */
const eye = () => {
  const at = look || you, one = (v, from, to, of) => to - from <= of ? (from + to - of) / 2 : Math.min(to - of, Math.max(from, v - of / 2));
  /* The name over a door is 280 above the person. On a low screen the person stands lower, so that the name stays under the buttons at the top, but never under the ones at the bottom. */
  const low = (Math.min(Math.max(size.top + 280 * zoom, size.h / 2), size.h - size.bottom - 30) - size.h / 2) / zoom;
  return { x: one(at.x, -40, 1624, size.w / zoom), y: one(at.y - low, -size.top / zoom, TOWN.height + 8 + size.bottom / zoom, size.h / zoom) };
};
const paint = now => {
  const moving = way.length || keys.size && !calm(), el = $('you'); if (!el) return;
  /* Whole pixels of the screen, so the pictures stay sharp. */
  const px = v => Math.round(v * zoom) / zoom;
  el.style.transform = `translate(${px(you.x - 24)}px,${px(you.y - 24)}px)`; el.style.zIndex = Math.round(you.y + 24);
  el.style.backgroundPosition = `${-48 * (moving ? Math.floor(now / 125) % 4 : 0)}px ${-48 * face}px`;
  $('world').style.transform = `translate(${-Math.round(cam.x * zoom)}px,${-Math.round(cam.y * zoom)}px) scale(${zoom})`; $('world').style.setProperty('--back', 1 / zoom);
  $('map-you').setAttribute('cx', you.x); $('map-you').setAttribute('cy', you.y);
  /* A name stays in view while a part of its building is in view: under the buttons, and inside the left and right edge. */
  names.forEach(({ el, b, wide, high }) => {
    const half = 168 * zoom, middle = (b.tile.x * TOWN.TILE - cam.x) * zoom + half, slack = Math.max(0, half - wide / 2), up = (b.tile.y * TOWN.TILE - cam.y + 22) * zoom - high;
    const x = Math.min(slack, Math.max(-slack, middle < size.w / 2 ? Math.max(0, wide / 2 + 10 - middle) : Math.min(0, size.w - 10 - wide / 2 - middle))), need = Math.max(0, size.top - 28 - up), y = Math.min(170 * zoom, need);
    /* The building is almost out of view: no name is better than half a name under a button. */
    el.style.visibility = need > 170 * zoom ? 'hidden' : '';
    el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
  });
};
/* The door next to the person: it glows, and “Enter” shows. The words for a screen reader wait until the person stands still. */
const atDoor = () => {
  const b = WALK.near(you), chip = $('enter');
  if (b !== door) {
    document.querySelector('.spot.is-near')?.classList.remove('is-near'); door = b;
    if (chip.hidden === !!b) { if (!b && document.activeElement === chip) $('town').focus({ preventScroll: true }); chip.hidden = !b; }
    if (b) { document.querySelector(`.spot[data-id=${b.id}]`).classList.add('is-near'); chip.href = '#' + b.id; chip.setAttribute('aria-label', `${t('Enter')}: ${TOWN.label(b)}`); chip.style.left = b.door.x + 36 + 'px'; chip.style.top = b.door.y - 2 + 'px'; }
  }
  if (!way.length && !keys.size && told !== b) { told = b; $('town-says').textContent = b ? t('Press Enter to go in: {building}', { building: TOWN.label(b) }) : ''; }
};
const step = now => {
  frame = 0; if (!$('you')) return;
  const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
  if (keys.size) {
    let x = 0, y = 0; keys.forEach(k => { x += k[0]; y += k[1]; }); x = Math.sign(x); y = Math.sign(y);
    const d = WALK.SPEED * dt / (x && y ? Math.SQRT2 : 1);
    const { x: a, y: b } = you;
    if (x && WALK.free(a + x * d, b)) you.x += x * d;
    if (y && WALK.free(you.x, b + y * d)) you.y += y * d;
    /* Stopped by a corner: go around it. */
    if (you.x === a && you.y === b && !(x && y)) { const side = [1, -1].find(s => [8, 16, 24].some(k => x ? WALK.free(a + x * 8, b + s * k) && WALK.free(a, b + s * k) : WALK.free(a + s * k, b + y * 8) && WALK.free(a + s * k, b))) || 0; if (x) you.y += side * d; else you.x += side * d; if (!WALK.free(you.x, you.y)) you = { x: a, y: b }; }
    if (x || y) face = y ? y > 0 ? ROW.down : ROW.up : x > 0 ? ROW.right : ROW.left;
  } else if (way.length) {
    let left = pace * dt;
    while (left > 0 && way.length) {
      const p = way[0], dx = p.x - you.x, dy = p.y - you.y, d = Math.hypot(dx, dy); if (d) face = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? ROW.right : ROW.left : dy > 0 ? ROW.down : ROW.up;
      if (d <= left) { you = { ...p }; way.shift(); left -= d; } else { you.x += dx / d * left; you.y += dy / d * left; left = 0; }
    }
    if (!way.length) stand();
  }
  const to = eye(), pull = calm() ? 1 : Math.min(1, dt * 9); cam.x += (to.x - cam.x) * pull; cam.y += (to.y - cam.y) * pull;
  const rest = Math.abs(to.x - cam.x) + Math.abs(to.y - cam.y) < .6; if (rest) cam = to;
  atDoor(); paint(now);
  if (way.length || keys.size || !rest) wake();
};
const wake = () => { if (!frame) { if (!way.length && !keys.size) last = 0; frame = requestAnimationFrame(step); } };
const stand = () => { way = []; $('goal').hidden = true; const then = arrived; goal = arrived = null; if (then) then(); };
const place = p => { you = { ...p }; look = null; atDoor(); wake(); };
/* Walks to a place. With reduced motion the person is there at once. */
const walk = (p, then = null, to = null) => {
  look = null; keys.clear(); arrived = then; goal = to; told = null;
  const path = WALK.route(you, p), end = path.at(-1);
  if (calm()) { you = { ...end }; stand(); return place(you); }
  way = path.slice(1); pace = WALK.speed(path); if (!way.length) { stand(); return wake(); }
  const mark = $('goal'); mark.hidden = !!to; mark.style.left = end.x + 'px'; mark.style.top = end.y + 'px'; wake();
};
const visit = (b, focus) => walk(WALK.spot(b), () => { face = ROW.up; atDoor(); if (focus) $('enter').focus({ preventScroll: true }); }, b);
const fadeHint = () => { clearTimeout(hint); hint = setTimeout(() => $('hint')?.classList.add('is-gone'), 5000); };

U.act['town-list'] = () => $('goto').showModal();
U.act['town-list-close'] = () => $('goto').close();
U.act['town-walk'] = b => { $('goto').close(); visit(TOWN.get(b.dataset.value), true); };
U.act['town-view'] = () => { U.listView(!U.listView()); show(); $('view').focus({ preventScroll: true }); };

/* ---------- Mouse, touch and keys ---------- */
main.addEventListener('click', ev => {
  if (mode !== 'town' || ev.target.closest('.hud,.goto')) return;
  const small = ev.target.closest('.town-map');
  if (small) {
    const box = small.firstElementChild.getBoundingClientRect(), x = EDGE.x + (ev.clientX - box.left) / box.width * EDGE.w, y = EDGE.y + (ev.clientY - box.top) / box.height * EDGE.h, far = b => Math.hypot(b.tile.x * TOWN.TILE + 168 - x, b.tile.y * TOWN.TILE + 120 - y);
    $('town').focus({ preventScroll: true }); return visit([...TOWN.buildings].sort((a, b) => far(a) - far(b))[0]);
  }
  const a = ev.target.closest('.place-link'), plain = !(ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey);
  if (a) {
    /* Enter on a building goes in. So does a tap when the person already stands there, or a second tap on the way. Any other tap starts the walk. */
    const b = TOWN.get(a.hash.slice(1)); if (!plain || !ev.detail || door === b && !way.length || goal === b) return;
    ev.preventDefault(); $('town').focus({ preventScroll: true }); return visit(b);
  }
  if (ev.target.closest('.enter')) return;
  const box = $('world').getBoundingClientRect(); $('town').focus({ preventScroll: true }); walk({ x: (ev.clientX - box.left) / zoom, y: (ev.clientY - box.top) / zoom });
});
/* Tab to a building: the camera shows it. The person stays. */
main.addEventListener('focusin', ev => { if (mode !== 'town') return; const a = ev.target.closest('.place-link'), b = a?.matches(':focus-visible') && TOWN.get(a.hash.slice(1)); look = b ? { x: b.door.x, y: b.door.y - 100 } : null; wake(); });
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] };
addEventListener('keydown', ev => {
  if (ev.defaultPrevented || ev.ctrlKey || ev.metaKey || ev.altKey || document.querySelector('dialog[open]') || ev.target.closest?.('input,textarea,select')) return;
  if (mode === 'room') { if (ev.key === 'Escape') { ev.preventDefault(); if (!ROOMS.hush()) leave(); } return; }
  if (mode !== 'town') return;
  const k = ARROWS[ev.code] || ARROWS[ev.key];
  if (k) {
    ev.preventDefault(); const el = document.activeElement; if (el !== $('town')) $('town').focus({ preventScroll: true });
    look = null; way = []; goal = arrived = null; $('goal').hidden = true;
    if (calm()) { if (!ev.repeat) { face = k[0] ? k[0] > 0 ? ROW.right : ROW.left : k[1] > 0 ? ROW.down : ROW.up; told = null; place(WALK.jump(you, ...k)); } return; }
    keys.set(ev.code || ev.key, k); wake();
  } else if (['Enter', ' '].includes(ev.key) && door && !ev.repeat && !document.activeElement.closest('a,button')) { ev.preventDefault(); location.hash = door.id; }
});
addEventListener('keyup', ev => { if (keys.delete(ev.code || ev.key) || keys.delete(ev.key)) wake(); });
addEventListener('blur', () => { keys.clear(); });
addEventListener('resize', () => { if (mode === 'town') { measure(); cam = eye(); wake(); } });

/* ---------- The town, a room or the list ---------- */
/* finished: the step that was done just now. The task page sends it once, and Imi says something about it in that room. */
let mode = '', inside = null, finished = search.get('done') || '';
let TITLE = document.title;
const view = () => mode === 'room' ? ROOMS.room(inside) : mode === 'list' ? ROOMS.list() : mode === 'reveal' ? reveal() : stage();
const show = () => {
  const b = TOWN.get(hash() || ''), from = inside;
  way = []; keys.clear(); goal = arrived = door = told = look = null; clearTimeout(hint);
  mode = U.listView() ? 'list' : b ? 'room' : 'town'; inside = mode === 'room' ? b : null; if (inside) ROOMS.enter(b, finished); finished = ''; ROOMS.quiet();
  main.innerHTML = ''; document.body.dataset.town = mode; U.draw(); scrollTo(0, 0);
  document.title = inside ? TITLE.replace(/^[^|]+(?= \|)/, () => TOWN.label(b)) : TITLE;
  if (mode === 'room') ROOMS.entered();
  if (mode === 'list' && b) { $(b.id).scrollIntoView(); $('name-' + b.id).focus({ preventScroll: true }); }
  if (mode === 'town') { measure(); if (from) $('town').focus({ preventScroll: true }); fadeHint(); you = WALK.spot(TOWN.get(ROOMS.tab().at) || TOWN.get('welcome')); face = ROW.down; cam = eye(); atDoor(); paint(0); }
};
const leave = () => { history.pushState(null, '', location.pathname); show(); };
main.addEventListener('click', ev => { if (ev.target.closest('#leave') && !(ev.ctrlKey || ev.metaKey || ev.shiftKey)) { ev.preventDefault(); leave(); } });
const moved = () => { if (hash() === null || mode === 'reveal' || !mode) return; const b = TOWN.get(hash()) || null; if (mode === 'list' ? b : b !== inside) show(); };
addEventListener('hashchange', moved); addEventListener('popstate', moved);

/* ---------- The plan reveal ----------
   The whole town is on the screen. The way goes from the Welcome Hall to each building of the plan, and each one lights up with its number. Then My Plan opens. */
const stops = p => TOWN.buildings.map(b => ({ b, n: p.at(b) })).filter(s => s.n).sort((x, y) => x.n - y.n);
let gone = false;
const toPlan = () => { if (!gone) { gone = true; location.replace(URLS.plan); } };
const reveal = () => {
  const p = ROOMS.plan(), who = ANSWERS.get().name; let from = WALK.spot(TOWN.get('welcome'));
  const legs = stops(p).map(({ b }, i) => { const to = WALK.spot(b), d = 'M' + WALK.route(from, to).map(q => `${q.x} ${q.y}`).join('L'); from = to; return `<mask id="leg-${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="1100"><path class="leg-mask" d="${d}" pathLength="1"/></mask><path class="leg" d="${d}" mask="url(#leg-${i})"/>`; });
  return `<section class="town is-reveal" id="town" tabindex="-1" aria-labelledby="page-title"><div class="reveal-says"><img src="assets/town/imi-face.png" alt="" width="72" height="72"><h1 id="page-title">${who ? t('Thanks, {name}. Give me a moment. I’m walking your plan through town.', { name: esc(who) }) : t('Thanks. Give me a moment. I’m walking your plan through town.')}</h1><button type="button" class="town-button" id="skip" data-do="town-plan">${t('Skip')}</button></div>
<div class="reveal-map" id="reveal-map">${world(p, `<svg class="legs" viewBox="0 0 1600 1100" width="1600" height="1100" aria-hidden="true">${legs.join('')}</svg>`)}</div><ol class="reveal-list">${stops(p).map(({ n }) => `<li><b class="number">${n}</b><span>${ROOMS.title(p.list[n - 1])}</span></li>`).join('')}</ol></section>`;
};
U.act['town-plan'] = toPlan;
const play = () => {
  const el = $('town'), map = $('reveal-map'); measure(); document.querySelector('.spot[data-id=welcome]').classList.add('is-start');
  /* A small screen with large letters has no room for the list: the map matters more. */
  if (map.clientHeight < 200) el.querySelector('.reveal-list').hidden = true;
  const w = map.clientWidth, h = map.clientHeight, k = Math.min(w / 1680, h / 1110);
  $('world').style.transform = `translate(${(w - 1584 * k) / 2}px,${(h - 1000 * k) / 2 + 8 * k}px) scale(${k})`; el.style.setProperty('--back', 1 / k);
  const list = stops(ROOMS.plan()), one = Math.min(900, 3600 / list.length), rows = el.querySelectorAll('.reveal-list li');
  list.forEach(({ b }, i) => {
    document.querySelectorAll('.leg-mask')[i].animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: one, delay: 500 + i * one, fill: 'forwards', easing: 'linear' });
    setTimeout(() => { document.querySelector(`.spot[data-id=${b.id}]`).classList.add('is-lit'); rows[i].classList.add('is-lit'); }, 500 + (i + 1) * one);
  });
  setTimeout(toPlan, 500 + list.length * one + 900);
  $('skip').focus({ preventScroll: true }); el.addEventListener('click', toPlan); addEventListener('keydown', ev => { if (ev.key === 'Escape') toPlan(); });
};

const wantsReveal = search.has('reveal');
if (wantsReveal && (calm() || U.listView() || !ANSWERS.done() || !ROOMS.plan().list.length)) return toPlan();
mode = wantsReveal ? 'reveal' : 'town'; document.body.dataset.town = mode;
U.start(view); TITLE = document.title;
if (wantsReveal) play();
else {
  const b = TOWN.get(search.get('walk') || ''); if (location.search) history.replaceState(null, '', location.pathname + location.hash);
  if (b && U.listView()) history.replaceState(null, '', '#' + b.id);
  show(); if (b && mode === 'town') setTimeout(() => { if (mode === 'town' && !way.length && !keys.size) visit(b, true); }, 350);
}
/* The words load with their own letters, which can change the height of the line at the top. */
document.fonts?.ready.then(() => { if (mode === 'town') { measure(); cam = eye(); wake(); } });
});
