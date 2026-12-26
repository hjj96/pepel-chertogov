'use strict';
/* ---------- мелкая жизнь усыпальницы: мыши под сводом, слёзы плакальщиц, крысиный король, кости под лестницей ---------- */

/* вода падает вдали, за каменным ярлом */
function chasmFalls(x0, x1, y0, y1, mx, eh, w, h, gy) {
  const b = farY(gy + (eh - F4) * .42 - 56); for (const [at, wd, a, k] of [[-196, 8, .5, 1], [-183, 3, .36, 1.2], [168, 5, .4, 1.1], [205, 10, .52, .9]]) { const x = farX(V.w / 2 + at + (2141 - mx) * .22); if (x < x0 - 20 || x > x1 + 20) continue; fallsAt(x, y0, b, wd, a, k); g.fillStyle = '#8fb0b8'; for (let i = 0; i < 5; i++) { const u = (G.t * .5 + i / 5) % 1; g.globalAlpha = a * .42 * (1 - u); g.fillRect(farX(x + wd / 2 - 7 - u * 9 + Math.sin(i * 2.1) * 4), b - 2 - u * 9, 14 + u * 18, 3); } g.globalAlpha = 1; }
}

/* из-под каменных пальцев копится капля, срывается и разбивается о плинт */
function drawTears(X, Y, w) {
  for (const [x, y, len, sd] of TEARS) {
    const sx = X(x); if (!onScreen(sx, w) || Math.abs(x - TEARX) < 26 && TEAR.t >= 0) continue; const D = 3.1 + hash2(sd, 1, 3) * 2.4, t = (G.t + hash2(sd, 2, 3) * 9) % D, hang = D * .62, fall = Math.sqrt(2 * (len - 6) / 420), sy = Y(y);
    if (t < hang) { const k = t / hang, d = Math.round(k * 6); g.fillStyle = '#4fa8cc'; g.fillRect(sx - 1, sy + d - 1, 2, 2 + (k > .6 ? 1 : 0)); g.fillStyle = '#d6f6fb'; g.fillRect(sx - 1, sy + d - 1, 1, 1); for (let i = 1; i < d; i += 2) { g.globalAlpha = .4; g.fillStyle = '#6fb6d0'; g.fillRect(sx - 1, sy + i - 1, 1, 1); g.globalAlpha = 1; } addLight(x, y + d, 15, CHILLF, .3 + k * .3, .16); }
    else if (t < hang + fall) { const v = t - hang, yy = sy + 6 + 210 * v * v; g.fillStyle = '#7fd0ea'; g.fillRect(sx - 1, PX(yy), 1, 4); g.fillStyle = '#e6fbff'; g.fillRect(sx - 1, PX(yy) + 3, 1, 1); addLight(x, y + yy - sy, 12, CHILLF, .5, .2); }
    else { const v = (t - hang - fall) / .32; if (v < 1) { g.globalAlpha = 1 - v; g.fillStyle = '#a8e2f2'; for (const s of [-1, 1]) for (const [r, h] of [[5, 5], [9, 3]]) g.fillRect(PX(sx + s * r * v), PX(sy + len - 1 - Math.sin(v * Math.PI) * h), 1, 1); g.globalAlpha = 1; } }
  }
}

