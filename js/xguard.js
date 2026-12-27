'use strict';
/* Сторож за домом ловчего: цвергский самострел на козлах. Слышит шаги, сам поворачивает нос, сам взводится
   и бьёт всякого — и героя, и того, кто за героем гонится. Будит его растяжка поперёк тропы.
   Крадущегося он не слышит: тихий гость снимет его вместе с болтами. */

/* ---------- место и состояние ---------- */
/* XGX — козлы, XGW — растяжка, XGH — на какой высоте ось. yaw: 0 — нос к ручью, π — к дому; a — наклон носа в градусах, вниз больше */
const XGX = 1349, XGW = 1429, XGH = 30, XGV = 430, XG = {};
const xgStands = () => !hasWear('shield:crossbow'), xgY = () => ground(XGX) - XGH;
function xgReset() { Object.assign(XG, { s: 'watch', t: 0, n: 3, al: 0, saw: 0, yaw: 0, yv: 0, a: 8, av: 0, spin: 0, wild: 0, pull: 1, gear: 0, hum: 0, kick: 0, wire: 1, wt: 9, who: null, ph: '', pt: 0, gl: 0, click: 0, tk: 0, lift: 0, sway: 0, side: 1, quiet: 0, tug: 0, a0: 6, to: 0, rope: null, px: P.x, ring: 0 }); if (!xgStands()) XG.wire = 0; XB.fly = XB.fly.filter(b => !b.wild); }
/* верёвка от спуска до рогатины, на ней всё, что гремит; оттуда она уходит вниз к растяжке */
const XGN = 12, XGF = 1407, XGHANG = [[2, 'bell', 5], [4, 'spoon', 7], [7, 'boot', 7], [9, 'bone', 6]], xgEnds = () => [[XGX + 7, ground(XGX) - 23], [XGF, ground(XGF) - 25]];
function xgRope() {
  const [a, b] = xgEnds(), R = []; for (let i = 0; i < XGN; i++) { const u = i / (XGN - 1), x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * 3; R.push({ x, y, px: x, py: y }); }
  R.len = Math.hypot(b[0] - a[0], b[1] - a[1]) / (XGN - 1) * 1.004; R.h = XGHANG.map(([i, k, L]) => ({ i, k, L, a: 0, v: 0, nv: 0 })); return R;
}
function xgSim(dt) {
  const q = XG, R = q.rope || (q.rope = xgRope()), [a, b] = xgEnds(), T = G.ft, wind = (Math.sin(T * 1.3) + Math.sin(T * 3.1) * .5) * 26 * dt * dt;
  for (const p of R) { const vx = (p.x - p.px) * .985, vy = (p.y - p.py) * .985; p.px = p.x; p.py = p.y; p.x += vx + wind; p.y += vy + 330 * dt * dt; }
  for (let n = 0; n < 18; n++) { R[0].x = a[0]; R[0].y = a[1]; if (q.wire) { R[XGN - 1].x = b[0]; R[XGN - 1].y = b[1]; } for (let i = 0; i + 1 < XGN; i++) { const p = R[i], o = R[i + 1], dx = o.x - p.x, dy = o.y - p.y, d = Math.hypot(dx, dy); if (d <= R.len) continue; const k = (d - R.len) / d * .5; p.x += dx * k; p.y += dy * k; o.x -= dx * k; o.y -= dy * k; } }
  for (const p of R) { const f = ground(p.x) - 1; if (p.y > f) { p.y = f; p.px = lerp(p.px, p.x, .6); p.py = p.y; } }
  q.ring = Math.max(0, q.ring - dt); const loud = clamp(1.15 - Math.abs(P.x - XGW) / 240, 0, 1);
  for (const h of R.h) { const p = R[h.i], nv = (p.x - p.px) / dt, acc = clamp((nv - h.nv) / dt, -2600, 2600); h.nv = nv; const f = ground(p.x) - 1; if (p.y > f - h.L) { h.a += ((h.a < 0 ? -1.45 : 1.45) - h.a) * Math.min(1, dt * 11); h.v = 0; continue; } h.v += (-330 / h.L * Math.sin(h.a) - acc / h.L * Math.cos(h.a)) * dt; h.v *= Math.exp(-1.9 * dt); h.a = clamp(h.a + h.v * dt, -1.7, 1.7); if (Math.abs(h.v) > 4.5 && q.ring <= 0 && Math.random() < dt * 14) { q.ring = .05; snd(h.k === 'bell' ? 'xgBell' : 'xgRattle', p.x, loud * clamp(Math.abs(h.v) / 14, .25, 1)); } }
}
/* верёвку дёрнули: волна бежит от растяжки к спуску */
function xgPluck(v) { const R = XG.rope || (XG.rope = xgRope()); for (let i = 1; i < XGN; i++) { const u = i / (XGN - 1); R[i].px = R[i].x + v * u * rnd(.7, 1.2); R[i].py = R[i].y + Math.abs(v) * u * rnd(.3, .8); } for (const h of R.h) h.v += rnd(-1, 1) * 16; }

