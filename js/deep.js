'use strict';
/* Ярусы: земля, где полы лежат друг над другом. Стены и своды, лестницы и цепи, падения, палаты со своим светом, камера по высоте. */

/* ---------- камень ---------- */
/* камень ли на высоте h. W.rock — та же маска, по которой нарисована порода, поэтому упираешься ровно в то, что видишь */
const rockAt = (x, h) => { const R = W && W.rock; if (!R) return false; x = Math.round(x); const y = Math.floor(WORLD_UP - h); return x < 0 || x >= LEVEL_W || y < 0 || y >= W.rockH || R[y * LEVEL_W + x] > 0; };
/* дверь, решётка или завал, которые сейчас закрыты */
const shutAt = (a, b, h0, h1) => WALLS.find(q => !q.off && q.x1 > Math.min(a, b) && q.x0 < Math.max(a, b) && q.h1 > h0 && q.h0 < h1);
const wallBy = id => WALLS.find(q => q.id === id);
/* докуда дойдёт тело: r — половина ширины, low и top — какой его частью упирается */
function blocked(x0, x1, y, r = 8, top = 38, low = 13) {
  const d = Math.sign(x1 - x0), h = -y; if (!d) return x1; let lim = x1;
  for (const q of WALLS) if (!q.off && q.h1 > h + 4 && q.h0 < h + top) { const e = d > 0 ? q.x0 - r : q.x1 + r; if ((x0 - e) * d <= 6 && (lim - e) * d > 0 && (d > 0 ? x0 < q.x1 : x0 > q.x0)) lim = (e - x0) * d > 0 ? e : x0; }
  let at = x0; for (;;) { const n = Math.abs(lim - at) <= 2 ? lim : at + d * 2; for (let q = low; q <= top; q += 5) if (rockAt(n + d * r, h + q)) return at; at = n; if (at === lim) return at; }
}
/* стена между двумя точками на уровне груди */
function walled(xa, xb, ya, yb = ya) {
  const a = 26 - ya, b = 26 - yb, n = Math.max(1, Math.ceil(Math.hypot(xb - xa, b - a) / 9)); for (const q of WALLS) if (!q.off && (xa < q.x0) !== (xb < q.x0)) { const h = lerp(a, b, (q.x0 - xa) / (xb - xa)); if (h > q.h0 && h < q.h1) return true; }
  for (let i = 1; i < n; i++) { const u = i / n; if (rockAt(lerp(xa, xb, u), lerp(a, b, u))) return true; } return false;
}
/* пол под точкой: самый высокий из тех, что не выше h */
function floorFor(x, h, but) { let b = null, t = -1e9; for (const l of LEDGES) if (l !== but && !l.off && x >= l.x0 && x <= l.x1) { const q = hOf(l, x); if (q <= h + 3 && q > t) { t = q; b = l; } } return b; }
/* пол ломаной линией: pts — [[x, h]…], steps — где на нём ступени, w — ширина одной */
function floorLine(id, pts, steps = [], o = {}) {
  const at = x => { let i = 1; while (i < pts.length - 1 && x > pts[i][0]) i++; const [xa, ha] = pts[i - 1], [xb, hb] = pts[i]; return lerp(ha, hb, clamp((x - xa) / (xb - xa || 1), 0, 1)); };
  const tread = x => { const s = steps.find(s => x > s.x0 && x < s.x1); if (!s) return at(x); const dn = s.h1 < s.h0, u = (dn ? s.x1 - x : x - s.x0) / s.w, i = Math.floor(u), k = (u - i) * s.w, a = Math.min(s.h0, s.h1); return clamp(a + 6 * (k > s.w - 4 ? i + 1 + (k - s.w + 4) / 4 : i + 1), a, Math.max(s.h0, s.h1)); };
  return { id, x0: pts[0][0], x1: pts[pts.length - 1][0], h: pts[0][1], at, tread, steps, pts, solid: true, ...o };
}
/* где стоит то, что само не помнит высоты */
const gOf = q => q.on !== undefined ? -q.on : ground(q.x);

