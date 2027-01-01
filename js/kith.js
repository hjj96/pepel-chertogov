'use strict';
/* Родня: общие части для мест, похожих друг на друга. Та же рука рисует ту же ель и тот же сруб;
   меняются краски, погода, вода под ногами и то, что спрятано внутри дома. */

/* ---------- краски ---------- */
/* на время рисования у краски другие тона: recolor([[HUE.pine, ramp('…')], …], fn) */
const recolor = (L, fn) => { const keep = L.map(([t]) => t.slice()); for (const [t, s] of L) s.forEach((v, i) => { if (i < t.length) t[i] = v; }); try { return fn(); } finally { L.forEach(([t], i) => keep[i].forEach((v, j) => { t[j] = v; })); } };
const toned = (r, c, k) => r.map(q => mix(q, c, k));

/* ---------- стоячая вода ---------- */
/* Вода H строк глубиной, верхняя строка — урез в dy точках ниже нуля мира. Всё, что стоит у воды, ложится в неё вниз головой и ломается рябью.
   L — от дальнего к ближнему: {b — буфер, up — строка нуля мира в нём, ax — по какой линии отражается, m — насколько видно}. r — краски от тёмной к светлой, k0 у берега, k1 у самых ног */
function stillWater(w, H, dy, L, o) {
  const b = new Buf(w, H), r = o.r, n = r.length - 1, sd = o.seed || 1, k0 = o.k0 ?? n - 1, k1 = o.k1 ?? 1, sq = o.sq ?? 1.2, S = o.span || 230; for (let j = 0; j < H; j++) {
    const y = j + dy, d = y - (o.shore ?? dy), u = clamp(d / S, 0, 1); for (let x = 0; x < w; x++) {
      if (o.skip && o.skip(x, y)) continue; const X = x + d * .4, st = vnoise(X / (24 + d * .7), d / (1.5 + u * 3), sd), wob = Math.round((vnoise(X / 38, d / (1.5 + u * 2.6), sd + 3) - .5) * (2 + d * .15)); let c = r[clamp(Math.round(lerp(k0, k1, Math.pow(u, .6)) + (st > .7 ? 1 : st < .27 ? -1 : 0)), 0, n)];
      for (const q of L) { const sy = Math.round(q.up + q.ax - (y - q.ax) * sq), v = sy < q.up + q.ax ? q.b.get(x + wob, sy) : 0; if (v >>> 24 > 190) c = mix(c, mix(v, r[1], .3), q.m * (1 - u * .7) * (st > .74 ? .4 : 1)); } b.d[j * w + x] = c;
    }
  } return b;
}
/* камыш: стебли и бурые початки. lean — куда клонит, r — краски от тени к свету */
const REED = ramp('#17170e #2a2a17 #434323 #646235 #8a8449 #b0a661 #d3c884'), CATTAIL = ramp('#26150b #4a2a14 #74451f #9b6632');
function reedClump(b, x, base, w, h, seed, o = {}) {
  const R = rng(seed), r = o.r || REED, n = Math.max(3, Math.round(w * (o.dense ?? .5))), L = []; for (let i = 0; i < n; i++) { const v = (i + R.range(.1, .9)) / n * 2 - 1; L.push([x + v * w / 2, h * (1 - v * v * .34) * R.range(.62, 1.06), v * .16 + (o.lean || 0) + R.range(-.07, .07), R(), R()]); }
  L.sort((p, q) => q[1] - p[1]); for (const [px, H, a, k, z] of L) {
    const c = clamp(Math.round(2 + k * 2.6 + (px > x ? .7 : -.4)), 1, r.length - 1), tip = [px + a * H, base - H]; for (let j = 0; j <= H; j++) { const u = j / H, X = px + a * H * u * u; b.set(Math.round(X), Math.round(base - j), r[clamp(c + (u > .6 ? 1 : u < .22 ? -1 : 0), 0, r.length - 1)]); }
    /* длинный лист отламывается набок */
    if (z < .5) { const s = z < .25 ? -1 : 1, l = H * R.range(.24, .44), y0 = base - H * R.range(.3, .62); for (let j = 0; j < l; j++) { const u = j / l; b.set(Math.round(px + a * H * .3 + s * j * .8), Math.round(y0 - Math.sin(u * 2.5) * l * .34), r[clamp(c + (u < .5 ? 1 : 0) - 1, 0, r.length - 1)]); } }
    if (o.tails !== 0 && z > .58 && H > h * .66) { const T = o.tail || CATTAIL, y = tip[1], X = Math.round(tip[0]); b.set(X, y - 3, r[4]); b.set(X, y - 2, r[3]); for (let j = -1; j < 5; j++) { b.set(X - 1, y + j, T[0]); b.set(X, y + j, T[j < 0 ? 3 : 2]); b.set(X + 1, y + j, T[1]); } b.set(X - 1, y - 1, 0); }
  }
}
/* лист кувшинки лежит на воде: овал с вырезом, у ближних виден край. fl — цветок */
const PADC = ramp('#16261a #24402a #37603a #4f8049 #739f5a'), LILY = ramp('#8f8a78 #d3cdb4 #f6f1dc'), LILYC = hex('#e2b13c');
function lilyPad(b, x, y, w, seed, o = {}) {
  const h = Math.max(1.4, w * .3), a = hash2(seed, 1, 9) * TAU, t = o.tint || (c => c), k = hash2(seed, 2, 9) > .5 ? 1 : 0; for (let j = Math.floor(-h); j <= h; j++) for (let i = Math.floor(-w / 2); i <= w / 2; i++) { const u = i / (w / 2), v = j / h, d = u * u + v * v; if (d > 1) continue; const q = Math.atan2(v, u), z = Math.abs(((q - a + Math.PI * 3) % TAU) - Math.PI); if (z < .34 && d > .05) continue; b.set(x + i, y + j, t(PADC[clamp((v < -.35 ? 3 : v > .5 ? 1 : 2) + k + (d > .72 && v < 0 ? 1 : 0), 0, 4)])); } if (h > 2) for (let i = Math.round(-w * .36); i < w * .36; i++) b.set(x + i, y + Math.round(h), t(PADC[0]));
  if (o.fl) { const c = LILY.map(t); b.poly([x - 5, y - 2, x - 3, y - 6, x, y - 3, x + 3, y - 6, x + 5, y - 2, x + 2, y, x - 2, y], c[1]); b.poly([x - 2, y - 2, x, y - 8, x + 2, y - 2], c[2]); b.path([x - 5, y - 2, x - 3, y - 6], c[2]); b.path([x + 1, y - 2, x + 4, y - 5], c[0]); b.set(x, y - 2, t(LILYC)); b.set(x - 1, y - 2, t(LILYC)); }
}

