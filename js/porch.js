'use strict';
/* Из леса в рудник и обратно: крепь в глубине волчьего логова, табличка цвергов, проём за водопадом. */

/* ---------- вход: волчье логово ---------- */
const DENX = 2198;
PICTO.wolf = ['..k..k.........', '..kk.kk........', '..kkkkkk.......', '.kkkwkkkk......', '.kkkkkkkkkkkk..', 'kkkkkkkkkkkkkk.', 'kkkkkkkw.w.w...', 'kkkkkkrrrr.....', 'kkkkkkkkw.w....', 'kkk.kkkkkkkk...', 'kk.............'];
/* штольня видна сквозь лаз: ближняя рама держит скалу, дальняя вдвое меньше, на ней фонарь. Пишется только по темноте лаза */
function denPortal(b, Y) {
  const g0 = Y(2200) + 1, W = 100, H = 66, ox = 50, oy = 61, q = new Buf(W, H), dark = hex('#070605'), warm = hex('#b4642a'), lx = ox + 5, ly = oy - 21, p = MINE.rock, near = new Buf(W, H), far = new Buf(W, H), I = HUE.iron;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const f = facet(x, y, 15, 11, 871), d = Math.hypot((x - lx) * .86, y - ly), k = clamp(1 - d / 36, 0, 1), v = .8 + f.id * 1.2 - f.u * .7 - f.v + k * 2.4 - (f.e < .06 ? 1 : 0); q.set(x, y, mix(mix(p[clamp(v | 0, 0, 5)], dark, .66 - k * .56), warm, k * k * .3)); }
  /* пол: утоптанная земля, шпалы и рельсы сходятся вдали */
  for (let y = oy - 9; y < H; y++) { const u = (y - oy + 9) / 9, a = ox + 2 - 8 - u * 19, z = ox + 2 + 8 + u * 19; for (let x = Math.round(a); x < z; x++) q.set(x, y, mix(p[clamp(3 - (u * 2 | 0) + (vnoise(x / 6, y, 872) > .6 ? 1 : 0), 0, 5)], mix(dark, warm, .3 * (1 - u)), .34 + u * .22)); }
  for (const [v, h] of [[.08, 1], [.34, 1], [.7, 2]]) { const y = Math.round(oy - 9 + v * 9), s = 5 + v * 9; q.rect(ox + 2 - s, y, s * 2, h, mix(TIMB[3], dark, .3 + v * .2)); q.rect(ox + 2 - s, y, s * 2, 1, mix(TIMB[5], dark, .24 + v * .2)); }
  for (const s of [-1, 1]) for (let y = oy - 9; y < oy + 2; y++) { const u = (y - oy + 9) / 9, x = Math.round(ox + 2 + s * (3.4 + u * 6)); q.set(x, y, I[5 - (u * 2 | 0)]); if (u > .5) q.set(x - 1, y, I[2]); }
  /* дальняя рама */
  upright(far, ox - 7, oy - 27, oy - 8, 4, 31, 4); upright(far, ox + 12, oy - 27, oy - 8, 4, 33, 4); for (const [f, s] of [[ox - 5, 1], [ox + 9, -1]]) strut45(far, f, s, oy - 21, oy - 27, 35 + s, 3, { t: 3, peg: 0 }); crossbar(far, ox - 13, ox + 18, oy - 32, 5, 37, 4); q.blit(far.map(c => mix(c, dark, .14)), 0, 0);
  /* фонарь на её брусе */
  { const c = MINE.copper, x = lx, y = oy - 27; q.rect(x, y, 1, 3, I[2]); q.rect(x - 2, y + 3, 5, 1, c[5]); q.rect(x - 1, y + 2, 3, 1, c[4]); q.rect(x - 2, y + 4, 5, 5, hex('#ffcf74')); q.rect(x - 1, y + 5, 3, 3, hex('#fff2c4')); q.rect(x, y + 4, 1, 5, c[3]); q.rect(x - 2, y + 9, 5, 1, c[2]); }
  /* ближняя рама: стойки в щёках лаза, подкосы упёрты в брус, правые грани ловят лесной свет, внутренние — фонарь */
  for (const s of [-1, 1]) { const x = ox + 1 + s * 25; upright(near, x, oy - 37, oy, 7, 41 + s, 3); near.rect(x - 5, oy - 3, 10, 4, MINE.stone[3]); near.rect(x - 5, oy - 3, 10, 1, MINE.stone[5]); } for (const [f, s] of [[ox - 20, 1], [ox + 21, -1]]) strut45(near, f, s, oy - 24, oy - 37, 45 + s, 3, { t: 5, peg: 0 });
  crossbar(near, ox - 37, ox + 39, oy - 44, 7, 47, 4); for (const s of [-1, 1]) cramp(near, ox - 2 + s * 25, oy - 36, 7, 4); q.blit(near.map((c, x, y) => { const s = x < ox ? 1 : -1, inn = !near.get(x + s, y) && y > oy - 36 && y < oy - 3; return inn ? mix(c, warm, .5) : mix(c, dark, y > oy - 37 ? .3 : .18); }), 0, 0);
  hammerSign(q, ox + 1, oy - 40, 1, [0, 0, 1, 3, 5].map(i => mix(MINE.copper[i], dark, .1)));
  const hole = new Set(['#120f0b', '#0c0b09', '#070605'].map(c => hex(c))); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = DENX - ox + x, Yy = g0 - oy + y; if (hole.has(b.get(X, Yy))) b.set(X, Yy, q.get(x, y)); }
  plateStake(b, 2243, g0, 'wolf', 23);
}
/* фонарь в глубине дышит, из лаза тянет тёплой пылью */
function denLight(X, w, dt) { const x = X(DENX); if (x < -90 || x > w + 90) return; const g0 = ground(DENX), k = Math.sin(G.t * 7) * .03 + Math.sin(G.t * 2.3) * .03; addLight(DENX + 5, g0 - 26, 46, MINE.lamp, .82 + k, .16); if (Math.random() < dt * 1.1) part(DENX + rnd(-18, 18), g0 - rnd(6, 34), rnd(-5, 5), rnd(-9, -2), rnd(1.2, 2.4), pick([hex('#e0b070'), hex('#a98a5c')]), { g: -1, drag: .5, floor: false, glow: true }); }

