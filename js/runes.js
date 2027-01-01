'use strict';
/* Руны жизни, выносливости и силы. Рисунок вырезан в камне, а свет в нём живой: течёт от руны по борозде,
   при ране вытекает и просачивается наружу трещинами, при глотке из рога возвращается. */

/* Ингуз — семя жизни, Йера — круг дыхания, Уруз — сила тура */
const RUNE3 = {
  hp: ['##.....##', '.##...##.', '..##.##..', '...###...', '..##.##..', '.##...##.', '##.....##', '.##...##.', '..##.##..', '...###...', '..##.##..', '.##...##.', '##.....##'],
  st: ['....##...', '...##....', '..##.....', '.##.##...', '##...##..', '.##...##.', '..##...##', '...##.##.', '.....##..', '....##...', '...##....'],
  str: Array.from({ length: 22 }, (_, y) => Array.from({ length: 13 }, (_, x) => x < 3 || y >= rn(x * .66) && y < rn(x * .66) + (x < 11 ? 4 : 3) || x > 9 && y > 7 ? '#' : '.').join('')),
};
/* свет: от темноты до белого каления */
const RUNELIT = {
  hp: ramp('#1b0f0c #3c120e #6e1a16 #9c271d #c83e2b #ee6a47 #ffab7c #ffe6c4'),
  st: ramp('#12160d #202b12 #3a5019 #557424 #789c33 #a2c64c #d2ec86 #f7ffd2'),
  str: ramp('#1a120a #3b200d #6d3711 #a35417 #d67c22 #ffab3c #ffd77a #fff6d2'),
  ember: ramp('#1b0f0c #3a1a0e #6b3214 #98501c #c4742a #e89a44 #ffc878 #fff0c8'),
};
const RUNEBED = [hex('#0b0b08'), hex('#14140f'), hex('#1b1b15')];
/* мелкие руны внутри борозд: у героя заговор «алу лату ауйа» — на удачу и доброе пиво, у владык их имена */
const TINYRUNE = {
  s: ['..##', '.##.', '##..', '..##', '.##.', '##..'],
  a: ['##..', '#.#.', '#..#', '##..', '#.#.', '#..#'], l: ['##..', '#.#.', '#..#', '#...', '#...', '#...'], u: ['#...', '##..', '#.#.', '#..#', '#..#', '#..#'], t: ['#...', '##..', '#.#.', '#.#.', '##..', '#...'],
  j: ['..#.', '.#..', '#.#.', '.#.#', '..#.', '.#..'], h: ['#..#', '#..#', '##.#', '#.##', '#..#', '#..#'], r: ['##..', '#.#.', '##..', '#.#.', '#..#', '#..#'], q: ['...', '.#.', '#.#', '#.#', '.#.', '...'],
  n: ['.#.', '.#.', '.##', '##.', '.#.', '.#.'], i: ['#', '#', '#', '#', '#', '#'], g: ['#..#', '#..#', '.##.', '.##.', '#..#', '#..#'], m: ['#...#', '##.##', '#.#.#', '##.##', '#...#', '#...#'],
  b: ['##.', '#.#', '##.', '#.#', '#.#', '##.'], k: ['..#', '.#.', '#..', '#..', '.#.', '..#'], f: ['#..#', '#.#.', '##.#', '#.#.', '##..', '#...'], e: ['#...#', '##.##', '#.#.#', '#...#', '#...#', '#...#'], '.': ['.', '.', '#', '#', '.', '.'],
};
const runeWide = w => [...w].reduce((n, c) => n + TINYRUNE[c][0].length + 2, -2);
/* плита: у каждой точки борозды свой ручей (ch), место в нём (s, 0…1) и глубина (z) */
class Slab {
  constructor(w, h) { const n = w * h; this.w = w; this.h = h; this.img = new Buf(w, h); this.stone = new Buf(w, h); this.ch = new Uint8Array(n); this.s = new Float32Array(n); this.z = new Uint8Array(n); this.sign = new Uint8Array(n); this.near = new Int32Array(n).fill(-1); this.nd = new Uint8Array(n); this.q = new Float32Array(n); this.e = new Float32Array(n); }
  /* камень: inside(x, y) — внутри ли точка; сколы и свет слева сверху */
  hew(inside, seed) {
    const { w, h, stone: b } = this, S = PAL.stone, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && inside(x, y);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!on(x, y)) { if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) b.set(x, y, INK); continue; }
      let k = 2 + (fbm(x / 13, y / 8, seed, 2) - .5) * 2.6; if (hash2(x, y, seed + 3) > .965) k -= 1; if (hash2(x >> 1, y, seed + 4) > .975) k += 1;
      const up = !on(x, y - 1), dn = !on(x, y + 1), lf = !on(x - 1, y), rt = !on(x + 1, y), up2 = !on(x, y - 2), dn2 = !on(x, y + 2);
      if (up) k = 5.4; else if (lf) k = 4.6; else if (dn) k = .4; else if (rt) k = 1; else if (up2) k += 1.1; else if (dn2) k -= .9;
      b.set(x, y, S[clamp(rn(k), 0, 6)]);
    }
  }
  /* вырезать точку */
  cut(x, y, ch, s, sign = 0) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = y * this.w + x; if (!this.stone.d[i] || this.stone.d[i] === INK && !this.ch[i]) return; this.ch[i] = ch; this.s[i] = s; this.sign[i] = sign; }
  /* надпись: слова подряд, пока влезают */
  say(words, x, y, end) { for (let k = 0; ; k++) { const t = words[k % words.length], n = runeWide(t); if (x + n > end) return; for (const c of t) { const R = TINYRUNE[c]; R.forEach((r, v) => { for (let u = 0; u < r.length; u++) if (r[u] === '#') this.sign[(y + v) * this.w + x + u] = 1; }); x += R[0].length + 2; } x += 3; } }
  /* глубина борозд, светлая кромка снизу справа, соседство для отсветов */
  finish() {
    const { w, h, ch, z, near, nd, stone: { d } } = this, n = w * h, S = PAL.stone;
    for (let i = 0; i < n; i++) if (ch[i]) z[i] = 9;
    for (let k = 1; k < 5; k++) for (let i = 0; i < n; i++) if (z[i] === 9) { const lo = k - 1, side = j => !ch[j] ? 0 : z[j]; if ([i - 1, i + 1, i - w, i + w].some(j => side(j) === lo)) z[i] = k; }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (ch[i] || !d[i] || d[i] === INK) continue; if (ch[i - w] || ch[i - 1]) d[i] = S[5]; else if (ch[i + w] || ch[i + 1]) d[i] = S[1]; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (ch[i] || !d[i]) continue; let best = 17; for (let v = -4; v <= 4; v++) for (let u = -4; u <= 4; u++) { const X = x + u, Y = y + v, D = u * u + v * v; if (D < best && X >= 0 && Y >= 0 && X < w && Y < h && ch[Y * w + X]) { best = D; near[i] = Y * w + X; } } nd[i] = best < 17 ? rn(Math.sqrt(best) * 10) : 0; }
    return this;
  }
  /* --- живой свет --- */
  /* L — докуда налито, C — докуда ещё теплится, T — цвета, len — длина борозды в точках */
  live(lights, dt, t) {
    if (!this.pts) { this.pts = []; this.rim = []; for (let i = 0; i < this.ch.length; i++) if (this.ch[i]) this.pts.push(i); else if (this.near[i] >= 0 && this.stone.d[i] && this.stone.d[i] !== INK) this.rim.push(i); this.img.d.set(this.stone.d); }
    const { w, ch, s, z, sign, q, e, near, nd, img: { d }, stone } = this, up = Math.min(1, dt * 16), dn = Math.min(1, dt * 11), cool = Math.min(1, dt * 3.4);
    for (const i of this.pts) {
      const l = lights[ch[i]], brim = l.L >= .999, y = i / w | 0, x = i - y * w, src = s[i] < 0, len = l.len, off = src || brim ? 0 : ((z[i] < 2 ? .7 : 0) + Math.sin(t * 7 + y * 2.1) * .45) / len, at = src ? -1 : s[i] + off, on = l.L > 0 && at < l.L; let v = q[i], g2 = e[i];
      if (on) { if (v < .5) v = 1.9; else v += (1 - v) * cool; g2 = 0; } else { if (v > .4) g2 = Math.max(g2, 1.7); v -= v * dn; const T = !src && at < l.C ? 1 : 0; g2 += (T - g2) * (T ? cool : Math.min(1, dt * 6)); }
      q[i] = v; e[i] = g2; const D = Math.min(4, z[i]);
      if (v < .06 && g2 < .06) { d[i] = RUNEBED[Math.min(2, D - 1 + sign[i])]; continue; }
      if (v >= g2 * .5) { const front = src || !on || brim ? 9 : (l.L - at) * len; let k = (src || l.rune ? 3 + D * 1.05 + (D < 2 && ch[i + 1] && !ch[i - 1] ? .9 : 0) : 1.7 + Math.min(3, D) * .72 + sign[i] * 2.2) + (vnoise((x - t * l.flow) / 6, y / 2.4 + t * .5, 7 + ch[i]) - .5) * (src ? .7 : sign[i] ? 1 : 1.7) + l.glow + (v - 1) * 2.4 + (front < 1.3 ? 2 : front < 3 ? .8 : 0); if (v < 1) k *= v; d[i] = l.T[clamp(rn(k), 0, 7)]; }
      else { let k = .9 + Math.min(3, D) * .5 + sign[i] * 1.8 + (g2 - 1) * 3.4 + l.warm; if (g2 < 1) k *= g2; d[i] = l.E[clamp(rn(k), 0, 7)]; }
    }
    for (const i of this.rim) { const j = near[i], l = lights[ch[j]], v = q[j], g2 = e[j], c = stone.d[i], k = [0, .46, .3, .17, .08][rn(nd[i] / 10)] || 0; d[i] = v > .06 ? mix(c, l.T[v > 1.35 ? 6 : 4], Math.min(.85, k * Math.min(1.7, v) * (1 + l.glow * .22))) : g2 > .06 ? mix(c, l.E[3], k * .6 * Math.min(1.6, g2)) : c; }
  }
}

