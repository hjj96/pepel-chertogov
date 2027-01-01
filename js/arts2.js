'use strict';
/* Приёмы: двуручный меч ярла, скрамасакс, парные топорики. */

/* ---------- двуручный меч: могильный холод ---------- */
/* Меч входит в землю по самую гарду, и из-под неё одна за другой встают ледяные глыбы */
const RIME = { t0: .37, step: 22, n: 9, dt: .045 }, FROSTK = ramp('#0a2440 #17557e #2f93c4 #7fd2ee #c9f4ff #ffffff');
/* кристалл: две грани, светлое ребро, белое остриё */
function iceShard(b, x, y, h, w, lean) {
  b.poly([x - w / 2, y, x - w * .44 + lean * .62, y - h * .68, x + lean, y - h, x + w * .42 + lean * .66, y - h * .62, x + w / 2, y], (px, py) => { const t = (y - py) / h, r = lerp(x - w * .06, x + lean, t), d = px + .5 - r; if (t > .93) return FROSTK[5]; if (Math.abs(d) < .8 && t > .3) return FROSTK[t > .7 ? 5 : t > .5 ? 4 : 3]; const lit = d < 0 ? 1 : 0, z = t > .72 ? 2 : t > .36 ? 1 : 0; return FROSTK[lit ? z + 1 : Math.max(0, z)]; });
  for (let i = 0; i < 3; i++) { const t = .2 + i * .19, r = lerp(x, x + lean, t), s = i & 1 ? 1 : -1; b.path([r, y - h * t, r + s * w * .24, y - h * (t + .07)], FROSTK[s < 0 ? 3 : 2]); }
}
const ICEROCK = [0, 1, 2, 3].map(k => { const R = rng(90 + k * 7), b = new Buf(40, 56), L = [[-8, 17 + R() * 7, 8, -6], [9, 15 + R() * 8, 8, 7], [-3, 27 + R() * 6, 9, -3], [3, 38 + R() * 8, 11, 4 + R() * 3], [6, 24 + R() * 5, 7, 6]]; for (const [x, h, w, l] of L) iceShard(b, 18 + x, 54, h, w, l); b.outline(hex('#07162a')); return b.canvas(); });
function iceBurst(x, y, n, v = 120) { for (let i = 0; i < n; i++) part(x + rnd(-8, 8), y - rnd(2, 36), rnd(-v, v) * .8, rnd(-v, -10), rnd(.3, .8), pick(FROSTK.slice(2)), { g: 420, s: Math.random() < .4 ? 2 : 1, glow: Math.random() < .4 }); }
function drawIce(q, u, SX, SY, X, Y) {
  const k = q.t < .08 ? easeOut(q.t / .08) * 1.12 : lerp(1.12, 1, smooth((q.t - .08) / .1)), h = Math.min(56, Math.round(56 * k * q.k)), x = X(q.x), y = Y(q.y) + 2, w = 40; g.save(); g.translate(x, 0); g.scale(q.F, 1); g.drawImage(ICEROCK[q.v], 0, 0, w, h, -18, y - h, w, h); g.restore(); addLight(q.x, q.y - 16, 46, '#4aa6d4', (1 - u * .6) * (q.t < .12 ? .9 : .42), q.t < .12 ? .14 : .05);
}
/* лёд светится сам: поверх темноты ещё раз, тоньше */
function glowIce(q, u, SX, SY, X, Y) { const h = Math.min(56, Math.round(56 * easeOut(q.t / .08) * q.k)); g.globalCompositeOperation = 'lighter'; g.globalAlpha = q.t < .1 ? .55 : .1 * (1 - u); g.save(); g.translate(X(q.x), 0); g.scale(q.F, 1); g.drawImage(ICEROCK[q.v], 0, 0, 40, h, -18, Y(q.y) + 2 - h, 40, h); g.restore(); }
ANIM.arRime = [[0, GS_IDLE], K(.1, { ln: -3, hx: -2, hy: 1, tw: -.6, ax: 6, ay: -9, ab: 5, wa: -52, two: 1, f1x: 6, f2x: -7 }, easeOut), K(.19, { ln: -7, hx: -1, hy: -2.2, tw: -.2, hdx: -1, hdy: -1, ax: 9, ay: -19, ab: 4, wa: 76, two: 1, f1x: 5, f1p: -.5, f2x: -6, f2p: -.6, nod: -8 }), K(.32, { ln: -9, hx: -1, hy: -3, tw: -.2, hdx: -1, hdy: -1.4, ax: 8, ay: -21, ab: 4, wa: 82, two: 1, f1x: 5, f1p: -.6, f2x: -6, f2p: -.7, nod: -10 }), K(.37, { ln: 16, hx: 3, hy: 6.4, tw: .4, hdx: 2, hdy: 4, ax: 15, ay: -4, ab: 3, wa: 80, two: 1, f1x: 10, f2x: -12, f2p: -.8, nod: 6 }, whip), K(.42, { ln: 18, hx: 3, hy: 7.4, tw: .4, hdx: 2, hdy: 5, ax: 15, ay: -2, ab: 3, wa: 78, two: 1, f1x: 10, f2x: -12, f2p: -.9, nod: 9 }, easeOut), K(.82, { ln: 15, hx: 3, hy: 6.4, tw: .3, hdx: 2, hdy: 4, ax: 14, ay: -4, ab: 3, wa: 78, two: 1, f1x: 10, f2x: -11, f2p: -.7, nod: 2 }), K(.98, { ln: 4, hx: 3, hy: 3, tw: -.2, ax: 10, ay: -8, ab: 4, wa: 58, two: 1, f1x: 10, f2x: -8 }), [1.24, GS_IDLE]];
ARTS.great = {
  element: 'ice',
  name: 'Могильный холод', what: 'Впереди из земли встаёт ледяной частокол.', st: 26, dur: 1.24, out: .9, next: 'atk1', dmg: 36, poise: 38, w: 1.9, cut: -84, heavy: true, breaks: true, big: true, art: true, light: '#7fd2ee', firm: [.14, .8], el: ['ice', .62],
  go(t, dt, dir, q) {
    const R = RIME, F = P.face; P.vx *= Math.exp(-13 * dt); if (Math.abs(dir) > .5 && t < .16) P.face = Math.sign(dir);
    if (t > .12 && t < R.t0) { if (!q.sn) { q.sn = 1; snd('iceArt'); } if (Math.random() < dt * 80) gather(P.x + F * 9, P.y - 44, 24, 1, FROSTK.slice(2), .22, { k: 1 }); addLight(P.x + F * 9, P.y - 46, 46, '#6fc8ec', smooth((t - .12) / .2) * .9, .3); }
    if (t < R.t0) return;
    if (!q.hit0) {
      q.hit0 = 1; q.x = P.x + F * 17; q.y = P.y; q.i = 0; q.F = F; snd('slam', undefined, .7); snd('iceUp', undefined, 1); shake(4); kick(0, 6); buzz('big'); freeze(.05); duskIt(.7, .34, '#33465a'); FX.ring(q.x, q.y - 1, 40, '#c9f4ff', .26, .2); lamp(q.x, q.y - 10, 110, '#6fc8ec', .3); FX.stone(q.x, q.y, 7, 100); iceBurst(q.x, q.y, 10, 90); crackAt(q.x, q.y, 24, 5, 'frost');
      /* иней бежит по земле вперёд */ putFx({ x: q.x, y: q.y, F, d: 1.7, seed: Math.random() * 99 | 0, back(o, u, SX, SY, X, Y) { const far = Math.min(R.step * R.n, o.t * 520), al = 1 - smooth((u - .5) / .5); for (let i = 0; i < far; i++) { const h = hash2(i, o.seed, 3); if (h < .22 + u * .5) continue; const x = o.x + o.F * i; if (inPit(x)) break; g.globalAlpha = al * (.5 + h * .5); g.fillStyle = h > .8 ? '#f2ffff' : h > .5 ? '#9fe0f4' : '#4aa6cc'; g.fillRect(X(x), Y(floorY(x, o.y)) + (h > .7 ? 1 : 0) - (h > .93 ? 2 : 0), 1, h > .93 ? 3 : 1); } } });
    }
    while (q.i < R.n && t > R.t0 + .03 + q.i * R.dt) {
      const i = q.i++, x = q.x + F * (18 + i * R.step), y = floorY(x, q.y - 14); if (LAND.slog && freezeMire(x)) { q.stop = 1; continue; } if (q.stop || inPit(x) || nearPit(x) || DEEP && walled(q.x, x, q.y - 10) || Math.abs(y - q.y) > 26) { q.stop = 1; continue; } q.y = y;
      const k = .62 + .38 * Math.sin((i + 1.4) / R.n * Math.PI * .8); putFx({ x, y, F, k, v: (i * 3 + (q.seed ??= Math.random() * 4 | 0)) % 4, d: .56 + i * .012, front: drawIce, glow: glowIce, step(o) { if (o.t > o.d - .02 && !o.brk) { o.brk = 1; iceBurst(o.x, o.y, 11, 110); if (i % 3 === 0) snd('iceBrk', o.x, .7); lamp(o.x, o.y - 14, 40, '#8fdcf4', .1); } } });
      snd('iceUp', x, .5 + i * .04, i); FX.stone(x, y, 2, 70); iceBurst(x, y, 3, 70); if (i % 2 === 0) { shake(1.4); kick(F, 1); } smite(x - 11, x + 11, y - 38, y + 3, F, 1.8, null, { from: x - F * 4 });
      for (const f of G.foes) {
        if (!foeAlive(f) || f.fly && f.y < y - 40 || Math.abs(f.x - x) > 12 + f.r || Math.abs(f.y - y) > (f.boss ? 70 : 28)) continue;
        const n = q.hits?.get(f) || 0;
        if (n >= (f.boss ? 2 : 1)) continue;
        (q.hits ??= new Map()).set(f, n + 1); q.got = 1;
        const r = land(f, this, { shot: true, y: f.y - 10, k: f.boss ? .72 : 1, cut: -84, own: 1, vol: .8, fell: true });
        if (r === 'hit' || r === 'kill') slashAt(f.x, f.y - 22, -Math.PI / 2 + .1 * F, 26, 1.6, 'frost', { d: .22 });
      }
    }
  },
  pose(t, q) { const p = sample('arRime', t); if (t > .2 && t < .36) p.hx += Math.sin(t * 170) * .3; if (t > .33 && t < .4) p.smear = { floor: P.oy + 1, life: .12, c: arm().look }; q.gleam = t > .14 && t < .33 ? 1 - (t - .14) / .19 * .8 : 0; return p; },
};