/* ---------- выход: проём за водопадом ---------- */
/* пока Брокк куёт, за водой глухая скала. Потом молот выносит дверь, вода падает свободно, а за ней дышит горн */
const FALLGATE = { cv: null, x: 1464, w: 82, h: 86, x0: 1487, dw: 33, dh: 53, wet: 0, drip: 0 };
const gateIn = (x, v, m = 0) => { const q = FALLGATE, u = Math.min(x - q.x0, q.x0 + q.dw - 1 - x) + m; return v >= 0 && u >= 0 && v < q.dh + m - Math.max(0, 9 - u); };
function fallGate(b, g0, dress) {
  const q = FALLGATE, y0 = g0 + 6 - q.h, r = HUE.carve, c = MINE.copper, wet = hex('#14302f'), keep = []; for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) keep.push(b.get(q.x + x, y0 + y)); const U = WORLD_UP;
  for (let y = U - 66; y < g0; y++) for (let x = 1486; x < 1524; x++) { const v = b.get(x, y), e = Math.min(x - 1486, 1524 - x) / 8; if (v) b.set(x, y, mix(v, hex('#12211f'), Math.min(.5, e * .5))); }
  for (let y = g0 - q.dh - 6; y < g0 + 2; y++) for (let x = q.x0 - 5; x < q.x0 + q.dw + 5; x++) {
    const v = g0 - 1 - y, i = x - q.x0; if (gateIn(x, v)) { /* в глубине ход, дальний конец светится горном */
      const d = Math.hypot((x - 1505) * 1.25, (g0 - 17 - y) * .9), k = clamp(1 - d / 27, 0, 1), f = facet(x, y, 11, 9, 881), n = clamp(k * 3.6 - .5 + f.id * .9 - f.u * .4 - f.v * .5 | 0, 0, 3); let h = [hex('#0b0a0a'), hex('#1f120d'), hex('#4a2213'), hex('#93431b')][n]; if (k > .84) h = hex('#d9772c'); if (i < 3 || !gateIn(x - 3, v)) h = r[1]; else if (i < 5) h = r[0]; if (v < 3) h = v < 1 ? r[1] : v < 2 ? r[3] : r[5]; b.set(x, y, h); continue; }
    if (!gateIn(x, v, 4) || v < 0) continue; const chip = vnoise(x / 4, y / 4, 883); if (chip > .7 && v < 50) continue; const edge = gateIn(x, v, 1); b.set(x, y, mix(edge ? r[1] : gateIn(x, v, 2) ? c[(x + y) % 7 < 2 ? 5 : 3] : gateIn(x, v, 3) ? r[x > 1503 || v > 48 ? 6 : 4] : r[x > 1503 ? 3 : 2], wet, edge ? .1 : .24)); }
  dress(); const out = new Buf(q.w, q.h); for (let y = 0, i = 0; y < q.h; y++) for (let x = 0; x < q.w; x++, i++) { out.set(x, y, b.get(q.x + x, y0 + y)); b.set(q.x + x, y0 + y, keep[i]); } q.dy = y0 - U; q.cv = calm(out).canvas();
}
const fallOpen = () => !!G.won.mine && !!FALLGATE.cv;
function openFall(X, Y) {
  const fx = X(FALLX), y0 = Y(-FALLTOP), yb = Y(ground(FALLX)), f = .5 + .5 * Math.sin(G.t * 5.1) * Math.sin(G.t * 1.7); g.drawImage(FALLGATE.cv, X(FALLGATE.x), Y(FALLGATE.dy)); addLight(FALLX, -20, 50, '#ff9a48', .5 + f * .1, .12 + f * .03);
  g.fillStyle = '#5f7d79'; g.fillRect(fx - 12, y0 - 1, 25, 3); g.fillStyle = '#b4c9c3'; g.fillRect(fx - 11, y0 - 1, 23, 1); fallSheet(fx, y0, yb, 1); foam(fx, yb + 1, 15, 11, 0);
}
/* пока скала глухая, под струёй лежит камень: вода бьёт в макушку, растекается и скатывается с обоих плеч */
function splitFall(X, Y, dt) {
  const fx = X(FALLX), y0 = Y(-FALLTOP), y1 = Y(-FALLROCK), yb = Y(ground(FALLX)), row = (y, v) => ((y - PX(G.t * v)) % 128 + 128) % 128; g.fillStyle = '#5f7d79'; g.fillRect(fx - 12, y0 - 1, 25, 3); g.fillStyle = '#b4c9c3'; g.fillRect(fx - 11, y0 - 1, 23, 1);
  waterStrip(fx - 11, y0, y1, 23, 118, .88); waterStrip(fx - 13, y0 + 2, y1 - 2, 2, 134, .5, 9); waterStrip(fx + 12, y0 + 4, y1 - 1, 2, 126, .5, 14); waterStrip(fx - 6, y0, y1, 13, 150, .5, 6);
  for (const s of [-1, 1]) { for (let j = -1; j < 8; j++) { const u = clamp(j / 7, 0, 1), a = lerp(3, 14.5, Math.pow(u, .8)), z = lerp(17, 23, Math.pow(u, .55)), n = Math.round(z - a), x = Math.round(s < 0 ? fx - z : fx + a); g.globalAlpha = lerp(.62, .8, u); g.drawImage(fallArt, s < 0 ? 2 : 11, row(y1 + j, 96), n, 1, x, y1 + j, n, 1); } g.globalAlpha = 1; const x = s < 0 ? fx - 23 : fx + 15; waterStrip(x, y1 + 8, yb, 8, 96, .8, s < 0 ? 3 : 9); waterStrip(x + (s < 0 ? -1 : 8), y1 + 11, yb, 1, 110, .45, 5); foam(fx + s * 19, yb, 7, 5, 3 + s); }
  g.globalAlpha = .5; g.fillStyle = '#dfeae2'; for (let i = 0; i < 5; i++) { const q = Math.round(Math.sin(G.t * (2.1 + i * .4) + i * 2) * 3); g.fillRect(fx - 13 + i * 5 + q, y1 - 1 + (i & 1), 4, 1); } g.globalAlpha = 1; foam(fx, y1 + 1, 11, 7, 0); if (Math.random() < dt * 14) part(FALLX + rnd(-16, 16), -FALLROCK - rnd(4), rnd(-26, 26), rnd(-60, -14), rnd(.3, .7), pick(C.water || C.spark), { g: 260 });
}
/* вода без камня под ней летит до самого ручья и просвечивает */
function fallSheet(fx, y0, yb, k) { waterStrip(fx - 13, y0, yb, 26, 118, .5 * k); waterStrip(fx - 6, y0, yb, 13, 150, .36 * k, 6); waterStrip(fx - 11, y0, yb, 5, 176, .4 * k, 3); }
/* сквозь воду герой проходит насквозь: она бежит поверх него, а выйдя, он отряхивается */
function soak() { FALLGATE.wet = 1; }
function dripOff() { const q = FALLGATE; q.wet = 0; q.drip = 1.9; snd('splash', P.x, .8); shake(.8); FX.ring(FALLX, ground(FALLX) - 2, 26, '#dfeae2', .4, .5); const W = ramp('#6f8a88 #b4c9c3 #dfeae2'); for (let i = 0; i < 34; i++) part(P.x + rnd(-9, 9), P.y - rnd(4, 46), rnd(-70, 70) + P.vx * .4, rnd(-110, -10), rnd(.3, .7), pick(W), { g: 420, wet: true, s: Math.random() < .3 ? 2 : 1 }); later(.5, () => FX.text(P.x, P.y - 58, pick(['Бр-р-р!', 'Зато чистый', 'За шиворот!']), hex('#cfe6e2'))); }
function updPorch(dt) {
  const q = FALLGATE; { const d = Math.abs(P.x - FALLX); if (q.wet && d > 15) { if (d < 50) dripOff(); else q.wet = 0; } } if (q.drip > 0) { q.drip -= dt; if (Math.random() < dt * 22 * q.drip) part(P.x + rnd(-7, 7), P.y - rnd(6, 44), rnd(-6, 6), rnd(0, 20), rnd(.3, .6), pick(ramp('#b4c9c3 #dfeae2')), { g: 420, wet: true }); }
  if (fallOpen() && Math.random() < dt * 12) part(FALLX + rnd(-15, 15), ground(FALLX) - rnd(3), rnd(-30, 30), rnd(-60, -14), rnd(.3, .7), pick(C.water || C.spark), { g: 260 });
}
/* куски двери: легли в ручей, вода обтекает их */
const doorBits = i => made('doorbit' + i, () => {
  const b = new Buf(48, 34), r = HUE.carve, c = MINE.copper, P0 = i ? [7, 24, 10, 12, 21, 8, 31, 15, 28, 25, 17, 28] : [3, 21, 8, 8, 30, 4, 43, 12, 40, 24, 22, 30], T0 = i ? [10, 12, 21, 8, 31, 15, 20, 18] : [8, 8, 30, 4, 43, 12, 22, 17], wet = hex('#17302f'); b.poly(P0, (x, y) => r[clamp(2 + (vnoise(x / 6, y / 4, 891 + i) > .55 ? 1 : 0), 0, 7)]); b.poly(T0, (x, y) => r[clamp(5 + (vnoise(x / 8, y / 4, 893 + i) > .6 ? 1 : 0), 0, 7)]);
  b.path([...T0.slice(0, 6)], r[7]); if (!i) { b.path([11, 11, 35, 8], c[4], 2); b.path([11, 12, 35, 9], c[2]); hammerSign(b, 24, 14, 1); } else b.path([13, 14, 27, 14], c[3], 2); const o = b.map(v => mix(v, wet, .26)); return o.outline(EDGE).canvas();
});
function frontPorch(X, Y, w) {
  if (!fallOpen() || X(1560) < -40 || X(1440) > w + 40) return; for (const [i, x, d] of [[0, 1530, 30], [1, 1475, 52]]) { const sx = X(x), y = Y(ground(x)) + d; g.drawImage(doorBits(i), sx - 22, y - 26); g.globalAlpha = .5; g.fillStyle = '#a9cfc4'; const s = Math.round(Math.sin(G.t * 2.4 + i) * 1.5); g.fillRect(sx - 20 + s, y + 1, i ? 20 : 30, 1); g.fillRect(sx - 12 - s, y + 4, i ? 10 : 18, 1); g.globalAlpha = 1; }
}
/* ладонь на камне, глаза закрыты: слушает. На каждый удар вздрагивает и смотрит */
ANIM.heroHark = (() => { const w = (k = 0) => ({ ln: 8 - k * 2, hx: 1, hy: .5, hdx: 3 - k * 1.6, hdy: .6 - k * 1.4, nod: 17 - k * 20, lid: k, ax: -3, ay: 12 - k, ab: 3, bx: 14, by: -4 + k * .6, bb: 3, op2: 1, f1x: 6, f2x: -5 }), a = [[0, P_IDLE], K(.34, w(), easeOut)]; for (const t of [.55, 1.15, 1.75]) a.push(K(t, w()), K(t + .07, w(1), easeOut), K(t + .2, w(.9)), K(t + .42, w())); a.push(K(2.24, w()), K(2.34, w(1), easeOut), K(2.44, w(1)), K(2.62, P_IDLE)); a.free = true; return a; })();
/* кто выходит из-под земли, не попадает прямо в пасть: ближние звери и мертвецы отходят в стороны */
function roomy(x, r = 215) { for (const f of G.foes) { if (f.dead || f.ledge || f.bed || f.type === 'boss' || Math.abs(f.x - x) > r || Math.abs(f.y - ground(x)) > 60) continue; const s = Math.sign(f.x - x) || 1; f.x = clamp(x + s * (r + rnd(24)), 60, LEVEL_W - 60); f.y = ground(f.x); f.face = s; f.aware = false; f.vx = 0; if (f.state !== 'idle' && f.state !== 'sleep') f.set('idle'); } }
/* у глухого водопада слышно, что за скалой кто-то есть */
function listenPrompt() {
  if (G.won.mine || Math.abs(P.x - FALLX) > 13 || !level(ground(FALLX))) return null; return { s: 'Прислушаться', x: FALLX, up: 74, run: () => { P.face = 1; pSet('cast'); P.act = 'heroHark'; P.inv = 3.4; [.55, 1.15, 1.75].forEach((t, i) => later(t, () => { snd('ting', FALLX + 12, .34 + i * .06); shake(.35); FX.text(FALLX + 26 + i * 15, -40 - i * 9, ['тук', 'тук', 'тук…'][i], C.gold[1]); })); later(2.3, () => FX.text(P.x, P.y - 60, 'Кто-то куёт. Прямо в скале', C.gold[2])); later(2.6, () => { if (P.state === 'cast' && P.act === 'heroHark') pSet('move'); }); } };
}
{
  const L = LANDS.forest, W = { upd: L.upd, back: L.back, front: L.front, prompt: L.prompt }; Object.assign(L, { upd: dt => { W.upd(dt); updPorch(dt); }, back: (X, Y, w, dt, ...a) => { W.back(X, Y, w, dt, ...a); denLight(X, w, dt); }, front: (X, Y, w, dt, ...a) => { W.front(X, Y, w, dt, ...a); frontPorch(X, Y, w); }, prompt: () => W.prompt() || listenPrompt(), mid: (X, Y) => { if (FALLGATE.wet) fallSheet(X(FALLX), Y(-FALLTOP), Y(ground(FALLX)), 1.5); } });
  L.exits.push({ x: DENX, r: 18, s: 'Войти в рудник', to: 'mine', at: 40, up: M0, walk: 44, face: 1 }, { x: FALLX, r: 14, s: 'Войти за водопад', to: 'mine', at: 3666, up: M3, walk: 32, face: -1, when: () => G.won.mine, step: soak });
  L.tables.SIGNS.push({ x: 2243, h: 78, s: 'Рудник Брокка. Замок крали дважды. Теперь тут волки.' }); YULF.say.push('В логове за волками — ход в скалу. Ночами оттуда стучат молотом.');
}
