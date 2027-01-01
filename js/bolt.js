'use strict';
/* Громовое копьё. «Сильный» бросает его, и оно торчит там, куда попало, и бьёт током всех, кто рядом.
   «Удар» зовёт его обратно: копьё возвращается молнией сквозь всех, кто стоит на пути.
   Приём «Зов грома»: молния бьёт в поднятое остриё, и герой мечет её насквозь через весь ряд. */

/* ---------- облик ---------- */
/* остриё выковано ломаной молнией, по середине идёт жила света. k — как ярко она горит: 0 … 3 */
const BOLTP = { px: 24, py: 7, W: 80, st: ramp('#12181b #26303a #414f59 #64757c #9aa8a6 #dfe4d4'), br: ramp('#2a1908 #5e3e18 #9a7030 #d3a650 #ffe39a'), hot: ramp('#6e5420 #b28a34 #f0d056 #fffdf0'),
  /* жила: точки от гнезда до острия в осях рисунка */ vein: [[49, 8], [61, 4.4], [58.6, 8.6], [78.4, 7]] };
const boltArt = k => made0('bolt' + k, () => {
  const b = new Buf(BOLTP.W, 15), { st, br, hot, vein } = BOLTP, w = PAL.wood, hide = SAWP.hide;
  b.rect(6, 6, 42, 3, w[2]); b.rect(6, 6, 42, 1, w[4]); b.rect(6, 8, 42, 1, w[0]); for (let x = 8; x < 46; x += 5) b.set(x + (x & 1), 7, w[1]);
  /* подток: гранёный шип с кольцом */ b.poly([0, 7.5, 6, 5, 6, 10], (x, y) => br[y < 7 ? 3 : y < 8 ? 2 : 1]); b.rect(6, 5, 1, 5, br[4]); b.rect(7, 5, 1, 5, br[1]);
  /* кожа под ладонью, узор ёлочкой */ for (let x = 18; x < 32; x++) for (let y = 6; y < 9; y++) b.set(x, y, hide[((x + y) % 3 === 0 ? 0 : 1) + (y === 6 ? 1 : 0)]); for (const x of [17, 32]) { b.rect(x, 5, 1, 5, br[2]); b.set(x, 5, br[4]); b.set(x, 9, br[0]); }
  /* медные обручи: по ним стекает заряд */ for (const x of [38, 42]) { b.rect(x, 5, 2, 5, br[1]); b.set(x, 5, br[3]); b.set(x + 1, 5, br[4]); b.set(x, 7, k > 1 ? hot[k] : br[3]); }
  /* гнездо с двумя крыльями, как у копий на медведя */ b.poly([44, 5, 50, 4, 50, 11, 44, 10], (x, y) => br[y < 6 ? 4 : y < 8 ? 3 : y < 9 ? 2 : 1]); b.poly([46, 4.6, 43.4, 1, 49.4, 4.2], br[3]); b.poly([46, 10.4, 43.4, 14, 49.4, 10.8], br[1]); b.set(44, 2, br[4]);
  /* остриё — сама молния: косой клинок ломается посередине, верхний зуб смотрит вперёд, нижний назад */
  const Z = [48, 5, 64, .4, 61.4, 5.4, 80, 6.6, 80, 7.6, 53.4, 14.4, 56.6, 9.4, 48, 10.4], q = new Buf(b.w, b.h); q.poly(Z, st[3]);
  for (let x = 47; x < b.w; x++) for (let y = 0; y < b.h; y++) if (q.get(x, y)) { const up = !q.get(x, y - 1), dn = !q.get(x, y + 1), bk = !q.get(x - 1, y) && x > 50, d = y - lerp(7.6, 7, (x - 48) / 32); b.set(x, y, st[up ? 5 : dn ? 0 : d < -2 ? 4 : d < 1 ? 3 : bk ? 1 : 2]); }
  for (let i = 0; i + 1 < vein.length; i++) { const [x0, y0] = vein[i], [x1, y1] = vein[i + 1]; b.line(rn(x0), rn(y0), rn(x1), rn(y1), hot[k]); if (k > 1) b.line(rn(x0), rn(y0) + 1, rn(x1), rn(y1) + 1, hot[k - 1]); }
  return { b, px: BOLTP.px, py: BOLTP.py + .5, len: 54, hw: 3.4 };
});
WEAPON.bolt = boltArt(1); GRIP.bolt = [-7, 15, 12]; TRAIL.bolt = [[255, 246, 204], [186, 160, 78]];
QUIVER.push('bolt'); PRIZES.push('bolt'); HOWTO.bolt = 'Торчит посреди тракта, и в него бьёт молния. Вытащить можно между ударами.';

/* ---------- где копьё ---------- */
/* s: '' — в руке, fly — летит, drop — отскочило и падает, stuck — торчит в земле или в теле, home — возвращается молнией.
   x, y — остриё, a — наклон древка, F — куда смотрит. g — накал жилы 0…3, hot — сколько ещё держится заряд «Зова грома» */
const BOLT = { s: '', t: 0, x: 0, y: 0, a: 0, F: 1, vx: 0, vy: 0, g: 1, k: 0, hot: 0, f: null, zap: 0, wob: 0, seen: new Set(), land: null, bare: false };
const BOLTV = 680, BOLTR = [165, 245], BOLTLEN = 54, BOLTIN = 13; /* BOLTIN — сколько клинка уходит в землю, в стену или в тело */
const boltTool = () => boltArt(clamp(Math.floor(BOLT.g + .001), 0, 3));
const boltSet = () => { for (const k in ATK) delete ATK[k]; Object.assign(ATK, arm().mv); };
/* таблица ударов меняется вместе с рукой: пустая рука умеет только звать */
const boltTurn = () => { if (BAG.arm !== 'bolt' || G.fall) return; if (ATK[P.state] || P.state === 'charge') P.leave = boltSet; else boltSet(); };
function boltOff() { const was = BOLT.s; BOLT.s = ''; BOLT.f = null; if (was) { BOLT.k = 1; boltTurn(); } }

