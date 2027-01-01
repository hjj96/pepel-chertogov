'use strict';
/* У каждого помоста своя постройка. Раньше трактир, жнивьё, погост и перевал держали герои на одних и тех же лесах;
   теперь сеновал стоит на конюшне, у первого рва лежит плита троллей, у ворот частокол с ходом и вышка,
   в поле — таран, воз, мельничный двор, стога, на погосте — костница, ставкирка, костёр, аркада и очередь гробов,
   на перевале — ладья на волоке и ледяной козырёк.
   Ходят по прежней кромке: край, высота, лестница и сундуки не сдвинулись, меняется только то, что под ней и за ней.
   Правила рисунка: крайние опоры идут от настила до земли, лестница стоит на грунте обеими ногами, выход с неё свободен,
   всё держится за всё — ни одной детали в воздухе. */

const DECKPAL = {
  tar: ramp('#0c0908 #19110d #2a1c15 #3f2b1e #583d2a #755439 #94714d #b49268'),     // смолёная сосна ставкирки
  grey: ramp('#0e0e0e #1b1a19 #2c2a27 #423e38 #5a544a #766e5f #958b77 #b6ab92'),    // доски, что отстояли двадцать зим
  hay: ramp('#201709 #3a2a12 #5a421d #7d5e2b #a27f40 #c6a259 #e3c684'),
  reed: ramp('#15110c #27201a #3b3026 #524434 #6c5a43 #877256 #a38d6c #bda988'),    // старая солома на крыше
  slate: ramp('#0b0e10 #161b1e #242b2f #353e42 #495356 #616b6b #7f8883 #a3aa9f'),   // сизый камень осыпи
  ice: ramp('#0e1a25 #17303f #21495a #326678 #4e8896 #7ab0b8 #acd5d5 #def3ec'),
  hide: ramp('#1a110c #2d1e15 #46301f #614530 #7e5e43 #9c7b5a'),
  rust: ramp('#120c0a #241813 #38241a #503324 #6b4630 #8a6246'),
  pitch: hex('#09090a'), deep: hex('#0d0d0f'), ochre: ramp('#3c1510 #5e2318 #7e3423 #9c4b31'),
};
/* лёд ломается иначе, чем дерево и камень */
MAT.ice = { c: ramp('#4e8896 #7ab0b8 #acd5d5 #eafaf4'), hit: 'tapClay', snap: 'clay', tap: 'tapClay' };

const DECKWORK = {};
const deckPlan = o => o && o.roadDeck && DECKWORK[o.id] || null;
/* чертёж: края, верх, земля под каждой клеткой, место лестницы */
function deckDraft(b, x, y, seed, o) {
  const e = ledge(o.id) || LEDGES0.find(l => l.id === o.id), a = x + e.x0 - rn((e.x0 + e.x1) / 2), z = a + e.x1 - e.x0, top = y - e.h + o.on;
  return { b, a, z, w: z - a, top, seed, e, on: o.on, base: q => y + o.on - rn(heightAt(e.x0 + q - a)) + 1, rung: o.rung == null ? null : a + o.rung - e.x0 };
}
function deckPaint(b, x, y, seed, o) {
  const plan = deckPlan(o), D = deckDraft(b, x, y, seed, o); D.plan = plan;
  plan.art(D);
  deckTrim(D); deckLoose(b);
  return true;
}
/* темнота в нише и под навесом — не вещь: когда постройка рушится, чёрные лоскуты не летят */
function deckSolid(raw) {
  const { w, h, d } = raw, q = new Buf(w, h), dark = new Uint8Array(w * h); for (let i = 0; i < d.length; i++) if (d[i]) { const c = d[i], m = Math.max(c & 255, c >> 8 & 255, c >> 16 & 255); dark[i] = m < 27 ? 1 : 0; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!d[i]) continue; if (dark[i]) { let n = 0; for (let v = -2; v < 3; v++) for (let u = -2; u < 3; u++) { const X = x + u, Y = y + v; if (X < 0 || Y < 0 || X >= w || Y >= h || dark[Y * w + X] || !d[Y * w + X]) n++; } if (n > 18) continue; } q.d[i] = d[i]; }
  return q;
}
/* крошка, что после резки осталась сама по себе, убирается: в воздухе ничего не висит */
function deckLoose(b) {
  const { w, h, d } = b, own = new Int32Array(w * h), size = [0]; let n = 0, big = 1;
  for (let i = 0; i < d.length; i++) { if (!d[i] || own[i]) continue; const pile = [i]; own[i] = ++n; let m = 0; while (pile.length) { const k = pile.pop(), x = k % w, y = k / w | 0; m++; for (let v = Math.max(0, y - 1); v <= Math.min(h - 1, y + 1); v++) for (let u = Math.max(0, x - 1); u <= Math.min(w - 1, x + 1); u++) { const j = v * w + u; if (d[j] && !own[j]) { own[j] = n; pile.push(j); } } } size[n] = m; if (m > size[big]) big = n; }
  for (let i = 0; i < d.length; i++) if (own[i] && own[i] !== big && size[own[i]] < 40) d[i] = 0;
}

/* ---------- чем рисуем ---------- */
const deckMix = (c, k, to = DECKPAL.deep) => c ? mix(c, to, k) : 0;
/* притушить то, что уже нарисовано: глубина ниши, тень под навесом */
const deckDim = (b, x, y, w, h, k, to) => b.rect(x, y, w, h, (px, py, c) => deckMix(c, typeof k === 'function' ? k(px, py) : k, to));
/* ниже земли ничего не остаётся: подошву срезаем по склону */
function deckTrim(D) { const { b } = D; for (let x = 0; x < b.w; x++) for (let y = Math.max(0, D.base(x) + 2); y < b.h; y++) b.d[y * b.w + x] = 0; }
/* настил: верх полосой, торец доски, тень */
function deckFloor(D, r = HUE.wood, o = {}) {
  const { b, top, seed } = D, a = (o.a ?? D.a) - (o.lip ?? LIP), z = (o.z ?? D.z) + (o.lip ?? LIP), q = o.k || 0, T = i => r[clamp(rn(i + q), 0, 7)];
  for (let x = a; x < z;) {
    const l = Math.min(z - x, 17 + (hash2(x, seed, 3) * 15 | 0)), k = hash2(x, seed, 5) > .6 ? 1 : 0, j = z - x - l < 6 ? z - x : l;
    b.rect(x, top - 2, j, 3, T(5 + k)); b.rect(x, top - 2, j, 1, T(6 + k)); b.rect(x, top + 1, j, 4, T(3 + k)); b.rect(x, top + 1, j, 1, T(4 + k));
    b.rect(x + j - 1, top - 2, 1, 7, T(1)); b.set(x + 2, top + 3, T(1)); b.set(x + j - 4, top + 3, T(1)); x += j;
  }
  b.rect(a, top + 5, z - a, 1, r[0]);
}
/* торцы половых балок под доской */
function deckEnds(D, x0, x1, step, r = HUE.wood, R = 3) { for (let x = x0, i = 0; x <= x1; x += step, i++) { if (D.rung != null && Math.abs(x - D.rung) < 11) continue; logFace(D.b, rn(x), D.top + 6 + R, R, r, D.seed + i); } }
/* бревно вдоль: круглое, свет сверху, кора местами */
function logAlong(b, x0, x1, y, h, seed, r, o = {}) {
  for (let x = rn(x0); x < x1; x++) for (let j = 0; j < h; j++) {
    const v = (j + .5) / h * 2 - 1, n = vnoise(x / 17, j / 1.7, seed), m = vnoise(x / 6, j / 1.3, seed + 1);
    b.set(x, y + j, r[clamp(rn(3.1 - v * 2.2 + (v < -.55 ? .3 : 0) + (n > .68 ? .9 : n < .27 ? -.9 : 0) - (m < .15 ? 1 : 0) + (o.k || 0)), 0, 7)]);
  }
}
/* торец: годовые кольца и трещина к сердцевине */
function logFace(b, x, y, R, r, seed = 1, k = 0) {
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
    const d = Math.hypot(i, j); if (d > R + .35) continue; let c = d > R - .8 ? 2 : (rn(d * 1.3 + seed) & 1 ? 4 : 5) + (i - j > R * .7 ? 1 : i - j < -R * .8 ? -1 : 0);
    if (d < .8) c = 2; else if (R > 2 && i > 0 && j === (seed & 1 ? 0 : -1)) c = 2; b.set(x + i, y + j, r[clamp(c + k, 0, 7)]);
  }
}
/* лестница: обе тетивы доходят до своей земли, наверху железные крючья; за ней тень, чтобы читалась на любой стене */
function deckLadder(D, r = HUE.wood, o = {}) {
  const { b, rung, top } = D; if (rung == null) return; const toes = [rung - 6, rung + 5], end = Math.min(...toes.map(D.base)), y0 = top + 6;
  if (o.shade !== 0) deckDim(b, rung - 8, y0, 18, end - y0, o.shade ?? .42);
  for (const v of toes) { b.rect(v, y0, 2, D.base(v) - y0, r[3]); b.rect(v + 1, y0, 1, D.base(v) - y0, r[6]); b.rect(v - 1, y0, 1, D.base(v) - y0, r[0]); }
  for (let y = end - 5; y > y0 + 4; y -= 7) { b.rect(rung - 4, y, 9, 2, r[5]); b.rect(rung - 4, y, 9, 1, r[7]); b.rect(rung - 4, y + 2, 9, 1, r[0]); }
  for (const v of toes) { const m = o.iron || HUE.iron; b.rect(v - 1, top + 1, 4, 10, m[1]); b.rect(v, top + 2, 2, 8, m[3]); b.set(v, top + 3, m[5]); bind(b, v - 1, D.base(v) - 9, 4); }
}
/* каменная подушка под стойкой */
function deckShoe(D, x, w = 11, r = HUE.carve) { const { b } = D, Y = D.base(x); b.rect(x - (w >> 1), Y - 5, w, 8, r[1]); b.rect(x - (w >> 1) + 1, Y - 5, w - 2, 6, r[3]); b.rect(x - (w >> 1) + 1, Y - 5, w - 2, 1, r[6]); b.rect(x + (w >> 1) - 1, Y - 4, 1, 5, r[5]); }
/* столб от земли до y1; подошва идёт по склону */
function deckPost(D, x, y1, w, r = HUE.wood, o = {}) { stanchion(D.b, x, D.base(x) + 2, y1, w, D.seed + x, { r, k: o.k, burnt: o.burnt }); if (!o.bare) deckShoe(D, x, w + 5, o.stone); }
/* кованая скоба с клёпкой */
const deckClamp = (b, x, y, w, h = 4, m = HUE.iron) => { b.rect(x, y, w, h, m[1]); b.rect(x, y, w, h - 1, m[3]); b.rect(x, y, w, 1, m[4]); b.set(x + 1, y + 1, m[5]); b.set(x + w - 2, y + 1, m[5]); };
/* охапка сена: пряди, слои, рваный низ; верхняя кромка светлая, выбиваются соломины */
function hayMass(b, x0, x1, top, low, seed, o = {}) {
  const r = o.r || DECKPAL.hay, R = rng(seed);
  for (let x = rn(x0); x < x1; x++) {
    const t = rn(top(x) + (o.flat ? 0 : (vnoise(x / 2.1, 3, seed) - .5) * 2.4)), l = rn(low(x) + (vnoise(x / 1.9, 4, seed) - .5) * (o.rag ?? 5)), H = Math.max(1, l - t);
    for (let y = t; y < l; y++) {
      const u = (y - t) / H, q = y + vnoise(x / 8, 3, seed + 1) * 10 + (x - x0) * (o.slant ?? .12), f = q / (o.row || 10) - Math.floor(q / (o.row || 10)), n = vnoise(x / 1.5 + y * .25, y / 8, seed + 2), m = vnoise(x / 14, y / 7, seed + 5);
      let k = (o.k ?? 3.2) - u * (o.fade ?? 1.5) + (n > .68 ? 1 : n < .3 ? -1 : 0) + (m > .66 ? .8 : m < .3 ? -.8 : 0) - (f < .16 ? 1.3 : 0) + (y - t < 2 ? 1 : 0); b.set(x, y, r[clamp(rn(k), 0, 6)]);
    }
  }
  for (let i = 0; i < (x1 - x0) / 5; i++) { const x = R.range(x0 + 2, x1 - 2), up = !o.flat && R() < .5, y = up ? top(x) + 1 : low(x) - 2, d = R.range(-4, 4); b.line(x, y, x + d, y + (up ? -R.range(1, 4) : R.range(2, 6)), r[R.int(3, 5)]); }
}
/* верёвка с провисом */
const deckRope = (b, x0, y0, x1, y1, sag = 4, c0 = '#4a3c26', c1 = '#9c855a') => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= n; i++) { const u = i / n, x = rn(lerp(x0, x1, u)), y = rn(lerp(y0, y1, u) + sag * 4 * u * (1 - u)); b.set(x, y + 1, hex(c0)); b.set(x, y, hex(c1)); } };
/* цепь: звенья через одно ребром */
const deckChain = (b, x, y0, y1, m = HUE.iron) => { for (let y = y0; y < y1; y++) { const q = (y - y0) % 5; if (q < 3) { b.set(x - 1, y, m[2]); b.set(x + 1, y, m[4]); if (q !== 1) b.set(x, y, m[3]); } else b.set(x, y, m[4]); } };
/* стрела, воткнувшаяся под углом: древко и оперение */
function deckArrow(b, x, y, dx, dy, c = '#b59c66') { const l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l; b.line(x, y, x + dx, y + dy, hex(c)); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) b.set(x + dx - ux * i - uy * s * 1.4, y + dy - uy * i + ux * s * 1.4, hex(s < 0 ? '#8f2f24' : '#d8c8a0')); b.rect(rn(x) - 1, rn(y) - 1, 2, 2, hex('#14110f')); }
/* солома крыши: ряды снопов, рваный карниз, мох. x0–x1 по коньку, over — на сколько карниз шире */
function reedRoof(b, q) {
  const { x0, x1, top, low, seed, over = 8 } = q, r = q.r || DECKPAL.reed, M = HUE.moss;
  for (let x = rn(x0 - over); x <= x1 + over; x++) { const t = rn(top(x)), l = rn(low(x) + (vnoise(x / 2.2, 2, seed) - .5) * 5 + (vnoise(x / 9, 3, seed) - .5) * 3), H = l - t;
    for (let y = t; y < l; y++) { const u = (y - t) / H; if (x < x0 - over * u + (vnoise(y / 3, 4, seed) - .5) * 2 || x > x1 + over * u + (vnoise(y / 3, 5, seed) - .5) * 2) continue;
      const d = y - t + Math.sin(x / 31 + seed) * 2 + (hash2(Math.floor(x / 6), 1, seed) - .5) * 3, row = Math.floor(d / 11), f = d / 11 - row, n = vnoise(x / 1.5, y / 11, seed + row), m = vnoise(x / 9, row * 1.7, seed + 3); let k = 4.3 - u * 1.3 + (f < .16 ? -1.8 : f > .8 ? .8 : 0) + (n > .69 ? 1 : n < .29 ? -1 : 0) + (m > .68 ? .8 : m < .3 ? -.8 : 0); if (l - y < 3) k = n > .5 ? 3 : 1.6; if (y - t < 1) k = 6;
      const g = vnoise(x / 13, y / 6, seed + 8) * .8 + vnoise(x / 3.4, y / 2.4, seed + 9) * .2 - u * .18; b.set(x, y, g > (q.moss ?? .7) && l - y > 3 ? mix(M[clamp(rn(k * .5), 0, 3)], r[2], .38) : r[clamp(rn(k), 0, 7)]); } }
}
/* тёсаная чешуя: один ряд острых плашек под кромкой */
function scaleRow(b, x0, x1, y, h, seed, r, k = 0) { for (let x = rn(x0), i = 0; x < x1; i++, x += 7) { const c = 3 + (hash2(i, 2, seed) > .66 ? 1 : hash2(i, 3, seed) < .25 ? -1 : 0) + k, w = Math.min(7, x1 - x); for (let j = 0; j < h; j++) { const e = j > h - 4 ? j - h + 4 : 0; for (let q = e; q < w - e; q++) b.set(x + q, y + j, r[clamp(rn(c + (q < 1 ? -2 : q > w - 3 ? 1 : 0) - (j < 2 ? 2 : 0) + (j === h - 1 - Math.abs(q - 3) ? 1 : 0)), 0, 7)]); } } }
/* окованный щит: цвет по своим краскам земли */
const deckShield = (b, x, y, R, s, dim = .4) => { b.ellipse(x - 1, y + 2, R + 1, R + 1, DECKPAL.pitch); hallShield(b, x, y, R, s, dim); };
/* перила из жердей; на выходе с лестницы разрыв */
function deckRail(D, spans, h, r = HUE.wood, o = {}) {
  const { b, top } = D; for (const [x0, x1] of spans) { const n = Math.max(1, rn((x1 - x0) / (o.step || 34))); joist(b, x0 - 2, x1 + 3, top - h, o.t || 3, D.seed + x0, { r }); if (o.low) joist(b, x0, x1, top - (h >> 1), 2, D.seed + x1, { r, k: -1 });
    for (let i = 0; i <= n; i++) { const x = rn(lerp(x0, x1, i / n)); stanchion(b, x, top, top - h - 3, 4, D.seed + x, { r }); b.rect(x - 3, top - h - 4, 6, 2, r[5]); b.rect(x - 3, top - h - 4, 6, 1, r[7]); if (o.bind) bind(b, x - 3, top - h - 1, 6); } }
}

