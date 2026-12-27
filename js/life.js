'use strict';
/* Живое и отзывчивое: пёс у костра, олень в лесу, крысы, рыба в реке, сторожевые огни, надписи на камнях, люди, которым не всё равно. */

/* цепочка сужающихся звеньев: хвост, шея, нога */
function sinew(b, P, R, paint) { for (let i = 0; i + 1 < P.length; i++) b.capsule(P[i][0], P[i][1], R[i], P[i + 1][0], P[i + 1][1], R[i + 1], paint); }

/* ---------- пёс: сам он в folk.js ---------- */
/* герой сам подходит на нужное место и только потом делает дело */
function strollTo(x, then) { if (Math.abs(x - P.x) < 1.5) then(); else { P.stroll = { x, then }; pSet('stroll'); } }
function petHound() {
  const stroke = () => {
    P.face = -1; pSet('pet'); HOUND.joy = 3.2; later(.45, () => { snd('woof', HOUND.x); for (let i = 0; i < 3; i++) later(.2 + i * .3, () => G.floats.push({ x: HOUND.x + 2 + rnd(-9, 9), y: ground(HOUND.x) - 32, s: '♥', c: hex('#e0604a'), t: 0 })); });
    if (!G.seen.garm) { G.seen.garm = 1; later(1.5, () => bark(1, 'Его зовут Гарм. Грозный только на вид.')); }
  }; strollTo(HOUND.x + 27, stroke);
}

/* ---------- олень ---------- */
/* живой скелет, как у варга: таз, грудь, шея и голова — кости, ноги сами находят суставы. Голова с рогами — рисунок с такими же глазами, как у всех */
const DEERC = ramp('#1b1814 #372b21 #55432f #7b6243 #9c805a #cdb78c'), ANTLER = ramp('#4b3a27 #7d6646 #b39a6d');
headArt('deer', [
  '.....2222.......',
  '...2222333......',
  '..2222233333....',
  '..22kkk2kkk3....',
  '..12kyy2kyy33...',
  '..12kyy2kyy333..',
  '...1222223334nn.',
  '....11223344445n',
  '......1122444455',
  '........112444..',
], { 1: DEERC[1], 2: DEERC[2], 3: DEERC[3], 4: DEERC[4], 5: DEERC[5], y: hex('#fff1cf'), n: hex('#17151a') });
{ /* рога: по одной дуге над каждым глазом, ветви смотрят вверх */
  const h = _heads.deer, b = new Buf(24, 32), y0 = 20; const horn = (x, y, w, c, d) => { b.path([x, y, x - 3 + w, y - 5, x - 2 + w, y - 11, x + 3 + w, y - 17], c, 2); b.path([x + 3 + w, y - 17, x + 4 + w, y - 19], c); for (const [u, v, i, j] of [[-3, -5, 1, -9], [-2, -10, -6, -14], [0, -13, 5, -14]]) b.path([x + u + w, y + v, x + i + w, y + j], c); b.path([x - 3 + w, y - 6, x - 2 + w, y - 11], d); b.path([x - 2 + w, y - 11, x + 2 + w, y - 16], d); };
  horn(13, y0 + 1, 1, ANTLER[0], ANTLER[1]); horn(8, y0 + 1, 0, ANTLER[1], ANTLER[2]); b.blit(h, 3, y0); _heads.deer = b; const m = new Buf(b.w, b.h); for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) m.d[y * b.w + x] = b.d[y * b.w + b.w - 1 - x]; _heads['deer<'] = m; }
