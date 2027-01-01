'use strict';
/* Приёмы оружия. У каждого оружия есть удар, какого нет больше ни у кого: поднятый щит и «Сильный» отдают ему половину руны силы.
   Запись приёма: name и what — для сумки; st — дыхание; dur — сколько длится, out — с какого мига можно уйти в другое дело; next — каким ударом продолжает «Удар»;
   firm — когда его не сбить, inv — когда героя не задеть, thru — когда он проходит сквозь тела; hits — касания, как у обычных ударов;
   go(t, dt, dir, q) — ход, pose(t, q) — поза, off(q) — уборка, чем бы дело ни кончилось. q — память одного исполнения.
   Ни одного готового кадра: поза считается на живом скелете, послеобразы — это сам герой, каким он был мгновение назад */
const ARTS = {}, ART = { cost: .5, grace: .3, noT: -9, tipT: -9 };
const artNow = () => ARTS[G.fall ? 'dawn' : BAG.arm], artReady = () => !!artNow() && (P.might || 0) >= ART.cost - .001;
const within = (t, w) => !!w && (typeof w[0] === 'number' ? t >= w[0] && t < w[1] : w.some(q => t >= q[0] && t < q[1]));
/* щит поднят или опущен только что: на телефоне один палец сперва держит щит, потом бьёт */
const shieldUp = () => I.down.block || now() - (I.t1 ?? -9) < ART.grace;
const artIs = w => P.state === 'art' && !!P.art && within(P.t, P.art.a[w]);

function tryArt(dir) {
  const A = artNow(); if (!A || !I.has('heavy') || P.air || P.held || !shieldUp()) return false;
  if (!artReady()) { if (G.t - ART.noT > 1.4 && (G.taken.art || (P.might || 0) > .3)) { ART.noT = G.t; signAt('str', 0, -54, { who: P, z: .5, d: .5, dull: true, in: .05 }); snd('no', undefined, .5); } return false; }
  I.take('heavy'); startArt(A, dir); return true;
}
function startArt(A, dir) {
  aim(dir); pSet('art'); P.charge = 0; P.might = Math.max(0, P.might - (A.cost ?? ART.cost) * (!G.fall && northMaster() ? .8 : 1)); P.mightT = 0; P.st -= A.st || 20; P.stLock = .5; P.hits = null;
  P.art = { a: A, hit: (A.hits || []).map(() => new Set()), seen: new Set(), n: 0, x0: P.x, y0: P.y }; G.arts = (G.arts | 0) + 1; snd('artUp', undefined, .8); buzz('hit');
  lamp(P.x, P.y - 26, 84, A.light || '#ffb04a', .24); if (!G.taken.art) { G.taken.art = 1; saveGame(); } if (G.tip && G.tip.art) G.tip = null;
  if ((ART.said || (ART.said = new Set())).size < 99 && !ART.said.has(A.name)) { ART.said.add(A.name); FX.text(P.x, P.y - 84, A.name, RUNELIT.str[6]); }
  flashSign(artId()); A.on?.(P.art);
}
/* приём оборван или закончен: всё, что он держал, отпущено */
function leaveArt() { const q = P.art; P.art = null; P.trail3 = null; P.fade = undefined; q?.a.off?.(q); }
function updArt(dt, dir) {
  const q = P.art, a = q.a, t = P.t; if (within(t, a.inv)) P.inv = Math.max(P.inv, .06);
  a.go(t, dt, dir, q); if (P.state !== 'art' || P.art !== q) return;
  (a.hits || []).forEach((h, i) => { if (P.state !== 'art' || t < h.from || t > h.to) return; reap(a, h, q.hit[i]); for (const f of G.foes) if (P.state === 'art' && foeAlive(f) && !q.hit[i].has(f) && slotHit(P, a, h, f)) { q.hit[i].add(f); q.got = 1; land(f, a, h); } });
  if (P.state !== 'art' || P.air) return; const out = q.out ?? a.out;
  if (t >= out) {
    if (P.st > 0 && I.has('light')) { I.take('light'); if (Math.abs(dir) > .3) P.face = Math.sign(dir); strike(0, ATK[a.next] ? a.next : 'atk1'); return; }
    if (I.has('roll') && P.st > 0) { I.take('roll'); dodge(dir); return; } if (I.has('block')) { I.take('block'); ward(dir); return; }
    if (P.st > 0 && I.has('heavy') || I.has('jump') || t >= out + .16 && Math.abs(dir) > .5) { pSet('move'); return; }
  }
  if (t >= (q.dur ?? a.dur)) pSet(I.down.block ? 'block' : 'move');
}
function artPose(t) { const q = P.art; return q ? q.a.pose(t, q) : pose({}); }