/* угли дышат: светлеют и гаснут по очереди; где дерево уже выбито, там и огня нет */
function deckEmbers(p, x, y, dt) {
  const L = deckPlan(p.o)?.glow; if (p.s !== 'ok' || !L) return;
  for (let i = 0; i < L.length; i++) { const [u, v] = L[i], k = .5 + .5 * Math.sin(G.t * (1.1 + hash2(i, 1, 7) * 1.7) + i * 2.3); if (k < .3 || !p.raw.get(u + p.ax, v + p.ay)) continue; g.globalAlpha = k * .9; g.fillStyle = k > .8 ? '#ffc46a' : '#e2601f'; g.fillRect(x + u, y + v, k > .7 ? 2 : 1, 1); }
  g.globalAlpha = 1; const f = Math.sin(G.t * 2.3 + p.x) * .05; addLight(p.x + p.w * .3, p.y - 14, 70, '#ff8a3a', .55 + f, .16); addLight(p.x - p.w * .3, p.y - p.h + 24, 54, '#ff7a30', .34 - f, .1);
  if (Math.random() < dt * 2.2) part(p.x + rnd(-p.w, p.w) * .4, p.y - rnd(6, p.h - 20), rnd(-5, 5), rnd(-34, -14), rnd(.7, 1.7), pick(C.ember), { g: -7, glow: true, floor: false });
}
/* свечи и лампады в нишах: огонёк живой, свет мягкий */
function deckCandles(p, x, y, dt) {
  const L = deckPlan(p.o)?.wicks; if (p.s !== 'ok' || !L) return; let n = 0, sx = 0, sy = 0;
  for (let i = 0; i < L.length; i++) { const [u, v] = L[i]; if (!p.raw.get(u + p.ax, v + p.ay + 1)) continue; const s = Math.sin(G.t * 9 + i * 1.9) + Math.sin(G.t * 5.3 + i), h = s > .9 ? 4 : s < -1 ? 2 : 3, d = Math.sin(G.t * 2.1 + i * 2.7) > .7 ? 1 : 0; g.fillStyle = '#f08a2e'; g.fillRect(x + u + d, y + v - h, 1, 1); g.fillRect(x + u, y + v - h + 1, 1, h - 1); g.fillStyle = '#ffe7a0'; g.fillRect(x + u, y + v - 1, 1, 1); n++; sx += u; sy += v; if (L[i][2]) addLight(p.x + u, p.y + v - 2, L[i][2], '#ffb35a', .78 + s * .03, .2); }
}

/* ========== Дорога к трём воронам ========== */
/* Сеновал над конюшней корчмы: справа под соломой сено, слева открытая площадка, над ней балка с блоком */
DECKWORK['inn-deck0'] = { up: 62, side: 12, K: { n: 44, hp: 4 }, art(D) {
  const { b, a, z, top, seed } = D, r = HUE.wood, P = [a + 4, a + 60, a + 118, z - 5], F = D.base, E = top - 40;
  /* конюшня: задняя стена едва видна в темноте */
  boards(b, P[1], P[3], F(P[2]) + 4, top + 6, seed, { r, k: -2, w: 7 }); deckDim(b, P[1], top + 6, P[3] - P[1], 70, (x, y) => clamp(.74 - (y - top) / 120, .3, .8));
  /* стойло с полудверью: попона через борт */
  { const x0 = P[1] + 4, x1 = P[2] - 4, y = F(x0) - 29; for (let i = 0; i < 4; i++) joist(b, x0, x1, y + 3 + i * 7, 7, seed + i * 3, { r, k: -1 }); brace(b, x0 + 5, F(x0) - 2, x1 - 5, y + 4, 4, seed + 9, { r, k: 0 }); joist(b, x0 - 1, x1 + 1, y, 4, seed + 4, { r, k: 1 }); for (const q of [x0 + 3, x1 - 4]) { b.rect(q - 1, y + 2, 4, 25, r[2]); b.rect(q, y + 2, 2, 25, r[4]); } for (const v of [7, 20]) deckClamp(b, x0, y + v, 15, 3);
    const c = ramp('#2a0f0d #541b16 #7e2c20 #a2452c'), g = HUE.gold; for (let x = 0; x < 23; x++) { const l = 15 + rn(Math.sin(x / 3) + (x & 1)); for (let j = -2; j < l; j++) b.set(x0 + 15 + x, y + j, j > l - 3 ? g[x & 1 ? 2 : 4] : j === 5 || j === 9 ? g[3] : c[clamp(rn(1.6 + Math.sin(x / 3.4) * .9 - (j < 0 ? -1 : 0)), 0, 3)]); } }
  /* второе стойло: ясли с сеном, хомут на гвозде, подкова на столбе */
  { const x0 = P[2] + 5, x1 = P[3] - 6, y = F(x0) - 15; hayMass(b, x0 + 2, x1 - 2, x => y - 7 - Math.sin((x - x0) / 15) * 3, () => y + 3, seed + 21, { k: 2.6 }); joist(b, x0, x1, y, 7, seed + 22, { r }); joist(b, x0 + 2, x1 - 2, y + 6, 4, seed + 23, { r, k: -2 }); for (const q of [x0 + 5, x1 - 6]) brace(b, q - 4, F(q), q + 4, y + 8, 4, q, { r, k: -1 }), brace(b, q + 4, F(q), q - 4, y + 8, 4, q + 1, { r });
    const cx = x0 + 29, cy = top + 25, h = DECKPAL.hide; for (const [R, c] of [[9, h[1]], [7.6, h[4]], [5.4, h[2]]]) b.ellipse(cx, cy, R * .74, R, c); b.ellipse(cx, cy + .6, 3.2, 5.2, DECKPAL.deep); b.line(cx - 2, cy - 9, cx + 4, top + 11, h[3]); for (const v of [-5, 5]) deckClamp(b, cx + (v > 0 ? 3 : -6), cy - 2, 4, 3); }
  /* каркас */
  for (const [i, x] of P.entries()) deckPost(D, x, i ? E - 6 : top - 17, 7, r); for (const [x, d] of [[P[0], 1], [P[1], -1], [P[1], 1], [P[2], -1], [P[2], 1], [P[3], -1]]) brace(b, x + d * 2, top + 23, x + d * 16, top + 8, 5, seed + x + d, { r });
  /* сеновал: тёмная глубина, сено горой, жердь держит его у края */
  boards(b, P[1] + 3, P[3] - 3, top, E, seed + 31, { r, k: -2.4, w: 6 }); deckDim(b, P[1] + 3, E, P[3] - P[1] - 6, 42, (x, y) => clamp(.78 - (y - E) / 110, .36, .8));
  hayMass(b, P[1] + 3, P[3] - 2, x => top - 13 - Math.sin((x - P[1]) / (P[3] - P[1]) * 3.3) * 15 - vnoise(x / 13, 1, seed) * 5, () => top, seed + 33, { k: 3.4, fade: 1.9, rag: 0 });
  for (const [i, x] of P.entries()) if (i) stanchion(b, x, top, E - 6, 6, seed + x + 1, { r }); joist(b, P[1] - 4, P[3] + 5, E - 5, 6, seed + 35, { r }); for (const [x, d] of [[P[1], 1], [P[2], -1], [P[2], 1], [P[3], -1]]) brace(b, x + d * 2, E + 13, x + d * 13, E, 4, seed + x - d, { r });
  /* солома, на фронтонах скрещенные доски */
  reedRoof(b, { x0: P[1] - 1, x1: P[3] + 1, over: 9, top: x => E - 39 + Math.sin(x / 23) * 1.3, low: () => E + 1, seed: seed + 41 }); for (const [x, d] of [[P[1] + 1, 1], [P[3] - 1, -1]]) for (const s of [-1, 1]) { brace(b, x - s * 3 * d, E - 33, x + s * 7 * d, E - 50, 4, seed + x + s, { r, k: s > 0 ? 1 : -1 }); } joist(b, P[1] - 3, P[3] + 4, E - 40, 4, seed + 42, { r, k: 1 });
  /* подъёмная балка с блоком: сюда подают копны с воза */
  { const y = E - 21, x = a + 13; joist(b, x - 7, P[1] + 2, y, 6, seed + 51, { r, k: 1 }); brace(b, P[1] + 1, E - 1, a + 36, y + 5, 4, seed + 52, { r }); logFace(b, x - 8, y + 2, 3, r, 3); deckClamp(b, x - 3, y - 1, 7, 8); b.ellipse(x, y + 12, 5, 5, HUE.iron[1]); b.ellipse(x, y + 12, 4, 4, r[4]); b.ellipse(x, y + 12, 1.5, 1.5, HUE.iron[5]); for (let j = y + 13; j < top - 15; j++) { b.set(x + 4, j, hex(j & 1 ? '#8a7448' : '#b59c66')); b.set(x + 5, j, hex('#3a2e1c')); } const m = HUE.iron, h = top - 15; b.path([x + 4, h, x + 4, h + 4, x + 7, h + 6, x + 8, h + 3], m[5], 1); b.path([x + 3, h, x + 3, h + 5, x + 6, h + 8, x + 9, h + 5], m[2], 1); }
  deckRail(D, [[a + 4, a + 22]], 15, r, { bind: 1, low: 1 });
  joist(b, a - 3, z + 4, top + 5, 5, seed + 61, { r, k: -1 }); deckEnds(D, a + 12, z - 12, 15, r, 3); deckFloor(D, r); hayMass(b, P[1] + 12, P[2] + 6, () => top + 1, x => top + 6 + vnoise(x / 6, 2, seed) * 9, seed + 63, { k: 4, rag: 6, fade: 1 }); deckLadder(D, r);
} };