/* ---------- голоса механизма ---------- */
Object.assign(SFX, {
  xgTick: (v, p, a) => { a.n({ type: 'bandpass', f: 2700, d: .013, v: .2 * v, q: 5, pan: p }); a.o({ w: 'triangle', f: 1900, f2: 1500, d: .018, v: .04 * v, pan: p }); },
  xgBell: (v, p, a) => { const f = 1720 + Math.random() * 520; for (const [k, m] of [[1, .07], [2.76, .03], [4.1, .014]]) a.o({ w: 'triangle', f: f * k, d: .34, v: m * v, pan: p, echo: .18 }); },
  xgRattle: (v, p, a) => { a.n({ type: 'bandpass', f: 1100 + Math.random() * 700, d: .026, v: .2 * v, q: 5, pan: p }); a.o({ w: 'triangle', f: 520 + Math.random() * 160, f2: 380, d: .04, v: .05 * v, pan: p }); },
  xgTwang: (v, p, a) => { a.o({ w: 'triangle', f: 460, f2: 150, d: .4, v: .22 * v, trem: 34, pan: p, echo: .15 }); a.n({ f: 3000, f2: 900, d: .06, v: .3 * v, q: 1.2, pan: p }); },
  xgWhirr: (v, p, a) => { let t = 0; for (let i = 0; i < 20; i++) { t += .012 + i * i * .00042; a.n({ type: 'bandpass', f: 2500 - i * 34, d: .012, v: .2 * v * (1 - i / 26), q: 5, dl: t, pan: p }); } },
  xgPop: (v, p, a) => { a.o({ w: 'triangle', f: 250, f2: 90, d: .16, v: .34 * v, pan: p }); a.n({ f: 1700, f2: 500, d: .08, v: .4 * v, q: 1, pan: p }); for (const [f, m] of [[1320, .1], [1980, .06]]) a.o({ w: 'triangle', f, d: .4, v: m * v, dl: .01, pan: p, echo: .2 }); },
}); Object.assign(VARY, { xgTick: .06, xgBell: .02, xgRattle: .1, xgTwang: .04, xgWhirr: .02, xgPop: .02 });

/* ---------- тревога и прицел ---------- */
function xgTrip(f) {
  const q = XG; if (!q.wire) return; q.wire = 0; q.wt = 0; xgPluck(4.6); snd('xgTwang', XGW); for (let i = 0; i < 4; i++) later(i * .07, () => snd('xgBell', XGW - 20, .9)); FX.dust(XGW, 3, 5, 26); for (let i = 0; i < 5; i++) part(XGW + rnd(-4, 4), ground(XGW) - rnd(2, 9), rnd(-60, 30), rnd(-90, -30), rnd(.4, .9), pick(WOODS.moss.slice(2)), { g: 220, drag: 1.4, leaf: true });
  if (f === P) { if (P.state === 'move') P.vx *= .3; buzz('tap'); FX.text(P.x, P.y - 60, 'Растяжка!', C.ember[3]); } else if (f) shout(f, 'Растяжка!', C.gold[2]); if (!xgStands()) { if (LAND.id === 'forest') later(.8, () => { if (Math.abs(YULF.x - P.x) < 260) { YULF.bark = 'Кто там?!'; YULF.talk = 2.6; } }); } else if (q.s !== 'dry' && q.s !== 'held') xgAlarm(f, .5);
}
function xgAlarm(who, d) { const q = XG; if (!q.n) { q.s = 'dry'; q.t = 0; return; } q.s = 'alarm'; q.ph = 'wake'; q.pt = d; q.who = who || null; q.al = 1; q.gl = 0; snd('xcock', XGX, .5); for (let i = 0; i < 3; i++) later(i * .08, () => snd('xgTick', XGX)); }
/* живой и на виду: ближний важнее, бегущий важнее стоящего */
function xgPick() {
  let best = null, bs = 1e9; const see = (o, y) => { const d = Math.abs(o.x - XGX); if (d > 215 || d < 12 || Math.abs(y - xgY()) > d * .62 + 22) return; const q = d - (Math.abs(o.vx) > 24 ? 40 : 0); if (q < bs) { bs = q; best = o; } };
  if (P.state !== 'die') see(P, P.y - 26); for (const f of G.foes) if (foeAlive(f) && !f.fly && !f.boss && (f.aware || Math.abs(f.x - XGX) < 90)) see(f, f.y - xbMid(f)); return best;
}
const xgLive = o => o && (o === P ? P.state !== 'die' : foeAlive(o)) && Math.abs(o.x - XGX) < 235;
const xgAimY = o => o === P ? P.y - (P.state === 'roll' ? 12 : P.state === 'downed' ? 6 : 27) : o.y - xbMid(o) + (o.lift || 0), xgPitch = o => clamp(Math.atan2(xgAimY(o) - xgY() + 2, Math.max(14, Math.abs(o.x - XGX) - 8)) / RAD, -34, 40);
const xgFace = () => Math.cos(XG.yaw) < 0 ? -1 : 1, xgNose = () => { const c = Math.cos(XG.yaw), a = XG.a * RAD; return [XGX + c * Math.cos(a) * 21, xgY() + Math.sin(a) * 21 - 1]; };
function xgFire() {
  const q = XG, F = xgFace(), a = q.a * RAD, c = Math.cos(a), s = Math.sin(a), [x, y] = xgNose(), v = clamp(1.2 - Math.abs(P.x - XGX) / 300, 0, 1); if (q.n < 1) return; q.n--; q.pull = 0; q.hum = 1; q.kick = 1;
  XB.fly.push({ x: XGX + F * 8 * c, y: xgY() - 1 + s * 8, x0: x, a, F, vx: c * XGV * F, vy: s * XGV, t: 0, seen: new Set(), wild: 1, k: 2.3 }); snd('xbow', XGX, 1.15); snd('creak', XGX, .3); shake(.5 + v * .7); lamp(x, y, 34, '#c8d678', .06); FX.dust(XGX, 4, 10, 24); xgPluck(-1.1); for (let i = 0; i < 5; i++) part(x, y, F * c * rnd(20, 90) + rnd(-10, 10), s * 60 + rnd(-24, 14), rnd(.15, .35), pick(XVEN.slice(1)), { g: 60, drag: 4 });
}
/* от удара он крутится на оси, как флюгер, и может пальнуть куда попало */
function xgKnock(dir, w, bolt) {
  const q = XG, y = xgY(); if (!xgStands() || q.s === 'held') return 0; q.spin = dir * (12 + 7 * w); q.yv = 0; q.av += rnd(-90, 90); snd('clang', XGX, .8); snd('xgWhirr', XGX); FX.sparks(XGX, y, dir, 8 + w * 4); lamp(XGX, y, 46, '#e0bc84', .1); shake(1 + w * .5); xgPluck(1.6);
  if (bolt && q.n > 0) { q.n--; FX.text(XGX, y - 22, 'Прямо в обойму!', C.gold[2]); G.bits.push({ buf: xbShaft(), x: XGX, y, vx: dir * rnd(20, 60), vy: rnd(-150, -90), a: 0, va: rnd(-14, 14), t: 0, life: 3 }); }
  if (!q.n) { if (q.s !== 'dry') { q.s = 'dry'; q.t = 0; } return 1; } if (q.s === 'watch' || q.ph === 'seek') xgAlarm(P, .9); else if (q.s === 'alarm') { if (q.pull > .9 && !bolt && q.ph === 'aim') q.wild = rnd(.12, .3); q.ph = 'aim'; q.pt = Math.max(q.pt, .85); q.gl = 0; } return 1;
}
function xgSmite(x0, x1, y1, w, o, y0, dir, seen) {
  if (!xgStands() || o.foe || o.soft || o.bolt) return 0; let n = 0; const q = XG, y = xgY(), f = ground(XGW);
  if (x0 < XGX + 15 && x1 > XGX - 15 && y0 < y + 9 && y1 > y - 12 && !(seen && seen.has(XG))) { seen?.add(XG); n += xgKnock(dir, w); }
  if (q.wire && (x0 < XGW + 4 && x1 > XGW - 4 && y1 > f - 11 || x0 < XGF - 3 && x1 > XGX + 22 && q.rope && q.rope.some((p, i) => i > 2 && p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1))) { xgTrip(P); n++; } return n;
}
/* болт сторожа долетел до героя — или вернулся к сторожу */
function xgTouch(b) {
  if (b.back) { if (xgStands() && Math.abs(b.x - XGX) < 9 && Math.abs(b.y - xgY()) < 18) { b.gone = true; xgKnock(b.F, 2.4, true); return true; } return false; }
  if (b.seen.has(P) || P.state === 'die' || Math.abs(b.x - P.x) > 8 || b.y < P.y - (P.state === 'roll' ? 26 : 46) || b.y > P.y + 2) return false;
  const r = strikePlayer({ dmg: 19, stam: 24, x: b.x - b.F * 30, push: 70, parry: true, it: b, cut: b.a / RAD, el: ['venom', .34] }); if (r === 'dodge' || r === 'none') { b.seen.add(P); return false; } if (!G.seen.xgbolt) { G.seen.xgbolt = 1; later(.9, () => { if (P.state !== 'die' && XG.n > 0 && xgStands()) hint('В обойме три болта', 'увернись, закройся или отбей обратно', 4); }); }
  if (r === 'parry' || r === 'block' && MOD.mirror) { const F = b.F = -b.F, dx = Math.max(10, (XGX - b.x) * F), a = b.a = Math.atan2(xgY() - b.y, dx); b.vx = Math.cos(a) * XGV * 1.35 * F; b.vy = Math.sin(a) * XGV * 1.35; b.back = 1; b.t = 0; b.x0 = b.x; b.seen = new Set([P]); b.k = 3; return true; }
  b.gone = true; if (r === 'block') { snd('thunk', b.x); G.bits.push({ buf: xbShaft(), x: b.x, y: b.y, vx: -b.F * rnd(30, 70), vy: rnd(-130, -80), a: 0, va: rnd(-14, 14), t: 0, life: 2.4 }); } return true;
}