/* ---------- летучие мыши ---------- */
const BATC = ramp('#17110f #2c211e #463630 #665046 #8a7060'), BATM = ramp('#120d0e #2a1c20 #402c30 #5a4042');
const batRoom = id => ROOMDEF.find(r => r.id === id) || mineRoom(id);
class Bat {
  constructor(x, room, i) { this.x0 = this.x = x; this.r = room; this.i = i; this.ph = hash2(i, 1, 5) * TAU; this.buf = new Buf(52, 40); this.cv = document.createElement('canvas'); this.back(); }
  /* стая: кого разбудят вместе */
  static of([x, r], i, all) { const b = new Bat(x, r, i); b.flock = all.pack ||= []; b.flock.push(b); return b; }
  get roof() { return batRoom(this.r).hi(this.x0) - 3; }
  back() { this.x = this.x0; this.y = -this.roof; this.vx = this.vy = 0; this.s = 'hang'; this.t = 0; this.tw = 0; }
  wake(d = 0) { if (this.s === 'hang' && !(this.soon > 0)) this.soon = .01 + d; }
  update(dt) {
    this.t += dt; if (this.soon > 0 && (this.soon -= dt) <= 0) { this.soon = 0; this.s = 'fly'; this.t = 0; this.vy = 70; snd('flap', this.x, .4); if (Math.random() < .6) snd('squeak', this.x, .5); for (const b of this.flock) if (b !== this && b.r === this.r && Math.abs(b.x0 - this.x0) < 90) b.wake(rnd(.06, .4)); }
    if (this.s === 'hang') { this.tw = Math.max(0, this.tw - dt); if (Math.random() < dt * .16) this.tw = .5; if (ROOM && ROOM.id === this.r && Math.abs(P.x - this.x0) < 64 && Math.abs(P.vx) > 20) this.wake(); return; }
    const w = batRoom(this.r), T = G.t * 1.15 + this.i * 1.7; let tx, ty; if (this.s === 'fly') { const cx = lerp(this.x0, P.x, .6), cy = Math.max(-this.roof + 40, P.y - 104); tx = cx + Math.cos(T) * (78 + this.i % 3 * 18); ty = cy + Math.sin(T * 1.7 + this.i) * 26; if (this.t > 8 && Math.abs(P.x - this.x0) > 120 || this.t > 22) { this.s = 'home'; this.t = 0; } } else { tx = this.x0; ty = -this.roof + 9; if (Math.hypot(this.x - tx, this.y - ty) < 7) { this.back(); return; } if (this.t > 9) { this.back(); return; } }
    tx = clamp(tx, w.x0 + 14, w.x1 - 14); const k = this.s === 'home' ? 7 : 5; this.vx += ((tx - this.x) * k - this.vx * 2.7) * dt; this.vy += ((ty - this.y) * k - this.vy * 3) * dt + Math.sin(this.ph) * 60 * dt; this.x = clamp(this.x + this.vx * dt, w.x0 + 8, w.x1 - 8); this.y = Math.max(this.y + this.vy * dt, -(w.hi(this.x) - 10)); this.ph += dt * (17 + clamp(-this.vy / 18, -4, 7));
  }
  art(b) {
    const X = 26, Y = 20, C = BATC, M = BATM, T = G.t; if (this.s === 'hang') {
      const s = Math.sin(T * 1.3 + this.i) * .7 + (this.tw > 0 ? Math.sin(T * 40) * .8 : 0), y = 6; b.path([X - 1, y - 2, X - 1, y + 2], C[1]); b.path([X + 2, y - 2, X + 2, y + 2], C[1]); b.poly([X - 2, y + 1, X + 3, y + 1, X + 5 + s, y + 9, X + 2 + s, y + 15, X - 1 + s, y + 15, X - 4 + s, y + 9], M[1]); b.poly([X - 1, y + 1, X + 1, y + 1, X + 1 + s, y + 14, X - 2 + s, y + 9], M[3]); b.path([X + 3, y + 2, X + 4 + s, y + 9, X + 2 + s, y + 14], M[0]); b.ellipse(X + .5 + s, y + 16, 2.6, 2.2, C[2]); b.poly([X - 2 + s, y + 16, X + s, y + 17, X - 2 + s, y + 20], C[1]); b.poly([X + 3 + s, y + 16, X + 1 + s, y + 17, X + 3 + s, y + 20], C[1]); if (this.tw > 0 || this.soon > 0) { b.set(X - 1 + s, y + 16, hex('#ffd75a')); b.set(X + 2 + s, y + 16, hex('#ffd75a')); } return;
    }
    const u = Math.sin(this.ph), c = Math.cos(this.ph), tn = clamp(this.vx / 90, -1, 1), by = Y - u * 1.6;
    for (const s of [-1, 1]) { const q = 1 - tn * s * .32, a = lerp(34, -58, (u + 1) / 2) * RAD, a2 = a * .55 + c * .62, ex = X + s * (1.6 + Math.cos(a) * 7 * q), ey = by - 1 + Math.sin(a) * 7, hx = ex + s * Math.cos(a2) * 10 * q, hy = ey + Math.sin(a2) * 10, m1x = lerp(ex, hx, .55), m1y = lerp(ey, hy, .5) + 5.4, m2x = ex - s * .6, m2y = ey + 7.4, near = tn * s < 0; b.poly([X + s, by - 1.6, ex, ey, hx, hy, m1x, m1y - 2, m2x + s * 2, m2y, m2x - s * 1.4, m2y - 2.4, X + s * 1.2, by + 3], M[near ? 2 : 1]); b.path([X + s, by - 1.6, ex, ey, hx, hy], C[near ? 4 : 3]); b.path([ex, ey, m1x, m1y - 2], C[2]); b.path([ex, ey, m2x + s, m2y - 1], C[2]); }
    b.capsule(X, by - 1, 2.3, X - tn * 1.6, by + 3.4, 1.5, (x, y) => C[y < by ? 3 : 2]); const hx = X + tn * 2, hy = by - 3.4; b.ellipse(hx, hy, 2.5, 2.2, C[3]); for (const s of [-1, 1]) b.poly([hx + s * 2.4, hy - .6, hx + s * .6, hy - 1.6, hx + s * 2.6, hy - 5], C[s > 0 ? 4 : 2]); b.set(rn(hx - 1), rn(hy), hex('#ffd75a')); b.set(rn(hx + 1), rn(hy), hex('#ffd75a'));
  }
  draw(SX, SY, w) { const x = SX(this.x), y = SY(this.y); if (x < -40 || x > w + 40 || y < -40 || y > V.h + 40) return; const b = this.buf.clear(); this.art(b); b.outline(EDGE); b.canvas(this.cv); g.drawImage(this.cv, x - 26, y - (this.s === 'hang' ? 4 : 20)); }
}
let BATS = null; const batsIn = () => BATS || (BATS = [[1934, 'chasm'], [1952, 'chasm'], [2070, 'chasm'], [2084, 'chasm'], [2236, 'chasm'], [2330, 'chasm'], [340, 'lake'], [356, 'lake'], [1512, 'lake'], [1640, 'lake'], [1656, 'lake']].map(Bat.of));

