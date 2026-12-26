'use strict';
/* Усыпальница: то, что в ней движется. Лестницы и люки, подъёмник, плита над ямой, каменные двери, валун на лестнице,
   ладья на цепях, секиры, шипы. Роспись залов об этом не знает: всё живёт в updGrave и рисуется поверх. */

const WORKS = {}, made = (k, f) => WORKS[k] || (WORKS[k] = inTone(TOMB.stone, f));
/* рисунок разлетается на собственные куски. (ax, ay) — точка рисунка, которая стоит в (x, y) */
function shatter(b, ax, ay, x, y, mat, n, dir, w, o = {}) { scatter({ K: { mat }, x, y, w: b.w, a: 0 }, shards(b, ax, ay, n, o.grain, Math.abs(x * 7 + y) | 0), dir, w, o); }
const standsAt = (x, h, r = 14, m = 6) => Math.abs(P.x - x) < r && Math.abs(P.y + h) < m && !P.air;
const onScreen = (sx, w, m = 60) => sx > -m && sx < w + m;
const near2 = (x, h, r = 420) => clamp(1 - Math.hypot(P.x - x, (P.y + h) * 1.4) / r, 0, 1);

/* ---------- колодцы между ярусами ---------- */
/* стены шахт: тёсаный камень, в глубине темнее */
const WELLS = [[138, 162, 160, F3], [758, 782, 330, F2], [2438, 2462, 206, TW3], [2540, 2564, 370, F2], [846, 900, 540, F1], [1774, 1838, 146, F3], [1774, 1838, 370, F2]];
function wellArt(b) {
  const r = HUE.carve; for (const [a, z, h0, h1] of WELLS) for (let x = a; x < z; x++) for (let h = h0; h < h1; h++) {
    const y = WORLD_UP - 1 - h; if (b.get(x, y)) continue; const row = Math.floor(h / 13), jt = h % 13 === 0 || (x - a + row * 11) % 19 === 0, e = Math.min(x - a, z - 1 - x), t = (h1 - h) / (h1 - h0);
    b.set(x, y, mix(r[jt ? 0 : e < 2 ? (x < a + 2 ? 1 : 3) : 2 - (hash2(Math.floor((x - a + row * 11) / 19), row, 4) > .6 ? 1 : 0)], TOMB.deep, .24 + .42 * Math.sin(Math.PI * Math.min(1, t * 1.1))));
  }
}

/* ---------- лестницы и люки ---------- */
function ladArt(l) {
  const H = l.h1 - l.h0; return made('lad' + l.id, () => {
    const b = new Buf(27, H + 6), y0 = H + 4; if (l.k === 'chain') { const m = HUE.iron; for (let k = 1; k * RUNG < H + 2; k++) { const y = y0 - k * RUNG; b.rect(5, y, 17, 3, m[2]); b.rect(5, y, 17, 1, m[5]); b.rect(5, y + 2, 17, 1, m[1]); } for (const x of [5, 21]) linkUp(b, x, 0, y0); for (let k = 1; k * RUNG < H + 2; k++) for (const x of [4, 20]) { b.rect(x, y0 - k * RUNG - 1, 3, 5, m[3]); b.rect(x, y0 - k * RUNG - 1, 3, 1, m[5]); } return b.outline(EDGE).canvas(); }
    const w = HUE.wood; for (let k = 1; k * RUNG < H - 3; k++) { const y = y0 - k * RUNG, d = hash2(k, l.x, 3); b.rect(5, y, 17, 3, (x, py) => w[clamp((py === y ? 6 : py === y + 2 ? 2 : 4) - (d > .7 ? 1 : 0), 0, 7)]); if (d > .86) b.rect(12, y, 2, 1, w[3]); } pole(b, 3, 4, y0, 4); pole(b, 20, 4, y0, 4);
    for (let k = 1; k * RUNG < H - 3; k++) if (k % 2) for (const x of [2, 19]) { const y = y0 - k * RUNG; b.rect(x, y - 1, 6, 1, hex('#b59c66')); b.rect(x, y, 6, 1, hex('#8a7448')); b.rect(x, y + 1, 6, 1, hex('#b59c66')); b.rect(x, y + 2, 6, 1, hex('#5c4a2c')); } return b.outline(EDGE).canvas();
  });
}
const lidArt = () => made('lid', () => { const b = new Buf(30, 8), w = HUE.wood, m = HUE.iron; b.rect(1, 1, 27, 5, (x, y) => w[clamp((y === 1 ? 6 : y === 5 ? 1 : 4) - (vnoise(x / 6, y, 4) > .7 ? 1 : 0), 0, 7)]); for (const x of [3, 21]) { b.rect(x, 1, 4, 5, m[2]); b.rect(x, 1, 4, 1, m[5]); b.set(x + 1, 3, m[5]); } b.rect(13, 0, 4, 1, m[4]); b.rect(12, 1, 1, 1, m[4]); b.rect(17, 1, 1, 1, m[4]); return b.outline(EDGE).canvas(); });
/* крышка поднимается, когда к ней подлезли снизу или спускаются сверху, и сама ложится обратно */
function updLids(dt) {
  for (const l of LADDERS) {
    if (l.k === 'chain' || l.off) continue; const q = P.lad, mine = q && q.l === l, H = l.h1 - l.h0, open = mine && (P.state === 'ladder' && q.c > H - 66 || P.state === 'climb' || Math.abs(P.y + l.h1) < 4 && Math.abs(P.x - l.x) < 15 && P.t < .3); l.lid ??= 0; const was = l.lid;
    if (open) l.lid = Math.min(1, l.lid + dt * 5.5); else if (l.lid > 0) { l.fallV = (l.fallV || 0) + dt * 14; l.lid = Math.max(0, l.lid - l.fallV * dt); if (!l.lid) { snd('thunk', l.x, .8); snd('stone', l.x, .25); FX.dust(l.x, 5, 12, 26, -l.h1); } } if (open) { if (!was) snd('creak', l.x, .8); l.fallV = 0; }
  }
}
function drawLadders(X, Y, w, h) {
  for (const l of LADDERS) { if (l.off) continue; const x = X(l.x), y = Y(-l.h1), H = l.h1 - l.h0; if (!onScreen(x, w) || y > h + 40 || y + H < -40) continue; const c = ladArt(l); g.drawImage(c, x - 13, y - 4); }
}
function drawLids(X, Y, w) {
  for (const l of LADDERS) { if (l.k === 'chain' || l.off) continue; const x = X(l.x), y = Y(-l.h1); if (!onScreen(x, w)) continue; g.save(); g.translate(x - 14, y + 3); g.rotate(-smooth(l.lid || 0) * 1.86); g.drawImage(lidArt(), 0, -4); g.restore(); }
}