/* ---------- сторож живёт ---------- */
function updGuard(dt) {
  const q = XG, dx = P.x - XGX, D = Math.abs(dx); if (q.s === undefined) xgReset(); if (D > 480 || !xgStands() && !q.rope) { q.px = P.x; if (q.s === 'alarm') { q.s = 'watch'; q.al = 0; } return; }
  xgSim(dt); q.wt += dt; q.hum = Math.max(0, q.hum - dt * 4); q.kick = Math.max(0, q.kick - dt * 5); if (G.mode !== 'play') return;
  /* кто задел растяжку */
  if (q.wire) { if ((q.px - XGW) * (P.x - XGW) <= 0 && q.px !== P.x && Math.abs(q.px - P.x) < 30 && !P.air && P.y > ground(P.x) - 7 && P.state !== 'die') xgTrip(P); for (const f of G.foes) { const x0 = f.xgx ?? f.x; f.xgx = f.x; if (q.wire && x0 !== f.x && (x0 - XGW) * (f.x - XGW) <= 0 && foeAlive(f) && !f.fly && (f.lift || 0) > -8 && !(f.alt > 8)) xgTrip(f); } } q.px = P.x; if (!xgStands()) return;
  const near = D < 130 && P.y > ground(P.x) - 60 && P.state !== 'die'; let to = q.to || 0, aim = q.a; q.t += dt;
  if (q.s === 'watch') {
    /* шум тот же, что и у спящего тролля: бег, удары, перекаты. Крадущегося не слышно */
    q.al = clamp(q.al + (near ? noisy() ? MOD.hush ? 1.2 : 2.6 : Math.abs(P.vx) > 62 && !MOD.hush ? 1.15 : -.42 : -.6) * dt, 0, 1); if (q.al > .5 && !q.saw) { q.saw = 1; for (let i = 0; i < 4; i++) later(i * .07, () => snd('xgTick', XGX, .9)); } if (q.al < .34) q.saw = 0;
    if (q.saw) { to = dx < 0 ? Math.PI : 0; aim = clamp(xgPitch(P) - 6, -30, 34); } else { to = 0; const k = Math.floor(q.t / 1.9); aim = 9 + (k & 1 ? 3 : -3); if (k !== q.tk) { q.tk = k; if (D < 150) snd('xgTick', XGX, .4); } }
  } else if (q.s === 'alarm') {
    q.pt -= dt; const T = q.who; if (T && !xgLive(T)) q.who = null; if (q.who) { to = q.who.x < XGX ? Math.PI : 0; aim = q.ph === 'aim' && q.pt < .15 ? q.a : xgPitch(q.who); } const off = Math.abs(Math.sin((q.yaw - to) / 2)) > .13 || q.spin !== 0;
    if (q.ph === 'wake' && q.pt <= 0) { q.ph = 'aim'; q.pt = .5; q.gl = 0; if (!q.who) q.who = xgPick(); }
    else if (q.ph === 'aim') { if (!q.who) { q.who = xgPick(); if (!q.who) { q.ph = 'seek'; q.pt = 2.8; } } if (off) q.pt = Math.max(q.pt, .4); if (!q.gl && q.pt <= .34 && !off) { q.gl = 1; const [x, y] = xgNose(); FX.glint(x, y); snd('xgTick', XGX, 1.1); } if (q.pt <= 0 && !off) { xgFire(); q.gl = 0; if (!q.n) { q.s = 'dry'; q.t = 0; q.click = 0; } else { q.ph = 'cock'; q.pt = .5; } } }
    else if (q.ph === 'cock') { if (q.pt < .36 && q.pull <= 0) snd('xcock', XGX); if (q.pt < .36) q.pull = clamp(q.pull + dt / .26, .01, 1); if (q.pt <= 0) { q.pull = 1; q.who = xgPick() || q.who; q.ph = 'aim'; q.pt = .56; } }
    else if (q.ph === 'seek') { to = Math.sin(q.t * 1.6) < 0 ? Math.PI : 0; aim = 6; q.who = xgPick(); if (q.who && (Math.abs(q.who.vx) > 24 || q.who !== P)) { q.ph = 'aim'; q.pt = .6; q.gl = 0; } else { q.who = null; if (q.pt <= 0) { q.s = 'watch'; q.al = 0; q.saw = 0; q.t = 0; } } }
  } else if (q.s === 'dry') {
    /* обойма пуста: два щелчка вхолостую, и нос повис */
    if (q.t < 1.15 && near) { to = dx < 0 ? Math.PI : 0; aim = xgPitch(P); } else aim = 27; if (q.click < 2 && q.t > .5 + q.click * .32) { q.click++; q.kick = .3; snd('xempty', XGX); FX.text(XGX + xgFace() * 6, xgY() - 14, 'щёлк', C.dust[3]); if (q.click > 1) later(.45, () => snd('creak', XGX, .4)); }
  } else if (q.s === 'held') xgHeld(dt, v => { to = v[0]; aim = v[1]; });
  q.to = to;
  /* поворот на оси: флюгером от удара, потом с пружиной к цели; храповик щёлкает */
  const y0 = q.yaw; if (q.spin) { q.yaw += q.spin * dt; q.spin *= Math.exp(-1.7 * dt); if (Math.abs(q.spin) < 4.5) { q.yv = q.spin; q.spin = 0; } } else { const e = Math.atan2(Math.sin(to - q.yaw), Math.cos(to - q.yaw)); q.yv += (e * 170 - q.yv * 17) * dt; q.yaw += q.yv * dt; if (Math.abs(e) > .3 && Math.floor(q.yaw / .5) !== Math.floor(y0 / .5)) snd('xgTick', XGX, .7); }
  q.av += ((aim - q.a) * 210 - q.av * 21) * dt; q.a = clamp(q.a + q.av * dt, -50, 50); q.gear = (q.gear + ((q.pull > 0 && q.pull < 1 ? 20 : 0) + Math.abs(q.yaw - y0) / dt * .5) * dt) % TAU;
  if (q.wild > 0 && q.s === 'alarm') { q.wild -= dt; if (q.wild <= 0 && Math.abs(Math.cos(q.yaw)) < .55) q.wild = .02; else if (q.wild <= 0) { q.a = rnd(-24, 16); xgFire(); q.pull = 0; if (!q.n) { q.s = 'dry'; q.t = -.5; q.click = 0; } else { q.ph = 'cock'; q.pt = .8; } if (!G.seen.xgwild && Math.abs(YULF.x - P.x) < 240) { G.seen.xgwild = 1; later(.7, () => { YULF.bark = 'Эй! Тут люди живут!'; YULF.talk = 3.6; }); } } }
}

