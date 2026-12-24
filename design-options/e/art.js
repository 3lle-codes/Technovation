/* Drawings for design E: flat shapes that look cut from blue paper and laid on top of each other. */
(() => {
'use strict';
const N = '#10285c', B = '#1c5bc4', M = '#5b9be6', S = '#a1cdfb', P = '#dcebfc', W = '#fff', R = '#e2504f';
const cut = body => `<svg viewBox="0 0 300 300" aria-hidden="true" focusable="false"><g class="cut">${body}</g></svg>`;
const p = (d, c) => `<path d="${d}" fill="${c}"/>`;
const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const seat = (a, f) => { const x = 150 + 118 * Math.cos(a), y = 150 + 118 * Math.sin(a); return c(x.toFixed(1), y.toFixed(1), 31, f); };
const plate = a => { const x = 150 + 62 * Math.cos(a), y = 150 + 62 * Math.sin(a); return c(x.toFixed(1), y.toFixed(1), 21, W) + c(x.toFixed(1), y.toFixed(1), 11, S); };
const A = [0, 1, 2, 3, 4, 5].map(k => k * Math.PI / 3 + .3);
window.ART = [
  /* 1. A folded map and a pin */
  () => cut(p('M22 92 104 62 107 236 20 262Z', P) + p('M104 62 194 94 191 264 107 236Z', M) + p('M194 94 280 60 283 232 191 264Z', P) + p('M22 172 60 150 84 190 106 170 106 196 82 214 56 178 21 198Z', B) + p('M194 200 236 148 282 140 282 162 246 170 193 226Z', B) + p('M106 176 150 206 192 206 192 228 142 228 106 198Z', W) + p('M150 196C132 150 104 132 104 92 104 64 124 44 151 44S197 64 197 92C197 132 168 152 150 196Z', R) + c(150, 92, 19, W)),
  /* 2. Papers with a seal */
  () => cut(p('M70 40 238 58 214 270 48 250Z', B) + p('M56 52 226 44 236 256 64 262Z', P) + p('M52 34 188 32 226 70 222 246 56 248Z', W) + p('M188 32 226 70 189 71Z', S) + p('M80 88H160V100H80ZM80 116H198V128H80ZM80 144H194V156H80ZM80 172H150V184H80Z', M) + p('M176 218 168 276 190 262 208 280 212 218Z', B) + c(192, 208, 35, R) + c(192, 208, 20, W)),
  /* 3. A house and a key */
  () => cut(p('M32 146 150 42 270 144 262 270 40 272Z', P) + p('M14 152 150 30 288 150 272 168 150 64 30 170Z', N) + p('M66 170 120 168 121 222 67 224Z', B) + p('M91 169H97V223H91ZM66 193H121V199H66Z', P) + p('M176 166 240 163 243 271 176 272Z', W) + p('M176 166 222 184 222 290 176 272Z', B) + c(212, 236, 5, W) + `<g transform="rotate(-38 110 240)">${p('M96 230H232V250H214V272H196V250H180V264H164V250H96Z', R)}${c(82, 240, 34, R)}${c(82, 240, 14, W)}</g>`),
  /* 4. A book and a pencil */
  () => cut(p('M14 100 150 122 286 98 284 262 150 284 16 264Z', N) + p('M24 84Q100 70 150 112V270Q96 232 26 248Z', W) + p('M276 84Q200 70 150 112V270Q204 232 274 248Z', P) + p('M48 118 122 132 122 144 48 130ZM48 150 122 164 122 176 48 162ZM48 182 96 192 96 204 48 194Z', M) + `<g transform="rotate(28 210 130)">${p('M192 6H228V166L210 206 192 166Z', B)}${p('M192 6H228V34H192Z', R)}${p('M192 166H228L210 206Z', W)}${p('M203 190H217L210 206Z', N)}</g>`),
  /* 5. A lunch box and a clock */
  () => cut(c(206, 100, 76, N) + c(206, 100, 60, W) + p('M201 56H211V104H201Z', N) + p('M203 95 246 118 241 127 200 106Z', R) + p('M78 150V120Q78 104 94 104H150Q166 104 166 120V150H148V122H96V150Z', N) + p('M22 148 224 144 230 274 18 276Z', B) + p('M20 188 226 184 227 200 20 204Z', P) + p('M106 178H140V214H106Z', W)),
  /* 6. A shared table, seen from above */
  () => cut(A.map((a, k) => seat(a, [N, B, M, N, B, M][k])).join('') + c(150, 150, 100, P) + A.map(plate).join('') + p('M150 142C142 122 118 128 120 148 122 164 142 172 150 184 160 172 180 164 181 147 182 128 158 122 150 142Z', R))
].map(f => f());
})();