LIT.add(hex('#fff1cf')); LIDS.deer = LIDS['deer<'] = [DEERC[2], DEERC[0]]; THIN.add('deer'); THIN.add('deer<');
const STAG = { x: 0, x0: 832, max: 1020, s: 'graze', t: 0, k: 1, dir: -1, n: 1, nv: 0, g: 0, gv: 0, lk: 1, ph: 0, buf: new Buf(104, 92), cv: document.createElement('canvas') };
function resetStag() { Object.assign(STAG, { x: STAG.x0, s: 'graze', t: 0, k: 1, dir: -1, n: 1, nv: 0, g: 0, gv: 0, lk: 1, ph: 0 }); }
function updStag(dt) {
  if (!(STAG.x0 > 0)) return; const s = STAG, d = Math.abs(P.x - s.x); s.t += dt; if (s.s === 'gone') return;
  if (s.s === 'graze' && (d < 165 || G.shake > 2) && s.t > 1) { s.s = 'look'; s.t = 0; } else if (s.s === 'look') { if (d < 96 || G.shake > 3) { s.s = 'run'; s.t = 0; s.dir = P.x < s.x ? 1 : -1; s.ph = 0; s.gv += 6; snd('rustle', s.x, .8); } else if (s.t > 4 && d > 200) { s.s = 'graze'; s.t = 0; } }
  else if (s.s === 'run') { s.x += s.dir * 150 * dt * smooth(s.t * 5); s.k = clamp(1.5 - s.t * .62, 0, 1); s.ph += dt * 2.5; if (s.k <= 0) s.s = 'gone'; }
  /* шея опускается и поднимается пружиной: то щиплет, то слушает */
  const spr = (k, v, to, w, z) => { s[v] += ((to - s[k]) * w * w - s[v] * 2 * z * w) * dt; s[k] += s[v] * dt; }; spr('n', 'nv', s.s !== 'graze' ? 0 : s.t % 12 > 8.4 ? .12 : 1, s.s === 'graze' ? 3.4 : 9, .8); spr('g', 'gv', s.s === 'run' ? 1 : 0, 12, .9);
  const to = s.s === 'graze' ? 1 : (P.x - s.x) * s.dir < 0 && s.s === 'look' ? -1 : 1; s.lk += clamp(to - s.lk, -dt * 7, dt * 7);
}
/* p: n — шея опущена, g — скачка, look — куда повёрнута голова */
function stagArt(b, X, Y, p, only) {
  const R = DEERC, g1 = p.g, u = p.ph, C = q => Math.cos((u - q) * TAU), hx = X - 10 - g1 * C(.93) * 2.4, hy = Y - 21 - g1 * (C(.17) * 2.6 + 3.4) + p.br * .3, cx = X + 9 + g1 * (C(.93) * 1.6 + 1), cy = Y - 21.6 - g1 * (C(.62) * 2.6 + 3.4) - p.br * .5 + p.n * 1.2;
  const na = lerp(-64, 48, p.n) + g1 * (24 - C(.5) * 9), nl = lerp(15, 17, p.n), nx = cx + 4, ny = cy - 2.6, gx = nx + Math.cos(na * RAD) * nl, gy = ny + Math.sin(na * RAD) * nl, F = p.look < 0 ? -1 : 1, hd = lerp(2, 52, p.n) + p.nod - g1 * 8, H = headAt(p.look < 0 ? 'deer<' : 'deer', hd * F, 0, p.lid), hw = Math.cos(hd * RAD), hz = Math.sin(hd * RAD), put = (u, v) => [F * (u * hw - v * hz), u * hz + v * hw], [ju, jv] = put(-6, 10.4), mx = gx - ju, my = gy - jv; if (only) return [mx - H.ox, my - H.oy];
  const leg = (n, back, far) => {
    const jx = back ? hx - 1.6 + (far ? 3 : 0) : cx + .6 + (far ? 3 : 0), jy = back ? hy + 2.4 : cy + 3.4, f = p[n], x0 = back ? -11.6 + (far ? 4 : 0) : 9 + (far ? 4 : 0), m = back ? 6 : 5.4, al = (back ? .16 : -.02) + f[2] * .8, l1 = back ? 8 : 7.6, l2 = back ? 7.6 : 7, fx = X + x0 + f[0], fy = Y - 1 + f[1], ox = -Math.sin(al) * m, ay = -Math.cos(al) * m, e = bones(jx, jy, fx + ox, fy + ay, l1, l2, back ? -1 : 1, back ? 3.4 : 1.6), kx = e[2], ky = e[3], tx = kx - ox, ty = ky - ay, c = R[far ? 1 : 2];
    if (!far) b.capsule(jx, jy, back ? 5 : 4.2, e[0], e[1], 2.8, overShade); b.capsule(jx, jy, back ? 4.2 : 3.4, e[0], e[1], 2, c); b.capsule(e[0], e[1], 1.9, kx, ky, 1.3, c); b.capsule(kx, ky, 1.3, tx, ty - 1, 1.1, c); if (!far) b.capsule(jx + .4, jy - 1, back ? 2.6 : 2, e[0] + .4, e[1], .9, R[3]); b.rect(tx - 1, ty - 1, 3, 2, R[0]);
  };
  leg('h2', true, true); leg('f2', false, true);
  /* корпус одной кривой: круп, живот, грудь; спина светлее, брюхо в тени */
  const pt = (x, y) => { const t = clamp((x - hx) / (cx - hx), -.4, 1.5), k = clamp(t, 0, 1), y0 = lerp(hy, cy, k) + Math.sin(k * Math.PI) * .8, w = (y + .5 - y0) / lerp(6, 7, k); return R[w < -.42 ? 4 : w < .42 ? 3 : 2]; }, n = 6, at = t => [lerp(hx, cx, t), lerp(hy, cy, t) + Math.sin(t * Math.PI) * .8, lerp(6, 7, t) - Math.sin(t * Math.PI) * 1.2]; for (let i = 0; i < n; i++) { const A = at(i / n), B = at((i + 1) / n); b.capsule(A[0], A[1], A[2], B[0], B[1], B[2], pt); }
  /* хвост и светлое подхвостье */
  b.ellipse(hx - 5, hy - .4, 1.8, 2.8, R[5]); { const a = (118 - p.tail * 78 - g1 * 60) * RAD; b.capsule(hx - 5.4, hy - 2.6, 1.7, hx - 5.4 + Math.cos(a) * 4 - 1.4, hy - 2.6 + Math.sin(a) * 4.4, 1, R[4]); }
  leg('h1', true, false); leg('f1', false, false);
  b.capsule(nx - 2, ny + 2, 5.4, gx, gy, 3.2, (x, y) => { const dx = gx - nx, dy = gy - ny, l = Math.hypot(dx, dy), w = (-(x + .5 - nx) * dy + (y + .5 - ny) * dx) / l; return R[w < -1 ? 2 : w > 2.6 ? 4 : 3]; });
  const ear = (x, y, fl, c, d) => { const L = (-2.5 - fl * .5), q = (r, v) => { const a = x + Math.cos(L) * r - Math.sin(L) * v, z = y + Math.sin(L) * r + Math.cos(L) * v; const o = put(a, z); return [mx + o[0], my + o[1]]; }; b.poly([...q(-1, -1.9), ...q(6.4, .2), ...q(-1, 1.9)], c); b.poly([...q(1, -.7), ...q(4.4, .2), ...q(1, .8)], d); };
  b.blit(H.b, rn(mx - H.ox), rn(my - H.oy)); ear(-6.6, 7, p.ear, R[2], hex('#a07a62'));
}
function drawStag(X, Y, w) {
  const s = STAG; if (s.s === 'gone' || !(s.x0 > 0)) return; const c0 = V.ex + V.w / 2, px = (s.x - c0) * .86 + V.w / 2; if (px < -60 || px > w + 60) return; const py = V.gy + (V.eh - heightAt(clamp(s.x, 0, s.max))) * .86 - 4, T = G.t, fl = (q, d) => Math.max(0, 1 - Math.abs((T + q) % d - .14) / .14), chew = s.n > .8 ? Math.max(0, Math.sin(T * .9)) : 0;
  const f = (l, g0) => { const a = footAt(s.ph - l, .28, 13, 9, .9); return [a[0] * s.g + g0, a[1] * s.g, a[2] * s.g]; }, p = { n: s.n, g: s.g, ph: s.ph, look: s.lk, br: Math.sin(T * 1.9), nod: Math.sin(T * 7.4) * 2.6 * chew + Math.sin(T * .8) * 2 * (1 - s.g), tail: fl(1, 4.3) + fl(3.2, 7.1), ear: fl(0, 3.7) * 1.4 + fl(2, 6.1), lid: T % 4.7 < .13 ? 0 : 1, h1: f(0, 0), h2: f(.1, 0), f1: f(.46, s.s === 'graze' ? 2 : 0), f2: f(.56, s.s === 'graze' ? -3 : 0) };
  const b = s.buf.clear(), ox = 46, oy = 84, A = stagArt(b, ox, oy, p, true), fx = rn(A[0]) - A[0], fy = rn(A[1]) - A[1]; stagArt(b, ox + fx, oy + fy, p); b.canvas(s.cv);
  g.globalAlpha = s.k; if (s.dir < 0) { g.save(); g.translate(farX(px + ox + fx), 0); g.scale(-1, 1); g.drawImage(s.cv, 0, farY(py - oy - fy)); g.restore(); } else g.drawImage(s.cv, farX(px - ox - fx), farY(py - oy - fy)); g.globalAlpha = 1;
}