/* камень героя: слева руна силы, от рун жизни и дыхания тянутся борозды; справа плита обломана */
const HEROX = 36, HEROH = 34, HPY = 7, STY = 22;
function heroSlab(hl, sl) {
  const w = HEROX + Math.max(hl, sl) + 12, S = new Slab(w, HEROH), e1 = HEROX + hl + 7, e2 = HEROX + sl + 7, chip = [];
  /* слом: несколько косых граней, а не гребёнка */
  { let y = 0, x = 0; const r = rng(17); while (y < HEROH) { const n = 3 + r() * 4 | 0, to = (r() - .5) * 3.6; for (let i = 0; i < n; i++) chip[y + i] = lerp(x, to, (i + 1) / n); x = to; y += n; } }
  S.hew((x, y) => { if (y < 1 || y > HEROH - 2 || x < 1) return false; if (x + y < 6 || x + (HEROH - 1 - y) < 6) return false; const nx = hash2(x / 7 | 0, 0, 71), nb = hash2(x / 6 | 0, 1, 73); if (y < 2 && nx > .72 || y > HEROH - 3 && nb < .3 || x < 2 && hash2(0, y / 5 | 0, 72) > .6) return false; const u = smooth((y - 14) / 6), end = lerp(e1, e2, u) + chip[y] - Math.max(0, 5 - y) * 1.3 - Math.max(0, y - HEROH + 6) * 1.3; return x < end; }, 41);
  const stamp = (R, x0, y0, ch, f) => R.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === '#') S.cut(x0 + x, y0 + y, ch, f(x, y)); });
  stamp(RUNE3.str, 6, 6, 3, (x, y) => (21 - y + hash2(x, y, 5) * .9) / 22); stamp(RUNE3.hp, 23, 4, 1, () => -1); stamp(RUNE3.st, 23, 19, 2, () => -1);
  for (const [ch, len, y0, hh] of [[1, hl, HPY, 8], [2, sl, STY, 6]]) { for (let y = 0; y < hh; y++) { const v = Math.abs(y - (hh - 1) / 2), cap = Math.max(0, rn(v - hh / 2 + 2.4)); for (let x = cap; x < len - cap; x++) S.cut(HEROX + x, y0 + y, ch, (x + .5) / len); } for (let y = -1; y < 1; y++) for (let x = 32; x < HEROX + 1; x++) S.cut(x, y0 + hh / 2 + y, ch, -1); }
  S.say(['alu', 'latu', 'auja'], HEROX + 4, HPY + 1, HEROX + hl - 2);
  for (let v = 10; v < sl / .72; v += 10) { const x = HEROX + rn(v * .72); for (let y = 0; y < 6; y++) S.sign[(STY + y) * w + x + (y < 3 ? y : 5 - y) - 2] = 1; }
  S.hl = hl; S.sl = sl; return S.finish();
}
/* трещины над бороздой: пока свет рядом с трещиной убывает, он сочится через неё наружу */
function seams3(S, x0, len, top, seed = 29, step = 26) {
  const r = rng(seed), L = []; for (let u = .1; u < .97; u += step / len) { let x = x0 + u * len + (r() - .5) * 8 | 0, y = top - 1; const root = x, p = [], k = r() < .5 ? -1 : 1; while (y >= 0 && S.stone.get(x, y)) { p.push(y * S.w + x); if (S.stone.get(x, y) === INK) break; y--; if (r() < .62) x += r() < .75 ? k : -k; } if (p.length > 2) L.push({ s: (root - x0) / len, p, open: 0, drip: r() }); }
  return L;
}
const HS = { key: '', S: null, cracks: [], sparks: [], hp: 1, st: 1, str: 0, was: 1, cv: null, t: 0 };
const spark3 = (H, x, y, vx, vy, T, life, o = {}) => { if (H.sparks.length < 70) H.sparks.push({ x, y, vx, vy, T, t: 0, life, g: o.g ?? 0, sway: o.sway || 0 }); };
/* свет спадает сразу, а наливается с заметной скоростью */
const pour = (v, to, dt, up, len) => to < v ? Math.max(to, v - 900 / len * dt) : Math.min(to, v + (up + (to - v) * len * 3) / len * dt);
/* холст плиты: картинка камня с живым светом поверх */
function slabView(H, S, cracks) { H.cold = true; H.late = 0; H.S = S; H.cracks = cracks; H.cv = document.createElement('canvas'); H.cv.width = S.w; H.cv.height = S.h; H.g = H.cv.getContext('2d'); H.im = new ImageData(new Uint8ClampedArray(S.img.d.buffer), S.w, S.h); }
/* трещины ложатся поверх камня: пока до них доходит свет, светятся; потом камень возвращается на место */
function seep(H, L, dt, o) {
  const S = H.S, { d } = S.img, w = S.w, t = H.t, color = o.color || RUNELIT.hp; for (const c of H.cracks) { const open = o.all || L < c.s + .09 && L > 0 ? 1 : 0; c.open = clamp(c.open + (open ? 7 : -1.1) * dt, 0, 1); const n = rn(c.open * c.p.length); if (!n) continue; const lit = L > c.s, k = lit ? 5.2 + Math.sin(t * 9 + c.s * 40) * .8 + (o.beat || 0) * 1.4 : 0;
    for (let j = 0; j < n; j++) { const i = c.p[j]; if (lit) for (const q of [i - 1, i + 1]) if (S.stone.d[q] !== INK && !S.ch[q]) d[q] = mix(d[q], color[4], .4); d[i] = lit ? color[clamp(rn(k - j * .25), 2, 7)] : RUNEBED[0]; }
    if (lit && n === c.p.length) { c.drip -= dt * (o.low ? 5 : 2.6); if (c.drip < 0) { c.drip = rnd(.6, 1.4); const i = c.p[n - 1]; spark3(H, i % w, i / w | 0, rnd(-3, 3), rnd(-20, -11), color, rnd(.7, 1.3), { sway: rnd(3, 7) }); } } }
  H.g.putImageData(H.im, 0, 0); for (const c of H.cracks) for (const i of c.p) { d[i] = S.stone.d[i]; for (const q of [i - 1, i + 1]) if (!S.ch[q]) d[q] = S.stone.d[q]; }
}
/* свет обновляется через кадр: у героя в нечётный, у владыки в чётный. Глазу всё равно, а телефону вдвое легче */
let _half = 0; function relit(H, odd, dt) { H.late += dt; if (!H.cold && _half !== odd) return 0; const n = Math.max(H.late, 1e-4); H.cold = false; H.late = 0; return n; }
function sparks3(H, X, Y, dt) { for (const q of H.sparks) { q.t += dt; q.vy += q.g * dt; q.x += (q.vx + Math.sin(q.t * 7 + q.life * 30) * q.sway) * dt; q.y += q.vy * dt; const u = q.t / q.life; if (u < 1) { g.fillStyle = css(q.T[clamp(rn(7.4 - u * 6), 1, 7)]); g.fillRect(X + rn(q.x), Y + rn(q.y), 1, u < .25 && q.g ? 2 : 1); } } if (H.sparks.length) H.sparks = H.sparks.filter(q => q.t < q.life); }
/* борозды растут вместе с героем, но у края экрана всё медленнее: дальше только кнопки */
const snug = (n, L) => { const a = L * .6; return rn(n <= a ? n : a + (L - a) * (1 - Math.exp((a - n) / (L - a)))); };
function drawHeroStone(X, Y, dt) {
  const room = Math.max(70, V.w - V.padR - (V.land ? 62 : 6) - X - HEROX - 14), hl = snug(maxHp() * .82, room), sl = snug(maxSt() * .72, room - 16), key = hl + '/' + sl, H = HS; if (H.key !== key) { H.key = key; const S = heroSlab(hl, sl); slabView(H, S, seams3(S, HEROX, hl, HPY)); H.hp = H.st = 0; }
  const S = H.S, t = H.t += dt, hp = clamp(P.hp / maxHp(), 0, 1), st = clamp(P.st / maxSt(), 0, 1), M = clamp(P.might || 0, 0, 1);
  if (hp < H.was - .004) { const n = clamp((H.was - hp) * 60, 3, 16); for (let i = 0; i < n; i++) spark3(H, HEROX + lerp(hp, H.was, Math.random()) * hl, HPY + rnd(1, 7), rnd(-14, 34), rnd(-58, -8), RUNELIT.hp, rnd(.35, .8), { g: 190 }); } H.was = hp;
  H.hp = pour(H.hp, hp, dt, 46, hl); H.st = pour(H.st, st, dt, 90, sl); H.str += clamp(M - H.str, -4 * dt, .9 * dt);
  const low = hp < .3 && P.state !== 'die', beat = low ? (G.beat || 0) : 0, spent = P.st <= 4, full = M >= 1 && H.str >= .999, half = M >= ART.cost - .001;
  _half ^= 1; const dl = relit(H, 1, dt); if (dl) {
    S.live([null, { L: H.hp, C: clamp(P.chip / maxHp(), 0, 1), T: RUNELIT.hp, E: RUNELIT.ember, len: hl, flow: 13, glow: beat * 1.6, warm: P.rally > 0 ? .35 + Math.sin(t * 16) * .9 : 0 }, { L: spent ? Math.max(H.st, .001) : H.st, C: 0, T: spent && Math.sin(t * 22) > 0 ? RUNELIT.str : RUNELIT.st, E: RUNELIT.st, len: sl, flow: 20, glow: spent ? .6 : 0, warm: 0 }, { L: full ? 2 : H.str, C: 0, T: RUNELIT.str, E: RUNELIT.str, len: 22, flow: 0, glow: full ? 1 + Math.sin(t * 5.2) * .9 : half ? .5 + Math.sin(t * 3.1) * .35 : 0, warm: 0, rune: true }], dl, t);
    seep(H, H.hp, dl, { beat, low, all: P.state === 'die' });
  }
  if (G.inBoss && LAND.north) {
    const a=g.globalAlpha,view=sagaLordArt.stoneView(X,Y,S,dt);
    g.globalAlpha*=view;
    g.drawImage(H.cv,X,Y);
    if(view<.99){
      // Верхняя грань красной жилы остаётся различима даже на фоне огня.
      g.globalAlpha=a*(1-view)*.84;
      g.drawImage(H.cv,HEROX,HPY+1,hl,2,X+HEROX,Y+HPY+1,hl,2);
    }
    g.globalAlpha=a;
  } else g.drawImage(H.cv, X, Y);
  if (full && Math.random() < dt * 13) spark3(H, rnd(6, 18), rnd(6, 24), rnd(-4, 4), rnd(-24, -10), RUNELIT.str, rnd(.4, .9), { sway: 4 });
  if (H.hp < hp - .01) for (let i = 0; i < 2; i++) if (Math.random() < dt * 40) spark3(H, HEROX + H.hp * hl, HPY + rnd(0, 8), rnd(4, 26), rnd(-16, 12), RUNELIT.str, rnd(.2, .45));
  sparks3(H, X, Y, dt); H.low = Y + S.h;
}

