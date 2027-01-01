/* Цвергский самострел: висит на левом предплечье вместо щита.
   «Щит» не закрывает, а стреляет: три отравленных болта, и болт в миг чужого замаха сбивает врага.
   Новые болты взводит шестерня: быстрее всего — от ударов по врагам */

const XWOOD = ramp('#140d0a #281a13 #3d281c #543727 #6d4a34 #8a6348'), XBRNZ = ramp('#241a10 #4d3a20 #7a5c30 #a68348 #cfb179'), XSTEEL = ramp('#1c2428 #39464d #5f6f76 #8b989b #b9c4c2 #e6eadf'), XVEN = ramp('#24330f #4f7019 #8db838 #d6f084'), XHIDE = ramp('#20130b #3b2415 #5a3a22'), XSTR = hex('#d8cca4');
/* рисуется в любом размере вокруг рукояти: o.pull — насколько взведён, o.gear — угол шестерни, o.n — болтов в магазине, o.load — болт лежит в жёлобе */
function xbowArt(b, X, Y, k, o) {
  const at = (x, y) => [X + x * k, Y + y * k], poly = (a, c) => { const q = []; for (let i = 0; i < a.length; i += 2) q.push(...at(a[i], a[i + 1])); b.poly(q, c); }, loc = (x, y) => [(x + .5 - X) / k, (y + .5 - Y) / k], box = (x0, y0, x1, y1, c) => { const [a, d] = at(x0, y0), [e, f] = at(x1, y1); b.rect(rn(a), rn(d), Math.max(1, rn(e) - rn(a)), Math.max(1, rn(f) - rn(d)), c); }, P = o.pull ?? 1;
  const tip = s => at(lerp(12.4, 8.2, P), -3.2 + s * lerp(10.2, 9.3, P)), nut = at(lerp(9.6, 1.4, P) + (o.hum || 0), -4.4);
  /* дальнее плечо лука темнее ближнего; тетива идёт позади ложа */
  const arm = s => { const N = Math.ceil(26 * k); for (let i = 0; i <= N; i++) { const u = i / N, x = 13.2 + Math.sin(u * 1.7) * 1.5 - u * u * lerp(2.3, 6.5, P), y = -3.2 + s * (1.4 + u * lerp(8.8, 7.9, P)), h = lerp(1.35, .62, u); for (let q = -h; q <= h; q += .34 / k) { const [a, d] = at(x + q, y); b.set(rn(a - .5), rn(d - .5), XSTEEL[clamp(rn(2.5 + q / h * 1.7 + (s < 0 ? .5 : -.5)), 0, 5)]); } } }; arm(-1); arm(1);
  { const [n, t1, t2] = [nut, tip(-1), tip(1)].map(q => q.map(v => rn(v - .5))); b.line(...t1, ...n, XSTR); b.line(...n, ...t2, XSTR); }
  /* рукоять в коже */ poly([-1.8, -1.4, 1.9, -1.4, 1.2, 4.4, -2.6, 4.6], (x, y) => { const [u, v] = loc(x, y); return XHIDE[(u + v * .2 > .7 ? 0 : u + v * .2 < -.9 ? 2 : 1)]; });
  /* ложе: приклад, жёлоб, цевьё */ poly([-7.8, -3.4, -5.4, -4.8, 12.6, -4.8, 13.4, -3.8, 13.4, -1.5, 5, -.5, -1.5, -.2, -5, 1.6, -7.8, 1.7], (x, y) => { const [u, v] = loc(x, y), n = vnoise(x / (4.6 * k), y / (1.1 * k), 23); return XWOOD[clamp(rn(4.1 - (v + 4.6) * .82 + (n - .5) * 1.5 - (u < -6.6 ? -.7 : 0)), 1, 5)]; });
  /* бронзовая обойма, в которой держится лук, и обручи на ложе */
  const brz = (x0, y0, x1, y1) => { box(x0, y0, x1, y1, XBRNZ[2]); box(x0, y0, x1, y0 + 1, XBRNZ[4]); box(x0, y1 - 1, x1, y1, XBRNZ[1]); }; brz(11.4, -6.2, 14.4, -.2); box(12.4, -3.8, 13.4, -2.8, XBRNZ[0]); brz(-4.6, -4.9, -3.2, .9);
  /* магазин: в прорези видно, сколько болтов осталось */
  box(.4, -10.4, 9.8, -5.6, XBRNZ[1]); box(.4, -10.4, 9.8, -9.5, XBRNZ[3]); box(.4, -10.4, 1.4, -5.6, XBRNZ[3]); box(1.4, -9.5, 9, -6, INK);
  for (let i = 0; i < 3; i++) { const y = -7 - i * 1.15, on = i < o.n; if (k < 1.3) { const [a, d] = at(1.5, y); b.rect(rn(a), rn(d), rn(5 * k), 1, on ? XWOOD[3 + (i & 1)] : hex('#17150f')); b.rect(rn(a) + rn(5 * k), rn(d), 2, 1, on ? XVEN[2 + (i & 1)] : hex('#1d2112')); } else { box(1.6, y, 6.6, y + .8, on ? XWOOD[3 + (i & 1)] : hex('#17150f')); box(6.6, y, 8.6, y + .8, on ? XVEN[2] : hex('#1d2112')); if (on) box(6.6, y, 8.6, y + .4, XVEN[3]); } }
  /* болт в жёлобе */ if (o.load) { box(4, -5.5, 14.8, -4.7, XWOOD[5]); box(14.8, -5.9, 16.4, -4.3, XSTEEL[4]); box(16.4, -5.5, 18.4, -4.7, XVEN[2]); const [a, d] = at(16.6, -5.4); b.set(rn(a), rn(d), XVEN[3]); }
  /* шестерня взвода */ const [gx, gy] = at(5.4, -1.9), R = 3.1 * k; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + (o.gear || 0), x = gx + Math.cos(a) * R * 1.12, y = gy + Math.sin(a) * R * 1.12, z = Math.max(1, rn(1.1 * k)); b.rect(rn(x - z / 2), rn(y - z / 2), z, z, XBRNZ[Math.sin(a + .6) < 0 ? 3 : 1]); }
  b.ellipse(gx, gy, R, R, (x, y) => { const q = (x + .5 - gx + y + .5 - gy) / R; return XBRNZ[q < -.55 ? 4 : q < .45 ? 3 : 2]; }); b.ellipse(gx, gy, R * .42, R * .42, XBRNZ[0]); { const a = (o.gear || 0) + .4, x = gx + Math.cos(a) * R * .66, y = gy + Math.sin(a) * R * .66; b.rect(rn(x - .5 * k), rn(y - .5 * k), Math.max(1, rn(k)), Math.max(1, rn(k)), XBRNZ[1]); }
  return b;
}

