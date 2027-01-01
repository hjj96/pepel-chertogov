'use strict';
/* Приёмы: меч, копьё, секира, угольный клинок, меч ярла. */

/* ---------- меч: рывок сокола ---------- */
/* Присел, клинок отведён к бедру, по нему бежит свет — и герой уже позади всех, кто стоял на дороге. Раны раскрываются, когда он стряхивает кровь с клинка */
ANIM.arFalcon = [K(0, { ln: 3, hy: 2, ax: 2, ay: 10, ab: 5, wa: 140, bx: 12, by: 5, sf: .7, f1x: 8, f2x: -7 }),
  K(.1, { ln: 9, hx: -2, hy: 6.6, tw: -.9, hdx: 2, hdy: 1, ax: -9, ay: 10, ab: 5, wa: 168, bx: 12, by: 7, bb: 4, sf: .6, f1x: 12, f2x: -11, kn: 2 }),
  K(.25, { ln: 12, hx: -4, hy: 8, tw: -1, hdx: 3, hdy: 2, ax: -12, ay: 9, ab: 5, wa: 175, bx: 13, by: 8, bb: 4, sf: .6, f1x: 13, f2x: -13, kn: 3, nod: -4 }),
  K(.285, { ln: 20, hx: 7, hy: 5, tw: -.7, hdx: 4, ax: -11, ay: 9, ab: 5, wa: 172, bx: -4, by: 8, f1x: 21, f1y: -3, f2x: -18, f2p: -.9, nod: -6 }, easeOut),
  K(.365, { ln: 17, hx: 10, hy: 5.4, tw: 1, hdx: 3, ax: 17, ay: -4, ab: 2, wa: -34, bx: -13, by: 4, f1x: 22, f2x: -17, f2p: -.9, nod: -4 }, whip),
  K(.45, { ln: 10, hx: 9, hy: 7, tw: 1, hdx: 1, hdy: 1, ax: 14, ay: -10, ab: 3, wa: -64, bx: -13, by: 5, f1x: 20, f2x: -14, f2p: -.5 }, easeOut),
  K(.6, { ln: 9, hx: 8, hy: 7.4, tw: 1, hdx: 1, hdy: 2, ax: 13, ay: -10, ab: 3, wa: -68, bx: -12, by: 6, f1x: 19, f2x: -13, f2p: -.4, nod: 6 }),
  K(.665, { ln: 8, hx: 7, hy: 6.4, tw: .9, hdy: 2, ax: 14, ay: 10, ab: 3, wa: 58, bx: -11, by: 7, f1x: 18, f2x: -12, f2p: -.3, nod: 9 }, whip),
  K(.84, { ln: 6, hx: 5, hy: 5, tw: .5, hdy: 1, ax: 9, ay: 13, ab: 4, wa: 74, bx: -5, by: 9, f1x: 14, f2x: -10, nod: 6 }), [1.06, P_IDLE]];