/* ---------- гать ---------- */
/* Настил на сваях. Доски живые: проседают под каждым, кто на них стоит, и качаются, когда прыгнут.
   WALKS: {id, x0, x1, h} — верх настила; вода на нуле. Одна доска — одна картинка, свай доски не касаются */
const PLANKW = 11, WALKS = [];
const walkSag = (q, x) => { let s = 0; for (const p of q.on) { const d = (x - p.x) / 25; s += p.k * Math.exp(-d * d); } return Math.min(5, s); };
/* собственный прогиб между сваями и след от шагов */
/* h1 — если задан, настил идёт сходнями от h к h1 */ const walkBase = (q, x) => q.h1 === undefined ? q.h : lerp(q.h, q.h1, clamp((x - q.x0) / (q.x1 - q.x0), 0, 1));
const walkH = q => x => {
  const flex = (q.h1 === undefined ? Math.sin((x - q.x0) / 37 + q.x0) * .8 : 0) - walkSag(q, x);
  // Соседние пролёты опираются на общую сваю. Одинаковая высота
  // нужна и для рисунка досок, и для точки опоры под ногами.
  const k = q.joint == null ? 1 : smooth(Math.abs(x - q.joint) / (2 * PLANKW));
  return walkBase(q, x) + flex * k;
};
const walkLedge = q => ({ id: q.id, x0: q.x0, x1: q.x1, h: q.h, solid: true, wood: true, at: walkH(q) });
function setWalks(L) { WALKS.length = 0; for (const q of L) WALKS.push({ on: [{ x: 0, k: 0, v: 0, who: 'P' }], ...q }); return WALKS.map(walkLedge); }
function updWalks(dt, walks = WALKS) {
  for (const q of walks) { const l = LEDGES.find(l => l.id === q.id), want = [];
    if (l && !P.air && P.x > q.x0 && P.x < q.x1 && Math.abs(P.y + hOf(l, P.x)) < 7) want.push(['P', P.x, 2.6]); for (const f of G.foes) if (!f.dead && f.ledge && f.ledge.id === q.id && Math.abs(f.x - P.x) < 420) want.push([f, f.x, f.huge || f.boss ? 4 : 2.2]);
    for (const [who, x, m] of want) { let p = q.on.find(p => p.who === who); if (!p) { p = { x, k: 0, v: 0, who }; q.on.push(p); } p.x = x; p.want = m; if (!p.stood) { p.v += who === 'P' ? clamp((P.fallV || 120) * .16, 14, 46) : 12; p.stood = true; snd('tapWood', x, .5); for (let i = 0; i < 4; i++) part(x + rnd(-9, 9), -1, rnd(-20, 20), rnd(-46, -12), rnd(.3, .6), pick(WETC), { g: 210 }); } }
    for (const p of q.on) { const w = want.find(w => w[0] === p.who); if (!w) { p.want = 0; p.stood = false; } p.v += ((p.want - p.k) * 150 - p.v * 11) * dt; p.k += p.v * dt; if (w && Math.abs(P.vx) > 50 && who9(p) && Math.random() < dt * 3.4) { snd('creak', p.x, rnd(.12, .3)); } } if (q.on.length > 9) q.on = q.on.filter(p => p.want || Math.abs(p.k) > .05); }
}
const who9 = p => p.who === 'P', WETC = [hex('#8fb0a0'), hex('#c8dccb'), hex('#5f8474')];
const PLANKC = ramp('#14110d #221c15 #372d21 #4f4230 #6b5a41 #8a7655 #a9956c #c7b487');
/* доска: сверху видна плоскость, спереди торец, под ним прогон. Лежат вплотную: щель в одну точку. Одни с мхом, другие треснули */
const walkPlank = (k, pal = PLANKC) => made('gat' + k + (pal === PLANKC ? '' : pal[4]), () => {
  const b = new Buf(PLANKW + 3, 17), R = rng(900 + k * 7), r = pal, w = PLANKW, t = k % 5 === 1 ? 2 : 3, bot = k % 7 === 3 ? 10 : 9, c = [4, 5, 3, 4, 4, 5, 3, 4][k & 7]; for (let i = 0; i < w; i++) {
    for (let y = t; y < bot; y++) { const n = vnoise(i / 2, y / 9, 30 + k), m = vnoise(i / 5, y / 3, 60 + k); b.set(1 + i, y, r[clamp(c + (y < t + 1 ? 1 : 0) + (n > .72 ? 1 : n < .22 ? -1 : 0) - (m < .22 ? 1 : 0), 1, 7)]); } b.set(1 + i, bot, r[Math.min(7, c + 2)]); b.set(1 + i, bot + 1, r[2]); b.set(1 + i, bot + 2, r[i % 4 === k % 4 ? 1 : 2]); b.set(1 + i, bot + 3, r[1]); b.set(1 + i, 13, r[3]); b.set(1 + i, 14, r[1]); b.set(1 + i, 15, r[0]); }
  for (let y = t; y < bot + 3; y++) b.set(w, y, r[y < t + 1 ? 2 : 0]); b.set(3, bot - 2, r[0]); b.set(w - 2, bot - 2, r[0]); b.set(3, bot - 3, r[6]); b.set(w - 2, bot - 3, r[6]);
  if (k % 4 === 2) b.path([5, t, 6, t + 3, 5, bot], r[1]); if (k % 3 === 0) for (let i = 0; i < w - 1; i++) { const h = vnoise(i / 3, k, 41) * 5 - 1.8; for (let j = 0; j < h; j++) b.set(1 + i, t + j, HUE.moss[j < 1 ? 4 : 3]); } if (k === 5) { for (let i = 0; i < 5; i++) for (let y = 0; y < bot + 3; y++) if (i > 1 + ((y * 7) % 3)) b.set(w - 5 + i, y, 0); } return b.canvas();
});
function drawWalks(X, Y, w, walks = WALKS) { for (const q of walks) { if (X(q.x1) < -20 || X(q.x0) > w + 20) continue; const at = walkH(q), n = Math.floor((q.x1 - q.x0) / PLANKW), a = Math.max(0, Math.floor((V.ex - q.x0) / PLANKW) - 1), z = Math.min(n, a + Math.ceil(w / PLANKW) + 3); for (let i = a; i < z; i++) { const x = q.x0 + i * PLANKW, k = hash2(i, q.x0 | 0, 5) * 8 | 0; if (q.gone && q.gone(i, n)) continue; g.drawImage(walkPlank(k, q.pal), X(x) - 1, Y(-at(x + PLANKW / 2)) - 8); } } }
/* сваи и перекладины: дальний ряд — в задник, ближний — в переднюю кромку. Верх сваи — под самой доской */
function walkPiles(b, q, y0, near, seed) { const r = PLANKC; for (let x = q.x0 + 8, i = 0; x < q.x1; x += 37, i++) { const t = y0 - Math.round(walkBase(q, x)) + (near ? 3 : -3), l = near ? 26 : 12, k = hash2(i, seed, 3) > .6 ? 7 : 0; for (let j = t - k; j < y0 + l; j++) for (let e = 0; e < 5; e++) b.set(x - 2 + e, j, r[clamp((e < 1 ? 1 : e > 3 ? 5 : 3) - (near ? 0 : 1) + (vnoise(e, j / 5, seed + i) > .66 ? 1 : 0), 0, 7)]); if (k) { b.rect(x - 2, t - k, 5, 1, r[6]); b.rect(x - 3, t - 1, 7, 2, hex('#8a7448')); b.rect(x - 3, t + 1, 7, 1, hex('#4a3c22')); } } }