/* ---------- подъёмник ---------- */
/* клеть на двух цепях ходит между тремя ярусами, навстречу ей ползёт каменный противовес */
const HOIST = { x0: 1776, x1: 1836, mid: 1806, h: F4 + 3, to: F4 + 3, v: 0, dir: 1, tick: 0, flap: [0, 0], lev: [0, 0, 0] }, HSTOP = [F4 + 3, F3, F2], LEVERX = 1764;
const liftAt = () => Math.abs(HOIST.to - HOIST.h) < .6 ? HSTOP.findIndex(h => Math.abs(h - HOIST.h) < 1) : -1, aboard = () => !P.air && P.state !== 'ladder' && P.x > HOIST.x0 && P.x < HOIST.x1 && Math.abs(P.y + HOIST.h) < 3;
function sendLift(i) { const q = HOIST; if (Math.abs(HSTOP[i] - q.h) < 1) return; q.to = HSTOP[i]; q.dir = Math.sign(q.to - q.h); q.going = true; snd('creak', q.mid, .9); snd('chain', q.mid, .8); }
function pullLever(i) {
  P.face = Math.sign(LEVERX - P.x) || 1; pSet('cast'); later(.34, () => { HOIST.lev[i] = 1; snd('knock', LEVERX, .9); snd('chainTick', LEVERX);
    if (i === 0 && !G.taken.lift) { G.taken.lift = 1; shake(2); snd('chain', LEVERX, 1.2); snd('creak', LEVERX); FX.dust(HOIST.mid, 9, 22, 40, -F4); FX.text(P.x, P.y - 62, 'Подъёмник свободен', C.gold[2]); saveGame(); }
    else if (!G.taken.lift) { snd('no'); FX.text(P.x, P.y - 62, 'Стопор внизу, у озера', C.ember[3]); } else sendLift(i); }); later(.62, () => { if (P.state === 'cast') pSet('move'); });
}
function updLift(dt) {
  const q = HOIST, on = aboard(), d = q.to - q.h; let v = Math.abs(d) > .4 ? Math.sign(d) * Math.min(98, Math.sqrt(300 * Math.abs(d)) + 5) : 0;
  if (v < 0 && P.x > q.x0 - 8 && P.x < q.x1 + 8 && -P.y < q.h - 6 && -P.y > q.h - 56) v = 0; /* под клетью кто-то стоит: ждёт */
  q.v = lerp(q.v, v, 1 - Math.exp(-7 * dt)); const was = q.h; q.h += q.v * dt; if (Math.abs(d) <= .4 || (q.to - q.h) * d < 0) { q.h = q.to; q.v = 0; if (q.going) { q.going = false; snd('slam', q.mid, .4); snd('chainTick', q.mid); shake(1.2); FX.dust(q.mid, 7, 26, 30, -q.h); if (q.h > F4 + 9 && q.h < F2 - 9) q.dir = 1; else q.dir = q.h > F3 ? -1 : 1; } }
  if (on) P.y = -q.h; if (Math.floor(was / 11) !== Math.floor(q.h / 11)) snd('chainTick', q.mid, .3 + .2 * near2(q.mid, q.h, 300));
  /* створки в полу разъезжаются, пропуская клеть */
  [['flap3', F3], ['flap2', F2]].forEach(([id, h], i) => { const l = ledge(id), open = q.h > h - 74 && q.h < h + 9; q.flap[i] = clamp(q.flap[i] + (open ? dt * 3.4 : -dt * 2.6), 0, 1); if (l) l.off = q.flap[i] > .3; });
  for (let i = 0; i < 3; i++) q.lev[i] = Math.max(0, q.lev[i] - dt * .9);
}
function liftPrompt() {
  if (aboard()) { const i = liftAt(); if (i < 0) return null; if (!G.taken.lift) return null; return { s: i ? 'Вниз' : 'Наверх', x: HOIST.mid, up: true, down: true, run: (d = 0) => sendLift(i !== 1 ? 1 : d > 0 ? 2 : 0), alt: i === 1 ? 'Наверх' : '' }; }
  for (let i = 0; i < 3; i++) if (standsAt(LEVERX - 4, i ? HSTOP[i] : F4, 14)) { if (liftAt() === i && G.taken.lift) return null; return { s: G.taken.lift ? 'Позвать подъёмник' : i ? 'Дёрнуть рычаг' : 'Снять стопор', x: LEVERX, run: () => pullLever(i) }; } return null;
}
const cageArt = () => made('cage', () => {
  const b = new Buf(74, 78), w = HUE.wood, m = HUE.iron, y0 = 66; /* задние перила крест-накрест, стойки, верхний брус с проушинами */
  strut(b, [10, y0 - 3, 36, y0 - 21], 2); strut(b, [36, y0 - 3, 10, y0 - 21], 2); strut(b, [38, y0 - 3, 64, y0 - 21], 2); strut(b, [64, y0 - 3, 38, y0 - 21], 2); board(b, 8, y0 - 24, 58, 4, 4, 5); pole(b, 7, 8, y0, 5); pole(b, 62, 8, y0, 5); strut(b, [12, 24, 22, 11], 3); strut(b, [61, 24, 51, 11], 3); board(b, 3, 5, 68, 7, 5, 7);
  for (const x of [6, 61]) { b.rect(x, 4, 7, 9, m[2]); b.rect(x, 4, 7, 1, m[5]); b.set(x + 3, 8, m[5]); bind(b, x, 40, 7); } for (const x of [28, 46]) { b.ellipse(x, 3, 3.4, 3.4, m[3]); b.ellipse(x, 3, 1.4, 1.4, 0); b.set(x - 2, 1, m[5]); }
  /* настил */
  for (let i = 0; i < 6; i++) { const x = 7 + i * 10; b.rect(x, y0, 10, 5, (px, py) => w[clamp((py === y0 ? 7 : py === y0 + 4 ? 2 : 4 + (hash2(i, 1, 9) > .5 ? 1 : 0)) - (px === x + 9 ? 3 : 0), 0, 7)]); } b.rect(5, y0 + 5, 64, 3, m[2]); b.rect(5, y0 + 5, 64, 1, m[4]); for (let x = 9; x < 68; x += 9) b.set(x, y0 + 6, m[5]); for (const x of [12, 33, 54]) { b.rect(x, y0 + 8, 8, 3, w[3]); b.rect(x, y0 + 8, 8, 1, w[4]); } return b.outline(EDGE).canvas();
});
const weightArt = () => made('weight', () => { const b = new Buf(18, 40), r = HUE.carve; b.rect(3, 6, 12, 32, wash(r, 4, 7, 9, 3)); b.rect(3, 6, 12, 1, r[7]); b.rect(14, 6, 1, 32, r[6]); b.rect(3, 37, 12, 1, r[1]); b.rect(3, 6, 1, 32, r[2]); for (const y of [12, 30]) { b.rect(2, y, 14, 3, HUE.iron[2]); b.rect(2, y, 14, 1, HUE.iron[5]); } rune9(b, 9, 19, 4, r[7]); rune9(b, 8, 19, 4, r[0]); b.ellipse(9, 4, 3, 3, HUE.iron[3]); b.ellipse(9, 4, 1.2, 1.2, 0); return b.outline(EDGE).canvas(); });
const chainArt = () => made('chain', () => { const b = new Buf(5, 420); linkUp(b, 2, 0, 420); return b.canvas(); });
/* цепь по прямой между двумя точками экрана */
function chainTo(x0, y0, x1, y1, a = 1) { const L = Math.hypot(x1 - x0, y1 - y0); if (L < 2) return; g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2); g.globalAlpha = a; for (let l = 0; l < L; l += 420) { const n = Math.min(420, L - l); g.drawImage(chainArt(), 0, 0, 5, n, -2.5, l, 5, n); } g.globalAlpha = 1; g.restore(); }
const flapArt = () => made('flap', () => { const b = new Buf(36, 9), w = HUE.wood, m = HUE.iron; b.rect(1, 1, 33, 6, (x, y) => w[clamp((y === 1 ? 6 : y === 6 ? 1 : 4) - ((x - 1) % 11 === 10 ? 2 : 0), 0, 7)]); b.rect(29, 1, 5, 6, m[2]); b.rect(29, 1, 5, 1, m[5]); b.rect(3, 1, 3, 6, m[2]); b.rect(3, 1, 3, 1, m[4]); return b.outline(EDGE).canvas(); });
const pulleyArt = () => made('pulley', () => { const b = new Buf(25, 25), m = HUE.iron; b.ellipse(12, 12, 11, 11, m[1]); b.ellipse(12, 12, 9.6, 9.6, m[3]); b.ellipse(12, 12, 7.6, 7.6, m[1]); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; b.path([12, 12, 12 + Math.cos(a) * 8, 12 + Math.sin(a) * 8], m[4], 2); } b.ellipse(12, 12, 3, 3, m[4]); b.set(12, 12, m[0]); return b.outline(EDGE).canvas(); });
const leverArt = () => made('lever', () => { const b = new Buf(9, 30), w = HUE.wood, m = HUE.iron; b.rect(3, 6, 3, 20, m[2]); b.rect(4, 6, 1, 20, m[4]); b.rect(2, 1, 5, 8, w[4]); b.rect(2, 1, 5, 1, w[7]); b.rect(6, 1, 1, 8, w[6]); b.rect(2, 8, 5, 1, w[1]); return b.outline(EDGE).canvas(); });
function drawLift(X, Y, SX, SY, w) {
  const q = HOIST, x = SX(q.mid), y = SY(-q.h), top = SY(-(F2 + 114)); if (!onScreen(x, w, 90)) return;
  /* цепи, шкивы и противовес */
  const turn = q.h / 11; for (const [px, d] of [[q.mid - 9, 1], [q.mid + 24, -1]]) { g.save(); g.translate(SX(px), SY(-(F2 + 118))); g.rotate(turn * d); g.drawImage(pulleyArt(), -12.5, -12.5); g.restore(); } const wh = F2 + 84 - (q.h - F4) * .98; chainTo(SX(q.mid + 24), top, SX(q.mid + 24), SY(-wh - 34)); g.drawImage(weightArt(), SX(q.mid + 24) - 9, SY(-wh) - 38);
  for (const d of [-9, 9]) chainTo(x + d, top, x + d, y - 64); g.drawImage(cageArt(), x - 37, y - 66);
  /* створки уходят в пазы под пол: их закрывает сама порода */
  [[F3, 0], [F2, 1]].forEach(([h, i]) => { const s = smooth(q.flap[i]) * 33, yy = SY(-h) - 1; if (s > 32.6) return; g.drawImage(flapArt(), SX(1773 - s), yy); g.save(); g.translate(SX(1839 + s), yy); g.scale(-1, 1); g.drawImage(flapArt(), 0, 0); g.restore(); });
  /* рычаги на стойке шахты */
  HSTOP.forEach((h, i) => { const hh = i ? h : F4, lx = X(1777), ly = Y(-hh) - 24; g.fillStyle = css(HUE.iron[2]); g.fillRect(lx - 4, ly - 6, 8, 13); g.fillStyle = css(HUE.iron[4]); g.fillRect(lx - 4, ly - 6, 8, 1); g.fillRect(lx + 2, ly - 4, 1, 9); const k = q.lev[i], free = G.taken.lift || i; g.save(); g.translate(lx, ly); g.rotate(-1.05 + (free ? 0 : .5) - Math.sin(Math.min(1, k * 1.4) * Math.PI) * .9); g.drawImage(leverArt(), -4.5, -27); g.restore(); });
}