/* Стол троллей: плоская плита на двух грудах валунов, под ней пережидают осыпь */
DECKWORK['inn-deck1'] = { up: 6, side: 10, K: { mat: 'stone', n: 30, hp: 5 }, art(D) {
  const { b, a, z, top, seed } = D, r = DECKPAL.slate, F = D.base, mid = (a + z) >> 1, o = { r, moss: .5, sink: 3 };
  /* под плитой темнота и задние камни */
  for (let x = a + 8; x < z - 8; x++) { const e = Math.min(x - a - 8, z - 8 - x), d = clamp(1 - e / 13, 0, 1) ** 2, y0 = top + 8 + d * 12, y1 = F(x) + 1; for (let y = rn(y0); y < y1; y++) b.set(x, y, mix(DECKPAL.pitch, r[1], clamp((y - top - 14) / 60 + (vnoise(x / 9, y / 6, seed) > .62 ? .16 : 0), 0, .8))); }
  for (const [u, w, h, k] of [[.3, 34, 26, -1.9], [.5, 40, 32, -2.1], [.7, 36, 25, -1.8]]) { const x = lerp(a, z, u); boulderOf(b, x, F(x) + 2, w, h, seed + w, { r, moss: 0, lift: k, sink: 2 }); }
  /* знаки на задней стене: солнце, ладья и бегущий волк — охрой, едва видно */
  { const c = DECKPAL.ochre[2], x = mid - 21, y = top + 27; b.path([x - 9, y + 1, x - 6, y + 4, x + 6, y + 4, x + 9, y + 1], c); for (const q of [-5, -2, 1, 4]) b.rect(x + q, y, 1, 4, c); for (let i = 0; i < 12; i++) b.set(x + 21 + Math.cos(i * TAU / 12) * 4, y + Math.sin(i * TAU / 12) * 4, c); b.rect(x + 17, y, 9, 1, c); b.rect(x + 21, y - 4, 1, 9, c); b.path([x + 34, y + 3, x + 35, y, x + 42, y, x + 44, y - 2], c); b.path([x + 42, y, x + 42, y + 4], c); b.path([x + 36, y, x + 38, y + 4], c); }
  /* опоры: слева груда, справа стоячий камень и клин */
  boulderOf(b, a + 15, F(a + 15) + 2, 45, 31, seed + 1, { ...o, n: 7 }); boulderOf(b, a + 12, top + 31, 35, 22, seed + 2, { ...o, n: 6, sink: 2, lift: .3 }); boulderOf(b, a + 30, F(a + 30) + 2, 20, 13, seed + 3, o);
  boulderOf(b, z - 14, F(z - 14) + 2, 32, F(z - 14) - top - 8, seed + 4, { ...o, n: 8, faces: 5 }); boulderOf(b, z - 31, F(z - 31) + 2, 23, 17, seed + 5, o); boulderOf(b, z - 1, F(z - 1) + 2, 15, 11, seed + 6, o);
  for (const [x, k] of [[a + 4, 3], [z - 5, 4]]) for (let y = top + 8; y < F(x) + 1; y++) if (!b.get(x, y)) for (let i = -3; i < 4; i++) if (!b.get(x + i, y)) b.set(x + i, y, r[k - (i < -1 ? 1 : 0)]);
  /* сама плита: верх полосой, лицо крупными сколами, низ рваный */
  const A = a - 9, Z = z + 9, facet = [[-2, 0, .2], [.13, .9, -.7], [.31, -1.1, .7], [.55, .7, -.2], [.68, -1.6, .9], [.87, .8, -.6]].map(([u, k, t]) => [lerp(A, Z, u), k, t]);
  for (let x = A; x < Z; x++) { const e = Math.min(x - A, Z - 1 - x), t = e < 5 ? 5 - e : 0, lo = top + 13 + vnoise(x / 21, 1, seed) * 5 + vnoise(x / 5, 2, seed) * 2 - (e < 12 ? (12 - e) * .5 : 0); for (let y = top - 2 + (t >> 1); y < lo; y++) { const u = (y - top) / 15; let f = facet[0], edge = 9; for (const q of facet) { const d = x - q[0] - q[1] * (y - top) - (vnoise(y / 4, q[0], seed) - .5) * 3; if (d >= 0) { f = q; edge = d; } } let k = y < top + 1 ? 5.4 : 4.1 - u * 2 + f[2]; if (y === top - 2 + (t >> 1)) k = 6.4; if (y === top + 1) k += .7; if (edge < 1 && y > top + 1) k += f[2] > 0 ? 1.2 : -1.1; const n = vnoise(x / 13, y / 5, seed + 4); k += n > .72 ? .7 : n < .24 ? -.7 : 0; if (lo - y < 2) k = .6; b.set(x, y, r[clamp(rn(k), 0, 7)]); } }
  for (const u of [.33, .78]) { const x = rn(lerp(A, Z, u)); b.path([x, top - 2, x - 1, top + 3, x + 2, top + 9, x, top + 15], r[0]); b.path([x + 1, top + 2, x + 3, top + 9], r[6]); } mossCap(b, A + 5, Z - 5, top, seed + 8, .5, 3);
} };

/* Частокол с ходом у левой створки ворот: брёвна стоймя, на них ход, под ходом щиты и копья дозора */
function palisade(D, x0, x1, tip, o = {}) {
  const { b, seed } = D, r = o.r || HUE.wood;
  for (let x = x0, i = 0; x < x1; i++) {
    const w = 8 + (hash2(i, 1, seed) * 3 | 0), cx = x + w / 2, g = tip(cx), cut = g === null, y1 = cut ? D.top + 1 : g - hash2(i, 2, seed) * 6, tn0 = hash2(i, 4, seed), k0 = (tn0 > .7 ? .8 : tn0 < .26 ? -.8 : 0) + (o.k || 0), Y = D.base(rn(cx)) + 3, kn = Y - 12 - hash2(i, 6, seed) * 40;
    for (let y = rn(y1); y < Y; y++) { const s = cut ? 1 : clamp((y - y1 + 1) / 11, 0, 1), h = w / 2 * s; for (let q = Math.ceil(cx - h); q < cx + h; q++) { const v = (q + .5 - cx) / (w / 2), n = vnoise((q - x) / 1.7, y / 13, seed + i), bark = vnoise(q / 4, y / 9, seed + 7) > .7; let k = (v < -.6 ? 1.3 : v < -.1 ? 2.9 : v < .55 ? 4 : v < .85 ? 4.8 : 2.4) + k0 + (n > .7 ? .9 : n < .24 ? -.9 : 0) - (bark ? 1 : 0) - clamp((y - Y + 14) / 9, 0, 1.6); if (!cut && y - y1 < 11) k = v < .05 ? 4.2 : 6; else if (!cut && y - y1 < 12.2) k = 1.6; if (Math.hypot(q + .5 - cx, (y - kn) * .8) < 1.6) k = 1; b.set(q, y, r[clamp(rn(k), 0, 7)]); } }
    b.rect(x, y1 + (cut ? 0 : 9), 1, Y - y1, r[0]); x += w;
  }
}
/* обвязка поперёк брёвен, через три бревна верёвка */
function palisadeTie(D, x0, x1, at, h = 5, r = HUE.wood) { const { b, seed } = D; for (let x = rn(x0); x < x1; x++) { const y = rn(at(x)); for (let j = 0; j < h; j++) b.set(x, y + j, r[clamp([6, 5, 4, 3, 1][j * 5 / h | 0] + (vnoise(x / 15, j, seed) > .66 ? 1 : 0), 0, 7)]); b.set(x, y + h, r[0]); } for (let x = rn(x0) + 9; x < x1 - 6; x += 27) bind(b, x, rn(at(x)) - 1, 5); }
DECKWORK['inn-deck2'] = { up: 14, side: 8, K: { n: 48, hp: 5 }, art(D) {
  const { b, a, z, top, seed, rung } = D, r = HUE.wood, F = D.base, gap = x => Math.abs(x - rung) < 13 || Math.abs(x - a - 168) < 12;
  palisade(D, a - 3, z + 4, x => gap(x) ? null : top - 23 - vnoise(x / 30, 1, seed) * 5);
  palisadeTie(D, a + 6, z - 6, x => F(rn(x)) - 15); palisadeTie(D, a + 6, z - 6, () => top + 17); for (const [x0, x1] of [[a + 6, rung - 13], [rung + 13, a + 155], [a + 181, z - 6]]) palisadeTie(D, x0, x1, () => top - 13, 4);
  /* под ходом темнее: брёвна уходят в тень настила */
  deckDim(b, a - 3, top + 6, z - a + 7, 11, .4);
  /* кронштейны: торец балки и короткая подкосина */
  for (let x = a + 50; x < z - 20; x += 40) { stanchion(b, x, top + 31, top + 8, 5, seed + x, { r, k: 1 }); b.rect(x - 2, top + 31, 5, 2, r[1]); deckClamp(b, x - 4, top + 24, 9, 4); logFace(b, x, top + 10, 4, r, x); }
  /* щиты дозора и копья, прислонённые к брёвнам */
  for (const [u, s, R] of [[140, 2, 9], [161, 5, 8], [181, 3, 9]]) deckShield(b, a + u, top + 31, R, s, .7);
  for (const [u, d] of [[206, -3], [211, 1], [217, 4]]) { const x = a + u, Y = F(x) - 1; b.line(x - d, Y, x + d, top + 15, r[2], 2); b.line(x - d + 1, Y, x + d + 1, top + 15, r[6]); b.poly([x + d - 2, top + 15, x + d + 3, top + 15, x + d + 1, top + 5], HUE.iron[4]); b.line(x + d + 1, top + 6, x + d + 2, top + 14, HUE.iron[5]); }
  for (const x of [a + 4, z - 5]) { deckPost(D, x, top - 33, 9, r, { k: .6 }); deckClamp(b, x - 6, top - 27, 12, 4); b.poly([x - 6, top - 33, x + 6, top - 33, x + 3, top - 38, x - 3, top - 38], r[5]); b.rect(x - 3, top - 38, 6, 1, r[7]); b.rect(x - 6, top - 33, 12, 1, r[1]); }
  for (const [x, y, dx, dy] of [[a + 73, top - 17, 9, -9], [a + 121, top - 15, 10, -7], [a + 204, top - 19, 8, -10], [a + 92, top + 4, 7, -12]]) deckArrow(b, x, y, dx, dy);
  deckFloor(D, r); deckLadder(D, r);
} };

/* Вышка у правой створки: сруб под настилом, шатёр над правой половиной, слева открытый ход с лестницей */
function deckSpire(b, cx, y0, y1, h0, seed, r) {
  const H = y0 - y1; for (let y = rn(y1); y < y0; y++) { const u = (y - y1) / H, hw = 1.4 + (h0 - 1.4) * Math.pow(u, 1.12) + (u > .9 ? (u - .9) * 22 : 0), d = y - y1, row = Math.floor(d / 8), f = d - row * 8; for (let x = Math.ceil(cx - hw); x < cx + hw; x++) { const s = Math.floor((x - cx + (row & 1) * 4 + 400) / 8), v = (x - cx + (row & 1) * 4 + 400) - s * 8, t = hash2(s, row, seed), side = (x + .5 - cx) / hw; let k = 3.1 + side * 1.1 + (t > .7 ? .9 : t < .26 ? -.9 : 0) + (f < 1 ? -2.4 : f < 2 ? -.8 : f > 6 ? 1.1 : 0) - (v < 1 ? 1.6 : 0); if (Math.abs(x + .5 - cx - hw * .12) < .6) k += 1.4; if (side < -.93) k = 1; const g = vnoise(x / 9, y / 6, seed + 3); b.set(x, y, g > .78 && f > 3 ? mix(HUE.moss[clamp(rn(k * .5), 0, 3)], r[2], .38) : r[clamp(rn(k), 0, 7)]); } }
}
DECKWORK['inn-deck3'] = { up: 78, side: 10, K: { n: 46, hp: 5 }, art(D) {
  const { b, a, z, top, seed } = D, r = HUE.wood, F = D.base, x0 = a + 58, x1 = z - 13, mid = (x0 + x1) >> 1, E = top - 43;
  /* сруб: брёвна внахлёст, по углам торцы */
  const H = F(mid) - top - 8, n = Math.max(5, rn(H / 9)), h = H / n; for (let i = 0; i < n; i++) { const y = rn(top + 8 + i * h), hh = rn(top + 8 + (i + 1) * h) - y; logAlong(b, x0, x1, y, hh, seed + i * 5, r, { k: -.3 }); b.rect(x0, y + hh - 1, x1 - x0, 1, r[0]); } b.rect(x0, F(mid), x1 - x0, 8, r[1]);
  for (let i = 0; i < n; i++) { const y = rn(top + 8 + (i + .5) * h); for (const x of [x0 - 1, x1 + 1]) logFace(b, x, y, 4, r, i + x, i & 1 ? 0 : -1); } deckDim(b, x0 - 5, top + 6, x1 - x0 + 11, 9, .42);
  /* дверь в сруб и две бойницы */
  { const y = F(mid) - 36; b.rect(mid - 12, y - 3, 25, 40, r[1]); b.rect(mid - 12, y - 3, 25, 3, r[5]); boards(b, mid - 9, mid + 10, F(mid) + 2, y, seed + 71, { r, k: -.6, w: 6 }); for (const v of [6, 24]) deckClamp(b, mid - 9, y + v, 14, 3); b.rect(mid + 6, y + 15, 2, 4, HUE.gold[3]); for (const x of [x0 + 11, x1 - 12]) { b.rect(x - 2, top + 21, 5, 14, r[0]); b.rect(x - 1, top + 22, 3, 12, DECKPAL.pitch); b.rect(x + 3, top + 21, 1, 14, r[5]); } }
  /* столбы вокруг сруба держат настил и шатёр */
  for (const x of [a + 4, z - 5]) deckPost(D, x, x > mid ? E - 2 : top - 18, 8, r); for (const [x, d] of [[a + 4, 1], [z - 5, -1]]) brace(b, x + d * 2, top + 25, x + d * 17, top + 8, 5, seed + x, { r });
  for (const x of [x0 - 4, mid - 1]) stanchion(b, x, top, E - 2, x === mid - 1 ? 4 : 6, seed + x, { r, k: x === mid - 1 ? -1 : 0 });
  /* борт из плах со щитами */
  for (let i = 0; i < 2; i++) { logAlong(b, x0 - 6, z - 1, top - 15 + i * 7, 7, seed + 81 + i, r); b.rect(x0 - 6, top - 9 + i * 7, z - x0 + 5, 1, r[0]); } for (const [x, s] of [[x0 + 15, 1], [mid + 2, 6], [x1 - 12, 4]]) deckShield(b, x, top - 9, 7, s, .5);
  for (const [x, d] of [[x0 - 4, 1], [z - 5, -1]]) brace(b, x + d * 2, E + 13, x + d * 13, E + 1, 4, seed + x + 3, { r }); joist(b, x0 - 9, z, E - 4, 6, seed + 83, { r }); deckDim(b, x0 - 1, E + 2, z - x0 - 7, 5, .4);
  /* шатёр, яблоко и флюгер-ворон */
  const cx = (x0 - 4 + z - 5) / 2; deckSpire(b, cx, E - 1, E - 50, (z - x0) / 2 + 9, seed + 5, r); { const y = E - 50, m = HUE.gold; b.rect(cx - 1, y - 13, 2, 14, HUE.iron[3]); b.ellipse(cx, y - 2, 3, 3, m[2]); b.ellipse(cx + .6, y - 2.6, 1.8, 1.8, m[4]); b.poly([cx + 1, y - 12, cx + 12, y - 14, cx + 9, y - 10, cx + 13, y - 7, cx + 1, y - 7], HUE.iron[3]); b.line(cx + 1, y - 12, cx + 12, y - 14, HUE.iron[5]); b.poly([cx - 1, y - 12, cx - 7, y - 10, cx - 1, y - 8], HUE.iron[3]); }
  deckRail(D, [[a + 4, D.rung - 11]], 15, r, { bind: 1, low: 1 }); joist(b, a - 2, z + 3, top + 5, 5, seed + 91, { r, k: -1 }); deckEnds(D, a + 13, z - 9, 17, r, 3); deckFloor(D, r); deckLadder(D, r);
} };

