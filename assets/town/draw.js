#!/usr/bin/env node
/* Draws every picture of the town, pixel by pixel, and saves them as PNG files in this folder.
   Run it with:  node assets/town/draw.js          (draw, save and check)
                 node assets/town/draw.js --check  (only check the saved files)
   It needs Node and nothing else. To change a colour, change it in the palette below and run it again.

   How to read this file
     1. Palette     every colour, from dark to light
     2. Canvas      a small grid of pixels with shapes: rect, poly, ellipse, map
     3. Parts       windows, doors, steps, trees and other things used more than once
     4. Buildings   5. People   6. Rooms   7. Ground, stamp and the Home picture
     8. PNG files and the check
   The light comes from the top left. So left and top edges are lighter, right and bottom edges are darker. */
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
require('../../data/town.js');                                     // where the roads, the doors and the square are: TOWN

/* ---------- 1. Palette ---------- */
const INK = '#12294f';                                             // every outline: deep blue, never black
const WHITE = '#ffffff';
const ROOF1 = ['#0f3f7d', '#1857a4', '#2566b5', '#4d8ad0'];        // each list: dark, normal, light, shine
const ROOF2 = ['#0b2f5f', '#103f7a', '#1b4e8d', '#3a6fae'];
const ROOF3 = ['#3a6ca9', '#4f86c6', '#6296d2', '#94bdea'];
const WALL = ['#a9bdd4', '#ccdaea', '#e8f0f8', '#ffffff'];
const STONE = ['#66788f', '#92a3b8', '#bccada', '#dde6ef'];
const SLATE = ['#34465f', '#4d6179', '#6b8099', '#90a3b9'];
const SKY = ['#6a9fd6', '#a1cdfb', '#c3e0fd', '#e9f4ff'];          // doors, awnings, pale things
const GLASS = ['#1d4f8c', '#3b78b8', '#6ba6df', '#d6ebff'];
const LEAF = ['#1f5c4b', '#32795d', '#539c77', '#8cc6a0'];         // green is for plants only
const HEART = ['#b64646', '#e0635d', '#f2958f'];                   // red is for the heart only
const GRASS = ['#b4d2bf', '#cbe0d1', '#dcebe0', '#e8f3ea'];
const PATH = ['#c3cfdd', '#dfe7f0', '#f3f6fa', '#ffffff'];
/* Skin and hair are the only warm colours. The check at the end allows them by name. */
const SKIN = { deep: ['#4e2f22', '#6d4431', '#87583f'], brown: ['#7d4e35', '#a06a49', '#b98260'], tan: ['#a8734f', '#cf9a72', '#e2b48d'], olive: ['#b98864', '#dcae88', '#ecc7a5'], light: ['#cf9b83', '#f0c8b0', '#fadccb'] };
const HAIR = { black: ['#17171f', '#2b2a35', '#474655'], brown: ['#3a261c', '#56392a', '#745040'], grey: ['#77828f', '#a3adb8', '#cbd3db'], white: ['#a9b4c0', '#d5dce3', '#f1f4f7'] };