/* ---------- мир на миг вязнет, а герой нет ---------- */
/* k — во сколько раз медленнее живут враги, стрелы и всё, что они пустили */
const lull = (t, k) => { const L = G.lull; if (!L || L.t <= 0 || k < L.k || k === L.k && t > L.t) G.lull = { t, k }; };
const lullNow = () => G.lull && G.lull.t > 0 ? G.lull.k : 1;
function stepLull(real) { if (G.lull && (G.lull.t -= real) <= 0) G.lull = null; if (G.dusk && (G.dusk.t += real) >= G.dusk.d) G.dusk = null; }
/* мир гаснет на миг: видны только глаза, огни и раны. d — сколько длится, a — насколько темно */
const duskIt = (d, a, c = '#39424e') => { G.dusk = { t: 0, d, a: G.calm ? a * .5 : a, c }; };
function drawDusk(w, h) { const q = G.dusk, u = q.t / q.d; g.globalAlpha = q.a * Math.min(1, u * 9) * (1 - smooth((u - .55) / .45)); g.fillStyle = q.c; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }

/* ---------- послеобраз: сам герой, каким он был мгновение назад ---------- */
const GHOSTPAL = { steel: ramp('#1a2a33 #3b5b68 #7fa6ae #d6ecea'), ember: ramp('#3a1008 #8a2c10 #e0742a #ffdf9a'), frost: ramp('#0e2436 #2a6788 #74cbea #e8fbff'), ash: ramp('#0b0c0b #1a1c19 #35382f #6f7468'), gold: ramp('#3a2408 #8a5a14 #e8aa3a #fff0b8'), storm: ramp('#161a3a #3f4a9a #93a8ff #f2f5ff'), venom: ramp('#0f2212 #2f5a1e #86b83a #e6f7a0'), blood: ramp('#2a0608 #6a1012 #c2302a #ffb39a') };
G.ghosts = []; const GHOSTBIN = [];
function snapGhost(tone = 'steel', d = .26, k = .62) {
  if (G.calm && G.ghosts.length > 3) return; const T = GHOSTPAL[tone], s = P.buf.d, q = GHOSTBIN.pop() || { cv: document.createElement('canvas'), b: new Buf(P.buf.w, P.buf.h) }, z = q.b.d;
  for (let i = 0; i < s.length; i++) { const c = s[i]; if (!(c >>> 24)) { z[i] = 0; continue; } const L = ((c & 255) * 3 + (c >> 8 & 255) * 6 + (c >> 16 & 255)) / 2550; z[i] = L < .065 ? 0 : T[L < .17 ? 0 : L < .34 ? 1 : L < .6 ? 2 : 3]; }
  Object.assign(q, { x: P.x, y: P.y + (P.lag || 0), F: P.face < 0 ? -1 : 1, rx: P.rx, ry: P.ry, t: 0, d, k, st: 0, seed: Math.random() * 97 | 0 }); q.b.canvas(q.cv); G.ghosts.push(q);
}
/* включить хвост послеобразов на время: каждый n-й кадр */
const trail3 = (d, tone, n = 1, life = .26, k = .62) => { P.trail3 = { t: d, tone, n, i: 0, life, k }; };
function stepGhosts(dt) {
  for (const q of G.ghosts) { q.t += dt; const u = q.t / q.d, st = u > .84 ? 3 : u > .62 ? 2 : u > .38 ? 1 : 0; if (st > q.st) { q.st = st; const w = q.b.w, z = q.b.d, m = st * .27; for (let i = 0; i < z.length; i++) if (z[i] && hash2(i % w >> 1, i / w >> 1, q.seed) < m) z[i] = 0; q.b.canvas(q.cv); } }
  if (G.ghosts.length) G.ghosts = G.ghosts.filter(q => q.t < q.d || (GHOSTBIN.push(q), false));
}
function drawGhosts(SX, SY) {
  for (const q of G.ghosts) { const u = q.t / q.d; g.save(); g.globalAlpha = q.k * (1 - u * u); g.translate(SX(q.x - q.rx * q.F), SY(q.y - q.ry)); g.scale(q.F, 1); g.drawImage(q.cv, 0, 0); g.restore(); }
}
/* после того как герой показан: снять его в хвост */
function trailShot(dt) { if (P.art) P.art.a.shot?.(P.art, dt); const T = P.trail3; if (!T) return; T.t -= dt; if (T.i++ % T.n === 0) snapGhost(T.tone, T.life, T.k); if (T.t <= 0) P.trail3 = null; }

/* ---------- всё, что приём пускает в мир ---------- */
/* запись: d — сколько живёт, step(q, dt), back(q, u, SX, SY, X, Y) — под светом земли, glow(…) — поверх темноты */
G.fx = [];
const putFx = o => { o.t = o.t || 0; G.fx.push(o); return o; };
function stepFx(dt) { for (const q of G.fx) { q.t += dt; if (q.t >= 0) q.step?.(q, dt); } if (G.fx.length) G.fx = G.fx.filter(q => !q.gone && q.t < q.d); }
function drawFx(layer, SX, SY, X, Y) { for (const q of G.fx) if (q.t >= 0 && q[layer]) { q[layer](q, clamp(q.t / q.d, 0, 1), SX, SY, X, Y); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } }

/* рана-полоса: тонкая игла света раскрывается, держится и сходит на нет. a — угол, L — половина длины, w — половина толщины */
const SLASHPAL = { steel: ['#ffffff', '#f3e2c4', '#a88a5a'], ember: ['#fff6d8', '#ffb04a', '#c2441a'], frost: ['#ffffff', '#b8f0ff', '#3f9ac8'], gold: ['#fffdf0', '#ffd975', '#c07a1a'], storm: ['#ffffff', '#cdd8ff', '#5a6cff'], venom: ['#fbffe0', '#b8e05a', '#4a7a1e'], blood: ['#ffe9dc', '#ff6a4a', '#8a1a16'], gore: ['#ff8a6a', '#b8281e', '#4a0c0c'], ash: ['#e8eadf', '#8a8e80', '#33362e'] };
/* o.f — рана едет вместе с тем, кого разрубили */
function slashAt(x, y, a, L, w, pal = 'steel', o = {}) { const q = putFx({ x, y, a, L, w, pal: SLASHPAL[pal], d: .3, glow: drawSlash, seed: Math.random() * 99 | 0, ...o }); if (o.f) { q.dx = x - o.f.x; q.dy = y - o.f.y; q.step = q => { if (!q.f.dead && !q.f.apart) { q.x = q.f.x + q.dx; q.y = q.f.y + q.dy; } }; } return q; }
function drawSlash(q, u, SX, SY) {
  const cs = Math.cos(q.a), sn = Math.sin(q.a), x = SX(q.x), y = SY(q.y), open = easeOut(u / .16), fat = u < .16 ? open : 1 - smooth((u - .3) / .6), a0 = lerp(-1, .55, smooth((u - .42) / .58)), a1 = lerp(-1, 1, open), up = Math.abs(sn) > Math.abs(cs);
  for (const [i, k] of [[2, 1.6], [1, 1], [0, .45]]) {
    if (i === 2 && u > .5 || i === 0 && u > .62) continue; g.fillStyle = q.pal[i]; const W = q.w * k * fat, st = .72;
    for (let s = -q.L; s <= q.L; s += st) { const v = s / q.L; if (v < a0 || v > a1) continue; const h = W * Math.pow(1 - v * v, .8); if (h < .22 && i !== 1) continue; const n = Math.max(1, Math.round(h * 2)), px = x + cs * s, py = y + sn * s; if (up) g.fillRect(Math.round(px - n / 2), Math.round(py), n, 1); else g.fillRect(Math.round(px), Math.round(py - n / 2), 1, n); }
  }
}
/* пыль и угли, которые стягиваются к точке */
function gather(x, y, r, n, pal, life = .34, o = {}) { for (let i = 0; i < n; i++) { const a = rnd(TAU), d = r * rnd(.6, 1.2); part(x + Math.cos(a) * d, y + Math.sin(a) * d * (o.k ?? .6), -Math.cos(a) * d / life, -Math.sin(a) * d * (o.k ?? .6) / life, life * rnd(.7, 1), pick(pal), { g: 0, glow: o.glow ?? true, floor: false, s: o.s || 1 }); } }

/* ---------- звуки приёмов ---------- */
Object.assign(SFX, {
  /* рука легла на руну: короткий низкий гул с призвуком стали */
  artUp: (v, p, a) => { a.o({ w: 'triangle', f: 98, f2: 196, d: .26, a: .03, v: .34 * v, pan: p, echo: .3 }); a.o({ f: 392, f2: 588, d: .2, a: .02, v: .1 * v, pan: p, echo: .4 }); a.n({ f: 900, f2: 3200, d: .2, a: .06, v: .1 * v, q: 2.2, pan: p }); },
});
VARY.artUp = .05; LOUD.artUp = 1.5;
BLEND.art = .06;
/* блик бежит по клинку от рукояти к острию: приём вот-вот сорвётся с места */
function drawGleam3(SX, SY) {
  const q = P.art, u = q && q.gleam; if (!(u > 0) || !P.tip || !P.hand) return; const k = .16 + u * .84, x = SX(P.wx(lerp(P.hand[0], P.tip[0], k))), y = SY(P.wy(lerp(P.hand[1], P.tip[1], k))), r = Math.round(2 + Math.sin(u * Math.PI) * 6);
  g.fillStyle = '#fffbe6'; g.fillRect(x - r, y, r * 2 + 1, 1); g.fillRect(x, y - r, 1, r * 2 + 1); g.fillRect(x - 1, y - 1, 3, 3);
}