/* Таран, брошенный в поле: крыша в сырых шкурах, колёса ушли в землю, бревно с бараньей головой висит на цепях */
function ramHead(b, x, y) {
  const h = ramp('#121517 #22282a #363f41 #515c5d #74807e #a0aaa3 #c9cfc2');
  /* шея вросла в бревно, лоб крутой, морда длинная и тупая */
  b.poly([x - 6, y - 8, x + 4, y - 11, x + 15, y - 10, x + 23, y - 5, x + 31, y + 2, x + 33, y + 8, x + 29, y + 12, x + 20, y + 11, x + 11, y + 8, x - 6, y + 8], h[2]);
  b.poly([x + 4, y - 10, x + 15, y - 9, x + 23, y - 4, x + 31, y + 3, x + 27, y + 3, x + 18, y - 2, x + 6, y - 5], h[4]); b.path([x + 5, y - 10, x + 15, y - 9, x + 23, y - 4, x + 31, y + 3], h[6]);
  b.poly([x + 13, y + 6, x + 30, y + 8, x + 28, y + 11, x + 20, y + 10], h[1]); b.path([x + 21, y + 7, x + 31, y + 8], h[0]); b.rect(x + 29, y + 4, 2, 2, h[0]); b.rect(x + 18, y - 3, 4, 3, h[0]); b.rect(x + 20, y - 3, 1, 1, hex('#a8442c')); b.path([x + 17, y - 5, x + 22, y - 4], h[5]);
  /* рог: толстая улитка с зарубками */
  for (let t = 0; t <= 1; t += .004) { const A = -2.3 + t * 8.1, R = lerp(13, 3.2, t), w = lerp(4.4, 1.5, t), cx = x + 3 + Math.cos(A) * R * .92, cy = y + 1 + Math.sin(A) * R * .92; b.ellipse(cx, cy, w + .9, w + .9, h[0]); }
  for (let t = 0; t <= 1; t += .004) { const A = -2.3 + t * 8.1, R = lerp(13, 3.2, t), w = lerp(4.4, 1.5, t), cx = x + 3 + Math.cos(A) * R * .92, cy = y + 1 + Math.sin(A) * R * .92, nk = Math.floor(t * 21) !== Math.floor((t - .009) * 21); b.ellipse(cx, cy, w, w, (X, Y) => { const v = (X + .5 - cx) * .5 - (Y + .5 - cy); return h[clamp(rn(3 + v / w * 1.6 - (nk ? 1.6 : 0)), 1, 6)]; }); }
}
DECKWORK['inn-deck4'] = { up: 4, side: 34, K: { n: 44, hp: 5 }, art(D) {
  const { b, a, z, top, seed } = D, r = HUE.wood, h = DECKPAL.hide, F = D.base, bed = top + 39;
  /* дальние колёса и борт в тени */
  for (const x of [a + 64, z - 42]) wheelArt(b, x, F(x) - 9, 12, { dark: 1 }); joist(b, a + 8, z - 8, bed - 4, 6, seed + 1, { r, k: -2 }); for (const x of [a + 38, a + 78, z - 31]) stanchion(b, x, bed, top + 6, 5, seed + x, { r, k: -2 }); deckDim(b, a, top + 5, z - a, 30, .3);
  /* таранное бревно на цепях */
  { const y = top + 25; for (const x of [a + 49, z - 47]) { deckChain(b, x, top + 7, y + 2); deckChain(b, x + 9, top + 7, y + 2); } logAlong(b, a - 17, z + 9, y, 12, seed + 11, r, { k: .2 }); b.rect(a - 17, y + 12, z - a + 25, 1, r[0]); logFace(b, a - 18, y + 6, 6, r, 4); for (const x of [a + 46, a + 55, a + 91, z - 50, z - 41, z + 2]) deckClamp(b, x, y - 1, 5, 14, DECKPAL.rust); ramHead(b, z + 9, y + 5); }
  /* передняя рама */
  for (const x of [a + 4, z - 5]) deckPost(D, x, top + 2, 7, r, { bare: 1 }); stanchion(b, a + 76, bed + 4, top + 5, 6, seed + 76, { r }); joist(b, a - 3, z + 4, bed, 8, seed + 13, { r }); for (const x of [a + 4, a + 76, z - 5]) deckClamp(b, x - 5, bed + 1, 11, 6); for (const [x, d] of [[a + 76, -1], [a + 76, 1], [z - 5, -1]]) brace(b, x + d * 2, bed, x + d * 25, top + 8, 5, seed + x + d, { r });
  /* передние колёса: одно осело глубже */
  for (const [x, R, s] of [[a + 50, 16, 5], [z - 24, 16, 2]]) { const y = F(x) - R + s; wheelArt(b, x, y, R); for (let i = 0; i < 8; i++) { const t = i * TAU / 8 + .2; b.rect(x + Math.cos(t) * (R - 1) - 1, y + Math.sin(t) * (R - 1) - 1, 2, 2, HUE.iron[i & 1 ? 3 : 4]); } b.ellipse(x, y, 3.4, 3.4, HUE.iron[2]); b.ellipse(x + .4, y - .4, 2, 2, HUE.iron[4]); }
  /* шкуры через край: у каждой свой цвет, рваный низ, гвозди; местами подпалено */
  for (let x = a - 6, i = 0; x < z + 6; i++) { const w = 25 + hash2(i, 1, seed) * 15 | 0, l = 13 + hash2(i, 2, seed) * 11, q = hash2(i, 3, seed) * 2 - .6, W = Math.min(w, z + 6 - x); for (let j = 0; j < W; j++) { const u = j / w, e = l * (.72 + .28 * Math.sin(u * Math.PI)) + vnoise(j / 2.6, i, seed) * 5 - 2, X = x + j; if (D.rung != null && Math.abs(X - D.rung) < 9) continue; for (let y = top + 3; y < top + 3 + e; y++) { const v = (y - top - 3) / e, n = vnoise(X / 7, y / 9, seed + i); b.set(X, y, h[clamp(rn(2.7 + q - v * 1.3 + Math.sin(u * 7 + i) * .7 + (n > .7 ? 1 : n < .26 ? -1 : 0) - (j < 1 ? 2 : 0) - (e - y + top + 3 < 1.5 ? 1 : 0)), 0, 5)]); } } for (let j = 5; j < W - 3; j += 9) b.set(x + j, top + 7, HUE.iron[5]); x += w - 2; }
  deckFloor(D, r, { k: -1 }); for (const [x, y, dx, dy] of [[a + 41, top + 11, -7, -14], [a + 98, top + 9, 8, -13], [a + 105, top + 15, 11, -9], [z - 19, top + 8, 5, -15], [a + 69, top + 33, -12, -6]]) deckArrow(b, x, y, dx, dy); deckLadder(D, r);
} };

/* ========== Золотое жнивьё ========== */
/* Воз с последним сеном: стоит на подпорках без лошади, оглобли в колосьях, вилы забыты в копне */
DECKWORK['harvest-deck0'] = { up: 20, side: 36, K: { mat: 'straw', n: 32, hp: 3 }, art(D) {
  const { b, a, z, top, seed } = D, r = HUE.wood, h = DECKPAL.hay, F = D.base, Y = F((a + z) >> 1), bed = Y - 19;
  /* оглобли легли на землю */
  for (const [dy, k] of [[-2, -1], [1, 0]]) brace(b, a + 8, bed + 5 + dy, a - 31, F(a - 31) - 3 + dy, 4, seed + dy, { r, k }); bind(b, a - 29, F(a - 29) - 7, 5);
  for (const x of [a + 34, z - 18]) wheelArt(b, x, F(x) - 15, 12, { dark: 1 });
  /* копна: за настилом горб, спереди ровный край и клоки через борт */
  hayMass(b, a - 2, a + 52, x => top - 5 - Math.sin(clamp((x - a + 2) / 54, 0, 1) * Math.PI) * 13, () => top + 2, seed + 2, { k: 2.5, rag: 0 });
  hayMass(b, a - 7, z + 7, () => top - 2, x => bed + 4 + Math.sin(x / 9) * 2.4, seed + 3, { k: 3.5, fade: 1.8, rag: 9, flat: 1 });
  /* вилы */
  { const x = a + 29; b.line(x, top - 3, x + 13, top - 31, r[2], 2); b.line(x + 1, top - 3, x + 14, top - 31, r[6]); }
  /* грядки: стойки врозь и две жерди держат сено */
  for (const [u, d] of [[6, -3], [40, -1], [76, 1], [110, 3]]) { const x = a + u; brace(b, x, bed + 4, x + d, top + 5, 4, seed + u, { r }); } joist(b, a - 2, z + 3, top + 11, 3, seed + 5, { r, k: 1 }); joist(b, a - 4, z + 5, bed, 6, seed + 6, { r }); for (const u of [6, 40, 76, 110]) deckClamp(b, a + u - 3, bed, 7, 6);
  for (const x of [a + 4, z - 5]) { stanchion(b, x, F(x) + 2, top + 1, 4, seed + x, { r, k: -1 }); b.rect(x - 3, F(x) - 3, 8, 4, HUE.carve[3]); b.rect(x - 3, F(x) - 3, 8, 1, HUE.carve[5]); }
  for (const x of [a + 24, z - 27]) { const R = 14, y = F(x) - R + 1; wheelArt(b, x, y, R); b.ellipse(x, y, 3.2, 3.2, HUE.iron[1]); b.ellipse(x + .4, y - .4, 1.9, 1.9, HUE.iron[4]); }
  /* верх: тугие снопы лежат в ряд, по ним и ходят */
  for (let x = a - 5, i = 0; x < z + 4; i++) { const w = Math.min(z + 5 - x, 29 + (hash2(i, 1, seed) * 9 | 0)); for (let q = 0; q < w; q++) for (let j = 0; j < 7; j++) { const v = (j + .5) / 7 * 2 - 1, e = Math.min(q, w - 1 - q), fl = e < 4 ? 1 : 0, n = vnoise((x + q) / 7, j * 1.4, seed + i), m = vnoise((x + q) / 2.1, j * 1.7, seed + i + 9); if (e < 1 && (j < 1 || j > 5)) continue; b.set(x + q, top - 2 + j, h[clamp(rn(4.3 - v * 1.5 + (n > .66 ? 1 : n < .3 ? -1 : 0) + (fl ? (m > .5 ? .8 : -1) : 0)), 0, 6)]); } const c = x + (w >> 1); for (let j = 0; j < 7; j++) { b.set(c, top - 2 + j, RIBBON[j < 2 ? 3 : j < 5 ? 2 : 1]); b.set(c + 1, top - 2 + j, RIBBON[j < 2 ? 2 : 1]); } x += w; }
  b.rect(a - 3, top + 5, z - a + 6, 1, h[0]);
} };

/* Мельничный двор: настил лежит на двух амбарах, середина открыта к двери мельницы */
DECKWORK['harvest-deck1'] = { up: 4, side: 8, K: { n: 46, hp: 5 }, art(D) {
  const { b, a, z, top, seed } = D, r = DECKPAL.grey, w = HUE.wood, F = D.base;
  const crib = (x0, x1, k) => { const Y = F((x0 + x1) >> 1), H = Y - top - 9, n = rn(H / 9), h = H / n; for (let i = 0; i < n; i++) { const y = rn(top + 9 + i * h), hh = rn(top + 9 + (i + 1) * h) - y; logAlong(b, x0, x1, y, hh, seed + i * 7 + k, r); b.rect(x0, y + hh - 1, x1 - x0, 1, r[0]); } b.rect(x0, Y, x1 - x0, 8, r[1]); for (let i = 0; i < n; i++) for (const x of [x0 - 1, x1 + 1]) logFace(b, x, rn(top + 9 + (i + .5) * h), 4, r, i + x, i & 1 ? 0 : -1); footing2(b, x0 - 3, x1 + 4, Y + 4, 10, seed + k); deckDim(b, x0 - 5, top + 6, x1 - x0 + 11, 10, .44); return Y; };
  /* левый амбар: окошко со спуском, по нему съезжают мешки */
  { const x0 = a + 12, x1 = a + 88, Y = crib(x0, x1, 1); const x = x0 + 52; b.rect(x - 10, top + 20, 21, 18, r[1]); b.rect(x - 9, top + 21, 19, 16, DECKPAL.pitch); b.rect(x - 11, top + 18, 23, 3, r[5]); b.rect(x - 11, top + 18, 23, 1, r[7]); b.rect(x - 11, top + 37, 23, 2, r[4]); const c = ramp('#2f2a1e #4b432f #6d6246 #8d805d #ada07a'); b.ellipse(x + 1, top + 33, 7, 5, c[1]); b.ellipse(x + 2, top + 32, 6, 4.4, c[3]); b.ellipse(x + 3, top + 30, 3, 2, c[4]);
    b.poly([x - 9, top + 38, x + 10, top + 38, x + 27, Y - 6, x + 8, Y - 6], r[3]); b.poly([x - 7, top + 39, x + 8, top + 39, x + 24, Y - 7, x + 10, Y - 7], r[5]); for (const q of [-9, 9]) b.line(x + q, top + 38, x + q + 17, Y - 6, r[q < 0 ? 2 : 7], 2); for (let i = 1; i < 4; i++) { const t = i / 4; b.line(x - 7 + t * 17, lerp(top + 39, Y - 7, t), x + 8 + t * 16, lerp(top + 39, Y - 7, t), r[3]); } for (const [q, l] of [[12, 5], [23, 6]]) brace(b, x + q, F(x + q) + 1, x + q - 2, Y - l - 2, 4, seed + q, { r: w, k: -1 }); }
  /* правый амбар: дощатая стена, двустворчатая дверь, жёрнов прислонён к углу */
  { const x0 = z - 72, x1 = z - 9, Y = F((x0 + x1) >> 1), m = x0 + 31; boards(b, x0, x1, Y + 4, top + 8, seed + 51, { r, w: 7, k: -.3 }); deckDim(b, x0, top + 6, x1 - x0, 11, .44); b.rect(m - 18, top + 24, 37, Y - top - 22, r[1]); boards(b, m - 16, m - 1, Y + 2, top + 27, seed + 52, { r: w, w: 5, k: -.2 }); boards(b, m + 1, m + 17, Y + 2, top + 27, seed + 53, { r: w, w: 5, k: .2 }); b.rect(m - 1, top + 27, 2, Y - top - 25, w[0]); joist(b, m - 20, m + 21, top + 21, 5, seed + 54, { r: w, k: 1 }); for (const v of [top + 33, Y - 13]) { deckClamp(b, m - 16, v, 11, 3); deckClamp(b, m + 6, v, 11, 3); } b.ellipse(m - 4, top + 45, 2, 2, HUE.iron[4]); b.ellipse(m + 4, top + 45, 2, 2, HUE.iron[4]); footing2(b, x0 - 2, x1 + 2, Y + 4, 9, seed + 55);
    const cx = x0 - 9, cy = F(cx) - 14, s = HUE.carve; b.ellipse(cx - 2, cy + 1, 15, 15, s[1]); b.ellipse(cx, cy, 14.4, 14.4, s[3]); b.ellipse(cx + 1, cy - 1, 13, 13, s[4]); for (let i = 0; i < 10; i++) { const t = i * TAU / 10 + .2; b.line(cx + Math.cos(t) * 5, cy + Math.sin(t) * 5, cx + Math.cos(t + .22) * 12, cy + Math.sin(t + .22) * 12, s[2]); } b.ellipse(cx, cy, 4, 4, s[2]); b.ellipse(cx, cy, 2.8, 2.8, DECKPAL.pitch); for (let t = -1.9; t < .5; t += .08) b.set(cx + Math.cos(t) * 13.6, cy + Math.sin(t) * 13.6, s[6]); }
  /* столбы: крайние до земли, средние держат ход у двери мельницы */
  for (const x of [a + 4, a + 104, z - 82, z - 5]) deckPost(D, x, top + 2, 8, w); for (const [x, d] of [[a + 104, 1], [z - 82, -1], [a + 104, -1]]) brace(b, x + d * 2, top + 25, x + d * 15, top + 8, 5, seed + x + d, { r: w });
  /* перила из жердей; у рычага и над лестницей свободно */
  const lever = a + RYE_BRAKE - D.e.x0; deckRail(D, [[a + 4, D.rung - 12], [lever + 17, z - 5]], 13, w, { step: 30, low: 1, bind: 1 });
  joist(b, a - 3, z + 4, top + 5, 6, seed + 61, { r: w, k: -1 }); deckEnds(D, a + 15, z - 12, 19, w, 3); deckFloor(D, w); deckLadder(D, w);
} };