/* ---------- 2. Canvas ---------- */
/* A colour is '#rrggbb', null (see-through) or a function (x, y) => colour, which gives a texture. */
class Canvas {
  constructor(w, h) { this.w = w; this.h = h; this.p = new Array(w * h).fill(null); }
  in(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  get(x, y) { return this.in(x, y) ? this.p[y * this.w + x] : null; }
  set(x, y, c) { if (this.in(x, y)) { const v = typeof c === 'function' ? c(x, y) : c; if (v !== undefined) this.p[y * this.w + x] = v; } return this; }
  rect(x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, c); return this; }
  /* A box with an outline. */
  box(x, y, w, h, c, line = INK) { return this.rect(x, y, w, h, line).rect(x + 1, y + 1, w - 2, h - 2, c); }
  dots(list, c) { list.forEach(([x, y]) => this.set(x, y, c)); return this; }
  line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) this.set(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
    return this;
  }
  poly(pts, c) {
    const ys = pts.map(p => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const hit = [];
      pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) hit.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); });
      hit.sort((a, b) => a - b);
      for (let k = 0; k + 1 < hit.length; k += 2) for (let x = Math.ceil(hit[k] - .01); x <= Math.floor(hit[k + 1] + .01); x++) this.set(x, y, c);
    }
    return this;
  }
  ellipse(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / (rx + .2)) ** 2 + ((y - cy) / (ry + .2)) ** 2 <= 1) this.set(x, y, c);
    return this;
  }
  /* A small drawing made of letters. `key` says which colour each letter is. A dot is see-through. */
  map(x, y, rows, key, flip) { rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = key[row[i]]; if (c) this.set(x + (flip ? row.length - 1 - i : i), y + j, c); } }); return this; }
  paste(o, dx, dy, flip) { for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { const c = o.get(flip ? o.w - 1 - x : x, y); if (c) this.set(dx + x, dy + y, c); } return this; }
  /* Puts a one-pixel outline around everything drawn so far. */
  outline(c = INK) {
    const add = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!this.get(x, y) && (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1))) add.push([x, y]);
    return this.dots(add, c);
  }
}
/* The same “random” number every time, so a new run gives the same picture. */
const chance = (x, y) => { let n = (x * 374761393 + y * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

/* ---------- 3. Parts ---------- */
/* Draws one thing on its own, gives it its own outline, and then puts it on the picture. */
const own = (c, draw) => { const o = new Canvas(c.w, c.h); draw(o); c.paste(o.outline(), 0, 0); };
/* Textures */
const shingle = (r, dark = 0) => (x, y) => {                       // roof: rows of short tiles
  const row = Math.floor(y / 4), at = y - row * 4, col = Math.floor((x + (row % 2) * 3) / 6), side = (x + (row % 2) * 3) % 6;
  if (at === 3) return r[0];
  if (side === 0 && at > 0) return r[0];
  const lift = chance(col, row) > .72 ? 1 : 0;
  return r[Math.max(0, Math.min(2, (at === 0 ? 2 : 1) + lift - dark))];
};
const ribs = (r, dark = 0) => (x, y) => r[Math.max(0, (x % 5 === 0 ? 0 : x % 5 === 1 ? 2 : 1) - (x % 5 === 1 ? dark : 0))];
const boards = (x, y) => y % 4 === 3 ? WALL[1] : WALL[3];          // white walls with thin lines
const bricks = (a, b, c = a) => (x, y) => { const row = Math.floor(y / 3); return y % 3 === 2 || (x + (row % 2) * 3) % 6 === 0 ? b : chance(Math.floor((x + (row % 2) * 3) / 6), row) > .8 ? c : a; };
const plain = WALL[3];

const gable = (c, cx, top, base, half, lift, r, tex = shingle) => { // roof seen from the front: two slopes that go back
  c.poly([[cx - half, base], [cx, top], [cx, top - lift], [cx - half, base - lift]], tex(r));
  c.poly([[cx, top], [cx + half, base], [cx + half, base - lift], [cx, top - lift]], tex(r, 1));
};
const hip = (c, x0, x1, y0, y1, inset, r) => {                     // roof seen from the side
  c.poly([[x0 + inset, y0], [x1 - inset, y0], [x1, y1], [x0, y1]], shingle(r));
  c.rect(x0 + inset, y0, x1 - x0 - inset * 2 + 1, 1, r[3]).rect(x0 + inset, y0 + 1, x1 - x0 - inset * 2 + 1, 1, r[2]);
  for (let y = y0; y < y1; y++) { const t = (y - y0) / (y1 - y0), l = Math.round(x0 + inset * (1 - t)), e = Math.round(x1 - inset * (1 - t)); c.set(l, y, r[3]).set(l + 1, y, r[2]).set(e, y, r[0]).set(e - 1, y, r[0]); }
  c.rect(x0, y1, x1 - x0 + 1, 1, r[3]).rect(x0, y1 + 1, x1 - x0 + 1, 1, INK);
};
const eaves = (c, x, y, w) => c.rect(x, y, w, 1, WALL[0]).rect(x, y + 1, w, 1, WALL[1]);   // the shadow a roof makes on the wall
const pane = (c, x, y, w, h) => {                                  // glass with a glint
  c.rect(x, y, w, h, GLASS[1]).rect(x, y, w, 1, GLASS[0]);
  for (let j = 1; j < h; j++) for (let i = 0; i < w; i++) { const d = (i + j) % 9; if (d === 3 || d === 4) c.set(x + i, y + j, GLASS[2]); }
  c.set(x, y + 1, GLASS[3]).set(x + 1, y + 1, GLASS[3]).set(x, y + 2, GLASS[3]);
};
const win = (c, x, y, w, h, { cross = true, sill = true, arch = false } = {}) => {
  c.rect(x, y, w, h, INK); pane(c, x + 1, y + 1, w - 2, h - 2);
  if (cross) { const mx = x + Math.floor((w - 1) / 2), my = y + Math.floor(h * .45); c.rect(mx, y + 1, w % 2 ? 1 : 2, h - 2, WALL[2]).rect(x + 1, my, w - 2, 1, WALL[2]); }
  if (arch) c.dots([[x, y], [x + w - 1, y]], WALL[3]).dots([[x + 1, y + 1], [x + w - 2, y + 1]], INK);
  if (sill) c.rect(x - 1, y + h, w + 2, 1, WALL[3]).rect(x - 1, y + h + 1, w + 2, 1, WALL[0]);
};
const porthole = (c, cx, cy, r) => {
  c.ellipse(cx, cy, r + 1, r + 1, WALL[1]).ellipse(cx, cy, r, r, INK).ellipse(cx, cy, r - 1, r - 1, (x, y) => { const d = x - cx + y - cy; return d > -r * .9 && d < -r * .3 ? GLASS[3] : d > r * .7 ? GLASS[0] : d > r * .2 && d < r * .55 ? GLASS[2] : GLASS[1]; });
};
const leafDoor = (c, x, y, w, h, side, glass) => {                 // one sky-blue door
  c.rect(x, y, w, h, SKY[1]).rect(x, y, 1, h, SKY[2]).rect(x + w - 1, y, 1, h, SKY[0]).rect(x, y, w, 1, SKY[0]);
  const top = Math.floor(h * (glass ? .62 : .4));
  if (glass) pane(c, x + 1, y + 2, w - 2, top); else c.rect(x + 1, y + 2, w - 2, top, SKY[0]).rect(x + 2, y + 3, w - 3, top - 1, SKY[2]);
  if (h - top > 6) c.rect(x + 1, y + top + 4, w - 2, h - top - 5, SKY[0]).rect(x + 2, y + top + 5, w - 3, h - top - 6, SKY[2]);
  c.rect(side < 0 ? x + w - 2 : x + 1, y + Math.floor(h * .52), 1, 2, INK);
};
const door = (c, cx2, y, w, h, { two = false, glass = false, frame = WALL[3] } = {}) => {   // cx2 = left + right pixel, so 111 is the middle
  const x = (cx2 - w + 1) / 2;
  c.rect(x - 2, y - 2, w + 4, h + 2, frame).rect(x - 2, y - 2, w + 4, 1, WALL[2]).rect(x - 1, y - 1, w + 2, h + 1, INK);
  if (two) { leafDoor(c, x, y, w / 2, h, -1, glass); leafDoor(c, x + w / 2, y, w / 2, h, 1, glass); c.rect(x + w / 2 - 1, y, 1, h, SKY[0]).rect(x + w / 2, y, 1, h, INK); }
  else leafDoor(c, x, y, w, h, 1, glass);
};
const steps = (c, cx2, y, w, n, grow = 4) => {                     // wide steps, light on top and grey in front
  for (let i = 0; i < n; i++) { const ww = w + grow * i, x = (cx2 - ww + 1) / 2, yy = y + i * 3; c.rect(x, yy, ww, 2, STONE[3]).rect(x, yy, ww, 1, WHITE).rect(x, yy + 2, ww, 1, STONE[1]).rect(x - 1, yy, 1, 3, INK).rect(x + ww, yy, 1, 3, INK).rect(x + ww - 1, yy, 1, 2, STONE[2]); }
};
const column = (c, x, y, w, h) => {
  c.rect(x - 1, y, w + 2, h, STONE[0]).rect(x, y, w, h, WALL[3]).rect(x + w - 2, y, 1, h, WALL[1]).rect(x + w - 1, y, 1, h, WALL[0]);
  if (w > 5) c.rect(x + 2, y, 1, h, WALL[1]);
  c.rect(x - 1, y, w + 2, 2, WALL[3]).rect(x - 1, y + 2, w + 2, 1, STONE[1]).rect(x - 1, y + h - 2, w + 2, 2, WALL[3]).rect(x - 1, y + h - 3, w + 2, 1, STONE[1]);
};
const leaves = (c, cx, cy, rx, ry) => c.ellipse(cx, cy, rx, ry, (x, y) => {   // a round clump, lit from the top left
  const d = (x - cx) / rx * .55 + (y - cy) / ry * .85 + (chance(x >> 1, y) - .5) * .12, mark = chance(x + y >> 1, y * 7) > .9 ? 1 : 0;   // a mark is one small leaf
  return LEAF[Math.min(3, (d < -.62 ? 3 : d < .1 ? 2 : d < .68 ? 1 : 0) + (rx > 5 ? mark : 0))];
});
const bush = (c, x, y, w, h = 7) => {                              // y is the ground line
  const n = Math.max(1, Math.round(w / 8));
  for (let i = 0; i < n; i++) leaves(c, x + w / n * (i + .5) - .5, y - h / 2 + (i % 2 ? .5 : 0), w / n / 2 + 1, h / 2 + (i % 2 ? 0 : .5));
};
const flowers = (c, list) => list.forEach(([x, y], i) => c.set(x, y, i % 2 ? SKY[1] : WHITE));
const pot = (to, x, y, w = 6, tall = 6) => own(to, c => { bush(c, x - 1, y - 3, w + 2, tall); c.rect(x, y - 4, w, 4, ROOF3[1]).rect(x, y - 4, w, 1, ROOF3[3]).rect(x + w - 1, y - 3, 1, 3, ROOF3[0]); });
const tree = (w = 24, h = 32) => {                                 // the trunk is slate blue: no brown anywhere
  const c = new Canvas(w, h), m = (w - 1) / 2;
  c.rect(Math.floor(m) - 1, h - 11, 4, 10, SLATE[1]).rect(Math.floor(m) - 1, h - 11, 1, 10, SLATE[3]).rect(Math.floor(m) + 2, h - 11, 1, 10, SLATE[0]).rect(Math.floor(m) - 2, h - 2, 6, 1, SLATE[1]);
  // seven clumps, from the bottom to the top
  [[-.15, .55, .24, .13], [.17, .55, .23, .13], [0, .6, .2, .11], [-.25, .42, .22, .14], [.26, .42, .21, .14], [0, .42, .27, .16], [-.12, .24, .25, .16], [.14, .25, .23, .15], [.02, .17, .2, .12]].forEach(([x, y, a, b]) => leaves(c, m + x * w, y * h, a * w, b * h));
  return c.outline();
};
const heart = (c, x, y, big = true) => c.map(x, y, big
  ? ['..rrr...rrr..', '.rhhrr.rrrrr.', 'rhhrrrrrrrrrd', 'rhrrrrrrrrrrd', 'rrrrrrrrrrrdd', '.rrrrrrrrrdd.', '..rrrrrrrdd..', '...rrrrrdd...', '....rrrdd....', '.....rdd.....', '......d......']
  : ['.rr.rr.', 'rhrrrrd', 'rrrrrrd', '.rrrrd.', '..rrd..', '...d...'], { r: HEART[1], h: HEART[2], d: HEART[0] });
const pennant = (c, x, y, h, len = 11) => {                        // a plain triangle on a pole. It is not a flag of any place
  c.rect(x, y, 1, h, STONE[1]).set(x, y, WHITE);
  for (let i = 0; i < 7; i++) c.rect(x + 1, y + 1 + i, Math.round(len * (1 - Math.abs(i - 3) / 3.6)), 1, i < 3 ? SKY[1] : i === 3 ? WHITE : ROOF3[1]);
};
const picket = (c, x0, x1, y) => { for (let x = x0; x <= x1; x++) { const k = (x - x0) % 4; if (k < 2) c.rect(x, y, 1, 10, k ? WALL[1] : WALL[3]); else c.rect(x, y + 3, 1, 1, WALL[2]).rect(x, y + 7, 1, 1, WALL[1]); if (k === 0) c.set(x, y - 1, WALL[3]); } };
const awning = (c, x, y, w, h, stripe, a, b) => {                  // striped cloth with a scalloped edge
  for (let i = 0; i < w; i++) {
    const s = Math.floor(i / stripe), r = s % 2 ? b : a, at = i % stripe;
    for (let j = 0; j < h; j++) c.set(x + i, y + j, j === 0 ? r[2] : at === stripe - 1 ? r[0] : r[1]);
    c.set(x + i, y + h - 1, r[0]);
    const drop = at === 0 || at === stripe - 1 ? 2 : 3;
    for (let j = 0; j < drop; j++) c.set(x + i, y + h + j, r[1]);
    c.set(x + i, y + h + drop, INK);
  }
};
const bubble = (c, x, y) => c.map(x, y, ['.wwwwwwwwwww.', 'wbbbbbbbbbbbw', 'wbbbbbbbbbbbw', 'wbbwbbwbbwbbw', 'wbbwbbwbbwbbw', 'wbbbbbbbbbbbw', 'wbbbbbbbbbbbw', '.wwwbbwwwwww.', '...wbw.......', '...ww........'], { w: WHITE, b: ROOF1[1] });
const cup = (c, x, y, key = { w: WHITE, s: SKY[1], d: WALL[1] }) => c.map(x, y, ['...s..s....', '..s..s.....', '...s..s....', 'wwwwwwwww..', 'wwwwwwwdwww', 'wwwwwwwdw.w', 'wwwwwwwdwww', '.wwwwwdw...', '..wwwww....', 'wwwwwwwww..'], key);
const scales = (c, x, y, k = ROOF1[1], l = ROOF3[1]) => c.map(x, y, ['...........k...........', '..........kkk..........', '...kkkkkkkkkkkkkkkkk...', '..k.k......k......k.k..', '..k.k......k......k.k..', '.k...k.....k.....k...k.', '.k...k.....k.....k...k.', 'lllllll....k....lllllll', '.lllll.....k.....lllll.', '...........k...........', '.........kkkkk.........', '........kkkkkkk........'], { k, l });
const gear = (c, x, y, k = ROOF1[1]) => c.map(x, y, ['....kkk....', '.kk.kkk.kk.', '.kkkkkkkkk.', '..kkkkkkk..', 'kkkk...kkkk', 'kkk.....kkk', 'kkkk...kkkk', '..kkkkkkk..', '.kkkkkkkkk.', '.kk.kkk.kk.', '....kkk....'], { k });
const cross = (c, x, y, s, r = ROOF1) => { const a = Math.round(s / 3), b = (s - a) / 2; c.rect(x + b, y, a, s, r[1]).rect(x, y + b, s, a, r[1]).rect(x + b, y, 1, b, r[3]).rect(x, y + b, b, 1, r[3]).rect(x + b, y, a, 1, r[3]).rect(x + b, y + s - 1, a, 1, r[0]).rect(x + b + a, y + b + a - 1, b, 1, r[0]).rect(x, y + b + a - 1, b, 1, r[0]); };
const clock = (c, cx, cy, r) => { c.ellipse(cx, cy, r, r, INK).ellipse(cx, cy, r - 1, r - 1, WHITE); c.dots([[cx, cy - r + 2], [cx, cy + r - 2], [cx - r + 2, cy], [cx + r - 2, cy]], ROOF3[0]); c.rect(cx, cy - r + 3, 1, r - 2, INK).rect(cx, cy, r - 3, 1, INK); };
const bunting = (c, x0, x1, y, sag, every = 7) => {
  const at = x => Math.round(y + sag * (1 - ((x - (x0 + x1) / 2) / ((x1 - x0) / 2)) ** 2));
  for (let x = x0; x <= x1; x++) c.set(x, at(x), INK);
  for (let x = x0 + 1, k = 0; x + 4 <= x1; x += every, k++) { const r = [ROOF1[1], SKY[1], ROOF3[1]][k % 3], yy = at(x + 2) + 1; c.rect(x, yy, 5, 2, r).rect(x + 1, yy + 2, 3, 1, r).rect(x + 2, yy + 3, 1, 1, r); }
};
const bench = (to, x, y, w) => own(to, c => c.rect(x, y, w, 2, ROOF3[2]).rect(x, y + 2, w, 1, ROOF3[0]).rect(x, y + 4, w, 2, ROOF3[1]).rect(x, y + 6, w, 1, ROOF3[0]).rect(x + 1, y + 7, 1, 3, SLATE[0]).rect(x + w - 2, y + 7, 1, 3, SLATE[0]));

/* ---------- 4. Buildings, 112 by 80. The door is at the bottom, in the middle (pixels 55 and 56) ---------- */
const MID = 111;
const BUILDINGS = {
  welcome(c) {
    pennant(c, 13, 1, 14); pennant(c, 93, 1, 14);
    hip(c, 4, 107, 13, 38, 10, ROOF1);
    c.rect(8, 40, 96, 32, boards); eaves(c, 8, 40, 96);
    c.rect(8, 69, 96, 3, STONE[2]).rect(8, 69, 96, 1, STONE[3]);
    [11, 21, 82, 92].forEach(x => win(c, x, 45, 9, 16, { arch: true }));
    // the porch: a roof that comes forward, a heart, four columns
    c.rect(31, 38, 50, 30, STONE[2]).rect(31, 41, 50, 4, STONE[1]);
    gable(c, 55.5, 13, 37, 29, 8, ROOF1);
    c.poly([[29, 37], [55.5, 14], [82, 37]], WALL[3]);
    c.line(26, 29, 26, 37, ROOF1[0]).line(26, 29, 55, 5, ROOF1[0]).line(56, 5, 85, 29, ROOF1[0]).line(85, 29, 85, 37, ROOF1[0]);
    c.line(27, 37, 55, 13, SKY[1]).line(56, 13, 84, 37, ROOF1[3]).line(27, 36, 55, 12, SKY[2]).line(56, 12, 84, 36, SKY[1]).line(28, 38, 55, 15, INK).line(56, 15, 83, 38, INK);
    c.line(31, 37, 55, 17, WALL[1]).line(56, 17, 80, 37, WALL[0]);
    heart(c, 49, 23);
    c.rect(28, 37, 56, 4, WALL[3]).rect(28, 37, 56, 1, WALL[2]).rect(28, 40, 56, 1, WALL[0]).rect(29, 41, 54, 1, INK);
    door(c, MID, 47, 18, 20, { two: true, glass: true });
    [32, 40, 67, 75].forEach(x => column(c, x, 42, 5, 26));
    steps(c, MID, 67, 54, 4, 6);
    bush(c, 7, 77, 16, 9); bush(c, 88, 77, 17, 9); flowers(c, [[10, 72], [14, 74], [19, 72], [91, 74], [96, 72], [101, 74]]);
  },
  home(c) {
    const t = tree(26, 44); c.paste(t, 1, 30);
    c.rect(72, 3, 10, 22, bricks(SLATE[2], SLATE[1], SLATE[3])).rect(80, 3, 2, 22, SLATE[1]).rect(71, 3, 12, 3, STONE[2]).rect(71, 3, 12, 1, STONE[3]).rect(71, 6, 12, 1, INK).rect(74, 2, 6, 1, INK);
    hip(c, 17, 94, 14, 41, 9, ROOF3);
    c.rect(22, 43, 68, 30, boards); eaves(c, 22, 43, 68);
    c.rect(22, 71, 68, 3, STONE[2]).rect(22, 71, 68, 1, STONE[3]);
    // the small window in the roof
    c.rect(48, 24, 16, 13, WALL[3]).rect(62, 24, 2, 13, WALL[1]);
    gable(c, 55.5, 17, 26, 11, 4, ROOF1); c.poly([[47, 26], [55.5, 18], [64, 26]], WALL[3]); c.line(44, 26, 55, 16, INK).line(56, 16, 67, 26, INK);
    win(c, 51, 25, 10, 10, { sill: false }); c.rect(47, 37, 18, 1, INK);
    // windows with shutters and flower boxes
    [27, 74].forEach(x => { win(c, x, 49, 11, 12, { sill: false }); c.rect(x - 3, 49, 3, 12, ROOF1[1]).rect(x + 11, 49, 3, 12, ROOF1[1]); for (let y = 50; y < 61; y += 2) c.rect(x - 3, y, 3, 1, ROOF1[0]).rect(x + 11, y, 3, 1, ROOF1[0]); bush(c, x - 2, 64, 15, 4); c.rect(x - 2, 63, 15, 3, SKY[1]).rect(x - 2, 65, 15, 1, SKY[0]); flowers(c, [[x, 61], [x + 3, 60], [x + 6, 61], [x + 9, 60], [x + 11, 61]]); });
    // the porch
    c.rect(43, 50, 26, 23, WALL[1]);
    door(c, MID, 55, 12, 19);
    c.poly([[43, 45], [68, 45], [72, 52], [39, 52]], shingle(ROOF1)); c.rect(43, 44, 26, 1, ROOF1[3]).rect(39, 52, 34, 1, ROOF1[3]).rect(39, 53, 34, 1, INK).rect(43, 54, 5, 1, WALL[0]).rect(64, 54, 5, 1, WALL[0]);
    c.rect(41, 54, 2, 20, WALL[3]).rect(43, 54, 1, 20, WALL[0]).rect(68, 54, 2, 20, WALL[3]).rect(70, 54, 1, 20, WALL[0]);
    steps(c, MID, 73, 34, 2, 0);
    picket(c, 2, 34, 68); picket(c, 77, 95, 68);
    bush(c, 78, 71, 10, 5);
    // the letterbox
    c.rect(102, 66, 2, 12, SLATE[1]).rect(102, 66, 1, 12, SLATE[3]).rect(98, 58, 11, 8, SKY[1]).rect(99, 57, 9, 1, SKY[2]).rect(98, 58, 1, 8, SKY[2]).rect(98, 65, 11, 1, SKY[0]).rect(100, 60, 6, 1, INK).rect(108, 54, 1, 5, ROOF1[1]).rect(106, 54, 2, 2, ROOF1[1]);
  },
  rights(c) {
    gable(c, 55.5, 12, 37, 52, 9, ROOF2);
    c.rect(8, 37, 96, 34, STONE[2]).rect(8, 42, 96, 5, STONE[1]);
    c.poly([[6, 37], [55.5, 13], [105, 37]], WALL[3]);
    c.line(3, 36, 55, 11, SKY[1]).line(56, 11, 108, 36, ROOF3[2]).line(4, 37, 55, 13, INK).line(56, 13, 107, 37, INK).line(7, 37, 55, 15, WALL[1]).line(8, 37, 55, 16, WALL[2]).line(56, 15, 104, 37, WALL[0]);
    scales(c, 44, 21, ROOF1[1], ROOF3[1]);
    c.rect(4, 36, 104, 1, INK).rect(4, 37, 104, 2, WALL[3]).rect(4, 39, 104, 1, WALL[1]).rect(6, 40, 100, 3, WALL[2]).rect(6, 43, 100, 1, INK);
    for (let x = 9; x < 104; x += 8) c.rect(x, 40, 3, 3, ROOF3[1]);
    [[16, 6], [31, 6], [75, 6], [90, 6]].forEach(([x]) => win(c, x, 49, 6, 15, { cross: false, sill: false }));
    door(c, MID, 49, 16, 21, { two: true });
    [7, 23, 38, 67, 82, 98].forEach(x => column(c, x, 44, 7, 26));
    c.rect(4, 70, 104, 2, STONE[3]).rect(4, 70, 104, 1, WHITE).rect(4, 72, 104, 1, STONE[1]).rect(3, 73, 106, 2, STONE[3]).rect(3, 73, 106, 1, WHITE).rect(3, 75, 106, 1, STONE[1]).rect(2, 76, 108, 2, STONE[3]).rect(2, 76, 108, 1, WHITE).rect(2, 78, 108, 1, STONE[1]);
    [5, 98].forEach(x => pot(c, x + 1, 77, 7, 9));
  },
  workshop(c) {
    c.rect(90, 2, 5, 18, SLATE[2]).rect(90, 2, 1, 18, SLATE[3]).rect(94, 2, 1, 18, SLATE[0]).rect(89, 2, 7, 2, STONE[1]);
    // the saw-tooth roof
    for (let k = 0; k < 4; k++) {
      const x = 7 + k * 24.5;
      c.poly([[x, 18], [x, 6], [x + 24.5, 24], [x + 24.5, 37]], ribs(ROOF1, 0));
      c.line(x, 6, x + 24, 23, ROOF1[3]);
      c.poly([[x, 18], [x + 24.5, 37], [x, 37]], WALL[3]); c.line(x, 18, x + 24, 36, INK).line(x, 17, x + 24, 35, ROOF1[2]);
      c.poly([[x + 3, 24], [x + 15, 33], [x + 3, 33]], INK); c.poly([[x + 4, 26], [x + 12, 32], [x + 4, 32]], GLASS[2]); c.set(Math.ceil(x) + 4, 27, GLASS[3]).set(Math.ceil(x) + 4, 28, GLASS[3]);
      if (k) c.rect(Math.round(x), 7, 1, 29, ROOF1[0]);
    }
    c.rect(7, 36, 98, 38, bricks(WALL[2], WALL[1], WALL[3])).rect(7, 36, 98, 2, ROOF1[1]).rect(7, 38, 98, 1, INK).rect(7, 39, 98, 1, WALL[0]);
    c.rect(7, 71, 98, 3, STONE[1]).rect(7, 71, 98, 1, STONE[2]);
    // the big window with tools
    c.rect(11, 43, 33, 25, INK).rect(12, 44, 31, 23, SKY[3]).rect(12, 44, 31, 1, SKY[1]).rect(12, 62, 31, 5, SKY[1]).rect(12, 62, 31, 1, WHITE);
    const tool = { k: ROOF1[1], l: SLATE[1], d: SLATE[0] };
    c.map(14, 47, ['l..l.', 'l..l.', 'lllll', '.lll.', '..l..', '..l..', '..l..', '..l..', '.lll.', '.l.l.'], tool);
    c.map(21, 47, ['dddddd.', 'dddddd.', '..kk...', '..kk...', '..kk...', '..kk...', '..kk...', '..kk...', '..kk...'], tool);
    c.map(29, 48, ['kkk.........', 'k.kllllllll.', 'k.klllllllll', 'kkkllllllll.', '...l.l.l.l..'], tool);
    c.rect(31, 57, 9, 5, ROOF3[1]).rect(31, 57, 9, 1, ROOF3[3]).rect(34, 55, 3, 2, INK);   // a toolbox
    c.rect(15, 59, 4, 3, SLATE[1]).rect(23, 60, 5, 2, SLATE[3]);
    c.rect(27, 44, 1, 23, INK).rect(10, 68, 35, 1, WALL[3]).rect(10, 69, 35, 1, WALL[0]);
    // a rolling door, half open, with a work table inside
    c.rect(69, 43, 32, 29, INK).rect(70, 44, 30, 27, GLASS[0]); for (let y = 44; y < 54; y++) c.rect(70, y, 30, 1, y % 3 === 0 ? STONE[1] : STONE[3]); c.rect(70, 54, 30, 1, INK);
    c.rect(73, 63, 24, 2, SKY[2]).rect(73, 65, 24, 1, SKY[0]).rect(75, 66, 2, 5, SKY[0]).rect(93, 66, 2, 5, SKY[0]).rect(78, 59, 6, 4, SLATE[2]).rect(77, 59, 8, 1, SLATE[3]).rect(88, 58, 5, 5, ROOF3[1]).rect(88, 58, 5, 1, ROOF3[3]);
    c.ellipse(55, 44, 8, 8, INK).ellipse(55, 44, 7, 7, WHITE); gear(c, 50, 39);
    door(c, MID, 55, 14, 20, { glass: true });
    steps(c, MID, 75, 22, 1);
    c.rect(100, 68, 7, 10, ROOF3[1]).rect(100, 68, 7, 2, ROOF3[3]).rect(100, 73, 7, 1, ROOF3[0]).rect(106, 70, 1, 8, ROOF3[0]);   // a drum
    pot(c, 8, 78, 7, 9);
  },
  school(c) {
    hip(c, 3, 108, 27, 44, 7, ROOF1);
    c.rect(7, 46, 98, 28, boards); eaves(c, 7, 46, 98);
    c.rect(7, 71, 98, 3, STONE[2]).rect(7, 71, 98, 1, STONE[3]);
    [10, 20, 30, 74, 84, 94].forEach(x => win(c, x, 51, 8, 13));
    // the tower: roof, bell, clock, door
    c.rect(41, 24, 30, 50, WALL[3]).rect(68, 24, 3, 50, WALL[1]).rect(41, 24, 1, 50, WALL[2]);
    c.rect(44, 13, 24, 11, GLASS[0]).rect(44, 13, 3, 11, WALL[3]).rect(65, 13, 3, 11, WALL[1]);
    c.map(51, 13, ['....kk....', '...llll...', '..lwwwll..', '..lwwlld..', '..lwllld..', '..llllld..', '.lwlllldd.', 'llllllllld', '....dd....'], { k: STONE[0], l: STONE[2], w: WHITE, d: STONE[1] });
    c.poly([[42, 12], [55.5, 1], [69, 12]], shingle(ROOF1)); c.line(41, 12, 55, 1, ROOF1[3]); c.rect(40, 12, 32, 1, ROOF1[3]).rect(40, 13, 32, 1, INK);
    c.rect(40, 23, 32, 1, INK).rect(40, 24, 32, 2, SKY[1]).rect(40, 26, 32, 1, WALL[0]);
    clock(c, 55, 36, 8);
    c.rect(39, 47, 34, 1, ROOF1[3]).rect(39, 48, 34, 2, ROOF1[1]).rect(39, 50, 34, 1, INK).rect(41, 51, 30, 1, WALL[0]);
    door(c, MID, 55, 18, 20, { two: true, glass: true });
    steps(c, MID, 73, 30, 2, 6);
    bush(c, 6, 78, 32, 8); bush(c, 75, 78, 31, 8); flowers(c, [[10, 73], [18, 74], [25, 73], [33, 74], [79, 74], [87, 73], [94, 74], [101, 73]]);
  },
  clinic(c) {
    // a flat roof seen from above, with a rim
    c.rect(4, 17, 104, 20, ROOF3[2]).rect(4, 17, 104, 1, SKY[2]).rect(4, 17, 2, 20, SKY[2]).rect(6, 19, 100, 15, ROOF3[1]).rect(6, 19, 100, 2, ROOF3[0]).rect(6, 19, 1, 15, ROOF3[0]);
    for (let x = 14; x < 106; x += 12) c.rect(x, 21, 1, 13, ROOF3[2]);
    c.rect(13, 22, 13, 9, STONE[2]).rect(13, 22, 13, 1, WHITE).rect(13, 28, 13, 3, STONE[1]).rect(13, 31, 13, 1, INK).ellipse(19, 25, 2, 1, STONE[0]);
    c.box(84, 22, 17, 10, GLASS[2]).rect(85, 23, 15, 2, GLASS[3]).rect(92, 23, 1, 8, WALL[3]);
    c.rect(4, 34, 104, 3, SKY[2]).rect(4, 37, 104, 1, ROOF3[1]).rect(4, 38, 104, 1, INK);
    c.rect(7, 39, 98, 36, WALL[3]); eaves(c, 7, 39, 98);
    c.rect(7, 66, 98, 7, SKY[2]).rect(7, 66, 98, 1, SKY[1]).rect(7, 73, 98, 2, STONE[1]);
    // the tall middle part with the cross
    c.rect(35, 4, 42, 7, ROOF3[1]).rect(35, 4, 42, 1, SKY[2]).rect(35, 4, 1, 7, SKY[2]).rect(35, 11, 42, 2, SKY[2]).rect(35, 13, 42, 1, INK);
    c.rect(37, 14, 38, 61, WALL[3]).rect(37, 14, 38, 1, WALL[0]).rect(37, 15, 38, 1, WALL[1]).rect(72, 14, 3, 61, WALL[1]).rect(36, 14, 1, 24, INK).rect(75, 14, 1, 24, INK);
    cross(c, 47, 19, 18);
    [10, 80].forEach(x => { win(c, x, 45, 23, 14, { cross: false }); c.rect(x + 7, 46, 1, 12, WALL[2]).rect(x + 15, 46, 1, 12, WALL[2]); });
    c.rect(36, 45, 40, 1, SKY[2]).rect(36, 46, 40, 3, SKY[1]).rect(36, 49, 40, 1, SKY[0]).rect(36, 50, 40, 1, INK).rect(38, 51, 36, 1, WALL[0]);
    door(c, MID, 55, 20, 20, { two: true, glass: true });
    c.rect(38, 51, 2, 25, STONE[2]).rect(72, 51, 2, 25, STONE[1]);
    // a flat way in, with no steps, and a handrail
    c.rect(36, 75, 40, 4, STONE[3]).rect(36, 75, 40, 1, WHITE).rect(76, 76, 28, 3, STONE[2]).rect(76, 76, 28, 1, STONE[3]);
    c.rect(76, 67, 28, 1, ROOF1[1]).rect(76, 71, 28, 1, ROOF3[1]); [76, 85, 94, 103].forEach(x => c.rect(x, 67, 1, 10, ROOF1[1]));
    bench(c, 9, 69, 18); pot(c, 29, 78, 6, 9);
  },
  market(c) {
    // two roofs, one on top of the other
    hip(c, 26, 85, 3, 13, 6, ROOF2); c.rect(30, 15, 52, 8, WALL[3]); eaves(c, 30, 15, 52); for (let x = 33; x < 78; x += 8) { c.rect(x, 17, 6, 5, INK).rect(x + 1, 18, 4, 3, GLASS[2]).set(x + 1, 18, GLASS[3]); }
    hip(c, 3, 100, 22, 38, 9, ROOF2);
    c.rect(7, 40, 90, 35, WALL[3]); eaves(c, 7, 40, 90); c.rect(7, 72, 90, 3, STONE[1]).rect(7, 72, 90, 1, STONE[2]);
    c.rect(9, 52, 37, 20, GLASS[0]).rect(66, 52, 30, 20, WALL[2]);
    // left: a stall with boxes of greens and berries
    c.rect(9, 61, 37, 1, WHITE).rect(9, 62, 37, 1, SKY[1]);
    [[10, 0], [22, 1], [34, 0]].forEach(([x, k]) => { for (let i = 0; i < 5; i++) { c.ellipse(x + 1 + i * 2, 59 - (i % 2), 1, 1, k ? ROOF3[2] : LEAF[2]); c.set(x + i * 2, 58 - (i % 2), k ? SKY[2] : LEAF[3]); } });
    c.rect(8, 63, 39, 12, ROOF3[1]).rect(8, 63, 39, 1, ROOF3[3]).rect(8, 74, 39, 1, INK);
    [[9, 1], [22, 0], [35, 1]].forEach(([x, k]) => { for (let i = 0; i < 5; i++) { c.ellipse(x + 1 + i * 2, 66 - (i % 2), 1, 1, k ? WALL[2] : LEAF[2]); c.set(x + 1 + i * 2, 65 - (i % 2), k ? WHITE : LEAF[3]); } c.rect(x, 67, 11, 6, SKY[1]).rect(x, 67, 11, 1, SKY[3]).rect(x, 70, 11, 1, SKY[0]).rect(x + 10, 67, 1, 6, SKY[0]); });
    // right: a bank window with a coin
    c.rect(67, 54, 18, 12, INK); pane(c, 68, 55, 16, 10); for (const x of [72, 76, 80]) c.rect(x, 55, 1, 7, WALL[2]); c.rect(68, 62, 16, 1, WALL[2]).rect(66, 66, 20, 2, WHITE).rect(66, 68, 20, 1, STONE[1]);
    c.ellipse(91.5, 58.5, 4.5, 4.5, INK).ellipse(91.5, 58.5, 3.5, 3.5, WHITE).ellipse(91.5, 58.5, 2.5, 2.5, STONE[1]).ellipse(91.5, 58.5, 1.5, 1.5, STONE[3]);
    door(c, MID, 56, 14, 19, { glass: true });
    awning(c, 4, 43, 96, 7, 6, [ROOF1[0], ROOF1[1], ROOF1[3]], [WALL[1], WALL[3], WALL[3]]);
    steps(c, MID, 75, 24, 1);
    // the bus stop
    c.rect(104, 44, 2, 34, SLATE[1]).rect(104, 44, 1, 34, SLATE[3]).rect(101, 77, 8, 1, SLATE[1]);
    c.box(98, 40, 13, 15, ROOF1[1]).map(100, 42, ['.wwwwwww.', 'wwwwwwwww', 'wsswsswsw', 'wsswsswsw', 'wwwwwwwww', 'wwwwwwwww', 'wkwwwwwkw', '.k.....k.'], { w: WHITE, s: ROOF3[2], k: INK });
  },
  cafe(c) {
    // a steep roof with two small windows
    c.poly([[21, 5], [90, 5], [96, 26], [15, 26]], shingle(ROOF2)); c.rect(21, 5, 70, 1, ROOF2[3]).rect(21, 6, 70, 1, ROOF2[2]).rect(14, 26, 84, 1, ROOF2[3]).rect(14, 27, 84, 1, INK);
    c.line(20, 5, 15, 25, ROOF2[3]).line(91, 5, 96, 25, ROOF2[0]);
    [31, 67].forEach(x => { c.rect(x, 12, 14, 13, WALL[3]).rect(x + 12, 12, 2, 13, WALL[1]); c.poly([[x - 2, 12], [x + 6.5, 5], [x + 15, 12]], ROOF3[1]); c.line(x - 2, 12, x + 6, 5, ROOF3[3]).rect(x - 2, 12, 18, 1, INK); win(c, x + 2, 14, 10, 11, { sill: false }); });
    c.rect(17, 28, 78, 47, WALL[3]); eaves(c, 17, 28, 78); c.rect(93, 28, 2, 47, WALL[1]);
    [22, 50, 78].forEach(x => { win(c, x, 31, 11, 9, { sill: false }); c.rect(x - 1, 40, 13, 2, SKY[1]).rect(x - 1, 41, 13, 1, SKY[0]); bush(c, x - 1, 40, 13, 3); });
    c.rect(17, 50, 78, 23, SKY[2]).rect(17, 72, 78, 3, STONE[1]).rect(17, 72, 78, 1, STONE[2]);
    [[20, 25], [67, 25]].forEach(([x, w]) => { win(c, x, 54, w, 14, { cross: false }); c.rect(x + 8, 55, 1, 12, WALL[2]).rect(x + 16, 55, 1, 12, WALL[2]); });
    c.rect(21, 63, 23, 1, WHITE).rect(21, 64, 23, 3, GLASS[0]); [24, 32, 39].forEach((x, i) => c.rect(x, 60, 3, 3, i === 1 ? SKY[1] : WHITE).set(x + 3, 61, i === 1 ? SKY[1] : WHITE)); 
    door(c, MID, 56, 14, 19, { glass: true });
    awning(c, 15, 43, 82, 6, 82, [ROOF3[0], ROOF3[1], ROOF3[3]], []); for (let x = 15; x < 97; x++) { const k = (x - 15) % 7; c.set(x, 49, k === 6 ? INK : ROOF3[1]).set(x, 50, k === 6 ? INK : ROOF3[1]).set(x, 51, k < 1 || k > 4 ? INK : ROOF3[1]).set(x, 52, k < 1 || k > 4 ? undefined : INK); if (k === 6) c.rect(x, 45, 1, 4, ROOF3[0]); }
    steps(c, MID, 75, 22, 1);
    // two signs: a cup, and a speech bubble
    c.box(1, 33, 18, 15, ROOF1[1]).rect(2, 34, 16, 1, ROOF1[3]); cup(c, 5, 36);
    c.rect(96, 34, 15, 9, INK).rect(97, 33, 13, 11, INK).rect(98, 43, 5, 3, INK); bubble(c, 97, 34);
    // a table outside
    own(c, o => {
      o.rect(96, 58, 1, 12, SLATE[2]).rect(96, 49, 1, 2, STONE[1]);
      for (let y = 51; y < 61; y++) { const half = (y - 50) * 1.4; for (let x = Math.ceil(96 - half); x <= 96 + half; x++) { const k = Math.floor((x - 96) / half * 2.5 + 2.5); o.set(x, y, k % 2 ? ROOF1[y === 60 ? 0 : 1] : y === 60 ? WALL[1] : WHITE); } }
      [[84, 1], [104, -1]].forEach(([x, d]) => o.rect(d > 0 ? x : x + 4, 66, 1, 12, ROOF1[1]).rect(x, 73, 5, 1, ROOF3[2]).rect(x, 74, 5, 1, ROOF1[1]).rect(d > 0 ? x + 4 : x, 74, 1, 4, ROOF1[1]));
      o.rect(89, 69, 15, 2, WHITE).rect(89, 71, 15, 1, STONE[1]).rect(96, 72, 1, 6, SLATE[1]).rect(94, 77, 5, 1, SLATE[1]).rect(91, 66, 3, 3, SKY[1]).rect(91, 66, 3, 1, WHITE);
    });
    pot(c, 19, 78, 7, 10);
  },
  center(c) {
    const cx = 55.5, arc = (rx, ry, y, tex) => { for (let x = 0; x < 112; x++) { const d = 1 - ((x - cx) / rx) ** 2; if (d > 0) for (let j = Math.round(y - ry * Math.sqrt(d)); j < y; j++) c.set(x, j, tex); } };
    arc(52, 34, 37, (x, y) => ribs(ROOF3)(x, y)); c.rect(3, 34, 105, 10, ROOF3[0]);
    for (let x = 4; x < 108; x++) { const y = Math.round(37 - 34 * Math.sqrt(1 - ((x - cx) / 52.5) ** 2)); if (y < 37) c.set(x, y, x < 70 ? SKY[2] : ROOF3[3]).set(x, y + 1, x < 70 ? ROOF3[3] : ROOF3[2]); }
    arc(52, 31, 45, INK); arc(51, 30, 45, SKY[2]); arc(49, 28, 45, WALL[0]); arc(48, 27, 45, WALL[3]);
    c.rect(7, 44, 98, 31, boards).rect(103, 44, 2, 31, WALL[1]); c.rect(7, 72, 98, 3, STONE[2]).rect(7, 72, 98, 1, STONE[3]);
    porthole(c, 55.5, 31, 8); c.rect(55, 24, 2, 15, WALL[2]).rect(48, 31, 16, 1, WALL[2]);
    porthole(c, 33, 36, 4); porthole(c, 78, 36, 4);
    porthole(c, 17, 60, 6); porthole(c, 94, 60, 6);
    door(c, MID, 54, 36, 21, { two: true, glass: true }); c.rect(46, 54, 1, 21, INK).rect(64, 54, 1, 21, INK); 
    c.rect(37, 54, 37, 21, INK); [37, 46, 56, 65].forEach((x, i) => leafDoor(c, x + (i > 1 ? 1 : 0), 54, 8, 21, i % 2 ? 1 : -1, true));
    bunting(c, 7, 104, 43, 5, 8);
    steps(c, MID, 75, 46, 1, 0);
    [27, 79].forEach(x => pot(c, x, 78, 7, 10)); bench(c, 7, 69, 16); bench(c, 89, 69, 16);
  }
};
const building = id => { const c = new Canvas(112, 80); BUILDINGS[id](c); return c.outline(); };

/* ---------- 5. People ---------- */
/* Each helper is 16 by 24. The body is one drawing of letters; hair and clothes are laid on top.
   S skin, s its shadow, h its light; H hair (d dark, l light); T top (t dark, u light); P trousers (p dark); B shoes; E eyes; M mouth. */
const BODY = [
  '................', '................', '................',
  '....SSSSSSSS....',
  '....hSSSSSSS....',
  '....hSSSSSSS....',
  '...ShESSSSESs...',
  '...ShESSSSESs...',
  '....SSMSSMSs....',
  '....SSSMMSSs....',
  '.....SSSSSs.....',
  '......ssss......',
  '....uTTssTTt....',
  '...uTTTTTTTTt...',
  '..uTqTTTTTTqTt..',
  '..uTqTTTTTTqTt..',
  '..uTqTTTTTTqTt..',
  '..hSqTTTTTTqSs..',
  '..SsqTTTTTTqss..',
  '....PPPPPPPp....',
  '....PPPppPPp....',
  '....PPP..PPp....',
  '....BBB..BBB....', '................'];
const hairstyles = {
  curly: ['................', '....HlH.HlH.....', '...HllHHHHHHH...', '..HlHHHHHHHHHd..', '..HHHHHHHHHHHd..', '..HHd.HH..dHHd..', '...H........d...', '...H........d...'],
  bun: ['.....HllHH......', '.....HHHHd......', '....HllHHHHH....', '...HlHHHHHHHd...', '...HHHHHHHHHd...', '...Hd......dd...', '...H........d...'],
  crop: ['................', '................', '....HHHHHHHH....', '...HlHHHHHHHd...', '...Hd......dd...', '...H........d...'],
  bob: ['................', '....HllHHHHH....', '...HlHHHHHHHd...', '..HlHHHHHHHHHd..', '..HHHHHHHHHHHd..', '..HHHHH...HHHd..', '..HH........Hd..', '..HH........Hd..', '..HH........Hd..', '..HHd......dHd..', '...dd......dd...'],
  side: ['................', '....HHHHHHHH....', '...HlllHHHHHd...', '...HHHHHHHHHd...', '...HHHHHHd.dd...', '...Hd.......d...'],
  puff: ['....HHlHHHHH....', '...HllHHHHHHd...', '..HlHHHHHHHHHd..', '..HHHHHHHHHHHd..', '...CCCCCCCCCc...', '...Hd......dd...', '...H........d...'],
  scarf: ['................', '....HllHHHHH....', '...HlHHHHHHHd...', '..HlHHHHHHHHHd..', '..HHHd....dHHd..', '..HHd......dHd..', '..HH........Hd..', '..HH........Hd..', '..HHd......dHd..', '..HHHd....dHHd..', '...HHHddddHHd...', '...HHHHHHHHHd...', '...HHHHHHHHdd...', '....HHHHHHdd....'],
  thin: ['................', '................', '.....HHHHHH.....', '....lHHHHHHd....', '...HH......dd...', '...H........d...', '...H........d...'],
};
const beard = ['...H........d...', '....H......d....', '....HHH..HHd....', '....HHHHHHHd....', '.....HHHHHd.....'];
const PEOPLE = {
  welcome: { skin: 'brown', hair: ['curly', 'black'], top: ['#a9bdd4', '#e8f0f8', '#ffffff'], legs: ['#0b2f5f', '#1b4e8d'] },
  home: { skin: 'olive', hair: ['bun', 'grey'], top: ROOF3, legs: ['#34465f', '#4d6179'] },
  rights: { skin: 'deep', hair: ['crop', 'black'], top: ['#0b2f5f', '#103f7a', '#3a6fae'], legs: ['#34465f', '#4d6179'] },
  workshop: { skin: 'light', hair: ['bob', 'black'], top: ['#92a3b8', '#dde6ef', '#ffffff'], legs: ['#34465f', '#4d6179'] },
  school: { skin: 'tan', hair: ['side', 'black'], top: ['#6a9fd6', '#a1cdfb', '#e9f4ff'], legs: ['#0b2f5f', '#1b4e8d'] },
  clinic: { skin: 'olive', hair: ['scarf', null], top: ['#a9bdd4', '#ffffff', '#ffffff'], legs: ['#3a6ca9', '#4f86c6'] },
  market: { skin: 'light', hair: ['side', 'brown'], top: ['#a9bdd4', '#ffffff', '#ffffff'], legs: ['#0b2f5f', '#103f7a'] },
  cafe: { skin: 'deep', hair: ['puff', 'black'], top: ['#6a9fd6', '#c3e0fd', '#e9f4ff'], legs: ['#0b2f5f', '#103f7a'] },
  center: { skin: 'tan', hair: ['thin', 'white'], top: ROOF1, legs: ['#4d6179', '#6b8099'] }
};
const inks = p => {                                                 // letters to colours, for one person
  const k = SKIN[p.skin], h = p.hair[1] ? HAIR[p.hair[1]] : [ROOF3[0], ROOF3[1], ROOF3[3]];
  return { S: k[1], s: k[0], h: k[2], H: h[1], d: h[0], l: h[2], T: p.top[1], t: p.top[0], u: p.top[2], q: p.top[0], P: p.legs[1], p: p.legs[0], B: SLATE[0], E: INK, C: SKY[1], c: SKY[0], M: p.skin === 'deep' ? HAIR.brown[0] : SKIN.brown[0], W: WHITE };
};
/* What each person wears or holds, on top of the body. */
const WEAR = {
  welcome(c) { imiScarf(c, 0); },
  home(c) { c.rect(7, 13, 2, 6, WHITE).rect(6, 12, 1, 2, WHITE).rect(9, 12, 1, 2, WHITE).set(9, 15, ROOF3[0]).set(9, 17, ROOF3[0]); },
  rights(c) { c.rect(6, 12, 4, 2, WHITE).rect(7, 14, 2, 3, WHITE).rect(7, 13, 2, 1, SKY[0]).rect(7, 14, 1, 3, SKY[0]).rect(8, 14, 1, 2, SKY[1]).set(4, 14, SKY[2]).set(5, 14, SKY[2]).rect(7, 17, 2, 2, ROOF2[0]); glasses(c); },
  workshop(c) { c.rect(5, 14, 6, 6, ROOF1[1]).rect(5, 14, 6, 1, ROOF1[3]).set(5, 13, ROOF1[1]).set(10, 13, ROOF1[1]).set(5, 12, ROOF1[1]).set(10, 12, ROOF1[1]).rect(6, 17, 4, 2, ROOF1[0]).set(8, 16, STONE[3]); },
  school(c) { c.map(0, 6, beard, inks(PEOPLE.school)); c.rect(5, 13, 6, 6, ROOF2[1]).rect(5, 13, 1, 6, ROOF2[2]).rect(7, 12, 2, 3, WHITE).set(7, 13, SKY[0]).set(6, 12, WHITE).set(9, 12, WHITE); },
  clinic(c) { c.rect(7, 14, 2, 5, ROOF1[1]).rect(6, 14, 1, 5, WALL[0]).rect(9, 14, 1, 5, WALL[0]).rect(10, 15, 1, 2, SKY[0]).set(5, 17, WALL[1]); },
  market(c) { c.rect(5, 13, 6, 6, ROOF1[1]).rect(7, 12, 2, 4, WHITE).rect(5, 13, 1, 6, ROOF1[2]).rect(7, 13, 1, 3, ROOF3[0]).rect(8, 13, 1, 2, ROOF3[1]).set(9, 16, SKY[2]); },
  cafe(c) { c.rect(5, 14, 6, 6, ROOF2[1]).rect(5, 14, 6, 1, ROOF2[3]).set(5, 13, ROOF2[1]).set(10, 13, ROOF2[1]).set(5, 12, ROOF2[1]).set(10, 12, ROOF2[1]); c.rect(3, 9, 1, 1, SKY[1]).rect(12, 9, 1, 1, SKY[1]); c.rect(6, 15, 3, 3, WHITE).set(9, 15, WHITE).set(10, 16, WHITE).set(9, 17, WHITE); },
  center(c) { c.rect(6, 12, 4, 1, SKY[1]).rect(4, 15, 8, 1, SKY[1]).rect(4, 16, 8, 1, SKY[2]).set(5, 5, WHITE).set(10, 5, WHITE); c.rect(6, 9, 4, 1, HAIR.white[1]); }
};
const glasses = c => c.rect(4, 5, 3, 1, STONE[3]).rect(9, 5, 3, 1, STONE[3]).rect(6, 6, 1, 2, SKY[2]).rect(9, 6, 1, 2, SKY[2]).rect(7, 6, 2, 1, STONE[3]).set(4, 6, STONE[3]).set(11, 6, STONE[3]);
const imiScarf = (c, blow) => {                                     // the blue scarf: how you know Imi
  c.rect(4, 11, 8, 2, ROOF1[1]).rect(4, 11, 4, 1, ROOF1[3]).rect(5, 13, 6, 1, ROOF1[0]).rect(8 + blow, 13, 3, 5, ROOF1[1]).rect(8 + blow, 13, 1, 5, ROOF1[3]).rect(8 + blow, 15, 3, 1, SKY[1]).set(8 + blow, 18, ROOF1[1]).set(10 + blow, 18, ROOF1[1]);
};
const person = (id, pose = 0) => {
  const c = new Canvas(16, 24), p = PEOPLE[id], k = inks(p), body = BODY.slice();
  c.map(0, 0, body, k);
  if (pose) {                                                       // take the arm down, then draw it up
    for (let y = 13; y < 19; y++) for (let x = 12; x < 16; x++) c.set(x, y, null);
    for (let y = 14; y < 19; y++) c.set(11, y, k.t);
  }
  c.map(0, 0, hairstyles[p.hair[0]], k);
  WEAR[id](c);
  if (id === 'welcome') { const o = new Canvas(16, 24); o.paste(c, -1, 0); c.p = o.p; }   // one step to the left, so there is room for the wave
  if (pose) {
    const arm = [null, ['SS.', 'SSS', '.Ss', '.uT', '.uT', '.uT', '.uT', 'uTT', 'TTt', 'Tt.', 't..'], ['.SS', 'SSS', 'SS.', '.uT', '.uT', '.uT', '.uT', 'uTT', 'TTt', 'Tt.', 't..'], ['...', 'SS.', 'SSS', '.Ss', '.uT', '.uT', '.uT', 'uTT', 'TTt', 'Tt.', 't..']][pose];
    own(c, o => o.map(12, 2, arm, k));
  }
  return c.outline();
};
/* Imi stands (frame 1), then waves (frames 2, 3 and 4). */
const imi = () => { const c = new Canvas(64, 24); [0, 1, 2, 3].forEach(i => c.paste(person('welcome', i), i * 16, 0)); return c; };

/* The avatar: 16 by 16. A sky-blue hat hides the hair, so the visitor can be anyone. */
const AV = { C: SKY[1], c: SKY[0], w: SKY[3], S: SKIN.tan[1], s: SKIN.tan[0], h: SKIN.tan[2], E: INK, J: ROOF1[1], j: ROOF1[0], i: ROOF1[3], P: SLATE[1], p: SLATE[0], B: WHITE, R: STONE[3], r: STONE[1], b: SLATE[3], k: ROOF2[0] };
const HEADS = {
  down: ['......wCCC......', '....wCCCCCCc....', '...wCCCCCCCCc...', '...cccccccccc...', '...ShSSSSSSSs...', '...ShESSSSESs...', '....SESSSSEs....', '....SSSSSSSs....'],
  up: ['......wCCC......', '....wCCCCCCc....', '...wCCCCCCCCc...', '...wCCCCCCCCc...', '...CCCCCCCCcc...', '...cccccccccc...', '....sSSSSSSs....', '.....ssssss.....'],
  side: ['......wCCC......', '....wCCCCCCc....', '...wCCCCCCCCc...', '...cccccccccc...', '...SSSSSSsSss...', '...SESSSSsSs....', '...SESSSSSSs....', '....SSSSSSs.....']
};
const TRUNKS = {
  down: [
    ['...iJRJJJJRJj...', '..iJJRJJJJRJJj..', '..iJJJJJJJJJJj..', '..SjJJJJJJJJjS..'],
    ['...iJRJJJJRJj...', '..iJJRJJJJRJJj..', '..iJJJJJJJJJjS..', '..SjJJJJJJJJj...'],
    ['...iJRJJJJRJj...', '..iJJRJJJJRJJj..', '..iJJJJJJJJJJj..', '..SjJJJJJJJJjS..'],
    ['...iJRJJJJRJj...', '..iJJRJJJJRJJj..', '..SjJJJJJJJJJj..', '...jJJJJJJJJjS..']],
  up: [
    ['...iJRRRRRRJj...', '..iJRRRRRRRrJj..', '..iJRbbbbbbrJj..', '..SjRRRRRRRrjS..'],
    ['...iJRRRRRRJj...', '..iJRRRRRRRrJj..', '..iJRbbbbbbrjS..', '..SjRRRRRRRrj...'],
    ['...iJRRRRRRJj...', '..iJRRRRRRRrJj..', '..iJRbbbbbbrJj..', '..SjRRRRRRRrjS..'],
    ['...iJRRRRRRJj...', '..iJRRRRRRRrJj..', '..SjRbbbbbbrJj..', '...jRRRRRRRrjS..']],
  side: [
    ['....iJJJJRRr....', '....iJjJJRRRr...', '....iJjJJRRRr...', '....JJSJJrrr....'],
    ['....iJJJJRRr....', '....JjJJJRRRr...', '...SjJJJJRRRr...', '....JJJJJrrr....'],
    ['....iJJJJRRr....', '....iJjJJRRRr...', '....iJjJJRRRr...', '....JJSJJrrr....'],
    ['....iJJJJRRr....', '....iJJjJRRRr...', '....iJJJjSRRr...', '....JJJJJrrr....']]
};
const FEET = {
  down: [['....PPPppPPp....', '....BBB..BBB....', '................'], ['....PPPppPpp....', '....PPp..BBB....', '....BBB.........'], ['....PPPppPPp....', '....BBB..BBB....', '................'], ['....PPPppPPp....', '....BBB..PPp....', '.........BBB....']],
  side: [['.....PPPPp......', '....BBBBB.......', '................'], ['....PPPPPPp.....', '...PPp..ppB.....', '...BB....B......'], ['.....PPPPp......', '....BBBBB.......', '................'], ['....PPPPPPp.....', '...ppP..PPB.....', '...BB....B......']]
};
const avatarFrame = (way, i) => {
  const c = new Canvas(16, 16), kind = way === 'left' || way === 'right' ? 'side' : way, bob = i % 2 ? 0 : 1;   // a small rise with each step
  const rows = [...HEADS[kind], ...TRUNKS[kind][i], ...FEET[kind === 'up' ? 'down' : kind][i]];
  c.map(0, bob, rows, AV, way === 'right');
  return c.outline();
};
const avatar = () => { const c = new Canvas(64, 64); ['down', 'left', 'right', 'up'].forEach((way, r) => [0, 1, 2, 3].forEach(i => c.paste(avatarFrame(way, i), i * 16, r * 16))); return c; };

/* The faces for the dialogue: 24 by 24. The same people, seen closer. */
const FACE = { x: 6, y: 5, w: 12, h: 13 };
const HAIRCUT = {                                                   // back(c, k) goes behind the head, front(c, k) on top of it
  curly: { back(c, k) { [[6, 6, 4], [11.5, 4, 4.5], [17, 6, 4], [4, 10, 2.5], [19, 10, 2.5]].forEach(([x, y, r]) => c.ellipse(x, y, r, r * .85, k.H)); },
    front(c, k) { [[7, 5, 3], [11, 4, 3.4], [15.5, 5, 3.2]].forEach(([x, y, r]) => c.ellipse(x, y, r, r * .8, k.H)); c.rect(5, 6, 2, 4, k.H).rect(17, 6, 2, 4, k.d).rect(7, 7, 2, 1, k.H).rect(11, 7, 2, 1, k.H).rect(15, 7, 2, 1, k.d); c.dots([[5, 4], [6, 3], [7, 3], [10, 2], [11, 1], [12, 1], [14, 3], [15, 3], [4, 8], [9, 5], [13, 5]], k.l).dots([[8, 6], [12, 6], [17, 5], [18, 7], [20, 10], [19, 12], [16, 6]], k.d); } },
  bun: { back(c, k) { c.ellipse(11.5, 3, 4, 2.6, k.H).rect(9, 1, 4, 1, k.l).rect(13, 4, 2, 1, k.d).ellipse(11.5, 9, 7.5, 5.5, k.H); },
    front(c, k) { c.rect(7, 5, 10, 2, k.H).rect(6, 6, 3, 2, k.H).rect(15, 6, 3, 2, k.H).rect(5, 7, 2, 4, k.H).rect(17, 7, 2, 4, k.d).rect(8, 5, 4, 1, k.l).rect(6, 6, 2, 1, k.l).rect(11, 6, 2, 1, k.d).set(8, 7, k.d).set(15, 7, k.d); } },
  crop: { back() {}, front(c, k) { c.rect(7, 3, 10, 3, k.H).rect(6, 4, 12, 3, k.H).rect(5, 6, 2, 4, k.H).rect(17, 6, 2, 4, k.d).rect(8, 3, 5, 1, k.l).rect(7, 6, 10, 1, k.d); } },
  bob: { back(c, k) { c.rect(4, 6, 16, 12, k.H).rect(5, 4, 14, 3, k.H).rect(7, 2, 10, 3, k.H).rect(18, 7, 2, 11, k.d).rect(5, 18, 4, 1, k.d).rect(15, 18, 4, 1, k.d).rect(5, 6, 1, 6, k.l); },
    front(c, k) { c.rect(6, 4, 12, 4, k.H).rect(5, 7, 2, 10, k.H).rect(17, 7, 2, 10, k.d).rect(7, 8, 8, 1, k.d).rect(8, 3, 5, 1, k.l).rect(7, 4, 2, 1, k.l).set(17, 17, k.d).set(6, 17, k.d); } },
  side: { back() {}, front(c, k) { c.rect(7, 2, 10, 2, k.H).rect(6, 3, 12, 3, k.H).rect(5, 5, 9, 3, k.H).rect(14, 5, 4, 2, k.H).rect(5, 7, 1, 3, k.H).rect(17, 5, 2, 5, k.d).rect(6, 8, 5, 1, k.d).rect(13, 6, 1, 1, k.d).rect(8, 3, 6, 1, k.l).rect(7, 4, 3, 1, k.l); } },
  puff: { back(c, k) { c.ellipse(11.5, 6, 9, 6, k.H); }, front(c, k) { c.ellipse(11.5, 4, 7, 3, k.H).rect(5, 5, 14, 2, k.H).rect(5, 7, 1, 3, k.H).rect(18, 7, 1, 3, k.d).rect(6, 7, 12, 1, SKY[1]).rect(5, 8, 1, 1, SKY[0]).rect(18, 8, 1, 1, SKY[0]).rect(15, 7, 3, 1, SKY[0]); c.dots([[6, 2], [7, 1], [9, 1], [5, 4], [8, 3], [11, 2], [4, 6], [13, 3], [10, 4]], k.l).dots([[17, 4], [18, 6], [15, 5], [19, 8], [12, 5], [16, 2]], k.d); } },
  scarf: { back(c, k) { c.ellipse(11.5, 10, 8.5, 8.5, k.H).rect(4, 10, 16, 10, k.H).rect(18, 8, 2, 12, k.d); },
    front(c, k) { c.rect(6, 4, 12, 3, k.H).rect(5, 6, 3, 2, k.H).rect(16, 6, 3, 2, k.H).rect(5, 7, 2, 11, k.H).rect(17, 7, 2, 11, k.d).rect(8, 7, 8, 1, k.d).set(7, 8, k.d).set(16, 8, k.d).rect(7, 16, 1, 2, k.H).rect(16, 16, 1, 2, k.d).rect(6, 18, 12, 2, k.H).rect(8, 18, 8, 1, k.d).rect(4, 20, 16, 2, k.H).rect(7, 21, 9, 1, k.d).rect(6, 22, 11, 1, k.H).rect(7, 3, 5, 1, k.l).rect(5, 5, 2, 2, k.l).rect(5, 19, 5, 1, k.l); } },
  thin: { back(c, k) { c.rect(4, 7, 16, 5, k.H).rect(18, 7, 2, 5, k.d); }, front(c, k) { c.rect(7, 3, 10, 2, k.H).rect(6, 4, 3, 2, k.H).rect(15, 4, 3, 2, k.d).rect(5, 5, 2, 6, k.H).rect(17, 5, 2, 6, k.d).rect(8, 3, 5, 1, k.l); } }
};
const portrait = id => {
  const c = new Canvas(24, 24), p = PEOPLE[id], k = inks(p), cut = HAIRCUT[p.hair[0]];
  cut.back(c, k);
  // shoulders and neck
  c.rect(4, 20, 16, 4, k.T).rect(2, 21, 20, 3, k.T).rect(1, 22, 22, 2, k.T).rect(4, 20, 3, 1, k.u).rect(2, 21, 3, 1, k.u).rect(1, 22, 2, 2, k.u).rect(20, 21, 2, 3, k.t).rect(22, 22, 1, 2, k.t);
  c.rect(9, 17, 6, 4, k.s).rect(10, 20, 4, 1, k.s);
  // face
  c.rect(6, 6, 12, 9, k.S).rect(7, 5, 10, 12, k.S).rect(8, 17, 8, 1, k.S).rect(4, 10, 2, 3, k.S).rect(18, 10, 2, 3, k.s).set(5, 11, k.s).rect(17, 7, 1, 8, k.s).rect(16, 15, 1, 2, k.s).rect(9, 17, 7, 1, k.s).rect(6, 7, 1, 6, k.h).rect(7, 13, 2, 1, k.h);
  c.rect(11, 12, 2, 1, k.h).rect(11, 13, 2, 1, k.s);
  [8, 14].forEach(x => c.rect(x, 10, 2, 3, INK).set(x, 10, WHITE).rect(x, 12, 2, 1, k.d === HAIR.grey[0] || id === 'center' ? SLATE[1] : INK));
  c.dots([[9, 14], [14, 14]], k.M).rect(10, 15, 4, 1, k.M).rect(10, 14, 0, 0, k.M);
  const brow = p.hair[1] ? (p.hair[1] === 'white' ? HAIR.grey[1] : k.d) : HAIR.black[1]; c.rect(8, 8, 2, 1, brow).rect(14, 8, 2, 1, brow);
  cut.front(c, k);
  CLOSE[id](c, k);
  return c.outline();
};
const CLOSE = {
  welcome(c) { c.rect(5, 18, 14, 3, ROOF1[1]).rect(6, 17, 2, 1, ROOF1[1]).rect(16, 17, 2, 1, ROOF1[1]).rect(5, 18, 8, 1, ROOF1[3]).rect(6, 20, 12, 1, ROOF1[0]).rect(13, 20, 4, 4, ROOF1[1]).rect(13, 20, 1, 4, ROOF1[3]).rect(13, 22, 4, 1, SKY[1]); },
  home(c, k) { c.poly([[8, 20], [16, 20], [12, 24]], WHITE); c.rect(10, 19, 4, 2, k.s).set(7, 20, ROOF3[0]).set(8, 21, ROOF3[0]).set(9, 22, ROOF3[0]).set(16, 20, ROOF3[0]).set(15, 21, ROOF3[0]).set(14, 22, ROOF3[0]); c.dots([[4, 13], [19, 13]], WHITE); },
  rights(c, k) { c.rect(8, 19, 8, 1, WHITE).rect(9, 20, 6, 2, WHITE).rect(10, 22, 4, 2, WHITE).rect(10, 18, 4, 1, k.s).rect(11, 20, 2, 4, SKY[0]).set(11, 20, SKY[1]).set(12, 21, ROOF3[0]).set(6, 22, SKY[1]).set(5, 22, SKY[1]);
    [[7, 9], [13, 9]].forEach(([x, y]) => { c.rect(x, y, 4, 1, STONE[3]).rect(x, y + 4, 4, 1, STONE[3]).rect(x, y, 1, 5, STONE[3]).rect(x + 3, y, 1, 5, STONE[3]); }); c.rect(11, 10, 2, 1, STONE[3]); },
  workshop(c, k) { c.rect(4, 9, 2, 5, k.H).rect(18, 9, 2, 5, k.d).rect(7, 20, 2, 4, ROOF1[1]).rect(15, 20, 2, 4, ROOF1[1]).rect(7, 20, 1, 4, ROOF1[3]).rect(8, 22, 8, 2, ROOF1[1]).rect(9, 22, 6, 1, ROOF1[3]); },
  school(c, k) { c.rect(6, 12, 1, 3, k.H).rect(17, 12, 1, 3, k.d).rect(7, 14, 1, 3, k.H).rect(16, 14, 1, 3, k.d).rect(8, 16, 8, 2, k.H).rect(9, 18, 6, 1, k.d).rect(8, 13, 7, 1, k.H).rect(8, 14, 1, 2, k.H).rect(15, 13, 1, 3, k.d).rect(11, 13, 2, 1, k.s).rect(11, 16, 2, 1, k.l); c.rect(8, 20, 8, 4, ROOF2[1]).poly([[8, 20], [16, 20], [12, 23]], WHITE); c.rect(6, 21, 2, 3, ROOF2[1]).rect(16, 21, 2, 3, ROOF2[1]); },
  clinic(c, k) { c.rect(4, 9, 3, 5, k.H).rect(17, 9, 3, 5, k.d).rect(10, 22, 4, 2, ROOF1[1]).rect(9, 22, 1, 2, WALL[0]).rect(14, 22, 1, 2, WALL[0]).rect(17, 22, 3, 2, SKY[1]); },
  market(c, k) { c.rect(6, 20, 12, 4, ROOF1[1]).rect(6, 20, 1, 4, ROOF1[3]).poly([[8, 19], [16, 19], [12, 24]], WHITE); c.rect(10, 18, 4, 1, k.s).rect(11, 20, 2, 4, ROOF3[1]).rect(11, 20, 2, 1, ROOF3[0]).rect(15, 22, 2, 1, SKY[2]); },
  cafe(c) { c.rect(7, 20, 2, 4, ROOF2[1]).rect(15, 20, 2, 4, ROOF2[1]).rect(8, 22, 8, 2, ROOF2[1]).rect(9, 22, 6, 1, ROOF2[3]).dots([[4, 13], [19, 13]], SKY[1]); },
  center(c, k) { c.rect(8, 14, 8, 1, HAIR.white[1]).rect(9, 13, 6, 1, HAIR.white[2]).rect(11, 13, 2, 1, k.s).rect(8, 19, 8, 1, ROOF1[3]).rect(8, 20, 8, 1, ROOF1[0]).rect(4, 22, 16, 1, SKY[1]).rect(1, 23, 22, 1, SKY[2]); }
};

/* ---------- 6. Rooms, 160 by 112 (10 by 7 tiles) ---------- */
/* The wall is at the top, the floor below it. The helper stands behind the desk: put the 16 by 24 helper at x 72, y 38.
   The quest board is in the same place in every room: x 108, y 7, 36 by 23. The way out is the mat at the bottom. */
const FLOOR = {
  planks: (a, b, c) => (x, y) => { const row = Math.floor((y - 37) / 7), at = (y - 37) % 7; return at === 6 || (x + row * 23) % 46 === 0 ? c : chance(Math.floor((x + row * 23) / 46), row) > .6 ? b : a; },
  tiles: (a, b, c, n = 10) => (x, y) => { const i = Math.floor(x / n), j = Math.floor((y - 37) / n); return x % n === 0 || (y - 37) % n === 0 ? c : (i + j) % 2 ? a : b; }
};
const shade = (c, x, y, w, h = 2) => c.rect(x, y, w, h, (i, j) => c.get(i, j) ? SKY[0] === c.get(i, j) ? SKY[0] : '#b7c6d8' : undefined);
const shell = (c, wall, low, floor) => {
  c.rect(0, 0, 160, 112, floor).rect(0, 0, 160, 37, wall);
  c.rect(0, 0, 160, 3, ROOF2[1]).rect(0, 3, 160, 1, INK).rect(0, 4, 160, 2, (x, y) => y === 4 ? WALL[0] : WALL[1]);
  c.rect(0, 29, 160, 6, low).rect(0, 29, 160, 1, SKY[1]).rect(0, 35, 160, 1, WHITE).rect(0, 36, 160, 1, INK).rect(0, 37, 160, 2, '#b7c6d8');
  c.rect(0, 0, 3, 112, ROOF2[1]).rect(3, 3, 1, 109, INK).rect(157, 0, 3, 112, ROOF2[1]).rect(156, 3, 1, 109, INK).rect(4, 37, 2, 72, '#b7c6d8');
  c.rect(0, 108, 160, 4, ROOF2[1]).rect(3, 108, 154, 1, INK).rect(60, 108, 40, 4, floor).rect(59, 108, 1, 4, INK).rect(100, 108, 1, 4, INK);
  c.box(66, 101, 28, 9, ROOF3[1]).rect(68, 103, 24, 5, ROOF3[2]).rect(70, 105, 20, 1, SKY[2]);
};
const board = c => own(c, o => {                                    // the quest board: notes, no words
  o.rect(109, 8, 34, 21, ROOF1[1]).rect(109, 8, 34, 1, ROOF1[3]).rect(111, 10, 30, 17, SKY[2]).rect(111, 10, 30, 1, SKY[0]);
  [[113, 12, 7, 8], [122, 13, 8, 6], [132, 12, 7, 7], [113, 22, 9, 4], [124, 21, 6, 5], [132, 21, 7, 5]].forEach(([x, y, w, h], i) => { o.rect(x, y, w, h, WHITE).rect(x + 1, y + h, w, 1, SKY[0]).set(x + (w >> 1), y, i % 2 ? ROOF1[1] : ROOF3[1]); for (let j = 2; j < h - 1; j += 2) o.rect(x + 1, y + j, w - 2 - (j % 4 ? 0 : 2), 1, STONE[2]); });
});
const desk = (c, more) => { shade(c, 54, 81, 54, 3); own(c, o => {
  o.rect(54, 62, 52, 7, SKY[3]).rect(54, 62, 52, 1, WHITE).rect(54, 68, 52, 1, SKY[1]).rect(56, 69, 48, 12, ROOF3[1]).rect(56, 69, 48, 1, ROOF3[0]).rect(103, 69, 1, 12, ROOF3[0]).rect(56, 80, 48, 1, ROOF3[0]);
  [59, 74, 89].forEach(x => o.rect(x, 72, 12, 7, ROOF3[0]).rect(x + 1, 73, 11, 6, ROOF3[2])); }); if (more) own(c, more); };
const papers = (o, x, y) => o.rect(x, y, 9, 4, WHITE).rect(x + 1, y + 1, 6, 1, STONE[2]).rect(x + 1, y + 3, 4, 1, STONE[2]);
const books = (o, x, y, w, h) => { let i = 0; for (let at = x; at < x + w; i++) { const t = 1 + Math.floor(chance(at, y) * 2.4), hh = h - Math.floor(chance(y, at) * 3), k = [ROOF1[1], SKY[1], WHITE, ROOF3[1], STONE[1], ROOF2[1], SKY[2]][Math.floor(chance(at + 3, y + i) * 7)]; o.rect(at, y + h - hh, Math.min(t, x + w - at), hh, k); at += t; if (i % 4 === 3) at++; } };
const bookcase = (c, x, y, w, h) => { shade(c, x, y + h, w + 2); own(c, o => { o.rect(x, y, w, h, SKY[1]).rect(x, y, w, 1, SKY[3]).rect(x + w - 1, y, 1, h, SKY[0]); for (let j = y + 2; j + 8 < y + h; j += 10) { o.rect(x + 2, j, w - 4, 8, GLASS[0]); books(o, x + 2, j + 1, w - 4, 7); o.rect(x + 2, j + 8, w - 4, 1, SKY[3]); } }); };
const view = (c, x, y, w, h, out) => { own(c, o => { o.rect(x, y, w, h, WHITE).rect(x + 2, y + 2, w - 4, h - 4, SKY[2]); if (out) out(o); else { leaves(o, x + w * .3, y + h - 5, w * .22, 4); leaves(o, x + w * .7, y + h - 4, w * .25, 3.5); o.rect(x + 2, y + h - 3, w - 4, 1, LEAF[2]); } o.rect(x + (w >> 1), y + 2, 1, h - 4, WHITE).rect(x, y + h - 2, w, 2, WHITE).rect(x, y + h - 1, w, 1, WALL[1]).rect(x + 3, y + 3, 3, 1, WHITE).rect(x + 3, y + 4, 1, 2, WHITE); }); };
const bigPlant = (c, x, y) => { shade(c, x, y, 14); own(c, o => { [[6, -17, 3, 6], [2, -13, 3, 5], [10, -13, 3, 5], [6, -11, 5, 4]].forEach(([a, b, r, s]) => leaves(o, x + a, y + b, r, s)); o.rect(x + 2, y - 8, 9, 8, WHITE).rect(x + 2, y - 8, 9, 2, SKY[1]).rect(x + 9, y - 6, 2, 6, WALL[1]); }); };
const chair = (c, x, y, back = true) => { shade(c, x, y + 15, 13); own(c, o => { if (back) o.rect(x, y, 12, 8, ROOF1[1]).rect(x, y, 12, 1, ROOF1[3]).rect(x + 2, y + 3, 8, 3, ROOF1[2]); o.rect(x, y + 8, 12, 4, ROOF3[2]).rect(x, y + 8, 12, 1, ROOF3[3]).rect(x, y + 12, 2, 3, SLATE[1]).rect(x + 10, y + 12, 2, 3, SLATE[1]); if (!back) o.rect(x, y + 2, 12, 9, ROOF1[1]).rect(x, y + 2, 12, 1, ROOF1[3]).rect(x + 2, y + 5, 8, 3, ROOF1[0]); }); };
const roundTable = (c, x, y, r = 11, top = SKY[3]) => { shade(c, x - 5, y + 13, 14); own(c, o => { o.rect(x - 1, y + 2, 3, 12, SLATE[2]).rect(x - 5, y + 13, 11, 2, SLATE[1]).ellipse(x, y + 1, r, r * .5, SKY[0]).ellipse(x, y, r, r * .5, top); o.rect(x - r + 4, y - 3, 6, 1, WHITE); }); };
const mug = (o, x, y, k = ROOF1[1]) => o.rect(x, y, 3, 3, k).set(x + 3, y + 1, k).rect(x, y, 3, 1, WHITE);
const rug = (c, x, y, rx, ry) => c.ellipse(x, y, rx, ry, ROOF3[1]).ellipse(x, y, rx - 1, ry - 1, SKY[1]).ellipse(x, y, rx - 3, ry - 3, SKY[2]).ellipse(x, y, rx - 4, ry - 4, SKY[1]);
const frame = (c, x, y, w, h, inside) => own(c, o => { o.rect(x, y, w, h, ROOF3[1]).rect(x, y, w, 1, ROOF3[3]).rect(x + 2, y + 2, w - 4, h - 4, WHITE); inside(o); });
const boxes = (o, x, y, w, h) => o.rect(x, y, w, h, STONE[2]).rect(x, y, w, 3, STONE[3]).rect(x, y + 3, w, 1, STONE[1]).rect(x + (w >> 1) - 1, y, 3, h - 3, SKY[1]).rect(x + w - 1, y + 3, 1, h - 3, STONE[1]);

const ROOMS = {
  welcome(c) {
    shell(c, SKY[3], WHITE, FLOOR.planks('#e6edf5', '#edf2f8', '#cfdae6'));
    rug(c, 80, 93, 32, 9);
    bookcase(c, 9, 11, 24, 33); view(c, 38, 8, 26, 19);
    frame(c, 71, 7, 19, 18, o => heart(o, 74, 11));
    board(c); bigPlant(c, 140, 50);
    desk(c, o => { papers(o, 60, 63); o.rect(89, 57, 13, 9, ROOF1[1]).rect(89, 57, 13, 1, ROOF1[3]).rect(90, 65, 12, 1, WHITE); });
    heart(c, 92, 58, false);
    chair(c, 124, 62); chair(c, 140, 62); roundTable(c, 24, 72, 13); own(c, o => { o.rect(16, 69, 7, 3, WHITE).rect(17, 70, 4, 1, SKY[0]).rect(26, 71, 7, 3, ROOF1[1]).rect(26, 71, 7, 1, ROOF1[3]); });
  },
  home(c) {
    shell(c, '#eef4fb', SKY[3], FLOOR.planks('#e3ebf3', '#ebf1f7', '#cbd7e4'));
    rug(c, 80, 93, 30, 8);
    view(c, 24, 7, 26, 17); own(c, o => o.rect(21, 6, 32, 2, ROOF1[1]).rect(21, 8, 5, 12, ROOF3[2]).rect(23, 8, 1, 12, ROOF3[0]).rect(48, 8, 5, 12, ROOF3[2]).rect(50, 8, 1, 12, ROOF3[0]));
    shade(c, 8, 47, 58); own(c, o => {                              // kitchen: cupboards, a sink, a stove, a fridge
      o.rect(8, 27, 40, 6, SKY[3]).rect(8, 27, 40, 1, WHITE).rect(8, 33, 40, 14, SKY[1]).rect(8, 33, 40, 1, SKY[0]); [9, 19].forEach(x => o.rect(x, 35, 9, 11, SKY[0]).rect(x + 1, 36, 8, 10, SKY[2]).rect(x + 6, 40, 1, 2, INK));
      o.rect(12, 28, 12, 4, STONE[1]).rect(13, 29, 10, 3, STONE[2]).rect(17, 25, 1, 4, STONE[0]).rect(17, 25, 3, 1, STONE[0]);
      o.rect(30, 27, 17, 20, WHITE).rect(30, 27, 17, 6, SLATE[0]).rect(32, 29, 5, 2, SLATE[2]).rect(40, 29, 5, 2, SLATE[2]).rect(32, 38, 13, 7, GLASS[0]).rect(33, 39, 4, 1, GLASS[2]).rect(32, 35, 13, 1, STONE[1]).rect(46, 33, 1, 14, WALL[1]);
      o.rect(52, 14, 14, 33, WHITE).rect(52, 14, 14, 1, WHITE).rect(64, 14, 2, 33, WALL[1]).rect(52, 25, 14, 1, STONE[1]).rect(54, 20, 1, 4, STONE[0]).rect(54, 28, 1, 6, STONE[0]).rect(58, 17, 4, 4, SKY[1]).rect(59, 29, 3, 4, ROOF3[1]); });
    own(c, o => o.rect(38, 22, 8, 5, ROOF1[1]).rect(38, 22, 8, 1, ROOF1[3]).rect(36, 23, 12, 1, ROOF1[1]).rect(41, 20, 2, 2, STONE[1]));
    frame(c, 71, 9, 18, 15, o => { o.poly([[74, 16], [80, 12], [86, 16]], ROOF1[1]); o.rect(76, 16, 9, 5, SKY[2]).rect(79, 17, 3, 4, ROOF3[1]); });
    board(c);
    desk(c, o => { papers(o, 60, 63); o.rect(94, 60, 1, 5, STONE[1]).rect(91, 56, 7, 4, SKY[1]).rect(92, 55, 5, 1, SKY[2]).rect(92, 65, 5, 1, STONE[1]); });
    own(c, o => o.rect(73, 65, 3, 1, SLATE[2]).rect(76, 64, 2, 3, SLATE[2]));   // keys
    shade(c, 9, 95, 36); own(c, o => { o.rect(9, 68, 34, 13, ROOF1[1]).rect(9, 68, 34, 2, ROOF1[3]).rect(26, 70, 1, 11, ROOF1[0]).rect(8, 76, 5, 18, ROOF1[2]).rect(39, 76, 5, 18, ROOF1[1]).rect(8, 76, 5, 1, ROOF1[3]).rect(39, 76, 5, 1, ROOF1[3]).rect(13, 81, 26, 7, ROOF3[2]).rect(13, 81, 26, 1, ROOF3[3]).rect(26, 82, 1, 6, ROOF3[0]).rect(13, 88, 26, 5, ROOF1[0]).rect(14, 73, 8, 8, SKY[2]).rect(14, 73, 8, 1, WHITE); });
    shade(c, 124, 88, 32); own(c, o => boxes(o, 136, 56, 17, 15)); own(c, o => boxes(o, 124, 71, 15, 16)); own(c, o => boxes(o, 139, 72, 16, 16)); own(c, o => o.rect(127, 64, 8, 7, WHITE).rect(127, 64, 8, 1, SKY[1])); pot(c, 128, 71, 6, 8);
  },
  rights(c) {
    shell(c, SKY[2], WHITE, FLOOR.tiles('#e4ebf3', '#f3f6fa', '#d3dde9', 12));
    c.rect(56, 84, 48, 24, ROOF3[1]).rect(58, 84, 44, 24, ROOF3[2]).rect(60, 84, 1, 24, SKY[1]).rect(99, 84, 1, 24, SKY[1]); c.box(66, 101, 28, 9, ROOF1[1]).rect(68, 103, 24, 5, ROOF1[2]);
    [6, 62, 95, 145].forEach(x => { c.rect(x, 6, 9, 32, INK); column(c, x + 1, 6, 7, 31); });
    bookcase(c, 17, 10, 21, 35); bookcase(c, 39, 10, 21, 35);
    own(c, o => scales(o, 72, 11, ROOF1[1], ROOF3[1]));
    board(c);
    desk(c, o => { papers(o, 74, 63); o.rect(58, 63, 10, 2, ROOF1[1]).rect(59, 61, 9, 2, SKY[1]).rect(58, 59, 9, 2, WHITE).rect(95, 61, 7, 4, STONE[2]).rect(97, 57, 1, 4, ROOF1[1]).rect(99, 58, 1, 3, STONE[1]); });
    shade(c, 136, 66, 20); own(c, o => { o.rect(136, 42, 17, 24, STONE[2]).rect(136, 42, 17, 2, STONE[3]).rect(151, 44, 2, 22, STONE[1]); [46, 53, 60].forEach(y => o.rect(138, y, 12, 5, STONE[3]).rect(142, y + 2, 4, 1, SLATE[1]).rect(138, y + 5, 12, 1, STONE[1])); }); pot(c, 141, 42, 6, 7);
    chair(c, 12, 60); chair(c, 28, 60); bigPlant(c, 8, 100); bigPlant(c, 139, 100);
  },
  workshop(c) {
    shell(c, '#e3ebf4', STONE[3], FLOOR.tiles('#d6dfe9', '#dde5ee', '#c2cedb', 20));
    own(c, o => { o.rect(9, 7, 52, 21, WHITE); for (let y = 9; y < 28; y += 3) for (let x = 11; x < 60; x += 3) o.set(x, y, WALL[1]); });
    const t = { k: ROOF1[1], l: SLATE[1], d: SLATE[0] };
    c.map(13, 9, ['l...l', 'l...l', 'll.ll', '.lll.', '..l..', '..l..', '..l..', '..l..', '..l..', '..l..', '.lll.', 'll.ll', 'l...l'], t);
    c.map(22, 9, ['ddddddd', 'ddddddd', '..kkk..', '..kkk..', '..kkk..', '..kkk..', '..kkk..', '..kkk..', '..kkk..', '..kkk..'], t);
    c.map(33, 10, ['kkkk...........', 'k..kllllllllll.', 'k..klllllllllll', 'kkkklllllllll..', '...l.l.l.l.l...'], t);
    c.map(34, 18, ['kkkklllll', 'kkkklllll', 'kkkk.....'], t).map(51, 9, ['.kk.', '.kk.', '.kk.', '.kk.', '.dd.', '..l.', '..l.', '..l.', '..l.', '..l.'], t);
    shade(c, 8, 51, 56); own(c, o => { o.rect(8, 34, 54, 5, SKY[3]).rect(8, 34, 54, 1, WHITE).rect(8, 39, 54, 2, SKY[0]).rect(10, 41, 4, 10, ROOF3[1]).rect(56, 41, 4, 10, ROOF3[1]).rect(14, 46, 42, 2, ROOF3[0]).rect(20, 42, 9, 4, SKY[1]).rect(34, 41, 12, 5, STONE[1]); });
    own(c, o => o.rect(14, 31, 10, 4, SLATE[2]).rect(12, 30, 5, 3, SLATE[3]).rect(21, 30, 5, 3, SLATE[3]).rect(17, 35, 4, 2, SLATE[1]));
    own(c, o => o.rect(42, 30, 12, 6, ROOF3[1]).rect(42, 30, 12, 1, ROOF3[3]).rect(46, 28, 4, 2, SLATE[1]));
    own(c, o => o.ellipse(80, 16, 8, 8, WHITE)); gear(c, 75, 11);
    board(c);
    desk(c, o => { o.rect(58, 57, 12, 7, STONE[2]).rect(58, 57, 12, 1, WHITE).rect(60, 59, 6, 2, GLASS[0]).rect(57, 64, 14, 2, STONE[1]).rect(60, 62, 1, 1, SLATE[1]).rect(63, 62, 1, 1, SLATE[1]).rect(66, 62, 1, 1, SLATE[1]).ellipse(96, 62, 5, 4, ROOF1[1]).rect(89, 63, 15, 2, ROOF1[2]).rect(94, 58, 2, 4, ROOF1[3]); papers(o, 76, 63); });
    shade(c, 126, 88, 28); own(c, o => { o.rect(128, 58, 24, 27, ROOF1[1]).rect(128, 58, 24, 2, ROOF1[3]).rect(150, 60, 2, 25, ROOF1[0]); [62, 69, 76].forEach(y => o.rect(130, y, 19, 5, ROOF3[1]).rect(136, y + 2, 7, 1, SKY[3])); o.rect(129, 85, 4, 3, SLATE[0]).rect(146, 85, 4, 3, SLATE[0]); });
    own(c, o => { o.rect(132, 52, 7, 6, WHITE).rect(132, 54, 7, 3, SKY[1]).rect(141, 53, 7, 5, STONE[2]).rect(141, 55, 7, 2, ROOF3[1]); });
    shade(c, 10, 93, 38); own(c, o => { o.rect(10, 70, 34, 4, STONE[3]).rect(10, 70, 34, 1, WHITE).rect(10, 74, 34, 2, STONE[1]); [[14, -4], [38, 4]].forEach(([x, d]) => { o.line(x, 76, x - 4, 92, ROOF3[1]).line(x + 1, 76, x - 3, 92, ROOF3[1]).line(x + 1, 76, x + 5, 92, ROOF3[0]).line(x + 2, 76, x + 6, 92, ROOF3[0]).rect(x - 2, 85, 7, 1, ROOF3[0]); }); });
  },
  school(c) {
    shell(c, '#eaf3fc', SKY[2], FLOOR.planks('#e6edf5', '#eef3f8', '#cfdae6'));
    own(c, o => { o.rect(9, 7, 54, 21, SKY[1]).rect(9, 7, 54, 1, SKY[3]).rect(11, 9, 50, 16, ROOF2[1]).rect(11, 9, 50, 1, ROOF2[0]).rect(9, 27, 54, 1, SKY[0]); });
    // chalk drawings: a house, a tree, three shapes
    c.line(15, 16, 20, 11, SKY[3]).line(20, 11, 25, 16, SKY[3]).line(16, 16, 16, 22, SKY[3]).line(24, 16, 24, 22, SKY[3]).line(16, 22, 24, 22, SKY[3]).rect(19, 18, 3, 4, SKY[0]);
    c.ellipse(32, 14, 3, 3, LEAF[3]).ellipse(32, 14, 1, 1, ROOF2[1]).rect(32, 18, 1, 5, SKY[3]);
    c.ellipse(43, 17, 4, 4, WHITE).ellipse(43, 17, 3, 3, ROOF2[1]).line(50, 21, 54, 13, WHITE).line(54, 13, 58, 21, WHITE).line(50, 21, 58, 21, WHITE).rect(38, 26, 6, 1, WHITE).rect(48, 26, 4, 1, SKY[0]);
    clock(c, 80, 16, 8);
    board(c); bookcase(c, 9, 34, 26, 13);
    own(c, o => o.rect(24, 32, 5, 1, SLATE[1]).ellipse(26, 26, 4, 4, ROOF3[2]).rect(24, 24, 3, 3, LEAF[2]).rect(27, 27, 2, 2, LEAF[2]).set(24, 23, SKY[2]).rect(26, 31, 1, 1, SLATE[1]));
    bigPlant(c, 140, 50);
    desk(c, o => { papers(o, 74, 63); o.rect(58, 63, 11, 2, ROOF1[1]).rect(59, 61, 10, 2, WHITE).rect(58, 59, 10, 2, SKY[0]).rect(96, 60, 5, 5, SKY[1]).rect(96, 57, 1, 3, ROOF1[1]).rect(98, 56, 1, 4, WHITE).rect(100, 58, 1, 2, ROOF3[1]); });
    [[9, 62], [27, 62], [121, 62], [139, 62], [9, 86], [139, 86]].forEach(([x, y], i) => { shade(c, x, y + 19, 15); chair(c, x + 1, y + 5, false); own(c, o => { o.rect(x, y, 14, 6, SKY[3]).rect(x, y, 14, 1, WHITE).rect(x, y + 6, 14, 2, SKY[0]); if (i % 2) o.rect(x + 3, y + 2, 6, 3, ROOF3[1]).rect(x + 6, y + 2, 1, 3, WHITE); else o.rect(x + 3, y + 2, 7, 3, WHITE).rect(x + 4, y + 3, 4, 1, STONE[1]); }); });
  },
  clinic(c) {
    shell(c, '#f3f8fd', SKY[2], FLOOR.tiles('#edf4fb', '#ffffff', '#d5e3f1', 8));
    own(c, o => o.rect(8, 7, 44, 2, STONE[1]).rect(9, 9, 6, 27, ROOF3[2]).rect(11, 9, 1, 27, ROOF3[0]).rect(14, 9, 1, 27, ROOF3[3]));
    own(c, o => { o.rect(20, 10, 13, 18, WHITE).rect(20, 10, 13, 1, SKY[2]); [[25, 12, 3], [23, 16, 2], [28, 16, 2], [22, 20, 1], [25, 20, 1], [28, 20, 1], [30, 20, 1], [22, 23, 1], [24, 23, 1], [26, 23, 1], [28, 23, 1], [30, 23, 1]].forEach(([x, y, n]) => o.rect(x, y, n, n, INK)); });
    own(c, o => { o.rect(38, 10, 20, 17, WHITE).rect(38, 10, 20, 1, SKY[2]).rect(57, 11, 1, 16, WALL[1]).rect(47, 10, 1, 17, WALL[1]); }); cross(c, 44, 14, 9);
    cross(c, 73, 9, 15); board(c); bigPlant(c, 140, 50);
    shade(c, 10, 79, 42); own(c, o => { o.rect(10, 56, 40, 12, SKY[2]).rect(10, 56, 40, 1, WHITE).rect(10, 56, 11, 11, WHITE).rect(12, 58, 8, 6, WALL[2]).rect(10, 67, 40, 3, ROOF3[1]).rect(12, 70, 3, 8, STONE[1]).rect(45, 70, 3, 8, STONE[1]).rect(15, 73, 30, 1, STONE[1]).rect(32, 57, 4, 10, WHITE); });
    desk(c, o => { o.rect(58, 56, 12, 8, SLATE[1]).rect(59, 57, 10, 6, GLASS[2]).rect(60, 58, 3, 1, GLASS[3]).rect(62, 64, 4, 1, SLATE[1]).rect(60, 65, 8, 1, SLATE[1]); papers(o, 75, 63); o.rect(96, 59, 5, 6, WHITE).rect(96, 61, 5, 2, SKY[1]).rect(97, 57, 3, 2, ROOF1[1]); });
    chair(c, 124, 62); chair(c, 140, 62); chair(c, 140, 82);
    shade(c, 10, 101, 16); own(c, o => { o.rect(10, 97, 15, 4, STONE[2]).rect(10, 97, 15, 1, WHITE).rect(16, 84, 3, 13, STONE[2]).rect(12, 82, 11, 5, WHITE).rect(14, 83, 7, 2, SKY[0]); });
  },
  market(c) {
    shell(c, SKY[3], STONE[3], FLOOR.tiles('#e4ebf3', '#edf2f8', '#cfdae6', 16));
    // a big window: the bus is outside
    view(c, 8, 7, 56, 23, o => { o.rect(10, 9, 52, 17, SKY[2]).rect(10, 23, 52, 5, STONE[1]); leaves(o, 56, 16, 5, 6);
      o.rect(15, 11, 35, 14, ROOF1[1]).rect(15, 11, 35, 1, ROOF1[3]).rect(17, 13, 31, 6, SKY[3]); [22, 28, 34, 40].forEach(x => o.rect(x, 13, 1, 6, ROOF1[1])); o.rect(41, 13, 5, 11, SKY[1]).rect(43, 13, 1, 11, ROOF1[0]).rect(15, 21, 25, 1, WHITE).rect(48, 21, 2, 2, SKY[3]).ellipse(22, 25, 2, 2, INK).ellipse(37, 25, 2, 2, INK).set(22, 25, STONE[2]).set(37, 25, STONE[2]); });
    c.rect(8, 6, 57, 1, INK); awning(c, 8, 5, 57, 3, 6, [ROOF1[0], ROOF1[1], ROOF1[3]], [WALL[1], WALL[3], WALL[3]]);
    own(c, o => o.ellipse(80, 16, 8, 8, STONE[3]).ellipse(80, 16, 6, 6, STONE[1]).ellipse(80, 16, 5, 5, SKY[3])); c.map(77, 12, ['...k...', '..kkk..', '.kkkkk.', 'kkkkkkk', '.k.k.k.', '.k.k.k.', 'kkkkkkk'], { k: ROOF1[1] });
    board(c);
    desk(c, o => { [[58, 3], [63, 2], [68, 1]].forEach(([x, n]) => { for (let i = 0; i < n; i++) o.rect(x, 64 - i * 2, 4, 1, WHITE).rect(x, 65 - i * 2, 4, 1, STONE[1]); }); papers(o, 77, 63); o.rect(93, 58, 10, 5, SLATE[1]).rect(94, 59, 6, 2, GLASS[2]).rect(92, 63, 12, 3, STONE[2]).rect(94, 64, 8, 1, SLATE[1]); });
    // boxes of greens, berries and eggs
    const crate = (x, y, k) => { shade(c, x, y + 11, 17); own(c, o => { for (let i = 0; i < 5; i++) { o.ellipse(x + 2 + i * 3, y + 1 - (i % 2), 2, 2, [LEAF[2], ROOF3[2], WALL[2]][k]); o.set(x + 1 + i * 3, y - (i % 2), [LEAF[3], SKY[2], WHITE][k]); } o.rect(x, y + 3, 16, 8, SKY[1]).rect(x, y + 3, 16, 1, SKY[3]).rect(x, y + 6, 16, 1, SKY[0]).rect(x, y + 9, 16, 1, SKY[0]).rect(x + 15, y + 3, 1, 8, SKY[0]); }); };
    crate(9, 48, 0); crate(27, 48, 2); crate(9, 66, 1); crate(27, 66, 0); crate(9, 84, 2);
    // the bus stop, and posts with a rope for the line
    shade(c, 136, 68, 14); own(c, o => o.rect(141, 44, 2, 24, SLATE[2]).rect(137, 67, 10, 2, SLATE[1]).rect(134, 36, 16, 13, ROOF1[1]).rect(134, 36, 16, 1, ROOF1[3])); c.map(137, 39, ['.wwwwwwww.', 'wwwwwwwwww', 'wsswsswssw', 'wwwwwwwwww', 'wwwwwwwwww', '.k......k.'], { w: WHITE, s: ROOF3[1], k: INK });
    shade(c, 118, 95, 34); own(c, o => { [118, 134, 150].forEach(x => o.rect(x, 78, 2, 16, STONE[2]).rect(x - 1, 76, 4, 3, STONE[3]).rect(x - 2, 93, 6, 2, STONE[1])); [120, 136].forEach(x => { for (let i = 0; i < 14; i++) o.rect(x + i, 81 + Math.round(3 * (1 - ((i - 6.5) / 6.5) ** 2)), 1, 2, ROOF1[1]); }); });
  },
  cafe(c) {
    shell(c, SKY[2], WHITE, FLOOR.tiles(SKY[3], '#ffffff', '#cfe0f0', 9));
    // shelves with cups, a coffee machine on the back counter
    own(c, o => { [13, 22].forEach(y => o.rect(9, y, 32, 2, ROOF3[1]).rect(9, y, 32, 1, ROOF3[3])); }); [[11, 9], [18, 9], [25, 9], [32, 9], [11, 18], [18, 18], [32, 18]].forEach(([x, y], i) => { c.rect(x, y, 4, 4, i % 3 === 1 ? ROOF1[1] : WHITE).rect(x + 3, y, 1, 4, i % 3 === 1 ? ROOF1[0] : WALL[0]).set(x + 4, y + 1, i % 3 === 1 ? ROOF1[1] : WHITE); }); pot(c, 25, 22, 5, 4);
    shade(c, 8, 48, 58); own(c, o => { o.rect(8, 31, 56, 5, SKY[3]).rect(8, 31, 56, 1, WHITE).rect(8, 36, 56, 12, ROOF1[1]).rect(8, 36, 56, 1, ROOF1[0]); [10, 24, 38, 51].forEach(x => o.rect(x, 38, 11, 8, ROOF1[0]).rect(x + 1, 39, 10, 7, ROOF1[2])); });
    own(c, o => { o.rect(44, 15, 18, 18, STONE[2]).rect(44, 15, 18, 3, STONE[3]).rect(60, 18, 2, 15, STONE[1]).rect(46, 19, 13, 3, SLATE[1]).rect(47, 20, 2, 1, SKY[1]).rect(51, 20, 2, 1, SKY[1]).rect(46, 25, 13, 6, SLATE[0]).rect(48, 23, 2, 3, SLATE[2]).rect(55, 23, 2, 3, SLATE[2]).rect(48, 28, 3, 3, WHITE).rect(55, 28, 3, 3, WHITE).rect(47, 12, 4, 3, WHITE).rect(53, 12, 4, 3, SKY[1]); });
    own(c, o => bubble(o, 69, 9)); own(c, o => o.map(82, 13, ['.wwwwwwwww.', 'wsssssssssw', 'wsssssssssw', 'wsswsswsssw', 'wsssssssssw', '.wwwwwwsww.', '......wsw..', '.......ww..'], { w: ROOF1[1], s: SKY[2] }));
    board(c);
    desk(c, o => { o.rect(57, 65, 14, 1, STONE[1]).ellipse(64, 62, 6, 4, SKY[2]).rect(57, 64, 14, 1, WHITE).rect(60, 61, 8, 3, WHITE).rect(60, 60, 8, 1, ROOF3[1]).set(64, 57, ROOF1[1]); mug(o, 92, 62); mug(o, 98, 63, ROOF3[1]); });
    [[26, 70], [134, 66]].forEach(([x, y], i) => { chair(c, x - 6, y - 14); roundTable(c, x, y, 13, WHITE); own(c, o => { mug(o, x - 7, y - 3); mug(o, x + 3, y - 2, ROOF3[1]); }); chair(c, x - 6, y + 13, false); });
  },
  center(c) {
    shell(c, '#eef5fc', WHITE, FLOOR.planks('#e3ebf3', '#ebf1f7', '#cbd7e4'));
    bunting(c, 5, 155, 5, 3, 8);
    porthole(c, 80, 20, 9); c.rect(80, 12, 1, 17, WALL[2]).rect(72, 20, 17, 1, WALL[2]);
    board(c);
    // a piano, and a frame with people
    shade(c, 9, 48, 36); own(c, o => { o.rect(9, 20, 34, 27, ROOF1[1]).rect(9, 20, 34, 2, ROOF1[3]).rect(41, 22, 2, 25, ROOF1[0]).rect(11, 24, 29, 6, ROOF1[2]).rect(8, 32, 36, 5, WHITE).rect(8, 37, 36, 2, ROOF1[0]).rect(18, 25, 12, 7, WHITE).rect(20, 27, 8, 1, STONE[1]).rect(20, 29, 6, 1, STONE[1]); for (let x = 11; x < 43; x += 3) o.rect(x, 32, 1, 3, INK); });
    frame(c, 49, 12, 16, 14, o => { [[53, ROOF1[1], SKIN.deep[1]], [57, ROOF3[1], SKIN.light[1]], [61, SKY[0], SKIN.tan[1]]].forEach(([x, k, s], i) => o.rect(x - 1, 19, 3, 5, k).rect(x - 1, 16 + (i % 2), 3, 3, s)); });
    bigPlant(c, 140, 50);
    desk(c, o => { papers(o, 60, 63); papers(o, 72, 64); o.rect(94, 60, 7, 5, SKY[1]).rect(94, 60, 7, 1, SKY[3]).rect(100, 61, 1, 4, SKY[0]); leaves(o, 97, 57, 4, 3); });
    rug(c, 29, 79, 19, 11); [[23, 53, true], [8, 62, true], [38, 62, true], [10, 82, false], [36, 82, false]].forEach(([x, y, b]) => chair(c, x, y, b)); 
    shade(c, 120, 87, 34); own(c, o => { o.rect(120, 64, 34, 13, SKY[3]).rect(120, 64, 34, 1, WHITE).rect(120, 77, 34, 2, SKY[0]).rect(122, 79, 3, 8, ROOF3[1]).rect(149, 79, 3, 8, ROOF3[1]); });
    own(c, o => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o.rect(124 + i * 2, 66 + j * 2, 2, 2, (i + j) % 2 ? ROOF1[1] : WHITE); }); mug(c, 137, 67); own(c, o => o.ellipse(147, 70, 4, 2, ROOF3[1]).ellipse(147, 69, 3, 1, LEAF[2]));
  }
};
const room = id => { const c = new Canvas(160, 112); ROOMS[id](c); return c; };

/* ---------- 7. Ground, stamp and the Home picture ---------- */
/* The textures of the ground. Each one repeats without a seam. */
const grassAt = (x, y) => { const i = x & 15, j = y & 15; return ({ '3,4': GRASS[0], '4,3': GRASS[1], '2,3': GRASS[1], '11,11': GRASS[0], '10,10': GRASS[1], '12,10': GRASS[1], '7,8': GRASS[3], '13,3': GRASS[3], '5,13': GRASS[3], '14,14': GRASS[1], '8,1': GRASS[1] })[`${i},${j}`] || GRASS[2]; };
const pathAt = (x, y) => { const i = x & 15, j = y & 15; return ({ '2,3': PATH[1], '3,3': PATH[1], '10,1': PATH[3], '11,6': PATH[1], '5,10': PATH[3], '6,10': PATH[3], '13,12': PATH[1], '14,12': PATH[1], '1,13': PATH[3], '7,14': PATH[1], '8,6': PATH[3] })[`${i},${j}`] || PATH[2]; };
const squareAt = (x, y) => { const i = x & 7, j = y & 7; return i === 7 || j === 7 ? PATH[1] : i === 0 && j === 0 ? PATH[3] : ((x >> 3) + (y >> 3)) % 2 ? '#e9f1f9' : PATH[2]; };
const grass = () => new Canvas(16, 16).rect(0, 0, 16, 16, grassAt);
const flower = (c, x, y, a = WHITE) => c.rect(x - 1, y, 3, 1, a).rect(x, y - 1, 1, 3, a).set(x, y, ROOF1[1]).set(x, y + 2, LEAF[2]).set(x + 1, y + 3, LEAF[2]);
const lamp = (c, x, y) => own(c, o => o.rect(x + 2, y + 7, 1, 17, SLATE[1]).rect(x + 1, y + 23, 3, 2, SLATE[1]).rect(x, y + 1, 5, 6, SKY[3]).rect(x, y, 5, 1, ROOF1[1]).rect(x + 1, y - 1, 3, 1, ROOF1[1]).rect(x + 3, y + 2, 1, 4, SKY[2]).rect(x, y + 6, 5, 1, ROOF1[1]));
/* A round fountain, 60 by 48. */
const fountain = () => {
  const c = new Canvas(60, 48), water = (x, y) => { const d = (x + y * 3) % 17; return d === 0 || d === 1 ? WHITE : d === 8 ? SKY[2] : SKY[1]; };
  own(c, o => o.ellipse(29.5, 34, 27, 11, STONE[1]).ellipse(29.5, 31, 27, 11, STONE[3]).ellipse(29.5, 30, 27, 10.5, WHITE).ellipse(29.5, 31, 23, 8, STONE[1]));
  for (let x = 6; x < 54; x += 8) c.rect(x, 39 + Math.round(4 * Math.sqrt(Math.max(0, 1 - ((x - 29.5) / 27) ** 2))) - 2, 1, 3, STONE[0]);
  c.ellipse(29.5, 32, 22, 7, SKY[0]).ellipse(29.5, 32.5, 21, 6, water);
  c.ellipse(29.5, 34, 9, 2.6, WHITE).ellipse(29.5, 34, 7, 1.6, SKY[2]);
  own(c, o => o.rect(27, 20, 6, 14, STONE[3]).rect(31, 20, 2, 14, STONE[1]).rect(27, 20, 1, 14, WHITE).ellipse(29.5, 19, 11, 3.4, STONE[1]).ellipse(29.5, 17.5, 11, 3.2, STONE[3]).ellipse(29.5, 17.5, 8.5, 2, SKY[1]));
  c.rect(29, 6, 2, 12, SKY[1]).rect(29, 6, 1, 12, WHITE).dots([[28, 5], [31, 5], [27, 6], [32, 6], [26, 8], [33, 8], [25, 10], [34, 10], [24, 13], [35, 13]], SKY[1]).dots([[29, 4], [30, 4], [26, 7], [33, 7], [25, 11], [34, 11]], WHITE);
  [21, 38].forEach(x => c.rect(x, 20, 1, 12, SKY[2]).rect(x, 22, 1, 2, WHITE).rect(x, 27, 1, 2, WHITE));
  return c;
};
/* A small garden for the square, 60 by 52: a low stone border, trees, flowers and a bench. */
const garden = flip => {
  const c = new Canvas(60, 52);
  const o = new Canvas(60, 52);
  o.rect(0, 12, 60, 40, STONE[1]).rect(1, 12, 58, 37, STONE[3]).rect(1, 12, 58, 1, WHITE).rect(3, 14, 54, 33, GRASS[1]).rect(3, 14, 54, 1, STONE[1]).rect(4, 16, 52, 31, grassAt);
  for (let x = 7; x < 60; x += 9) o.rect(x, 48, 1, 1, STONE[1]).rect(x, 12, 1, 2, STONE[2]);
  for (let y = 20; y < 48; y += 9) o.rect(1, y, 2, 1, STONE[2]).rect(57, y, 2, 1, STONE[2]);
  own(o, k => { bush(k, 24, 27, 30, 8); flowers(k, [[28, 22], [33, 24], [39, 22], [44, 24], [49, 22]]); });
  o.paste(tree(24, 38), 2, 4);
  bench(o, 32, 33, 20);
  [[29, 42], [35, 45], [42, 43], [49, 45], [54, 40], [8, 44]].forEach(([x, y], i) => flower(o, x, y - 1, i % 2 ? SKY[1] : WHITE));
  c.paste(o, 0, 0, flip); return c;
};
/* The ground of the whole town, and the land around it: grass, roads with stone edges, the square, and what grows there. Buildings are separate pictures. */
const groundAll = () => {
  const { TILE, PIXEL, WIDE, HIGH, roads, square, inSquare, buildings, ground: G } = TOWN, w = G.width / PIXEL, h = G.height / PIXEL, c = new Canvas(w, h), X = v => Math.round((v * TILE - G.x) / PIXEL), Y = v => Math.round((v * TILE - G.y) / PIXEL), S = TILE / PIXEL;
  c.rect(0, 0, w, h, grassAt);
  /* One shape for the roads and the square, so the stone edge goes around every corner. The long roads go on to the end of the picture. */
  const on = new Uint8Array(w * h), fill = (x, y, a, b) => { for (let j = Math.max(0, y); j < Math.min(h, y + b); j++) on.fill(1, j * w + Math.max(0, x), j * w + Math.min(w, x + a)); }, is = (x, y) => x < 0 || x >= w || y < 0 || y >= h || on[y * w + x];
  roads.forEach(([x, y, a, b]) => a > b ? fill(0, Y(y), w, b * S) : fill(X(x), Y(y) - S, a * S, b * S + 2 * S)); fill(X(square[0]), Y(square[1]) - 8, square[2] * S, square[3] * S + 16);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!on[y * w + x]) continue;
    let d = 9; for (let k = 1; k < 5 && d === 9; k++) for (const [i, j] of [[k, 0], [-k, 0], [0, k], [0, -k], [k, k], [-k, k], [k, -k], [-k, -k]]) if (!is(x + i, y + j)) { d = k; break; }
    c.set(x, y, d === 1 ? STONE[1] : d < 4 ? ((d === 2 || d === 3) && (x % 9 === 0 && (!is(x, y - d) || !is(x, y + d)) || y % 9 === 0 && (!is(x - d, y) || !is(x + d, y))) ? STONE[2] : STONE[3]) : d === 4 ? PATH[0] : pathAt(x, y));
  }
  /* The square */
  const sx = X(square[0]), sy = Y(square[1]), sw = square[2] * S, sh = square[3] * S;
  for (let y = 0; y < sh; y++) for (let x = 4; x < sw - 4; x++) c.set(sx + x, sy + y, y === 0 || y === sh - 1 ? STONE[2] : squareAt(x, y));
  [[inSquare.gardens[0], garden(false)], [inSquare.gardens[1], garden(true)], [inSquare.fountain, fountain()]].forEach(([[x, y], o]) => c.paste(o, sx + x, sy + y));
  /* Each door has an open place in the stone edge, and a darker line of grass under the walls. */
  buildings.forEach(b => {
    const x = X(b.tile.x), y = Y(b.tile.y + HIGH), m = X(b.tile.x + WIDE / 2), half = Math.max(17, b.opening.w / PIXEL / 2 + 7);
    c.rect(x + 1, y - 3, WIDE * S - 2, 3, GRASS[1]);
    c.rect(m - half, y - 3, half * 2, 9, pathAt).rect(m - half - 1, y - 3, 1, 7, STONE[1]).rect(m + half, y - 3, 1, 7, STONE[1]);
  });
  /* Plants. Every x and y here is in tiles; y is where the plant stands. */
  const plant = (o, x, y) => c.paste(o, X(x) - (o.w >> 1), Y(y) - o.h), shrub = (x, y, n, tall = 7) => own(c, o => { bush(o, X(x) - (n >> 1), Y(y), n, tall); flowers(o, [...Array(n >> 2).keys()].map(i => [X(x) - (n >> 1) + 2 + i * 4, Y(y) - 4 - (i % 2) * 2])); }), meadow = (x, y) => [[0, 0], [5, 3], [-5, 4]].forEach(([i, j], k) => flower(c, X(x) + i, Y(y) + j, k % 2 ? SKY[1] : WHITE));
  plant(tree(30, 46), 16.5, 4.55); shrub(16.1, 4.85, 12); shrub(17, 4.85, 10);
  [7.98, 25].forEach(x => { shrub(x, 3.4, 13); meadow(x, 4); });
  [7.98, 25].forEach(x => { shrub(x, 10.4, 13); meadow(x, 11); });
  [[8.35, 26], [12.15, 26], [20.85, 26], [24.65, 26]].forEach(([x, n], i) => { plant(tree(n, 38), x, 17.2); shrub(x + (i % 2 ? .2 : -.2), 18.1, 16); meadow(x, 18.4); });
  /* The land around the town. The same “random” places every time. */
  for (let x = -19.5; x < 53; x += 1.45) {
    const r = chance(Math.round(x * 20), 3), wide = 22 + Math.floor(r * 10);
    if (Math.abs(x - 16.5) > 1 ) plant(tree(wide, wide + 12), x + r * .6, -.35 - (r > .5 ? .5 : 0));
  }
  for (let row = 0; row < 3; row++) for (let x = -19.5; x < 53; x += 2.3) for (let k = 0; k < 2; k++) {
    if (x > -1.4 && x < 34.2) continue;
    const r = chance(Math.round(x * 20) + k * 7, row + 9), y = row * 7 + 2.4 + k * 2.2; if (r < .3) meadow(x, y); else if (r < .55) shrub(x, y, 14); else plant(tree(24 + Math.floor(r * 6), 36), x + r, y);
  }
  for (let x = -19; x < 53; x += 1.7) { const r = chance(Math.round(x * 20), 77); if (r < .45) shrub(x + r, 21.75, 12 + Math.floor(r * 20)); else meadow(x + r, 21.4 + r * .3); }
  return c;
};
/* Small things that appear at a building when its stamps grow: a street lamp, and later a banner with the heart on it. The banner hangs at the right side of the post: turn the picture for the other side. */
const streetLamp = banner => {
  const c = new Canvas(22, 36);
  own(c, o => { o.rect(5, 9, 1, 24, SLATE[1]).rect(4, 32, 3, 1, SLATE[1]).rect(3, 33, 5, 1, SLATE[2]).rect(3, 3, 5, 6, SKY[3]).rect(4, 4, 2, 3, WHITE).rect(7, 4, 1, 4, SKY[1]).rect(3, 2, 5, 1, ROOF1[1]).rect(4, 1, 3, 1, ROOF1[3]); if (banner) o.rect(6, 12, 13, 1, SLATE[1]).rect(8, 13, 11, 11, WHITE).rect(8, 13, 11, 1, SKY[1]).rect(18, 14, 1, 10, WALL[1]).poly([[8, 24], [18, 24], [13, 28]], WHITE); });
  if (banner) heart(c, 10, 16, false);
  return c.dots([[1, 5], [9, 5], [1, 2], [9, 2]], WHITE);
};
const stamp = () => {
  const c = new Canvas(32, 32), m = 15.5;
  for (let i = 0; i < 12; i++) c.ellipse(m + 12 * Math.cos(i * Math.PI / 6), m + 12 * Math.sin(i * Math.PI / 6), 2.6, 2.6, ROOF1[1]);
  c.ellipse(m, m, 13, 13, ROOF1[1]); c.ellipse(m, m, 11, 11, WHITE).ellipse(m, m, 10, 10, ROOF1[1]);
  for (let i = 0; i < 3; i++) c.line(8, 15 + i, 13, 20 + i, WHITE).line(13, 20 + i, 22, 9 + i, WHITE).line(9, 15 + i, 13, 19 + i, WHITE).line(14, 20 + i, 23, 9 + i, WHITE);
  c.outline();
  for (let y = 0; y < 12; y++) for (let x = 0; x < 15; x++) if ((x + y > 1) && x + (11 - y) > 3 && (14 - x) + (11 - y) > 3) c.set(17 + x, 20 + y, null);
  const h = new Canvas(32, 32); heart(h, 18, 21); h.outline(); return c.paste(h, 0, 0);
};
const smallHouse = () => {                                          // a neighbour's house, behind
  const c = new Canvas(62, 52);
  c.rect(43, 3, 7, 14, bricks(SLATE[2], SLATE[1], SLATE[3])).rect(42, 3, 9, 2, STONE[3]).rect(42, 5, 9, 1, INK);
  hip(c, 3, 58, 9, 26, 7, ROOF3); c.rect(6, 28, 50, 20, boards); eaves(c, 6, 28, 50); c.rect(6, 47, 50, 2, STONE[2]);
  gable(c, 20.5, 12, 23, 12, 3, ROOF1); c.poly([[10, 23], [20.5, 13], [31, 23]], WALL[3]); c.rect(11, 23, 20, 24, boards); c.line(8, 24, 20, 12, INK).line(21, 12, 33, 24, INK); porthole(c, 20.5, 20, 2.6);
  win(c, 14, 29, 14, 11); c.rect(14, 41, 14, 2, SKY[1]); bush(c, 13, 42, 16, 3);
  door(c, 81, 32, 10, 16); win(c, 48, 32, 7, 9); steps(c, 81, 48, 16, 1); bush(c, 4, 50, 12, 6); bush(c, 49, 50, 10, 6);
  return c.outline();
};
const smallSchool = () => {
  const c = new Canvas(62, 58);
  hip(c, 2, 59, 21, 33, 5, ROOF2); c.rect(5, 35, 52, 20, boards); eaves(c, 5, 35, 52); c.rect(5, 53, 52, 2, STONE[2]);
  c.rect(21, 18, 20, 36, WALL[3]).rect(39, 18, 2, 36, WALL[1]); c.rect(23, 10, 16, 8, GLASS[0]).rect(23, 10, 2, 8, WALL[3]).rect(37, 10, 2, 8, WALL[1]);
  c.map(28, 11, ['..ll..', '.lwwl.', '.lwll.', '.lwll.', 'llllld', '..dd..'], { l: STONE[2], w: WHITE, d: STONE[1] });
  c.poly([[21, 10], [30.5, 1], [40, 10]], shingle(ROOF2)); c.line(20, 10, 30, 1, ROOF2[3]).rect(20, 10, 22, 1, INK).rect(20, 17, 22, 1, INK).rect(20, 18, 22, 1, SKY[1]);
  clock(c, 30, 26, 6); [7, 14].forEach(x => { win(c, x, 38, 6, 10); win(c, x + 34, 38, 6, 10); });
  door(c, 61, 39, 12, 15, { two: true }); c.rect(19, 35, 24, 1, ROOF2[1]).rect(19, 36, 24, 1, INK); steps(c, 61, 54, 18, 1); bush(c, 4, 56, 15, 6); bush(c, 44, 56, 14, 6);
  return c.outline();
};
const homeScene = () => {
  const c = new Canvas(187, 154);
  c.rect(0, 0, 187, 154, grassAt);
  const lane = (x, y, w, h) => { c.rect(x, y, w, h, pathAt); };
  // the street behind, and the two buildings on it
  c.rect(0, 58, 187, 1, STONE[1]).rect(0, 59, 187, 2, STONE[3]); lane(0, 61, 187, 11); c.rect(0, 61, 187, 1, PATH[0]).rect(0, 72, 187, 2, STONE[3]).rect(0, 74, 187, 1, STONE[1]);
  for (let x = 6; x < 187; x += 9) c.rect(x, 59, 1, 2, STONE[2]).rect(x + 3, 72, 1, 2, STONE[2]);
  [[64, 3, 24, 34], [97, 1, 24, 34], [80, 10, 28, 38]].forEach(([x, y, w, h]) => c.paste(tree(w, h), x, y));
  c.paste(smallHouse(), 1, 6); c.paste(smallSchool(), 124, 1);
  // the front street and the wide path to the steps
  c.rect(0, 136, 187, 1, STONE[1]).rect(0, 137, 187, 2, STONE[3]); lane(0, 139, 187, 15); c.rect(0, 139, 187, 1, PATH[0]);
  for (let x = 2; x < 187; x += 9) c.rect(x, 137, 1, 2, STONE[2]);
  c.rect(65, 118, 56, 21, squareAt); [[62, 1], [121, -1]].forEach(([x, d]) => { c.rect(x, 118, 3, 21, STONE[3]).rect(d > 0 ? x : x + 2, 118, 1, 20, STONE[1]); for (let y = 122; y < 137; y += 7) c.rect(d > 0 ? x + 1 : x, y, 2, 1, STONE[2]); }); c.rect(65, 139, 56, 1, squareAt);
  // the Welcome Hall with its door open
  const hall = building('welcome'); hall.rect(12, 0, 16, 12, null).rect(92, 0, 16, 12, null);   // no pennants here: they would cover the houses behind
  c.rect(43, 119, 100, 4, GRASS[0]);
  c.paste(hall, 37, 43);
  c.rect(83, 89, 20, 21, INK).rect(84, 90, 18, 20, SKY[3]).rect(84, 90, 18, 2, SKY[2]).rect(84, 90, 4, 20, SKY[1]).rect(87, 90, 1, 20, SKY[0]).rect(98, 90, 4, 20, SKY[1]).rect(98, 90, 1, 20, SKY[0]).rect(85, 92, 2, 8, GLASS[2]).rect(99, 92, 2, 8, GLASS[2]).rect(88, 105, 10, 5, SKY[2]);
  c.paste(person('welcome', 2), 85, 90);
  // the garden
  c.paste(tree(30, 42), 2, 82); c.paste(tree(26, 36), 158, 86);
  bush2(c, 33, 131, 26); bush2(c, 126, 131, 26);
  lamp(c, 55, 109); lamp(c, 126, 109);
  [[8, 129], [14, 132], [22, 128], [27, 133], [160, 130], [166, 127], [171, 132], [178, 129], [6, 79], [30, 80], [152, 80], [180, 80]].forEach(([x, y], i) => c.rect(x - 1, y, 3, 1, i % 2 ? WHITE : SKY[1]).rect(x, y - 1, 1, 3, i % 2 ? WHITE : SKY[1]).set(x, y, ROOF1[1]).set(x, y + 2, LEAF[2]).set(x + 1, y + 3, LEAF[2]));
  c.rect(87, 146, 13, 2, PATH[0]); c.paste(avatarFrame('up', 1), 85, 131);
  return c;
};
const bush2 = (c, x, y, w) => own(c, o => { bush(o, x, y, w, 8); flowers(o, [[x + 3, y - 6], [x + 8, y - 4], [x + 13, y - 6], [x + 18, y - 4], [x + 23, y - 6]]); });