/* ---------- крысиный король ---------- */
/* сидит на погребальных санях, в короне. Кланяющихся помнит: после поклона крысы во всех землях перестают бегать */
const RATK = { x: 944, h: F2 + 49, t: 0, bow: 0, go: 0, face: -1, buf: new Buf(54, 42), cv: document.createElement('canvas') };
ANIM.heroBow = [[0, P_IDLE], K(.34, { ln: 34, hx: -5, hy: 3, hdx: 6, hdy: 4, nod: 30, ax: 2, ay: 9, wa: 128, bx: 6, by: 4, bb: 4, f1x: 7, f2x: -6, op2: 1 }, easeOut), K(1.15, { ln: 37, hx: -5, hy: 3.4, hdx: 6, hdy: 4.4, nod: 33, ax: 1, ay: 9.6, wa: 131, bx: 6, by: 4.4, bb: 4, f1x: 7, f2x: -6, op2: 1 }), K(1.5, P_IDLE)];
function updRatKing(dt) { const q = RATK; q.t += dt; q.bow = Math.max(0, q.bow - dt); if (Math.abs(P.x - q.x) > 6) q.face = Math.sign(P.x - q.x); if (q.go) { q.go += dt; } }
function drawRatKing(SX, SY, w) {
  const q = RATK, T = G.t; if (G.taken.ratking === 2 && !q.go || q.go > 1.1) return; let x = q.x, y = -q.h, up = 1, g1 = 0, ph = 0; if (q.go) { const u = q.go; g1 = 1; up = 0; x += u * 120; ph = u * 6; y += Math.min(49, 260 * u * u); } const sx = SX(x), sy = SY(y); if (sx < -40 || sx > w + 40) return;
  const b = q.buf.clear(), bw = q.bow > 0 ? smooth(Math.min(1, q.bow * 3)) * smooth(Math.min(1, (1.3 - q.bow) * 4)) : 0, X = 22, Y = 34, big = new Buf(40, 24); ratArt(big, 18, 20, { ph, g: g1, w: T * 2.2, up: up * (1 - bw * .8), sn: Math.max(0, Math.sin(T * 15)) * Math.max(0, Math.sin(T * 1.7)) });
  /* мантия и крыса: в полтора раза крупнее прочих */
  if (!q.go) b.poly([X - 4, Y - 16 + bw * 3, X + 2, Y - 15 + bw * 3, X - 1, Y - 1, X - 14, Y - 1, X - 10, Y - 8], (px, py) => hex(py > Y - 4 ? '#e8dcc0' : px < X - 7 ? '#5c1a1c' : '#9c2f2a')); for (let j = 0; j < 36; j++) for (let i = 0; i < 60; i++) { const c = big.get(i / 1.5 | 0, j / 1.5 | 0); if (c) b.set(X - 27 + i, Y - 30 + j, c); }
  if (!q.go) { const hx = X + 1 + bw * 5, hy = Y - 19 + bw * 6, c = ramp('#6a4414 #c8902f #f2cc62 #fff0b0'); b.rect(hx - 4, hy - 1, 9, 3, c[1]); b.rect(hx - 4, hy - 1, 9, 1, c[2]); for (const i of [-4, 0, 4]) { b.rect(hx + i, hy - 4, 1, 3, c[2]); b.set(hx + i, hy - 5, c[3]); } b.rect(hx - 1, hy - 3, 3, 2, c[1]); b.set(hx, hy, hex('#c0382c')); }
  b.outline(EDGE); b.canvas(q.cv); const f = q.go ? 1 : q.face; if (f < 0) { g.save(); g.translate(sx, 0); g.scale(-1, 1); g.drawImage(q.cv, -X, sy - Y); g.restore(); } else g.drawImage(q.cv, sx - X, sy - Y); if (!q.go) addLight(x, y - 16, 26, '#ffd36a', .4, .14);
}
function ratKingPrompt() {
  const q = RATK; if (G.taken.ratking || q.go || !standsAt(q.x, F2, 40, 8)) return null; const d = P.x < q.x ? -1 : 1; return { s: 'Поклониться', x: q.x, up: 66, run: () => strollTo(q.x + d * 34, () => {
    P.face = -d; pSet('cast'); P.act = 'heroBow'; P.inv = 3; later(.75, () => { q.bow = 1.3; snd('squeak', q.x); }); later(1.5, () => { if (P.state === 'cast') pSet('move'); }); later(1.9, () => { G.taken.ratking = 1; FX.text(q.x, -q.h - 34, 'Крысиный король доволен', C.gold[2]); snd('chainTick', q.x); spill(q.x, -q.h, 80); for (const r of RATS) if (r.s === 'gone') Object.assign(r, { x: r.x0, s: 'sit', t: r.i }); saveGame(); });
  }) };
}
function smiteCritters(x0, x1, y1, w, o, y0) {
  if (o.foe || o.soft) return 0; const q = RATK; if (G.taken.ratking || q.go || x1 < q.x - 10 || x0 > q.x + 10 || y0 > -q.h + 2 || y1 < -q.h - 30) return 0; q.go = .01; G.taken.ratking = 2; snd('squeak', q.x, 1.3); snd('clang', q.x, .5); FX.text(q.x, -q.h - 34, 'Тиран свергнут!', C.red ? C.red[2] : C.gold[2]); part(q.x, -q.h - 22, 60, -150, 1.4, hex('#f2cc62'), { g: 420, s: 3 }); for (let i = 0; i < 5; i++) part(q.x, -q.h - 20, rnd(-70, 70), rnd(-150, -60), .9, pick(C.gold), { g: 420 }); spill(q.x, -q.h, 30); saveGame(); return 1;
}