/* Стог под тяжёлыми досками: четыре слеги, слои сена, верёвки с камнями, чтобы ветер не снял верх */
DECKWORK['harvest-deck2'] = { up: 4, side: 12, K: { mat: 'straw', n: 32, hp: 4 }, art(D) {
  const { b, a, z, top, seed } = D, r = HUE.wood, F = D.base, Y = F((a + z) >> 1);
  for (const x of [a + 22, z - 23]) stanchion(b, x, F(x), top - 19, 4, seed + x, { r, k: -2 });
  hayMass(b, a - 5, z + 6, () => top + 4, x => F(rn(x)) + 2, seed + 1, { k: 3.3, fade: 1.7, rag: 4, flat: 1, row: 9, slant: .02 });
  /* слои: каждый укос лежит отдельной полосой */
  for (let i = 1; i < 5; i++) { const y = lerp(top + 6, Y, i / 5); for (let x = a - 4; x < z + 5; x++) { const q = rn(y + Math.sin(x / 17 + i * 2) * 1.6 + (vnoise(x / 3, i, seed) - .5) * 2); b.set(x, q, DECKPAL.hay[1]); b.set(x, q + 1, DECKPAL.hay[0]); if (hash2(x, i, seed) > .5) b.set(x, q - 1, DECKPAL.hay[5]); } }
  /* бока выпирают за слеги */
  for (let i = 0; i < 14; i++) for (const s of [-1, 1]) { const y = lerp(top + 9, Y - 3, hash2(i, s, seed)), x = s < 0 ? a - 4 : z + 4; b.line(x, y, x + s * (2 + hash2(i, 5, seed) * 4), y + 2 + hash2(i, 6, seed) * 4, DECKPAL.hay[3 + (i & 1)]); }
  for (const x of [a + 4, z - 5]) { stanchion(b, x, F(x) + 2, top - 21, 6, seed + x, { r }); b.rect(x - 3, top - 22, 6, 1, r[7]); for (const v of [top - 11, top + 15, Y - 18]) bind(b, x - 3, v, 7); deckShoe(D, x, 10); }
  for (const v of [top + 17, Y - 16]) joist(b, a + 5, z - 5, v, 3, seed + v, { r, k: .4 });
  deckFloor(D, r, { k: -1, lip: 7 }); deckFloor({ ...D, top: top, seed: seed + 3 }, r, { lip: 2 });
  /* верёвки через верх, на концах камни */
  for (const u of [21, 45, 69]) { const x = a + u, l = 19 + (u % 11); for (let y = top - 2; y < top + l; y++) { b.set(x, y, hex(y & 1 ? '#9c855a' : '#c2ab77')); b.set(x + 1, y, hex('#3a2e1c')); } boulderOf(b, x + .5, top + l + 9, 11, 10, seed + u, { r: HUE.carve, moss: 0, lift: .6 }); b.rect(x - 4, top + l + 3, 10, 1, hex('#9c855a')); }
} };

/* Вешала: сено сохнет на жердях в три яруса, верхние жерди — мостки для ворошильщиц */
DECKWORK['harvest-deck3'] = { up: 2, side: 10, K: { n: 44, hp: 4 }, art(D) {
  const { b, a, z, top, seed, rung } = D, r = HUE.wood, F = D.base, P = [a + 4, a + 53, a + 101, a + 149, z - 5];
  for (let j = 0; j < 3; j++) { const at = top + 10 + j * 16; for (let i = 0; i < 4; i++) { const x0 = P[i] + 2, x1 = P[i + 1] - 1, gone = hash2(i, j, seed) > .82, L = j < 2 ? 14 : 15; if (gone) { for (let q = 0; q < 5; q++) { const x = lerp(x0 + 5, x1 - 5, hash2(q, j, seed)); b.line(x, at - 1, x + 2, at + 9, DECKPAL.hay[3]); } continue; }
      hayMass(b, x0, x1, () => at - 2, x => Math.min(at + L + Math.sin(x / 6 + j) * 2 + vnoise(x / 9, j, seed) * 3, F(rn(x)) + 1), seed + i * 9 + j, { k: 3.7 - j * .3, fade: 1.9, rag: 6, row: 12, slant: 0 }); } joist(b, a - 4, z + 4, at - 3, 3, seed + 30 + j, { r, k: .6 }); }
  for (const x of P) { const Y = F(x); stanchion(b, x, Y + 2, top + 2, 6, seed + x, { r }); for (let j = 0; j < 3; j++) bind(b, x - 4, top + 5 + j * 16, 7); } for (const [x, d] of [[P[0], -1], [P[4], 1]]) { brace(b, x + d * 11, F(x + d * 11) + 1, x + d, top + 15, 4, seed + x + 5, { r, k: -1 }); }
  for (let i = 1; i < 4; i++) deckShoe(D, P[i], 10); for (const x of [P[0], P[4]]) deckShoe(D, x, 10);
  /* верх из жердей: торцы торчат вразнобой */
  for (let x = a - 3, i = 0; x < z + 4; x += 5, i++) { if (rung != null && Math.abs(x - rung) < 8) continue; b.ellipse(x + 2, top + 7, 2.6, 2.6, r[1]); b.ellipse(x + 2, top + 7, 1.8, 1.8, r[hash2(i, 1, seed) > .5 ? 5 : 4]); }
  joist(b, a - 6, z + 7, top + 2, 4, seed + 41, { r }); logAlong(b, a - 5, z + 6, top - 2, 5, seed + 42, r, { k: .8 }); for (const x of P) bind(b, x - 3, top - 1, 6);
  /* грабли забыты на мостках */
  deckLadder(D, r);
} };

/* Горелый овин: обугленные столбы, матица ещё держит, из-под неё тлеет */
DECKWORK['harvest-deck4'] = { up: 42, side: 12, K: { n: 34, hp: 3 }, live: deckEmbers, art(D) {
  const { b, a, z, top, seed } = D, r = HOLM.char, F = D.base, P = [a + 4, a + 45, a + 86, z - 5], all = (x, y) => .74 + vnoise(x / 9, y / 11, seed) * .24, some = (x, y) => clamp(.34 + vnoise(x / 13, y / 9, seed + 2) * .7, 0, .95), E = HOLM.ember, glow = [];
  /* остаток задней стены: доски сгорели наискось */
  for (let x = P[0] + 2; x < P[2]; x++) { const t = Math.max(top - 2, top + 7 + (x - P[0]) * .34 + (vnoise(x / 5, 1, seed) - .5) * 17); for (let y = rn(t); y < F(x) + 2; y++) { const v = (x - P[0]) % 7; b.set(x, y, y - t < 1.5 && hash2(x, 2, seed) > .6 ? E[2] : HOLM.burnt[clamp(rn((v < 1 ? 0 : v > 5 ? 3 : 2) + (vnoise(x / 2, y / 9, seed) > .7 ? 1 : 0) - (y > F(x) - 8 ? 1 : 0)), 0, 7)]); } }
  /* столбы; два торчат над настилом, зубцами */
  for (const [i, x] of P.entries()) { const y1 = i === 0 ? top - 34 : i === 2 ? top - 23 : top + 2; stanchion(b, x, F(x) + 2, y1, 8, seed + x, { r, burnt: all }); if (y1 < top) for (let q = -4; q < 4; q++) { const c = 3 + hash2(q, i, seed) * 9; for (let y = y1; y < y1 + c; y++) b.d[y * b.w + x + q] = 0; if (hash2(q, 5, seed + i) > .45) { b.set(x + q, y1 + c, E[3]); glow.push([x + q, y1 + c]); } } deckShoe(D, x, 13, HUE.ash); }
  /* стропило сползло и лежит на столбе */
  brace(b, P[0] + 2, top - 24, P[1] + 15, top - 3, 5, seed + 11, { r, burnt: all }); brace(b, P[2] - 2, top - 15, P[2] - 24, top - 3, 4, seed + 12, { r, burnt: all });
  for (const [x, d] of [[P[1], 1], [P[2], 1], [P[3], -1]]) brace(b, x + d * 2, top + 24, x + d * 16, top + 8, 5, seed + x + d, { r, burnt: some });
  /* настил прогорел по краям досок, но держит */
  joist(b, a - 4, z + 5, top + 5, 6, seed + 13, { r, burnt: all }); deckFloor(D, HOLM.burnt, { k: -1 }); for (let x = a - 5; x < z + 5; x++) { const n = vnoise(x / 7, 1, seed + 21); if (n > .72) { b.set(x, top + 4, E[n > .84 ? 4 : 3]); if (n > .8) b.set(x, top + 3, E[2]); if ((x & 3) === 0) glow.push([x, top + 4]); } else if (n < .3 && hash2(x, 3, seed) > .4) b.set(x, top - 2, HOLM.ash[4]); }
  /* головни в углу */
  for (let i = 0; i < 7; i++) { const x = P[3] - 12 - i * 5, Y = F(x) - 1 - (i % 3) * 3; brace(b, x - 8, Y, x + 9, Y - 3 + (i & 3), 4, seed + 31 + i, { r, burnt: () => 1 }); if (i & 1) { b.rect(x, Y - 1, 3, 1, E[3]); b.set(x + 1, Y - 1, E[5]); glow.push([x + 1, Y - 1]); } }
  D.plan.glow = glow.map(([x, y]) => [x - b.w / 2, y - (b.h - 4)]);
} };