/* ---------- полка под камнем: рога, капли Драупнира, масло на клинке, сытость ---------- */
const TIMER3 = new Map();
/* круглая бляшка с дугой света: сколько ещё осталось */
function drawTimer(x, y, u, kind) {
  let q = TIMER3.get(kind); if (!q) { const b = new Buf(15, 15), I = KEYMETAL.iron; for (let j = 0; j < 15; j++) for (let i = 0; i < 15; i++) { const dx = i - 7, dy = j - 7, d = Math.hypot(dx, dy); if (d < 7.6) b.set(i, j, d > 6.6 ? INK : d > 5.4 ? RUNEBED[0] : d > 4.6 ? I[dx + dy < 0 ? 3 : 2] : hex('#1d1d17')); }
    if (kind === 'fire') { b.blit(Buf.art(['..r..', '.rr..', '.rqr.', 'rqyqr', 'rqwyr', '.rqr.'], { r: hex('#a8371a'), q: hex('#ec7a26'), y: hex('#ffc85a'), w: hex('#fff3c4') }), 5, 4); } else b.blit(Buf.art(['.ddd..', 'dllhd.', 'dlhlld', 'mmmmmm', '.dddd.'], { d: hex('#6b3a16'), l: hex('#c98a3a'), h: hex('#ffd98a'), m: hex('#e8a23a') }), 4, 5); q = b.canvas(); TIMER3.set(kind, q); }
  g.drawImage(q, x, y); const T = kind === 'fire' ? RUNELIT.str : RUNELIT.st, n = 36, blink = u < .16 && Math.sin(G.t * 14) < 0; g.fillStyle = css(T[blink ? 3 : 5]); for (let i = 0; i < n * u; i++) { const a = -Math.PI / 2 - i / n * TAU; g.fillRect(x + rn(7 + Math.cos(a) * 6), y + rn(7 + Math.sin(a) * 6), 1, 1); }
}
/* рожок в ряду: 0 — пустой, 1 — костяной, 2 — с медью цвергов */
const HORNPIP = [];
function hornPip(k) {
  if (!HORNPIP[k]) { const w = HORNART.bone, m = k === 2 ? HORNART.copper : HORNART.bronze, f = HORNART.mead, b = new Buf(14, 13), dull = ramp('#1c1d18 #26271f #31322a #3e4036 #4b4d42');
    b.blit(Buf.art(['.......fFFf.', '......nMLLMn', 'h......mMMn.', 'gn....3454..', '.22...3453..', '.232.23453..', '..23323443..', '..1233443...', '...1233321..', '....11221...'], { 1: w[1], 2: w[2], 3: w[3], 4: w[4], 5: w[5], n: m[1], m: m[2], M: m[3], L: m[4], g: m[2], h: m[4], f: f[2], F: f[3] }), 1, 1); b.outline(INK);
    HORNPIP[k] = (k ? b : b.map(c => c === INK ? c : tn(dull, Math.min(4, ((c & 255) * .3 + (c >> 8 & 255) * .55 + (c >> 16 & 255) * .15) / 255 * 5 | 0)))).canvas(); }
  return HORNPIP[k];
}
function drawShelf(x, y, dt) {
  const x0 = x; if (!V.touch) { for (let i = 0; i < flaskMax(); i++) g.drawImage(hornPip(i < P.flasks ? G.taken.banv ? 2 : 1 : 0), x - 1 + i * 14, y); x += flaskMax() * 14 + 4; }
  if (MOD.ninth) { drawNine(x + 1, y + 3, dt); x += 45; } if (P.burn > 0) { drawTimer(x, y - 1, Math.min(1, P.burn / 40), 'fire'); x += 17; } if (P.fed > 0) { drawTimer(x, y - 1, Math.min(1, P.fed / 45), 'cake'); x += 17; } x = elShelf(x, y - 1);
  return x > x0 ? V.touch ? 14 : 16 : 0;
}