/* ---------- плита, под которой пусто ---------- */
const HOLE = { x0: 846, x1: 900, mid: 873, warn: 0 };
const slabArt = () => made('slab', () => { const b = new Buf(60, 24), r = HUE.carve; for (let x = 0; x < 54; x++) { const t = 13 + Math.round(vnoise(x / 6, 1, 5) * 5 - (Math.min(x, 53 - x) < 4 ? 2 : 0)); for (let j = 0; j < t; j++) b.set(x + 3, 2 + j, r[clamp((j === 0 ? 7 : j === 1 ? 6 : j > t - 2 ? 1 : j > 8 ? 3 : 4) + (vnoise(x / 9, j / 4, 7) > .7 ? 1 : 0), 0, 7)]); }
  for (const p of [[30, 2, 27, 6, 32, 10, 29, 17], [27, 6, 17, 8, 12, 13], [32, 10, 42, 8, 49, 12], [17, 8, 13, 2], [42, 8, 46, 2]]) { b.path(p.map((v, i) => i % 2 ? v : v + 1), r[6]); b.path(p, r[0]); } return b; });
const stubArt = () => made('stub', () => { const b = new Buf(12, 20), r = HUE.carve; for (let x = 0; x < 8; x++) { const t = Math.round((8 - x) * 1.7 + vnoise(x / 2, 1, 3) * 4); for (let j = 0; j < t; j++) b.set(x + 1, 2 + j, r[j === 0 ? 7 : j === 1 ? 6 : j > t - 2 ? 1 : 4]); } return b.outline(EDGE).canvas(); });
const rubbleArt = (seed, w, h) => made('rub' + seed, () => { const b = new Buf(w + 8, h + 8), R = rng(seed); const n = Math.round(w / 9); for (let row = 1; row >= 0; row--) for (let i = 0; i < n - row * 2; i++) { const u = (i + .5) / (n - row * 2) * 2 - 1, s = R.range(.8, 1.15) * h * (row ? .6 : .52) * (1 - Math.abs(u) * .3); boulderOf(b, w / 2 + 4 + u * w * (row ? .3 : .46) + R.range(-2, 2), h + 5 - row * h * .3, s * 1.5, s, seed + i + row * 20, { r: TOMB.stone, moss: 0, n: 5 }); } return b.outline(EDGE).canvas(); });
function breakSlab(dir = 1) {
  if (G.taken.slab) return; G.taken.slab = 1; const l = ledge('crack'); if (l) l.off = true; shatter(slabArt(), 30, 2, HOLE.mid, -F1, 'stone', 15, 0, 1.4); snd('rubble', HOLE.mid, 1.2); snd('slam', HOLE.mid); snd('crack', HOLE.mid); shake(6); kick(0, 9); freeze(.07); FX.stone(HOLE.mid, -F1, 16, 130); for (const x of [856, 873, 890]) FX.dust(x, 9, 9, 60, -F1); lamp(HOLE.mid, -F1, 70, '#ffc46a', .14); buzz('big');
  for (const f of G.foes) if (!f.dead && f.x > HOLE.x0 && f.x < HOLE.x1 && Math.abs(f.y + F1) < 8) { f.ledge = floorFor(f.x, F1 - 4); f.alt = F1 - F2; f.vz = 0; f.lift = -f.alt; f.fell(dir, 20, 10); f.drop = 60; f.side(); }
  if (P.x > HOLE.x0 - 2 && P.x < HOLE.x1 + 2 && Math.abs(P.y + F1) < 30) { pSet('jump'); P.t = .3; P.air = true; P.vy = 60; P.vx *= .2; P.x = clamp(P.x, HOLE.x0 + 9, HOLE.x1 - 9); P.slashed = true; P.left = P.skip = null; P.leapV = 40; } saveGame();
}
function updSlab(dt) {
  if (G.taken.slab) return; const on = !P.air && P.x > HOLE.x0 + 3 && P.x < HOLE.x1 - 3 && Math.abs(P.y + F1) < 4; if (on && Math.abs(P.vx) > 20 && Math.random() < dt * 9) { part(P.x + rnd(-8, 8), -F1 + rnd(14, 18), 0, 10, 1.3, pick(C.dust), { g: 300, floor: false }); }
  if (on && !HOLE.warn) { HOLE.warn = 1; snd('crack', HOLE.mid, .5); FX.text(P.x, P.y - 60, 'Под плитой гулко', C.gold[2]); FX.dust(P.x, 4, 14, 20, -F1); }
}

/* ---------- каменная дверь под головой змея и трещина в кладке ---------- */
const gateArt = () => made('gate', () => { const b = new Buf(26, 156), r = HUE.carve; b.rect(5, 2, 15, 152, wash(r, 3, 9, 15, 11)); b.rect(5, 2, 1, 152, r[6]); b.rect(6, 2, 1, 152, r[5]); b.rect(18, 2, 2, 152, r[1]); for (const y of [30, 84, 126]) { b.rect(4, y, 17, 5, HUE.iron[2]); b.rect(4, y, 17, 1, HUE.iron[5]); b.rect(4, y + 4, 17, 1, HUE.iron[0]); for (const x of [7, 15]) b.set(x, y + 2, HUE.iron[5]); } for (let i = 0; i < 6; i++) { const y = 42 + i * 14; if (y > 78 && y < 92) continue; rune9(b, 13, y, i * 5 % 9, r[6]); rune9(b, 12, y, i * 5 % 9, r[0]); }
  for (const p of [[6, 118, 12, 122, 9, 134, 15, 140, 12, 153], [12, 122, 18, 116], [15, 140, 19, 137], [9, 134, 5, 138]]) { b.path(p.map((v, i) => i % 2 ? v : v + 1), r[6]); b.path(p, r[0]); } return b; });