/* ========== Погост ========== */
/* Костница: стена с нишами, в каждой черепа или сложенные кости, в двух горят свечи */
function boneNiche(D, x, y, w, h, kind, s, wicks) {
  const { b } = D, r = HUE.carve, R = w / 2, O = OSS, inside = (u, v, e = 0) => Math.abs(u) < R + e && v < e && (v > -(h - R) || Math.hypot(u, v + h - R) < R + e);
  for (let j = -h - 3; j < 3; j++) for (let i = -R - 3; i < R + 3; i++) { const u = i + .5, v = j + .5; if (inside(u, v)) b.set(x + i, y + j, mix(DECKPAL.pitch, r[1], clamp((v + h) / h * .5 + (u > R - 3 ? .5 : 0), 0, .8))); else if (inside(u, v, 2.4)) b.set(x + i, y + j, r[v > -1 ? 6 : u > 0 && v < -h + R ? 5 : u > 0 ? 2 : 5]); }
  if (kind === 0) { skullAt(b, x + (s % 3) - 1, y - 7, ((s % 5) - 2) * .09, { z: .82, k: -.3, base: y }); if (h > 20) for (const q of [-4, 4]) b.ellipse(x + q, y - 1, 3, 1.4, O[2]); }
  else if (kind === 1) { const n = Math.floor((w - 3) / 5), m = Math.floor((h - 6) / 4); for (let j = 0; j < m; j++) for (let i = 0; i < n - (j & 1); i++) { const px = x - n * 2.5 + 2.5 + i * 5 + (j & 1) * 2.5, py = y - 2 - j * 4; b.ellipse(px, py, 2.4, 2.2, O[1]); b.ellipse(px + .4, py - .4, 1.5, 1.3, O[hash2(i, j, s) > .5 ? 4 : 3]); b.set(px, py, O[0]); } }
  else if (kind === 2) { for (const [u, v, a] of [[-4, 6, -.15], [4, 6, .2], [0, 13, .05]]) if (v + 5 < h) skullAt(b, x + u, y - v, a, { z: .66, k: -.5, base: y }); }
  else { for (const [u, l] of [[-4, 7], [0, 10], [4, 5]]) { b.rect(x + u - 1, y - l, 3, l, hex('#9c9270')); b.rect(x + u - 1, y - l, 1, l, hex('#d9cda4')); b.set(x + u + 1, y - l + 2, hex('#d9cda4')); b.set(x + u, y - l - 1, hex('#2a1c10')); wicks.push([x + u - b.w / 2, y - l - 1 - (b.h - 4), u ? 0 : 58]); } b.rect(x - 7, y - 1, 15, 1, hex('#b9ab84')); }
}
DECKWORK['barrows-deck0'] = { up: 2, side: 8, K: { mat: 'stone', n: 36, hp: 5 }, live: deckCandles, art(D) {
  const { b, a, z, top, seed, rung } = D, r = HUE.carve, F = D.base, Y = F((a + z) >> 1), wicks = [];
  ashlar(b, a + 1, z, Y + 6, () => top + 12, seed, { r, lo: 2, w: 19, row: 9 }); deckDim(b, a + 1, top + 10, z - a - 1, 9, .4); rubble(b, a - 4, z + 3, Y + 2, seed + 3, { r });
  /* верхний ряд — черепа, нижний — кости; у лестницы ниши нет */
  const up = [[a + 48, 0], [a + 66, 3], [a + 84, 0], [a + 102, 2]], lo = [[a + 50, 1], [a + 76, 2], [a + 102, 3]]; for (const [i, [x, k]] of up.entries()) boneNiche(D, x, top + 32, 13, 17, k, seed + i * 3, wicks); for (const [i, [x, k]] of lo.entries()) boneNiche(D, x, Y - 6, 20, 19, k, seed + 20 + i * 7, wicks); boneNiche(D, a + 9, top + 32, 9, 15, 0, 5, wicks);
  b.rect(a + 2, top + 34, z - a - 3, 3, r[3]); b.rect(a + 2, top + 34, z - a - 3, 1, r[6]); b.rect(a + 2, top + 37, z - a - 3, 1, r[0]);
  /* углы из больших камней */
  for (const [x, s] of [[a + 1, 0], [z - 9, 1]]) for (let y = top + 12, i = 0; y < Y + 3; i++) { const h = 10 + (hash2(i, s, seed) * 4 | 0), w = i & 1 ? 9 : 7, X = s ? x + 9 - w : x; b.rect(X, y, w, h, r[i & 1 ? 4 : 3]); b.rect(X, y, w, 1, r[6]); b.rect(X + w - 1, y, 1, h, r[5]); b.rect(X, y + h - 1, w, 1, r[1]); y += h; }
  /* карниз и плита */
  b.rect(a - 2, top + 8, z - a + 4, 5, r[4]); b.rect(a - 2, top + 8, z - a + 4, 1, r[6]); b.rect(a - 2, top + 12, z - a + 4, 1, r[0]); for (let x = a + 2; x < z - 4; x += 8) { b.rect(x, top + 13, 4, 3, r[3]); b.rect(x, top + 15, 4, 1, r[1]); }
  for (let x = a - 6; x < z + 6;) { const w = Math.min(z + 6 - x, 20 + (hash2(x, 1, seed) * 12 | 0)), k = hash2(x, 2, seed) > .6 ? 1 : 0, j = z + 6 - x - w < 8 ? z + 6 - x : w; b.rect(x, top - 2, j, 3, r[5 + k]); b.rect(x, top - 2, j, 1, r[6 + k]); b.rect(x, top + 1, j, 7, r[3 + k]); b.rect(x, top + 1, j, 1, r[4 + k]); b.rect(x + j - 1, top - 2, 1, 10, r[1]); x += j; } b.rect(a - 6, top + 7, z - a + 12, 1, r[1]);
  mossCap(b, a - 4, z + 4, top, seed + 5, .34, 3); roadRail(b, a + 4, z - 5, top, rung, D.e); vine(b, z - 12, top + 8, 31, seed + 6); vine(b, a + 38, top + 9, 17, seed + 7);
  D.plan.wicks = wicks; deckLadder(D, HUE.wood);
} };

/* Галерея ставкирки: смолёные столбы, арочки, косые кресты, резной вход; по углам головы змей */
function staveHead(b, x, y, d, r) {
  const P = bend([[x - d * 9, y + 7], [x - d * 2, y + 3], [x + d * 5, y - 4], [x + d * 8, y - 12], [x + d * 6, y - 19]], false, .5), n = P.length / 2; for (const [e, k, dx, dy] of [[1, 0, 0, 0], [0, 3, 0, 0], [-1.3, 5, .6, -.6]]) for (let i = 0; i < n; i++) { const w = Math.max(.5, lerp(4.2, 2.6, i / n) + e); b.ellipse(P[i * 2] + dx, P[i * 2 + 1] + dy, w, w, r[k]); }
  const X = x + d * 7, Y = y - 20; b.poly([X - d * 5, Y - 4, X + d * 1, Y - 6, X + d * 7, Y - 3, X + d * 14, Y + 1, X + d * 13, Y + 3, X + d * 6, Y + 2, X + d * 11, Y + 7, X + d * 9, Y + 8, X + d * 1, Y + 5, X - d * 4, Y + 4], r[3]); b.path([X - d * 5, Y - 4, X + d * 1, Y - 6, X + d * 7, Y - 3, X + d * 14, Y + 1], r[6]); b.path([X + d * 5, Y + 2, X + d * 12, Y + 3], r[0]); b.rect(X + (d > 0 ? 2 : -3), Y - 2, 2, 2, r[0]); b.set(X + (d > 0 ? 3 : -3), Y - 2, hex('#c98a3c')); b.path([X - d * 4, Y - 4, X - d * 9, Y - 8, X - d * 12, Y - 6], r[5]); b.path([X - d * 4, Y - 1, X - d * 9, Y - 3], r[4]);
}
DECKWORK['barrows-deck1'] = { up: 6, side: 26, K: { n: 46, hp: 5 }, art(D) {
  const { b, a, z, top, seed, rung } = D, r = DECKPAL.tar, F = D.base, Y = F((a + z) >> 1), P = [a + 4, a + 48, a + 108, z - 5], g = DECKPAL.grey;
  /* стена из стоячих плах, у низа порог на камнях */
  boards(b, a + 4, z - 4, Y + 4, top + 8, seed, { r, w: 6, k: -1.2 }); footing2(b, a - 2, z + 2, Y + 4, 8, seed + 1); joist(b, a - 2, z + 2, Y - 11, 6, seed + 2, { r, k: 1 });
  /* пояс косых крестов и арочки под карнизом */
  const y2 = top + 26, pm = (P[1] + P[2]) >> 1, side = [[a, pm - 23], [pm + 23, z]]; joist(b, a, z, top + 25, 3, seed + 4, { r, k: 1 }); for (const [x0, x1] of side) { joist(b, x0, x1, y2, 4, seed + 4, { r, k: 1 }); joist(b, x0, x1, y2 + 15, 4, seed + 5, { r, k: 1 }); deckDim(b, x0 + 3, y2 + 4, x1 - x0 - 6, 11, .35); } for (let x = a + 6; x < z - 12; x += 13) { const w = 11; if (x + w > pm - 23 && x < pm + 23) continue; brace(b, x, y2 + 14, x + w, y2 + 4, 3, seed + x, { r, k: 1 }); brace(b, x, y2 + 4, x + w, y2 + 14, 3, seed + x + 1, { r, k: 1 }); b.ellipse(x + w / 2, y2 + 9, 1.6, 1.6, r[7]); }
  for (let x = a + 5; x < z - 11; x += 12) { b.rect(x, top + 11, 12, 15, r[3]); for (let j = 0; j < 14; j++) for (let i = 0; i < 9; i++) if (j > 4 || Math.hypot(i - 4, j - 5) < 4.6) b.set(x + 1 + i, top + 12 + j, mix(DECKPAL.pitch, r[1], i > 6 ? .9 : j / 26)); b.rect(x + 10, top + 12, 2, 14, r[5]); b.rect(x + 9, top + 15, 4, 2, r[6]); }
  /* резной портал: два змея сплелись над дверью */
  { const m = (P[1] + P[2]) >> 1, y0 = Y - 11, H = 43, W2 = 13; for (let y = y0 - H - 8; y < y0; y++) for (let x = m - W2 - 9; x < m + W2 + 9; x++) { const u = x + .5 - m, v = y0 - y - .5, arch = Math.hypot(u, Math.max(0, v - (H - W2))) , out = Math.hypot(u, Math.max(0, v - (H - W2) - 2)); if (out > W2 + 8) continue; if (arch < W2) { b.set(x, y, mix(DECKPAL.pitch, r[2], clamp(.35 - v / 140 + (Math.abs(u) > W2 - 3 && u > 0 ? .3 : 0), 0, .6))); continue; } b.set(x, y, r[out > W2 + 7 ? 5 : arch < W2 + 1 ? 1 : 2]); }
    for (const s of [-1, 1]) for (let t = 0; t <= 1; t += .004) { const L = H - W2, q = t * (L + Math.PI / 2 * (W2 + 4)), w = Math.sin(t * 19 + (s > 0 ? 0 : Math.PI)) * 2.4; let X, V; if (q < L) { X = W2 + 4 + w; V = q; } else { const A = (q - L) / (W2 + 4); X = Math.cos(A) * (W2 + 4 + w); V = L + Math.sin(A) * (W2 + 4 + w); } for (const [k, o] of [[4, 0], [6, -1]]) { b.set(m + s * X, y0 - V + o, r[k]); if (!o) b.set(m + s * X + 1, y0 - V, r[3]); } }
    /* створка приоткрыта, за ней теплится свет */
    for (let y = y0 - H + 9; y < y0; y++) for (let x = m - W2 + 2; x < m + 3; x++) { const u = x - m; if (Math.hypot(u, Math.max(0, y0 - y - (H - W2))) > W2 - 2) continue; b.set(x, y, r[clamp((x - m + W2) % 5 < 1 ? 1 : 3 + (vnoise(x, y / 9, seed) > .6 ? 1 : 0), 0, 7)]); } for (const v of [9, 25]) deckClamp(b, m - W2 + 2, y0 - v - 3, 12, 3); b.ellipse(m, y0 - 19, 2, 2, HUE.iron[4]); b.rect(m + 4, y0 - 30, 2, 29, hex('#6e3a16')); b.rect(m + 4, y0 - 27, 1, 24, hex('#b8692a')); }
  /* круглые столбы с резной пятой и шейкой */
  for (const x of P) { stanchion(b, x, Y - 8, top + 7, 9, seed + x, { r, k: .6 }); for (const [y, h, w] of [[Y - 13, 7, 15], [Y - 16, 3, 12], [top + 8, 4, 14], [top + 12, 2, 11], [y2 + 1, 3, 12], [y2 + 15, 4, 12]]) { b.rect(x - (w >> 1), y, w, h, r[3]); b.rect(x - (w >> 1), y, w, 1, r[6]); b.rect(x - (w >> 1), y + h - 1, w, 1, r[0]); b.rect(x + (w >> 1) - 1, y, 1, h, r[5]); } for (let j = 0; j < 14; j++) { const q = Math.sin(j / 2.2) * 2.4; b.set(x + q, Y - 20 - j, r[7]); b.set(x - q, Y - 20 - j, r[1]); } for (let y = top + 6; y < F(x) + 2; y++) if (!b.get(x, y)) b.set(x, y, r[2]); }
  /* чешуя под кромкой, настил, точёные балясины */
  scaleRow(b, a - 4, z + 4, top + 5, 9, seed + 6, r, .6); deckFloor(D, r, { k: .4 });
  for (const [x0, x1] of [[a + 3, rung - 11], [rung + 12, z - 4]]) { for (let x = x0 + 3; x < x1 - 1; x += 7) { b.rect(x, top - 13, 2, 11, r[3]); b.rect(x + 1, top - 13, 1, 11, r[5]); b.rect(x - 1, top - 9, 4, 3, r[4]); b.rect(x - 1, top - 9, 4, 1, r[6]); } joist(b, x0 - 1, x1 + 1, top - 16, 4, seed + x0, { r, k: 1 }); for (const x of [x0, x1 - 1]) { stanchion(b, x, top, top - 20, 5, seed + x, { r, k: .6 }); b.ellipse(x, top - 21, 3, 3, r[2]); b.ellipse(x + .5, top - 21.6, 2, 2, r[6]); } }
  staveHead(b, a - 4, top + 3, -1, r); staveHead(b, z + 3, top + 3, 1, r); deckLadder(D, g);
} };