/* ---------- камень владыки: его имя рунами, под ним — трещина равновесия от середины к краям ---------- */
const LORDSAY = [['Хрунгнир', 'hruqnir'], ['Торгрим', 'turgrim'], ['Сэхримнир', 'ebur'], ['Белый волк', 'ulf'], ['Тролль', 'hrim'], ['Брокк', 'brukk'], ['Нёкк', 'nikr'], ['Хозяин топи', 'nikr'], ['Бьярки', 'biarki'], ['Рунный король', 'kunukr'], ['Бильд', 'biltr']];
const BS = { key: '', S: null, cracks: [], sparks: [], hp: 0, was: 1, pk: 0, t: 0, b: null, out: 0 }, LORDH = 20;
function lordSlab(len, name) {
  const w = len + 28, S = new Slab(w, LORDH), x0 = 14, B = KEYMETAL.bronze;
  S.hew((x, y) => { const e = Math.min(x, w - 1 - x), c = Math.abs(y - (LORDH - 1) / 2); if (y < 1 || y > LORDH - 2 || e < 1) return false; if (e < c * .9 - 3.4 + hash2(y >> 1, x < 40 ? 1 : 2, 81) * 1.6) return false; const nx = hash2(x / 7 | 0, 0, 83), nb = hash2(x / 8 | 0, 1, 84); return !(y < 2 && nx > .74 || y > LORDH - 3 && nb < .28); }, 57);
  for (let y = 0; y < 8; y++) { const v = Math.abs(y - 3.5), cap = Math.max(0, rn(v - 1.6)); for (let x = cap; x < len - cap; x++) S.cut(x0 + x, 4 + y, 1, (x + .5) / len); }
  const half = rn(len * .31), mid = x0 + (len >> 1); for (let x = -half; x <= half; x++) for (let y = 0; y < 2; y++) S.cut(mid + x, 14 + y, 2, Math.abs(x) / half);
  { const n = runeWide(name) + 5, k = Math.max(1, Math.floor((len - 7) / n)), a = x0 + rn((len - k * n + 5) / 2); S.say([name], a, 5, a + k * n - 4); }
  for (const x of [7.5, w - 7.5]) { const y = LORDH / 2 - .5; for (let j = 0; j < LORDH; j++) for (let i = 0; i < w; i++) { const dx = i + .5 - x, dy = j + .5 - y, d = Math.hypot(dx, dy); if (d < 4.6) S.stone.set(i, j, d > 3.8 ? INK : domeAt(dx, dy, 3.8, B, 1, 5)); } }
  S.len = len; return S.finish();
}
/* осколки: рваные края, на сломе темнота камня */
function splinter3(S, seed) {
  const r = rng(seed), cuts = [0], out = []; while (cuts[cuts.length - 1] < S.w) cuts.push(Math.min(S.w, cuts[cuts.length - 1] + 13 + r() * 24 | 0)); if (S.w - cuts[cuts.length - 2] < 9) cuts.splice(-2, 1);
  const jag = cuts.map((c, i) => { let v = 0; return Array.from({ length: S.h }, () => i === 0 || i === cuts.length - 1 ? c : c + rn(v += (r() - .5) * 2.4)); });
  for (let i = 0; i + 1 < cuts.length; i++) { const a = Math.max(0, Math.min(...jag[i])), z = Math.min(S.w, Math.max(...jag[i + 1])), b = new Buf(z - a, S.h); for (let y = 0; y < S.h; y++) for (let x = jag[i][y]; x < jag[i + 1][y]; x++) { const c = S.img.get(x, y); if (c) b.set(x - a, y, i && x === jag[i][y] || i + 2 < cuts.length && x === jag[i + 1][y] - 1 ? INK : c); } out.push({ cv: b.canvas(), a, w: z - a, d: .3 + r() * .75, v: -16 - r() * 30, k: (r() - .5) * 34, r: (r() - .5) * 5 }); }
  return out;
}
function drawLordStone(b, dt, panel = null) {
  const side = !V.touch && hasCells() && V.land ? 82 : V.barL, bw = panel?.bw ?? Math.min(V.barR - side - 28, 246), H = panel?.stone || BS, who = panel?.runes || LORDSAY.find(q => (b.title || 'Хрунгнир').startsWith(q[0]))?.[1] || 'alulatu', key = bw + who;
  if (H.b !== b || H.key !== key) { const S = lordSlab(bw, who); slabView(H, S, seams3(S, 14, bw, 4, 31, 34)); if (H.b !== b) { H.hp = 0; H.was = 1; H.out = 0; H.sparks = []; } H.b = b; H.key = key; H.bits = null; }
  const S = H.S, t = H.t += dt, x = panel?.x ?? clamp((V.w - S.w) / 2 | 0, side, Math.max(side, V.barR - S.w)), y = panel?.y ?? (V.land ? V.h - LORDH - 3 : Math.max(58, HS.low + (G.shelf ? 28 : 14))), hp = clamp(b.hp / b.hpMax, 0, 1); H.at = G.t; H.low = y + S.h; const down = b.state === 'kneel' || b.mini && b.state === 'stun', pk = b.dead ? 0 : down ? 1 : b.mini ? leanOf(b) : clamp(1 - b.poise / b.poiseMax, 0, 1);
  if (hp < H.was - .0015) { const n = clamp((H.was - hp) * 160, 2, 14); for (let i = 0; i < n; i++) spark3(H, 14 + lerp(hp, H.was, Math.random()) * bw, 4 + rnd(1, 7), rnd(-26, 26), rnd(-52, -6), panel?.color || RUNELIT.hp, rnd(.3, .7), { g: 190 }); } H.was = hp;
  H.hp = pour(H.hp, hp, dt, 190, bw); H.pk += clamp(pk - H.pk, -3 * dt, 5 * dt); const hot = down ? 1.4 + Math.sin(t * 9) : H.pk > .72 ? .5 + Math.sin(t * 16) * .9 : 0;
  const dl = relit(H, 0, dt); if (dl) { S.live([null, { L: H.hp, C: clamp(b.barHp / b.hpMax, 0, 1), T: panel?.color || RUNELIT.hp, E: panel?.ember || RUNELIT.ember, len: bw, flow: 9, glow: 0, warm: 0 }, { L: H.pk > .02 ? H.pk : 0, C: 0, T: RUNELIT.str, E: RUNELIT.str, len: bw * .31, flow: 24, glow: hot, warm: 0, rune: true }], dl, t); seep(H, H.hp, dl, { all: b.dead, color: panel?.color }); }
  if (b.dead) { /* хозяин пал: камень раскалывается по трещинам и осыпается */
    H.out += dt; if (!H.bits && H.out > .34) H.bits = splinter3(S, 7); if (!H.bits) g.drawImage(H.cv, x + rn(Math.sin(t * 80) * .7), y);
    for (const q of H.bits || []) { const u = Math.max(0, H.out - .3 - q.d); if (!u) { g.drawImage(q.cv, x + q.a + rn(Math.sin(t * 70 + q.a) * .6 * smooth(H.out * 2)), y); continue; } g.globalAlpha = clamp(1.3 - u * 1.5, 0, 1); g.save(); g.translate(x + q.a + q.w / 2 + q.k * u, y + S.h / 2 + q.v * u + 230 * u * u); g.rotate(Math.round(q.r * u * 8) / 8); g.drawImage(q.cv, -q.w / 2 | 0, -S.h >> 1); g.restore(); } g.globalAlpha = 1;
  } else g.drawImage(H.cv, x, y);
  if(!b.dead&&b.saga&&LORD_WORDS[b.saga]){
    lordCaption(b,x,y,S.w,panel?.label||b.title,panel?.ink||CREAM,panel);
    sparks3(H,x,y,dt);return;
  }
  if (!b.dead) elRow(b, x + S.w / 2 + (panel?.elShift || 0), panel?.elY ?? (V.land ? y - 3 : y + S.h + 14)); sparks3(H, x, y, dt); const ty = y - 12; if (H.out < .5) { drawText(g, panel?.label || b.title || 'Хрунгнир, Каменное Сердце', x + 6, ty, panel?.ink || CREAM); if (G.t - b.dmgT < 1.5 && !panel?.short) drawText(g, b.lastDmg, x + S.w - 6, ty, CREAM, 1); }
}