/* ---------- крысы ---------- */
const RATC = ramp('#1f1915 #3a3029 #54463a #73604f'), RATPINK = ramp('#6b4a42 #9c7466');
const newRat = (x, i) => ({ x0: x, x, i, s: 'sit', t: i, dir: 1, g: 0, ph: 0, buf: new Buf(40, 22), cv: document.createElement('canvas') });
const RATS = [[1246, 0], [2588, 0], [2606, 0], [3034, 1], [3064, 1]].map(([x], i) => newRat(x, i));
function updRats(dt) { for (const r of RATS) { r.t += dt; const d = r.x - P.x; if (r.s === 'sit' && G.taken.ratking !== 1 && Math.abs(d) < 58 && Math.abs(d) > 1 && level(gOf(r))) { r.s = 'run'; r.t = 0; r.dir = Math.sign(d); snd('squeak', r.x); } r.g += ((r.s === 'run' ? 1 : 0) - r.g) * Math.min(1, dt * 14); if (r.s === 'run') { const v = 128 * smooth(r.t * 6); r.x += r.dir * v * dt; r.ph += v * dt / 19; if (r.t > 1.1 || inPit(r.x)) r.s = 'gone'; } } }
/* сидит столбиком и нюхает, а бежит скачками: спина складывается и вытягивается, хвост волной */
function ratArt(b, X, Y, p) {
  const u = p.ph * TAU, g1 = p.g, up = p.up * (1 - g1), hop = g1 * Math.max(0, Math.sin(u)) * 1.6, st = g1 * Math.cos(u), hx = X - 3.6 - st, hy = Y - 3 - hop, cx = X + 2.4 + st - up * 2.6, cy = Y - 3 - hop - up * 3.4, nx = cx + 3 - up * .8, ny = cy - .9 - up * 1.8, C = RATC, leg = (x, y, f, c) => { const s = Math.sin(u + f), v = Math.cos(u + f); b.capsule(x, y, 1, x + s * 2.6 * g1, Math.min(Y - .6, Y - .6 - Math.max(0, v) * 1.6 * g1), .7, c); };
  const tail = []; for (let i = 0; i < 5; i++) tail.push([hx - 2 - i * 2.5, lerp(Y - 1.2, hy + .4, g1) + Math.sin(p.w - i * 1.1) * (.3 + g1 * 1.1) * i * .45]); sinew(b, tail, [1, .9, .8, .7, .6], RATPINK[0]);
  leg(hx + 1, hy + 1, .5, C[0]); leg(cx, cy + 1.4 + up, 3.4, C[0]);
  b.capsule(hx, hy, 2.6 + up * .5, cx, cy, 2, (x, y) => C[y + .5 < lerp(hy, cy, clamp((x - hx) / (cx - hx || 1), 0, 1)) - .6 ? 2 : 1]); b.capsule(cx, cy, 1.9, nx, ny, 1.7, C[2]); b.capsule(nx, ny, 1.6, nx + 2.4, ny + .7 - p.sn * .5, .8, C[2]);
  leg(hx, hy + 1.4, 0, C[1]); leg(cx - .6, cy + 1.6 + up * 1.2, 2.9, C[1]); b.ellipse(nx - .8, ny - 1.6, 1.3, 1.3, C[3]); b.set(rn(nx - .8), rn(ny - 1.6), RATPINK[1]); b.set(rn(nx + 1), rn(ny - .4), hex('#ffe08a')); b.set(rn(nx + 3), rn(ny + .6 - p.sn * .5), RATPINK[1]);
}
function drawRats(SX, SY, w) {
  for (const r of RATS) { const x = SX(r.x); if (r.s === 'gone' || x < -24 || x > w + 24) continue; const T = G.t, b = r.buf.clear(); ratArt(b, 20, 18, { ph: r.ph, g: r.g, w: T * (r.s === 'run' ? 26 : 2.2) + r.i, up: G.taken.ratking === 1 && Math.abs(P.x - r.x) < 70 ? 1 : smooth((Math.sin(T * .9 + r.i * 2) - .3) * 3), sn: Math.max(0, Math.sin(T * 15)) * Math.max(0, Math.sin(T * 1.7 + r.i)) }); b.outline(EDGE); b.canvas(r.cv);
    g.globalAlpha = r.s === 'run' ? clamp((1.1 - r.t) * 5, 0, 1) : 1; const y = SY(gOf(r)); if (r.dir < 0) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(r.cv, -20, y - 18); g.restore(); } else g.drawImage(r.cv, x - 20, y - 18); g.globalAlpha = 1; }
}

