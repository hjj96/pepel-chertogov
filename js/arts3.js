'use strict';
/* Приёмы: кистень надсмотрщика, молот Брокка, гарпун китобоя. */

/* ---------- кистень: карусель ---------- */
/* Рука над головой, цепь вытянулась, и шар ходит вокруг всего тела — три круга, быстрее и быстрее. Стрелы отлетают от него. Потом он падает вперёд вместе со всем разгоном */
const WHEEL = { t0: .17, t1: 1.08, hit: 1.235, turns: 3 };
const WHL = pose({ ln: 0, hx: 0, hy: 2.4, hdy: -1, tw: 0, ax: 2, ay: -18, ab: -4, wa: -90, bx: 9, by: 5, bb: 4, sf: .7, f1x: 8, f2x: -8, nod: -4 });
ANIM.arWheel = [[0, FL_IDLE], K(.08, { ln: 8, hx: -2, hy: 5, tw: -.8, ax: -8, ay: 10, ab: 5, wa: 150, bx: 11, by: 6, f1x: 9, f2x: -8 }, easeOut), K(.17, { ...WHL, ln: -3, tw: -.3 })];
ANIM.arWheelEnd = [[0, WHL], K(.055, { ln: -12, hx: -3, hy: 1.4, tw: -1, hdx: -1, hdy: -1, ax: -9, ay: -17, ab: -5, wa: -178, bx: 14, by: 0, sf: .8, f1x: 12, f1y: -9, f1p: .3, f2x: -9, f2p: -.5 }, easeOut), K(.14, { ln: 19, hx: 11, hy: 7.4, tw: 1, hdx: 2, hdy: 2, ax: 19, ay: 6, ab: 2, wa: 14, bx: -11, by: 5, f1x: 22, f2x: -14, f2p: -.8 }, whip), K(.2, { ln: 21, hx: 11, hy: 8.6, tw: 1, hdx: 2, hdy: 3, ax: 18, ay: 9, ab: 2, wa: 24, bx: -11, by: 6, f1x: 22, f2x: -14, f2p: -.7 }, easeOut), K(.36, { ln: 18, hx: 10, hy: 7.6, tw: 1, hdx: 2, hdy: 2, ax: 17, ay: 8, ab: 3, wa: 22, bx: -9, by: 7, f1x: 21, f2x: -13, f2p: -.6 }), [.62, FL_IDLE]];
ARTS.flail = {
  name: 'Карусель', what: 'Шар кружит вокруг тебя, стрелы отлетают. Иди вперёд.', st: 26, dur: 1.72, out: 1.5, next: 'atk1', dmg: 9, poise: 13, w: 1.3, cut: 4, blunt: true, art: true, over: true, light: '#ffcf8a', firm: [.12, 1.3],
  go(t, dt, dir, q) {
    const Q = WHEEL, F = P.face, W = q.wheel || (q.wheel = { w: Math.PI * .5, m: 0, k: 0 }); if (Math.abs(dir) > .5 && t < .12) P.face = Math.sign(dir);
    if (t < Q.t1) {
      const u = clamp((t - Q.t0) / (Q.t1 - Q.t0), 0, 1), v = TAU * (2 + 2.9 * u); W.w += dt * v; W.m = smooth(t / .12); W.k = smooth((t - .05) / .22); P.vx = lerp(P.vx, t > Q.t0 ? dir * 66 : 0, 1 - Math.exp(-9 * dt)); const c = Math.floor(W.w / TAU + .25); if (c !== q.c) { q.c = c; snd('whirlS', undefined, .7 + u * .5); snd('swing2', undefined, .5 + u * .4); if (t > .1) shake(.8); }
      if (!q.halo && t > .1) q.halo = putFx({ d: 9, q, back: haloBack, glow: haloFront, step(o) { if (P.art !== q || W.pin) o.gone = true; } });
      if (t < Q.t0 || !P.rope) return; const B = P.rope[P.rope.length - 1], y0 = P.y - 32; q.last ??= new Map(); if (Math.random() < .5) FX.dust(P.x + rnd(-46, 46), 1, 4, 24);
      /* стрелы и копья отлетают */ for (const a of G.shots) if (!a.dead && !a.stuck && !a.back && Math.abs(a.x - P.x) < 60 && Math.abs(a.y - y0) < 36) { a.dead = true; FX.sparks(a.x, a.y, Math.sign(a.x - P.x) || 1, 12); FX.ring(a.x, a.y, 14, '#fff3c4', .14); snd('clang', a.x, .7); q.got = 1; }
      smite(B.x - 6, B.x + 6, B.y - 10, B.y + 12, Math.sign(B.x - P.x) || F, 1.3, q.swept || (q.swept = new Set()));
      for (const f of G.foes) { if (!foeAlive(f) || Math.abs(f.x - B.x) > 13 + f.r || !level(f.y, f.boss ? 90 : 34) || G.t - (q.last.get(f) ?? -9) < .17) continue; q.last.set(f, G.t); const s = (Math.sign(f.x - P.x) || F) * F, r = land(f, this, { side: s, k: f.boss ? 1.3 : 1, own: 1, vol: .7, push: 90 }); if (r === 'hit' || r === 'kill') { q.got = 1; FX.sparks(B.x, f.y - 26, s * F, 5); freeze(.026); kick(s * F * 2); if (r === 'hit') f.flash *= .5; } }
      return;
    }
    if (!q.dn) { q.dn = 1; snd('swing2', undefined, 1.3); P.vx = F * 150; } P.vx *= Math.exp(-(t < Q.hit ? 3 : 13) * dt); if (t < Q.hit - .1) { W.w += dt * TAU * 3; return; }
    const x = P.x + F * 60, y = floorY(x, P.y - 6); if (Math.abs(y - P.y) < 24 && !q.free) W.pin = q.pin || (t >= Q.hit - .04 ? [x, y - 5] : [P.x + F * lerp(10, 58, clamp((t - Q.hit + .1) / .06, 0, 1)), P.y - lerp(70, 12, clamp((t - Q.hit + .1) / .06, 0, 1))]);
    if (t >= Q.hit && !q.slam) {
      q.slam = 1; q.pin = [x, y - 4]; W.pin = q.pin; snd('slam', x, .9); snd('crunch', x, .9); snd('clang', x, .5); shake(5); kick(F * 3, 6); buzz('big'); FX.ring(x, y - 1, 56, '#ffdc9a', .28, .2); FX.ring(x, y - 1, 32, '#fff3cf', .18, .2); lamp(x, y - 8, 100, '#ffb050', .24); duskIt(.26, .34); crackAt(x, y, 34, 6); FX.stone(x, y, 12, 160); FX.sparks(x, y - 4, F, 14); for (const s of [-1, 1]) for (let i = 1; i < 3; i++) later(i * .03, () => FX.dust(x + s * i * 17, 4, 8, 40)); smite(x - 26, x + 26, y - 44, y + 4, F, 2.3, new Set()); let n = 0;
      for (const f of G.foes) if (foeAlive(f) && !f.fly && level(f.y, f.boss ? 60 : 26) && Math.abs(f.x - x) < 44 + f.r) { land(f, this.last, { side: (Math.sign(f.x - P.x) || F) * F, fell: true, own: 1, k: Math.abs(f.x - x) < 24 + f.r ? 1 : .6 }); n++; } if (n) { q.got = 1; freeze(.1); snd('hitBig', x, .9); }
    }
    if (t > Q.hit + .24) { q.free = 1; W.pin = null; W.m = 0; W.k = Math.max(0, W.k - dt * 5); }
  },
  last: { dmg: 33, poise: 52, w: 2.3, cut: 70, heavy: true, breaks: true, big: true, blunt: true, over: true, art: true },
  pose(t, q) {
    const Q = WHEEL, W = q.wheel; if (t < Q.t0 || !W) return sample('arWheel', t); if (t >= Q.t1) { const e = t - Q.t1; return sample('arWheelEnd', e); }
    const c = Math.cos(W.w), s = Math.sin(W.w), k = smooth((t - .1) / .12), p = Object.assign({}, WHL); p.wa = -90 + c * 58 * k; p.ax += c * 3.4 * k; p.ay += -s * 1.4; p.ln = -c * 7 * k + 2; p.hx = -c * 2.4 * k; p.tw = clamp(s * .8, -1, 1); p.hdx = -c * .8; p.bx += s * 4; p.by -= Math.abs(c) * 2; p.wback = s < -.35; if (Math.abs(P.vx) > 12) gait(p, P.ph, P.vx, 1, { sa: 0, sb: 0 }); else { p.f1p = c > .6 ? -.2 : 0; p.f2p = c < -.6 ? -.3 : 0; } return p;
  },
};