const crackArt = () => made('crackw', () => { const b = new Buf(26, 84), r = HUE.carve; for (let y = 0; y < 78; y++) for (let x = 0; x < 16; x++) { const row = Math.floor(y / 14), ry = y % 14, W2 = row & 1 ? 20 : 13, q = hash2(row, x < W2 ? 1 : 2, 36); b.set(x + 5, y + 3, r[x === 0 ? 5 : x === 15 ? 1 : ry === 13 || x === W2 ? 0 : clamp(3 + (q > .66 ? 1 : q < .3 ? -1 : 0) + (ry === 0 ? 1 : 0), 0, 7)]); }
  const gold = hex('#e8b85a'); for (const p of [[14, 4, 11, 16, 16, 28, 10, 42, 14, 56, 9, 68, 13, 79], [16, 28, 20, 33], [10, 42, 6, 46], [14, 56, 19, 61], [11, 16, 6, 12]]) { b.path(p.map((v, i) => i % 2 ? v : v + 1), r[6]); b.path(p, r[0]); } for (const [x, y, h] of [[14, 30, 7], [11, 44, 5], [12, 62, 6]]) b.rect(x, y, 1, h, gold); return b; });
const DOORS = { fall: { hp: 9, x: 1643, sh: 0 }, crack: { hp: 3, x: 698, sh: 0 } };
function breakGate(dir = 1) {
  if (G.taken.fall) return; G.taken.fall = 1; const q = wallBy('fall'); if (q) q.off = true; refence(); shatter(gateArt(), 13, 154, 1643, -F2, 'stone', 26, dir, 2.2); snd('rubble', 1643, 1.3); snd('slam', 1643, 1.2); snd('crack', 1643); shake(8); kick(dir * 5, 4); for (let i = 0; i < 6; i++) FX.dust(1643 + rnd(-10, 26), 9, 12, 80, -F2 - rnd(0, 50)); FX.stone(1643, -F2 - 20, 18, 170); lamp(1643, -F2 - 30, 110, '#ffd9a0', .2); saveGame();
}
function breakCrack(dir) { if (G.taken.crackw) return; G.taken.crackw = 1; const q = wallBy('crack'); if (q) q.off = true; refence(); shatter(crackArt(), 13, 81, 698, -F2, 'stone', 18, dir, 1.6); snd('rubble', 698, 1.2); snd('crack', 698); shake(5); kick(dir * 4, 2); for (let i = 0; i < 4; i++) FX.dust(698, 9, 12, 70, -F2 - rnd(0, 40)); lamp(690, -F2 - 30, 120, '#ffd27a', .4); snd('win', 698, .4); FX.text(P.x, P.y - 62, 'Сокровищница ярла', C.gold[2]); saveGame(); }
/* удар по двери, стене или плите. Лёгкий только крошит, тяжёлый ломает */
function hitDoor(id, dir, w, o) {
  const d = DOORS[id], dmg = o.blast ? 3 : o.plunge || w >= 1.5 ? 2 : 1; d.hp -= id === 'fall' && dmg < 2 ? 0 : dmg; d.sh = .24; const y = -F2 - 22; crumbs(d.x - dir * 8, y, 'stone', 6 + dmg * 3, -dir, .8); snd('stone', d.x, .9); if (dmg > 1) { snd('rubble', d.x, .5); shake(1.6); FX.dust(d.x, 6, 8, 40, -F2); }
  if (d.hp <= 0) (id === 'fall' ? breakGate : breakCrack)(dir); else if (id === 'fall' && !d.said) { d.said = 1; FX.text(P.x, P.y - 62, 'Тут нужен таран', C.ember[3]); } return 1;
}

/* ---------- валун ---------- */
/* наступил змею на хвост — глаз загорелся, со сводчатой полки сорвался камень. Он и выбьет дверь внизу */
const BALL0 = { x: 1064, h: F1 + 84 + 19 }, ROLLER = { s: 'set', t: 0, x: BALL0.x, y: -BALL0.h, vx: 0, vy: 0, a: 0, r: 19, plate: 0, eye: 0, dust: 0, seen: null }, PLATEX = 1122;
/* каменный шар в поясе узлов. Свет всегда сверху справа, крутится только резьба */
function ballArt(i) {
  return made('ball' + i, () => { const n = 44, c = 21.5, R0 = 19, b = new Buf(n, n), r = HUE.carve, an = i / 64 * TAU, C0 = Math.cos(an), S0 = Math.sin(an); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = x - c, dy = y - c, d = Math.hypot(dx, dy); if (d > R0 + .3) continue; const nz = Math.sqrt(Math.max(0, 1 - d * d / R0 / R0)), li = (dx * .5 - dy * .78) / R0 + nz * .45, u = dx * C0 + dy * S0, v = -dx * S0 + dy * C0, ph = Math.atan2(v, u), q = facet(u + 90, v + 90, 13, 11, 71); let k = 2.5 + li * 2.7 + (q.id - .5) * 1.1; if (q.e < .08) k -= 1.1;
    if (Math.abs(d - 13.4) < .8 || Math.abs(d - 7.2) < .7) k -= 2; else if (d > 7.6 && d < 13) { const z = (ph / TAU * 9 % 1 + 1) % 1, m = (d - 10.3) / 2.7; if (Math.abs(m - Math.sin(z * TAU) * .8) < .28 || Math.abs(m + Math.sin(z * TAU) * .8) < .28) k += 1.5; else k -= .9; } if (d < 4) { k += .8; if (Math.abs(u) < .8 || Math.abs(v) < .8) k -= 2.4; } if (vnoise(u / 3 + 40, v / 3 + 40, 5) > .84) k -= 1.4; if (d > R0 - 1) k -= .6; b.set(x, y, r[clamp(Math.round(k), 0, 7)]); } return b.outline(EDGE).canvas(); });
}
const ballBuf = () => made('ballb', () => { const b = new Buf(44, 44), r = HUE.carve; for (let y = 0; y < 44; y++) for (let x = 0; x < 44; x++) if (Math.hypot(x - 21.5, y - 21.5) < 19) b.set(x, y, r[clamp(3 + ((x - y) / 22 + 1) * 1.4 | 0, 0, 7)]); return b; });
function resetRoller() { Object.assign(ROLLER, { s: G.taken.fall ? 'gone' : 'set', t: 0, x: BALL0.x, y: -BALL0.h, vx: 0, vy: 0, a: 0, plate: G.taken.fall ? 1 : 0, eye: 0, seen: null, hit: false }); }
function updRoller(dt) {
  const q = ROLLER, e0 = q.eye, by = Math.abs(P.x - SNAKE.gx) < 170; q.t += dt; q.eye = clamp(q.eye + (q.s === 'armed' || q.s === 'drop' || q.s === 'roll' ? dt * 5 : by ? -dt * 1.1 : 0), 0, 1); /* пасть закрывается, только когда на неё посмотрели */
  if (by && (e0 === 1 && q.eye < 1 || e0 > 0 && q.eye === 0)) { snd('stone', SNAKE.gx, q.eye ? .7 : 1); FX.dust(SNAKE.gx - 26, 6, 6, 20, SNAKE.gy + 16); } if (q.s === 'gone') return;
  if (q.s === 'set') { if (!P.air && Math.abs(P.x - PLATEX) < 9 && Math.abs(P.y + WAY1B.tread(PLATEX)) < 9 && P.state !== 'die') { q.s = 'armed'; q.t = 0; snd('knock', PLATEX, 1.2); snd('stone', PLATEX); shake(1.4); FX.dust(PLATEX, 6, 8, 26, -WAY1B.tread(PLATEX)); G.seen.snake = 1; } return; }
  q.plate = Math.min(1, q.plate + dt * 9); if (q.s === 'armed') { q.x = BALL0.x + Math.sin(q.t * 60) * .5; if (Math.random() < dt * 30) part(q.x + rnd(-20, 20), q.y + 18, 0, 20, .8, pick(C.dust), { g: 300, floor: false }); if (q.t > .5) { q.s = 'drop'; q.t = 0; q.vx = 42; snd('rumble', q.x, 1.2); FX.text(P.x, P.y - 64, 'Камень помнит дорогу', C.ember[3]); } return; }
  const R0 = q.r, x0 = q.x; q.x += q.vx * dt; q.a += (q.x - x0) / R0;
  if (q.s === 'drop') { if (q.x < BALL0.x + 29) q.vx += 90 * dt; else { q.vy += 1000 * dt; q.y += q.vy * dt; const f = -WAY1B.at(q.x) - R0; if (q.y >= f) { q.y = f; if (q.vy > 160) { q.vy *= -.28; shake(5); kick(0, 6); snd('slam', q.x, 1.2); snd('stompB', q.x); FX.dust(q.x, 16, 16, 90, q.y + R0); FX.stone(q.x, q.y + R0, 10, 120); } else { q.s = 'roll'; q.vy = 0; q.t = 0; } q.vx = Math.max(q.vx, 90); } } }
  else { q.vx = Math.min(214, q.vx + 230 * dt * (q.x < 1578 ? 1 : 0)); q.y = -WAY1B.at(q.x) - R0; q.dust += Math.abs(q.vx) * dt; if (q.dust > 15) { q.dust = 0; FX.dust(q.x - 8, 3, 8, 40, q.y + R0); if (Math.random() < .5) FX.stone(q.x, q.y + R0, 2, 70); } if (Math.floor(q.t / .16) !== Math.floor((q.t - dt) / .16)) { snd('stone', q.x, .55 + .4 * near2(q.x, -q.y)); shake(1.4 * near2(q.x, -q.y, 500)); } if (Math.floor(q.t / .8) !== Math.floor((q.t - dt) / .8)) snd('rumble', q.x, .5); }
  /* кого задел — того и смял */
  if (!q.hit && Math.abs(P.x - q.x) < R0 + 5 && P.y > q.y - 9 && P.y - 40 < q.y + R0) { const r = strikePlayer({ dmg: 44, stam: 90, x: q.x - 12, push: 280, unblock: true, fell: true, cut: 0 }); if (r !== 'none' && r !== 'dodge') { q.hit = true; snd('crunch', q.x); } }
  for (const f of G.foes) if (!f.dead && Math.abs(f.x - q.x) < R0 + 6 && Math.abs(f.y - q.y - R0) < 26) { f.hp = 0; f.die({ dir: 1, w: 2.4, crit: true }); f.bar = 0; shout(f, 'Раздавлен!', C.gold[2]); snd('crunch', f.x, 1.2); FX.gash(f.x, f.y - 14, 1, 10, f.gore, 2); }
  q.seen ??= new Set(); smite(q.x - R0, q.x + R0, q.y - R0, q.y + R0, 1, 3, q.seen, { roll: true }); if (q.x + R0 >= 1637) { q.s = 'gone'; q.x = 1620; breakGate(1); shatter(ballBuf(), 21, 21, q.x, q.y, 'stone', 12, -1, 1.2); FX.stone(q.x, q.y, 14, 180); snd('stompB', q.x, 1.3); }
}
const plateArt = () => made('plate', () => { const b = new Buf(22, 9), r = HUE.carve; b.rect(2, 1, 17, 5, wash(r, 5, 9, 4, 3)); b.rect(2, 1, 17, 1, r[7]); b.rect(2, 5, 17, 1, r[1]); b.path([5, 3, 8, 2, 11, 4, 14, 2, 16, 3], r[1]); return b.outline(EDGE).canvas(); });
function drawRoller(X, Y, SX, SY, w) {
  const q = ROLLER, px = X(PLATEX); if (onScreen(px, w)) g.drawImage(plateArt(), px - 11, Y(-WAY1B.tread(PLATEX)) - 4 + Math.round(q.plate * 3));
  drawSnake(X, Y, w, smooth(q.eye), q.eye); if (WYRM_EYE && q.eye > .02 && onScreen(X(WYRM_EYE[0]), w)) addLight(WYRM_EYE[0], WYRM_EYE[1], 72, '#ff4a2a', q.eye * (.9 + Math.sin(G.t * 30) * .1), .5);
  if (q.s === 'gone') return; const x = SX(q.x), y = SY(q.y); if (!onScreen(x, w)) return; const i = ((Math.round(q.a / TAU * 64) % 64) + 64) % 64; if (q.s === 'roll') { g.globalAlpha = .35; g.fillStyle = '#05070a'; g.fillRect(x - 15, y + 19, 30, 2); g.globalAlpha = 1; } g.drawImage(ballArt(i), x - 22, y - 22);
}