/* ---------- рыба ---------- */
function drawFish(X, wy, w) {
  for (let i = 0; i < 2; i++) { const D = 6.4 + i * 2.7, c = G.t / D + i * .4, n = Math.floor(c), u = (c - n) * D, x0 = X(1470 + hash2(n & 1023, i, 41) * 270), d = hash2(n & 1023, i, 42) > .5 ? 1 : -1; if (u > 1.5 || x0 < -30 || x0 > w + 30) continue; const F = .8;
    if (u < F) { const v = u / F, x = PX(x0 + d * v * 24), y = PX(wy + 8 - Math.sin(v * Math.PI) * 17), t = Math.round(Math.cos(v * Math.PI) * -2.4); g.fillStyle = '#9fb6b4'; g.fillRect(x - 3, y, 7, 2); g.fillStyle = '#dbe8e2'; g.fillRect(x - 2, y + 1, 4, 1); g.fillStyle = '#6f8a8a'; g.fillRect(x - d * 5, y - t, 2, 3); g.fillRect(x, y - 1, 2, 1); }
    for (const [t0, x] of [[0, x0], [F, x0 + d * 24]]) { const v = (u - t0) / .7; if (v < 0 || v > 1) continue; const r = Math.round(2 + v * 9); g.globalAlpha = (1 - v) * .8; g.fillStyle = '#dfeae2'; g.fillRect(x - r, wy + 8, r - 1, 1); g.fillRect(x + 2, wy + 8, r - 1, 1); if (v < .4) { g.fillRect(x - 2, wy + 4 - Math.round(v * 9), 1, 2); g.fillRect(x + 2, wy + 5 - Math.round(v * 11), 1, 2); } g.globalAlpha = 1; } }
}