/* ---------- рисунок ---------- */
/* сапог, пробитый болтом: такой висит на верёвке, такой же выжжен на дощечке */
const XGBOOT = ramp('#1c110b #38231a #5a3b28 #7d5638 #a07a52');
function xgBootArt(b, x, y, bolt = true) {
  const r = XGBOOT; b.poly([x + .4, y + 1, x + 6, y + 1, x + 5.8, y + 7.4, x + 9, y + 8.2, x + 11.4, y + 9.4, x + 11.6, y + 11.6, x, y + 11.6], (X, Y) => r[X < x + 1.4 ? 1 : Y > y + 10 ? 1 : X > x + 4 && Y < y + 7 ? 3 : Y < y + 9.4 && X > x + 6 ? 4 : 2]);
  /* подошва с каблуком, меховая оторочка */ b.rect(x, y + 11, 12, 1, r[0]); b.rect(x, y + 12, 3, 1, r[0]); b.rect(x, y, 7, 2, IVORY[2]); b.rect(x + 3, y, 4, 1, IVORY[3]); b.set(x + 5, y + 9, r[1]);
  if (bolt) { b.line(x - 4, y + 5.6, x + 10, y + 4.2, XWOOD[4]); b.line(x + 2, y + 5, x + 4, y + 4.8, r[0]); b.rect(x - 5, y + 4, 2, 3, hex('#8a4030')); b.rect(x + 10, y + 3.6, 2, 1, XSTEEL[4]); b.set(x + 12, y + 3.6, XVEN[2]); }
}
const XGART = {
  bell: [2.5, 0, b => { const m = XBRNZ; b.rect(2, 0, 1, 1, m[1]); b.poly([1, 1, 4, 1, 5, 5, 0, 5], (x) => m[x < 1 ? 1 : x < 2 ? 2 : x < 4 ? 4 : 3]); b.rect(0, 5, 6, 1, m[1]); b.set(2, 6, m[4]); b.set(3, 6, m[2]); }],
  bone: [2, 0, b => { const c = IVORY; b.rect(1, 2, 2, 6, c[3]); b.rect(2, 2, 1, 6, c[4] ?? c[3]); for (const y of [0, 8]) { b.rect(0, y, 2, 2, c[3]); b.rect(2, y, 2, 2, c[4] ?? c[3]); } }],
  spoon: [2, 0, b => { const w = HUE.wood; b.rect(2, 0, 1, 8, w[5]); b.rect(1, 1, 1, 6, w[3]); b.ellipse(2.5, 10, 2.6, 3, w[3]); b.ellipse(2.8, 9.6, 1.5, 1.9, w[6]); }],
  boot: [8, 0, b => { b.rect(8, 0, 1, 2, hex('#8a7448')); xgBootArt(b, 5, 2); }],
};
const _xga = {}, _xgh = new Map();
function xgHang(k, deg) { const n = rn(deg / 9), key = k + n; let c = _xgh.get(key); if (c) return c; const [px, py, f] = XGART[k], s = _xga[k] || (_xga[k] = (() => { const b = new Buf(20, 16); f(b); return b; })()), b = new Buf(34, 34); spin(b, s, 17, 13, px + .5, py + .5, n * 9 * RAD); c = b.outline(EDGE).canvas(); _xgh.set(key, c); return c; }
/* козлы: три жерди, связанные верёвкой, сверху бронзовая втулка с осью */
const xgTripod = kind => made0('xgtripod' + kind, () => {
  const b = new Buf(56, 52), w = WOODS.bark, X = 28, B = 48, T = B - XGH, R = RING, m = XBRNZ;
  const pole = (x0, y0, x1, y1, r, k) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5); for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u), h = lerp(r, r + .5, u); for (let e = -h; e <= h; e += .5) b.set(x + e, y, w[clamp(rn(k + (e / h) * 1.7 - (vnoise((x0 + e) / 1.6, y / 6, 51) > .66 ? 1 : 0)), 0, 6)]); } b.rect(rn(x0 - r), rn(y0) - 1, rn(r * 2 + .5), 2, R[4]); b.set(rn(x0), rn(y0) - 1, R[2]); };
  pole(X, T + 2, X + 3, B - 3, .9, 1.4); pole(X + 4, T + 1, X - 14.5, B + 1, 1.1, 3.2); pole(X - 4, T + 1, X + 15, B + 1, 1.2, 4.6);
  /* поперечина, чтобы ноги не разъехались */ b.path([X - 9, B - 9, X + 10, B - 8], w[1]); b.path([X - 9, B - 10, X + 10, B - 9], w[4]);
  /* обвязка */ for (let j = 0; j < 6; j++) { b.rect(X - 4 + (j > 3 ? -1 : 0), T + 6 + j, 8 + (j > 3 ? 2 : 0), 1, hex(j & 1 ? '#5b4a2c' : '#a08a58')); } b.path([X - 4, T + 11, X - 7, T + 16, X - 6, T + 19], hex('#8a7448')); b.set(X + 3, T + 6, hex('#c8b27c'));
  /* втулка и вилка */ b.rect(X - 3, T, 6, 3, m[1]); b.rect(X - 3, T, 6, 1, m[3]); b.rect(X + 2, T + 1, 1, 2, m[4]); b.rect(X - 1, T - 3, 3, 4, m[2]); b.rect(X + 1, T - 3, 1, 4, m[4]);
  if (kind) { b.path([X - 1, T - 3, X - 4, T - 5, X - 4, T - 9], m[1], 2); b.path([X + 1, T - 3, X + 4, T - 5, X + 4, T - 9], m[3], 2); } if (kind > 1) xgBootArt(b, X + 2, T - 17);
  for (const x of [X - 14, X + 12, X + 14, X - 11]) b.set(x, B, WOODS.moss[3]); return b.outline(EDGE).canvas();
});
/* рогатина, через которую перекинута верёвка */
const xgFork = () => made0('xgfork', () => { const b = new Buf(18, 34), w = WOODS.bark, X = 9; for (let y = 6; y < 32; y++) for (let i = -1; i < 2; i++) b.set(X + i + (vnoise(y / 7, 1, 57) > .5 ? 1 : 0) * (y < 20 ? 1 : 0), y, w[i < 0 ? 2 : i ? 5 : 3]); b.path([X + 1, 8, X - 3, 4, X - 4, 1], w[3], 2); b.path([X + 1, 8, X + 4, 4, X + 5, 1], w[5], 2); b.rect(X - 3, 5, 6, 1, hex('#a08a58')); b.set(X - 4, 1, RING[3]); b.set(X + 5, 1, RING[4]); return b.outline(EDGE).canvas(); });
/* колышек с зарубкой под верёвку */
const xgPeg = () => made0('xgpeg', () => { const b = new Buf(10, 18), w = HUE.wood; b.poly([3, 3, 6, 2, 7, 16, 3, 16], x => w[x < 4 ? 2 : x > 5 ? 6 : 4]); b.rect(3, 2, 4, 1, w[7]); b.rect(2, 5, 6, 1, hex('#a08a58')); b.rect(2, 6, 6, 1, hex('#5b4a2c')); return b.outline(EDGE).canvas(); });
/* неподвижное: дощечка на берёзе и два болта, ушедшие мимо */
function xgYard(b, base) {
  const w = HUE.wood, X = 1371, Y = base - 60; b.poly([X - 12, Y, X + 10, Y - 2, X + 11, Y + 14, X - 11, Y + 16], (x, y) => w[clamp(4 + (vnoise(x / 9, y / 2, 53) > .55 ? 1 : 0) - (y > Y + 13 ? 1 : 0), 0, 7)]); b.path([X - 12, Y, X + 10, Y - 2], w[7]); b.path([X - 11, Y + 16, X + 11, Y + 14], w[1]); b.path([X + 11, Y - 1, X + 11, Y + 14], w[2]);
  /* выжжен сапог, а болт сквозь него прорезан до светлого */ { const s = new Buf(20, 14); xgBootArt(s, 6, 0, false); const ink = hex('#24140c'); for (let y = 0; y < 13; y++) for (let x = 0; x < 20; x++) if (s.get(x, y) >>> 24) b.set(X - 11 + x, Y + 1 + y, ink); b.rect(X - 9, Y + 5, 4, 1, ink); b.rect(X - 10, Y + 4, 2, 3, ink); b.rect(X - 4, Y + 5, 5, 1, w[7]); b.rect(X + 2, Y + 5, 5, 1, ink); b.rect(X + 6, Y + 4, 1, 3, ink); } b.rect(X, Y - 1, 2, 2, HUE.iron[5]);
  for (const [h, a] of [[27, .16], [19, -.1]]) { const y = base - h; for (let i = 1; i < 10; i++) b.set(X - 3 - i, y - i * a, XWOOD[i & 1 ? 4 : 3]); b.rect(X - 13, y - 9 * a - 1, 2, 3, hex('#8a4030')); b.set(X - 3, y, hex('#1c1512')); }
}
const xgBuf = new Buf(68, 60), xgBuf2 = new Buf(68, 60), xgCv = document.createElement('canvas');
/* поворот вокруг оси сужает рисунок, как у настоящей вещи: видно и бок, и нос */
function xgPaint() {
  const q = XG, b = xgBuf, c = Math.cos(q.yaw), k = Math.abs(c) < .14 ? .14 * (c < 0 ? -1 : 1) : c; b.clear(); spin(b, xbSpr({ n: q.n, load: q.n > 0 && q.pull > .9, pull: q.pull, gear: q.gear, hum: q.hum }), 34, 30, 15, 12.5, (q.a - 15 * q.kick * q.kick) * RAD);
  let o = b; if (k < .985) { o = xgBuf2; o.clear(); for (let x = 0; x < 68; x++) { const s = Math.floor(34 + (x + .5 - 34) / k); if (s < 0 || s > 67) continue; for (let y = 0; y < 60; y++) o.d[y * 68 + x] = b.d[y * 68 + s]; } }
  /* ось на переднем плане */ const m = XBRNZ; o.rect(33, 29, 3, 3, m[1]); o.rect(33, 29, 2, 2, m[4]); o.outline(EDGE).canvas(xgCv); return xgCv;
}
const XGLINE = ['#6f6242', '#b9a872'];
function xgCord(x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0; g.fillStyle = c; for (let i = 0; i <= n; i++) { const u = n ? i / n : 0; g.fillRect(rn(lerp(x0, x1, u)), rn(lerp(y0, y1, u)), 1, 1); } }
function drawGuard(X, Y, w, dt, SX, SY) {
  const q = XG, sx = X(XGX); if (sx < -140 || sx > w + 110) return; const on = xgStands(), gy = Y(ground(XGX)); g.drawImage(xgTripod(on ? 0 : q.rope ? 1 : 2), sx - 28, gy - 48); g.drawImage(xgFork(), X(XGF) - 9, Y(ground(XGF)) - 30); g.drawImage(xgPeg(), X(XGW - 3) - 5, Y(ground(XGW - 3)) - 16); if (q.s === undefined) return;
  if (q.wire) { const a = [X(XGF), Y(ground(XGF)) - 25], b = [X(XGW - 3), Y(ground(XGW - 3)) - 11]; xgCord(a[0], a[1] + 1, b[0], b[1] + 1, XGLINE[0]); xgCord(...a, ...b, XGLINE[1]); }
  if (q.rope) {
    const R = q.rope; for (let i = 0; i + 1 < XGN; i++) { const x0 = X(R[i].x), y0 = Y(R[i].y), x1 = X(R[i + 1].x), y1 = Y(R[i + 1].y); xgCord(x0, y0 + 1, x1, y1 + 1, XGLINE[0]); xgCord(x0, y0, x1, y1, XGLINE[1]); }
    for (const h of R.h) { const p = R[h.i]; g.drawImage(xgHang(h.k, h.a / RAD), SX(p.x) - 17, SY(p.y) - 13); }
  }
  if (on) { const c = xgPaint(), F = xgFace(), kx = -F * q.kick * 2.4; g.drawImage(c, SX(XGX + kx + q.sway) - 34, SY(xgY() - q.lift) - 30); }
}
/* растяжка идёт поперёк тропы: дальний колышек за героем, ближний — перед ним */
function frontGuard(X, Y, w) {
  const q = XG, x = X(XGW + 4), y = Y(ground(XGW + 4)) + 7; if (x < -30 || x > w + 30) return; const back = [X(XGW - 3), Y(ground(XGW - 3)) - 11], near = [x, y - 11];
  if (q.wire) { xgCord(back[0], back[1] + 1, near[0], near[1] + 1, XGLINE[0]); xgCord(...back, ...near, XGLINE[1]); const u = (G.t * .42) % 1 * 5; if (u < 1) { const a = lerp(back[0], near[0], u), b = lerp(back[1], near[1], u), k = Math.round(Math.sin(u * Math.PI) * 2); g.fillStyle = '#f4f5e4'; g.fillRect(rn(a) - k, rn(b), k * 2 + 1, 1); g.fillRect(rn(a), rn(b) - k, 1, k * 2 + 1); } }
  else if (q.rope) { xgCord(near[0], near[1], near[0] - 3, near[1] + 6, XGLINE[1]); xgCord(near[0] - 3, near[1] + 6, near[0] - 9, near[1] + 10, XGLINE[1]); }
  g.drawImage(xgPeg(), x - 5, y - 16);
}