/* ---------- состояние ---------- */
/* n — болтов, k — сколько уже взведено следующего, t — давно ли стрелял, up — рука поднята, a — куда смотрит жало (градусы), pull — тетива */
const XB = { n: 3, k: 0, t: 9, up: 0, a: 0, kick: 0, hum: 0, pull: 1, gear: 0, dry: 0, pop: 0, pend: null, F: 1, T: null, lock: 0, fly: [], pins: [], land: null };
const XBN = 3, XBV = 640, XBR = 300, XBGAP = .36, XBFULL = { n: 3, load: 1, pull: 1, gear: 0, hum: 0 };
/* двуручное и парное занимают левую руку: тогда самострел висит за спиной, а «Щит» закрывает клинком */
const gunOn = () => { if (G.fall || BAG.on.shield !== 'crossbow') return false; const A = arm(); return !A.off && !A.sling && !A.back; };
const gunLock = () => XB.lock > 0 && gunOn() ? XB.F : 0;
/* враг открыт для болта: клинок уже пошёл, но ещё не опустился. У зверей и птиц свои броски */
const XBSWING = [[Warg, f => f.state === 'leap' || f.state === 'crouch' && f.t > .3], [Corbie, f => f.state === 'dive' || f.state === 'aim' && f.t > .26], [Wisp, f => f.state === 'dart' || f.state === 'flare' && f.t > .24], [Boar, f => f.state === 'rush']];
function swingOpen(f) {
  if (f.state !== 'atk') { const own = f.parried && XBSWING.find(k => f instanceof k[0]); return !!own && own[1](f); }
  const a = f.state === 'atk' && f.atk; if (!a || a.parry === false || a.unblock || !(a.dmg > 0) || !f.parried) return false;
  const hs = a.hits && a.hits.length ? a.hits : [a], from = hs[0].from ?? a.from, to = hs[hs.length - 1].to ?? a.to; return from < 9 && f.t > Math.min(a.glint ?? from, from - .3) - .02 && f.t <= to + .02;
}
/* куда целить во врага и где он будет, когда болт долетит */
/* В северных поединках координата ног уже учитывает высоту прыжка. */
const xbLift = f => LAND.north && f.boss && f.saga ? 0 : f.lift || 0;
const xbMid = f => f.boss ? 44 : f.state === 'down' ? 7 : f.fly ? (f.mid || 0) + 2 : f.mid || 22;
const xbLead = (x, y, vx = 0, vy = 0, g = 0) => { const t = Math.min(.4, Math.hypot(x - P.x, y - P.y + 35) / (XBV + Math.abs(vx))); return { x: x + vx * t, y: y + vy * t + g * t * t / 2 }; };
/* цель: ближний впереди, но замахнувшийся важнее, а то, что летит в лицо, ещё важнее */
function xbAim() {
  const F = P.face, X = P.x + F * 6, Y = P.y - 35; let best = null, bs = 1e9;
  for (const f of G.foes) {
    if (!foeAlive(f) || f.state === 'chest' || (f.sink || 0) > 18 || (f.fade ?? 1) < .4) continue; const w = xbLead(f.x, f.y - xbMid(f) + (f.fly ? 0 : xbLift(f)), f.fly || f.state === 'leap' ? f.vx : 0, f.fly ? f.vy || 0 : 0), y = w.y, dx = (w.x - X) * F, dy = y - Y; if (dx < 2 || dx > XBR + f.r || Math.abs(dy) > dx * 1.1 + 22 || Math.abs(f.x - P.x) > V.w * .62) continue;
    if (DEEP && !clearLine(P.x, P.y - 30, f.x, y)) continue; const q = Math.hypot(dx, dy) + (f.aware ? 0 : 24) - (f.state === 'atk' ? 70 : f.state === 'draw' ? 50 : 0); if (q < bs) { bs = q; best = { f, x: w.x, y }; }
  }
  const fly = (h, g, k) => { const w = xbLead(h.x, h.y, h.vx, h.vy, g), dx = (w.x - X) * F, dy = w.y - Y; if (h.back || h.vx * F > 0 || dx < 4 || (h.x - X) * F > 210 || Math.abs(dy) > dx * 1.1 + 16) return; const q = Math.hypot(dx, dy) - k; if (q < bs) { bs = q; best = { h, x: w.x, y: w.y }; } };
  for (const h of G.hurls) if (!h.gone && XBSHOT.has(h.kind)) fly(h, h.g || 0, 110); for (const a of G.shots) if (!a.stuck && !a.dead) fly(a, 60, 60); return best;
}
const xbAngle = T => T ? clamp(Math.atan2(T.y - (P.y - 35), Math.max(8, Math.abs(T.x - P.x) - 6)) / RAD, -48, 40) : .8;