/* во что полетит: ближний враг впереди; без цели — дугой в землю */
function boltAim(k = 1) {
  const F = P.face, X = P.x + F * 12, Y = P.y - 37, R = lerp(BOLTR[0], BOLTR[1], k); let best = null, bs = 1e9;
  for (const f of G.foes) {
    if (!foeAlive(f) || f.state === 'chest' || (f.sink || 0) > 18 || (f.fade ?? 1) < .4) continue; const y = f.y - (f.boss ? 44 : f.state === 'down' ? 8 : f.mid || 22), dx = (f.x - X) * F, dy = y - Y; if (dx < 2 || dx > R + f.r || Math.abs(dy) > dx * .9 + 26) continue;
    if (DEEP && !clearLine(P.x, P.y - 30, f.x, y)) continue; const q = Math.hypot(dx, dy) + (f.aware ? 0 : 24); if (q < bs) { bs = q; best = { f, x: f.x, y }; }
  } return best;
}
/* без цели — в землю впереди, но так, чтобы копьё осталось на экране */
const boltAngle = T => { if (T) return clamp(Math.atan2(T.y - (P.y - 37), Math.max(10, Math.abs(T.x - P.x) - 12)), -.85, .8); const D = Math.min(lerp(140, 200, P.charge), V.w * .56), t = (D - 46) / BOLTV; return Math.atan2(37 - 410 * t * t, D - 12); };
function throwBolt() {
  const q = BOLT, F = P.face, T = boltAim(P.charge), a = boltAngle(T), c = Math.cos(a), s = Math.sin(a), x = P.x + F * 16, y = P.y - 37;
  Object.assign(q, { s: 'fly', t: 0, F, a, x: x + c * 30 * F, y: y + s * 30, px: x, py: y, vx: c * BOLTV * F, vy: s * BOLTV, fall: T ? 0 : 820, R: T ? Math.hypot(T.x - x, T.y - y) + 26 : 0, k0: P.charge, k: 1, f: null, n: 0, seen: new Set(), land: LAND }); boltFx(); boltTurn();
  // В этот миг разжимается ладонь. Полёт и попадания по-прежнему
  // считаются от ближней точки, чтобы копьё не миновало врага в упор.
  const { H1, wa } = rigOf(P.ox, P.oy, sample('btCast', .085), P.L);
  const hx = P.x + F * (H1[0] - P.ox), hy = P.y + H1[1] - P.oy;
  const end = T ? T.x - F * T.f.r * .5 : null, room = T ? Math.max(0, (end - hx) * F) : Infinity;
  const aim = room > 15 && T ? clamp(Math.atan2(T.y - hy, (T.x - hx) * F), -.85, .8) : wa;
  const reach = Math.min(BOLTLEN, room / Math.cos(aim));
  q.release = { dx: hx + F * Math.cos(aim) * reach - q.x, y: hy + Math.sin(aim) * reach, aim, end };
  snd('boltThrow', undefined, .8 + P.charge * .4); buzz('hard'); kick(F * 3); shake(1 + P.charge); FX.dust(P.x - F * 8, 5, 6, 36); lamp(hx, hy, 70, '#f4e29a', .12); if (P.charge > .6) FX.ring(hx, hy, 20, '#f7e27a', .16);
  if (!G.seen.bolt) { G.seen.bolt = 1; saveGame(); hint('Копьё осталось там', V.touch ? 'Жми «Удар», и оно вернётся молнией' : 'Ударь ещё раз, и оно вернётся молнией', 6); }
}
/* брошенное копьё вошло в тело */
function boltStruck(f) {
  const q = BOLT, k = q.k0, a = { shot: true, x: q.x - q.F * 5, y: q.y, element: 'storm', dmg: 24, poise: k > .5 ? 34 : 20, thrust: true, cut: q.a / RAD, w: 1.6 + k * .6, heavy: k > .5, airy: true, from: 0, to: 0, el: ['storm', .26] }, keep = [P.charge, P.face, P.vx, P.st, P.t, P.hits, P.stLock]; P.charge = k; P.face = q.F; P.hits = [new Set([f])];
  const r = land(f, a) || 'guard'; [P.charge, P.face, P.vx, P.st, P.t, P.hits, P.stLock] = keep; P.drag = 0; q.seen.add(f); q.k = 1; lamp(q.x, q.y, 76, '#f7e9a8', .12);
  if (r === 'kill') { q.vx *= .82; q.vy *= .7; q.fall = 700; return; } /* пробило насквозь и летит дальше */
  if (r !== 'hit' || f.fly) { q.s = 'drop'; q.t = 0; q.vx = -q.F * (r === 'hit' ? 10 : 76); q.vy = r === 'hit' ? -40 : -205; q.av = -q.F * 9; return; }
  f.aware = true; q.s = 'stuck'; q.t = 0; q.f = f; q.x = f.x - q.F * f.r * .1 + q.F * 7; q.dx = q.x - f.x; q.dy = clamp(q.y - f.y, -(f.boss ? 96 : (f.mid || 22) * 1.7), -7); q.wob = 1; q.zap = .5; snd('boltStick', f.x);
}
function plantBolt(x, y, a) {
  const q = BOLT; q.s = 'stuck'; q.t = 0; q.f = null; q.a = clamp(a, .72, 1.3); q.x = x + q.F * Math.cos(q.a) * BOLTIN; q.y = y + Math.sin(q.a) * BOLTIN; q.wob = 1; q.zap = .55; q.k = 1; snd('boltStick', x); FX.stone(x, y, 5, 70); FX.dust(x, 6, 8, 40, y); FX.ring(x, y - 1, 24, '#f7e27a', .2, .3); lamp(x, y - 12, 70, '#f4e29a', .14); shake(1.4); ruffle(x, 40, 8);
  if (wetHere(x, y)) { snd('splash', x, .7); FX.splash(x); }
}
/* торчащее копьё — громоотвод: разряд в ближних, по воде достаёт далеко */
function boltZap() {
  const q = BOLT, c = Math.cos(q.a) * q.F, s = Math.sin(q.a), X = q.x - c * 26, Y = q.y - s * 26, wet = !q.f && wetHere(q.x, q.y), L = G.foes.filter(f => foeAlive(f) && f !== q.f && Math.abs(f.x - q.x) < (wet && wetNow(f) ? 150 : 48) + f.r && Math.abs(f.y - q.y) < 60).sort((a, b) => Math.abs(a.x - q.x) - Math.abs(b.x - q.x)).slice(0, wet ? 9 : 2); if (q.f) L.unshift(q.f); q.k = 1;
  if (!L.length) { snd('boltTick', q.x, .5); return; } snd('boltZapS', q.x); for (const f of L) { if (f !== q.f) arcBolt({ x: X, y: Y, mid: 0 }, f); elHurt(f, 4 * power(), { dir: Math.sign(f.x - q.x) || 1, soft: true }); if (f.dead) continue; f.aware = true; f.jolt?.(Math.sign(f.x - q.x) || 1, .35); FX.sparks(f.x, f.y - elMid(f), Math.sign(f.x - q.x) || 1, 5); soakEl(f, 'storm', .1); } lamp(X, Y, 64, '#f4e29a', .1);
}
/* возвращается: всё, что между копьём и ладонью, пробито молнией */
function callBolt(T0) {
  const q = BOLT; if (!q.s || q.s === 'home') return; const d = Math.hypot(q.x - P.x, q.y - P.y + 34), f = q.f; q.s = 'home'; q.t = 0; q.x0 = q.x - (f ? 0 : q.F * Math.cos(q.a) * 27); q.y0 = q.y - (f ? 0 : Math.sin(q.a) * 27); q.T = T0 || clamp(d / 1500, .08, .17); q.f = null; q.hit = new Set(); q.u = 0; q.seed = Math.random() * 1e5 | 0; q.lift = clamp(d * .1, 0, 18);
  snd('boltHome', q.x); lamp(q.x, q.y - 10, 96, '#f7e9a8', .14); FX.sparks(q.x, q.y - 8, Math.sign(P.x - q.x) || 1, 9); if (!f) FX.stone(q.x, q.y, 4, 90); putFx({ d: G.calm ? .16 : .3, seed: q.seed, x0: q.x0, y0: q.y0, L: null, glow: drawHome });
  if (f && !f.dead) { q.hit.add(f); boltPass(f, 1.35, q.y); }
}
function boltPass(f, k = 1, y = f.y - elMid(f)) {
  const dir = Math.sign(P.x - BOLT.x0) || P.face, a = { shot: true, x: f.x - dir * f.r * .5, y, element: 'storm', dmg: 17, poise: 18, thrust: true, cut: 0, w: 1.7, airy: true, breaks: true, from: 0, to: 0, el: ['storm', .34] }, keep = [P.vx, P.st, P.t, P.hits, P.stLock]; P.hits = [new Set([f])]; land(f, a, { k, side: dir * P.face, push: 60 }); [P.vx, P.st, P.t, P.hits, P.stLock] = keep; P.drag = 0;
  lamp(f.x, f.y - elMid(f), 80, '#f7e9a8', .1);
}
function boltHand() { return [P.hand ? P.wx(P.hand[0]) : P.x + P.face * 16, P.hand ? P.wy(P.hand[1]) : P.y - 34]; }
function catchBolt() {
  const q = BOLT, [x, y] = boltHand(), dir = Math.sign(P.x - q.x0) || 1; q.s = ''; q.k = 1; boltTurn(); snd('boltCatch'); buzz('parry'); shake(2); kick(dir * 3); P.jolt(dir, .45); FX.ring(x, y, 17, '#f7e27a', .16); lamp(x, y, 104, '#f7e9a8', .14); FX.sparks(x, y, 1, 7); FX.sparks(x, y, -1, 7); if (!P.air) FX.dust(P.x, 5, 9, 40);
}
function stepBolt(dt) {
  const q = BOLT; if (!q.s) return; if (BAG.arm !== 'bolt' || G.fall || P.state === 'die' || P.state === 'rest' || q.land !== LAND) { boltOff(); return; } q.t += dt; q.wob = Math.max(0, q.wob - dt * 2.2); const s = P.state;
  if (q.s !== 'home' && (s === 'riposte' || s === 'plunge' || s === 'art')) callBolt(.06); else if (s === 'charge' && q.s !== 'home') { callBolt(.09); P.st -= 6; }
  if (q.s === 'fly') {
    const x0 = q.n ? q.x : q.px, y0 = q.n ? q.y : q.py; q.n++; q.vy += q.fall * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a = Math.atan2(q.vy, Math.abs(q.vx)); if (q.R && Math.hypot(q.x - q.px, q.y - q.py) > q.R) { q.R = 0; q.fall = 820; } const a = Math.min(x0, q.x), b = Math.max(x0, q.x), at = x => b > a ? lerp(y0, q.y, Math.abs(x - x0) / (Math.abs(q.x - x0) || 1)) : q.y;
    for (const f of G.foes) if (foeAlive(f) && !q.seen.has(f) && b > f.x - f.r - 3 && a < f.x + f.r + 3 && (f.sink || 0) < 18) { const X = clamp(f.x - q.F * f.r * .5, a, b), Y = at(X), top = f.y - (f.boss ? 104 : (f.mid || 22) * (f.state === 'down' ? .8 : 2)); if (Y > top && Y < f.y + 3) { q.x = X + q.F * 5; q.y = Y; boltStruck(f); if (q.s !== 'fly') return; } }
    smite(a, b, Math.min(y0, q.y) - 3, Math.max(y0, q.y) + 3, q.F, 1.5, q.seen); if (Math.random() < .8) {
      const p = boltInWorld(q), u = rnd(8, 50);
      part(p.x - q.F * u * Math.cos(p.a), p.y - u * Math.sin(p.a) + rnd(-3, 3), q.vx * .1, rnd(-14, 14), rnd(.12, .3), pick(ELC.storm.slice(2)), { g: 0, glow: true, floor: false });
    }
    boltStops(x0, y0); if (q.s === 'fly' && (q.t > 1.5 || Math.abs(q.x - P.x) > 420)) callBolt();
  } else if (q.s === 'drop') { const x0 = q.x, y0 = q.y; q.vy += 900 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.av * dt * q.F; if (q.vy > 0) boltStops(x0, y0, true); if (q.t > 2) callBolt(); }
  else if (q.s === 'stuck') {
    const f = q.f; if (f) { if (f.dead || f.gone || f.apart) { q.f = null; q.s = 'drop'; q.t = 0; q.vx = 0; q.vy = -60; q.av = 0; q.a = q.a || .6; return; } const lie = f.state === 'down' ? .35 : 1; q.x = f.x + q.dx; q.y = f.y + (f.lift || 0) + q.dy * lie; }
    q.zap -= dt; if (q.zap <= 0) { q.zap = 1.3 + Math.random() * .35; boltZap(); if (!q.s) return; } if (q.t > 16 || Math.abs(q.x - P.x) > 330 || Math.abs(q.y - P.y) > 260) callBolt();
  } else if (q.s === 'home') {
    const u0 = q.u, u = q.u = clamp(q.t / q.T, 0, 1), [hx, hy] = boltHand(), xa = lerp(q.x0, hx, u0), xb = lerp(q.x0, hx, u), a = Math.min(xa, xb), b = Math.max(xa, xb);
    for (const f of G.foes) if (foeAlive(f) && !q.hit.has(f) && b > f.x - f.r - 6 && a < f.x + f.r + 6) { const v = hx === q.x0 ? 1 : clamp((f.x - q.x0) / (hx - q.x0), 0, 1), y = lerp(q.y0, hy, v) - Math.sin(v * Math.PI) * q.lift; if (y > f.y - (f.boss ? 110 : (f.mid || 22) * 2 + 8) && y < f.y + 8) { q.hit.add(f); boltPass(f, 1, y); } }
    smite(a, b, Math.min(q.y0, hy) - 8, Math.max(q.y0, hy) + 8, Math.sign(hx - q.x0) || 1, 1.4, q.hit); if (u >= 1) catchBolt();
  }
}
/* земля, порода, помост */
function boltStops(x0, y0, steep) {
  const q = BOLT, a = steep ? 1.22 : Math.max(q.a * 1.5, .78); if (DEEP) { if (rockAt(q.x, -q.y) || !clearLine(x0, y0, q.x, q.y)) { const fl = floorY(x0, y0); if (q.vy > 0 && fl !== undefined && Math.abs(fl - q.y) < 16) plantBolt(q.x, fl + 1, a); else { q.x = x0; q.y = y0; const h = floorY(x0, y0); if (steep || Math.abs(q.a) > .5) plantBolt(x0, h + 1, a); else { let n = 0; while (n++ < 16 && !rockAt(q.x = x0 + q.F * n, -y0) && clearLine(x0, y0, q.x, y0)); q.x += q.F * (BOLTIN - 1); q.s = 'stuck'; q.t = 0; q.f = null; q.wob = 1; q.zap = .55; q.k = 1; snd('boltStick', x0); FX.stone(x0, y0, 5, 80); FX.sparks(x0, y0, -q.F, 8); } } } return; }
  if (q.vy > 0) for (const l of LEDGES) if (!l.off && q.x > l.x0 && q.x < l.x1) { const h = -hOf(l, q.x); if (y0 <= h + 1 && q.y >= h) { plantBolt(q.x, h + 1, a); return; } }
  const gy = ground(q.x); if (q.y > gy - 1) { if (inPit(q.x)) { callBolt(); return; } plantBolt(q.x, gy + 2, a); }
}
HEROSTEP.push(stepBolt);