/* ---------- круги на воде ---------- */
/* каждый шаг по воде пускает кольцо; тяжёлый — ещё и брызги */
const RIPPLES = []; const ripple = (x, r = 1, h = 0) => { if (RIPPLES.length < 40) RIPPLES.push({ x, r, h, t: 0 }); };
function drawRipples(X, Y, w, dt) { for (const q of RIPPLES) { q.t += dt; const u = q.t / 1.1, R = 4 + u * 20 * q.r, x = X(q.x), y = Y(-q.h) + 3; if (x < -30 || x > w + 30 || u >= 1) continue; g.globalAlpha = (1 - u) * .7; g.fillStyle = '#c3d3bd'; const n = Math.ceil(R * 2.4); for (let i = 0; i < n; i++) { const a = i / n * TAU; if (hash2(i, q.x | 0, 3) < .24 + u * .3) continue; g.fillRect(Math.round(x + Math.cos(a) * R), Math.round(y + Math.sin(a) * R * .24), u < .4 ? 2 : 1, 1); } } g.globalAlpha = 1; for (let i = RIPPLES.length - 1; i >= 0; i--) if (RIPPLES[i].t > 1.1) RIPPLES.splice(i, 1); }
/* блики: короткие светлые чёрточки, у каждой свой срок. wet(x) — вода ли здесь; L — докуда вниз по экрану */
function drawGlints(X, Y, w, wet, o = {}) {
  const T = G.t, y0 = Y(-(o.h || 0)), L = o.L || 90, c = o.c || ['#8ea890', '#c9d3a8'], a0 = Math.floor(V.ex / 46) - 1, a1 = a0 + Math.ceil(w / 46) + 3; for (let a = a0; a < a1; a++) for (let i = 0; i < (o.n || 4); i++) { const q = hash2(a, i, 71), d = 2 + q * q * L, x = a * 46 + hash2(a, i, 72) * 46 + Math.sin(T * .3 + a) * 3, s = Math.sin(T * (.7 + q * .9) + i * 2.4 + a * 1.7); if (s < .25 || !wet(x)) continue; const l = Math.round((2 + d * .12 + hash2(a, i, 73) * 5) * s); g.globalAlpha = (s - .25) * .8 * (1 - d / L * .55); g.fillStyle = c[i & 1]; g.fillRect(X(x) - (l >> 1), Math.round(y0 + d), l, 1); } g.globalAlpha = 1;
}
/* дорожка огня на воде: под каждым светом дрожат тёплые чёрточки */
function glowPath(X, Y, x, col, k = 1, o = {}) { const T = G.t, y0 = Y(-(o.h || 0)); g.fillStyle = col; for (let j = 0; j < (o.n || 15); j++) { const d = 2 + j * (o.st || 4), s = Math.sin(T * 5 + j * 1.9 + x) * .5 + .5, l = Math.round((o.w || 6) * (.5 + s * .7) * (1 - j / 26)), dx = Math.round(Math.sin(T * 2.6 + j * 1.2) * (1 + j * .22)); g.globalAlpha = clamp(k * (.55 - j * .03) * (.5 + s * .5), 0, 1); if (l > 0) g.fillRect(X(x) - l + dx, y0 + d, l * 2, 1); } g.globalAlpha = 1; }