/* ---------- нажали «Щит» ---------- */
function gunPull(dir) {
  const q = XB; if (q.pend !== null) return; if (!P.air && P.state !== 'move' && P.state !== 'block') pSet('move'); if (q.t < XBGAP) { q.want = XBGAP - q.t + .05; return; }
  const f = threat(); if (f) P.face = Math.sign(f.x - P.x) || P.face; else if (Math.abs(dir) > .5) P.face = Math.sign(dir); q.F = P.face; q.lock = .2;
  if (!q.n) { q.dry = .4; q.t = XBGAP - .2; q.up = Math.max(q.up, .5); snd('xempty'); if (!G.seen.xdry) { G.seen.xdry = 1; hint('Болты кончились', 'удары по врагам взводят новые', 4.5); } return; }
  q.T = xbAim(); q.pend = .05; snd('xup', undefined, .6);
}
/* спуск */
function xbLoose() {
  const q = XB, F = P.face, T = q.T = xbAim(), an = xbAngle(T), a = an * RAD, c = Math.cos(a), s = Math.sin(a), x = P.x + F * (6 + c * 25), y = P.y - 35 + s * 25;
  q.a = an; q.n--; q.t = 0; q.kick = 1; q.hum = 1; q.pull = 0; q.up = 1; q.lock = .16; q.fly.push({ x: P.x + F * (6 + c * 8), y: P.y - 35 + s * 8, x0: x, a, F, vx: c * XBV * F, vy: s * XBV, t: 0, seen: new Set() });
  snd('xbow'); buzz('tap'); kick(-F * 2.2); shake(.7); if (!P.air) P.vx -= F * 34; else P.vx -= F * 22; lamp(x, y, 34, '#c8d678', .06); FX.dust(P.x - F * 7, 2, 4, 22); for (let i = 0; i < 4; i++) part(x, y, F * c * rnd(20, 90) + rnd(-10, 10), s * 60 + rnd(-24, 14), rnd(.15, .35), pick(XVEN.slice(1)), { g: 60, drag: 4 });
}
/* новый болт: v — сколько прибавил удар */
function xbFeed(v) { const q = XB; if (q.n >= XBN) return; q.k += v; q.gv = Math.max(q.gv || 0, v * 14); if (q.k >= 1) { q.n++; q.k = q.n >= XBN ? 0 : q.k - 1; q.pop = .3; if (gunOn()) snd('xload'); } }
HEROSTEP.push(dt => {
  const q = XB; if (q.land !== LAND) { q.land = LAND; q.fly = []; q.pins = []; } stepXbolts(dt); if (P.state === 'rest' || P.state === 'wake') { q.n = XBN; q.k = 0; } if (!gunOn()) { q.up = 0; q.pend = null; q.lock = 0; q.pull = q.n ? 1 : 0; return; }
  q.t += dt; q.lock = Math.max(0, q.lock - dt); q.dry = Math.max(0, q.dry - dt); q.pop = Math.max(0, q.pop - dt); q.hum = Math.max(0, q.hum - dt * 4.2); q.kick = Math.max(0, q.kick - dt * 6); q.gv = Math.max(0, (q.gv || 0) - dt * 9);
  if (P.state === 'jump' && I.has('block')) { I.take('block'); gunPull(I.axis()); } if (q.want > 0) { q.want -= dt; if (q.want <= .05 && q.t >= XBGAP) { q.want = 0; if (P.state === 'move' || P.state === 'block' || P.state === 'jump') gunPull(I.axis()); } }
  const free = XBFREE.has(P.state); if (q.pend !== null) { if (!free) q.pend = null; else if ((q.pend -= dt) <= 0) { q.pend = null; xbLoose(); } }
  const hold = P.state === 'block', on = free && (hold || q.pend !== null || q.t < .24 || q.dry > .25); q.up = clamp(q.up + (on ? 22 : free ? -5.5 : -14) * dt, 0, 1);
  if (hold || q.pend !== null) { if (hold && q.pend === null && q.t > .2) q.T = xbAim(); const w = xbAngle(q.T); q.a += (w - q.a) * (1 - Math.exp(-dt * (q.pend !== null ? 60 : 16))); }
  /* шестерня тянет тетиву сама, а без болтов стоит */
  const was = q.pull, w = q.n > 0 && q.t > .15 ? 1 : 0; q.pull = clamp(q.pull + (w ? dt / .2 : 0), 0, 1); if (was === 0 && q.pull > 0) snd('xcock'); q.gear = (q.gear + ((q.pull - was) * 5.2 + (q.gv + (q.n < XBN && q.t > 1.4 ? .8 : 0)) * dt)) % TAU; if (q.n < XBN && q.t > 1.4) xbSelf(dt);
});
const XBFREE = new Set(['move', 'block', 'jump', 'land', 'hop', 'stroll']);
const xbSelf = dt => { const q = XB, g0 = q.gv; xbFeed(dt / 9); q.gv = g0; };