/* ---------- ладья на цепях ---------- */
const HULK = { mid: 2139, L: 203, h: F2, a: 0, va: 0, v: 0, s: 'hang', t: 0, ch: [] }, CHAINS = [[1978, 1964], [2060, 2052], [2218, 2226], [2300, 2314]];
const hulkDeck = x => HULK.h - (x - HULK.mid) * Math.tan(HULK.a), hulkAt = x => { const q = HULK, e = 1936, z = 2342; if (q.s === 'fall') return hulkDeck(clamp(x, e, z)); return x < e ? lerp(F2, hulkDeck(e), smooth((x - 1892) / 44)) : x > z ? lerp(hulkDeck(z), F2, smooth((x - z) / 44)) : hulkDeck(x); };
const HWOOD = ramp('#0e0f10 #1b1b1a #2c2a27 #413c35 #5a5347 #766c5a #94886f #b6a98a');
const HULKX = 250, hulkArt = (bare = 0) => made('hulk' + bare, () => {
  const W1 = 532, bs = 214, b = new Buf(W1, 226), X = HULKX, r = HWOOD; /* обломок мачты с обрывками снастей */
  if (!bare) { b.rect(X - 46, bs - 84, 10, 46, (x, y) => y < bs - 84 + vnoise(x / 2, 1, 3) * 13 ? 0 : r[x < X - 44 ? 2 : x > X - 39 ? 6 : 4]); bind(b, X - 47, bs - 62, 12); b.path([X - 41, bs - 64, X - 92, bs - 46], hex('#6f5f40')); b.path([X - 41, bs - 64, X + 12, bs - 45], hex('#6f5f40')); b.path([X - 38, bs - 66, X - 29, bs - 54, X - 31, bs - 44], hex('#8a7448')); }
  const S = drakkar(b, X, bs, r, { L: HULK.L - 7, H: 42, dir: 1, s: 1.2, up: 92, planks: 7, seed: 17, pow: 4, eye: hex('#d8d4b0') });
  /* щиты по борту, люки для вёсел, прогнившие доски */
  const p4 = [PAINT.red, PAINT.black, PAINT.ochre, PAINT.blue]; for (let i = 0; i < 15; i++) { const u = lerp(-.74, .74, i / 14), [x] = S.at(u); if ([3, 8, 9, 12].includes(i)) { b.ellipse(x, bs - 30, 3, 3, r[0]); b.ellipse(x + 1, bs - 30, 2, 2, r[1]); continue; } wallShield(b, Math.round(x), bs - 30, 9, p4[i % 4], i & 1 ? PAINT.bone : p4[(i + 2) % 4], i); }
  for (const [a, l, y] of [[-96, 22, 15], [44, 30, 11], [118, 17, 21]]) { b.rect(X + a, bs - y, l, 5, r[0]); b.rect(X + a, bs - y - 1, l, 1, r[5]); } if (!bare) for (let i = 0; i < 22; i++) { const x = X - 130 + hash2(i, 1, 4) * 260 | 0, l = 5 + hash2(i, 2, 4) * 22; for (let j = 0; j < l; j++) b.set(x + (j > l * .6 ? 1 : 0), bs + j + 1, j < 3 ? HUE.moss[2] : r[3]); }
  /* мостки по верху борта: по ним и идти */
  for (let x = X - 203; x < X + 203;) { const l = Math.min(X + 203 - x, 15 + (hash2(x, 3, 8) * 13 | 0)), k = hash2(x, 5, 8) > .6 ? 1 : 0; b.rect(x, bs - 44, l, 4, r[5 + k]); b.rect(x, bs - 44, l, 1, r[7]); b.rect(x, bs - 41, l, 1, r[2]); b.rect(x + l - 1, bs - 44, 1, 4, r[1]); b.set(x + 2, bs - 42, r[1]); x += l; } b.rect(X - 203, bs - 40, 406, 2, r[0]);
  for (const [, x] of CHAINS) { const q = X + x - HULK.mid; b.rect(q - 4, bs - 48, 9, 14, HUE.iron[2]); b.rect(q - 4, bs - 48, 9, 1, HUE.iron[5]); b.rect(q + 3, bs - 48, 1, 14, HUE.iron[4]); b.ellipse(q, bs - 50, 4, 4, HUE.iron[3]); b.ellipse(q, bs - 50, 1.8, 1.8, 0); } return calm(b);
}), hulkCv = () => made('hulkc', () => { const b = hulkArt(), q = new Buf(b.w, b.h); q.d.set(b.d); return q.outline(EDGE).canvas(); });
const hulkMid = () => made('hulkm', () => { const b = hulkArt(1), q = new Buf(380, 60); for (let y = 0; y < 60; y++) for (let x = 0; x < 380; x++) q.d[y * 380 + x] = b.d[(y + 168) * b.w + x + HULKX - 190]; return q; });
const gangArt = () => made('gang', () => { const b = new Buf(56, 10), r = HWOOD; for (let i = 0; i < 4; i++) { b.rect(2 + i * 13, 1, 13, 4, (x, y) => r[y === 1 ? 7 : y === 4 ? 2 : 5 - (i & 1)]); b.rect(14 + i * 13, 1, 1, 4, r[1]); } b.rect(2, 5, 52, 2, r[3]); b.rect(2, 6, 52, 1, r[1]); for (const x of [6, 46]) bind(b, x, 1, 5); return b.outline(EDGE).canvas(); });
/* остов внизу: корпус разломился пополам, рёбра и щиты вразброс */
const wreckArt = () => made('wreck', () => {
  const s = hulkArt(1), b = new Buf(540, 250), base = 238, r = HWOOD, M = 256, half = (d) => { const q = new Buf(s.w, s.h); for (let y = 0; y < s.h; y++) { const e = HULKX + (vnoise(y / 9, d + 2, 6) - .5) * 46 + d * 10; for (let x = 0; x < s.w; x++) if ((x - e) * d > 0) q.d[y * s.w + x] = s.d[y * s.w + x]; } return q; }, dark = c => mix(c, TOMB.deep, .16);
  for (let i = -6; i < 7; i++) { const x = M + i * 17, h = 30 + hash2(i, 1, 7) * 34; b.path([x, base, x - 5, base - h * .6, x + 3, base - h], r[1], 5); b.path([x + 1, base, x - 4, base - h * .6, x + 4, base - h], r[4], 2); }
  b.blitRot(half(-1), M - 112, base - 3, HULKX - 108, 214, -.15, 1, 1, dark); b.blitRot(half(1), M + 112, base - 3, HULKX + 108, 214, .17, 1, 1, dark);
  for (const [x, w, h, k] of [[218, 40, 16, 3], [262, 62, 24, 4], [308, 34, 14, 5], [184, 26, 10, 6]]) boulderOf(b, x, base + 2, w, h, k, { r: TOMB.blue, moss: 0, lift: -1.2 }); for (const [x, a] of [[232, -8], [280, 6], [326, -5], [170, 7]]) { b.path([x, base - 2, x + 34, base - 8 + a], r[1], 5); b.path([x, base - 3, x + 34, base - 9 + a], r[5], 2); } for (const [x, c, k] of [[204, PAINT.red, 0], [296, PAINT.ochre, 1], [342, PAINT.blue, 2]]) wallShield(b, x, base - 9, 9, c, PAINT.bone, k);
  for (let i = 0; i < 60; i++) { const x = 236 + Math.sin(i * .5) * 15 + i * .6, y = base - 3 - Math.abs(Math.sin(i * .37)) * 6; b.rect(x, y, 3, 2, HUE.iron[i & 1 ? 4 : 2]); } return calm(b).outline(EDGE).canvas();
});
const onHulk = () => !P.air && P.x > 1893 && P.x < 2385 && Math.abs(P.y + hulkAt(P.x)) < 6;
function resetHulk() { Object.assign(HULK, { h: F2, a: 0, va: 0, v: 0, s: G.taken.ship ? 'gone' : 'hang', t: 0, ch: CHAINS.map(() => ({ cut: 0, l: 0, t: 0 })) }); }
function snapChain(i) { const c = HULK.ch[i]; if (c.cut) return; const [x0, x1] = CHAINS[i], hc = roomById('chasm').hi(x0); c.cut = 1; c.t = 0; c.l = (hc - F2) * lerp(.35, .7, hash2(i, 1, 3)); const y = -hc + c.l; snd('clang', x1, 1.1); snd('chain', x1, 1.2); FX.sparks(x1, y, 1, 16); FX.sparks(x1, y, -1, 12); FX.ring(x1, y, 24, '#ffe2a8', .2); shake(3); kick(0, 4); }
const roomById = id => ROOMS.find(r => r.id === id);
function updHulk(dt) {
  const q = HULK; q.t += dt; for (const c of q.ch) c.t += dt; if (q.s === 'gone') return; const on = onHulk(); let to = Math.sin(G.ft * .74) * .0055 + (on ? clamp((P.x - q.mid) / q.L, -1, 1) * .017 : 0);
  if (q.s === 'hang') { if (on && Math.abs(P.vx) > 20 && Math.floor(P.ph / Math.PI) !== q.cr) { q.cr = Math.floor(P.ph / Math.PI); if (Math.random() < .4) snd('creak', P.x, .4); if (Math.random() < .5) part(P.x + rnd(-6, 6), P.y + 46, 0, 10, 1.4, pick(C.dust), { g: 260, floor: false }); } if (on && P.x > 2044) { q.s = 'groan'; q.t = 0; snapChain(3); snd('timber', P.x); } }
  else if (q.s === 'groan') { to = .078 + Math.sin(q.t * 9) * .012 * Math.exp(-q.t * 2); if (Math.random() < dt * 8) part(P.x + rnd(-90, 90), P.y + 44, 0, 20, 1.4, pick(C.wood || C.dust), { g: 320, s: 2, floor: false }); if (q.t > .85 && !q.ch[1].cut) { snapChain(1); snd('timber', P.x, 1.2); } if (q.t > 1.4) { snapChain(0); snapChain(2); q.s = 'fall'; q.t = 0; q.v = 20; snd('roar', undefined, .3); } }
  if (q.s !== 'fall') { q.va += ((to - q.a) * 34 - q.va * 5) * dt; q.a += q.va * dt; if (on) P.y = -hulkAt(P.x); return; }
  /* падают вместе: палуба уходит из-под ног, но не бросает */
  q.v += 760 * dt; q.h -= q.v * dt; q.a += (Math.sin(q.t * 5) * .05 - q.a) * dt * 4; if (on || P.x > 1893 && P.x < 2385 && !P.air) { P.y = -hulkAt(P.x); P.inv = Math.max(P.inv, .3); P.brink = 1; P.vx *= .9; } if (Math.random() < dt * 40) part(rnd(1940, 2340), -q.h + rnd(-10, 40), rnd(-20, 20), -q.v * .5, rnd(.4, .9), pick(C.dust), { g: 100, s: 2, floor: false }); G.camAt = { h: q.h - q.v * .2 - 10, k: 1 };
  if (q.h <= F4 + 45) { q.h = F4 + 45; q.s = 'gone'; G.camAt = null; G.taken.ship = 1; const l = ledge('ship'); if (l) l.off = true; for (const d of LADDERS) if (d.id === 'chain') d.off = false; shake(10); kick(0, 12); freeze(.11); G.slow = .3; buzz('big'); snd('slam', undefined, 1.4); snd('rubble'); snd('crack'); snd('timber'); snd('stompB', undefined, 1.3); shatter(hulkMid(), 190, 2, q.mid, -q.h, 'wood', 24, 0, 2, { grain: 'h' }); for (let x = 1950; x < 2340; x += 26) { FX.dust(x, 7, 14, 90, -F4); if (x % 3 === 0) FX.stone(x, -F4, 4, 150); } lamp(q.mid, -F4 - 30, 200, '#b8d4e0', .2); if (P.y < -F4 - 20 && P.y > -F4 - 160 && P.x > 1880 && P.x < 2400) { pSet('downed'); P.air = true; P.vy = -90; P.vx = 40; P.inv = 1.4; P.left = P.skip = null; } saveGame(); }
}
function drawHulk(X, Y, SX, SY, w) {
  const q = HULK, sx = SX(q.mid); if (!onScreen(sx, w, 320)) return; const R1 = roomById('chasm');
  /* цепи: целые тянутся к бортам, оборванные раскачиваются под сводом */
  CHAINS.forEach(([x0, x1], i) => { const c = q.ch[i] || { cut: 0 }, hc = R1.hi(x0) + 6, X0 = SX(x0), Y0 = SY(-hc); if (q.s === 'gone' || c.cut) { const l = c.l || (hc - F2) * lerp(.35, .7, hash2(i, 1, 3)), a = Math.sin(c.t * 2.3 + i) * .5 * Math.exp(-c.t * .4) + Math.sin(G.t * .8 + i * 2) * .015; chainTo(X0, Y0, X0 + Math.sin(a) * l, Y0 + Math.cos(a) * l); } else chainTo(X0, Y0, SX(x1), SY(-hulkDeck(x1)) - 9); });
  if (q.s === 'gone') { g.drawImage(wreckArt(), X(q.mid) - 256, Y(-F4) - 236); return; }
  if (q.s !== 'fall') for (const s of [-1, 1]) { const xa = s < 0 ? 1889 : 2389, xb = s < 0 ? 1940 : 2338, ya = SY(-F2), yb = SY(-hulkDeck(xb)); g.save(); g.translate(SX(xa), ya); if (s > 0) g.scale(-1, 1); g.rotate(Math.atan2(yb - ya, Math.abs(xb - xa))); g.drawImage(gangArt(), -2, -2); g.restore(); }
  g.save(); g.translate(sx, SY(-q.h)); g.rotate(q.a); g.drawImage(hulkCv(), -HULKX, -170); g.restore();
}