/* ---------- снять ---------- */
const XGTUG = .44, XGOFF = .8, XGFAR = 21, xgBusy = () => P.state === 'cast' && P.act === 'heroUnhook', xgLong = () => XG.quiet ? 2.2 : 2.85;
/* рукоять и спинка ложа: за них герой и берётся */
const xgAt = (u, v) => { const q = XG, F = P.face, a = q.a * RAD; return [XGX + q.sway + F * (Math.cos(a) * u - Math.sin(a) * v), xgY() - q.lift + Math.sin(a) * u + Math.cos(a) * v]; };
function xgReach() { const q = XG; if (q.s === 'dry' || q.n < 1 || q.al < .5 && q.s === 'watch') { xgTake(); return; } P.face = Math.sign(XGX - P.x) || P.face; P.vx = -P.face * 170; P.jolt(-P.face, 1); buzz('block'); xgKnock(P.face, .2); XG.spin = P.face * 9; FX.text(P.x, P.y - 62, 'Он против', C.ember[3]); feels?.('wow', 1.4, 3); xgAlarm(P, .62); }
function xgTake() {
  const q = XG, s = P.x > XGX ? 1 : -1; q.quiet = q.n > 0 ? 1 : 0; q.s = 'held'; q.t = 0; q.side = -s;
  strollTo(XGX + s * XGFAR, () => { if (!xgStands()) { pSet('move'); return; } P.x = XGX + s * XGFAR; P.vx = 0; P.face = -s; pSet('cast'); P.act = 'heroUnhook'; P.inv = 4; q.tug = 0; });
}
function xgHeld(dt, set) {
  const q = XG; if (P.state !== 'stroll' && !xgBusy()) { q.s = q.n ? 'watch' : 'dry'; q.t = 2; q.click = 2; q.lift = q.sway = 0; return; } set([q.side < 0 ? Math.PI : 0, q.quiet ? 6 : 14]); if (!xgBusy()) return; const t = P.t, F = P.face;
  if (!q.tug && t > XGTUG) { q.tug = 1; snd('creak', XGX, .8); snd('clang', XGX, .3); shake(.8); buzz('tap'); xgPluck(-1.4); FX.dust(XGX, 3, 10, 24); }
  const u = t - XGTUG; q.sway = u > 0 && u < .2 ? -F * 2 * Math.sin(u / .2 * Math.PI) : 0; q.lift = u > 0 && u < .2 ? 1.6 * Math.sin(u / .2 * Math.PI) : 0; if (t >= XGOFF) xgFree();
}
/* снят: он уже в левой руке, осматривается, крутит носом, а потом взводит себе болты */
function xgFree() {
  const q = XG, F = P.face, still = q.quiet; q.a0 = q.a; snd('xgPop', XGX); snd('creak', XGX, .5); buzz('hit'); shake(1.6); FX.sparks(XGX, xgY(), -F, 7); FX.stone(XGX, xgY() + 4, 3, 60); xgPluck(3); XB.n = still ? q.n : 0; XB.k = 0; XB.pull = still ? 1 : 0; gain('shield:crossbow'); G.offer = null; BAG.on.shield = 'crossbow'; refit(); if (still) gain('bile', 1); feels?.('wow', 1.5, 3); q.s = 'gone';
  const at = (T, f) => later(T - XGOFF, () => { if (xgBusy()) f(); }); for (let i = 0; i < 5; i++) at(1.3 + i * .09, () => snd('xgTick', P.x, .9)); at(1.86, () => { snd('knock', P.x, .7); snd('xgTick', P.x); buzz('tap'); FX.dust(P.x + F * 9, 2, 3, 20); feels?.('glad', 1.6, 3); });
  if (!still) for (let i = 0; i < 3; i++) at(2.12 + i * .2, () => { XB.n = i + 1; XB.pop = .3; XB.pull = 1; snd('xload', P.x, 1.1); snd('xgTick', P.x); });
  later(xgLong() - XGOFF, () => { if (xgBusy()) { XB.up = 1; XB.a = 0; XB.t = .3; pSet('move'); P.inv = .3; saveGame(); } }); later(xgLong() - XGOFF + .3, () => gunOn() ? hint('Самострел на руке', '«Щит» теперь стреляет, а ударов не держит', 6) : hint('Самострел за спиной', 'он дружит только с одноручным оружием', 6));
  later(xgLong() - XGOFF + .5, () => { if (LAND.id === 'forest' && Math.abs(YULF.x - P.x) < 240) { YULF.bark = still ? 'Тихо снял. Я второй год так пробую.' : 'Забирай. Он мне второй сапог испортил.'; YULF.talk = 5; } });
}
/* каков он в руке: угол и обойма по ходу сцены */
function xgShow(t) {
  const q = XG, still = q.quiet, key = [[XGOFF, q.a0 ?? 6], [.98, -22], [1.2, -46], [1.9, -46], [2.06, still ? 0 : -8], [2.2, still ? 0 : -4], [2.85, 0]]; let a = 0; for (let i = 0; i + 1 < key.length; i++) if (t >= key[i][0]) a = lerp(key[i][1], key[i + 1][1], smooth((t - key[i][0]) / (key[i + 1][0] - key[i][0])));
  const look = smooth((t - 1.26) / .06) * (1 - smooth((t - 1.72) / .1)); a += Math.sin((t - 1.26) * 21) * 8 * look; if (!still) for (let i = 0; i < 3; i++) { const u = t - 2.12 - i * .2; if (u > 0 && u < .16) a -= 6 * Math.sin(u / .16 * Math.PI); }
  const wind = !still && t > 2.02 && t < 2.62; return { a, n: XB.n, load: XB.n > 0, pull: XB.n > 0 ? 1 : wind ? .5 : 0, gear: (t * (wind ? 16 : 0) + (q.gear || 0)) % TAU, hum: 0 };
}
{
  const R0 = { ln: 5, hx: 0, hy: 2, hdx: .8, tw: .2, ax: 15, ay: -3, ab: 4, bx: 11, by: -1, bb: 4, f1x: 8, f2x: -6 }, J = (ln, hy, k) => ({ ...R0, ln, hx: -2 * k, hy, hdx: -.6 * k, f1x: 9 + k, f2p: -.2, nod: -5 * k });
  ANIM.heroUnhook = [[0, P_IDLE], K(.26, R0, easeOut), K(.4, { ...R0, hy: 4, ln: 7 }), K(.5, J(-7, 4, 1), whip), K(.64, { ...R0, hy: 4.6, ln: 6 }), K(.8, J(-10, 5, 1.6), whip),
    /* сорвалось: отшатнулся, поймал равновесие */ K(.98, { ln: -15, hx: -4, hy: 3, hdx: -1, tw: -.5, ax: 7, ay: -7, ab: 4, bx: 13, by: -7, bb: 3, f1x: 11, f1y: -3, f1p: .3, f2x: -9, nod: -10 }, easeOut),
    /* держит перед собой и смотрит на него */ K(1.2, { ln: -5, hx: -1, hy: 1.6, hdx: -.4, tw: -.6, ax: 6, ay: 9, ab: 6, bx: 13, by: -4, bb: 4, f1x: 6, f2x: -6, nod: -3 }, easeOut), K(1.62, { ln: -8, hx: -1.6, hy: 1.6, hdx: -1.2, tw: -.6, ax: 5, ay: 9, ab: 6, bx: 13.6, by: -4, bb: 4, f1x: 6, f2x: -6, nod: -8 }),
    /* хлопнул по ремню */ K(1.78, { ln: -2, hx: -.6, hy: 1.4, hdx: 0, tw: .1, ax: 4, ay: -8, ab: 6, bx: 12, by: 1, bb: 4, f1x: 6, f2x: -6, nod: 2 }), K(1.86, { ln: 3, hx: .4, hy: 2.4, hdx: .8, tw: .5, ax: 11, ay: 1, ab: 5, bx: 12, by: 3, bb: 4, f1x: 6, f2x: -6, nod: 7 }, whip), K(2.06, { ln: 1, hx: 0, hy: 1.6, hdx: .6, tw: -.5, ax: 0, ay: 11, ab: 5, bx: 14, by: -1.6, bb: 2.6, f1x: 7, f2x: -7, nod: 3 }), K(2.85, { ln: 0, hx: 0, hy: 1.4, hdx: .5, tw: -.6, ax: -1, ay: 11, ab: 5, bx: 14.6, by: -1.4, bb: 2.4, f1x: 7, f2x: -7, nod: 1 })]; ANIM.heroUnhook.free = true;
  ANIM.heroUnhook.live = (p, t) => {
    const lock = smooth((t - .05) / .2) * (t < XGOFF ? 1 : 1 - smooth((t - XGOFF) / .12)); p.op1 = t < .2 || t > .98 && t < 1.7 ? .8 : t > 1.7 && t < 1.95 ? 1 : 0; p.op2 = t < .2 ? .8 : 0; const F = P.face, rel = ([x, y]) => [(x - P.x) * F, y - P.y];
    if (lock > 0) { p.gk = lock; [p.g2x, p.g2y] = rel(xgAt(-5, 3.5)); [p.g1x, p.g1y] = rel(xgAt(-4, -3.4)); const [, , cx, cy] = spineOf(p, 1), dy = cy + 2 - p.g1y, d = p.g1x - cx, hi = Math.sqrt(Math.max(16, 210 - dy * dy)) - 1; p.hx += (d > hi ? d - hi : d < 10 ? d - 10 : 0) * lock; }
    if (t >= XGOFF) { p.slung = p.noShield = false; p.xown = xgShow(t); }
  };
}
const xgPrompt = () => { const q = XG; if (!xgStands() || q.s === undefined || Math.abs(P.x - XGX) > 26 || !level(ground(XGX), 20) || q.s === 'held' || q.s === 'dry' && q.t < 1 || q.s === 'alarm' && q.ph !== 'seek' || q.spin || G.foes.some(f => f.aware && foeAlive(f) && Math.abs(f.x - P.x) < 170)) return null; return { s: 'Снять самострел', x: XGX, up: 66, run: xgReach }; };