/* ---------- болт в полёте ---------- */
function stepXbolts(dt) {
  for (const b of XB.fly) {
    b.t += dt; if (b.t > .32) b.vy += 260 * dt; const n = Math.max(1, Math.ceil(Math.hypot(b.vx, b.vy) * dt / 7)); for (let i = 0; i < n && !b.gone; i++) { b.x += b.vx * dt / n; b.y += b.vy * dt / n; xbCheck(b); }
    if (b.t > .9 || Math.abs(b.x - P.x) > 420) b.gone = true; if (!b.gone && Math.random() < .5) part(b.x, b.y, rnd(-6, 6), rnd(-6, 10), rnd(.18, .4), pick(XVEN.slice(1, 3)), { g: 30, drag: 3 });
  } XB.fly = XB.fly.filter(b => !b.gone); for (const p of XB.pins) p.t += dt; XB.pins = XB.pins.filter(p => p.t < 4);
}
function xbCheck(b) {
  if (b.wild && xgTouch(b)) return; const { x, y, F } = b;
  for (const f of G.foes) if (foeAlive(f) && !b.seen.has(f) && Math.abs(f.x - x) < f.r * (f.boss ? .7 : .8) + 3 && (f.fly ? Math.abs(y - f.y) < (f.mid || 12) + 12 : y > f.y - (f.boss ? 100 : (f.mid || 22) * 2.15) + xbLift(f) && y < f.y + 4 + xbLift(f))) { b.seen.add(f); xbStruck(f, b); if (b.gone) return; }
  for (const h of G.hurls) if (!h.back && !h.gone && XBSHOT.has(h.kind) && Math.hypot(h.x - x, h.y - y) < 12) { h.gone = true; HURL[h.kind].land(h); b.gone = true; FX.ring(x, y, 20, '#ffd98a', .16); if (!G.seen.xpot) { G.seen.xpot = 1; FX.text(x, y - 14, 'Влёт!', C.gold[2]); } return; }
  for (const a of G.shots) if (!a.back && !a.dead && !a.stuck && Math.hypot(a.x - x, a.y - y) < 9) { a.dead = b.gone = true; FX.sparks(x, y, F, 9); snd('foil', x, .6); FX.text(x, y - 12, 'Стрелу стрелой!', C.gold[2]); return; }
  if (smite(x - 3, x + 3, y - 3, y + 3, F, 1, b.seen, { bolt: 1 })) { b.gone = true; snd('thunk', x, .7); return; }
  const gy = DEEP ? under(x, y - 8) : ground(x); if (y > gy - 1 && !(!DEEP && inPit(x)) || DEEP && rockAt(x, -y)) { b.gone = true; XB.pins.push({ x: x - F * 2, y: Math.min(y, gy), a: b.a, F, t: 0 }); if (XB.pins.length > 7) XB.pins.shift(); snd('thunk', x, .5); FX.stone(x, Math.min(y, gy), 2, 50); }
}
const XBSHOT = new Set(['pot', 'coal', 'clod', 'quill']), XBWIND = new Set(['draw', 'toss']);
function xbStruck(f, b) {
  const F = b.F, hx = f.x - F * f.r * .4, hy = b.y, cut = b.a / RAD, open = swingOpen(f), sly = !f.boss && !f.aware && (f.state === 'idle' || f.state === 'work' || still(f)), was = f.hp;
  const r = f.hurt({ dmg: Math.round(9 * (b.k || 1) * power() * (sly ? MOD.surprise : 1) * (open ? 1.5 : 1)), poise: open ? 0 : XBWIND.has(f.state) ? 99 : 11, dir: F, w: .9, thrust: true, cut }); if (r === 'none') return; b.gone = true; f.aware = true;
  steelImpact(f, r, { id: 'crossbow', x: hx, y: hy, dir: F, w: .9, thrust: true,
    cut: b.vx ? Math.atan2(b.vy, Math.abs(b.vx)) / RAD : cut,
    shot: true, element: 'venom', volume: open ? .95 : .82, own: open && r === 'hit' });
  if (r === 'guard' || r === 'immune' || r === 'parry') { G.bits.push({ buf: xbShaft(), x: hx - F * 8, y: hy, vx: -F * rnd(30, 70), vy: rnd(-120, -70), a: 0, va: rnd(-14, 14), t: 0, life: 2.4 }); return; }
  for (let i = 0; i < 9; i++) part(hx, hy, F * rnd(10, 90) + rnd(-20, 20), rnd(-80, 20), rnd(.25, .6), pick(XVEN.slice(1)), { g: 240, s: Math.random() < .3 ? 2 : 1 }); lamp(hx, hy, 34, '#b8cc6a', .08); regain(was - f.hp, hx, hy);
  if (sly) shout(f, 'Врасплох', C.spark[1]); if (r === 'kill') { G.slow = Math.max(G.slow || 0, .14); FX.embers(f.x, f.y - 22, 10, 80); return; }
  soakEl(f, 'venom', open ? .34 : .22, { dir: F }); if (open && foeAlive(f)) xbOpen(f, hx, hy, F);
}
/* болт сбил замах: враг открыт для добивания */
function xbOpen(f, x, y, F) {
  if (f.boss) f.poise = Math.min(f.poiseMax || 99, f.poise + 24); f.parried('hi'); if (!f.boss && f.state === 'stun') f.stunDur = Math.max(f.stunDur || 0, 2.4); might(MIGHT.parry * .75); snd('parry', f.x, .75); buzz('parry'); AU.hush?.(.4);
  freeze(G.calm ? .07 : .12); G.slow = Math.max(G.slow || 0, .32); shake(2.8); kick(F * 5, -1); zoom(x, y, .06); FX.ring(x, y, 42, '#e6f0a0', .22); FX.ring(x, y, 20, '#fff3c4', .14); FX.sparks(x, y, F, 16); FX.sparks(x, y, -F, 8); lamp(x, y, 90, '#cbbf6a', .22); shout(f, f.boss ? 'Сбит с удара' : 'Сбит!', C.gold[2]); G.jit = f; G.parries = (G.parries | 0) + 1;
  if (!G.seen.xopen && !f.boss) { G.seen.xopen = 1; hint('Он открыт', 'подойди и добей', 3); }
}