/* ---------- стойки и удары ---------- */
/* спокойно: древко у бедра, остриё над самой землёй впереди. Враг рядом: копьё над плечом, щит смотрит вперёд */
const BT_LOW = pose({ ln: 1, hy: .7, ax: 1, ay: 11, ab: 6, wa: 24, bx: 9, by: 8, sf: .56 }), BT_HIGH = pose({ ln: 3, hy: 2.2, tw: -.4, ax: -7, ay: -10, ab: -5, wa: 5, bx: 12, by: 4, bb: 3, sf: .7, f1x: 7, f2x: -7 });
/* копья в руке нет: ладонь раскрыта и чувствует, где оно */
const BT_OPEN = pose({ ln: 3, hy: 1.4, tw: .1, ax: 11, ay: 7, ab: 5, op1: .7, bx: 10, by: 7, sf: .62 }), BT_RUN = { ax: -9, ay: 9, ab: 5, wa: 168 }, BT_BLOCK = { ax: -8, ay: -11, ab: -5, wa: 7 };
const BT_AIM = { ln: -13, hx: -6, hy: 3.8, tw: -1, hdx: -1.2, ax: -13, ay: -12, ab: -5, wa: -3, bx: 17, by: -3, bb: 0, sf: .55, f1x: 12, f2x: -11 };
{
  const E1 = { ln: 11, hx: 7, hy: 3, tw: .8, hdx: 1.2, ax: 16, ay: 3, ab: 2, wa: 8, bx: -7, by: 6, f1x: 17, f2x: -11, f2p: -.5 }, E2 = { ln: 11, hx: 10, hy: 4.2, tw: .7, hdx: 1.4, ax: 14, ay: 3, ab: 2, wa: -4, two: 1, f1x: 22, f2x: -12, f2p: -.6 }, B = { ...P_BLOCK, ...BT_BLOCK };
  Object.assign(ANIM, {
    /* из-за плеча сверху вниз, вес уходит на переднюю ногу */
    bt1: [[0, BT_HIGH], K(.05, { ln: -4, hx: -3, hy: 2.2, tw: -.9, hdx: -1, ax: -12, ay: -11, ab: -5, wa: 6, bx: 14, by: 2, sf: .74, f1x: 5, f1y: -3, f2x: -8 }, easeOut), K(.085, { ln: -6, hx: -3, hy: 2.4, tw: -1, hdx: -1, ax: -15, ay: -11, ab: -5, wa: 7, bx: 15, by: 2, sf: .76, f1x: 8, f1y: -5, f1p: .2, f2x: -8 }, easeOut), K(.145, { ln: 14, hx: 9, hy: 3.4, tw: 1, hdx: 2.2, hdy: .4, ax: 20, ay: 1, ab: 0, wa: 6, bx: -9, by: 5, f1x: 19, f2x: -11, f2p: -.7 }, stab), K(.22, { ln: 12, hx: 8, hy: 3.2, tw: .9, hdx: 1.6, ax: 18, ay: 2, ab: 1, wa: 8, bx: -8, by: 5, f1x: 18, f2x: -11, f2p: -.6 }, easeOut), K(.3, E1), [.54, BT_HIGH]],
    /* перехват в две руки: снизу, под щит */
    bt2: [K(0, E1), K(.07, { ln: -3, hx: -1, hy: 4, tw: -.9, ax: -11, ay: 9, ab: 7, wa: -8, two: 1, f1x: 10, f1y: -4, f2x: -9 }, easeOut), K(.1, { ln: -5, hx: -2, hy: 4.4, tw: -1, hdx: -1, ax: -14, ay: 9, ab: 7, wa: -8, two: 1, f1x: 12, f1y: -7, f1p: .2, f2x: -9 }, easeOut), K(.165, { ln: 15, hx: 12, hy: 4.8, tw: 1, hdx: 3, ax: 18, ay: 1, ab: 1, wa: -6, two: 1, f1x: 24, f2x: -13, f2p: -.8 }, stab), K(.3, { ln: 13, hx: 11, hy: 4.6, tw: .9, hdx: 2, ax: 16, ay: 2, ab: 2, wa: -4, two: 1, f1x: 23, f2x: -12, f2p: -.7 }), K(.36, E2), [.6, BT_HIGH]],
    /* прыжок и остриём в землю: молния расходится по ней вилкой */
    bt3: [K(0, E2), K(.09, { ln: 4, hx: 5, hy: 6, tw: -.6, hdy: .8, ax: 2, ay: 0, ab: 5, wa: -46, two: 1, f1x: 18, f2x: -9 }, easeOut), K(.2, { ln: -13, hx: 6, hy: -7, tw: -1, hdx: -1, hdy: -1, ax: -4, ay: -16, ab: -5, wa: 24, two: 1, f1x: 14, f1y: -11, f1p: .3, f2x: -4, f2y: -8, f2p: -.9 }, easeOut), K(.262, { ln: 17, hx: 11, hy: 8, tw: 1, hdx: 2, hdy: 1.6, ax: 14, ay: 8, ab: 4, wa: 52, two: 1, f1x: 21, f2x: -11, f2p: -.7 }, whip), K(.44, { ln: 16, hx: 11, hy: 8.4, tw: 1, hdx: 1.6, hdy: 1.6, ax: 13, ay: 8.6, ab: 4, wa: 53, two: 1, f1x: 21, f2x: -11, f2p: -.6 }), [.8, BT_HIGH]],
    /* с разбега: остриё чиркает по земле и взлетает */
    btRun: [K(0, { ln: 8, hx: 2, hy: 1.6, tw: -.8, hdx: .6, ...BT_RUN, f1x: 10, f2x: -8 }), K(.075, { ln: 11, hx: 4, hy: 4.6, tw: -1, hdx: 1, ax: -9, ay: 12, ab: 6, wa: 146, two: 1, f1x: 19, f1y: -4, f2x: -10, f2p: -.5 }, easeOut), K(.165, { ln: 5, hx: 11, hy: 3, tw: 1, hdx: 1.6, ax: 18, ay: 1, ab: 3, wa: -18, two: 1, f1x: 23, f2x: -12, f2p: -.7 }, whip), K(.215, { ln: -7, hx: 10, hy: 0, tw: 1, hdx: -1, hdy: -.6, ax: 9, ay: -12, ab: 4, wa: -72, two: 1, f1x: 21, f2x: -10, f2p: -.6 }, easeOut), K(.38, { ln: -5, hx: 8, hy: .6, tw: .8, ax: 8, ay: -10, ab: 4, wa: -78, two: 1, f1x: 19, f2x: -9, f2p: -.4 }), [.68, BT_HIGH]],
    btRise: ANIM.pike2.slice(0, -1).concat([[.54, BT_HIGH]]),
    btPoke: [[0, B], K(.05, { ...P_BLOCK, ln: -4, hx: -2, tw: -.8, ax: -12, ay: -11, ab: -5, wa: 5, f1y: -2 }, easeOut), K(.085, { ...P_BLOCK, ln: -5, hx: -2, tw: -1, ax: -14, ay: -11, ab: -5, wa: 6, f1y: -3 }, easeOut), K(.145, { ...P_BLOCK, ln: 8, hx: 6, hy: 2.8, tw: .8, bx: 11, by: 5, ax: 18, ay: 1, ab: -1, wa: 5, f1x: 14, f2x: -9, f2p: -.4 }, stab), K(.23, { ...P_BLOCK, ln: 6, hx: 5, hy: 2.4, tw: .6, bx: 11, by: 5, ax: 16, ay: 2, ab: -1, wa: 6, f1x: 13, f2x: -9 }), [.4, B]],
    btAir: [K(0, { ln: -3, hx: -1, tw: -.7, ax: -6, ay: -11, ab: -5, wa: -30, bx: 13, by: 1, f1x: 6, f1y: -8, f1p: .2, f2x: -5, f2y: -4, f2p: -.9 }), K(.075, { ln: -9, hx: -2, tw: -1, hdx: -1, ax: -11, ay: -13, ab: -5, wa: 24, bx: 14, by: 0, f1x: 7, f1y: -9, f1p: .2, f2x: -6, f2y: -5, f2p: -1 }, easeOut), K(.145, { ln: 15, hx: 4, tw: 1, hdx: 2, hdy: 1.4, ax: 15, ay: 11, ab: 1, wa: 38, bx: -10, by: 3, f1x: 3, f1y: -6, f1p: -.3, f2x: -9, f2y: -7, f2p: -1.2 }, stab), K(.27, { ln: 13, hx: 3, tw: .9, hdx: 2, hdy: 2, ax: 13, ay: 12.6, ab: 2, wa: 40, bx: -9, by: 4, f1x: 4, f1y: -5, f2x: -8, f2y: -6, f2p: -1.1 }), K(.46, { ln: 6, hdy: 2, ax: 8, ay: 5, ab: 4, wa: -20, bx: 2, by: 7, f1x: 6, f1y: -2, f2x: -5, f2y: -4, f2p: -.6 })],
    btWind: [[0, BT_HIGH], K(.16, { ln: -5, hx: -4, hy: 2.4, tw: -.8, ax: -10, ay: -12, ab: -5, wa: -8, bx: 15, by: -1, bb: 1, sf: .6, f1x: 8, f1y: -2, f2x: -9 }), K(.34, BT_AIM)],
    /* бросок: подскок, хлыст всем телом, рука падает к земле вслед за копьём */
    btCast: [K(0, BT_AIM), K(.035, { ln: -13, hx: -2, hy: 1.2, tw: -1, hdx: -1, ax: -15, ay: -12, ab: -5, wa: -3, bx: 17, by: -2, bb: 1, sf: .5, f1x: 17, f1y: -9, f1p: .3, f2x: -12, f2p: -.4 }, easeOut), K(.085, { ln: 17, hx: 11, hy: 4.4, tw: 1, hdx: 2.6, hdy: 1, ax: 20, ay: -5, ab: 0, wa: 3, op1: 1, bx: -11, by: 5, sf: .4, f1x: 23, f2x: -14, f2p: -.8 }, stab), K(.19, { ln: 21, hx: 12, hy: 5.4, tw: 1, hdx: 2.4, hdy: 1.6, ax: 13, ay: 13, ab: 4, wa: 40, op1: 1, bx: -12, by: 5, sf: .4, f1x: 24, f2x: -13, f2p: -.9 }, easeOut), K(.3, { ln: 15, hx: 9, hy: 4.4, tw: .8, hdx: 1.4, ax: 10, ay: 12, ab: 4, op1: .9, bx: -6, by: 6, sf: .5, f1x: 20, f2x: -10, f2p: -.6 }), [.52, BT_OPEN]],
    /* зовёт: ладонь вперёд, копьё бьёт в неё и отбрасывает руку за плечо */
    btCall: [[0, BT_OPEN], K(.06, { ln: -5, hx: -2, hy: 1.6, tw: -.7, hdx: -.4, ax: 2, ay: -2, ab: 6, op1: .3, bx: 10, by: 8, f1x: 5, f2x: -7 }, easeOut), K(.11, { ln: 7, hx: 3, hy: 2.6, tw: .9, hdx: 1.4, ax: 19, ay: -6, ab: 1, op1: 1, bx: -4, by: 9, f1x: 12, f2x: -9, f2p: -.3 }, whip), K(.2, { ln: 6, hx: 3, hy: 2.6, tw: .9, hdx: 1.2, ax: 18.4, ay: -5.6, ab: 1, op1: 1, bx: -4, by: 9, f1x: 12, f2x: -9, f2p: -.3 }), K(.265, { ln: -10, hx: -3, hy: 2.6, tw: -.9, hdx: -1.2, ax: -7, ay: -13, ab: -5, wa: -14, bx: 14, by: 3, f1x: 10, f1p: .2, f2x: -9 }, easeOut), [.5, BT_HIGH]],
    btAirCall: [K(0, { ln: -2, ax: 3, ay: -2, ab: 5, op1: .4, bx: 11, by: 4, f1x: 6, f1y: -8, f1p: .2, f2x: -5, f2y: -4, f2p: -.9 }), K(.07, { ln: 8, tw: .9, hdx: 1.4, ax: 18, ay: 2, ab: 1, op1: 1, bx: -6, by: 6, f1x: 4, f1y: -7, f2x: -8, f2y: -6, f2p: -1.1 }, whip), K(.18, { ln: 7, tw: .9, hdx: 1.2, ax: 17.6, ay: 2, ab: 1, op1: 1, bx: -6, by: 6, f1x: 4, f1y: -6, f2x: -8, f2y: -6, f2p: -1.1 }), K(.25, { ln: -8, tw: -.8, hdx: -1, ax: -7, ay: -12, ab: -5, wa: -10, bx: 13, by: 2, f1x: 6, f1y: -7, f2x: -6, f2y: -5, f2p: -1 }, easeOut), K(.4, { ln: -2, tw: -.5, ax: -7, ay: -9, ab: -5, wa: -10, bx: 11, by: 4, f1x: 6, f1y: -3, f2x: -5, f2y: -4, f2p: -.6 })],
    /* приём: присел, поднял остриё к небу, принял молнию, метнул её */
    arBolt: [[0, BT_HIGH], K(.12, { ln: 5, hx: 0, hy: 6, tw: -.5, hdy: 1.2, ax: 5, ay: 6, ab: 6, wa: -62, bx: 9, by: 9, f1x: 8, f2x: -8 }, easeOut), K(.24, { ln: -6, hx: 1, hy: -1.2, tw: .5, hdx: -.8, hdy: -.6, ax: 4, ay: -13, ab: -3, wa: -90, bx: 7, by: 11, sf: .5, f1x: 8, f2x: -7, nod: -14 }, whip), K(.42, { ln: -8, hx: 1, hy: -1.6, tw: .6, hdx: -1, hdy: -.6, ax: 4, ay: -13.6, ab: -3, wa: -91, bx: 6, by: 12, sf: .5, f1x: 8, f2x: -7, nod: -16 }), K(.47, { ln: 1, hx: 0, hy: 3.4, tw: .2, hdy: .8, ax: 4, ay: -11, ab: -3, wa: -88, bx: 8, by: 9, sf: .55, f1x: 10, f2x: -9, nod: 2 }, easeOut), K(.6, BT_AIM, easeOut), K(.665, { ...BT_AIM, ln: -15, hx: -7 }), K(.725, { ln: 18, hx: 12, hy: 5, tw: 1, hdx: 3, hdy: 1, ax: 21, ay: -3, ab: 0, wa: 0, bx: -12, by: 4, sf: .4, f1x: 25, f2x: -15, f2p: -.9 }, stab), K(.96, { ln: 15, hx: 11, hy: 4.8, tw: 1, hdx: 2.2, hdy: 1, ax: 19, ay: -2, ab: 1, wa: 1, bx: -10, by: 5, sf: .4, f1x: 24, f2x: -14, f2p: -.8 }), [1.4, BT_HIGH]],
  });
}
const BOLTMV = (() => {
  const T = { thrust: true }, inHand = {
    atk1: { ...T, anim: 'bt1', from: .125, to: .2, reach: 70, dmg: 16, poise: 11, st: 13, chain: .26, roll: .23, dash: [.07, .145, 170], next: 'atk2', cut: 6, gap: 41 },
    atk2: { ...T, anim: 'bt2', from: .15, to: .225, reach: 74, dmg: 19, poise: 15, st: 14, chain: .3, roll: .27, dash: [.08, .175, 200], next: 'atk3', cut: -6, w: 1.2, gap: 44 },
    atk3: { anim: 'bt3', hits: [{ from: .248, to: .34, fell: true, el: ['storm', .34], elk: 1 }], from: .248, to: .34, reach: 70, dmg: 27, poise: 34, st: 21, chain: .5, roll: .44, dash: [.1, .25, 190], next: 'atk1', cut: 66, w: 1.9, gap: 42, big: true, thud: .262, at: 54, wave: () => boltEarth(), smear: { t0: .205, t1: .3 } },
    poke: { ...T, anim: 'btPoke', from: .13, to: .205, reach: 66, dmg: 13, poise: 9, st: 13, chain: .27, roll: .24, dash: [.09, .15, 60], next: 'poke', cut: 6, gap: 38 },
    lunge: { anim: 'btRun', from: .115, to: .21, reach: 70, dmg: 27, poise: 30, st: 20, chain: .46, roll: .4, dash: [.02, .17, 320], next: 'atk1', cut: -58, w: 1.8, gap: 40, smear: { t0: .08, t1: .225 } },
    rise: { ...T, anim: 'btRise', rate: 1.2, from: .115, to: .185, reach: 72, dmg: 20, poise: 17, st: 14, chain: .27, roll: .24, dash: [.02, .13, 190], next: 'atk1', cut: -8, w: 1.2, gap: 42 },
    counter: { ...T, anim: 'btRise', rate: 1.05, from: .135, to: .215, reach: 74, dmg: 30, poise: 34, st: 17, chain: .38, roll: .34, dash: [.03, .165, 205], next: 'atk3', cut: -4, w: 1.7, gap: 43, shove: .04 },
    air: { ...SWORD.air, ...T, anim: 'btAir', from: .13, to: .26, reach: 62, dmg: 23, poise: 22, gap: 36, cut: 36, smear: null },
    plunge: { ...SWORD.plunge, reach: 44, back: 32, dmg: 40, wave: h => boltEarth(P.x + P.face * 20, 1 + h) },
    smash: { ...T, anim: 'btCast', wind: .26, hits: [{ from: 9, to: 9 }], from: .07, to: .07, reach: 40, dmg: 24, poise: 22, st: 20, chain: .3, roll: .26, dash: [0, .08, 190], next: 'atk1', cut: 2, w: 1.6, gap: 60, wave: () => throwBolt() },
  };
  const CALL = { anim: 'btCall', hits: [{ from: 9, to: 9 }], from: .105, to: .105, reach: 24, dmg: 0, poise: 0, st: 6, chain: .29, roll: .22, dash: [9, 9, 0], next: 'atk1', cut: 0, gap: 0, wave: () => callBolt() }, gone = {};
  for (const k in inHand) gone[k] = CALL; gone.air = { ...CALL, anim: 'btAirCall', airy: true, from: .07, chain: 9, roll: 9 }; gone.plunge = inHand.plunge; gone.smash = inHand.smash;
  return [inHand, gone];
})();
/* вилка молнии по земле в обе стороны от острия */
function boltEarth(x = P.x + P.face * 54, k = 1) {
  const y = P.y; BOLT.k = 1; snd('boltEarthS', x, .7 + k * .3); lamp(x, y - 8, 78, '#f4e29a', .16); FX.ring(x, y - 1, 26 + k * 8, '#f7e27a', .22, .3); FX.stone(x, y, 5, 100); const seed = Math.random() * 1e5 | 0;
  putFx({ d: G.calm ? .16 : .28, glow(q, u, SX, SY) { const r = rng(seed + (u * 4 | 0)); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const l = (24 + r() * 26) * (.6 + k * .4), L = jagged(x, y - 2, x + s * l, y - 2 - r() * 12, 12, r); g.globalAlpha = (1 - u) * .5; strokeBolt(L, SX, SY, 4, EL_HALO); g.globalAlpha = 1 - u * .8; strokeBolt(L, SX, SY, i ? 1 : 2, EL_EDGE); strokeBolt(L, SX, SY, 1, EL_CORE); } g.globalAlpha = 1; } });
}