/* ---------- скрамасакс: шаг тени ---------- */
/* Рассыпался пеплом, прошёл тенью по земле и собрался у врага за спиной. Там три быстрых удара */
const SHADE = { go: .1, on: .25, reach: 160 };
{ const was = P.tone; P.tone = function (b) { was.call(this, b); const k = this.wisp; if (!(k > 0)) return; const { w } = b, z = b.d, s = GHOSTPAL.ash; for (let i = 0; i < z.length; i++) if (z[i]) { const h = hash2(i % w >> 1, i / w >> 1, 11) * .8 + (b === this.low ? .1 : .2 * (1 - (i / w | 0) / b.h)); if (h < k) z[i] = 0; else if (h < k + .22) z[i] = s[h < k + .08 ? 3 : h < k + .15 ? 1 : 0]; } }; }
/* тень прошла за спину, а враг ещё смотрит туда, где герой был */
{ const was = Foe.prototype.toP; Foe.prototype.toP = function () { return this.foolT > G.time ? this.foolF : was.call(this); }; }
const fool = t => { for (const f of G.foes) if (foeAlive(f) && !f.boss && f.toP && Math.abs(f.x - P.x) < 240) { f.foolF = f.face; f.foolT = G.time + t; } };
/* куда встать: за спину ближнему, а если нельзя — вперёд насколько пустит земля */
function shadeSpot(F) {
  const ok = x => { const y = floorY(x, P.y - 4), lo = G.inBoss ? ARENA.x0 : LAND.lo || 40, hi = G.inBoss ? ARENA.x1 - 6 : LAND.hi || 9e9; return x > lo + 4 && x < hi - 4 && !inPit(x) && !nearPit(x) && Math.abs(y - P.y) < 15 && !(DEEP && walled(P.x, x, P.y - 12)) && !(LAND.hold && Math.abs(LAND.hold(x) - x) > 1) && (G.inBoss || G.bossDead || x < FOGX - 30); };
  let best = null, bd = 1e9; for (const f of G.foes) if (foeAlive(f) && !f.fly && f.state !== 'down' && level(f.y, f.boss ? 60 : 22)) { const d = (f.x - P.x) * F; if (d > -14 && d < SHADE.reach && d < bd) { bd = d; best = f; } }
  if (best) for (const s of [1, -1]) { const x = best.x + F * s * (best.r + (best.boss ? 28 : 27)); if (ok(x)) return { f: best, x, face: -F * s }; }
  for (let d = 104; d > 20; d -= 12) if (ok(P.x + F * d)) return { f: null, x: P.x + F * d, face: F }; return { f: best, x: P.x, face: F };
}
ANIM.arShade = [[0, P_IDLE], K(.1, { ln: 13, hx: -2, hy: 8.4, hdx: 2, hdy: 3, tw: -.8, ax: -7, ay: 9, ab: 5, wa: 172, bx: 11, by: 5, sf: .6, f1x: 9, f2x: -10 }, easeOut), K(.25, { ln: 12, hx: -3, hy: 8.6, hdx: 2, hdy: 2, tw: -1, ax: -11, ay: 5, ab: 7, wa: -8, bx: 12, by: 5, sf: .6, f1x: 10, f2x: -11 }), K(.29, { ln: 13, hx: 8, hy: 6, tw: 1, hdx: 3, ax: 19, ay: 1, ab: 2, wa: 2, bx: -9, by: 6, f1x: 17, f2x: -11, f2p: -.6 }, stab), K(.36, { ln: 4, hx: 4, hy: 6, tw: -.7, hdx: 1, ax: -6, ay: 9, ab: 6, wa: 150, bx: 10, by: 5, f1x: 15, f2x: -10 }, easeOut), K(.42, { ln: 6, hx: 8, hy: 4, tw: 1, hdx: 2, ax: 17, ay: -5, ab: 3, wa: -40, bx: -9, by: 6, f1x: 17, f2x: -10, f2p: -.6 }, whip), K(.52, { ln: -5, hx: 4, hy: 4, tw: -1, hdx: -1, ax: -6, ay: -12, ab: -5, wa: -150, bx: 13, by: 2, f1x: 15, f1y: -4, f2x: -9 }, easeOut), K(.58, { ln: 17, hx: 11, hy: 7.4, tw: 1, hdx: 3, hdy: 2, ax: 17, ay: 7, ab: 2, wa: 34, bx: -11, by: 6, f1x: 22, f2x: -13, f2p: -.8 }, whip), K(.72, { ln: 16, hx: 10, hy: 7, tw: 1, hdx: 2, hdy: 2, ax: 16, ay: 9, ab: 2, wa: 42, bx: -10, by: 7, f1x: 21, f2x: -12, f2p: -.7 }), [.96, P_IDLE]];
ARTS.seax = {
  name: 'Шаг тени', what: 'Пеплом за спину врагу. Нож в спину бьёт втрое сильнее.', st: 18, dur: .96, out: .7, next: 'atk1', dmg: 7, poise: 12, w: 1.1, art: true, light: '#8a9080', inv: [.02, .27], thru: [0, .3],
  hits: [], cuts: [[.285, .9, 2, true], [.405, .9, -44, false], [.57, 1.5, 62, false]],
  go(t, dt, dir, q) {
    const S = SHADE, F = P.face; if (Math.abs(dir) > .5 && t < .08) P.face = Math.sign(dir);
    P.wisp = t < S.go ? smooth((t - .02) / .08) * 1.05 : t < S.on ? 1.05 : Math.max(0, 1.05 * (1 - (t - S.on) / .06));
    if (t < S.go) { P.vx *= Math.exp(-20 * dt); if (!q.sn) { q.sn = 1; snd('shadeArt'); snapGhost('ash', .5, .75); } for (let i = 0; i < 2; i++) part(P.x + rnd(-9, 9), P.y - rnd(2, 42), rnd(-20, 20), rnd(-40, -4), rnd(.4, .9), pick(C.ash), { g: 10, drag: 1.6, leaf: true }); return; }
    if (!q.to) { q.to = shadeSpot(F); q.x0 = P.x; q.y0 = P.y; q.F = F; P.vx = 0; fool(.5); const o = putFx({ d: .5, x0: P.x, x1: P.x, y: P.y, back: drawShade }); q.o = o; lull(.36, .3); }
    if (t < S.on) { const u = smooth((t - S.go) / (S.on - S.go - .02)), x = lerp(q.x0, q.to.x, u); P.vx = (x - P.x) / dt; q.o.x1 = x; q.o.t = 0; if (Math.random() < .8) part(P.x + rnd(-6, 6), P.y - rnd(1, 7), -q.F * rnd(0, 40), rnd(-26, -4), rnd(.3, .7), pick(C.ash), { g: 6, drag: 2 }); return; }
    if (!q.up) { q.up = 1; P.x = q.to.x; P.vx = 0; P.face = q.to.face; snd('shadeOut'); for (let i = 0; i < 16; i++) part(P.x + rnd(-10, 10), P.y - rnd(0, 44), rnd(-50, 50), rnd(-50, 20), rnd(.25, .7), pick(C.ash), { g: 20, drag: 2, leaf: i & 1 }); FX.dust(P.x, 5, 8, 30); }
    P.vx *= Math.exp(-14 * dt); const c = this.cuts[q.n]; if (!c || t < c[0]) return; q.n++; const L = inFront(-4, 48), last = q.n === 3; snd(last ? 'swing2' : 'thrust', undefined, .9); smite(P.x, P.x + P.face * 40, P.y - 40, P.y, P.face, 1, q.swept || (q.swept = new Set()));
    for (const f of L) { const b = f.boss ? 2.1 : 1, r = land(f, last ? this.last : this, { k: c[1] * b, cut: c[2], own: 1, vol: .8, fell: last }); if (r !== 'hit' && r !== 'kill') continue; q.got = 1; const hy = f.y - (f.boss ? 40 : f.mid || 22); slashAt(f.x - P.face * 2, hy, c[3] ? .02 : c[2] * RAD * P.face, last ? 28 : 20, last ? 2.4 : 1.5, last && steelSurface(f, r) === 'flesh' ? 'blood' : 'steel', { d: last ? .3 : .2, f }); freeze(last ? .09 : .03); shake(last ? 3 : 1); if (last) { duskIt(.24, .4); buzz('big'); snd('hitBig', f.x, .7); } if (!last && !f.boss) f.vx = P.face * 52; }
  },
  last: { dmg: 7, poise: 30, w: 1.9, heavy: true, breaks: true, art: true },
  pose(t) { const p = sample('arShade', t); if (t > .25 && t < .33 || t > .37 && t < .45 || t > .53 && t < .61) p.smear = { floor: P.oy + 1, life: .08, c: arm().look }; return p; },
  off() { P.wisp = 0; },
};
/* тень бежит по земле: рваная лента, гуще к голове */
function drawShade(q, u, SX, SY, X, Y) {
  const F = Math.sign(q.x1 - q.x0) || 1, L = Math.abs(q.x1 - q.x0), y = Y(q.y); for (let i = 0; i < L; i++) { const v = i / Math.max(1, L), s = Math.sin(i * .21 + G.ft * 9) * 2 + Math.sin(i * .07) * 2, h = (1.5 + 5 * v) * (1 - u) + hash2(i >> 1, 3, 7) * 2; if (hash2(i >> 1, 9, 5) < u * 1.1 + (1 - v) * .35) continue; g.globalAlpha = .85 * (1 - u); g.fillStyle = hash2(i, 5, 2) > .8 ? '#2a2d26' : '#0a0b0a'; g.fillRect(X(q.x0 + F * i), Math.round(y - h - 1 - s * .5), 1, Math.ceil(h)); }
}
Object.assign(SFX, {
  /* мороз трещит по клинку */
  iceArt: (v, p, a) => { a.o({ f: 1320, f2: 1980, d: .5, a: .12, v: .05 * v, pan: p, echo: .5 }); a.o({ w: 'triangle', f: 660, f2: 990, d: .5, a: .14, v: .06 * v, pan: p, echo: .5 }); for (let i = 0; i < 6; i++) a.n({ f: 3600 + Math.random() * 2600, d: .025, v: .16 * v, dl: i * .045 + Math.random() * .02, q: 5, pan: p }); },
  iceUp: (v, p, a) => { a.n({ f: 2400, f2: 5200, d: .07, v: .34 * v, q: 2.2, pan: p }); a.n({ type: 'lowpass', f: 1200, f2: 200, d: .13, v: .4 * v, pan: p }); a.o({ w: 'triangle', f: 1180 + Math.random() * 500, f2: 900, d: .16, v: .09 * v, pan: p, echo: .3 }); },
  iceBrk: (v, p, a) => { for (let i = 0; i < 6; i++) a.o({ f: 1700 + Math.random() * 2600, d: .09 + Math.random() * .1, v: .045 * v, dl: Math.random() * .12, pan: p, echo: .3 }); a.n({ f: 5200, f2: 2600, d: .14, v: .2 * v, q: 1.4, pan: p }); },
  shadeArt: (v, p, a) => { a.n({ f: 1500, f2: 260, d: .26, a: .02, v: .42 * v, q: .9, pan: p }); a.o({ f: 150, f2: 52, d: .3, a: .02, v: .3 * v, pan: p }); },
  shadeOut: (v, p, a) => { a.n({ f: 300, f2: 1900, d: .13, a: .05, v: .36 * v, q: 1, pan: p }); a.n({ f: 4200, d: .05, dl: .09, v: .12 * v, q: 3, pan: p }); },
});
VARY.iceUp = .16; VARY.iceBrk = .1; VARY.shadeArt = .06; Object.assign(LOUD, { iceArt: 2.4, iceUp: 2.2, iceBrk: 2, shadeArt: 2.4, shadeOut: 2.6 });