/* ---------- секиры ---------- */
/* тяжёлая секира качается медленно и высоко: проходит бегом вслед за лезвием или кувырком сквозь него */
const AXEH = F3 + 113, AXEL = 86, AXEA = 1.25, AXEW = TAU / 4, PEND = AXES.map((x, i) => ({ x, p: i * TAU / 3 + .4, a: 0, cd: 0, was: 0 }));
const axeAng = q => AXEA * Math.sin(G.ft * AXEW + q.p);
/* достаёт ли лезвие до тела: проверяется его настоящая форма, два полумесяца на обухе */
function axeCuts(q, x, y, h, w = 3) {
  const s = Math.sin(q.a), c = Math.cos(q.a), dx = x - q.x; if (Math.abs(dx) > 112) return false;
  for (const o of [-w, 0, w]) for (let u = 4; u <= h; u += 4) { const px = dx + o, py = y - u + AXEH, j = Math.abs(px * s + py * c - AXEL), i = Math.abs(px * c - py * s); if (j < 23 && i < 29 && j < 7 + Math.pow(Math.max(0, i - 5) / 24, 1.7) * 16 && i < 29 * Math.sqrt(1 - (j / 44) ** 2)) return true; } return false;
}
const axeArt = () => made('axe', () => {
  const b = new Buf(74, 128), m = ramp('#0f1214 #1d2326 #343d42 #556066 #7f8c90 #adb8b8 #dbe2dc'), w = HUE.wood, X = 37, y = 14; /* древко в железных обоймах */
  b.rect(X - 3, y, 7, 74, (x, py) => w[x < X - 1 ? 2 : x > X + 2 ? 6 : 4 - (vnoise(x, py / 7, 4) > .7 ? 1 : 0)]); for (const q of [6, 26, 46, 62]) { b.rect(X - 4, y + q, 9, 4, m[2]); b.rect(X - 4, y + q, 9, 1, m[5]); b.rect(X - 4, y + q + 3, 9, 1, m[0]); } b.ellipse(X, y, 6, 6, m[2]); b.ellipse(X, y, 4.4, 4.4, m[4]); b.ellipse(X, y, 1.8, 1.8, m[0]);
  /* двойное лезвие полумесяцами */
  const cy = y + 86; for (let j = -24; j <= 24; j++) for (let i = -32; i <= 32; i++) { const s = Math.abs(i), lim = 8 + Math.pow(Math.max(0, s - 5) / 25, 1.7) * 18, e = 31 * Math.sqrt(Math.max(0, 1 - (j / 44) ** 2)) - s; if (e < 0 || Math.abs(j) > lim) continue; let k = e < 1.4 ? 6 : e < 5 ? 5 : e < 6.2 ? 2 : s < 9 ? 2 : 3 + (vnoise(i / 6 + 20, j / 7 + 20, 7) > .6 ? 1 : 0); if (e > 6.2 && lim - Math.abs(j) < 1.6) k = j < 0 ? 5 : 1; b.set(X + i, cy + j, m[clamp(k, 0, 6)]); }
  b.rect(X - 6, cy - 14, 13, 28, m[2]); b.rect(X - 6, cy - 14, 13, 1, m[5]); b.rect(X + 5, cy - 13, 1, 26, m[4]); b.rect(X - 6, cy + 13, 13, 1, m[0]); chisel(b, X - 4, cy - 10, 9, 20, 'rune', m, 3, 1); const bl = ramp('#2c0a08 #54140f #7a2018'); for (const [i, j, l] of [[-24, 9, 9], [-19, 14, 5], [20, 12, 8], [26, 4, 7], [23, 15, 4]]) for (let q = 0; q < l; q++) { b.set(X + i, cy + j + q * .7, bl[2 - (q > l / 2 ? 1 : 0)]); b.set(X + i + 1, cy + j + q * .5, bl[1]); }
  return b.outline(EDGE).canvas();
});
function updAxes(dt) {
  for (const q of PEND) {
    const was = q.a; q.a = axeAng(q); q.cd = Math.max(0, q.cd - dt); const v = (q.a - was) / dt, bx = q.x + Math.sin(q.a) * AXEL, by = -AXEH + Math.cos(q.a) * AXEL, n = near2(q.x, F3, 330); if (Math.sign(was) !== Math.sign(q.a) && n > .05) { snd('swing2', q.x, .3 + n * .8); if (n > .7) FX.sparks(q.x + Math.sign(v) * 6, -F3 - 8, Math.sign(v), 2); }
    if (n <= 0) continue;
    if (!q.cd && Math.abs(v) > .4 && axeCuts(q, P.x, P.y, P.state === 'roll' || P.state === 'downed' ? 18 : 38)) { const r = strikePlayer({ dmg: 28, stam: 90, x: P.x - Math.sign(v) * 10, push: 250, unblock: true, fell: true, cut: v > 0 ? 8 : -8 }); if (r !== 'none' && r !== 'dodge') { q.cd = 1; snd('hitHard', P.x); } }
    for (const f of G.foes) if (!f.dead && !(f.axed > G.ft) && Math.abs(v) > .4 && Math.abs(f.y + F3) < 30 && axeCuts(q, f.x, f.y, 42)) { f.axed = G.ft + 1; const k = f.hurt({ dmg: 46, poise: 90, dir: Math.sign(v), w: 2.3, cut: 4, heavy: true, fell: true }); FX.gash(f.x, f.y - 24, Math.sign(v), 4, f.gore, 2.4); snd('hitHard', f.x); if (k === 'kill' && P.y > -F3 - 60) shout(f, 'Под секиру!', C.gold[2]); }
  }
}
function drawAxes(X, Y, SX, SY, w) {
  for (const q of PEND) { const x = SX(q.x), y = SY(-AXEH); if (!onScreen(x, w, 130) || y > V.h + 40 || y < -160) continue; const c = axeArt(), v = Math.cos(G.ft * AXEW + q.p); for (const [d, a] of [[.11, .1], [.06, .2], [0, 1]]) { if (d && Math.abs(v) < .45) continue; g.save(); g.translate(x, y); g.rotate(-(q.a - Math.sign(v) * d * Math.abs(v))); g.globalAlpha = a; g.drawImage(c, -37, -14); g.restore(); } g.globalAlpha = 1; if (Math.abs(q.a) < .3) addLight(q.x + Math.sin(q.a) * AXEL, -AXEH + Math.cos(q.a) * AXEL, 40, '#c8d4d8', .4, .14); }
}