/* ---------- враги на ярусах ---------- */
function onFloor(f) { if (!f.ledge) f.ledge = floorFor(f.x, f.on ?? 30 - P.y); f.y = f.floor(f.x); }
function fence(f) {
  const l = f.ledge, r = Math.min(f.r || 8, 14) + 2; f.lo = l ? l.x0 + 8 : 40; f.hi = l ? l.x1 - 8 : LEVEL_W - 40; if (f.fly) return; const h = l ? hOf(l, f.x) : f.on || 0;
  for (const q of WALLS) if (!q.off && !q.soft && q.h1 > h + 4 && q.h0 < h + 40) { if (q.x0 >= f.x) f.hi = Math.min(f.hi, q.x0 - r); else if (q.x1 <= f.x) f.lo = Math.max(f.lo, q.x1 + r); }
  for (const p of PITS) if (p.h !== undefined && Math.abs(p.h - h) < 40) { if (f.x > (p.x0 + p.x1) / 2) f.lo = Math.max(f.lo, p.x1 + 15); else f.hi = Math.min(f.hi, p.x0 - 15); }
  if (f.keepTo) { f.lo = Math.max(f.lo, f.keepTo[0]); f.hi = Math.min(f.hi, f.keepTo[1]); }
}
/* дверь открылась или рухнул завал: каждый заново узнаёт, докуда ему ходить */
const refence = () => { for (const f of G.foes) if (!f.boss) f.side(); };
/* враг на соседних ярусах живёт, на дальних — ждёт */
const awakeNear = f => f.boss || f.dead || f.alt > 0 || Math.abs(f.y - P.y) < 230 && Math.abs(f.x - P.x) < 900;

/* ---------- лестницы ---------- */
/* LADDERS: {id, x, h0, h1, k: 'wood' | 'chain' | 'root', r, off}. Верхний конец — люк в полу: крышка откидывается сама */
const RUNG = 10, ladSound = l => l.k === 'chain' ? 'chainTick' : l.k === 'root' ? 'creak' : 'tapWood';
function climbOn(l, d) { P.lad = { l, d, c: d > 0 ? 0 : l.h1 - l.h0, v: 0, x: P.x }; P.vx = P.vy = 0; P.air = false; P.sprint = false; P.skip = P.left = null; pSet('ladder'); snd(ladSound(l), undefined, .8); }
function updLadder(dt, dir) {
  const q = P.lad, l = q.l, H = l.h1 - l.h0; P.vx = P.vy = 0; if (I.take('drop')) q.d = -1; else if (I.take('jump')) q.d = 1; if (I.take('use')) q.d = -q.d;
  if (I.has('roll') && P.t > .25 && q.c > 8 && q.c < H - 20) { I.take('roll'); P.air = true; P.vy = 30; P.vx = Math.sign(dir) * 70; P.leapV = 70; P.slashed = true; pSet('jump'); P.t = .3; P.left = P.skip = null; return; }
  const go = smooth((P.t - .12) / .14), c0 = q.c; q.v = lerp(q.v, q.d * (q.d < 0 ? 104 : 82) * go, 1 - Math.exp(-11 * dt)); q.c = clamp(q.c + q.v * dt, 0, H); P.x = lerp(q.x, l.x, smooth(P.t / .16)); P.y = -l.h0 - q.c; P.st = Math.min(maxSt(), P.st + 20 * dt);
  if (Math.floor(c0 / RUNG) !== Math.floor(q.c / RUNG)) snd(ladSound(l), undefined, rnd(.35, .6)); if (l.k === 'chain' && Math.random() < dt * 3) snd('chainTick', undefined, .3);
  if (q.d > 0 && q.c >= H - 17) { if (l.shut) { l.shut = false; G.taken[l.id] = 1; snd('clang', l.x, .8); snd('chain', l.x, .6); FX.text(P.x, P.y - 60, 'Засов сдвинут', C.gold[2]); saveGame(); } P.y = -l.h1 + 17; grab({ x0: l.x - 40, x1: l.x + 40, h: l.h1 }, l.x); } else if (q.d < 0 && q.c <= 0) { P.y = -l.h0; pSet('move'); snd('land', undefined, .5); FX.dust(P.x, 3, 5, 20); }
}
/* со спины: руки и ноги по очереди перехватывают перекладины, у самого верха ладони ложатся на край */
function ladderPose() {
  const q = P.lad, H = q.l.h1 - q.l.h0, f = q.c / (RUNG * 2), up = H - q.c + 15, e = o => { const t = f + o, k = t - Math.floor(t); return RUNG * 2 * (smooth(clamp(k * 2 - 1, 0, 1)) - k); }, a = e(0), b = e(.5), s = Math.sin(f * TAU), air = o => { const t = f + o, k = t - Math.floor(t); return Math.sin(clamp(k * 2 - 1, 0, 1) * Math.PI); };
  return pose({ rear: 1, bare: true, slung: !!P.L.shield && !unarmed(), noShield: !P.L.shield || unarmed(), ln: 0, hx: s * .9, hy: .6 + Math.abs(s) * .5, hdx: s * .4, hdy: 0, nod: q.d < 0 ? 5 : -5, tw: 0, gk: 1, g1x: 6.4, g1y: -Math.min(43 + a, up), g2x: -6.4, g2y: -Math.min(43 + b, up), ab: 3, bb: -3, f1x: -3.4, f1y: -(RUNG + b), f1p: -.15 * air(.5), f2x: 3.6, f2y: -(RUNG + a), f2p: -.15 * air(0), kn: 0 });
}
function ladderPrompt() {
  for (const l of LADDERS) { if (l.off || Math.abs(P.x - l.x) > (l.r || 13)) continue; if (level(-l.h0, 6)) return { s: 'Подняться', x: l.x, up: true, run: () => climbOn(l, 1) }; if (level(-l.h1, 6)) return l.shut ? { s: 'Поднять крышку люка', x: l.x, down: true, run: () => { snd('no'); snd('thunk', l.x, .5); FX.text(P.x, P.y - 62, 'Заперто снизу', C.ember[3]); } } : { s: 'Спуститься', x: l.x, down: true, run: () => climbOn(l, -1) }; } return null;
}