const FALCON = { t0: .262, v: 1120, len: 132, cut: .655 };
ARTS.sword = {
  name: 'Рывок сокола', what: 'Проносится сквозь врагов. Раны открываются уже за спиной.', st: 20, dur: 1.06, out: .74, next: 'atk2', dmg: 47, poise: 42, w: 2.1, cut: -38, heavy: true, breaks: true, art: true, light: '#bfe4ec',
  firm: [0, .27], inv: [.24, .56], thru: [.25, .5],
  go(t, dt, dir, q) {
    const F = FALCON, y = P.y;
    if (t < F.t0) {
      P.vx *= Math.exp(-16 * dt); if (Math.abs(dir) > .5 && t < .17) P.face = Math.sign(dir); if (Math.random() < dt * 60) gather(P.x, y - 12, 30, 1, C.dust, .24, { glow: false, k: .8 });
      if (!q.gl && t > .11) { q.gl = 1; snd('glint', undefined, .8); }
    } else if (!q.run) { q.run = 1; q.x0 = P.x; q.left = F.len; snd('falcon'); snd('swing2', undefined, 1.25); buzz('hard'); FX.dust(P.x - P.face * 8, 12, 9, 70); shake(1.6); kick(P.face * 5); lull(.42, .07); trail3(.16, 'steel', 1, .34, .7); feather(P.x, y - 20, -P.face, 3); }
    if (q.run && q.left > 0) {
      const v = Math.min(F.v, q.left / dt); P.vx = P.face * v; q.left -= v * dt; if (Math.random() < .8) FX.dust(P.x - P.face * 10, 1, 5, 26);
      for (const f of G.foes) if (foeAlive(f) && !q.seen.has(f) && level(f.y, f.boss ? 90 : 44)) { const dx = (f.x - P.x) * P.face; if (dx > -26 - f.r && dx < 36 + f.r) q.seen.add(f); }
      smite(P.x - 6, P.x + P.face * 34, y - 40, y + 2, P.face, 1.6, q.swept || (q.swept = new Set()));
      if (q.left <= 0) { snd('kick', undefined, .4); FX.dust(P.x + P.face * 12, 7, 6, 46); P.vx = P.face * 90; }
    } else if (q.run) { P.vx *= Math.exp(-11 * dt); if (Math.abs(P.vx) > 14) FX.dust(P.x + P.face * 14, 1, 4, 18); }
    /* стряхнул кровь с клинка — раны открылись */
    if (t >= F.cut && !q.cut) {
      q.cut = 1; const L = [...q.seen].filter(f => foeAlive(f)); snd('swing', undefined, 1.1); if (!L.length) { q.out = .7; q.dur = .96; return; }
      /* сперва одна черта через всех, потом по ране на каждого */
      const a = q.x0 - P.face * 20, b = P.x - P.face * 24; if ((b - a) * P.face > 40) slashAt((a + b) / 2, y - 24, -.03 * P.face, Math.abs(b - a) / 2, 1.5, 'steel', { d: .26, t: .012 });
      for (const [i, f] of L.sort((a, b) => (b.x - a.x) * P.face).entries()) { const hy = f.y - (f.boss ? 42 : f.mid || 22), k = f.boss ? 1.5 : 1, s = i % 2 ? -1 : 1; slashAt(f.x, hy, -.95 * s, 31 * k, 2.3, 'steel', { t: -.035 - i * .028 }); land(f, this, { side: -1, cut: -46, fell: true, own: 1 }); }
      duskIt(.42, .62); freeze(.1); shake(3.6); kick(P.face * 5, 2); buzz('big'); snd('hitBig', L[0].x, .8); snd('falconEnd'); feather(L[0].x, L[0].y - 30, P.face, 4); if (L.length > 2) FX.text(P.x, y - 74, 'Разом ' + (L.length < 5 ? ['', '', '', 'троих', 'четверых'][L.length] : 'всех') + '!', C.gold[2]);
    }
  },
  pose(t, q) {
    const p = sample('arFalcon', t); if (t > .1 && t < .26) { const s = Math.sin(t * 190) * .4; p.hx += s; p.ax += s; } if (t > .285 && t < .43) p.smear = { floor: P.oy + 1, life: .12, c: arm().look }; if (t > .61 && t < .7) p.smear = { floor: P.oy + 1, life: .07, c: arm().look };
    if (t > .1 && t < .262) q.gleam = clamp((t - .11) / .14, 0, 1); else q.gleam = 0; return p;
  },
};
/* перо: светлое, крутится и падает медленно */
function feather(x, y, dir, n) { for (let i = 0; i < n; i++) part(x + rnd(-10, 10), y + rnd(-12, 8), dir * rnd(10, 60), rnd(-46, -8), rnd(.9, 1.7), pick([C.ash[2], hex('#d8dcc8'), C.dust[2]]), { g: 34, drag: 2.2, leaf: true, s: Math.random() < .5 ? 2 : 1 }); }
Object.assign(SFX, {
  /* крик сокола и свист рассечённого воздуха */
  falcon: (v, p, a) => { a.o({ w: 'sawtooth', f: 2300, f2: 1500, d: .3, a: .015, v: .07 * v, lp: 4200, trem: 31, pan: p, echo: .5 }); a.o({ f: 3100, f2: 2050, d: .26, a: .015, v: .06 * v, pan: p, echo: .5 }); a.n({ f: 700, f2: 5200, d: .16, a: .03, v: .4 * v, q: 1.1, pan: p }); a.n({ type: 'lowpass', f: 900, f2: 160, d: .22, v: .3 * v, pan: p }); },
  falconEnd: (v, p, a) => { a.o({ w: 'triangle', f: 1960, d: .5, v: .08 * v, pan: p, echo: .5 }); a.o({ f: 2940, d: .36, v: .05 * v, pan: p, echo: .5 }); a.n({ f: 4200, f2: 1500, d: .13, v: .34 * v, q: 1.2, pan: p }); },
});
VARY.falcon = .06; LOUD.falcon = 2; LOUD.falconEnd = 2.2;

/* ---------- общее для приёмов ---------- */
/* сколько места до ближайшего тела впереди, если остановиться за gap до него */
const roomTo = gap => { let r = 1e9; for (const f of G.foes) if (foeAlive(f) && f.state !== 'down' && level(f.y, f.boss ? 90 : 36)) { const d = (f.x - P.x) * P.face - f.r - gap; if (d > -24 && d < r) r = d; } return Math.max(0, r); };
/* кто стоит в полосе перед героем */
const inFront = (a, b, up = 48, dn = 12) => G.foes.filter(f => { if (!foeAlive(f)) return false; const d = (f.x - P.x) * P.face, h = f.boss ? 104 : 46; return d > a - f.r && d < b + f.r && f.y > P.y - up && f.y - h < P.y + dn; });
/* обруч воздуха вокруг оси удара */
function airHoop(x, y, r, dx, c = '#f3ead0', o = {}) { return putFx({ x, y, r, vx: dx, c, d: .26, glow(q, u, SX, SY) { const R = q.r * (.35 + .65 * easeOut(u)), n = Math.ceil(R * 6); g.globalAlpha = (1 - u) * .8; g.fillStyle = q.c; const X = SX(q.x + q.vx * easeOut(u)), Y = SY(q.y); for (let i = 0; i < n; i++) { const a = i / n * TAU; if (hash2(i * 29 / n | 0, q.r | 0, 3) < .15 + u * .55) continue; g.fillRect(Math.round(X + Math.cos(a) * R * .3), Math.round(Y + Math.sin(a) * R), u < .3 ? 2 : 1, 1); } }, ...o }); }
/* трещины по земле: ломаные линии уходят вниз от удара, внутри тлеет свет и гаснет */
function crackAt(x, y, R, n, pal = 'ember', o = {}) {
  const Q = rng(Math.random() * 1e6 | 0), L = []; for (let i = 0; i < n; i++) { const s = (i / (n - 1) - .5) * 2, p = [[s * R * .12, 0]]; let cx = p[0][0], cy = 0; const m = 3 + (Q() * 3 | 0); for (let j = 0; j < m; j++) { cx += (s * R * .9 / m) * (.6 + Q() * .8); cy += 1.5 + Q() * 4 * (1 - Math.abs(s) * .6); p.push([cx, cy]); } L.push(p); }
  return putFx({ x, y, L, d: 1.5, pal: SLASHPAL[pal], back(q, u, SX, SY, X, Y) { const X0 = X(q.x), Y0 = Y(q.y), k = easeOut(q.t / .12); for (const [w, c, a] of [[2, '#120f0b', .8 * (1 - smooth((u - .6) / .4))], [1, q.pal[u < .25 ? 0 : u < .5 ? 1 : 2], 1 - smooth((u - .3) / .5)]]) { if (a <= 0) continue; g.globalAlpha = a; g.fillStyle = c; for (const p of q.L) for (let i = 1; i < p.length; i++) { if (i / p.length > k) break; const [ax, ay] = p[i - 1], [bx, by] = p[i], n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))); for (let j = 0; j <= n; j++) g.fillRect(Math.round(X0 + lerp(ax, bx, j / n)), Math.round(Y0 + 1 + lerp(ay, by, j / n)), w, 1); } } if (u < .4) addLight(q.x, q.y - 2, 46, '#ffa040', .8 * (1 - u / .4), .2); }, ...o });
}