/* светлый обод карусели: дальняя половина за спиной, ближняя перед героем */
function ringLight(o, SX, SY, near) {
  const W = o.q.wheel, F = P.face, R = 50 * W.k, n = 64, x = SX(P.x), y = SY(P.y - 34), full = clamp((W.w - 1.6) / 9, .35, 1); if (R < 8) return; for (let i = 0; i < n * full; i++) { const a = W.w - i * .085, s = Math.sin(a); if (s > 0 !== near) continue; const v = i / n; g.globalAlpha = (near ? .62 : .3) * Math.pow(1 - v / full, 1.2) * W.m; g.fillStyle = v < .16 ? '#fff3cf' : v < .45 ? '#e8b45c' : '#8a5a2a'; const h = v < .2 ? 2 : 1; g.fillRect(Math.round(x + F * Math.cos(a) * R), Math.round(y + s * 9), v < .3 ? 3 : 2, h); }
}
const haloBack = (o, u, SX, SY) => ringLight(o, SX, SY, false), haloFront = (o, u, SX, SY) => ringLight(o, SX, SY, true);

/* ---------- молот Брокка: три удара по наковальне ---------- */
/* Из искр встаёт наковальня света, и герой куёт на ней: раз, два, три. Нажми «Сильный» или «Удар» ровно в такт, и удар выйдет вдвое громче. На третьем наковальня лопается, и земля идёт волной в обе стороны */
const BEAT3 = { beat: [.5, 1.06, 1.68], win: .14, at: 58 };
const ANVIL = Buf.art(['..aaaaaaaaaaaaaaaaaaaaaaaaaa......', 'aabbbbbbbbbbbbbbbbbbbbbbbbbbbbaaa..', '.abbccccccccccccccccccccccccbbbbbba', '..aabbccccccccccccccccccccbbbaaaa..', '....aabbbccccccccccccccbbaa........', '.......aabbccccccccbbaa............', '.........abccccccccba..............', '.........abccccccccba..............', '........abbccccccccbba.............', '......aabbccccccccccbbaa...........', '....aabbbccccccccccccbbbaa.........', '....abbbbbbbbbbbbbbbbbbbba.........'], { a: hex('#ffffff'), b: hex('#9a9a9a'), c: hex('#3c3c3c') });
const anvilArt = k => made0('artanvil' + k, () => { const R = [['#ffb45a', '#a8461a', '#3a1408'], ['#ffd98a', '#d8641e', '#5a200c'], ['#fff6d8', '#ffb04a', '#a8441a']][k].map(hex), q = new Buf(ANVIL.w, ANVIL.h); for (let i = 0; i < q.d.length; i++) { const c = ANVIL.d[i] & 255; q.d[i] = !ANVIL.d[i] ? 0 : c > 200 ? R[0] : c > 100 ? R[1] : R[2]; } return q.canvas(); });
ANIM.arForge = [[0, ML_IDLE], K(.2, { ln: -8, hx: -3, hy: 1.6, tw: -.8, ax: -5, ay: -13, ab: -5, wa: -160, two: 1, f1x: 7, f1y: -2, f2x: -8 }, easeOut), K(.38, { ln: -14, hx: -5, hy: .4, tw: -1, hdx: -2, hdy: -.8, ax: -8, ay: -17, ab: -5, wa: -208, two: 1, f1x: 10, f1y: -10, f1p: .3, f2x: -9, f2p: -.5, nod: -6 }, easeOut), K(.5, { ln: 14, hx: 7, hy: 6, tw: 1, hdx: 2, hdy: 2, ax: 14, ay: 9, ab: 3, wa: -4, two: 1, f1x: 17, f2x: -11, f2p: -.7, nod: 6 }, whip)];
/* отскок и новый замах: молот поднимается сам, как от настоящей наковальни */
ANIM.arForge2 = [K(0, { ln: 14, hx: 7, hy: 6, tw: 1, hdx: 2, hdy: 2, ax: 14, ay: 9, ab: 3, wa: -4, two: 1, f1x: 17, f2x: -11, f2p: -.7, nod: 6 }), K(.07, { ln: 10, hx: 6, hy: 4.6, tw: .9, hdx: 1, hdy: 1, ax: 13, ay: 2, ab: 4, wa: -30, two: 1, f1x: 17, f2x: -11, f2p: -.5, nod: 2 }, easeOut), K(.14, { ln: 11, hx: 6, hy: 5, tw: .8, hdx: 1, hdy: 1, ax: 13, ay: 4, ab: 4, wa: -20, two: 1, f1x: 17, f2x: -11, f2p: -.4 }), K(.34, { ln: -8, hx: 0, hy: 2, tw: -.8, hdx: -1, ax: -4, ay: -15, ab: -5, wa: -172, two: 1, f1x: 14, f1y: -3, f2x: -10 }, easeOut), K(.44, { ln: -14, hx: -2, hy: 0, tw: -1, hdx: -2, hdy: -.8, ax: -8, ay: -17, ab: -5, wa: -210, two: 1, f1x: 14, f1y: -10, f1p: .3, f2x: -10, f2p: -.6, nod: -8 }, easeOut), K(.56, { ln: 15, hx: 8, hy: 6.6, tw: 1, hdx: 2, hdy: 2, ax: 14, ay: 9, ab: 3, wa: -4, two: 1, f1x: 18, f2x: -12, f2p: -.7, nod: 6 }, whip)];
ANIM.arForgeEnd = [K(0, { ln: 17, hx: 8, hy: 7.4, tw: 1, hdx: 2, hdy: 3, ax: 14, ay: 12, ab: 3, wa: 8, two: 1, f1x: 18, f2x: -12, f2p: -.7, nod: 8 }), K(.06, { ln: 14, hx: 7, hy: 6, tw: 1, hdx: 2, hdy: 2, ax: 13, ay: 7, ab: 4, wa: -7, two: 1, f1x: 18, f2x: -12, f2p: -.6 }, easeOut), K(.14, { ln: 17, hx: 8, hy: 7.4, tw: 1, hdx: 2, hdy: 3, ax: 14, ay: 12, ab: 3, wa: 8, two: 1, f1x: 18, f2x: -12, f2p: -.6, nod: 8 }), K(.42, { ln: 15, hx: 7, hy: 6.6, tw: .9, hdx: 1, hdy: 2, ax: 13, ay: 12, ab: 3, wa: 8, two: 1, f1x: 17, f2x: -11, f2p: -.5, nod: 4 }), [.8, ML_IDLE]];
ARTS.maul = {
  name: 'Кузнечный лад', what: 'Жми «Сильный» в такт ударам, и под третьим вздрогнет вся земля.', st: 30, dur: 2.5, out: 2.12, next: 'atk1', dmg: 24, poise: 36, w: 2, cut: 72, heavy: true, breaks: true, big: true, blunt: true, art: true, light: '#ffc46a', firm: [.1, 1.9],
  go(t, dt, dir, q) {
    const R = BEAT3, F = P.face, i = q.n, b = R.beat[i], x = P.x + F * R.at, y = floorY(x, P.y - 8); P.vx *= Math.exp(-14 * dt); if (Math.abs(dir) > .5 && t < .14) P.face = Math.sign(dir); if (!q.good) q.good = [];
    if (i > 0 && i < 3 && I.has('roll') && P.st > 0) { I.take('roll'); dodge(dir); return; }
    if (!q.av && t > .16) { q.av = putFx({ d: 9, q, x, y, F, k: 0, hot: 0, glow: drawAnvil, step(o) { if (P.art !== q && !o.end) { o.end = 1; o.d = o.t + .2; o.fade = o.t; } } }); snd('ting', x, .6); } if (t > .16 && t < .44 && Math.random() < dt * 70) gather(x, y - 7, 34, 1, C.ember, .26, { k: .8 });
    /* такт виден: кольцо сходится к наковальне к самому удару */
    if (i < 3 && b - t < .36 && b - t > 0 && q.ringed !== i) { q.ringed = i; const T = b - t; putFx({ d: T, x, y: y - 11, glow(o, u, SX, SY) { const r = 5 + (1 - o.t / T) * 34, n = Math.ceil(r * 5), X = SX(o.x), Y = SY(o.y); g.globalAlpha = .25 + u * .7; g.fillStyle = u > .62 ? '#fff0c0' : '#ffb450'; for (let j = 0; j < n; j++) { const a = j / n * TAU; g.fillRect(Math.round(X + Math.cos(a) * r), Math.round(Y + Math.sin(a) * r * .5), 1, 1); } } }); }
    /* нажал: в такт или мимо */
    if ((I.has('heavy') || I.has('light')) && t > .3 && i <= 3) { I.take('heavy'); I.take('light'); const j = i < 3 && Math.abs(R.beat[i] - t) <= R.win ? i : i > 0 && t - R.beat[i - 1] <= R.win && !q.good[i - 1] ? i - 1 : -1; if (j < 0) { if (i < 3 && q.good[i] === undefined) { q.good[i] = false; snd('tapStone', undefined, .6); } } else if (q.good[j] !== false) { q.good[j] = true; if (j < i) this.ring(q, j, x, y); } }
    if (i < 3 && t >= b) {
      q.n++; const k = [1, 1.15, 1.75][i], last = i === 2; snd('slam', x, .5 + i * .25); snd('bong', x, [.3, .4, .75][i]); snd('ting', x, 1); shake(2.4 + i * 2); kick(F, 5 + i * 2); buzz(last ? 'big' : 'hard'); lamp(x, y - 12, 80 + i * 30, '#ffb050', .2); if (q.av) { q.av.hot = i + 1; q.av.hit = q.av.t; } smite(x - 22, x + 22, y - 44, y + 4, F, 2.2, new Set());
      for (let j = 0; j < 14 + i * 8; j++) part(x + rnd(-14, 14), y - 13, rnd(-150, 150), rnd(-230, -40), rnd(.3, .8), pick(C.spark.concat(C.ember)), { g: 520, glow: true, s: Math.random() < .25 ? 2 : 1 }); FX.stone(x, y, 5 + i * 5, 110); FX.ring(x, y - 11, 28 + i * 10, '#ffe2a0', .2);
      const wide = last ? 96 : 30; for (const f of G.foes) if (foeAlive(f) && !(f.fly && f.y < y - 50) && level(f.y, f.boss ? 60 : 24) && Math.abs(f.x - x) < wide + f.r) { const d = Math.abs(f.x - x), near = d < 32 + f.r, s = Math.sign(f.x - (last ? x : P.x)) || F; land(f, this, { k: k * (near ? 1 : .5), side: s * F, fell: last, own: 1, w: last ? near ? 2.4 : 1.8 : 1.6 }); q.got = 1; } freeze(q.got ? .07 + i * .02 : .04); if (q.good[i]) this.ring(q, i, x, y);
      if (last) { const all = q.good[0] && q.good[1] && q.good[2]; if (q.av) q.av.burst = 1; if (q.av) { q.av.d = q.av.t + .28; q.av.end = 1; q.av.fade = q.av.t; } duskIt(.36, .44); crackAt(x, y, 74, 9, 'ember', { d: 1.9 }); FX.ring(x, y - 1, 104, '#ffdc9a', .36, .2); FX.ring(x, y - 1, 62, '#fff3cf', .24, .2); snd('rumble', x, .7); this.quake(x, y, all); if (all) { snd('bong', x, 1); FX.text(x, y - 66, 'Звон Брокка!', C.gold[2]); } }
    }
  },
  /* попал в лад: звон расходится и бьёт всех рядом ещё раз */
  ring(q, i, x, y) {
    snd('bong', x, .4 + i * .15); FX.ring(x, y - 11, 56 + i * 18, '#fff3c4', .26); lamp(x, y - 12, 110, '#ffcf7a', .16); FX.text(x, y - 46 - i * 5, 'В лад!', RUNELIT.str[6]); buzz('parry'); might(.04);
    for (const f of G.foes) if (foeAlive(f) && level(f.y, f.boss ? 80 : 40) && Math.abs(f.x - x) < 54 + i * 18 + f.r) {
      const dir = Math.sign(f.x - P.x) || P.face;
      const r = f.hurt({ dmg: Math.round(11 * power()), poise: 20, dir, w: 1.2 });
      if (r !== 'none') steelImpact(f, r, { id: 'maul', x: f.x, y: f.y - elMid(f), dir, cut: -8, w: 1.2,
        blunt: true, shot: true, volume: .52, own: true });
    }
  },
  /* волна в обе стороны: плиты подпрыгивают одна за другой */
  quake(x, y, all) {
    const n = all ? 8 : 4, K = all ? 1 : .6, seen = new Set(), P0 = power();
    for (const s of [-1, 1]) for (let i = 1; i <= n; i++) later(.03 + i * .036, () => {
      const u = x + s * (20 + i * 17), g0 = floorY(u, y - 12); if (inPit(u) || Math.abs(g0 - y) > 26 || DEEP && walled(x, u, y - 8)) return; putFx({ x: u, y: g0, d: .34, seed: i + s, w: 9 + (i & 1) * 3, back: drawSlab }); FX.dust(u, 2, 6, 34); if (i & 1) FX.stone(u, g0, 3, 120); addLight(u, g0 - 6, 40, '#ff9a40', .7, .2); if (i % 3 === 0) snd('stompB', u, .6); smite(u - 9, u + 9, g0 - 20, g0 + 3, s, 1.6, null);
      for (const f of G.foes) if (foeAlive(f) && !f.fly && !seen.has(f) && Math.abs(f.x - u) < 12 + f.r && Math.abs(f.y - g0) < 24) {
        seen.add(f);
        const r = f.hurt({ dmg: Math.round(20 * K * P0), poise: 40, dir: s, heavy: true, fell: true, w: 1.8 });
        if (r !== 'none') steelImpact(f, r, { id: 'maul', x: f.x, y: f.y - 8, dir: s, cut: -82, w: all ? 1.8 : 1.4,
          blunt: true, heavy: true, shot: true, volume: all ? .92 : .78, own: false });
      }
    });
  },
  pose(t, q) {
    const B = BEAT3.beat, n = q.n; let p; if (n === 0) p = sample('arForge', t); else if (n < 3) p = sample('arForge2', (t - B[n - 1]) * .56 / (B[n] - B[n - 1])); else p = sample('arForgeEnd', t - B[2]);
    if (n < 3 && B[n] - t < .13 && B[n] - t > 0 || n > 0 && t - B[n - 1] < .03) p.smear = { floor: P.oy + 1, life: .1, c: arm().look }; q.gleam = n < 3 && B[n] - t < .24 && B[n] - t > .11 ? .75 + ((.24 - B[n] + t) / .13) * .25 : 0; return p;
  },
};
/* наковальня из света: разгорается с каждым ударом, на третьем лопается */
function drawAnvil(o, u, SX, SY) {
  const w = ANVIL.w, h = ANVIL.h, x = SX(o.x) - 17, y = SY(o.y) - h, age = o.t - (o.hit ?? -9), k = clamp(o.hot, 0, 2), born = clamp(o.t / .26, 0, 1), sq = age < .1 ? 1 - age / .1 : 0; if (o.fade !== undefined && o.hot < 3) g.globalAlpha = Math.max(0, 1 - (o.t - o.fade) / .2); else g.globalAlpha = .55 + .15 * k + sq * .3;
  if (o.burst) { const e = (o.t - o.fade) / .28, c = anvilArt(2); g.globalAlpha = 1 - e; for (let i = 0; i < 12; i++) { const sx = (i % 6) * 6, sy = (i / 6 | 0) * 6, dx = (sx - 15) * e * 3.4, dy = -e * (20 + hash2(i, 3, 1) * 34) + e * e * 34 + sy * e * .3; g.drawImage(c, sx, sy, 6, 6, Math.round(x + sx + dx), Math.round(y + sy + dy), 6, 6); } return; }
  const c = anvilArt(k), put = (c, r, a) => { g.save(); if (o.F < 0) { g.translate(x * 2 + 34, 0); g.scale(-1, 1); } g.globalAlpha *= a; for (let j = h - 1; j >= h - Math.ceil(h * born); j--) g.drawImage(c, 0, j, w, 1, x, y + j + Math.round(sq * 2 * (1 - j / h)), w, 1); g.restore(); }; put(c, 0, 1); if (sq > 0) { g.globalCompositeOperation = 'lighter'; put(anvilArt(2), 0, sq); g.globalCompositeOperation = 'source-over'; } addLight(o.x, o.y - 8, 44 + 14 * k, '#ff9a40', .4 + .16 * k + sq * .4, .1);
}
/* плита подпрыгнула и легла */
function drawSlab(q, u, SX, SY, X, Y) { const h = Math.round(Math.sin(u * Math.PI) * 9), x = X(q.x) - (q.w >> 1), y = Y(q.y); g.fillStyle = '#ffb04a'; g.globalAlpha = 1 - u; g.fillRect(x + 1, y - h + 4, q.w - 2, Math.max(1, h - 2)); g.globalAlpha = 1; g.fillStyle = '#16130e'; g.fillRect(x - 1, y - h - 1, q.w + 2, 6); g.fillStyle = '#4b4638'; g.fillRect(x, y - h, q.w, 4); g.fillStyle = '#7b745c'; g.fillRect(x, y - h, q.w, 1); }