/* ---------- 8. PNG files and the check ---------- */
const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = b => { let c = 0xffffffff; for (const v of b) c = CRC[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const t = Buffer.concat([Buffer.from(type), data]), n = Buffer.alloc(4), e = Buffer.alloc(4); n.writeUInt32BE(data.length); e.writeUInt32BE(crc(t)); return Buffer.concat([n, t, e]); };
/* Saves with a list of colours (colour type 3), which keeps the files small. Colour 0 is see-through. */
const png = c => {
  const list = [null, ...new Set(c.p.filter(Boolean))], at = new Map(list.map((v, i) => [v, i]));
  if (list.length > 256) throw new Error('More than 255 colours in one picture');
  const head = Buffer.alloc(13); head.writeUInt32BE(c.w, 0); head.writeUInt32BE(c.h, 4); head.set([8, 3, 0, 0, 0], 8);
  const raw = Buffer.alloc((c.w + 1) * c.h);
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) raw[y * (c.w + 1) + 1 + x] = at.get(c.p[y * c.w + x] || null);
  const plte = Buffer.from(list.flatMap(v => v ? [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16)) : [0, 0, 0]));
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('PLTE', plte), chunk('tRNS', Buffer.from([0])), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
};
/* Every file, its size, and how to draw it. */
const FILES = {};
const add = (name, w, h, draw) => { FILES[`${name}.png`] = { w, h, draw }; };
Object.keys(BUILDINGS).forEach(id => { add(`building-${id}`, 112, 80, () => building(id)); add(`room-${id}`, 160, 112, () => room(id)); add(`portrait-${id}`, 24, 24, () => portrait(id)); if (id !== 'welcome') add(`helper-${id}`, 16, 24, () => person(id)); });
add('imi', 64, 24, imi); add('avatar', 64, 64, avatar); add('ground', TOWN.ground.width / TOWN.PIXEL, TOWN.ground.height / TOWN.PIXEL, groundAll); add('grass', 16, 16, grass); add('lamp', 22, 36, () => streetLamp(false)); add('lamp-banner', 22, 36, () => streetLamp(true)); add('stamp', 32, 32, stamp); add('home-scene', 187, 154, homeScene);