/* ---------- большие руны: на камнях у очага и в воздухе над боем ---------- */
/* ломаные в долях клетки; толщина sw. У каждой точки — глубина и место на пути света: у жизни снизу вверх, как росток, у дыхания по кругу, у силы от копыт */
const RUNELINE = { hp: [[0, .5, 1, 0], [1, .5, 0, 0], [0, .5, 1, 1], [1, .5, 0, 1]], st: [[.58, 0, .04, .4, .42, .71], [.42, 1, .96, .6, .58, .29]], str: [[0, 1, 0, 0, 1, .38, 1, 1]] };
function bigRune(kind, w, h, sw) {
  const L = RUNELINE[kind], W = w + sw + 1 | 0, H = h + sw + 1 | 0, o = { w: W, h: H, on: new Uint8Array(W * H), s: new Float32Array(W * H), z: new Uint8Array(W * H), list: [] }, m = sw / 2;
  for (const p of L) { let len = 0, all = 0; const q = []; for (let i = 0; i + 3 < p.length; i += 2) { const x0 = p[i] * w + m, y0 = p[i + 1] * h + m, x1 = p[i + 2] * w + m, y1 = p[i + 3] * h + m, l = Math.hypot(x1 - x0, y1 - y0); q.push([x0, y0, (x1 - x0) / l, (y1 - y0) / l, l, i > 0, i + 5 < p.length]); all += l; }
    for (const [x0, y0, dx, dy, l, a, b] of q) { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x + .5 - x0, v = y + .5 - y0, t = u * dx + v * dy, d = Math.abs(u * dy - v * dx); if (d > m || t < (a ? -m : -.4) || t > l + (b ? m : .4)) continue; const i = y * W + x, s = clamp((len + clamp(t, 0, l)) / all, 0, 1); o.s[i] = o.on[i] ? Math.min(o.s[i], s) : s; o.on[i] = 1; } len += l; } }
  for (let i = 0; i < W * H; i++) if (o.on[i]) { const x = i % W, y = i / W | 0; if (kind !== 'st') o.s[i] = 1 - y / H; o.list.push(i); let k = 1; for (; k < 4; k++) if (!(x - k >= 0 && o.on[i - k] && x + k < W && o.on[i + k] && y - k >= 0 && o.on[i - k * W] && y + k < H && o.on[i + k * W])) break; o.z[i] = k; }
  return o;
}
const SIGNART = {}; const signArt = (k, z) => SIGNART[k + z] || (SIGNART[k + z] = bigRune(k, ...{ hp: [14, 24], st: [15, 21], str: [15, 25] }[k].map(v => rn(v * z)), Math.max(2, rn(3 * z))));
G.signs = [];
/* руна проступает в воздухе: свет проходит по резьбе, держится и осыпается углями */
function signAt(k, x, y, o = {}) { G.signs = G.signs.filter(q => q.k !== k || o.many); G.signs.push(Object.assign({ k, x, y, t: 0, d: .9, z: 1, seed: Math.random() * 99 | 0, in: .3 }, o)); }
function drawSigns(X, Y) {
  for (const q of G.signs) {
    const A = signArt(q.k, q.z), T = q.dull ? RUNELIT.ember : RUNELIT[q.k], u = q.t / q.d, L = q.t / (q.d * q.in), out = clamp((u - .55) / .45, 0, 1), x0 = X(q.who ? q.who.x + q.x : q.x) - (A.w >> 1), y0 = Y(q.who ? q.who.y + q.y : q.y) - (A.h >> 1) - rn(q.up ? easeOut(u) * q.up : 0), hit = q.hit ? Math.max(0, 1 - q.t * 9) : 0;
    for (const i of A.list) { const s = A.s[i], h = hash2(i % A.w >> 1, i / A.w >> 1, q.seed); if (s > L || h < out * 1.15 - .1) continue; const x = i % A.w, y = i / A.w | 0, near = L - s; let k = 2.6 + A.z[i] * 1.35 + (near < .16 ? 1.8 : 0) + hit * 3 - out * 2.4; if (q.dull) k -= 1.4 + (Math.sin(G.t * 31) > .2 ? 1.2 : 0); g.fillStyle = css(T[clamp(rn(k), 1, 7)]); g.fillRect(x0 + x + rn(hit * (x - A.w / 2) * .5), y0 + y + rn(hit * (y - A.h / 2) * .5), 1, 1); }
    if (!q.dull) { const a = Math.min(1, L) * (1 - out); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * (.34 + hit * .4); const r = A.h > 22 ? 32 : 24, c = css(T[4]); g.drawImage(lightSprite(r, '#' + [T[4] & 255, T[4] >> 8 & 255, T[4] >> 16 & 255].map(v => v.toString(16).padStart(2, '0')).join('')), x0 + (A.w >> 1) - r, y0 + (A.h >> 1) - r); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  }
}
function stepSigns(dt) { if (!G.signs.length) return; for (const q of G.signs) { const was = q.t; q.t += dt; if (!q.dull && was < q.d * .6 && q.t >= q.d * .6) { const A = signArt(q.k, q.z), x = q.who ? q.who.x + q.x : q.x, y = (q.who ? q.who.y + q.y : q.y) - (q.up || 0); for (let i = 0; i < 12; i++) { const j = A.list[Math.random() * A.list.length | 0]; part(x + j % A.w - A.w / 2, y + (j / A.w | 0) - A.h / 2, rnd(-10, 10) + (q.dir || 0) * 30, rnd(-34, -8), rnd(.4, .9), RUNELIT[q.k][pick([4, 5, 6])], { g: -14, glow: true, floor: false }); } } } G.signs = G.signs.filter(q => q.t < q.d); }

/* ---------- накал: попадания и отбитые удары наполняют руну силы; полная уходит в один сильный удар ---------- */
const MIGHT = { hit: .068, parry: .2, crit: .12, keep: 9, hold: 24, k: 1.5 };
function might(n) {
  if (P.state === 'die' || !(n > 0)) return; const was = P.might || 0; P.might = Math.min(1, was + n); P.mightT = 0; if (was < ART.cost && P.might >= ART.cost && P.might < 1) halfRune(); if (was >= 1 || P.might < 1) return;
  snd('gem5', undefined, .5); buzz('hit'); signAt('str', 0, -58, { who: P, z: .62, d: .8 }); lamp(P.x, P.y - 24, 70, '#ffb04a', .3); if ((G.seen.might | 0) < 3) { G.seen.might = (G.seen.might | 0) + 1; FX.text(P.x, P.y - 84, V.touch ? 'Руна полна: бей «Сильным»!' : I.pad ? 'Руна полна: бей тяжёлым, RT!' : 'Руна полна: бей тяжёлым, K!', RUNELIT.str[6]); }
}
/* половина руны, скопленная на приём, сама не остывает */
function coolMight(dt) { P.mightT = (P.mightT || 0) + dt; if (P.might > 0 && P.mightT > (P.might >= 1 ? MIGHT.hold : MIGHT.keep)) P.might = Math.max(P.might >= ART.cost ? ART.cost : 0, P.might - .06 * dt); }
/* сильный удар забирает накал; всех, кого он заденет одним взмахом, бьёт одинаково */
function runeBlow(a) { if (!a.heavy) return 1; if (P.might >= 1) { P.might = 0; P.blowH = P.hits; } return P.hits && P.blowH === P.hits ? MIGHT.k : 1; }
function runeStruck(x, y, dir) { signAt('str', x + dir * 5, y - 6, { d: .7, hit: true, in: .12, dir }); FX.ring(x, y, 46, '#ffcf6a', .3); FX.ring(x, y, 28, '#fff3c4', .18); lamp(x, y, 130, '#ffa53a', .34); FX.embers(x, y, 16, 110); snd('gem2', x, .7); snd('stone', x, .9); snd('flame', x, .5); shake(3.4); buzz('big'); }
/* сил нет: руна дыхания тускло мигает над головой */
function winded() { if (G.t - (P.windT ?? -9) < .55 || G.mode !== 'play') return; P.windT = G.t; signAt('st', 0, -52, { who: P, z: .5, d: .5, dull: true, in: .05 }); snd('no', undefined, .6); }

/* ---------- три камня у очага: отдашь руне угли — свет пойдёт дальше по резьбе ---------- */
const ALTAR = {}, STEEPS = 12;
const RUNESAY = {
  hp: ['Ингуз, семя жизни: здоровья станет больше', ['Проросло. Щекотно.', 'Семя пустило корень. Куда-то под рёбра.', 'Ещё живее. Драугры завидуют.']],
  st: ['Йера, круг года: хватит сил на лишний взмах и кувырок', ['Вдох. Ещё вдох. Всё, выдыхай.', 'Дыхание ровнее, чем у спящего тролля.', 'Год идёт по кругу, и ты не отстаёшь.']],
  str: ['Уруз, сила тура: каждый удар тяжелее', ['Тур одобрительно фыркнул.', 'Меч стал легче. Или рука тяжелее.', 'Где-то забеспокоился один каменный великан.']],
};
function runeStone(kind, seed) {
  const w = 60, h = 70, S = new Slab(w, h), r = rng(seed), top = [], low = [], lf = [], rt = []; const walk = (n, a, k) => { let v = 0; for (let i = 0; i < n; i++) { if (i % (3 + (r() * 4 | 0)) === 0) v = clamp(v + (r() < .5 ? -1 : 1), 0, k); a.push(v); } }; walk(w, top, 1); walk(w, low, 1); walk(h, lf, 1); walk(h, rt, 1);
  S.hew((x, y) => { if (y < 1 + top[x] || y > h - 2 - low[x] || x < 1 + lf[y] || x > w - 2 - rt[y]) return false; const a = Math.min(x, w - 1 - x), c = y; return a + c >= 13 && a + (h - 1 - y) >= 7 && a * 2.1 + c >= 16; }, seed);
  /* бороздка по краю */
  const B = S.stone, st = PAL.stone, P0 = [[14, 5], [w - 15, 5], [w - 6, 14], [w - 6, h - 9], [w - 9, h - 6], [8, h - 6], [5, h - 9], [5, 14], [14, 5]]; for (let i = 0; i + 1 < P0.length; i++) { const [x0, y0] = P0[i], [x1, y1] = P0[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let j = 0; j <= n; j++) { const x = rn(lerp(x0, x1, j / n)), y = rn(lerp(y0, y1, j / n)); B.set(x + (x > w / 2 ? 0 : 1), y + 1, st[4]); } for (let j = 0; j <= n; j++) B.set(rn(lerp(x0, x1, j / n)), rn(lerp(y0, y1, j / n)), st[0]); }
  const A = bigRune(kind, ...{ hp: [22, 36], st: [25, 32], str: [23, 34] }[kind], 5), x0 = w - A.w >> 1, y0 = 9 + (42 - A.h >> 1); for (const i of A.list) S.cut(x0 + i % A.w, y0 + (i / A.w | 0), 1, A.s[i] * .97 + .02);
  for (let i = 0; i < STEEPS; i++) for (let y = 0; y < 5; y++) S.cut(w / 2 - STEEPS * 1.5 + i * 3 + 1 | 0, 56 + y, 2, (i + .5) / STEEPS);
  return S.finish();
}
/* кнопки собираются один раз, дальше меняются только числа */
function drawStats() {
  const c = lvCost(), can = G.embers >= c, box = $('stats'); $('rest-embers').textContent = G.embers; $('rest-cost').textContent = can ? `Ступень стоит ${c}` : `До ступени ещё ${c - G.embers}`;
  if (!ALTAR.hp) for (const [k, n] of STATS) { const q = document.createElement('button'), cv = document.createElement('canvas'), b = document.createElement('b'), s = document.createElement('small'); q.id = 'up-' + k; q.type = 'button'; q.className = 'rune'; q.append(cv, b, s); q.onclick = () => feedRune(k); q.onfocus = q.onpointerenter = () => { if (G.mode === 'rest') runeSay(RUNESAY[k][0]); }; box.append(q); const S = runeStone(k, { hp: 5, st: 23, str: 47 }[k]); cv.width = S.w; cv.height = S.h; const A = ALTAR[k] = { el: q, s, b, n, L: 0, T: 0, wait: 0, flash: 0, t: Math.random() * 9 }; slabView(A, S, []); A.cv = cv; A.g = cv.getContext('2d'); }
  for (const [k, n, a, b, what] of STATS) { const A = ALTAR[k], lv = G.lv[k] + 1; A.b.textContent = n; A.s.textContent = `${a()} → ${b()}`; A.el.setAttribute('aria-disabled', !can); A.el.setAttribute('aria-label', `${n}, ступень ${lv}. ${what}: ${a()} → ${b()}`); }
}
function runeSay(t) { $('rune-say').textContent = t; }
const kindle3 = lv => Math.min(1, .1 + .9 * lv / STEEPS);
function openAltar() { for (const k in ALTAR) { ALTAR[k].L = ALTAR[k].T = 0; ALTAR[k].wait = .15; }
  if(courtSeals()&&refugeHere('gudrun'))runeSay('Печати владык · '+courtSeals()+'. Гудрун поднимет ступень без углей.');
  else if(!courtThread()&&G.embers>=180&&lvTotal()>=2)runeSay('За 180 углей Уна вышьет во Дворе алую нить. Парирование будет лечить.');
  else runeSay(G.embers >= lvCost() ? 'Отдай угли руне, и свет пойдёт дальше по резьбе.' : 'Углей пока мало. Руны подождут, они каменные.');
}
function feedRune(k) {
  const A = ALTAR[k], c = lvCost(); if (G.embers < c) { snd('no'); A.shake = .34; runeSay(`Не хватает углей: ещё ${c - G.embers}. ${RUNESAY[k][0]}.`); return; }
  const [,name,read]=STATS.find(q=>q[0]===k),before=read();
  G.embers -= c; G.lv[k]++; P.hp = P.chip = maxHp(); P.st = maxSt(); snd('level'); FX.embers(P.x, P.y - 20, 20, 60); G.risen = [...new Set([...(G.risen || []), k])]; saveGame(); drawStats(); runeSay(name+' '+before+' → '+read()+'. '+RUNESAY[k][1][(G.lv[k] - 1) % 3]); A.wait = G.calm ? 0 : .42; flyEmbers(A.cv, k);
}
/* угли перелетают от счёта к руне по дуге */
function flyEmbers(to, k) {
  A3flash(k); if (G.calm || !to.animate) return; const a = $('rest-embers').getBoundingClientRect(), b = to.getBoundingClientRect(), T = RUNELIT.str; for (let i = 0; i < 14; i++) { const e = document.createElement('i'), z = V.k * (i % 3 ? 2 : 3), x0 = a.left + a.width * Math.random(), y0 = a.top + a.height * .5, x1 = b.left + b.width * (.35 + Math.random() * .3), y1 = b.top + b.height * (.25 + Math.random() * .35), mx = (x0 + x1) / 2 + (Math.random() - .5) * 90, my = Math.min(y0, y1) - 12 - Math.random() * 34; e.className = 'fly'; e.style.cssText = `width:${z}px;height:${z}px;background:${css(T[4 + i % 3])}`; document.body.append(e); const at = u => { const v = 1 - u; return `translate(${v * v * x0 + 2 * v * u * mx + u * u * x1}px,${v * v * y0 + 2 * v * u * my + u * u * y1}px)`; }; const an = e.animate(Array.from({ length: 13 }, (_, j) => ({ transform: at(j / 12), opacity: j === 12 ? 0 : 1 })), { duration: 380 + i * 24, easing: 'cubic-bezier(.45,.05,.6,1)', fill: 'both' }); an.onfinish = an.oncancel = () => e.remove(); }
}
function A3flash(k) { ALTAR[k].flash = 1; }
/* пока открыт очаг, свет в камнях живёт */
function stirAltar(dt) {
  const can = G.embers >= lvCost(); for (const k in ALTAR) { const A = ALTAR[k], lv = G.lv[k], t = A.t += dt; A.wait -= dt; if (A.wait <= 0) { A.L = pour(A.L, kindle3(lv), dt, 14, 40); A.T = pour(A.T, Math.min(1, lv / STEEPS), dt, 16, 36); A.flash = Math.max(0, A.flash - dt * 1.7); } if (A.shake > 0) A.shake -= dt;
    const hope = can ? .025 + Math.sin(t * 2.6) * .025 : 0, sw = A.shake > 0 ? rn(Math.sin(A.shake * 60) * 2) : 0; A.S.live([null, { L: A.L >= 1 ? 1 : A.L + hope, C: 0, T: RUNELIT[k], E: RUNELIT[k], len: 40, flow: 0, glow: (A.wait <= 0 ? A.flash * 2.4 : 0) + (can ? .25 : -.35), warm: 0, rune: true }, { L: A.T, C: 0, T: RUNELIT[k], E: RUNELIT[k], len: 36, flow: 0, glow: 0, warm: 0, rune: true }], dt, t); if (A.sw !== sw) { A.sw = sw; A.cv.style.transform = sw ? `translateX(${sw * V.k}px)` : ''; } A.g.putImageData(A.im, 0, 0); }
}
/* герой встаёт, и поднятые руны проступают над ним одна за другой */
function risen3() { (G.risen || []).forEach((k, i) => later(.35 + i * .7, () => { signAt(k, 0, -64, { who: P, d: 1.25, many: true }); lamp(P.x, P.y - 24, 80, k === 'hp' ? '#ff7a5a' : k === 'st' ? '#b8e06a' : '#ffb04a', .5); snd('gem' + (2 + i * 2), P.x, .6); })); G.risen = null; }

/* ---------- на привале: что значит каждая руна ---------- */
const LORE3 = [['hp', 'Жизнь', 'вытекает из ран. Рог вернёт её в камень.'], ['st', 'Выносливость', 'уходит на удары, кувырок и щит. Отдышись, и она вернётся.'], ['str', 'Сила', 'копится от ударов и парирований. Половины хватит на приём: держи щит и бей сильным. Полная руна делает сильный удар в полтора раза крепче.']];
function runeTile(kind) {
  const w = 25, h = 30, S = new Slab(w, h), R = RUNE3[kind], x0 = w - R[0].length >> 1, y0 = h - R.length >> 1; S.hew((x, y) => { const a = Math.min(x, w - 1 - x), c = Math.min(y, h - 1 - y); return a >= 1 && c >= 1 && a + c >= 6; }, 9 + R.length); R.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === '#') S.cut(x0 + x, y0 + y, 1, .5); }); S.finish();
  for (let i = 0; i < 40; i++) S.live([null, { L: 2, C: 0, T: RUNELIT[kind], E: RUNELIT[kind], len: 20, flow: 0, glow: .5, warm: 0, rune: true }], 1 / 20, 1); return S.img.canvas();
}
function runeLore() { const box = $('lore'); if (box.firstChild) return; for (const [k, n, s] of LORE3) { const d = document.createElement('div'), p = document.createElement('p'), b = document.createElement('b'); b.textContent = n; p.append(b, ' ' + s); d.append(runeTile(k), p); box.append(d); } }