/* ---------- оружие ---------- */
const BTHOLD = [{ idle: { ...BT_LOW }, run: { ...BT_RUN }, block: { ...BT_BLOCK } }, { idle: { ...BT_OPEN }, run: { ax: 5, ay: 8, ab: 5, wa: 0, op1: .6 }, block: { ax: 8, ay: 8, ab: 5, wa: 0, op1: .6 } }];
ARMS.bolt = {
  name: 'Громовое копьё', what: '«Сильный» мечет его, и оно торчит и бьёт током. «Удар» зовёт обратно: копьё вернётся молнией сквозь всех на пути.', look: 'bolt', hue: 'elstorm', pips: [3, 5, 4], wt: 4, wind: 'btWind', rip: 'pikeRip', reach: 60, sch: 'pike', kin: 'spear', el: ['storm', .16],
  gear(L) { L.fx.tool = boltTool; }, get mv() { return BOLTMV[BOLT.s ? 1 : 0]; }, get hold() { return BTHOLD[BOLT.s ? 1 : 0]; }, get key() { return BOLT.s ? 'boltCall' : 'bolt'; },
  tick(dt) {
    const q = BOLT, s = P.state; q.hot = Math.max(0, q.hot - dt); q.k = Math.max(0, q.k - dt * 3); const n = vnoise(G.ft * 6, 1, 4); q.g = Math.max(n > .7 ? 2 : 1, s === 'charge' && !q.s ? 1 + P.charge * 2.2 : 0, q.hot > 0 ? n > .42 ? 3 : 2 : 0, q.k * 3); boltFx();
    /* ладонь ждёт, пока копьё не вернулось */ if (q.s === 'home' && ATK[s] && ATK[s].anim === 'btCall' && P.t > .2) P.t = .2;
    if (ATK[s] && ATK[s].anim === 'btCall' && P.t < .03 && q.s && Math.abs(q.x - P.x) > 12) P.face = Math.sign(q.x - P.x);
    /* добивание: гром бьёт в древко */ if (s === 'riposte') { const f = P.target; if (P.t < .1) q.rz = 0; else if (!q.rz && P.t > .34 && f && !f.dead) { q.rz = 1; q.k = 1; skyBolt(f, .8); soakEl(f, 'storm', .5); } }
  },
  sway(p, s, t) {
    const q = BOLT; if (q.s) p.bare = true; q.bare = !!p.bare; if (q.s) return;
    if (s === 'move' && Math.abs(P.vx) <= 10 && !(P.brink > .1)) { const k = 1 - smooth(P.ease || 0); if (k > .01) { const sy = p.sy; Object.assign(p, mixPose(p, BT_HIGH, k * .999)); p.sy = sy; } }
    if (s === 'charge') { const T = boltAim(P.charge), k = smooth((t - .06) / .16), a = boltAngle(T) / RAD; q.lean = lerp(q.lean ?? a, a, .24); p.wa = lerpAng(p.wa, q.lean, k); p.ln += Math.min(0, q.lean) * .1 * k; p.by += q.lean * .1 * k; p.nod = q.lean * .24 * k; } else q.lean = undefined;
  },
};