/* The check reads the saved files. It looks at the size, at the total weight, and at every colour:
   orange, brown and yellow only as skin and hair, and only in pictures with people; red only in the heart; green only in plants and grass. */
const WITH_PEOPLE = /^(helper-|portrait-|imi|avatar|home-scene|room-center)/, LIMIT = 200 * 1024;
const hue = v => { const [r, g, b] = [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16) / 255), hi = Math.max(r, g, b), d = hi - Math.min(r, g, b); return { strength: hi ? d / hi : 0, angle: !d ? 0 : ((hi === r ? (g - b) / d : hi === g ? 2 + (b - r) / d : 4 + (r - g) / d) * 60 + 360) % 360 }; };
const check = () => {
  const wrong = [], people = new Set([...Object.values(SKIN), ...Object.values(HAIR)].flat()); let total = 0, colours = new Set();
  Object.entries(FILES).forEach(([name, f]) => {
    const file = path.join(__dirname, name);
    if (!fs.existsSync(file)) { wrong.push(`${name}: missing`); return; }
    const b = fs.readFileSync(file), at = b.indexOf('PLTE'), n = b.readUInt32BE(at - 4) / 3; total += b.length;
    if (b.readUInt32BE(16) !== f.w || b.readUInt32BE(20) !== f.h) wrong.push(`${name}: the size is not ${f.w} by ${f.h}`);
    for (let i = 1; i < n; i++) {                                   // colour 0 is see-through
      const v = `#${b.subarray(at + 4 + i * 3, at + 7 + i * 3).toString('hex')}`, { angle, strength } = hue(v); colours.add(v);
      if (people.has(v)) { if (!WITH_PEOPLE.test(name) && strength > .25 && angle < 75) wrong.push(`${name}: ${v} is a skin or hair colour, but there are no people here`); continue; }
      if (strength < .06) continue;
      if (angle > 8 && angle < 75) wrong.push(`${name}: ${v} is orange, brown or yellow`);
      if ((angle <= 8 || angle > 290) && !HEART.includes(v)) wrong.push(`${name}: ${v} is red, but it is not the heart`);
      if (angle >= 75 && angle < 175 && !LEAF.includes(v) && !GRASS.includes(v)) wrong.push(`${name}: ${v} is green, but it is not a plant`);
    }
  });
  const extra = fs.readdirSync(__dirname).filter(n => n.endsWith('.png') && !FILES[n]); extra.forEach(n => wrong.push(`${n}: this script does not draw it`));
  if (total > LIMIT) wrong.push(`all files together are ${total} bytes, more than ${LIMIT}`);
  wrong.forEach(w => console.log(`Problem. ${w}`));
  console.log(`${Object.keys(FILES).length} pictures, ${(total / 1024).toFixed(1)} KB, ${colours.size} colours. ${wrong.length ? `${wrong.length} problems.` : 'Sizes and colours are right.'}`);
  return !wrong.length;
};
if (require.main === module) {
  if (!process.argv.includes('--check')) Object.entries(FILES).forEach(([name, f]) => fs.writeFileSync(path.join(__dirname, name), png(f.draw())));
  process.exitCode = check() ? 0 : 1;
}
module.exports = { FILES, Canvas, BUILDINGS, ROOMS, PEOPLE, building, room, person, portrait, avatarFrame, imi, avatar, groundAll, stamp, homeScene, tree, png };