/* ---------- сторожевые огни ---------- */
/* чаши на столбах вдоль тракта. Зажжённая остаётся гореть и один раз наполняет рог */
const BEACONS = [{ id: 'b1', x: 1172, h: 71 }, { id: 'b2', x: 1567, h: 71 }, { id: 'b3', x: 2262, h: 80 }], beaconsLit = () => BEACONS.filter(b => G.taken[b.id]).length;
function beaconArt() { const b = new Buf(26, 14), r = HUE.iron, s = HUE.carve; b.poly([3, 3, 23, 3, 18, 10, 8, 10], r[2]); b.poly([13, 3, 23, 3, 18, 10, 13, 10], r[3]); b.rect(2, 2, 22, 2, r[4]); b.rect(13, 2, 11, 1, r[5]); b.rect(9, 10, 8, 2, s[4]); b.rect(9, 10, 8, 1, s[6]); for (let i = 0; i < 8; i++) b.rect(4 + i * 2.3, 1 + (i & 1), 2, 1, [hex('#1b1614'), hex('#3a2c26')][i & 1]); b.outline(EDGE); return b.canvas(); }
function lightBeacon(q) {
  P.face = Math.sign(q.x - P.x) || P.face; pSet('cast'); later(.5, () => {
    G.taken[q.id] = 1; const n = beaconsLit(), y = -q.h; if (q.cold) { LAND.kindle(q, n); saveGame(); return; } LAND.lamp?.(n, BEACONS.length); snd('fire', q.x); FX.embers(q.x, y - 8, 34, 90); FX.ring(q.x, y - 8, 44, '#ffc46a', .5); lamp(q.x, y - 10, 128, '#ff9d4c', .6); shake(1.4); if (P.flasks < flaskMax()) { P.flasks++; snd('heal'); FX.text(P.x, P.y - 58, 'Рог наполнен', C.gold[2]); } else FX.text(q.x, y - 30, `Огонь ${n} из ${BEACONS.length}`, C.gold[2]);
    if (n === BEACONS.length) later(.9, () => { G.banner = { s: 'ОГНИ ЗАЖЖЕНЫ', short: ['ОГНИ', 'ЗАЖЖЕНЫ'], c: 'fire', t: 0, dur: 2.8 }; spill(q.x, y - 6, 30); snd('win'); }); saveGame();
  }); later(q.cold ? LAND.gaze : 1.05, () => { if (P.state === 'cast') pSet('move'); });
}
function drawBeacons(X, Y, w, dt) {
  for (const q of BEACONS) { const x = X(q.x); if (x < -90 || x > w + 90) continue; const y = Y(-q.h); if (q.cold) { if (y > -90 && y < V.h + 120) LAND.bowl(q, x, y, dt); continue; } g.drawImage(SPR.beacon, x - 13, y - 12); if (G.taken[q.id]) { g.drawImage(fireSm.at(q.x), x - 8, y - 33); addLight(q.x, -q.h - 16, 112, '#ff9a48', .92 + Math.sin(G.t * 10 + q.x) * .07, .26); if (Math.random() < dt * 3) part(q.x + rnd(-5, 5), -q.h - 18, rnd(-8, 8), rnd(-46, -20), rnd(.6, 1.5), pick(C.ember), { g: -8, glow: true, floor: false }); } else for (let i = 0; i < 3; i++) { const u = (G.t * .3 + i / 3) % 1; g.globalAlpha = (1 - u) * .4; g.fillStyle = '#8f938c'; g.fillRect(x + Math.round(Math.sin(u * 7 + i) * 2 + u * 3), y - 11 - Math.round(u * 17), u < .5 ? 1 : 2, 2); g.globalAlpha = 1; } }
}