/* ---------- парные топорики: Хугин и Мунин ---------- */
/* Оба топорика уходят по кругу, один верхом, другой понизу. Их несут два ворона Одина и возвращают прямо в руки. Всё, что на пути, рубят дважды */
const CROWS = { t0: [.235, .315], d: .74, reach: 152, H: 25 }; let AXSPIN = null;
const axSpin = () => AXSPIN || (AXSPIN = Array.from({ length: 16 }, (_, i) => { const W = WEAPON.hatchet, b = new Buf(38, 38); b.blitRot(W.b, 19, 19, W.px + W.len * .56, W.py, i / 16 * TAU); b.outline(EDGE); return b.canvas(); }));
ANIM.arCrow = [[0, TW_IDLE], K2(.1, { ln: 9, hx: -3, hy: 5.4, tw: -.8, hdx: 1, ax: -11, ay: 0, ab: 5, wa: -152, bx: 4, by: 7, bb: 5, oa: -140, f1x: 9, f2x: -10 }, easeOut), K2(.18, { ln: 6, hx: -5, hy: 5.8, tw: -1, hdx: 0, ax: -13, ay: -6, ab: 5, wa: -172, bx: -3, by: 4, bb: 5, oa: -166, f1x: 9, f1y: -3, f2x: -11, nod: -5 }), K2(.235, { ln: 15, hx: 6, hy: 4, tw: 1, hdx: 2, ax: 18, ay: -5, ab: 2, wa: -10, bx: -9, by: -8, bb: -5, oa: -186, f1x: 17, f2x: -12, f2p: -.6 }, whip),
  K2(.315, { ln: 17, hx: 9, hy: 5, tw: -.3, hdx: 3, ax: 4, ay: 7, ab: 4, wa: 30, bx: 19, by: 0, bb: 2, oa: 4, f1x: 18, f2x: -13, f2p: -.7 }, whip), K2(.45, { ln: 8, hx: 6, hy: 4.4, tw: .1, hdx: 1, ax: 10, ay: 6, ab: 4, wa: 20, bx: 14, by: 6, bb: 3, oa: 10, f1x: 16, f2x: -11, f2p: -.4 }), K2(.72, { ln: -1, hx: 1, hy: 1.8, tw: .2, hdy: -1, ax: 12, ay: 0, ab: 4, wa: -20, bx: 14, by: 1, bb: 3, oa: -20, f1x: 10, f2x: -8, nod: -6 }), K2(.93, { ln: -5, hx: 0, hy: 2, tw: .3, hdy: -1, ax: 14, ay: -9, ab: 3, wa: -40, bx: 14, by: -3, bb: 3, oa: -40, f1x: 9, f2x: -9, nod: -8 }),
  K2(1, { ln: -11, hx: -4, hy: 2.4, tw: -.7, hdx: -1, ax: -3, ay: -11, ab: 5, wa: -140, bx: 12, by: -4, bb: 3, oa: -60, f1x: 9, f1y: -3, f2x: -10 }, easeOut), K2(1.07, { ln: -9, hx: -4, hy: 3, tw: .2, hdx: -1, ax: 4, ay: -8, ab: 5, wa: -120, bx: 2, by: -4, bb: 5, oa: -146, f1x: 9, f2x: -10 }, easeOut), K2(1.17, { ln: 7, hx: 2, hy: 3.6, tw: .4, hdx: 1, ax: 14, ay: 3, ab: 4, wa: -34, bx: 14, by: 5, bb: 3, oa: -56, f1x: 13, f2x: -9 }, whip), [1.36, TW_IDLE]];