/* ---------- рисунок ---------- */
/* копьё в мире: остриё — точка опоры, наклон ступенями по три градуса. cut — конец клинка скрыт в теле */
const BOLTN = 120, boltPic = (a, k, cut) => { const q = ((Math.round(a / TAU * BOLTN) % BOLTN) + BOLTN) % BOLTN; return made0('boltpic' + q + '_' + k + cut, () => { const b = new Buf(176, 176), an = q / BOLTN * TAU, s = new Buf(BOLTP.W, 15); s.d.set(boltArt(k).b.d); if (cut) for (let y = 0; y < 15; y++) for (let x = cut > 1 ? cut : 66; x < BOLTP.W; x++) s.d[y * BOLTP.W + x] = 0; b.blitRot(s, 88, 88, 80, 7, an, 1, Math.cos(an) < 0 ? -1 : 1); return b.outline(EDGE).canvas(); }); };
// Первые кадры смещаем к ладони, пока расчётная точка ещё у локтя.
// Для клинка и его световой жилы используем один поворот и одну опору.
function boltInWorld(q) {
  let { x, y, a } = q;
  if (q.s === 'stuck') a += Math.sin(q.t * 62) * q.wob * .08;
  if (q.s === 'fly' && q.release && q.t < .12) {
    const z = q.release, k = 1 - q.t / .12;
    const room = z.end === null ? Infinity : Math.max(0, (z.end - x) * q.F);
    const tx = x + q.F * clamp(q.F * z.dx * k, 0, room), ty = lerp(y, z.y, k);
    if (clearLine(x, y, tx, ty)) { x = tx; y = ty; a = lerp(a, z.aim, k); }
  }
  return { x, y, a: rn(a / TAU * BOLTN) / BOLTN * TAU };
}
function showBolt(SX, SY) {
  const q = BOLT; if (BAG.arm !== 'bolt' || G.fall || P.state === 'die') return;
  if (!q.s) { if (!q.bare && P.tip) addLight(P.wx(P.tip[0]) - P.face * 8, P.wy(P.tip[1]), 20 + q.g * 9, '#f4e29a', .14 + q.g * .1, .1); return; }
  if (q.s === 'home') return;
  const { x, y, a } = boltInWorld(q);
  g.save(); g.translate(SX(x), SY(y)); g.scale(q.F, 1);
  g.drawImage(boltPic(a, clamp(Math.floor(q.g), 0, 3), q.s === 'stuck' ? 1 : 0), -88, -88);
  g.restore();
  addLight(x - Math.cos(a) * q.F * 18, y - Math.sin(a) * 18, 30 + q.g * 10, '#f4e29a', .24 + q.g * .12, .14);
}
HEROSHOW.push(showBolt);
/* жила горит поверх темноты, от сильного накала с острия соскакивают искры */
function boltFx() { if (!BOLT.fx || !G.fx.includes(BOLT.fx)) BOLT.fx = putFx({ d: 1e9, glow: drawVein }); }
function drawVein(o, u, SX, SY) {
  const q = BOLT; if (BAG.arm !== 'bolt' || G.fall) { o.gone = true; q.fx = null; return; } if (P.state === 'die' || q.s === 'home') return; let at, tip;
  if (!q.s) { if (q.bare || !P.tip || !P.hand || P.fade < .5) return; const [hx, hy] = P.hand, dx = P.tip[0] - hx, dy = P.tip[1] - hy, d = Math.hypot(dx, dy) || 1, c = dx / d, s = dy / d, k = d / BOLTLEN; at = (x, y) => { const a = (x - BOLTP.px) * k, v = y - BOLTP.py; return [P.wx(hx + .5 + c * a - s * v), P.wy(hy + .5 + s * a + c * v)]; }; }
  else {
    const p = boltInWorld(q), c = Math.cos(p.a), s = Math.sin(p.a);
    at = (x, y) => { const a = x - BOLTP.W, v = y - BOLTP.py; return [p.x + (c * a - s * v) * q.F, p.y + s * a + c * v]; };
  }
  const L = (q.s === 'stuck' ? BOLTP.vein.slice(0, 3) : BOLTP.vein).map(p => at(p[0], p[1])), k = clamp(q.g, 0, 3); if (L.length < 2) return; tip = L[L.length - 1];
  g.globalAlpha = .1 + k * .13; strokeBolt(L, SX, SY, 3, EL_HALO); g.globalAlpha = .16 + k * .22; strokeBolt(L, SX, SY, 1, k > 2 ? EL_CORE : EL_EDGE);
  if (k >= 2 && !G.calm || q.hot > 0) { const r = rng(G.ft * 22 | 0), n = q.hot > 0 ? 3 : 1; for (let i = 0; i < n; i++) if (r() < .62) { const p = L[r() * L.length | 0], z = r() * TAU, l = 7 + r() * (k * 5); g.globalAlpha = .5 + r() * .4; strokeBolt(jagged(p[0], p[1], p[0] + Math.cos(z) * l, p[1] + Math.sin(z) * l, 9, r), SX, SY, 1, r() < .4 ? EL_CORE : EL_EDGE); } }
  if (Math.random() < .02 + k * .05) part(tip[0], tip[1], rnd(-26, 26), rnd(-30, 10), rnd(.2, .5), pick(ELC.storm.slice(2)), { g: 200, glow: true }); g.globalAlpha = 1;
}
/* возвращение: ломаная от места, где торчало, до ладони */
function drawHome(o, u, SX, SY) {
  const q = BOLT, live = q.s === 'home' && q.seed === o.seed; if (live || !o.L) { const [x, y] = boltHand(); o.x1 = x; o.y1 = y; } if (live) o.t = 0; const r = rng(o.seed + (G.ft * 26 | 0)), n = live ? q.u : 1, L = jagged(o.x0, o.y0, lerp(o.x0, o.x1, n), lerp(o.y0, o.y1, n) - Math.sin(n * Math.PI) * q.lift, 30, r), v = live ? 1 : 1 - u; o.L = 1;
  for (let i = 0; i < 3; i++) { const p = L[r() * L.length | 0], s = r() < .5 ? -1 : 1, l = 10 + r() * 22; g.globalAlpha = v * .8; strokeBolt(jagged(p[0], p[1], p[0] + s * l, p[1] + (r() - .5) * l, 12, r), SX, SY, 1, EL_EDGE); }
  g.globalAlpha = v * .5; strokeBolt(L, SX, SY, 6, EL_HALO); g.globalAlpha = v; strokeBolt(L, SX, SY, v > .6 ? 3 : 2, EL_EDGE); if (v > .3) strokeBolt(L, SX, SY, 1, EL_CORE); g.globalAlpha = 1;
}