/* ---------- надписи ---------- */
const SIGNS = [
  { x: 850, h: 70, cold: 1, s: 'Тут спят трое. Один ударил раньше срока, другой поздно поднял щит, третий не глядел под ноги.' },
  { x: 1452, h: 58, cold: 1, s: 'Сигвард-конунг, хозяин моста. Каменщики спрятали его кремень за тонкой кладкой.' },
  { x: 1784, h: 58, cold: 1, s: 'Ульф-конунг, страж дороги. Зажги три чаши вдоль тракта, и дорога запомнит тебя.' },
  { x: 2398, h: 78, s: 'За туманом стоит Хрунгнир. Упадёт на колено — увидишь сердце. Бей туда.' },
];
function readSign(q) { G.read = { q, t: 0, x: P.x }; { const id = LAND.id + SIGNS.indexOf(q), was = readAll(); G.taken[id] = 1; if (was < STONES && readAll() >= STONES && !hasWear('body:rune')) later(2.2, () => { FX.text(P.x, P.y - 64, 'Все камни прочтены. Эйнар ждёт', C.gold[2]); snd('rally'); }); saveGame(); } snd('page', q.x); P.face = Math.sign(q.x - P.x) || P.face; }
function updRead(dt) { const r = G.read; if (!r) return; r.t += dt; if (r.out === undefined && (Math.abs(P.x - r.q.x) > 62 || r.t > 11 || P.state === 'die' || P.state === 'art' || ATK[P.state])) r.out = .3; if (r.out !== undefined && (r.out -= dt) <= 0) G.read = null; }
function drawRead(X, Y) {
  const r = G.read; if (!r) return; const k = r.out !== undefined ? r.out / .3 : clamp(r.t * 4, 0, 1), q = r.q, ls = wrapText(q.s, 168), w = Math.max(...ls.map(textWidth)) + 20, h = ls.length * 11 + 13, x = clamp(X(q.x) - (w >> 1), 4, V.w - w - 4), y = Math.max(50, Y(gOf(q)) - q.h - h - 8); let n = r.t * 46; g.globalAlpha = k;
  plaque(x, y, w, h); g.fillStyle = q.cold ? '#7fc4d8' : '#e0a452'; for (const [a, b] of [[4, 4], [w - 7, 4], [4, h - 7], [w - 7, h - 7]]) { g.fillRect(x + a + 1, y + b, 1, 3); g.fillRect(x + a, y + b + 1, 3, 1); }
  ls.forEach((l, i) => { const m = Math.min(l.length, Math.floor(n)); n -= l.length; if (m > 0) drawText(g, l.slice(0, m), x + 10, y + 6 + i * 11, CREAM, 0, INK, k); }); g.globalAlpha = 1;
}
/* руны на камне разгораются, пока их читают */
function drawRunes(X, Y) { const r = G.read; if (!r) return; const k = Math.min(1, r.t * 1.6) * (r.out !== undefined ? r.out / .3 : 1), c = r.q.cold ? '#8fe0f2' : '#ffc46a'; g.globalAlpha = k * (.75 + .25 * Math.sin(G.t * 5)); for (const [x, y, n] of RUNES) if (Math.abs(x - r.q.x) < 34 && !(DEEP && Math.abs(y - WORLD_UP - gOf(r.q) + 40) > 60)) g.drawImage(runeGlow(n, c), X(x) - 1, Y(y - WORLD_UP) - 1); g.globalAlpha = 1; addLight(r.q.x, gOf(r.q) - 34, 72, r.q.cold ? '#5fb8d8' : '#ffb45a', k * .8, .3); }
const _rg = new Map(); function runeGlow(n, c) { const key = n + c; let q = _rg.get(key); if (!q) { const b = new Buf(11, 14); rune9(b, 1, 1, n, hex(c)); q = b.canvas(); _rg.set(key, q); } return q; }