/* ---------- падения ---------- */
/* с большой высоты — на четвереньки и больно, но не насмерть */
function bigFall(v) { const n = Math.round(clamp((v - 780) * .16, 6, 46)); if (P.hp > 1) wound(Math.min(n, P.hp - 1)); pSet('downed'); P.air = false; P.vx *= .4; P.inv = 1; snd('hitBig'); snd('slam', undefined, .7); FX.dust(P.x, 18, 16, 90, P.y); FX.stone(P.x, P.y, 9, 100); shake(5.5); kick(0, 8); freeze(.06); G.redness = Math.max(G.redness, .6); buzz('fall'); return true; }
/* выпал из мира — такого быть не должно, но вернётся туда, где стоял */
function overboard() { P.x = P.safe; P.y = P.safeY ?? 0; P.vy = 0; P.air = false; P.skip = P.left = null; pSet('downed'); P.inv = 1; if (P.cape) P.cape.on = P.plume.on = false; }

/* ---------- камера ---------- */
/* смотрит на тот пол, где герой стоял последним; падая — вперёд, на лестнице — туда, куда лезет, по знаку «вниз» — под ноги */
function deepCam(dt) {
  const h = -P.y - (P.state === 'climb' ? P.lag : 0), falling = P.air && P.vy > 220; let to, k = 5; if (Math.abs(P.vx) > 24 || P.air) P.peek = 0; P.peek = Math.max(0, (P.peek || 0) - dt);
  if (P.state === 'ladder') { P.camH = h; to = h + P.lad.d * 30; k = 4; } else { if (!P.air) P.camH = h; else if (h < P.camH) P.camH = h; else P.camH = Math.max(P.camH, h - V.gy * .34); to = P.camH - (falling ? Math.min(90, (P.vy - 220) * .17) : 0) - (P.peek > 0 ? 54 : 0); if (falling) k = 11; }
  if (ROOM && ROOM.cam && P.state !== 'ladder' && !falling) to += ROOM.cam; if (G.camAt) { to = lerp(to, G.camAt.h, G.camAt.k); }
  G.cam.h += (to - G.cam.h) * (1 - Math.exp(-k * dt));
}