/* ---------- приём: зов грома ---------- */
const LANCE = [280, 2400];
/* столб с неба в поднятое остриё: белая жила в бледной кромке, холодное сияние, ветви тоньше и гаснут первыми */
function boltPillar(x, y) {
  const seed = Math.random() * 1e6 | 0, H = DEEP ? 130 : Math.max(260, V.gy - 70), make = n => { const r = rng(seed + n * 91), M = jagged(x + (r() - .5) * 100, y - H, x, y, 62, r), B = []; for (let i = 0; i < 5; i++) { const p = M[2 + (r() * Math.max(1, M.length - 5) | 0)], s = r() < .5 ? -1 : 1, l = 24 + r() * 52; B.push(jagged(p[0], p[1], p[0] + s * l, p[1] + l * (.4 + r() * .8), 17, r)); } return [M, B]; }, S = [make(0), make(1), make(2)];
  putFx({ d: G.calm ? .18 : .3, glow(q, u, SX, SY) {
    const i = u < .32 ? 0 : u < .64 ? 1 : 2, [M, B] = S[i], v = i < 2 ? 1 - i * .15 : (1 - u) / .36; if (u > .26 && u < .32) return; const L = lightSprite(34, '#3a4c58'); g.globalCompositeOperation = 'lighter'; g.globalAlpha = v * .5; for (let j = 0; j < M.length; j += 4) g.drawImage(L, SX(M[j][0]) - 34, SY(M[j][1]) - 34); g.globalCompositeOperation = 'source-over';
    g.globalAlpha = v * .42; strokeBolt(M, SX, SY, i === 2 ? 4 : 6, '#9fb2ae'); g.globalAlpha = v; strokeBolt(M, SX, SY, i === 2 ? 2 : 4, '#efe3a4'); strokeBolt(M, SX, SY, i === 2 ? 1 : 2, '#ffffff'); if (i < 2) for (const b of B) { g.globalAlpha = v * .9; strokeBolt(b, SX, SY, 1, '#fbf4d2'); } g.globalAlpha = 1; } });
}
/* молния, брошенная вперёд: прямая жила, вокруг неё пляшут две ломаные */
function boltLance(x, y, F, len, dy) {
  const seed = Math.random() * 1e6 | 0, art = P.art;
  FX.ring(x, y, 30, '#fff6cc', .2);
  const flash = G.rings[G.rings.length - 1];
  putFx({
    d: G.calm ? .3 : .46,
    // В начале выпада жила бежит по древку. За остриём и у стены
    // ведём её до прежнего места удара, с той же скоростью.
    front(q) {
      if (!P.tip || !P.hand || P.art !== art || P.state !== 'art') return;
      const hx = P.wx(P.hand[0]), tx = P.wx(P.tip[0]);
      const lead = (x - hx) * F + Math.min(len, q.t * LANCE[1]) - 5;
      const k = clamp(lead / Math.max(1, (tx - hx) * F), 0, 1);
      flash.x = lerp(hx, tx, k); flash.y = P.wy(lerp(P.hand[1], P.tip[1], k));
    },
    glow(q, u, SX, SY) {
      const r = rng(seed + (u * 9 | 0)), h = Math.min(1, q.t * LANCE[1] / len);
      const x0 = flash.x, y0 = flash.y, x1 = x + F * len * h, y1 = y + dy * h;
      const v = h < 1 ? 1 : Math.pow(1 - (u - len / LANCE[1] / q.d) / (1 - len / LANCE[1] / q.d), 1.4);
      const M = [[x0, y0]], n = Math.max(2, Math.hypot(x1 - x0, y1 - y0) / 26 | 0);
      for (let i = 1; i < n; i++) M.push([lerp(x0, x1, i / n) + (r() - .5) * 9, lerp(y0, y1, i / n) + (i % 2 ? 1 : -1) * (1 + r() * 3.4)]);
      M.push([x1, y1]);
      g.globalAlpha = v * .34; strokeBolt(M, SX, SY, 9, EL_HALO); g.globalAlpha = v * .5; strokeBolt(M, SX, SY, 6, EL_HALO); g.globalAlpha = v * .9; strokeBolt(M, SX, SY, v > .5 ? 4 : 2, EL_EDGE); if (v > .25) strokeBolt(M, SX, SY, v > .6 ? 2 : 1, EL_CORE);
      for (let i = 0; i < 2; i++) { g.globalAlpha = v * .85; strokeBolt(jagged(x0, y0, x1, y1 + (r() - .5) * 20, 30, r), SX, SY, 1, EL_EDGE); } if (h < 1) { g.globalAlpha = 1; for (const s of [-1, 1]) strokeBolt([[x1 + F * 14, y1 + dy * .04], [x1 - F * 16, y1 + s * 9]], SX, SY, 2, EL_CORE); } g.globalAlpha = 1;
    }
  });
}
ARTS.bolt = {
  element: 'storm',
  name: 'Зов грома', what: 'Молния бьёт в поднятое остриё, и герой мечет её сквозь всех.', st: 26, dur: 1.42, out: 1.08, next: 'atk1', dmg: 42, poise: 46, w: 2.3, cut: 0, thrust: true, heavy: true, breaks: true, big: true, art: true, el: ['storm', .7], light: '#f7e27a', firm: [.1, .98],
  near: { shot: true, element: 'storm', dmg: 11, poise: 26, w: 1.4, cut: -80, art: true, big: true, el: ['storm', .3] },
  go(t, dt, dir, q) {
    const F = P.face, B = BOLT; P.vx *= Math.exp(-14 * dt); if (t < .14 && Math.abs(dir) > .5) P.face = Math.sign(dir);
    if (!q.n && t > .05) { q.n = 1; duskIt(1.15, .5, '#23252c'); snd('boltCloud'); }
    if (t > .12 && t < .42) { B.k = Math.max(B.k, t * 2); if (Math.random() < dt * 60) part(P.x + rnd(-26, 26), P.y - rnd(0, 6), rnd(-8, 8), rnd(-150, -60), rnd(.25, .5), pick(ELC.storm.slice(2)), { g: 0, glow: true, floor: false }); if (P.tip) addLight(P.wx(P.tip[0]), P.wy(P.tip[1]), 30 + t * 90, '#f4e29a', .5, .2); }
    if (q.n < 2 && t >= .42) {
      q.n = 2; const x = P.tip ? P.wx(P.tip[0]) : P.x, y = P.tip ? P.wy(P.tip[1]) : P.y - 100; boltPillar(x, y); B.hot = 8; B.k = 1; snd('elStorm', x, 1.3); snd('boltSky', x); lamp(x, y + 10, 190, '#f7e9a8', .2); lamp(P.x, P.y - 20, 120, '#fff6cc', .12); shake(5); kick(0, 6); buzz('big'); freeze(.06); if (!G.calm) G.zoom = Math.max(G.zoom || 0, .03); FX.ring(P.x, P.y - 2, 54, '#f7e27a', .3, .3); FX.stone(P.x, P.y, 9, 120); FX.dust(P.x, 10, 24, 60); snapGhost('gold', .3, .5); ruffle(P.x, 90, 12);
      for (const f of G.foes) if (foeAlive(f) && Math.abs(f.x - P.x) < 46 + f.r && Math.abs(f.y - P.y) < 70) { const s = Math.sign(f.x - P.x) || F; land(f, this.near, { own: 1, side: s * P.face, push: 150 }); arcBolt({ x, y, mid: 0 }, f); }
    }
    if (q.n < 3 && t >= .69) {
      q.n = 3; const T = boltAim(1.3), an = T && Math.abs(T.f.y - P.y) > 20 ? clamp(boltAngle(T), -.6, .3) : T && T.f.boss ? -.03 : .045, x = P.x + F * 40, y = P.y - 34; let len = LANCE[0]; if (!DEEP) for (let d = 40; d < len; d += 10) if (y + Math.tan(an) * d > ground(x + F * d) - 3) { len = d; break; } if (DEEP) for (let d = 0; d < len; d += 8) if (rockAt(x + F * d, -(y + Math.tan(an) * d)) || !clearLine(x, y, x + F * d, y + Math.tan(an) * d)) { len = Math.max(24, d); break; }
      const dy = Math.tan(an) * len; boltLance(x, y, F, len, dy); B.k = 1; snd('boltLanceS'); lamp(x + F * 40, y, 150, '#f7e9a8', .18); lamp(x + F * len * .6, y + dy * .6, 150, '#f7e9a8', .22); shake(6); kick(-F * 6); buzz('big'); if (!G.calm) G.zoom = Math.max(G.zoom || 0, .04); FX.dust(P.x - F * 10, 9, 12, 60); P.vx = -F * 90; smite(Math.min(x - F * 30, x + F * len), Math.max(x - F * 30, x + F * len), y - 18, y + 20 + Math.max(0, dy), F, 2.4, new Set()); for (let i = 0; i < 26; i++) { const d = rnd(len); part(x + F * d, y + dy * d / len + rnd(-5, 5), F * rnd(20, 160), rnd(-70, 50), rnd(.2, .6), pick(ELC.storm.slice(2)), { g: 220, glow: true }); }
      const A = this, W0 = G.foes.filter(f => foeAlive(f) && (f.x - x) * F > -34 - f.r && (f.x - x) * F < len + f.r).map(f => { const d = Math.max(0, (f.x - x) * F); return [f, d, y + dy * d / len]; }).filter(([f, d, Y]) => Y > f.y - (f.boss ? 120 : (f.mid || 22) * 2 + 16) && Y < f.y + 10);
      for (const [f, d, Y] of W0) later(.012 + d / LANCE[1], () => { if (!foeAlive(f)) return; const r = land(f, A, { shot: true, own: 1, side: F * P.face, fell: !f.boss, y: Y }); if (r === 'hit' || r === 'kill') { FX.sparks(f.x, f.y - elMid(f), F, 12); FX.ring(f.x, f.y - elMid(f), 26, '#f7e27a', .2); lamp(f.x, f.y - 24, 90, '#f7e9a8', .14); } });
    }
  },
  pose(t) { return sample('arBolt', t); },
};