/* ---------- копьё: сотня уколов ---------- */
/* Шесть уколов веером, быстрее глаза; пока держишь «Сильный» и есть дыхание, их больше. В конце — выпад всем телом насквозь */
const SPFAN = { t0: .17, dt: .078, fan: [2, -13, 9, -22, 15, -6, 20, -17, 5, -25, 12, -10] }, SPEAR_IDLE = pose(ARMS.spear.hold.idle);
const SP_BACK = pose({ ln: 1, hx: 2, hy: 4.8, tw: -.9, hdx: .4, ax: -9, ay: 5, ab: 7, wa: 0, two: 1, f1x: 14, f2x: -12, nod: -2 }), SP_FORE = pose({ ln: 12, hx: 7.4, hy: 5.2, tw: 1, hdx: 2, ax: 19, ay: 4, ab: 2, wa: 0, two: 1, f1x: 15, f2x: -13, f2p: -.5, nod: -2 });
ANIM.arPrick = [[0, SPEAR_IDLE], K(.1, { ln: -4, hx: -2, hy: 3.4, tw: -.8, ax: -11, ay: 6, ab: 7, wa: -8, two: 1, f1x: 8, f1y: -3, f2x: -10 }, easeOut), K(.17, { ln: -6, hx: -3, hy: 4.8, tw: -1, hdx: -1, ax: -14, ay: 5, ab: 7, wa: -3, two: 1, f1x: 13, f2x: -12, nod: -3 })];
ANIM.arPrickEnd = [[0, SP_BACK], K(.1, { ln: -9, hx: -5, hy: 6, tw: -1, hdx: -1, ax: -16, ay: 6, ab: 7, wa: -2, two: 1, f1x: 10, f1y: -5, f2x: -13, nod: -4 }, easeOut), K(.13, { ln: -10, hx: -5, hy: 6.4, tw: -1, hdx: -1, ax: -17, ay: 6, ab: 7, wa: -1, two: 1, f1x: 11, f1y: -7, f2x: -13, nod: -4 }), K(.175, { ln: 18, hx: 13, hy: 7.6, tw: 1, hdx: 3, hdy: 1, ax: 18, ay: 4, ab: 2, wa: 1, two: 1, f1x: 25, f2x: -18, f2p: -.9, nod: -6 }, stab), K(.42, { ln: 16, hx: 12, hy: 7, tw: 1, hdx: 2, hdy: 1, ax: 17, ay: 5, ab: 2, wa: 2, two: 1, f1x: 24, f2x: -17, f2p: -.8, nod: -3 }), K(.54, { ln: 7, hx: 6, hy: 4, tw: .4, ax: 12, ay: 7, ab: 4, wa: -26, two: 1, f1x: 18, f2x: -10 }), [.7, SPEAR_IDLE]];
ARTS.spear = {
  name: 'Сотня уколов', what: 'Быстрее, чем видит глаз. Держи «Сильный», и их станет больше.', st: 12, dur: 9, out: 9, next: 'atk1', dmg: 8, poise: 7, w: .9, thrust: true, art: true, firm: [.1, 9], light: '#bfe4ec',
  go(t, dt, dir, q) {
    const S = SPFAN, F = P.face; P.vx *= Math.exp(-12 * dt);
    if (t < S.t0) { if (!q.gl && t > .06) { q.gl = 1; snd('glint', undefined, .7); } if (Math.random() < dt * 40) gather(P.x + F * 20, P.y - 22, 20, 1, C.dust, .18, { glow: false }); return; }
    q.max ??= 6; const n = Math.floor((t - S.t0) / S.dt + .7);
    if (n > q.n && q.n < q.max) {
      q.n++; const i = q.n - 1, a = S.fan[i % 12], h = { k: 1, reach: 74, back: 2, cut: a, own: 1, vol: .45 }; q.mark = 1; snd('thrust', undefined, .75); FX.dust(P.x - F * 10, 1, 3, 18);
      const L = inFront(8, 72); smite(P.x + F * 8, P.x + F * 74, P.y - 40, P.y - 2, F, .8, q.swept || (q.swept = new Set()));
      for (const f of L) { const r = land(f, this, h); if (r !== 'hit' && r !== 'kill') continue; if (q.n % 3 !== 1 && r === 'hit') f.flash = 0; /* частые уколы не мигают белым */ if (!f.boss) f.vx = F * 26; const x = f.x - F * f.r * .4, y = P.y - 22 + Math.sin(a * RAD) * 34; slashAt(x, y, a * RAD * F, 15, 1.2, 'steel', { d: .16 }); if (steelSurface(f, r) === 'flesh') FX.gash(x, y, F, a, f.gore, .7); freeze(.016); kick(F * 1.4); q.got = 1; }
      if (q.n === q.max && q.max < 13 && I.down.heavy && P.st > 7) { q.max++; P.st -= 6; P.stLock = .5; }
    }
    if (q.n < q.max) { const r = roomTo(40); P.vx = F * Math.min(r > 6 ? 64 : 0, r / dt); return; }
    /* выпад насквозь */
    q.te ??= S.t0 + q.max * S.dt; const e = t - q.te; q.out = q.te + .46; q.dur = q.te + .7; if (e < 0) return;
    if (!q.w2 && e > .05) { q.w2 = 1; snd('glint', undefined, 1); lamp(P.x - F * 6, P.y - 24, 50, '#dff2f4', .1); }
    if (e > .13 && e < .2) { P.vx = F * Math.min(640, roomTo(38) / dt); if (Math.random() < .9) FX.dust(P.x - F * 12, 2, 6, 40); }
    if (e >= .155 && !q.end) {
      q.end = 1; snd('swing2', undefined, 1.2); snd('thrust', undefined, 1.2); const y = P.y - 23, x = P.x + F * 62, L = inFront(4, 88); slashAt(x + F * 16, y, .012 * F, 45, 2.3, 'steel', { d: .24 }); for (const s of [-1, 1]) slashAt(x + F * 10, y + s * 6, s * .05 * F, 24, .9, 'steel', { d: .2, t: -.012 }); airHoop(P.x + F * 56, y, 15, F * 22); airHoop(P.x + F * 78, y, 10, F * 34, '#f3ead0', { t: -.03 }); smite(P.x, P.x + F * 92, P.y - 44, P.y - 2, F, 2, new Set()); shake(2.6); kick(F * 7); buzz('hard');
      for (const f of L) land(f, this.last, { cut: 0, fell: true, own: 1, push: 210 }); if (L.length) { q.got = 1; const f = L[0]; duskIt(.26, .42); freeze(.085); FX.ring(f.x, y, 30, '#ffe9b0', .2); FX.spray(f.x, y, F, 0, 2.4); snd('hitBig', f.x, .7); buzz('big'); G.slow = Math.max(G.slow, .16); }
    }
  },
  last: { dmg: 33, poise: 40, w: 2.2, thrust: true, heavy: true, breaks: true, art: true, push: 200 },
  pose(t, q) {
    const S = SPFAN; q.gleam = t < S.t0 ? clamp((t - .05) / .11, 0, 1) : 0; if (t < S.t0) return sample('arPrick', t);
    if (q.te !== undefined && t >= q.te) { const e = t - q.te, p = sample('arPrickEnd', e); if (e > .15 && e < .26) p.smear = { floor: P.oy + 1, life: .06, c: arm().look }; return p; }
    const u0 = (t - S.t0) / S.dt, i = Math.floor(u0), u = u0 - i, a = S.fan[i % 12], e = u < .3 ? easeOut(u / .3) : u < .42 ? 1 : 1 - smooth((u - .42) / .58), p = mixPose(SP_BACK, SP_FORE, e); p.wa = a * (.35 + .65 * e); p.ay += a * .15 * e; p.hdy = (p.hdy || 0) + Math.abs(a) * .02; return p;
  },
  /* древко остаётся в воздухе веером */
  shot(q) { if (!q.mark || !P.tip || !P.hand) return; q.mark = 0; const x0 = P.wx(P.hand[0]), y0 = P.wy(P.hand[1]), a = Math.atan2(P.wy(P.tip[1]) - y0, P.wx(P.tip[0]) - x0); const put = (e, t, k) => putFx({ x: x0 - P.x, y: y0 - P.y, a: a + e * RAD, len: 62 * k, d: .22, t, glow: drawShaft }); put(0, 0, 1);
    /* глаз видит больше копий, чем их есть */ if (!q.end) for (const s of [-1, 1]) put(s * rnd(6, 13), -rnd(.01, .05), rnd(.84, 1.02)); },
};
/* послеобраз копья: древко тает, острие светится дольше */
function drawShaft(q, u, SX, SY) {
  const x = SX(P.x + q.x), y = SY(P.y + q.y), c = Math.cos(q.a), s = Math.sin(q.a), n0 = 16; for (let i = n0; i < q.len; i++) { const v = i / q.len, tip = v > .8; if (!tip && hash2(i, q.len | 0, 7) < u * 1.2 - .1) continue; g.globalAlpha = (tip ? .9 * (1 - u * u) : (.1 + .34 * (i - n0) / q.len) * (1 - u)); g.fillStyle = tip ? '#eef8f6' : v > .5 ? '#cfd2bc' : '#a08c62'; const w = tip ? Math.max(1, Math.round(3.2 * Math.sin((1 - v) / .2 * 2.3 + .5))) : 1; g.fillRect(Math.round(x + c * i), Math.round(y + s * i - (w >> 1)), 1, w); }
}