/* ---------- великан под лестницей ---------- */
/* когда на него не смотрят, в глазницах загорается свет. Стоит обернуться — темно */
const GIANTX = 1112, GIANTEYES = [[1098, F2 + 87], [1122, F2 + 86]], GAZE = { k: 0, t: 0 };
function updGiant(dt) { const near = Math.abs(P.x - GIANTX) < 250 && -P.y > F2 - 10 && -P.y < F1 + 10, away = Math.sign(GIANTX - P.x) !== P.face; GAZE.t = near && away ? GAZE.t + dt : 0; GAZE.k += clamp((GAZE.t > 2.4 && G.taken.slab ? 1 : 0) - GAZE.k, -dt * 7, dt * .7); }
function drawGiant(X, Y, w) { if (GAZE.k < .02) return; for (const [x, h] of GIANTEYES) { const sx = X(x), sy = Y(-h); if (!onScreen(sx, w) || G.t % 5.3 < .16) continue; g.globalAlpha = GAZE.k * .8; g.fillStyle = '#8a4a1c'; g.fillRect(sx - 1, sy - 1, 8, 8); g.fillStyle = '#ffb648'; g.fillRect(sx, sy, 6, 6); g.fillStyle = '#ffe9a8'; g.fillRect(sx + 1, sy + 1, 3, 3); g.globalAlpha = 1; addLight(x + 3, -h + 3, 30, '#ff9a3a', .6 * GAZE.k, .3); } }

{
  const L = LANDS.tomb, was = { upd: L.upd, back: L.back, front: L.front, prompt: L.prompt, smite: L.smite };
  Object.assign(L, {
    upd: dt => { was.upd(dt); if (ROOM && (ROOM.id === 'chasm' || ROOM.id === 'lake')) for (const b of batsIn()) b.update(dt); updRatKing(dt); updGiant(dt); },
    back: (X, Y, w, dt, SX, SY) => { was.back(X, Y, w, dt, SX, SY); drawTears(X, Y, w); drawRatKing(SX, SY, w); for (const b of batsIn()) b.draw(SX, SY, w); },
    front: (X, Y, w, dt, SX, SY, show, vis) => { was.front(X, Y, w, dt, SX, SY, show, vis); drawGiant(X, Y, w); },
    prompt: () => was.prompt() || ratKingPrompt(), smite: (...a) => was.smite(...a) + smiteCritters(...a),
  });
}