/* ---------- звук ---------- */
Object.assign(SFX, {
  /* свист и треск уходят вдаль */
  boltThrow: (v, p, a) => { a.n({ f: 800, f2: 4200, d: .14, a: .012, v: .36 * v, q: 1.2, pan: p }); a.n({ f: 3800, f2: 1500, d: .36, a: .03, v: .12 * v, q: 3, pan: p }); a.o({ w: 'sawtooth', f: 320, f2: 1500, d: .16, v: .07 * v, lp: 3200, trem: 58, pan: p }); a.o({ w: 'triangle', f: 200, f2: 84, d: .1, v: .24 * v, pan: p }); },
  /* вошло: глухой удар, звон древка, ток */
  boltStick: (v, p, a) => { a.o({ f: 150, f2: 54, d: .16, v: .6 * v, pan: p }); a.n({ f: 1800, d: .04, v: .4 * v, q: 1.2, pan: p }); a.o({ w: 'triangle', f: 232, f2: 206, d: .5, v: .22 * v, trem: 19, pan: p, echo: .2 }); for (let i = 0; i < 5; i++) a.n({ f: 3000 + Math.random() * 2600, d: .012, v: .2 * v, dl: .06 + i * .035 + Math.random() * .02, q: 5, pan: p }); },
  boltTick: (v, p, a) => { for (let i = 0; i < 3; i++) a.n({ f: 3600 + Math.random() * 2400, d: .01, v: .14 * v, dl: i * .04 + Math.random() * .03, q: 6, pan: p }); },
  boltZapS: (v, p, a) => { a.o({ w: 'sawtooth', f: 1240, f2: 180, d: .13, v: .13 * v, lp: 4200, trem: 74, pan: p }); for (let i = 0; i < 7; i++) a.n({ f: 2200 + Math.random() * 3600, d: .014, v: .26 * v, dl: i * .016, q: 3, pan: p }); a.o({ f: 120, f2: 60, d: .1, v: .24 * v, pan: p }); },
  /* сорвалось с места и пришло громом */
  boltHome: (v, p, a) => { a.o({ w: 'sawtooth', f: 160, f2: 2200, d: .13, a: .01, v: .12 * v, lp: 5200, trem: 66, pan: p }); a.n({ f: 900, f2: 6400, d: .13, a: .02, v: .36 * v, q: 1, pan: p }); a.n({ type: 'lowpass', f: 5200, f2: 260, d: .34, v: .5 * v, dl: .08, pan: p, echo: .3 }); a.o({ f: 104, f2: 38, d: .4, v: .5 * v, dl: .08, pan: p }); },
  boltCatch: (v, p, a) => { a.o({ f: 170, f2: 60, d: .14, v: .6 * v, pan: p }); for (const [f, k] of [[620, .2], [988, .16], [1660, .1]]) a.o({ w: 'triangle', f, f2: f * .985, d: .42, v: k * v, pan: p, echo: .25 }); a.n({ f: 4200, d: .05, v: .34 * v, q: 1, pan: p }); },
  boltEarthS: (v, p, a) => { a.n({ type: 'lowpass', f: 3600, f2: 180, d: .26, v: .5 * v, pan: p, echo: .2 }); a.o({ f: 118, f2: 40, d: .26, v: .6 * v, pan: p }); for (let i = 0; i < 6; i++) a.n({ f: 2400 + Math.random() * 3000, d: .013, v: .22 * v, dl: .03 + i * .024, q: 4, pan: p }); },
  /* туча собирается: гул растёт до самого удара */
  boltCloud: (v, p, a) => { a.n({ type: 'lowpass', f: 180, f2: 620, d: .42, a: .3, v: .5 * v, pan: p }); a.o({ w: 'sawtooth', f: 48, f2: 96, d: .4, a: .28, v: .16 * v, lp: 420, trem: 22, pan: p }); a.o({ f: 740, f2: 1980, d: .38, a: .3, v: .05 * v, pan: p }); },
  boltSky: (v, p, a) => { a.n({ type: 'lowpass', f: 7000, f2: 160, d: .5, v: .7 * v, pan: p, echo: .4 }); a.o({ f: 92, f2: 30, d: .6, v: .8 * v, pan: p, echo: .2 }); },
  boltLanceS: (v, p, a) => { a.n({ f: 1200, f2: 7200, d: .1, a: .008, v: .5 * v, q: .9, pan: p }); a.n({ type: 'lowpass', f: 6200, f2: 240, d: .42, v: .62 * v, dl: .03, pan: p, echo: .4 }); a.o({ w: 'sawtooth', f: 1900, f2: 120, d: .24, v: .14 * v, lp: 5200, trem: 82, pan: p }); a.o({ f: 126, f2: 34, d: .46, v: .7 * v, dl: .02, pan: p }); },
}); Object.assign(VARY, { boltThrow: .05, boltStick: .07, boltZapS: .12, boltTick: .14, boltHome: .05, boltCatch: .04, boltEarthS: .08 });