/* ---------- палаты ---------- */
/* {id, x0, x1, lo(x), hi(x), name, air, open: 'lr'} — пол, свод и воздух. Где ещё не был — темно, откуда ушёл — сумрак */
let ROOM = null; const inRoom = (r, x, h) => x >= r.x0 && x < r.x1 && h >= r.lo(x) - 8 && h < r.hi(x) + 4, roomAt = (x, h) => ROOMS.find(r => inRoom(r, x, h)), been = r => !!G.taken['r.' + r.id], DIM = .4;
function updRooms(dt) {
  const r = roomAt(P.x, 16 - P.y); if (r && (r !== ROOM || !been(r) && P.state !== 'ride')) { ROOM = r; if (!been(r) && P.state !== 'ride') { G.taken['r.' + r.id] = 1; if (r.name && !(G.banner && G.banner.t < 1.2)) G.banner = { s: r.name, short: r.short, c: 'area', t: 0, dur: 2.6 }; } LAND.entered?.(r); }
  for (const q of ROOMS) { const to = q === ROOM || LAND.seen?.(q) ? 1 : been(q) ? DIM : 0; q.k = q.k === undefined ? to : q.k + clamp(to - q.k, -dt * 1.6, dt * 2.6); }
}
const _air = { m: null, s: [0, 0, 0], dark: 1, rain: 0 };
function roomAir(dt) {
  if (dt > 5) { ROOM = roomAt(P.x, 16 - P.y) || ROOMS[0]; for (const q of ROOMS) q.k = undefined; } const a = (ROOM && ROOM.air) || AIR[0], c = [a.mul & 255, a.mul >> 8 & 255, a.mul >> 16 & 255], s = [a.sun & 255, a.sun >> 8 & 255, a.sun >> 16 & 255];
  if (!_air.m || dt > 5) { _air.m = c; _air.s = s; _air.dark = a.dark; } else { const k = 1 - Math.exp(-dt * 2.4), f = (p, q) => p.map((v, i) => v + (q[i] - v) * k); _air.m = f(_air.m, c); _air.s = f(_air.s, s); _air.dark += (a.dark - _air.dark) * k; }
  const o = v => rgb(Math.round(v[0]), Math.round(v[1]), Math.round(v[2])); return { mul: o(_air.m), low: o(_air.m), sun: o(_air.s), rain: 0, dark: _air.dark };
}
/* свет палат: внутри — своя сила у каждой, до породы вокруг доходит тем меньше, чем дальше от воздуха; в открытую дверь свет заходит на несколько шагов */
function roomLine(c, r, X, Y) { const n = r.pts ? r.pts.length : 0; if (n) { r.pts.forEach(([x, h], i) => i ? c.lineTo(X(x), Y(-h)) : c.moveTo(X(x), Y(-h))); c.closePath(); } else c.rect(X(r.x0), Y(-r.top), r.x1 - r.x0, r.top - r.bot); }
const beside = (r, s) => (r.nb ??= {})[s] ??= (r.open || '').includes(s) ? ROOMS.filter(q => q !== r && Math.abs(s === 'l' ? q.x1 - r.x0 : q.x0 - r.x1) < 24 && q.bot < r.top && q.top > r.bot) : [], lightIn = (r, s) => beside(r, s).reduce((m, q) => Math.max(m, q.k ?? 1), 0);
/* проём: дверь между палатами или шахта между ярусами */
const cutEnds = c => c.ends ??= (() => {
  const y = c[2] + 12, m = (c[0] + c[1]) / 2, a = roomAt(c[0] - 6, y), b = roomAt(c[1] + 6, y);
  /* В Норах по краям лаза свод выгнут до уровня обеих проб.
     Один зал с двух сторон ещё не означает боковую дверь. */
  if (a && b && (!LAND.north || a !== b)) return { a, b };
  return { a: roomAt(m, c[2] - 12), b: roomAt(m, c[3] + 12), up: true };
})();
const GLOAM = v => `rgb(${Math.round(29 + 226 * v)},${Math.round(35 + 220 * v)},${Math.round(43 + 212 * v)})`, FALLOFF = [[124, .1], [104, .17], [86, .26], [70, .37], [55, .5], [42, .64], [30, .78], [19, .9], [10, 1]];
let ROCKL = null;
function shadeRooms(X, Y, w, h, heroLight) {
  const kOf = r => r ? r.k ?? 1 : 1, seen = ROOMS.filter(r => X(r.x1) > -130 && X(r.x0) < w + 130 && Y(-r.bot) > -130 && Y(-r.top) < h + 130), out = LAND.out && Y(-LAND.out.bot) > -140 ? LAND.out : null, cuts = (LAND.cuts || []).filter(c => X(c[1]) > -20 && X(c[0]) < w + 20 && Y(-c[2]) > -20 && Y(-c[3]) < h + 20);
  if (out) seen.push(out);
  /* порода: малая карта, растянутая мягко */
  const n = Math.ceil(w / 4) + 1, m = Math.ceil(h / 4) + 1; if (!ROCKL || ROCKL.width !== n || ROCKL.height !== m) { ROCKL = document.createElement('canvas'); ROCKL.width = n; ROCKL.height = m; } const c = ROCKL.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.fillStyle = GLOAM(.06); c.fillRect(0, 0, n, m); c.globalCompositeOperation = 'lighten'; c.lineJoin = 'round'; c.setTransform(.25, 0, 0, .25, 0, 0);
  for (const r of seen) { const k = kOf(r); if (k < .03) continue; c.beginPath(); roomLine(c, r, X, Y); for (const [d, f] of FALLOFF) { c.strokeStyle = GLOAM(k * f); c.lineWidth = d * 2; c.stroke(); } c.fillStyle = GLOAM(k); c.fill(); }
  lg.globalCompositeOperation = 'multiply'; lg.save(); lg.beginPath(); lg.rect(-9, -9, w + 18, h + 18); for (const r of seen) roomLine(lg, r, X, Y); for (const q of cuts) lg.rect(X(q[0]), Y(-q[3]), q[1] - q[0], q[3] - q[2]); lg.clip('evenodd'); const sm = lg.imageSmoothingEnabled; lg.imageSmoothingEnabled = true; lg.drawImage(ROCKL, 0, 0, n * 4, m * 4); lg.imageSmoothingEnabled = sm; lg.restore();
  for (const r of seen) { const k = kOf(r); if (k > .985) continue; const x0 = X(r.x0), x1 = X(r.x1), e = Math.min(.45, 80 / (x1 - x0)), q = lg.createLinearGradient(x0, 0, x1, 0), L = lightIn(r, 'l'), R = lightIn(r, 'r'), up = v => GLOAM(k + (1 - k) * v); q.addColorStop(0, up(L)); q.addColorStop(e * .5, up(L * .42)); q.addColorStop(e, up(0)); q.addColorStop(1 - e, up(0)); q.addColorStop(1 - e * .5, up(R * .42)); q.addColorStop(1, up(R)); lg.beginPath(); roomLine(lg, r, X, Y); lg.fillStyle = q; lg.fill(); }
  for (const q of cuts) { const { a, b, up } = cutEnds(q), A = kOf(a), B = kOf(b), y1 = Y(-q[2]), y0 = Y(-q[3]); if (up) { if (A > .985 && B > .985) continue; const l = lg.createLinearGradient(0, y1, 0, y0); l.addColorStop(0, GLOAM(A)); l.addColorStop(1, GLOAM(B)); lg.fillStyle = l; } else { const k = Math.max(A, B); if (k > .985) continue; lg.fillStyle = GLOAM(k); } lg.fillRect(X(q[0]), y0, q[1] - q[0], y1 - y0); }
  if (out) { lg.globalCompositeOperation = 'source-over'; lg.fillStyle = lg.strokeStyle = out.sky; lg.beginPath(); roomLine(lg, out, X, Y); lg.fill(); lg.lineJoin = 'round'; for (const [q, a] of [[70, .12], [34, .2], [14, .3]]) { lg.globalAlpha = a; lg.lineWidth = q; lg.stroke(); } lg.globalAlpha = 1; }
  lg.globalCompositeOperation = 'lighter';
  for (const l of lights) {
    /* У люка свет на груди уже в следующей палате, а ноги ещё на скобах.
       Не гасим его на этом коротком участке. Сами залы остаются в тени. */
    if (LAND.north && l === heroLight) continue;
    const r = roomAt(l.x, -l.y);
    if (r) {
      // У ворот бойница видна из обоих залов. Её свет остаётся
      // местным, затемнение самих комнат от этого не меняется.
      const k = r === ROOM || (l.hall && l.hall === ROOM) ? 1 : Math.max(kOf(r), l.hall?.k ?? 0);
      l.a *= k; if (l.glow) l.glow *= k;
    }
  }
}
const roomK = f => { if (!DEEP) return 1; const r = roomAt(f.x, 14 - f.y); return r && r !== ROOM ? .25 + (r.k ?? 1) * .75 : 1; };

/* ---------- окна в даль ---------- */
/* где в заднике есть проёмы: только там рисуются дальние планы */
function holesOf(b, f) { const n = Math.ceil(b.w / 16), m = Math.ceil(b.h / 16), d = new Uint8Array(n * m); for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (!(b.d[y * b.w + x] >>> 24) && !(y < f.h && f.d[y * f.w + x] >>> 24)) d[(y >> 4) * n + (x >> 4)] = 1; return { n, m, d }; }
function holesAt(x, y, w, h) { const H = W.holes; if (!H) return true; for (let j = Math.max(0, y >> 4); j <= Math.min(H.m - 1, y + h >> 4); j++) for (let i = Math.max(0, x >> 4); i <= Math.min(H.n - 1, x + w >> 4); i++) if (H.d[j * H.n + i]) return true; return false; }
