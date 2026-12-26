/* Drawings for design D, in the style of the Imminent logo: thick black marker lines,
   flat colour that sits a little outside the lines, and a red heart. */
(() => {
'use strict';
let seed = 7;
const r = a => { seed = (seed * 16807) % 2147483647; return ((seed / 2147483647) - .5) * 2 * a; };
const INK = '#1d1d22', SKY = '#a1cdfb', TEAL = '#5595b1', BLUE = '#1f63b5', WHITE = '#fff', RED = '#e0635d';
/* Turns straight lines into slightly bent ones, the way a hand draws them. */
const wob = (pts, closed, amp = 1.6) => {
  const p = pts.map(([x, y]) => [x + r(amp), y + r(amp)]);
  let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 1; i <= p.length - (closed ? 0 : 1); i++) {
    const a = p[i - 1], b = p[i % p.length];
    d += `Q${((a[0] + b[0]) / 2 + r(amp * 1.3)).toFixed(1)} ${((a[1] + b[1]) / 2 + r(amp * 1.3)).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  }
  return d + (closed ? 'Z' : '');
};
const line = (pts, w = 5, c = INK) => `<path d="${wob(pts)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const shape = (pts, fill, w = 5, off = 4) => { const d = wob(pts, true); return `<path d="${d}" fill="${fill}" transform="translate(${off} ${off * .7})"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; };
const box = (x, y, w, h, fill, sw, off) => shape([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, sw, off);
const word = (x, y, s, size = 20, c = INK, rot = -1.5) => `<text x="${x}" y="${y}" transform="rotate(${rot} ${x} ${y})" text-anchor="middle" font-family="Figtree,sans-serif" font-weight="800" font-size="${size}" fill="${c}">${s}</text>`;
const heart = (x, y, s, w = 4) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 12C-6-4-30-2-28 18-27 32-8 42 0 54 9 42 28 31 28 17 28-3 6-4 0 12Z" fill="${RED}" stroke="${INK}" stroke-width="${w / s}" stroke-linejoin="round"/>`;
const ring = (x, y, rad, fill, w = 4) => `<circle cx="${x + 3}" cy="${y + 2}" r="${rad}" fill="${fill}"/><circle cx="${x}" cy="${y}" r="${rad}" fill="none" stroke="${INK}" stroke-width="${w}"/>`;
const GROUND = 330;
const place = body => `<svg viewBox="0 0 200 340" aria-hidden="true" focusable="false">${body}<path d="M-6 ${GROUND}Q50 ${GROUND - 2} 100 ${GROUND + 1}T206 ${GROUND}" fill="none" stroke="${INK}" stroke-width="6"/></svg>`;
const win = (x, y, lit, w = 26, h = 32) => box(x, y, w, h, lit ? WHITE : BLUE, 4, 2);

const PLACES = [
  /* 1. Getting started: a bus stop */
  () => place(line([[36, 330], [36, 150]], 7) + box(10, 112, 56, 46, BLUE) + word(41, 143, 'BUS', 22, '#fff')
    + box(88, 200, 104, 14, WHITE, 5, 3) + line([[96, 214], [96, 328]]) + line([[186, 214], [186, 328]]) + box(108, 226, 44, 56, WHITE, 4, 3)
    + line([[116, 268], [124, 246], [134, 258], [144, 236]], 4, BLUE) + `<circle cx="144" cy="236" r="5" fill="${RED}"/>` + line([[106, 300], [178, 300]], 7) + line([[114, 300], [114, 328]]) + line([[170, 300], [170, 328]])),
  /* 2. Legal help */
  () => place(shape([[10, 176], [100, 112], [192, 176]], WHITE) + ring(100, 152, 11, RED) + box(18, 176, 166, 34, SKY === TEAL ? WHITE : TEAL) + word(101, 201, 'LEGAL AID', 22, '#fff', 0)
    + [30, 72, 114, 156].map(x => box(x, 210, 16, 104, WHITE, 4, 2)).join('') + box(8, 314, 186, 15, WHITE, 5, 2) + box(91, 250, 20, 64, BLUE, 4, 2)),
  /* 3. Housing */
  () => place(box(30, 26, 142, 303, TEAL) + [0, 1, 2, 3].map(k => [0, 1, 2].map(j => win(48 + j * 41, 46 + k * 48, (k + j * 2) % 3 !== 0)).join('')).join('')
    + box(82, 272, 38, 57, BLUE, 4, 3) + `<circle cx="110" cy="302" r="3" fill="${INK}"/>` + `<g transform="rotate(-4 100 246)">${box(44, 236, 114, 28, WHITE, 5, 3)}${word(102, 257, 'FOR RENT', 20, INK, 0)}</g>`),
  /* 4. School */
  () => place(box(72, 118, 56, 62, WHITE) + ring(100, 148, 16, WHITE) + line([[100, 148], [100, 138]], 3) + line([[100, 148], [108, 151]], 3) + shape([[64, 118], [100, 84], [138, 118]], BLUE)
    + line([[100, 84], [100, 40]], 4) + shape([[100, 40], [136, 48], [101, 62]], RED, 4, 2) + box(8, 180, 184, 149, WHITE) + box(8, 180, 184, 32, BLUE, 5, 2) + word(101, 204, 'SCHOOL', 22, '#fff', 0)
    + [22, 150].map(x => win(x, 232, false, 28, 38)).join('') + box(74, 246, 54, 83, SKY, 5, 3) + line([[101, 246], [101, 328]], 4)),
  /* 5. Work */
  () => place(box(12, 172, 176, 157, WHITE) + box(24, 134, 152, 38, BLUE) + word(101, 160, 'BAKERY', 24, '#fff', 0)
    + [0, 1, 2, 3, 4, 5].map(k => shape([[6 + k * 31.5, 176], [37.5 + k * 31.5, 176], [37.5 + k * 31.5, 200], [22 + k * 31.5, 210], [6 + k * 31.5, 200]], k % 2 ? WHITE : TEAL, 4, 0)).join('')
    + box(24, 226, 92, 62, SKY, 5, 3) + `<g transform="rotate(-5 70 256)">${box(32, 240, 78, 32, WHITE, 4, 2)}${word(71, 254, 'NOW', 13, INK, 0)}${word(71, 268, 'HIRING', 13, INK, 0)}</g>` + box(134, 226, 40, 103, BLUE, 5, 3) + `<circle cx="142" cy="282" r="3" fill="#fff"/>`),
  /* 6. Community */
  () => place(`<path d="M12 196Q100 96 190 196Z" fill="${TEAL}" transform="translate(4 3)"/><path d="M12 196Q100 96 190 196Z" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + heart(100, 146, .62) + box(12, 196, 178, 133, WHITE) + word(101, 224, 'COMMUNITY', 22, INK, 0) + word(101, 244, 'CENTER', 16, INK, 0)
    + box(74, 256, 54, 73, BLUE, 5, 3) + line([[101, 256], [101, 328]], 4) + win(26, 260, false, 32, 34) + win(144, 260, false, 32, 34)
    + ring(42, 282, 7, WHITE, 3) + ring(160, 280, 7, WHITE, 3))
];
/* “Start here”: a small stand at the left end of the street, with an open window and a list to check. */
const start = () => place(line([[34, 200], [34, 328]], 6) + line([[168, 200], [168, 328]], 6) + box(24, 250, 154, 79, WHITE) + box(14, 240, 174, 16, BLUE, 5, 2)
  + shape([[14, 200], [34, 160], [168, 160], [188, 200]], TEAL) + box(40, 112, 122, 44, BLUE) + word(102, 143, 'START', 27, '#fff', -2) + line([[101, 156], [101, 160]], 5)
  + box(78, 266, 46, 54, SKY, 4, 2) + [280, 293, 306].map((y, i) => line(i < 2 ? [[84, y - 1], [88, y + 3], [94, y - 5]] : [[85, y], [93, y]], 3, i < 2 ? BLUE : INK) + line([[101, y], [117, y]], 3)).join(''));
/* The person from the logo, traced from it, without the square behind. */
const person = `<svg viewBox="62 58 736 626" aria-hidden="true" focusable="false"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#fff" stroke-width="62"><path d="M103 156Q145 138 195 130T267 100"/><path d="M195 138Q212 190 222 246T238 318"/><path d="M131 351Q200 340 262 326T393 288"/><path d="M160 643Q158 590 172 565 205 510 210 460T219 372Q232 480 262 566 296 470 306 440T320 342Q372 430 396 494T450 636"/><path d="M164 273Q230 295 293 262M155 225H283" stroke-width="66"/><path d="M122 351Q180 400 240 408T470 392 560 354" stroke-width="34"/></g><g stroke="var(--body,#1f63b5)" stroke-width="32"><path d="M103 156Q145 138 195 130T267 100"/><path d="M195 138Q212 190 222 246T238 318"/><path d="M131 351Q200 340 262 326T393 288"/><path d="M160 643Q158 590 172 565 205 510 210 460T219 372Q232 480 262 566 296 470 306 440T320 342Q372 430 396 494T450 636"/></g><g stroke="${INK}" stroke-width="11"><path d="M164 273Q230 295 293 262"/><path d="M393 298Q418 276 446 262"/><path d="M122 351Q180 400 240 408T470 392 560 354"/></g></g><circle cx="155" cy="225" r="19" fill="${INK}"/><circle cx="283" cy="201" r="19" fill="${INK}"/><path d="M600 152C570 90 424 82 422 204 421 246 440 262 600 414 758 262 774 246 774 204 772 84 634 86 600 152Z" fill="${RED}" stroke="${INK}" stroke-width="11"/></svg>`;
/* A shop counter for the lesson scene. */
const counter = `<svg viewBox="0 0 300 260" aria-hidden="true" focusable="false">${ring(206, 62, 34, WHITE, 5)}<circle cx="194" cy="58" r="4.5"/><circle cx="216" cy="58" r="4.5"/>${line([[192, 74], [205, 80], [219, 73]], 4)}${line([[172, 50], [186, 32], [214, 27], [238, 42]], 9)}${shape([[160, 150], [170, 106], [206, 98], [246, 108], [256, 150]], BLUE)}${line([[172, 128], [140, 148]], 6)}${box(20, 150, 266, 100, WHITE)}${box(10, 140, 284, 16, TEAL, 5, 2)}${box(44, 98, 66, 42, WHITE, 5, 3)}${box(54, 106, 30, 13, SKY, 3, 1)}${box(96, 84, 24, 18, WHITE, 4, 2)}${word(150, 212, 'PAY HERE', 26, INK, 0)}</svg>`;
/* The same places without the empty sky above them, for page headers and lists. */
const TOPS = [104, 104, 18, 32, 126, 136];
/* A small building for the header of a page and for a stage: the same buildings as in the town. */
const HOUSES = ['welcome', 'rights', 'home', 'school', 'workshop', 'center'];
const small = i => `<img class="house" src="assets/town/building-${HOUSES[i]}.png" alt="" width="112" height="80">`;
const OLD = i => PLACES[i]().replace('viewBox="0 0 200 340"', `viewBox="-8 ${TOPS[i]} 216 ${338 - TOPS[i]}"`);
/* A sheet of paper with your rights, for ICE information. */
const paper = `<svg viewBox="-8 0 216 212" aria-hidden="true" focusable="false"><g transform="rotate(-4 100 106)">${box(34, 14, 132, 180, WHITE)}${box(34, 14, 132, 46, BLUE, 5, 3)}${word(100, 47, 'RIGHTS', 27, '#fff', 0)}${[86, 112, 138, 164].map((y, i) => line([[56, y], [i === 3 ? 108 : 144, y]], 6)).join('')}</g></svg>`;
window.ART = { place: i => PLACES[i](), start, small, paper, person, counter, heart };
})();