/* ---------- секира: медвежий кувырок ---------- */
/* Присел, рыкнул и пошёл через голову: секира чертит полный круг и с размаху входит в землю. Удар рвёт землю в обе стороны, спереди остаются следы когтей */
const BEAR = { t0: .24, vy: 278, vx: 196, spin: .5 };
ANIM.arBear = [[0, A_IDLE], K(.13, { ln: 14, hx: -3, hy: 8, hdx: 2, hdy: 3, tw: -.7, ax: -5, ay: 11, ab: 6, wa: 158, two: 1, f1x: 9, f2x: -9, nod: 8 }, easeOut), K(.24, { ln: 18, hx: -4, hy: 10.4, hdx: 2, hdy: 4, tw: -1, ax: -8, ay: 11, ab: 6, wa: 172, two: 1, f1x: 9, f2x: -10, nod: 12 })];
const BR_UP = pose({ ln: -4, hx: 1, hy: -1, tw: -.4, ax: 3, ay: -14, ab: 5, wa: -96, two: 1, f1x: 5, f1y: -2, f1p: -.6, f2x: -8, f2y: 1, f2p: -1.1, nod: -8 }), BR_TOP = pose({ ln: 12, hy: 3, sy: 2, hdx: 3, hdy: 4, ax: 9, ay: -9, ab: 4, wa: -60, two: 1, f1x: 10, f1y: -8, f1p: .2, f2x: 5, f2y: -6 }), BR_DN = pose({ ln: 5, hx: 3, hy: 1, tw: -.6, hdx: 2, ax: 6, ay: -13, ab: 4, wa: -92, two: 1, f1x: 13, f1y: -4, f1p: .3, f2x: -5, f2y: -5, f2p: -.6 });
ANIM.arBearHit = [K(0, { ln: 15, hx: 8, hy: 7, tw: 1, hdx: 2, hdy: 2, ax: 16, ay: 8, ab: 2, wa: 34, two: 1, f1x: 18, f2x: -12, f2p: -.6 }), K(.045, { ln: 21, hx: 10, hy: 11, tw: 1, hdx: 2, hdy: 4, ax: 15, ay: 14, ab: 3, wa: 52, two: 1, f1x: 19, f2x: -14, f2p: -.6 }, easeOut), K(.34, { ln: 19, hx: 9, hy: 9.6, tw: 1, hdx: 2, hdy: 3, ax: 15, ay: 13, ab: 3, wa: 50, two: 1, f1x: 18, f2x: -13, f2p: -.5 }), K(.5, { ln: 8, hx: 5, hy: 5, tw: .2, ax: 9, ay: 6, ab: 4, wa: 8, two: 1, f1x: 15, f2x: -9 }), [.72, A_IDLE]];
ARTS.axe = {
  name: 'Медвежий кувырок', what: 'Прыжок через голову. Земля лопается, всех сбивает с ног.', st: 26, dur: 9, out: 9, next: 'atk2', dmg: 52, poise: 64, w: 2.4, heavy: true, breaks: true, big: true, art: true, light: '#ffb060',
  firm: [.12, 9], thru: [.2, 9],
  go(t, dt, dir, q) {
    const B = BEAR, F = P.face;
    if (t < B.t0) { P.vx *= Math.exp(-14 * dt); if (Math.abs(dir) > .5 && t < .16) P.face = Math.sign(dir); if (!q.gr && t > .07) { q.gr = 1; snd('bearArt'); shake(.8); } if (Math.random() < dt * 50) gather(P.x - F * 12, P.y - 4, 26, 1, C.dust, .2, { glow: false, k: .4 }); return; }
    if (!q.up) { q.up = 1; q.x0 = P.x; P.air = true; P.vy = -B.vy; P.vx = F * B.vx; P.lag = 0; snd('jump'); snd('swing2', undefined, 1.3); FX.dust(P.x - F * 6, 12, 10, 70); FX.stone(P.x, P.y, 4, 70); kick(-F * 3, 3); trail3(.6, 'ember', 3, .22, .4); }
    if (!q.dn) {
      P.vx = lerp(P.vx, F * (B.vx + (dir * F > .3 ? 26 : dir * F < -.3 ? -96 : 0)), 1 - Math.exp(-7 * dt));
      /* секира задевает и в полёте */ if (t - B.t0 > .08) for (const f of inFront(-20, 40, 70, 20)) if (!q.seen.has(f)) { q.seen.add(f); land(f, this, { k: .3, w: 1.6, cut: -60, own: 1 }); slashAt(f.x, f.y - (f.mid || 22), -1.1 * F, 24, 1.8, 'ember'); freeze(.03); }
      if (P.air || q.t2) return; q.dn = t; q.t2 = 1; P.vx = F * 40; P.trail3 = null; const x = P.x + F * 40, y = P.y; q.dur = t + .7; q.out = t + .42;
      snd('slam', undefined, 1); snd('crunch', undefined, 1); snd('rumble', x, .5); shake(6); kick(F * 3, 7); buzz('big'); FX.ring(x, y - 1, 66, '#ffdc9a', .3, .2); FX.ring(x, y - 1, 40, '#fff3cf', .2, .2); lamp(x, y - 8, 120, '#ffb050', .3); duskIt(.3, .4);
      crackAt(x, y, 42, 7); FX.stone(x, y, 14, 170); for (const s of [-1, 1]) for (let i = 1; i < 4; i++) later(i * .03, () => FX.dust(x + s * i * 18, 4, 9, 44));
      smite(x - 36, x + 36, y - 44, y + 4, F, 2.4, new Set()); let n = 0;
      for (const f of G.foes) if (foeAlive(f) && !f.fly && level(f.y, f.boss ? 60 : 26) && Math.abs(f.x - x) < 56 + f.r) { const s = Math.sign(f.x - P.x) || F, near = Math.abs(f.x - x) < 26 + f.r; land(f, this, { k: near ? 1 : .6, w: near ? 2.4 : 1.8, side: s * F, cut: -50, fell: true, own: 1 }); n++; }
      if (n) { q.got = 1; freeze(.12); snd('hitBig', x, 1); }
      /* три когтя */ for (let i = 0; i < 3; i++) slashAt(x + F * (i * 11 - 8), y - 24 - (i === 1 ? 4 : 0), 1.12 * F, 27 + (i === 1 ? 5 : 0), 2.5, 'ember', { t: -.03 - i * .02, d: .36 }); return;
    }
    P.vx *= Math.exp(-10 * dt); if (t > q.dn + .36 && !q.pull) { q.pull = 1; FX.stone(P.x + F * 36, P.y, 5, 60); FX.dust(P.x + F * 34, 3, 5, 26); snd('stone', undefined, .5); }
  },
  pose(t, q) {
    const B = BEAR; if (t < B.t0) { const p = sample('arBear', t); if (t > .1) p.hx += Math.sin(t * 150) * .35; return p; }
    if (q.dn) { const p = sample('arBearHit', t - q.dn); if (t - q.dn < .08) p.smear = { floor: P.oy + 1, life: .14, c: arm().look }; return p; }
    const u = clamp((t - B.t0) / B.spin, 0, 1), a = smooth(u * 4), b = smooth((u - .74) / .26), p = mixPose(mixPose(BR_UP, BR_TOP, a), BR_DN, b); p.rot = 372 * lerp(u, smooth(u), .45) * (1 - .032 * b); p.pivot = 13; p.tuck = u > .12 && u < .9; p.smear = { floor: P.oy + 60, life: .16, c: arm().look }; return p;
  },
  off() { if (P.air && P.vy < -160) P.vy = -160; },
};
SFX.bearArt = (v, p, a) => { a.o({ w: 'sawtooth', f: 92, f2: 58, d: .42, a: .05, v: .42 * v, lp: 620, trem: 26, pan: p, echo: .3 }); a.o({ w: 'sawtooth', f: 97, f2: 63, d: .38, a: .06, v: .3 * v, lp: 480, trem: 31, pan: p }); a.n({ f: 380, f2: 240, d: .36, a: .05, v: .34 * v, q: 1.6, pan: p }); }; VARY.bearArt = .07; LOUD.bearArt = 1.7;