ARTS.hatchet = {
  name: 'Хугин и Мунин', what: 'Топорики облетают круг. Их несут два ворона.', st: 20, dur: 1.36, out: 1.1, next: 'atk2', dmg: 15, poise: 15, w: 1.3, cut: -14, breaks: true, art: true, light: '#c8d4dc', firm: [.1, .32],
  go(t, dt, dir, q) {
    const C = CROWS, F = P.face; P.vx *= Math.exp(-12 * dt); if (Math.abs(dir) > .5 && t < .14) P.face = Math.sign(dir); if (!q.fly) q.fly = [];
    for (let i = 0; i < 2; i++) if (t >= C.t0[i] && !q.fly[i]) {
      let A = C.reach; if (DEEP) for (let d = 20; d <= C.reach; d += 10) if (walled(P.x, P.x + F * d, P.y - 22)) { A = Math.max(24, d - 12); break; }
      const s = i ? -1 : 1, x = P.x + F * 24, y = P.y - (i ? 23 : 32); q.fly[i] = putFx({ d: 9, q, i, s, F, x0: x, y0: y, x, y, px: x, py: y, A, u: 0, spin: Math.random() * 6, hits: [new Set(), new Set()], buf: new Buf(48, 44), cv: document.createElement('canvas'), seed: i * 3.1, front: drawCrow, glow: glowCrow, step: flyCrow });
      snd('swing2', undefined, 1); if (!i) snd('caw', undefined, .7); buzz('hit'); kick(F * 3); FX.dust(P.x - F * 8, 3, 5, 30); feather2(x, y, F, 4);
    }
    if (q.back === 2 && !q.end) { q.end = 1; }
  },
  pose(t, q) {
    const p = sample('arCrow', t), out = i => q.fly && q.fly[i] && !q.fly[i].home; if (out(0)) p.bare = true; if (out(1)) p.noShield = true; if (t > .19 && t < .25 || t > 1.08 && t < 1.17) p.smear = { floor: P.oy + 1, life: .08, c: arm().look }; return p;
  },
  off(q) { for (const o of q.fly || []) if (o && !o.home) { o.gone = true; feather2(o.x, o.y, -o.F, 7); } },
};
/* чёрное перо */
function feather2(x, y, dir, n) { for (let i = 0; i < n; i++) part(x + rnd(-7, 7), y + rnd(-7, 7), dir * rnd(-20, 50), rnd(-50, 10), rnd(.8, 1.7), CROW[1 + (Math.random() * 2 | 0)], { g: 36, drag: 2.2, leaf: true, s: Math.random() < .45 ? 2 : 1 }); }
function flyCrow(o, dt) {
  const C = CROWS, q = o.q; if (P.art !== q) { if (!o.home) { o.gone = true; feather2(o.x, o.y, -o.F, 5); } return; } if (o.home) return;
  o.u = Math.min(1, o.u + dt / C.d); const u = o.u, e = u < .5 ? .5 - .5 * Math.pow(1 - u * 2, 1.35) : .5 + .5 * Math.pow(u * 2 - 1, 1.35), a = e * Math.PI, x = o.x0 + o.F * o.A * Math.sin(a), y = o.y0 - o.s * C.H * Math.sin(a * 2) * (.55 + .45 * Math.sin(a)) + (o.s < 0 ? 5 : -2) * Math.sin(a);
  o.vx = (x - o.x) / dt; o.vy = (y - o.y) / dt; o.px = o.x; o.py = o.y; o.x = x; o.y = y; o.spin += dt * 25 * (o.vx * o.F > 0 ? 1 : -1); o.seed += dt; if (Math.random() < dt * 26) feather2(x, y, -Math.sign(o.vx), 1); addLight(x, y, 30, '#a8c0cc', .4, .06);
  const k = Math.floor(o.spin / TAU * 1.6); if (k !== o.k) { o.k = k; snd('whirlS', x, .4); } if (u > .47 && !o.turn) { o.turn = 1; snd(o.i ? 'flap' : 'caw', x, .5); }
  const pass = u < .5 ? 0 : 1; smite(Math.min(o.px, x) - 8, Math.max(o.px, x) + 8, y - 9, y + 9, Math.sign(o.vx) || o.F, 1, o.swept || (o.swept = new Set()));
  for (const f of G.foes) {
    if (!foeAlive(f) || o.hits[pass].has(f) || Math.abs(f.x - x) > 11 + f.r || y < f.y - (f.boss ? 108 : 54) || y > f.y + 6) continue; o.hits[pass].add(f); q.got = 1; const d = Math.sign(o.vx) || o.F, S = P.face, ang = Math.atan2(o.vy, o.vx);
    const r = land(f, ARTS.hatchet, { shot: true, y, side: d * S, k: f.boss ? 1.15 : 1, own: 1, vol: .7, cut: ang * RADEG(d), push: pass ? 120 : 70 }); if (r !== 'hit' && r !== 'kill') continue; slashAt(f.x, y, ang + .5 * o.s * d, 15, 1.5, 'steel', { d: .17, f }); if (pass === 0 && r === 'hit') f.flash *= .5; feather2(f.x, y, d, 3);
  }
  if (u >= 1) { o.home = 1; o.gone = true; q.back = (q.back | 0) + 1; snd('axeCatch', undefined, 1, q.back); buzz('hit'); kick(-o.F * 3); feather2(P.x + P.face * 14, P.y - 32, -P.face, 6); FX.glint(P.x + P.face * 12, P.y - 34); }
}
const RADEG = d => d < 0 ? -180 / Math.PI : 180 / Math.PI;
function drawCrow(o, u0, SX, SY) {
  const u = o.u, x = SX(o.x), y = SY(o.y), turn = clamp(o.vx / 150, -1, 1), F = Math.abs(turn) < .24 ? (turn < 0 ? -.24 : .24) : turn, b = o.buf.clear(), ph = o.seed * TAU * 4.6 + o.i * 2; g.globalAlpha = Math.min(1, u * 14, (1 - u) * 14 + .1);
  ravenArt(b, 24, 28, { open: 1, up: Math.cos(ph), tip: Math.sin(ph) * 46 - 10, tilt: clamp(o.vy * .22 * 1, -30, 30), bob: -Math.cos(ph) * 1.2, nod: 0, puff: .2, look: 1, lid: true, caw: u > .42 && u < .6 ? 1 : 0, belly: true }); b.outline(hex('#05060a')); b.canvas(o.cv);
  g.save(); g.translate(x, 0); g.scale(F * 1.15, 1); g.drawImage(o.cv, -24, Math.round(y - 33)); g.restore(); g.globalAlpha = 1; const k = ((Math.round(o.spin * o.F / TAU * 16) % 16) + 16) % 16; g.drawImage(axSpin()[k], x - 19, Math.round(y) - 17);
}
/* светлый след лезвия по кругу и горящий глаз ворона */
function glowCrow(o, u0, SX, SY) {
  const x = SX(o.x), y = Math.round(SY(o.y)) + 2, a0 = o.spin * o.F, n = 26; g.fillStyle = '#eef4ee'; for (let i = 0; i < n; i++) { const v = i / n, a = a0 - o.F * Math.sign(o.vx * o.F || 1) * v * 2.5, r = 12 + v * .8; g.globalAlpha = .8 * Math.pow(1 - v, 1.4); g.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), v < .4 ? 2 : 1, v < .4 ? 2 : 1); }
  g.globalAlpha = 1; g.fillStyle = '#bfefff'; const s = Math.sign(o.vx) || 1; g.fillRect(Math.round(x + s * 9), Math.round(SY(o.y)) - 7, 1, 1);
}
SFX.axeCatch = (v, p, a) => { a.n({ type: 'lowpass', f: 900, f2: 240, d: .07, v: .6 * v, pan: p }); a.o({ w: 'triangle', f: 190, f2: 96, d: .08, v: .4 * v, pan: p }); a.o({ f: 2240, d: .18, v: .05 * v, pan: p, echo: .3 }); a.n({ f: 3000, d: .03, v: .16 * v, q: 3, pan: p }); }; VARY.axeCatch = .1; LOUD.axeCatch = 2.2;