/* ---------- вписать в бор ---------- */
{
  const L = LANDS.forest, W = { upd: L.upd, back: L.back, front: L.front, prompt: L.prompt, smite: L.smite, spawn: L.spawn };
  Object.assign(L, { upd: dt => { W.upd(dt); updGuard(dt); }, back: (...a) => { W.back(...a); drawGuard(...a); }, front: (...a) => { frontGuard(...a); W.front(...a); }, prompt: () => xgPrompt() || W.prompt(), smite: (...a) => W.smite(...a) + xgSmite(...a), spawn: () => { xgReset(); return W.spawn(); } });
  HAUNTS.push({ land: 'forest', x: XGX, s: 'xbow', dy: -13, on: xgStands });
  TALES.push({ who: 'una', on: xgStands, s: 'Ульф купил у цвергов самострел, от волков. Теперь сам обходит его за версту.' }, { who: 'yulf', land: 'forest', on: xgStands, s: 'За домом самострел. Слышит шаги и бьёт всех. Меня тоже.' }, { who: 'yulf', land: 'forest', on: xgStands, s: 'Подкрадёшься к нему — снимешь тихо. А нет, так терпи: болтов в нём три.' }, { who: 'yulf', land: 'forest', on: () => !xgStands(), s: 'Без самострела тихо. Хоть за водой схожу не на четвереньках.' });
}