/* ---------- шипы в сокровищнице ---------- */
const PRICK = [562, 474, 386].map(x => ({ x, s: 'set', t: 0, k: 0 }));
const prickArt = () => made('prick', () => { const b = new Buf(36, 30), m = HUE.iron; for (let i = 0; i < 5; i++) { const x = 6 + i * 6, h = 24 - (i & 1) * 4; b.poly([x - 2, 28, x + 3, 28, x + .5, 28 - h], (px) => m[px < x ? 2 : px > x + 1 ? 5 : 4]); b.set(x, 28 - h, hex('#e6ece6')); b.rect(x - 2, 25, 5, 3, hex('#5a1c14')); } return b.outline(EDGE).canvas(); });
const grateArt = () => made('grate', () => { const b = new Buf(38, 8), r = HUE.carve; b.rect(2, 1, 33, 4, r[4]); b.rect(2, 1, 33, 1, r[7]); b.rect(2, 4, 33, 1, r[1]); for (let i = 0; i < 5; i++) { b.rect(5 + i * 6, 1, 5, 3, r[0]); b.rect(5 + i * 6, 3, 5, 1, r[2]); } return b.outline(EDGE).canvas(); });
function updPricks(dt) {
  for (const q of PRICK) { q.t += dt; const on = o => Math.abs(o.x - q.x) < 15 && Math.abs(o.y + F2) < 6, who = !P.air && P.state !== 'die' && on(P) || G.foes.some(f => !f.dead && !f.fly && f.state !== 'sleep' && f.aware && !(f.alt > 0) && on(f));
    if (q.s === 'set') { q.k = Math.max(0, q.k - dt * 3); if (who) { q.s = 'click'; q.t = 0; snd('knock', q.x, .8); snd('chainTick', q.x); } } else if (q.s === 'click') { q.k = Math.sin(q.t * 50) * .02 + .05; if (q.t > .36) { q.s = 'up'; q.t = 0; snd('stab', q.x, 1); snd('clang', q.x, .6); shake(1.6); FX.sparks(q.x, -F2 - 6, 1, 5); FX.sparks(q.x, -F2 - 6, -1, 5); q.hit = null; } }
    else if (q.s === 'up') { q.k = Math.min(1, q.k + dt * 16); if (q.t < .3) { if (q.hit !== P && Math.abs(P.x - q.x) < 19 && P.y > -F2 - 20 && P.y < -F2 + 6) { q.hit = P; if (strikePlayer({ dmg: 27, stam: 60, x: q.x + (P.x > q.x ? -8 : 8), push: 150, unblock: true, fell: true, cut: -60 }) !== 'dodge') snd('crunch', q.x); } for (const f of G.foes) if (!f.dead && !(f.axed > G.ft) && Math.abs(f.x - q.x) < 19 && Math.abs(f.y + F2) < 14) { f.axed = G.ft + .8; f.hurt({ dmg: 38, poise: 60, dir: Math.sign(f.x - q.x) || 1, w: 2, cut: -60, heavy: true, fell: true }); FX.gash(f.x, f.y - 16, 1, -70, f.gore, 2); } } if (q.t > .95) { q.s = 'down'; q.t = 0; snd('chainTick', q.x, .7); } }
    else { q.k = Math.max(0, q.k - dt * 2.6); if (q.t > 1.1) { q.s = 'set'; q.t = 0; } } }
}
function drawPricks(X, Y, w, front) { for (const q of PRICK) { const x = X(q.x), y = Y(-F2); if (!onScreen(x, w)) continue; if (!front) g.drawImage(grateArt(), x - 18, y - 2); const n = Math.round(smooth(q.k) * 26); if (front && n > 0) { const c = prickArt(); g.drawImage(c, 0, 0, 36, n, x - 18, y - n + 1, 36, n); if (q.k > .5) addLight(q.x, -F2 - 14, 30, '#d8dcd0', .3, .1); } } }