/* ---------- рисунок ---------- */
let _xsh = null; const xbShaft = () => _xsh || (_xsh = (() => { const b = new Buf(12, 3); b.rect(1, 1, 8, 1, XWOOD[4]); b.rect(0, 0, 2, 3, hex('#7a3a2a')); b.rect(9, 1, 2, 1, XSTEEL[4]); b.rect(11, 1, 1, 1, XVEN[2]); return b; })());
const _xfly = new Map(); function xbDart(deg) { const k = rn(deg / 4); let c = _xfly.get(k); if (!c) { const b = new Buf(25, 25), a = k * 4 * RAD, C1 = Math.cos(a), S1 = Math.sin(a), at = u => [rn(12 + C1 * u), rn(12 + S1 * u)]; b.line(...at(-9), ...at(4), XWOOD[4]); for (const s of [-1, 1]) b.line(rn(12 - C1 * 10 - S1 * s), rn(12 - S1 * 10 + C1 * s), rn(12 - C1 * 7 - S1 * s), rn(12 - S1 * 7 + C1 * s), hex('#8a4030')); b.line(...at(5), ...at(8), XSTEEL[5]); b.line(...at(9), ...at(10), XVEN[3]); _xfly.set(k, c = b.canvas()); } return c; }
// Первые три кадра видимый хвост сходит с жёлоба на траекторию
// из xbLoose. Вплотную к врагу проверка попадания по-прежнему идёт от плеча.
function xbFlight(b) {
  if (!b.muzzle || b.t >= .05) return b;
  const t = b.t / .05, d = b.t + 7 / XBV;
  return { x: lerp(b.muzzle.x + b.vx * d, b.x, t), y: lerp(b.muzzle.y + b.vy * d, b.y, t) };
}
HEROSHOW.push((SX, SY) => {
  const put = (x, y, a, F) => { const c = xbDart(a / RAD); if (F > 0) g.drawImage(c, SX(x) - 12, SY(y) - 12); else { g.save(); g.translate(SX(x), 0); g.scale(-1, 1); g.drawImage(c, -12, SY(y) - 12); g.restore(); } };
  for (const p of XB.pins) { g.globalAlpha = clamp((4 - p.t) * 1.6, 0, 1); put(p.x, p.y, p.a, p.F); } g.globalAlpha = 1;
  for (const b of XB.fly) {
    const c = Math.cos(b.a) * b.F, s = Math.sin(b.a);
    const { x, y } = xbFlight(b);
    for (let i = 1; i < 34; i++) {
      if ((x - c * (10 + i) - (b.wild ? b.x0 : P.x + 20 * b.F)) * b.F < 0) break;
      g.globalAlpha = .5 * (1 - i / 34); g.fillStyle = i < 12 ? '#d6e6a0' : '#8a9a5a';
      g.fillRect(SX(x - c * (10 + i)), SY(y - s * (10 + i)), 1, 1);
    }
    g.globalAlpha = 1; put(x, y, Math.atan2(b.vy, Math.abs(b.vx)), b.F);
  }
});
const _xspr = new Map(); function xbSpr(q) { const pull = rn(clamp(q.pull, 0, 1) * 4), gr = rn(q.gear / TAU * 16) % 16, hm = q.hum > 0 ? rn(Math.sin(G.ft * 84) * q.hum * 2.4) : 0, key = q.n + ',' + (q.load ? 1 : 0) + ',' + pull + ',' + gr + ',' + hm; let s = _xspr.get(key); if (!s) _xspr.set(key, s = xbowArt(new Buf(32, 27), 10, 16, 1, { n: q.n, load: q.load, pull: pull / 4, gear: gr / 16 * TAU, hum: hm })); return s; }
/* нарисовать под углом a (радианы) за рукоять; тетива живая: дрожит после выстрела */
const xbPut = (b, x, y, a, k, q) => spin(b, xbSpr(q), x, y, 10, 16, a, k);
/* в руке: лежит вдоль предплечья, а при выстреле смотрит на цель */
function xbHeld(b, H, E, p, L, two) {
  const k = L.k || 1, fa = Math.atan2(H[1] - E[1], H[0] - E[0]) + .16, w = (p.xk || 0) * (1 - two), st = 3 * RAD;
  const a = rn(lerpAng(fa / RAD, p.xa || 0, w) * RAD / st) * st;
  const x = lerp(H[0], lerp(E[0], H[0], .5), two) + .5, y = lerp(H[1], lerp(E[1], H[1], .5), two) + .5;
  xbPut(b, x, y, a, k, p.xb || XBFULL);
  // Снимаем конец жёлоба один раз, в первом кадре отдачи. Дальше
  // болт живёт в мире и не следует за рукой при прыжке или развороте.
  if (b !== P.buf || XB.t > .04 || w < .5) return;
  const dart = XB.fly.find(d => !d.wild && !d.muzzle && d.F === P.face && d.t <= .04);
  if (!dart) return;
  const c = Math.cos(a) * k, s = Math.sin(a) * k;
  dart.muzzle = { x: P.wx(x + 14 * c + 5 * s), y: P.wy(y + 14 * s - 5 * c) };
}
/* за спиной, у костра и в сумке */
function xbRest(b, cx, cy, r, sf) { if (sf > .99) { xbowArt(b, cx - 4.4, cy + 2.8, .82, XBFULL); return; } const k = r / 8.6, a = (sf < .6 || sf > .94 && sf < .96 ? -112 : 78) * RAD, c = Math.cos(a), s = Math.sin(a); xbPut(b, cx - (4 * c + 2.6 * s) * k, cy - (4 * s - 2.6 * c) * k, a, k, XBFULL); }
/* бляха на кнопке: самострел, по краю — болты; новый вспыхивает, а на пустом спуске гнёзда краснеют */
function xbKey() {
  const n = 50, q = XB, M = medal(n, { face: 'steel' }), t = new Buf(n, n + 2); xbowArt(t, 17.6, 28.4, 1.42, { n: q.n, load: q.n > 0, pull: q.n > 0 ? 1 : 0, gear: .2 }); M.blit(t.outline(INK), 0, 0);
  for (let i = 0; i < XBN; i++) { const a = (90 + (1 - i) * 15) * RAD, x = 25 + Math.cos(a) * 21.8, y = 25 + Math.sin(a) * 21.8, on = i < q.n, hot = q.pop > 0 && i === q.n - 1; M.ellipse(x, y, 2.7, 2.7, INK); M.ellipse(x, y, 1.9, 1.9, on ? XVEN[hot ? 3 : 2] : q.dry > 0 ? hex('#7a2418') : hex('#23281a')); if (on) { M.set(x - .8, y - 1, hot ? hex('#ffffff') : XVEN[3]); M.set(x + .7, y + .8, XVEN[1]); } } return M;
}
const xbKeyId = () => 'x' + XB.n + (XB.pop > 0 ? '+' : '') + (XB.dry > 0 ? '-' : '');
/* поза поверх любой другой: рука с самострелом тянется к цели, тело отдаёт назад */
function xbPose(p, s) {
  if (p.xown) { p.xb = p.xown; p.xk = 1; p.xa = p.xown.a; return; } const q = XB; p.xb = { n: q.n, load: q.n > 0 && q.pull > .9, pull: q.pull, gear: q.gear, hum: q.hum }; const k = XBFREE.has(s) && !p.slung && !p.noShield ? smooth(q.up) : 0, kk = q.kick * q.kick, an = q.a - 22 * kk; p.xk = k; p.xa = an; if (p.slung || p.bare) return;
  const own = XBSTAND[BAG.arm]?.(), S = own || XBST0, go = s === 'move' || s === 'stroll', v = clamp(Math.abs(P.vx) / 60, 0, 1), calm = smooth(P.ease || 0), c = go ? (1 - k) * (1 - v) : 0, w = c * (1 - calm);
  /* клинок отведён за плечо и не загораживает самострел; длинное древко стоит за спиной всегда */
  const z = own && (go || s === 'block') ? 1 : Math.max(w, k * .92); if (z > 0) { const u = go ? v * Math.sin(P.ph) : 0; p.ax = lerp(p.ax, S[0] + 1.6 * u, z); p.ay = lerp(p.ay, S[1], z); p.ab = lerp(p.ab, S[2], z); p.wa = lerpAng(p.wa, S[3] + 3 * u, z); p.two = lerp(p.two || 0, 0, z); }
  /* настороже самострел впереди; в покое жало смотрит в землю */
  if (c > 0) { p.bx = lerp(p.bx, 10.6, w) - 2.2 * (c - w); p.by = lerp(p.by, 6.6, w) + 2.8 * (c - w); p.bb = lerp(p.bb, 3, w) - 1.2 * (c - w); p.tw = lerp(p.tw, -.3, w); p.xk = Math.max(p.xk, w * .8); p.xa = lerp(16, an, k); }
  if (!(k > 0)) return;
  const a = an * RAD, R = 14.6 - 5 * kk; p.bx = lerp(p.bx, Math.cos(a) * R + .6, k); p.by = lerp(p.by, Math.sin(a) * R - 1.4, k); p.bb = lerp(p.bb, 2.4, k); p.tw = lerp(p.tw, -.7, k); p.ln -= (1.2 + 3.4 * kk) * k; p.hx -= 1.6 * kk * k; p.nod = (p.nod || 0) + q.a * .24 * k; p.hdx += .6 * k;
}
/* где держать оружие, когда в левой руке самострел: [ax, ay, ab, угол]. Пустая рука (копьё брошено) — как обычно */
const XBST0 = [-5.6, 8, 5, -127], XBPOLE = [-6, 7.4, 5, -98], XBSTAND = { spear: () => XBPOLE, glaive: () => XBPOLE, harpoon: () => HOOK.s ? null : XBPOLE, bolt: () => BOLT.s ? null : XBPOLE, flail: () => [-5.8, 8, 5, -140], saw: () => SAW.to ? XBST0 : [-7, 9.4, 5, 157] };