/* Погребальный костёр: сруб из брёвен клеткой, внутри хворост; сложен по всем правилам и ждёт огня */
DECKWORK['barrows-deck2'] = { up: 18, side: 12, K: { n: 38, hp: 4 }, art(D) {
  const { b, a, z, top, seed } = D, r = ramp('#100e0d #1f1b18 #332c26 #4d4338 #6b5f4f #8b7d69 #aa9b84 #c9bca4'), bk = ramp('#140f0c #281d16 #402f23 #5c4532 #7a5d43 #977856 #b4946e #cdb08a'), F = D.base, Y = F((a + z) >> 1), H = Y - top - 7, n = 5, h = H / n;
  b.rect(a + 2, top + 8, z - a - 4, H, DECKPAL.pitch);
  /* хворост просвечивает между венцами */
  for (let i = 0; i < 90; i++) { const x = a + 4 + hash2(i, 1, seed) * (z - a - 10), y = top + 10 + hash2(i, 2, seed) * (H - 6), d = (hash2(i, 3, seed) - .5) * 22; b.line(x, y, x + d, y + 3 + hash2(i, 4, seed) * 6, bk[2 + (hash2(i, 5, seed) * 4 | 0)]); }
  for (let i = 0; i < n; i++) { const y = rn(top + 7 + i * h), yb = y + rn(h * .5); for (let x = a + 4, q = 0; x < z; x += (z - a - 9) / 6, q++) { const R = 4; logFace(b, rn(x), yb + 4, R, q & 1 ? bk : r, seed + i * 7 + q, hash2(q, i, seed) < .3 ? -1 : 0); }
    logAlong(b, a - 5 - (i & 1) * 2, z + 4 + (hash2(i, 9, seed) * 4 | 0), y, rn(h * .5) + 1, seed + i * 11, i & 1 ? bk : r, { k: .1 }); b.rect(a - 4, y + rn(h * .5) + 1, z - a + 8, 1, DECKPAL.pitch); }
  /* углы стянуты ивовой вицей; еловые лапы и ленты между венцов */
  for (const x of [a + 4, z - 5]) { for (let y = top + 8; y < F(x) + 2; y++) if (!b.get(x, y) || b.get(x, y) === DECKPAL.pitch) b.rect(x - 2, y, 5, 1, r[2]); for (let i = 0; i < n - 1; i += 2) bind(b, x - 4, rn(top + 7 + (i + .6) * h), 9); }
  for (const [u, v, d] of [[30, 1, 1], [70, 2, -1], [22, 3, -1], [61, 4, 1]]) { const x = a + u, y = rn(top + 7 + v * h) - 3; for (let i = 0; i < 9; i++) { const q = x + d * i * 2, w = y + i * .9; b.line(q, w, q + d * 4, w + 5, HUE.pine[2 + (i & 1)]); b.line(q, w, q - d, w + 6, HUE.pine[1 + (i & 1)]); } }
  /* щиты павших на верхнем венце, знак Одина на самом большом */
  for (const [u, s, R] of [[22, 1, 9], [47, 4, 11], [72, 3, 9]]) deckShield(b, a + u, rn(top + 8 + h * 1.5), R, s, .6);
  for (let i = 0; i < 2; i++) { const x = a + 36 + i * 24, l = 19 + i * 5; for (let j = 0; j < l; j++) b.rect(x + rn(Math.sin(j / 5 + i) * 1.5), top + 6 + j, 4, 1, HUE.red[clamp((j % 9 < 2 ? 1 : 2) + (j > l - 3 ? -1 : 0), 0, 4)]); }
  /* угловые столбы с головами; на настиле шкура и солома */
  for (const [x, d] of [[a + 4, -1], [z - 5, 1]]) { if (Math.abs(x - D.rung) < 15) { stanchion(b, x, top + 9, top + 1, 7, seed + x, { r }); continue; } stanchion(b, x, top + 9, top - 22, 7, seed + x, { r }); b.poly([x - 5, top - 22, x + 5, top - 22, x + 6, top - 30, x + 1, top - 36, x - 4, top - 31], r[4]); b.rect(x - 3, top - 29, 2, 2, r[0]); b.rect(x + 2, top - 29, 2, 2, r[0]); b.rect(x - 2, top - 25, 5, 1, r[1]); b.line(x + 1, top - 36, x + 5, top - 30, r[7]); }
  deckFloor(D, r); for (let x = a + 8; x < Math.min(a + 92, D.rung - 10); x++) { const l = 4 + vnoise(x / 9, 1, seed) * 8 + vnoise(x / 2.3, 2, seed) * 3, h2 = DECKPAL.hide; for (let y = top - 3; y < top + l; y++) b.set(x, y, h2[clamp(rn(3.4 + Math.sin(x / 6) * .8 - (y - top) / l * 1.4 + (y < top - 1 ? 1 : 0)), 0, 5)]); } deckLadder(D, HUE.wood);
} };

/* Аркада разбитой часовни: три стрельчатых пролёта, плющ, остатки каменного кружева */
DECKWORK['barrows-deck3'] = { up: 10, side: 12, K: { mat: 'stone', n: 46, hp: 6 }, art(D) {
  const { b, a, z, top, seed, rung } = D, r = HUE.carve, F = D.base, C = [a + 4, a + 70, a + 136, z - 5], low = Math.max(F(a), F(z)) + 4, y1 = top + 15;
  /* тело стены над арками; в проёмах — сквозной вид */
  const bay = x => { for (let i = 0; i < 3; i++) if (x > C[i] && x <= C[i + 1]) return i; return -1; }, arch = (x, y) => { const i = bay(x); if (i < 0) return 1; const m = (C[i] + C[i + 1]) / 2, hw = (C[i + 1] - C[i]) / 2 - 7, u = Math.abs(x + .5 - m), sp = top + 52, R = hw * 1.5, cx = R - hw; if (u > hw) return 1; if (y > sp) return 0; return Math.hypot(u + cx, sp - y) < R ? 0 : 1; };
  ashlar(b, a - 1, z + 1, low, () => y1 - 2, seed, { r, lo: 2, w: 21, row: 10, clip: (x, y) => arch(x, y) });
  /* кромка арок: клинчатые камни, свет с правой стороны */
  for (let y = y1; y < low; y++) for (let x = a; x < z; x++) { if (!arch(x, y)) continue; let d = 9; for (let q = 1; q < 6 && d > 8; q++) if (!arch(x, y + q) || !arch(x - q, y) || !arch(x + q, y)) d = q; if (d < 6) { const i = bay(x), m = (C[Math.max(0, i)] + C[Math.min(3, i + 1)]) / 2, A = Math.atan2(y - top - 62, x - m), v = Math.abs(A * 7 % 1), side = x > m ? 1 : 0; b.set(x, y, r[clamp((d < 2 ? 6 : 4) - (side ? 2 : 0) - (v < .14 && y < top + 52 ? 2 : 0) + (d === 5 ? -2 : 0), 0, 7)]); } }
  /* столбы: пучок из трёх тяг, база и капитель */
  for (const x of C) { const Y = F(x); for (let y = top + 50; y < Y + 2; y++) for (let i = -6; i < 7; i++) { const q = ((i + 6) % 4.4) / 4.4; b.set(x + i, y, r[clamp(rn(2.2 + (i + 6) / 12 * 1.6 + Math.sin(q * Math.PI) * 1.4 - (q < .14 ? 1.6 : 0) + (vnoise(i, y / 7, seed + x) > .74 ? .7 : 0)), 0, 7)]); } for (const [y, h, w] of [[top + 44, 4, 17], [top + 48, 3, 14], [Y - 6, 8, 19], [Y - 10, 4, 16]]) { b.rect(x - (w >> 1), y, w, h, r[4]); b.rect(x - (w >> 1), y, w, 1, r[7]); b.rect(x - (w >> 1), y + h - 1, w, 1, r[1]); b.rect(x - (w >> 1), y, 3, h, r[2]); } }
  /* каменное кружево: в первом пролёте целое, во втором обломок; в третьем лестница и пусто */
  for (const [i, full] of [[0, 1], [1, 0]]) { const m = rn((C[i] + C[i + 1]) / 2), Y = F(m), put = (x, y, k) => { if (!arch(x, y)) { b.set(x, y, r[k]); } }; for (let t = 0; t < TAU; t += .03) for (const [R, k] of [[10, 2], [9, 5], [8, 3]]) { if (!full && t > .2 && t < 2.1) continue; put(rn(m + Math.cos(t) * R), rn(top + 41 + Math.sin(t) * R), k); } for (let q = 0; q < 4; q++) { if (!full && q < 2) continue; const A = q * Math.PI / 2 + Math.PI / 4; for (let t = 0; t < TAU; t += .2) put(rn(m + Math.cos(A) * 4 + Math.cos(t) * 3.4), rn(top + 41 + Math.sin(A) * 4 + Math.sin(t) * 3.4), 4); }
    for (let y = top + 51; full && y < Y + 2; y++) for (let q = -1; q < 2; q++) put(m + q, y, [2, 4, 6][q + 1]); if (!full) { for (let y = Y - 21; y < Y + 2; y++) for (let q = -1; q < 2; q++) if (y > Y - 19 + q * 2) put(m + q, y, [2, 4, 6][q + 1]); } else { joist(b, C[0] + 6, C[1] - 6, Y - 15, 3, seed + 9, { r: HUE.iron }); for (let x = C[0] + 11; x < C[1] - 8; x += 7) { b.rect(x, top + 62, 1, Y - top - 60, HUE.iron[3]); b.rect(x + 1, top + 62, 1, Y - top - 60, HUE.iron[1]); } joist(b, C[0] + 6, C[1] - 6, top + 62, 3, seed + 10, { r: HUE.iron }); }
    /* отводы кружева к стенам */ for (const s of [-1, 1]) for (let q = 0; q < 24; q++) if (full || s < 0) { put(m + s * (9 + q), top + 46 + rn(q * .5), 5); put(m + s * (9 + q), top + 47 + rn(q * .5), 2); } }
  /* карниз, плиты пола */
  deckDim(b, a - 1, y1 - 2, z - a + 2, 6, .34); b.rect(a - 4, top + 8, z - a + 8, 6, r[4]); b.rect(a - 4, top + 8, z - a + 8, 1, r[6]); b.rect(a - 4, top + 13, z - a + 8, 1, r[0]); for (let x = a + 1; x < z - 6; x += 11) { b.ellipse(x + 3, top + 16, 3, 2.6, r[3]); b.ellipse(x + 3.4, top + 15.4, 2, 1.6, r[5]); }
  for (let x = a - 7; x < z + 7;) { const w = 22 + (hash2(x, 1, seed) * 15 | 0), k = hash2(x, 2, seed) > .6 ? 1 : 0, j = z + 7 - x - w < 9 ? z + 7 - x : w; b.rect(x, top - 2, j, 3, r[5 + k]); b.rect(x, top - 2, j, 1, r[6 + k]); b.rect(x, top + 1, j, 7, r[3 + k]); b.rect(x, top + 1, j, 1, r[4 + k]); b.rect(x + j - 1, top - 2, 1, 10, r[1]); x += j; } b.rect(a - 7, top + 7, z - a + 14, 1, r[1]);
  /* разбитая балюстрада: слева цела, справа обломки */
  for (const [x0, x1, cut] of [[a + 2, a + 58, 0], [a + 110, rung - 14, 1], [rung + 14, z - 2, 1]]) { for (let x = x0, i = 0; x < x1 - 7; x += 10, i++) { const h = cut ? 6 + hash2(i, 7, seed) * 11 : 17; for (let j = 0; j < h; j++) for (let q = 0; q < 10; q++) { const u = q - 4.5, v = j - 7; if (Math.hypot(u, v) < 3 || Math.abs(u) < 1.6 && j > 1 && j < 7) continue; if (cut && j > h - 4 && hash2(q >> 1, i, seed) > .55) continue; b.set(x + q, top - 2 - j, r[clamp((q < 1 ? 2 : q > 7 ? 5 : 4) + (j > 15 ? 2 : 0), 0, 7)]); } } if (!cut) { b.rect(x0 - 2, top - 21, x1 - x0 + 4, 4, r[4]); b.rect(x0 - 2, top - 21, x1 - x0 + 4, 1, r[7]); b.rect(x0 - 2, top - 18, x1 - x0 + 4, 1, r[1]); } }
  mossCap(b, a - 4, z + 4, top, seed + 5, .4, 3); for (const [x, l] of [[a + 9, 46], [a + 64, 33], [a + 131, 57], [a + 140, 24], [z - 9, 41]]) vine(b, x, top + 9, l, seed + x); for (let x = a; x < z; x++) { const Y = F(x), k = Math.floor((x - a) / 17), l = (x - a) % 17; for (let j = -4; j < 3; j++) { const c = j < -3 ? 6 : l < 1 ? 1 : 3 + (hash2(k, 1, seed) > .6 ? 1 : 0); if (!b.get(x, Y + j) || Math.min(...C.map(q => Math.abs(q - x))) > 9) b.set(x, Y + j, r[j > 0 ? 2 : c]); } } deckLadder(D, HUE.wood);
} };

/* Очередь гробов: могильщики не успевают, гробы сложены клеткой; из верхнего кто-то машет */
function coffinSide(b, x, y, w, h, s, r) {
  const t = h - 5; b.rect(x + 1, y + 5, w - 2, t, r[3]); for (let i = 0; i < w - 2; i++) for (let j = 0; j < t; j++) { const n = vnoise((x + i) / 15, j / 1.4, s); b.set(x + 1 + i, y + 5 + j, r[clamp(rn(3.3 - j / t * 1.2 + (n > .68 ? 1 : n < .28 ? -1 : 0)), 0, 7)]); } b.poly([x + 4, y, x + w - 5, y, x + w, y + 5, x - 1, y + 5], r[5]); b.rect(x + 4, y, w - 9, 1, r[7]); b.rect(x - 1, y + 4, w + 1, 1, r[6]); b.rect(x, y + 5, w - 1, 1, r[1]); b.rect(x + 1, y + h - 1, w - 2, 1, r[0]); for (const u of [.2, .8]) { const q = rn(x + w * u); b.rect(q - 2, y, 4, h - 1, HUE.iron[2]); b.rect(q - 2, y, 1, h - 1, HUE.iron[4]); b.set(q, y + 7, HUE.iron[5]); }
}
function coffinEnd(b, x, y, w, h, s, r) { b.poly([x + 4, y, x + w - 4, y, x + w, y + 5, x + w - 2, y + h, x + 2, y + h, x, y + 5], r[2]); b.poly([x + 5, y + 1, x + w - 5, y + 1, x + w - 1, y + 5, x + w - 3, y + h - 1, x + 3, y + h - 1, x + 1, y + 5], r[4]); b.path([x + 4, y, x + w - 5, y], r[7]); b.path([x + 1, y + 5, x + w - 2, y + 5], r[1]); const c = x + (w >> 1); b.rect(c - 1, y + 2, 2, h - 4, r[1]); b.rect(c - 3, y + 4, 6, 2, r[1]); b.set(c, y + 2, r[6]); }
DECKWORK['barrows-deck4'] = { up: 0, side: 16, K: { n: 30, hp: 3 }, art(D) {
  const { b, a, z, top, seed } = D, F = D.base, Y = F((a + z) >> 1), pine = ramp('#15100c #2a1e15 #443122 #624833 #806247 #9c7e5d #b89a77 #d3b995'), grey = DECKPAL.grey, black = ramp('#0a0a0b #131415 #1e2022 #2b2e30 #3b3f41 #50555655 #6a6f6f #868b89'.replace('#50555655', '#505556')), row = [[pine, 0], [grey, 1], [black, 0], [grey, 0]], n = 4, h = (Y - top - 6 - 5) / n;
  /* поддон на камнях */
  for (const u of [4, 34, 66, 94]) { b.rect(a + u - 5, Y - 5, 12, 8, HUE.carve[3]); b.rect(a + u - 5, Y - 5, 12, 1, HUE.carve[6]); } joist(b, a - 4, z + 5, Y - 9, 5, seed, { r: HUE.wood });
  b.rect(a + 2, top + 6, z - a - 4, Y - top - 12, DECKPAL.pitch);
  for (let i = 0; i < n; i++) { const y = rn(Y - 9 - (i + 1) * h), H = rn(Y - 9 - i * h) - y, q = n - 1 - i; if (i & 1) { const r0 = [black, grey, pine, grey, pine]; for (let k = 0; k < 5; k++) coffinEnd(b, a - 1 + k * 20, y, 20, H, seed + k, r0[(k + i) % 5]); } else { const sh = i ? 3 : -3; coffinSide(b, a - 5 + sh, y, z - a + 9, H, seed + i, i ? black : pine); } }
  /* рука из-под крышки верхнего гроба */
  { const x = z + 4, y = rn(Y - 9 - 3 * h) + 4, O = OSS; b.path([x - 3, y + 2, x + 5, y, x + 9, y - 8], O[1], 3); b.path([x - 3, y + 1, x + 5, y - 1, x + 9, y - 8], O[4]); for (const [dx, dy] of [[-4, -5], [-1, -7], [2, -7], [5, -4]]) { b.line(x + 9, y - 9, x + 9 + dx, y - 9 + dy, O[2], 1); b.set(x + 9 + dx, y - 9 + dy, O[5]); } b.ellipse(x + 9, y - 9, 2.4, 2, O[3]); }
  for (const x of [a + 4, z - 5]) for (let y = top + 5; y < F(x) + 2; y++) if (!b.get(x, y)) b.rect(x - 2, y, 4, 1, HUE.carve[2]);
  /* лопата и моток верёвки */
  { const x = a + 55, Yg = F(x); b.line(x - 7, Yg - 2, x + 5, Yg - 43, HUE.wood[2], 3); b.line(x - 7, Yg - 2, x + 5, Yg - 43, HUE.wood[6]); b.rect(x + 2, Yg - 46, 8, 3, HUE.wood[4]); b.rect(x + 2, Yg - 46, 8, 1, HUE.wood[7]); b.poly([x - 12, Yg - 11, x - 2, Yg - 8, x - 6, Yg + 2, x - 11, Yg + 1], HUE.iron[3]); b.line(x - 12, Yg - 11, x - 2, Yg - 8, HUE.iron[5]); }
  deckFloor(D, DECKPAL.grey); deckLadder(D, HUE.wood);
} };