/* ---------- значок и клавиша ---------- */
const boltZig = (b, x, y, k, C1, C2, C3) => { const Z = [[48, 5], [64, .4], [61.4, 5.4], [80, 7], [53.4, 14.4], [56.6, 9.4], [48, 10.4]], at = ([u, v], w = 1) => { const a = (u - 48) * k, c = (v - 7.4) * k * 1.15 * w; return [x + (a + c) * Math.SQRT1_2, y + (c - a) * Math.SQRT1_2]; }; b.poly(Z.flatMap(q => at(q)), C2); b.poly(Z.slice(0, 4).flatMap(q => at(q)).concat(at([56, 7.4])), C1); const V = BOLTP.vein.map(q => at(q)); b.path(V.flat().map(rn), C3); };
PITICON.bolt = b => { const { st, br, hot } = BOLTP, w = PAL.wood; b.path([1, 20, 10, 11], w[1], 2); b.path([1, 20, 9, 12], w[3]); b.set(1, 20, br[4]); b.set(4, 17, br[4]); b.set(5, 17, br[3]); b.path([7, 10, 11, 14], br[3]); b.path([8, 10, 11, 13], br[4]); boltZig(b, 9.6, 11.4, .47, st[4], st[2], hot[2]); };
/* пустая рука на кнопке: раскрытая ладонь зовёт молнию */
const ARMPIC = {
  boltCall(b, n) { const sk = PAL.skin || ramp('#5e3620 #96603a #c98e5e #eabb8a'), T = i => sk[clamp(i, 0, sk.length - 1)], c = n / 2, { br, hot } = BOLTP; b.capsule(c - 15, c + 17, 6.4, c - 5, c + 7, 5, T(1)); b.capsule(c - 15, c + 17, 6.4, c - 10, c + 12, 6, br[1]); b.capsule(c - 14, c + 14.6, 3, c - 9.6, c + 10.4, 2.4, br[3]); b.ellipse(c - 1.6, c + 3.4, 7, 6.4, T(1)); b.ellipse(c - 2.4, c + 2.4, 5.4, 4.8, T(2));
    for (const [x0, y0, x1, y1] of [[-7, -1, -12, -9], [-4, -3, -5, -14], [0, -3, 3, -14], [3.6, -1, 10.4, -10]]) { b.capsule(c + x0, c + y0, 2.3, c + x1, c + y1, 1.8, T(1)); b.capsule(c + x0 - .5, c + y0 - .5, 1.3, c + x1 - .5, c + y1 - .3, 1, T(2)); } b.capsule(c + 3, c + 5, 2.4, c + 12, c + 2, 1.9, T(1)); b.capsule(c + 3, c + 4.4, 1.3, c + 11.4, c + 1.4, 1, T(3));
    b.poly([c + 14, c - 27, c + 1, c - 6, c + 7, c - 7, c - 3, c + 6, c + 17, c - 12, c + 10, c - 11, c + 21, c - 25], hot[2]); b.poly([c + 14, c - 27, c + 3, c - 8, c + 8.6, c - 9, c + 1, c + 1, c + 12, c - 13, c + 7, c - 12.4, c + 17, c - 26], hot[3]); },
};
refit();