/* ---------- люди отзываются ---------- */
function bark(i, s) { const n = NPCS[i]; if (!n || G.bossDead) return; for (const o of NPCS) if (o !== n) o.talk = Math.min(o.talk, .1); n.bark = s; n.talk = 5.2; n.cd = 8; }
const GRUMBLE = [[1, 'Эй! Чем тебе бочка помешала?'], [0, 'Горшки бей. Меч береги.'], [2, 'Ладно. Всё равно на дрова.'], [1, 'Там было пиво, между прочим.']];
function onBroke(p) { if (LAND.id !== 'road' || p.x > 460 || G.t - (G.barkT || -99) < 7 || G.mode !== 'play') return; G.barkT = G.t; const n = G.grum = (G.grum ?? -1) + 1; bark(...GRUMBLE[n % GRUMBLE.length]); }
const DRILL = { 5: 'Так его! Держи кнопку удара — выйдет тяжёлый.', 13: 'Четвёртый удар подряд самый злой. Запомни.', 26: 'Хватит, соломы не напасёшься!' };
function onDrill(n) { if (DRILL[n]) bark(2, DRILL[n]); }

/* ---------- вместе ---------- */
function buildLife() {
  resetStag(); SPR.beacon = beaconArt();
}
function resetLife() { resetStag(); for (const r of RATS) Object.assign(r, { x: r.x0, s: 'sit', t: r.i }); G.read = null; }
function updLife(dt) { updHound(dt); updStag(dt); updRats(dt); updRead(dt); }
function lifePrompt() {
  if (G.foes.some(f => f.aware && !f.dead && Math.abs(f.x - P.x) < 170)) return null; const at = (x, r, y = ground(x)) => Math.abs(P.x - x) < r && level(y, 34);
  const q = BEACONS.find(b => !G.taken[b.id] && at(b.x, 20, gOf(b))); if (q) return { s: 'Зажечь огонь', x: q.x, run: () => lightBeacon(q) }; if (at(HOUND.x + 14, 27) && HOUND.joy <= 0) return { s: 'Погладить', x: HOUND.x, run: petHound }; const s = !G.read && SIGNS.find(s => at(s.x, 22, gOf(s))); return s ? { s: 'Прочесть', x: s.x, run: () => readSign(s) } : null;
}