/* ---------- угольный клинок: дыхание углей ---------- */
/* Провёл клинком по щиту, высек искру и выдохнул пламя: оно идёт с лезвия, лижет землю и загибается вверх. Ни одного кадра заранее: огонь считается каждый миг */
const BREATH = { t0: .27, t1: 1, len: 128, w: 156, h: 92, v: 330 }, breathBuf = new Buf(BREATH.w, BREATH.h), breathCv = document.createElement('canvas');
/* языки, как у всякого огня в игре, только стелются по ходу клинка: вбок от оси, длина, толщина, частота, сдвиг */
const TONGUES = [[-.1, 1, 1, 1.5, .1], [-.62, .9, .74, 2.1, .55], [.46, .84, .7, 1.8, .3], [-1.12, .74, .56, 2.7, .8], [.86, .62, .46, 2.4, .05]];
function paintBreath(b, t, far, tail, k, pal = Fire.pal) {
  const { w, h } = b, D = b.clear().d, base = h - 30, C = [], R = [], E = [], n = TONGUES.length, wave = (m, p) => Math.sin(TAU * (t * m + p)), top = new Float32Array(w).fill(1e9);
  for (let x = Math.max(0, tail - 4) | 0; x < w && x < far + 6; x++) {
    const u = x / BREATH.len, lo = tail > 0 ? clamp((x - tail) / 34, 0, 1) : 1; let any = 0, y0 = h, y1 = 0;
    for (let i = 0; i < n; i++) { const [off, l, r, m, p] = TONGUES[i], L = far * l * (1 + .1 * wave(m * .8, p) + .06 * wave(m * 2.3, p * 2)), s = x / L; R[i] = 0; if (s >= 1) continue; any = 1; C[i] = base + off * 23 * Math.pow(u, .85) - u * u * 14 + Math.sin(u * 7.5 - t * 17 * (.8 + m * .1) + p * TAU) * (.4 + 5.4 * u) * (.5 + Math.abs(off) * .6); R[i] = r * k * (2.2 + 17 * Math.pow(u, .8)) * Math.pow(1 - s, .42) * (.8 + .2 * Math.sin(x * .19 - t * 29 + i * 2)) * Math.sqrt(lo); E[i] = 1.16 - s * .56 - Math.abs(off) * .2 - u * .2; if (R[i] > .4) { y0 = Math.min(y0, C[i] - R[i]); y1 = Math.max(y1, C[i] + R[i]); } }
    if (!any || y1 <= y0) continue; top[x] = y0; for (let y = Math.max(0, y0 | 0); y <= y1 && y < h; y++) { let f = 0; for (let i = 0; i < n; i++) if (R[i] > .4) { const d = Math.abs(y + .5 - C[i]) / R[i], e = (1 - Math.pow(d, 1.5)) * E[i]; if (e > f) f = e; } if (f > 0) D[y * w + x] = pal[f > .98 ? 5 : f > .84 ? 4 : f > .62 ? 3 : f > .36 ? 2 : f > .15 ? 1 : 0]; }
  }
  /* с верхнего края рвутся вверх язычки и бегут вместе с потоком */
  for (let j = 0; j < 8; j++) { const q = (t * 1.5 + j / 8) % 1, x = q * far * 1.02, H = (8 + 24 * q) * Math.sin(Math.PI * Math.min(1, .12 + q * .95)) * (.72 + .28 * wave(3.1, j * .37)) * k, y = top[Math.min(w - 1, x | 0)] + 5; if (x < tail + 8 || H < 3 || y > h) continue; for (let i = 0; i < H; i++) { const s = i / H, r = (1.8 + 4.6 * q) * Math.pow(1 - s, .75), cx = x + i * .5 + Math.sin(i * .34 - t * 19 + j) * 1.5; for (let a = Math.ceil(cx - r); a <= cx + r; a++) if (a >= 0 && a < w && y - i >= 0) { const e = (1 - Math.abs(a - cx) / (r + .3)) * (1 - s * .8); D[(y - i | 0) * w + a] = pal[e > .66 ? 3 : e > .34 ? 2 : e > .14 ? 1 : 0]; } } }
  /* лоскуты, оторвавшиеся на конце */
  for (let j = 0; j < 5; j++) { const q = (t * 2.1 + j / 5) % 1, x = far * (.86 + q * .3) + 3, y = base - Math.pow(x / BREATH.len, 2) * 17 + (hash2(j, 3, 5) - .6) * 38 * (.6 + q * .6), r = (1 - q) * 3.4 * k; if (r > .7 && x > tail) { b.capsule(x - r, y + r * .3, r * .8, x + r * 1.6, y - r * .5, r * .4, pal[q > .5 ? 0 : 1]); if (q < .4) b.capsule(x - r * .4, y, r * .4, x + r * .6, y - r * .2, r * .2, pal[3]); } }
  return b;
}
ANIM.arBreath = [[0, P_IDLE], K(.09, { ln: -3, hx: -2, hy: 3.4, tw: -.6, ax: -3, ay: 2, ab: 6, wa: -14, bx: 13, by: 3, bb: 3, sf: .8, f1x: 8, f2x: -9, nod: 2 }, easeOut), K(.13, { ln: -4, hx: -2, hy: 4, tw: -.4, ax: 1, ay: 1, ab: 6, wa: -22, bx: 13, by: 2, bb: 3, sf: .8, f1x: 9, f2x: -9, nod: 2 }), K(.21, { ln: -8, hx: -4, hy: 4.6, tw: -1, hdx: -1, ax: -11, ay: -3, ab: 6, wa: -36, bx: 12, by: 5, bb: 4, sf: .7, f1x: 9, f1y: -3, f2x: -11, nod: -8 }, easeOut), K(.275, { ln: 12, hx: 5, hy: 6.4, tw: 1, hdx: 3, ax: 17, ay: 3, ab: 2, wa: 6, bx: -11, by: 5, bb: 4, f1x: 17, f2x: -15, f2p: -.6, nod: -4 }, whip), K(.6, { ln: 9, hx: 3, hy: 6, tw: 1, hdx: 3, ax: 17, ay: 1, ab: 2, wa: -4, bx: -12, by: 6, bb: 4, f1x: 17, f2x: -15, f2p: -.5, nod: -6 }), K(1, { ln: 6, hx: 2, hy: 5.4, tw: 1, hdx: 2, ax: 16, ay: -2, ab: 2, wa: -13, bx: -11, by: 6, bb: 4, f1x: 17, f2x: -14, f2p: -.5, nod: -7 }), K(1.1, { ln: 4, hx: 2, hy: 4, tw: .6, ax: 13, ay: 6, ab: 4, wa: 16, bx: -4, by: 7, f1x: 14, f2x: -10 }), [1.34, P_IDLE]];
ARTS.brand = {
  element: 'fire',
  name: 'Дыхание углей', what: 'Пламя срывается с клинка. Щит от него не спасёт.', st: 20, dur: 1.34, out: 1.12, next: 'atk2', dmg: 8, poise: 9, w: 1, cut: -10, art: true, over: true, burns: 2.6, light: '#ff9a40', firm: [.2, 1.05],
  go(t, dt, dir, q) {
    const B = BREATH, F = P.face; P.vx *= Math.exp(-12 * dt); if (Math.abs(dir) > .5 && t < .12) P.face = Math.sign(dir);
    /* искры бегут по лезвию, пока оно идёт по щиту */
    if (t > .1 && t < .2) { if (!q.sk) { q.sk = 1; snd('scrapeArt'); } const x = P.x + F * lerp(12, 20, (t - .1) / .1), y = P.y - 27 - (t - .1) * 60; for (let i = 0; i < 2; i++) part(x, y, -F * rnd(20, 130), rnd(-110, 10), rnd(.12, .34), pick(C.spark), { glow: true, g: 420 }); addLight(x, y, 40, '#ffd08a', .9, .3); }
    if (t < B.t0 || t > B.t1 + .3) { q.fl = null; return; }
    if (!q.go) { q.go = 1; snd('breathArt'); shake(1.6); kick(-F * 4); buzz('hard'); P.burn = Math.max(P.burn, 9); }
    const s = t - B.t0, far = Math.min(B.len, 14 + s * B.v), tail = Math.max(0, (t - B.t1) * 460), y = P.y - 24, x0 = P.x + F * 30; q.fl = { far, tail, x: x0, y, F }; if (t < B.t1) { P.vx -= F * 26 * dt; if (!G.calm && Math.random() < dt * 14) shake(.7); }
    for (const [d, r, a] of [[14, 46, .6], [54, 70, .8], [96, 80, .7]]) if (d < far && d > tail) addLight(x0 + F * d, y - d * .06, r, '#f07428', a * (.86 + Math.sin(t * 41 + d) * .14), .1);
    if (Math.random() < dt * 60) { const d = rnd(30, far); part(x0 + F * d, y + rnd(-14, 12), F * rnd(40, 150), rnd(-70, -10), rnd(.3, .8), pick(C.ember), { glow: true, g: -40, drag: 1.4, floor: false }); }
    if (far > 70 && Math.random() < dt * 16) part(x0 + F * rnd(70, far), y - rnd(14, 30), F * rnd(10, 40), rnd(-46, -20), rnd(.5, 1.1), pick(['#1c1a16', '#2a2620'].map(hex)), { g: -12, drag: 1, s: 2, floor: false });
    /* касания волнами */
    if (t >= B.t0 + .06 + q.n * .115 && t < B.t1 + .02) {
      q.n++; const L = inFront(16, far + 26, 56, 10); smite(x0, x0 + F * far, y - 24, P.y - 2, F, .9, q.swept || (q.swept = new Set()), { fire: true });
      for (const f of L) { const r = land(f, this, { shot: true, cut: -8, own: 1, vol: .3 }); if (r !== 'hit' && r !== 'kill') continue; if (r === 'hit') f.flash = 0; if (!f.boss && !f.heavyBody) f.vx = F * 46; q.got = 1; FX.embers(f.x, f.y - (f.mid || 22), 5, 60); snd('sizzle', f.x, .25); }
      if (L.length) kick(F * 1.2);
    }
    /* земля под пламенем занимается */ if (!q.pt && s > .5) { q.pt = 1; for (const d of [66, 98]) { const x = P.x + F * d; if (!nearPit(x) && !(DEEP && walled(P.x, x, P.y))) putFx({ x, y: floorY(x), d: 1.5, seed: d, front(q, u, SX, SY, X, Y) { fireSm.put(X(q.x), Y(q.y) + 2, q.seed, Math.min(1, u * 8) * (1 - smooth((u - .5) / .5))); addLight(q.x, q.y - 8, 50, '#ff8a3a', 1 - u, .2); } }); } }
  },
  pose(t, q) { const p = sample('arBreath', t); if (t > BREATH.t0 && t < BREATH.t1) { const s = Math.sin(t * 120) * .35; p.hx += s; p.ax += s; } if (t > .2 && t < .3) p.smear = { floor: P.oy + 1, life: .1, c: 'fire' }; return p; },
  /* пламя рисуется от клинка, после самого героя */
  shot(q) { q.at = P.hand && P.tip ? [P.wx(lerp(P.hand[0], P.tip[0], .7)), P.wy(lerp(P.hand[1], P.tip[1], .7))] : null; if (q.fl && !q.fire) { q.fire = 1; putFx({ d: 1.4, q, glow: drawBreath }); } },
};
function drawBreath(o, u, SX, SY) {
  const q = o.q, f = q.fl; if (!f || !q.at || P.art !== q) return; const b = paintBreath(breathBuf, G.ft, f.far, f.tail, 1 - .5 * clamp(f.tail / 90, 0, 1)); b.canvas(breathCv); const x = SX(q.at[0]), y = SY(q.at[1]) - (BREATH.h - 30); g.save(); g.translate(x, y); g.scale(f.F, 1); g.drawImage(breathCv, -2, 0); g.restore();
}
Object.assign(SFX, {
  scrapeArt: (v, p, a) => { a.n({ f: 2600, f2: 5200, d: .16, a: .02, v: .34 * v, q: 3, pan: p }); a.o({ w: 'sawtooth', f: 820, f2: 1500, d: .13, a: .02, v: .05 * v, lp: 3600, pan: p }); },
  breathArt: (v, p, a) => { a.n({ f: 300, f2: 900, ft: .3, d: .95, a: .07, v: .62 * v, q: .6, pan: p }); a.n({ type: 'lowpass', f: 210, d: 1, a: .06, v: .6 * v, pan: p }); a.n({ f: 1700, f2: 1100, d: .8, a: .1, v: .16 * v, q: .8, pan: p }); for (let i = 0; i < 7; i++) a.n({ f: 1200 + Math.random() * 1600, d: .03, v: .2 * v, dl: .1 + Math.random() * .75, pan: p }); },
});
LOUD.scrapeArt = 2.2; LOUD.breathArt = 1.5;