/* ---------- всё вместе ---------- */
function resetGrave() {
  for (const [id, k] of [['crack', 'slab'], ['ship', 'ship']]) { const l = ledge(id); if (l) l.off = !!G.taken[k]; } for (const [id, k] of [['fall', 'fall'], ['crack', 'crackw']]) { const q = wallBy(id); if (q) q.off = !!G.taken[k]; } for (const l of LADDERS) { l.lid = 0; if (l.id === 'chain') l.off = !G.taken.ship; }
  DOORS.fall.hp = 9; DOORS.crack.hp = 3; HOLE.warn = 0; for (const q of PRICK) Object.assign(q, { s: 'set', t: 0, k: 0 }); resetRoller(); resetHulk(); const f = FIRES[G.lastFire]; if (G.taken.lift && f && f.land === 'tomb') { HOIST.h = HOIST.to = f.h === F2 ? F2 : F4 + 3; HOIST.dir = f.h === F2 ? -1 : 1; } else HOIST.h = HOIST.to = F4 + 3; HOIST.v = 0; HOIST.going = false; HOIST.flap = [0, 0]; G.camAt = null;
}
function updGrave(dt) { updLids(dt); updLift(dt); updSlab(dt); updRoller(dt); updHulk(dt); updAxes(dt); updPricks(dt); for (const k in DOORS) DOORS[k].sh = Math.max(0, DOORS[k].sh - dt); }
function smiteGrave(x0, x1, y1, w = 1, o = {}, y0 = y1 - 40, dir = 1, seen = null) {
  let n = 0; if (o.foe || o.roll) return 0; if (!G.taken.slab && x1 > HOLE.x0 + 4 && x0 < HOLE.x1 - 4 && y1 > -F1 && y1 < -F1 + 14 && (o.plunge || o.blast || w >= 2.1)) { breakSlab(dir); n++; }
  for (const [id, a, z] of [['fall', 1636, 1650], ['crack', 690, 706]]) { const q = wallBy(id); if (q && !q.off && x1 > a - 2 && x0 < z + 2 && y1 > -F2 - 76 && y0 < -F2) { if (seen) { if (seen.has(q)) continue; seen.add(q); } n += hitDoor(id, dir, w, o); } } return n;
}
function drawGrave(X, Y, w, dt, SX, SY) {
  drawHulk(X, Y, SX, SY, w); drawLadders(X, Y, w, V.h); drawLift(X, Y, SX, SY, w); drawLids(X, Y, w);
  { const x = X(HOLE.x0), y = Y(-F1); if (onScreen(x, w)) { if (!G.taken.slab) g.drawImage(made('slabc', () => { const b = slabArt(), q = new Buf(b.w, b.h); q.d.set(b.d); return q.outline(EDGE).canvas(); }), x - 3, y - 2); else { g.drawImage(stubArt(), x - 1, y - 2); g.save(); g.translate(X(HOLE.x1), 0); g.scale(-1, 1); g.drawImage(stubArt(), -1, y - 2); g.restore(); const c = rubbleArt(31, 66, 22); g.drawImage(c, X(HOLE.mid) - (c.width >> 1), Y(-F2) - 25); } } }
  for (const [id, f, hh] of [['fall', gateArt, 154], ['crack', crackArt, 81]]) { const d = DOORS[id], x = X(d.x), q = wallBy(id); if (!onScreen(x, w)) continue; if (q && !q.off) { const c = made(id + 'c', () => { const b = f(), z = new Buf(b.w, b.h); z.d.set(b.d); return z.outline(EDGE).canvas(); }); g.drawImage(c, x - 13 + (d.sh > 0 ? (G.t * 60 | 0) % 2 * 2 - 1 : 0), Y(-F2) - hh); if (id === 'crack') addLight(700, -F2 - 34, 40, '#ffc56a', .5 + Math.sin(G.t * 3) * .1, .2); } else { const c = rubbleArt(id === 'fall' ? 32 : 33, id === 'fall' ? 58 : 40, id === 'fall' ? 17 : 13); g.drawImage(c, x - (c.width >> 1), Y(-F2) - c.height + 4); } }
  drawPricks(X, Y, w, false); drawRoller(X, Y, SX, SY, w);
}
function drawGraveFront(X, Y, w, dt, SX, SY) { drawAxes(X, Y, SX, SY, w); drawPricks(X, Y, w, true); }