/* ---------- гарпун: большая рыба ---------- */
/* Бросок насквозь через весь ряд, потом рывок обеими руками — и весь улов у ног героя. Пусто? Тогда со дна придёт старый сапог */
const CATCH = { t0: .27, pull: .56, len: 196, v: 1050 }, P_HAUL = pose({ ln: -20, hx: -6, hy: 6, tw: -1, hdx: -1.6, hdy: .8, ax: -9, ay: 0, ab: 7, bx: 4, by: 2, bb: 5, sf: .4, f1x: 15, f1p: .45, f2x: -9, nod: -8 }), P_GRIP = pose({ ln: 8, hx: 6, hy: 5, tw: .8, hdx: 2, hdy: .4, ax: 17, ay: 1, ab: 2, bx: 12, by: 4, bb: 4, sf: .4, f1x: 20, f2x: -12, f2p: -.5 });
ANIM.arCatch = [[0, HP_IDLE], K(.13, { ln: -5, hx: -4, hy: 2.6, tw: -.8, ax: -8, ay: -11, ab: -5, wa: -30, bx: 14, by: 0, bb: 2, sf: .6, f1x: 8, f1y: -3, f2x: -9 }, easeOut), K(.235, { ln: -14, hx: -6, hy: 3.6, tw: -1, hdx: -1.4, ax: -13, ay: -13, ab: -5, wa: -1, bx: 17, by: -3, bb: 1, sf: .5, f1x: 15, f1y: -8, f1p: .2, f2x: -11, f2p: -.4 }, easeOut), K(.3, { ln: 18, hx: 11, hy: 4.6, tw: 1, hdx: 3, hdy: 1, ax: 20, ay: -3, ab: 0, wa: 1, bx: -11, by: 5, sf: .4, f1x: 23, f2x: -15, f2p: -.8 }, stab), K(.42, { ...P_GRIP, ln: 12, hx: 8, bx: 2 })];
ARTS.harpoon = {
  name: 'Большая рыба', what: 'Сквозь весь ряд. Рывок, и весь улов у твоих ног.', st: 20, dur: 1.36, out: 1.02, next: 'atk1', dmg: 19, poise: 16, w: 1.7, cut: 0, thrust: true, breaks: true, art: true, light: '#c8d4b8', firm: [.12, .9],
  go(t, dt, dir, q) {
    const C0 = CATCH, F = P.face; P.vx *= Math.exp(-13 * dt); if (Math.abs(dir) > .5 && t < .16) P.face = Math.sign(dir); if (t > .1 && t < C0.t0 && !q.gl) { q.gl = 1; snd('glint', undefined, .8); }
    if (t >= C0.t0 && !q.fly) {
      const x = P.x + F * 30, y = P.y - 30; let L = C0.len; if (DEEP) for (let d = 30; d <= C0.len; d += 8) if (walled(P.x, P.x + F * d, P.y - 26) || rockAt(P.x + F * d, 30 - P.y)) { L = Math.max(40, d - 6); q.wall = 1; break; }
      q.fly = 1; Object.assign(q, { x, y, x0: P.x, L, F, got2: [], tug: 0 }); snd('hookCast', undefined, 1.2); snd('swing2', undefined, .9); snd('ropeRun', undefined, .7); kick(F * 4); buzz('hard'); FX.dust(P.x - F * 9, 6, 7, 44); airHoop(P.x + F * 44, y, 12, F * 26, '#e8ecd8'); q.fx = putFx({ d: 9, q, front: drawCatch, step(o) { if (P.art !== q) o.gone = true; } });
    }
    if (q.fly === 1) {
      const px = q.x; q.x = F > 0 ? Math.min(q.x + C0.v * dt, q.x0 + q.L) : Math.max(q.x - C0.v * dt, q.x0 - q.L); smite(px, q.x, q.y - 4, q.y + 4, F, 1.6, q.swept || (q.swept = new Set())); if (Math.random() < .9) part(q.x - F * 20, q.y + rnd(-3, 3), -F * rnd(10, 60), rnd(-10, 10), rnd(.12, .26), pick(CLIP), { g: 0, floor: false });
      for (const f of G.foes) if (foeAlive(f) && !q.seen.has(f) && (f.x - Math.min(px, q.x)) > -f.r && (Math.max(px, q.x) - f.x) > -f.r && q.y > f.y - (f.boss ? 104 : (f.mid || 22) * 2 + 6) && q.y < f.y + 3) { q.seen.add(f); const r = land(f, this, { shot: true, y: q.y, own: 1, vol: .8, push: 20, k: f.boss ? 1.5 : 1 }); if (r !== 'hit' && r !== 'kill') continue; if (r === 'hit') q.got2.push({ f, dx: f.x }); q.got = 1; slashAt(f.x, q.y, 0, 20, 1.5, 'steel', { d: .18 }); snd('twang', f.x, .6); lull(.5, .16); }
      if (Math.abs(q.x - q.x0) >= q.L - 1) { q.fly = 2; q.tug = 1; if (q.wall) { snd('thunk', q.x); FX.sparks(q.x, q.y, -F, 8); } snd('twang', q.x, .7); }
    }
    q.tug = Math.max(0, (q.tug || 0) - dt * 3.4);
    if (t >= C0.pull && q.fly === 2) {
      q.fly = 3; q.t3 = t; q.x3 = q.x; q.tug = 1; snd('ropeRun', undefined, 1.3); snd('swing2', undefined, 1.1); shake(3); kick(-F * 7); buzz('big'); FX.dust(P.x + F * 12, 10, 9, 60); P.jolt?.(-F, .5); let n = 0;
      for (const { f } of q.got2) { if (!foeAlive(f)) continue; const x1 = P.x + F * (f.r + 30 + n * 9); if (f.boss || f.fly || f.huge || typeof f.fell !== 'function' || f.type === 'drown') { land(f, this, { shot: true, y: q.y, k: f.boss ? 1.6 : 1, side: -1, w: 2 }); continue; } n++; const d = Math.abs(f.x - x1), up = clamp(130 + d * .5, 140, 215), T = up * 2 / 900; land(f, this, { shot: true, y: q.y, k: .7, side: -1, own: 1, vol: .6 }); if (!foeAlive(f)) continue; if (f.sink) f.sink = 0; f.fell(-F, clamp(d / T, 30, 520), up); f.lieFor = 1.15; f.haulX = x1; q.haul = (q.haul || []).concat(f); }
      if (n) { duskIt(.3, .3); freeze(.06); if (n > 2) FX.text(P.x, P.y - 74, 'Вот это улов!', C.gold[2]); } else if (!q.seen.size && Math.random() < .34) q.boot = { k: Math.random() * 3 | 0 };
    }
    /* у ног улов не проскакивает мимо */
    for (const f of q.haul || []) if (!f.dead && f.alt > 0 && (f.haulX - f.x) * -F < 0) f.vx *= Math.exp(-16 * dt);
    if (q.fly === 3) { const u = clamp((t - q.t3) / .2, 0, 1); q.x = lerp(q.x3, P.x + F * 34, smooth(u)); if (u >= 1) { q.fly = 4; snd('swap', undefined, .8); buzz('tap'); if (q.boot) { G.boots = (G.boots | 0) + 1; snd('plash', undefined, .8); const b = q.boot; putFx({ d: 1.5, x: P.x + F * 34, y: P.y - 24, F, k: b.k, front(o, v, SX, SY, X, Y) { const e = Math.min(1, o.t / .4), y = o.y + (P.y - o.y) * e * e - Math.sin(e * Math.PI) * 14, c = bootArt(o.k); g.globalAlpha = 1 - smooth((v - .75) / .25); g.drawImage(c, SX(o.x + o.F * 10 * e) - 7, SY(y) - 15); } }); FX.text(P.x, P.y - 74, pick(['Сапог!', 'Опять сапог', 'Левый!', 'Не клюёт']), C.dust[2]); feels('doubt', 1, 5); } } }
  },
  pose(t, q) {
    const f = q.fly || 0; if (!f) return sample('arCatch', t); let p; if (f < 3) p = t < .42 ? sample('arCatch', t) : mixPose(sample('arCatch', .42), P_GRIP, smooth((t - .42) / .1)); else { const e = t - q.t3; p = e < .12 ? mixPose(P_GRIP, P_HAUL, easeOut(e / .12)) : e < .34 ? P_HAUL : mixPose(P_HAUL, HP_IDLE, smooth((e - .34) / .42)); p = Object.assign({}, p); }
    p = Object.assign({}, p); if (f < 4) p.bare = true; return p;
  },
};
const CLIP = C.dust.concat(hex('#d8dcc8'));
function drawCatch(o, u, SX, SY) {
  const q = o.q; if (P.art !== q || q.fly >= 4) return; const hx = handX(), hy = handY(), F = q.F, tx = q.x - F * 62, near = (q.x - hx) * F < 66, d = Math.abs(tx - hx); if (!near) drawRope(SX, SY, hx, hy, tx, q.y, q.fly === 1 ? 2 + d * .03 : q.fly === 2 ? 0 : 1, q.fly === 1 ? 2.4 : q.tug * 4, G.ft * 56);
  { const bx = P.x - F * 3, by = P.y - 16; drawRope(SX, SY, hx, hy + 1, bx, by, 6 + 7 * clamp(1 - d / 190, 0, 1), 0, 0); } const a = F > 0 ? 0 : HOOKN / 2; g.drawImage(hookArt(a), SX(q.x) - 73, SY(q.y) - 73);
}