/* ========== Белый перевал ========== */
/* снег лёг на всё, что смотрит в небо: глубина своя у каждой кромки */
function snowEdge(b, seed, amt = 1, o = {}) {
  const src = b.d.slice(), at = (x, y) => x >= 0 && y >= 0 && x < b.w && y < b.h && src[y * b.w + x];
  for (let x = 1; x < b.w - 1; x++) for (let y = o.y0 || 0; y < (o.y1 || b.h); y++) { if (!at(x, y) || at(x, y - 1) || at(x, y - 2) || o.skip && o.skip(x, y)) continue; if (!at(x - 1, y) && !at(x + 1, y)) continue; const n = vnoise(x / 9, y / 13, seed) * .7 + vnoise(x / 3, y / 5, seed + 1) * .3, h = rn((n * 4.4 - .9) * amt); if (h < 1) continue; for (let j = -h + 1; j < 1; j++) b.set(x, y + j, FIRN[j === -h + 1 ? 8 : j < 0 ? 7 : 6]); }
}
/* сосульки под кромкой: y(x) — откуда растут */
function iceFringe(b, x0, x1, y, seed, o = {}) { const R = rng(seed); for (let x = x0; x < x1; x += R.int(3, 9)) { if (o.skip && o.skip(x)) continue; passTip(b, x, rn(y(x)), R.int(3, o.h || 13), x & 1); } }
/* Ладья на волоке: её тащили через перевал на катках, да так и оставили на козлах. По доскам, брошенным поперёк бортов, ходит дозор */
DECKWORK['pass-deck1'] = { up: 40, side: 44, K: { n: 56, hp: 6 }, art(D) {
  const { b, a, z, top, seed, rung } = D, F = D.base, X = (a + z) >> 1, w = ramp('#0e0f12 #1a1b1f #2a2a2c #3f3b39 #57504a #746a5e #94897a #b7ad9b'), dk = HUE.wood, H = 31, keel = top + 5 + H;
  /* катки под килем, вмёрзли в снег */
  for (const u of [-104, -58, -11, 37, 88]) { const x = X + u, Y = F(x); logFace(b, x, Y - 5, 6, dk, u, 0); }
  /* козлы: две ноги крест-накрест, сверху седло по форме днища */
  for (const u of [-96, -30, 36, 98]) { const x = X + u, Y = F(x); for (const [d, k] of [[-1, -1], [1, 0]]) brace(b, x + d * 17, F(x + d * 17) + 1, x - d * 9, keel - 7, 6, seed + u + d, { r: dk, k }); joist(b, x - 15, x + 16, Y - 17, 4, seed + u, { r: dk }); bind(b, x - 5, rn(lerp(Y, keel, .6)) - 3, 9); joist(b, x - 14, x + 15, keel - 1, 6, seed + u + 3, { r: dk, k: 1 }); }
  const S = drakkar(b, X, keel, w, { L: 145, H, s: .8, dir: -1, seed: 11, k: 3, planks: 6, up: 50, flat: .62, pow: 6, eye: hex('#3c5971'), skip: (i, h, u) => h > 10 && h < 21 && u > .455 + (h > 15 ? .03 : 0) + vnoise(h / 2, 1, 9) * .02 && u < .6 - (h > 15 ? 0 : .035) - vnoise(h / 2, 5, 9) * .02 });
  /* пролом в борту: видны шпангоуты */
  for (let x = rn(X - .61 * 145); x < X - .44 * 145; x++) for (let y = keel - 22; y < keel - 9; y++) if (!b.get(x, y)) { const q = (X - x) % 9; b.set(x, y, q < 1 ? w[1] : q < 3 ? w[3] : DECKPAL.pitch); }
  /* обломок мачты с обрывком паруса */
  { const x = X + 19; stanchion(b, x, top, top - 36, 7, seed + 7, { r: dk }); for (let q = -4; q < 4; q++) { const c = hash2(q, 3, seed) * 7; for (let y = top - 36; y < top - 36 + c; y++) b.d[y * b.w + x + q] = 0; } for (const v of [9, 22]) bind(b, x - 4, top - v - 4, 8); const c = HUE.red; for (let j = 0; j < 23; j++) { const q = 15 - j * .2 + vnoise(j / 4, 2, seed) * 9; for (let i = 0; i < q; i++) { const sw = Math.sin(j / 5 + i / 7) * 1.6; b.set(x + 4 + i, top - 29 + j + sw + i * .22, (i + 3) % 9 < 4 ? c[clamp(rn(2 + Math.sin(i / 3 + j / 9)), 0, 4)] : DECKPAL.grey[clamp(rn(4.6 + Math.sin(i / 3 + j / 9) * 1.2), 0, 7)]); } } }
  /* щиты, что не сорвал ветер */
  for (const [u, s] of [[-.5, 1], [-.36, 4], [-.08, 3], [.05, 6], [.33, 2]]) { const [x, y] = S.at(u); deckShield(b, rn(x), rn(y) + 9, 8, s, 1.1); }
  /* крайние подпорки держат и настил, и борта */
  for (const x of [a + 4, z - 5]) { stanchion(b, x, F(x) + 2, top + 2, 6, seed + x, { r: dk }); deckShoe(D, x, 17, FROSTSTONE); bind(b, x - 4, top + 12, 7); } for (const [x, d] of [[a + 4, 1], [z - 5, -1]]) brace(b, x + d * 2, F(x) - 24, x + d * 22, keel - 11, 4, seed + x, { r: dk });
  deckFloor(D, dk, { k: -.4 }); for (const q of [a + 40, a + 128, a + 196, z - 20]) { b.rect(q, top - 3, 3, 9, hex('#7d6c4c')); b.rect(q, top - 3, 1, 9, hex('#a8956b')); }
  deckLadder(D, dk); snowEdge(b, seed, 1.15, { skip: (x, y) => y > top + 8 && y < keel && x < X - 50 || y < top + 3 && Math.abs(x - rung) < 11 }); iceFringe(b, a + 2, z - 2, () => top + 6, seed + 3, { h: 12, skip: x => Math.abs(x - rung) < 12 }); iceFringe(b, X - 92, X + 92, () => keel + 1, seed + 4, { h: 9, skip: x => Math.abs(x - rung) < 12 || [-96, -30, 36, 98].some(u => Math.abs(x - X - u) < 17) });
} };

/* Ледяной козырёк: водопад встал на бегу, в самом толстом столбе кто-то стоит с мечом */
function iceColumn(b, x, y0, y1, w0, wm, w1, seed, k = 0) {
  const r = DECKPAL.ice; for (let y = rn(y0); y < y1; y++) { const u = (y - y0) / (y1 - y0), hw = (u < .5 ? lerp(wm, w0, Math.pow(1 - u * 2, 2.2)) : lerp(wm, w1, Math.pow(u * 2 - 1, 2.6))) / 2 + (vnoise(y / 7, 1, seed) - .5) * 1.6, cx = x + (vnoise(y / 23, 2, seed) - .5) * 4; for (let q = Math.ceil(cx - hw); q < cx + hw; q++) { const v = (q + .5 - cx) / hw, n = vnoise(q / 2.4 + 5, y / 17, seed + 3), m = vnoise(q / 7, y / 5, seed + 4); let t = 2.9 + v * .9 - Math.pow(Math.abs(v), 4) * 1.3 + (n > .66 ? 1.5 : n < .28 ? -1.2 : 0) + (m > .74 ? .8 : 0) + k; if (v > .78) t += 1.6; if (v < -.86) t -= 1; b.set(q, y, r[clamp(rn(t), 0, 7)]); } }
}
DECKWORK['pass-deck2'] = { up: 4, side: 16, K: { mat: 'ice', n: 48, hp: 4 }, art(D) {
  const { b, a, z, top, seed, rung } = D, r = DECKPAL.ice, F = D.base, lip = x => top + 15 + vnoise(x / 15, 1, seed) * 7 + vnoise(x / 4, 2, seed) * 3;
  /* в глубине темно и сине */
  for (let x = a + 3; x < z - 3; x++) { const e = Math.min(x - a - 3, z - 3 - x); for (let y = top + 10; y < F(x) + 1; y++) { const t = (y - top - 10) / 80; b.set(x, y, mix(hex('#070c12'), r[1], clamp(.15 + t * .5 + (e < 10 ? (10 - e) * .05 : 0) + (vnoise(x / 11, y / 9, seed) > .64 ? .16 : 0), 0, .9))); } }
  for (const [u, w, k] of [[38, 9, -1.9], [66, 12, -1.7], [88, 7, -2], [112, 11, -1.8], [141, 9, -1.9]]) iceColumn(b, a + u, top + 12, F(a + u) + 2, w + 8, w, w + 7, seed + u, k);
  /* передние столбы; в широком — замёрзший воин */
  for (const [u, w0, wm, w1] of [[5, 24, 13, 22], [76, 24, 11, 17], [z - a - 6, 26, 15, 24], [126, 40, 27, 36]]) iceColumn(b, a + u, top + 8, F(a + u) + 2, w0, wm, w1, seed + u * 3);
  { const x = a + 126, Y = F(x) - 4, ink = hex('#091722'), put = k => (q, y, c) => c ? mix(c, ink, k) : 0;
    b.poly([x - 9, Y - 33, x - 12, Y - 3, x + 12, Y - 3, x + 9, Y - 33], put(.55)); b.poly([x - 10, Y - 32, x - 5, Y - 36, x + 5, Y - 36, x + 10, Y - 32, x + 8, Y - 13, x - 8, Y - 13], put(.62)); b.rect(x - 7, Y - 13, 6, 13, put(.6)); b.rect(x + 1, Y - 13, 6, 13, put(.6)); b.poly([x - 5, Y - 35, x - 6, Y - 41, x - 4, Y - 46, x, Y - 50, x + 4, Y - 46, x + 6, Y - 41, x + 5, Y - 35], put(.8)); b.rect(x - 6, Y - 42, 12, 1, r[5]); b.rect(x, Y - 41, 1, 4, r[4]);
    b.rect(x - 1, Y - 24, 3, 24, (q, y, c) => c ? mix(c, r[6], .55) : 0); b.rect(x + 1, Y - 24, 1, 24, r[7]); b.rect(x - 5, Y - 25, 11, 2, ink); b.rect(x - 1, Y - 31, 3, 6, ink); b.rect(x - 3, Y - 30, 7, 3, put(.5)); for (const q of [-3, 2]) { b.rect(x + q, Y - 40, 2, 2, hex('#aef0ee')); } }
  for (const x of [a + 4, z - 5]) for (let y = top + 6; y < F(x) + 2; y++) if (!b.get(x, y)) b.rect(x - 3, y, 7, 1, r[3]);
  /* козырёк: снег, под ним полосатый лёд с рваным низом */
  for (let x = a - 11; x < z + 11; x++) { const e = Math.min(x - a + 11, z + 10 - x), cut = e < 9 ? Math.pow((9 - e) / 9, 2) * 9 : 0, lo = lip(x) - cut * .8; for (let y = top - 2 + rn(cut * .35); y < lo; y++) { const d = y - top, n = vnoise(x / 2.6, y / 9, seed + 5), sn = 3.5 + vnoise(x / 9, 3, seed) * 4; if (d < sn) { b.set(x, y, FIRN[d < 0 ? 8 : d < sn - 2.4 ? 7 : d < sn - 1 ? 6 : 5]); continue; } let t = 4.4 - (d - sn) / 16 * 2 + (n > .66 ? 1.3 : n < .28 ? -1.2 : 0); if (lo - y < 2) t = 6; b.set(x, y, r[clamp(rn(t), 0, 7)]); } }
  iceFringe(b, a - 7, z + 7, x => lip(x) - 2, seed + 7, { h: 23, skip: x => Math.abs(x - rung) < 12 || Math.abs(x - a - 126) < 18 }); deckLadder(D, HUE.wood, { shade: .25 });
  for (const x of [a - 2, a + 62, z - 30]) passDust(b, x, F(x) + 1, 15, 6, 6, x);
} };