/* в сумке герой показывает его в деле: выстрел, шестерня взводит новый болт */
function xbDoll(p, t, still) { const u = still ? 1 : t % 1.5, kk = still ? 0 : Math.max(0, 1 - u * 5.4) ** 2, a = (Math.sin(t * .8) * 3 - 22 * kk) * RAD, R = 14.6 - 5 * kk, pull = still ? 1 : clamp((u - .3) / .4, 0, 1); p.xk = 1; p.xa = a / RAD; p.xb = { n: still ? 3 : [3, 2, 3][Math.floor(t / 1.5) % 3], load: pull > .9, pull, gear: pull * 5.2, hum: still ? 0 : Math.max(0, 1 - u * 4) }; p.bx = Math.cos(a) * R + .6; p.by = Math.sin(a) * R - 1.4; p.bb = 2.4; p.tw = -.7; p.ln -= 1.2 + 3.4 * kk; p.hx -= 1.6 * kk; }

/* ---------- вещь ---------- */
WEAR.shield.crossbow = { name: 'Цвергский самострел', what: 'Вместо щита: «Щит» стреляет, а удары не держит. Болт в миг замаха сбивает врага, и его можно добить. Болты отравлены.', wt: 3, def: 0, at: 'wood', how: 'в ловушке', look: { shield: { r: 8.6, gun: xbHeld, art: xbRest } } };
PRIZES.push('shield:crossbow'); RACK.shield.push('crossbow'); HOWTO['shield:crossbow'] = 'Стережёт двор ловчего в Чёрном бору. Сам.';
Object.assign(SFX, {
  xup: (v, p, a) => { a.n({ f: 1500, f2: 2100, d: .04, v: .1 * v, q: 3, pan: p }); },
  xbow: (v, p, a) => { a.o({ w: 'square', f: 210, f2: 64, d: .08, v: .16 * v, lp: 900, pan: p }); a.n({ f: 3400, f2: 800, d: .055, v: .32 * v, q: .8, pan: p }); a.o({ w: 'triangle', f: 760, f2: 540, d: .17, v: .09 * v, pan: p }); a.n({ f: 900, f2: 2600, d: .16, a: .02, v: .08 * v, q: 1.4, dl: .02, pan: p }); },
  xcock: (v, p, a) => { for (let i = 0; i < 5; i++) a.n({ type: 'bandpass', f: 2300 + i * 260, d: .018, v: .13 * v, q: 5, dl: i * .038, pan: p }); a.o({ w: 'triangle', f: 330, f2: 620, d: .18, v: .03 * v, pan: p }); },
  xload: (v, p, a) => { a.n({ type: 'bandpass', f: 3100, d: .02, v: .2 * v, q: 5, pan: p }); a.o({ w: 'triangle', f: 1240, f2: 1660, d: .09, v: .06 * v, dl: .03, pan: p }); a.n({ type: 'bandpass', f: 2100, d: .03, v: .16 * v, q: 4, dl: .07, pan: p }); },
  xempty: (v, p, a) => { a.n({ type: 'bandpass', f: 1500, d: .022, v: .22 * v, q: 4, pan: p }); a.n({ type: 'bandpass', f: 1150, d: .03, v: .18 * v, q: 4, dl: .08, pan: p }); },
});
/* приём, начатый сразу после выстрела, болта не стоит */
{ const s0 = startArt; startArt = function (A, dir) { const q = XB; if (gunOn()) { if (q.pend !== null) q.pend = null; else if (q.t < .4 && q.n < XBN) q.n++; } return s0(A, dir); }; }
suit();
