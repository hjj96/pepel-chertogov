'use strict';
/* ---------- курган на лугу: насыпь, вход из дикого камня и плита, которую надо сдвинуть ---------- */
const HOWE = { x: 790, x0: 730, x1: 972, h: 88, door: [774, 807], top: 50, k: 0, go: 0 };
const howeTop = x => { const u = (x - HOWE.x0) / (HOWE.x1 - HOWE.x0); return u <= 0 || u >= 1 ? 0 : HOWE.h * Math.pow(Math.sin(u * Math.PI), .56) * (.965 + .035 * Math.sin(u * 9 + 1)) + (vnoise(x / 13, 1, 211) - .5) * 5; };
/* стена насухо: тонкие ряды, камни разной длины, швы тёмные, сверху свет */
function dryWall(b, x0, x1, base, top, seed, o = {}) {
  const r = o.r || HUE.rock, R = rng(seed); for (let y = base; y > base - 110;) { const h = R.int(5, 8); let x = x0 - R.int(0, 12); while (x < x1) { const w = R.int(10, 25), k = 3 + (R() > .72 ? 1 : 0) - (R() < .22 ? 1 : 0), s = R.int(1, 999); for (let i = 0; i < w - 1; i++) for (let j = 0; j < h - 1; j++) { const px = x + i, py = y - 1 - j; if (px < x0 || px >= x1 || base - py > top(px)) continue; if ((i < 1 || i > w - 3) && (j < 1 || j > h - 3)) continue; b.set(px, py, r[clamp(k + (j > h - 3 ? 2 : j > h - 4 ? 1 : 0) - (j < 1 ? 1 : 0) - (i < 1 ? 1 : 0) + (vnoise(px / 5, py / 3, s) > .7 ? 1 : 0), 0, 7)]); } for (let j = 0; j < h; j++) { const px = x + w - 1, py = y - 1 - j; if (px >= x0 && px < x1 && base - py <= top(px)) b.set(px, py, r[0]); } for (let i = 0; i < w; i++) { const px = x + i; if (px >= x0 && px < x1 && base - y + h <= top(px)) b.set(px, y - h, r[0]); } x += w; } y -= h; }
}
function howeArt(b, Y) {
  const U = WORLD_UP, G0 = HUE.grass, hz = c => mix(c, hex('#33403a'), .2), lit = [HUE.grass, HUE.olive];
  /* насыпь: крупные пятна травы, свет сверху справа, у подошвы тень */
  for (let x = HOWE.x0; x < HOWE.x1; x++) { const T = Math.round(howeTop(x)), g0 = Y(x), y0 = U - 6 - T, u = (x - HOWE.x0) / (HOWE.x1 - HOWE.x0), sl = howeTop(x + 5) - howeTop(x - 5); if (T < 3) continue;
    for (let y = y0; y < g0 + 3; y++) { const d = y - y0, v = d / Math.max(1, g0 - y0), n = vnoise(x / 19, y / 7, 212), m = vnoise(x / 6, y / 3, 213); let k = 4.1 - v * 2.3 + (n - .5) * 2.2 + (m > .74 ? .8 : 0) - clamp(sl * .1, -.5, .9); if (d < 1) k = 6.4 - clamp(sl * .12, 0, 1.6); else if (d < 3) k = Math.max(k, 5 - clamp(sl * .1, 0, 1.4)); b.set(x, y, hz(lit[n > .63 ? 1 : 0][clamp(k | 0, 0, 7)])); }
    if (hash2(x, 3, 214) > .52) { const h = 1 + (hash2(x, 4, 214) * 4 | 0); for (let j = 1; j <= h; j++) b.set(x + (j > 2 ? (hash2(x, 5, 214) > .5 ? 1 : -1) : 0), y0 - j, hz(G0[j === h ? 6 : 4])); } }
  /* редкие кустики, цветы и проплешины земли */
  for (const [x, d, w] of [[752, 30, 15], [842, 14, 22], [884, 26, 17], [914, 20, 19], [946, 28, 13]]) { const y = U - 6 - howeTop(x) + d; for (let i = -w >> 1; i < w >> 1; i++) for (let j = 0; j < 3; j++) if (vnoise((x + i) / 4, j, 215) > .4) b.set(x + i, y + j + Math.abs(i) * .15, hz(HUE.soil[j ? 3 : 4])); }
  /* бордюр: валуны по подошве */
  for (const [x, w, h, s] of [[741, 25, 15, 1], [834, 23, 14, 9], [893, 30, 17, 4], [921, 25, 15, 5], [951, 22, 12, 8]]) boulderOf(b, x, Y(x) + 2, w, h, 220 + s, { moss: .5, tint: hz });
  /* каменный лоб: стены раскрываются от входа и сходят в траву */
  const base = U - 6, [d0, d1] = HOWE.door, H = HOWE.top, r = HUE.carve, q = HUE.rock, wing = x => { const d = x < d0 ? d0 - x : x > d1 ? x - d1 : 0; return Math.min(howeTop(x) - 2, H + 20 - Math.pow(d / 27, 1.5) * 38); };
  dryWall(b, d0 - 29, d1 + 30, base + 1, wing, 231); for (let x = d0 - 29; x < d1 + 30; x++) { const t = Math.round(wing(x)); if (t < 8) continue; const n = vnoise(x / 4, 2, 232); for (let j = -2; j < 1 + n * 6; j++) b.set(x, base + 1 - t + j, hz(HUE.moss[clamp(j < -1 ? 4 : j < 1 ? 3 : 2, 0, 4)])); }
  /* проём: ступени вниз и темнота */
  for (let x = d0; x < d1; x++) for (let y = base - H; y <= base; y++) { const u = (x - d0) / (d1 - d0), v = (y - base + H) / H; let c = hex('#080a0a'); if (u < .17) c = r[v > .3 ? 2 : 1]; else if (u > .88) c = r[1]; else for (const [s, y1, x0, x2] of [[0, 1, .17, .88], [1, 6, .24, .8], [2, 10, .3, .73]]) if (u > x0 && u < x2 && base - y >= y1 - 1 && base - y < y1 + (s ? 1 : 3)) c = r[[4, 2, 1][s]]; if (v < .16) c = mix(c, hex('#050606'), .6); b.set(x, y, c); }
  /* стоячие камни входа, перемычка с ладьёй и рунами, над ней плита с завитком */
  const post = (x, w, h, s) => { for (let i = 0; i < w; i++) { const t = base - h - Math.round(vnoise(i / 4, 1, s) * 2); for (let y = t; y <= base + 1; y++) b.set(x + i, y, r[clamp((i < 2 ? 2 : i > w - 3 ? 5 : 4) + (vnoise((x + i) / 6, y / 11, s) > .68 ? 1 : 0) - (y > base - 3 ? 1 : 0) + (y === t ? 2 : 0), 0, 7)]); } b.rect(x - 1, base - h, 1, h + 1, r[0]); b.rect(x + w, base - h, 1, h + 1, r[0]); };
  post(d0 - 11, 11, H + 1, 241); post(d1, 11, H + 1, 242); for (const [x, s] of [[d0 - 8, 3], [d1 + 3, 6]]) for (let j = 0; j < 3; j++) { rune9(b, x + 1, base - 40 + j * 12, s + j, r[6]); rune9(b, x, base - 40 + j * 12, s + j, r[1]); }
  { const x0 = d0 - 17, x1 = d1 + 18, y0 = base - H - 14; b.poly([x0 + 2, y0 + 15, x0, y0 + 4, x0 + 5, y0, x1 - 8, y0 - 1, x1, y0 + 4, x1 - 1, y0 + 15], r[0]); for (let y = y0 + 1; y < y0 + 14; y++) for (let x = x0 + 1; x < x1 - 1; x++) { if (!b.get(x, y) || b.get(x, y) !== r[0]) continue; b.set(x, y, r[clamp(4 + (y < y0 + 3 ? 2 : 0) - (y > y0 + 11 ? 2 : 0) + (vnoise(x / 11, y / 5, 243) > .64 ? 1 : 0) - (x < x0 + 5 ? 1 : 0), 0, 7)]); } shipSign(b, HOWE.x - 11, y0 + 4, r, 4); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const x = HOWE.x - 3 + s * (19 + i * 8); rune9(b, x + 1, y0 + 4, i * 3 + s + 2, r[6]); rune9(b, x, y0 + 4, i * 3 + s + 2, r[1]); } }
  /* порог: три плиты, вытоптанная земля */
  for (const [x, w, k] of [[d0 - 12, 19, 5], [d0 + 7, 22, 6], [d1 - 4, 20, 5]]) { b.rect(x, base + 1, w - 1, 3, r[k]); b.rect(x, base + 1, w - 1, 1, r[7]); b.rect(x + w - 1, base + 1, 1, 3, r[0]); b.rect(x, base + 4, w, 1, r[1]); }
}
/* плита-дверь: выбит свернувшийся змей, по краю руны */
const howeSlab = () => made('howeslab', () => {
  const w = 42, h = 58, b = new Buf(w, h), r = HUE.carve; b.poly([3, h, 1, 14, 6, 4, 20, 1, 34, 3, 41, 13, 39, h], r[0]); for (let y = 1; y < h; y++) for (let x = 1; x < w - 1; x++) { if (b.get(x, y) !== r[0] || !b.get(x + 1, y) || !b.get(x - 1, y)) continue; b.set(x, y, r[clamp((x < 5 ? 3 : x > w - 6 ? 6 : 5) + (vnoise(x / 9, y / 7, 251) > .66 ? 1 : 0) - (vnoise(x / 9, y / 7, 251) < .24 ? 1 : 0) - (y > h - 5 ? 2 : 0) + (b.get(x, y - 1) === 0 ? 1 : 0), 0, 7)]); }
  volute(b, 21, 24, 13, r, 5); b.poly([31, 20, 37, 16, 36, 22, 32, 25], r[1]); b.rect(34, 18, 2, 2, r[7]); for (let i = 0; i < 4; i++) { rune9(b, 7 + i * 8, 44, i * 2 + 1, r[7]); rune9(b, 6 + i * 8, 44, i * 2 + 1, r[1]); } b.rect(5, 40, 32, 1, r[2]); b.rect(5, 41, 32, 1, r[6]); b.path([30, 3, 27, 12, 31, 19], r[1]); for (let i = 3; i < 38; i++) { const n = vnoise(i / 4, 1, 252); if (n > .46) b.rect(i, 1 + Math.abs(i - 20) * .16, 1, 2 + n * 5, HUE.moss[n > .66 ? 3 : 2]); } return b.canvas();
});
/* три рывка: упёрся, сдвинул, перехватил ноги */
const HEAVE = t => { const u = clamp((t - .5) / .5, 0, 3), n = Math.min(2, u | 0); return (n + smooth(Math.min(1, (u - n) * 1.4))) / 3; };
function updHowe(dt) { const q = HOWE; if (q.go) { q.go += dt; q.k = HEAVE(q.go); if (P.state === 'cast') P.x = q.x + 36 - 37 * q.k; if (q.go > 2.3) q.go = 0; } else q.k = G.taken.barrow ? 1 : 0; }
function drawHowe(X, Y, w, dt) {
  const q = HOWE, sx = X(q.x); if (sx < -120 || sx > w + 120) return;
  const k = q.k, busy = q.go > .5 && q.go < 2, x = X(q.x - 21 - 37 * k) + (busy ? Math.round(Math.sin(G.t * 60)) * .5 : 0), y = Y(-6) - 57 + (busy ? Math.abs(Math.sin(q.go * 9)) * -1 : 0); g.save(); g.translate(x + 21, y + 58); g.rotate(-.05 * k); g.drawImage(howeSlab(), -21, -58); g.restore();
  if (k > .3) { addLight(q.x, -6 - 16, 40, '#ff9d4c', .22 * k + Math.sin(G.t * 7) * .03, .1); if (Math.random() < dt * 5 * k) part(q.x + rnd(-13, 13), -6 - rnd(2, 8), rnd(-5, 5), rnd(-12, -3), rnd(1.4, 2.6), pick([hex('#8fa3a0'), hex('#6f8582')]), { g: -3, drag: .5, floor: false }); }
}
/* сдвинуть плиту: упор плечом, камень скребёт, из щели тянет холодом */
ANIM.heroPush = [[0, P_IDLE], K(.34, { ln: 9, hx: -2, hy: 2, hdx: 2, hdy: 1, nod: 4, ax: 13, ay: 1, ab: 3, wa: 112, bx: 14, by: -2, bb: 3, f1x: 8, f2x: -8, f2p: -.3 }, easeOut), ...[0, 1, 2].flatMap(i => { const a = i & 1 ? 'f2' : 'f1', z = i & 1 ? 'f1' : 'f2', p = (o, f) => ({ hx: -1, hy: 2, hdx: 3, hdy: 1, ax: 14, ay: 1, ab: 3, wa: 112, bx: 15, by: -2, bb: 3, ...o, ...f }); return [K(.5 + i * .5, p({ ln: 14, nod: 6 }, { [a + 'x']: 8, [z + 'x']: -9, [z + 'p']: -.4 })), K(.72 + i * .5, p({ ln: 20, nod: 11, hy: 2.8 }, { [a + 'x']: 0, [z + 'x']: -14, [z + 'p']: -.7 }), easeOut), K(.9 + i * .5, p({ ln: 16, nod: 8, hy: 1.6 }, { [a + 'x']: -5, [z + 'x']: 0, [z + 'y']: -4, [a + 'p']: -.3 }))]; }), K(2.02, { ln: 12, hx: -1, hy: 2, hdx: 3, hdy: 1, nod: 8, ax: 13, ay: 3, ab: 3, wa: 118, bx: 14, by: 0, bb: 3, f1x: -7, f2x: 7 }), K(2.35, P_IDLE)];
function howePrompt() {
  const q = HOWE; if (G.taken.barrow || q.go || P.air || Math.abs(P.x - q.x) > 24) return null; return { s: 'Сдвинуть плиту', x: q.x, up: 66, run: () => strollTo(q.x + 36, () => {
    P.face = -1; pSet('cast'); P.act = 'heroPush'; P.inv = 3; q.go = .001; later(.5, () => { snd('grind', q.x, 1.3); snd('stone', q.x); shake(1.6); for (const r of RAVENS) if (r.s === 'sit' && Math.abs(r.x0 - q.x) < 200) r.near = 1; }); for (let i = 0; i < 3; i++) later(.54 + i * .5, () => { FX.dust(q.x - 21 - 12 * i, 7, 16, 30); FX.dust(P.x + 12, 3, 6, 18); snd('stepStone', q.x, .7); if (i) snd('grind', q.x, .8); shake(1.4); buzz('hit'); });
    later(2, () => { snd('slam', q.x - 40, .8); shake(3); FX.dust(q.x - 56, 9, 14, 40); snd('hall', q.x, .8); }); later(2.35, () => { G.taken.barrow = 1; if (P.state === 'cast') pSet('move'); FX.text(q.x, P.y - 74, 'Снизу тянет холодом', C.gold[2]); saveGame(); });
  }) };
}
/* ---------- ход от ладьи к заставе ---------- */
/* проезд под стеной: своды уходят в глубину, ступени вниз, в самом низу холодный отсвет */
const PORT = { x: 1255, w: 48, h: 69, k: 0, go: 0 };
function gateHollow(b, G0) {
  const r = HUE.carve, cx = PORT.x, ring = (hw, top, low, c) => { for (let y = G0 - top; y < G0 - low; y++) for (let x = cx - hw; x < cx + hw; x++) { const yt = G0 - top + hw, d = Math.abs(x + .5 - cx); if (y < yt && Math.hypot(d, y - yt) > hw) continue; const q = c(x, y); if (q) b.set(x, y, q); } };
  ring(25, 70, 0, (x, y) => { const n = (y - G0 + 200) / 9 | 0, s = ((y - G0 + 200) % 9 | 0) === 0; return x < cx ? hex(s ? '#0c0f0e' : '#171b19') : hex(s || (x + n * 5) % 13 === 0 ? '#10140f' : '#262c27'); });
  for (const [hw, top, low, a, z] of [[20, 63, 5, '#22282a', '#151a1b'], [15, 55, 13, '#1a2226', '#10171a'], [10, 46, 20, '#1b2c33', '#0f1b20']]) { ring(hw + 1, top + 1, low, () => hex('#080a0a')); ring(hw, top, low, (x, y) => hex(x > cx + hw - 3 ? a : z)); b.rect(cx - hw, G0 - low, hw * 2, 1, r[hw > 16 ? 5 : hw > 12 ? 4 : 3]); b.rect(cx - hw, G0 - low + 1, hw * 2, 2, r[hw > 16 ? 2 : 1]); }
  ring(6, 36, 25, (x, y) => mix(hex('#3f7487'), hex('#132830'), clamp((G0 - y - 25) / 12, 0, 1))); b.rect(cx - 25, G0 - 2, 50, 2, r[4]); b.rect(cx - 25, G0 - 2, 50, 1, r[6]);
}
/* решётка живая: up — на сколько поднята сверх половины */
const grille = up => made('grille' + up, () => {
  const w = PORT.w, h = PORT.h, b = new Buf(w, h), m = HUE.iron, low = h - 34 - up; for (let y = 0; y < low; y++) for (let x = 0; x < w; x++) { const d = Math.abs(x + .5 - w / 2); if (y < 24 && Math.hypot(d, y - 24) > 24) continue; if (x % 8 < 2) b.set(x, y, m[x % 8 ? 4 : 2]); else if ((y + up + 3) % 9 === 0) b.set(x, y, m[3]); }
  for (let x = 0; x < w; x += 8) for (let j = 0; j < 4; j++) { const y = low + j; if (y < h && (y > 24 || Math.hypot(Math.abs(x + 1 - w / 2), y - 24) < 24)) { if (j < 3) b.set(x, y, m[3]); b.set(x + 1, y, m[4]); } } return b.canvas();
});
function updPort(dt) { const q = PORT, open = G.won.tomb; if (!open) q.k = q.go = 0; else if (G.taken.port) q.k = 1; else if (Math.abs(P.x - q.x) < 150 && level(ground(q.x), 30) && P.state !== 'stroll') { if (!q.go) { snd('chain', q.x); snd('grind', q.x, .7); } q.go += dt; q.k = smooth(clamp(q.go / 1.7, 0, 1)); if (q.go > 1.7) { G.taken.port = 1; snd('clang', q.x, .8); shake(1.4); saveGame(); } } }
function drawPort(X, Y, w) { const q = PORT, sx = X(q.x - q.w / 2); if (sx < -60 || sx > w + 20) return; g.drawImage(grille(Math.round(q.k * 30)), sx, Y(ground(q.x)) - 67); if (q.k > .3) addLight(q.x, ground(q.x) - 26, 34, CHILLF, .34 * q.k, .12); }
/* в зале ладьи: плита в торце уходит вверх, сверху падает дневной свет */
const RISE = { x: 3244, w: 26, h: 50, k: 0, t: 0 };
const riseSlab = () => made('riseslab', () => { const w = RISE.w, h = RISE.h, b = new Buf(w, h), r = HUE.carve; b.rect(0, 0, w, h, wash(r, 3, 9, 7, 461)); b.rect(0, 0, 2, h, r[1]); b.rect(w - 2, 0, 1, h, r[5]); b.rect(w - 1, 0, 1, h, r[1]); b.rect(3, 3, w - 7, 1, r[1]); b.rect(3, 4, w - 7, 1, r[5]); shipSign(b, 1, 14, r, 3); for (let i = 0; i < 3; i++) { rune9(b, 4 + i * 7, 30, i * 3 + 2, r[5]); rune9(b, 3 + i * 7, 30, i * 3 + 2, r[0]); } b.rect(0, h - 3, w, 1, r[5]); b.rect(0, h - 2, w, 2, r[1]); return b.canvas(); });
function riseArt(b, f) {
  const r = HUE.carve, { x: cx, w, h } = RISE, x0 = cx - w / 2; for (let y = f - h; y < f; y++) for (let x = x0; x < x0 + w; x++) { const v = (f - y) / h, u = (x - x0) / w; let c = mix(hex('#20303a'), hex('#0c1116'), clamp(v * 1.2, 0, 1)); for (let i = 0; i < 6; i++) { const a = 3 + i * 6, q = 2 + i * 1.7; if (f - y > a - 6 && f - y <= a && x > x0 + q && x < x0 + w - q) c = f - y === a ? mix(r[6], hex('#a9c4cc'), i * .13) : mix(r[2], hex('#4a626c'), i * .15); } if (v > .72 && Math.abs(u - .5) < .3) c = mix(hex('#8fb2bd'), hex('#d8e8e6'), (v - .72) * 3.4); if (u < .06) c = r[0]; b.set(x, y, c); }
  for (const s of [-1, 1]) { const x = s < 0 ? x0 - 6 : x0 + w; b.rect(x, f - h - 1, 6, h + 1, wash(r, s < 0 ? 3 : 4, 5, 9, 463 + s)); b.rect(x, f - h, 1, h, r[s < 0 ? 1 : 5]); b.rect(x + 5, f - h, 1, h, r[s < 0 ? 5 : 1]); } b.rect(x0 - 9, f - h - 11, w + 18, 11, wash(r, 4, 11, 5, 465)); b.rect(x0 - 9, f - h - 11, w + 18, 1, r[7]); b.rect(x0 - 9, f - h - 1, w + 18, 1, r[1]); chisel(b, cx - 8, f - h - 9, 17, 7, 'weave', r, 4);
}
function updRise(dt) { const q = RISE, open = G.bossDead && !G.inBoss; if (!open) { q.k = q.t = 0; return; } if (G.taken.rise) { q.k = 1; return; } q.t += dt; if (q.t > 2.6) { if (!q.on) { q.on = 1; snd('grind', q.x, 1.2); shake(1.6); } if (Math.random() < dt * 16) part(q.x + rnd(-13, 13), -F4 - RISE.h * q.k, rnd(-12, 12), 20, .9, pick(C.stone || C.dust), { g: 300 }); q.k = smooth(clamp((q.t - 2.6) / 2.2, 0, 1)); if (q.k >= 1) { G.taken.rise = 1; q.on = 0; snd('slam', q.x, .6); saveGame(); } } }
function drawRise(X, Y, w) {
  const q = RISE, sx = X(q.x - q.w / 2), n = Math.round(q.h * q.k), y = Y(-F4) - 5 - q.h; if (sx < -140 || sx > w + 40) return; if (n < q.h) g.drawImage(riseSlab(), 0, n, q.w, q.h - n, sx, y, q.w, q.h - n);
  if (q.k > 0) { addLight(q.x, -F4 - 22, 60, '#c4dce0', .62 * q.k, .1 * q.k); g.save(); g.globalCompositeOperation = 'lighter'; for (const [d, wd, a] of [[0, 20, .07], [5, 10, .06]]) { g.globalAlpha = a * q.k; g.fillStyle = '#b8d4da'; g.beginPath(); g.moveTo(sx + 3 + d, y + q.h * .2); g.lineTo(sx + 3 + d + wd, y + q.h * .2); g.lineTo(sx - 46 + d + wd, y + q.h + 6); g.lineTo(sx - 84 + d, y + q.h + 6); g.fill(); } g.restore(); if (Math.random() < .09) part(q.x - rnd(0, 60), -F4 - rnd(6, 48), rnd(-6, 2), rnd(-3, 5), rnd(1.5, 3), hex('#cfe2e2'), { g: 0, drag: .4, floor: false, glow: true }); }
}
{
  const L = LANDS.road, back = L.back, prompt = L.prompt, upd = L.upd; Object.assign(L, { upd: dt => { upd?.(dt); updHowe(dt); updPort(dt); }, back: (X, Y, w, dt, SX, SY) => { back?.(X, Y, w, dt, SX, SY); drawHowe(X, Y, w, dt); drawPort(X, Y, w); }, prompt: () => prompt?.() || howePrompt() });
  L.exits.push({ x: HOWE.x, r: 17, s: 'Войти в усыпальницу', to: 'tomb', at: 40, up: F0, walk: 44, face: 1, when: () => G.taken.barrow }, { x: PORT.x, r: 19, s: () => G.won.tomb ? 'Спуститься к ладье' : 'Пройти под решётку', to: 'tomb', at: 3236, up: F4, walk: 34, face: -1, shut: 'Заперто изнутри', when: () => G.won.tomb });
  const T = LANDS.tomb, w = { upd: T.upd, back: T.back }; T.exits.push({ x: 3238, h: F4, r: 15, s: 'Подняться к заставе', to: 'road', at: PORT.x, walk: 24, face: 1, when: () => G.bossDead && !G.inBoss && RISE.k > .9 });
  Object.assign(T, { upd: dt => { w.upd(dt); updRise(dt); }, back: (X, Y, W, dt, SX, SY) => { w.back(X, Y, W, dt, SX, SY); drawRise(X, Y, W); } });
}
