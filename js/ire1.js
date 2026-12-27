'use strict';
/* Новые удары Хрунгнира и Сэхримнира.
   Точило: в мифе Хрунгнир метнул его в Тора. Он вырывает брусок из-под пола левой рукой и бросает через голову; отбитое точило возвращается ему в грудь, прямо в сердце.
   Жернов: во второй половине великан раскручивает молот вокруг себя, и круг кончается ударом сверху.
   Вепрь роет землю рылом и швыряет комья, а разбег у него бывает обманным: копытом роет, а красного блика нет — затормозит и ударит клыками. */

/* ---------- Хрунгнир: точило ---------- */
/* брусок сланца: конец сужен под ладонь, середина стёрта клинками */
const HONE = vmat(ramp('#10151b #202a34 #374450 #55646f #788891 #a0aeb1 #ccd5d1')), HONEP = [[-9, -5], [2, -6.4], [10, -9.8], [24, -8], [37, -9.4], [48, -7.6], [50, 0], [47, 8], [37, 9.4], [24, 7.4], [10, 9.6], [2, 6], [-9, 4.6]];
/* часть многоугольника выше пола */
const aboveY = (P, y) => { const o = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; if (a[1] <= y) o.push(a); if (a[1] <= y !== b[1] <= y) { const u = (y - a[1]) / (b[1] - a[1]); o.push([lerp(a[0], b[0], u), y]); } }); return o; };
function honeSlab(H, a, z, hot, floor = 1e9) {
  const cs = Math.cos(a), sn = Math.sin(a), q = (u, v) => [H[0] + cs * u - sn * v, H[1] + sn * u + cs * v], P = aboveY(HONEP.map(o => q(o[0], o[1])), floor); if (P.length < 3) return;
  volSlab(P, z - 3, 5.6, 3, HONE, { seed: 4, jit: .35 }); const F = z + 2.6, L = (v, m, ...p) => { const o = []; for (let i = 0; i < p.length; i += 2) { const e = q(p[i], p[i + 1]); if (e[1] < floor) o.push([e[0], e[1], F]); } if (o.length > 1) volLine(o, m, v, 2); };
  L(5.4, HONE, 13, -4, 22, -3, 33, -4); L(1.6, HONE, 13, 3.4, 24, 2.4, 35, 3.6); L(5, HONE, 16, -.6, 27, .2); L(1.4, HONE, 38, -7, 41, -1, 39, 4, 43, 7); L(1.4, HONE, 4, -4, 6, 1, 5, 5);
  if (hot) { L(1.6, HR.h, 12, 6, 18, 2, 24, 4.6, 31, 0, 37, 3, 45, -3); L(.8, HR.h, 18, 2, 20, -4.6); L(.8, HR.h, 31, 0, 33, -6); }
}
/* летящее точило: свет ходит по граням, поэтому каждый поворот нарисован заново */
const HONEC = new Map(), honeArt = h => { const n = ((Math.round(h.a / (7.5 * RAD)) % 48) + 48) % 48, k = n + (h.hot ? 48 : 0); let c = HONEC.get(k); if (!c) { const b = new Buf(76, 76), a = n * 7.5 * RAD; volBegin(b); honeSlab([38 - Math.cos(a) * 20, 38 - Math.sin(a) * 20], a, 0, h.hot); volLight({ gap: 4 }); volPut(b); HONEC.set(k, c = b.outline(EDGE).canvas()); } return c; };
HURL.hone = {
  r: 15, wall: true, hit: { dmg: 30, stam: 50, push: 210, fell: true, cut: 34 }, art: honeArt,
  trail: h => { if (Math.random() < .7) part(h.x + rnd(-12, 12), h.y + rnd(-12, 12), -h.vx * .12 + rnd(-10, 10), rnd(-14, 20), rnd(.25, .55), h.hot ? pick(C.ember) : pick(C.stone), { g: h.hot ? -14 : 160, glow: h.hot, floor: false }); },
  land: h => { const g = hurlBed(h), y = Math.min(h.y, g - 4), s = Math.sign(h.vx) || 1; if (h.back) { FX.stone(h.x, y, 18, 170); honeShards(h, y, s); return; } snd('crumble', h.x, 1); snd('parry', h.x, .5); snd('stone', h.x, 1.4); shake(4.4); kick(s * 3, 3); FX.stone(h.x, y, 26, 170); FX.sparks(h.x, y, -s, 16, h.hot ? C.ember : C.spark); FX.dust(h.x, 14, 18, 80); lamp(h.x, y - 8, 70, h.hot ? '#ff9a4a' : '#cfe0ea', .16); smite(h.x - 24, h.x + 24, g - 60, g + 3, s, 2.6, null, { from: h.x }); honeShards(h, y, s); if (h.hot) FX.embers(h.x, y, 18, 110); },
  met: h => { const f = h.src, s = Math.sign(h.vx) || 1; if (!f || f.dead) return; FX.sparks(f.x - s * 14, f.y - 52, -s, 22, C.ember); FX.ring(f.x, f.y - 52, 60, '#ffb060', .3); snd('hitBig', f.x, 1.2); snd('heart', f.x, 1); shake(6); f.poise = 0; f.hurt({ dmg: 48, poise: 40, dir: s, heavy: true, w: 2, cut: 20 }); f.flash = 0; freeze(G.calm ? .05 : .09); feels('glad', 1.2, 4); if (!G.taken.hone) { G.taken.hone = 1; hint('Его же точилом', 'отбитый камень летит обратно в сердце', 5); } },
};
/* осколки остаются лежать */
const HONEB = [0, 1, 2, 3].map(i => { const b = new Buf(16, 16); volBegin(b); volSlab([[[2, 4], [11, 2], [14, 9], [6, 13]], [[3, 3], [13, 6], [9, 13], [2, 10]], [[4, 5], [9, 3], [13, 10], [5, 11]], [[5, 5], [10, 6], [10, 10], [5, 10]]][i], 0, 3, 1.6, HONE, { seed: i + 2, jit: .4 }); volLight({ gap: 4 }); volPut(b); return b.outline(EDGE); });
function honeShards(h, y, s) { for (let i = 0; i < 6; i++) G.bits.push({ buf: HONEB[i & 3], flip: i & 1, x: h.x + rnd(-10, 10), y: y - rnd(2, 14), vx: -s * rnd(-40, 110), vy: -rnd(70, 190), a: rnd(0, 6), va: rnd(-12, 12), t: 0, life: rnd(3, 5.4), dirt: C.stone, r: 4 }); }
/* угол бруска в руке: висит в полу — пошёл вверх — перелетел через голову — хлыстом вперёд */
const HONEA = [[.44, 96], [.62, 96], [.92, 74], [1.03, 4], [1.13, -96], [1.22, -156], [1.27, -160], [1.33, -36]], honeAng = t => { let i = 1; while (i < HONEA.length - 1 && HONEA[i][0] < t) i++; const [a, x] = HONEA[i - 1], [b, y] = HONEA[i]; return lerp(x, y, smooth(clamp((t - a) / (b - a), 0, 1))); };
{
  const g = LOOK.giant.mesh, dress0 = g.dress; g.dress = c => { dress0(c); const q = c.p.hone; if (!q) return; const a = q.a * RAD; honeSlab(c.R.H2, a, c.zh2, c.hot, c.Y + 1); c.grip2 = a; };
  const back = { ...G_IDLE, wa: G_IDLE.wa - 360 };
  ANIM.gHone = [[0, G_IDLE],
    /* замахнулся ладонью */
    K(.24, { ln: -2.4, hx: -1.4, hy: 1.6, tw: .6, hdx: 0, ax: -8, ay: 12, ab: 6, wa: 170, bx: 7, by: -10, bb: -4, nod: 8, jaw: .3, op2: 1, f1x: 6, f2x: -6 }),
    /* пробил пол и сжал пальцы */
    K(.42, { ln: 11, hx: 2.4, hy: 7.6, tw: -.9, hdx: 1, hdy: 2, ax: -11, ay: 8, ab: 6, wa: 178, bx: 13.4, by: 14.6, bb: 4, nod: 27, jaw: .5, op2: .5, f1x: 9.6, f2x: -8 }, whip),
    K(.62, { ln: 12, hx: 2, hy: 8.2, tw: -.9, hdx: 1, hdy: 2.2, ax: -11, ay: 8.6, ab: 6, wa: 177, bx: 12.6, by: 14.8, bb: 4, nod: 24, jaw: .7, f1x: 9.6, f2x: -8 }),
    /* тянет всем телом: камень пошёл из земли */
    K(.9, { ln: -1, hx: -1.4, hy: 3, tw: -.4, hdx: -.6, ax: -10, ay: 11, ab: 6, wa: 172, bx: 14.4, by: 1, bb: 3, nod: 2, jaw: 1, f1x: 8.6, f2x: -7.4 }),
    /* через голову — за спину */
    K(1.06, { ln: -4.6, hx: -2, hy: 2, tw: .3, hdx: -1, ax: -9, ay: 12, ab: 6, wa: 172, bx: 6, by: -14, bb: -4, nod: -12, jaw: .8, f1x: 8, f1y: -1, f2x: -7.4 }),
    K(1.23, { ln: -7, hx: -3.2, hy: 2.8, tw: .9, hdx: -1.4, ax: -5, ay: 12.6, ab: 6, wa: 166, bx: -6.4, by: -13.4, bb: -5, nod: -16, jaw: .9, f1x: 8.4, f1y: -4, f1p: .5, f2x: -8.4 }),
    /* бросок: шаг, плечо, рука */
    K(1.34, { ln: 9.6, hx: 4, hy: 4.6, tw: -1, hdx: 1.6, hdy: 1, ax: -13, ay: 8, ab: 5, wa: 184, bx: 15.6, by: -1, bb: 1, nod: 10, jaw: 1, op2: 1, f1x: 12, f2x: -8, f2p: -.6 }, whipL),
    K(1.48, { ln: 11, hx: 4, hy: 5.6, tw: -1, hdx: 1.6, hdy: 2, ax: -13, ay: 9, ab: 5, wa: 182, bx: 12, by: 11, bb: 3, nod: 20, jaw: .5, op2: .8, f1x: 12, f2x: -8, f2p: -.5 }, easeOut),
    [2.02, G_IDLE]];
  GA.hone = 'gHone';
  const palm = f => { const h = f.hand2; return h ? [f.wx(h[0]), f.wy(h[1])] : [f.x + f.face * 56, f.y - 18]; };
  BO.hone = {
    from: 9, to: 9, glint: 1.0, lo: 0, hi: 0, dmg: 0, end: 1.98, cut: 34,
    act(f, t, dt, d) {
      if (t < 1.2) f.face = Math.sign(P.x - f.x) || f.face; f.honeT = G.t + 7; const F = f.face, k = f.honeK | 0, hot = f.phase === 2;
      if (t < .3) f.honeK = 0; if (t > .43 && k < 1) { f.honeK = 1; const [x] = palm(f), y = ground(x); snd('slam', x, .8); snd('stone', x, 1.4); shake(5); kick(0, 5); FX.stone(x, y, 16, 130); FX.dust(x, 14, 18, 90); crackAt(x, y, 34, 7, hot ? 'ember' : 'steel'); smite(x - 20, x + 20, y - 40, y + 4, F, 2, null, { from: x }); if (Math.abs(P.x - x) < 24 && P.y > y - 26) strikePlayer({ dmg: 16, stam: 34, x: f.x, push: 160, unblock: true, cut: 60, low: true, src: f }); if (f.state !== 'atk') return; }
      if (t > .52 && t < 1) { const [x, y] = palm(f), g0 = ground(x); if (Math.random() < dt * 60 * .5) FX.stone(x + rnd(-12, 12), g0, 1, 90); if (Math.random() < dt * 60 * .7) part(x + rnd(-16, 16), Math.min(g0, y + rnd(10, 40)), rnd(-14, 14), rnd(-30, 30), rnd(.3, .7), pick(C.dust), { g: 120, s: Math.random() < .3 ? 2 : 1, floor: false }); if (t < .9 && Math.random() < dt * 14) shake(1.6); }
      if (t > .6 && k < 2) { f.honeK = 2; snd('rumble', f.x, .8); snd('growl', f.x, 1.3); } if (t > .88 && k < 3) { f.honeK = 3; const [x] = palm(f); snd('crumble', x, .8); FX.stone(x, ground(x), 14, 150); FX.dust(x, 12, 16, 80); shake(3); }
      if (t > 1.24 && k < 4) { f.honeK = 4; snd('swing2', f.x, 1.6); }
      if (t > 1.315 && k < 5) { f.honeK = 5; const [x0, y0] = palm(f), a = honeAng(1.315), x = x0 + F * Math.cos(a * RAD) * 20, y = y0 + Math.sin(a * RAD) * 20, far = Math.abs(P.x - x), T = clamp(far / 450, .3, .74), gy = 240, tx = P.x + P.vx * T * .35; G.hurls.push({ kind: 'hone', x, y, vx: F * Math.max(120, Math.abs(tx - x)) / T, vy: (P.y - 24 - y) / T - gy * T / 2, g: gy, t: 0, a: F > 0 ? a * RAD : Math.PI - a * RAD, va: F * 15, src: f, hot }); shake(2.6); }
    },
    spot: f => { const h = f.hand2, a = honeAng(f.t) * RAD; return h && [h[0] + Math.cos(a) * 42, h[1] + Math.sin(a) * 42]; },
    deck(p, t) { if (t > .44 && t < 1.315) p.hone = { a: honeAng(t) }; if (t > .5 && t < .9) { const w = G.ft * 60; p.bx += Math.sin(w * 1.7) * .3; p.by += Math.sin(w * 2.1) * .3; p.nod += Math.sin(w * 1.1) * 1.4; } },
  };
  /* ---------- жернов ---------- */
  VORTEX.giant = { t0: .72, t1: 2.18, end: 2.5, turns: 3, from: G_IDLE, y: 6.4, hy: 3.6, r: 11, len: 24, ry: 8.4, two: 1, to: pose({ ln: -3.4, hx: -2, hy: 1.4, tw: -.8, hdx: -.5, ax: -6, ay: -12, ab: -5, wa: -128, two: 1, bx: 2, by: -13, bb: -4, nod: -10, jaw: .5, f1x: 6.4, f2x: -7 }) };
  const ring = [[.952, 1], [1.12, -1], [1.29, 1], [1.457, -1], [1.628, 1], [1.796, -1], [2.08, 1]];
  BO.mill = {
    spin: 'giant', from: 9, to: 9, glint: .46, lo: 6, hi: 122, dmg: 19, stam: 30, end: 2.46, cut: 6, hits: ring.map(([t, side]) => ({ from: t - .045, to: t + .045, side })),
    act(f, t, dt, d) {
      if (t < .7) { f.face = Math.sign(P.x - f.x) || f.face; f.millK = 0; } f.millT = G.t + 11; const F = f.face, hot = f.phase === 2;
      if (t > .8 && t < 2.1) { f.millV = lerp(f.millV ?? F * 40, (Math.sign(P.x - f.x) || F) * (Math.abs(P.x - f.x) < 58 ? 0 : 78), 1 - Math.exp((Math.abs(P.x - f.x) < 58 ? -8 : -2.4) * dt)); f.vx = f.millV; if (Math.random() < dt * 40) FX.dust(f.x + rnd(-80, 80), 3, 8, 70); } else f.millV = F * 40;
      const h = BO.mill.hits[f.millK]; if (h && t > h.from - .07 && f.millS !== f.millK) { f.millS = f.millK; snd('swing2', f.x, 1.5); if (f.millK % 2 === 0) shake(1.4); }
      if (h && t >= h.from) { const s = F * h.side, x = f.x + s * 84; if (!(f.millH === f.millK)) { f.millH = f.millK; smite(Math.min(f.x + s * 10, f.x + s * 122), Math.max(f.x + s * 10, f.x + s * 122), f.y - 66, f.y + 4, s, 2.4, new Set()); if (hot) FX.embers(x, f.y - 44, 6, 90); FX.sparks(x, f.y - 40, s, 3, hot ? C.ember : C.spark); }
        const dx = (P.x - f.x) * s; if (f.done !== f.millK + 1 && dx > 4 && dx < 124 && P.y > f.y - 74) { const r = strikePlayer({ dmg: 19, stam: 30, x: f.x, push: 150, parry: true, cut: 6, src: f }); if (f.state !== 'atk') return; if (r !== 'dodge' && r !== 'none') f.done = f.millK + 1; } if (t > h.to) f.millK++; }
      if (t > 2.44) { f.last = 'mill'; f.begin('slam'); f.t = .56; f.wait = .1; f.g1 = false; f.vx = 0; }
    },
    deck(p) { p.jaw = Math.max(p.jaw || 0, .6); },
  };
  /* рог ему как вызов: далёкому — точило, ближнему — топот или размах */
  THIRST.giant = (f, d) => { f.begin(d > 118 && !(f.honeT > G.t + 1.5) ? 'hone' : d > 118 ? 'leap' : d < 52 ? 'stomp' : 'sweep'); return true; };
  BACKS.giant = f => { f.begin('stomp'); };
}

/* ---------- Сэхримнир: комья ---------- */
/* ком земли с дёрном: три разных, крутятся как брошенные */
const CLODB = [[[3, 6], [8, 2], [16, 3], [21, 8], [19, 15], [12, 18], [4, 14]], [[2, 8], [7, 3], [14, 2], [20, 6], [21, 13], [14, 17], [6, 16]], [[4, 5], [11, 2], [18, 4], [20, 11], [16, 17], [8, 17], [3, 11]]].map((P, n) => {
  const b = new Buf(24, 21), s = ramp('#120e0a #221a11 #35291a #4a3a24 #5f4c30'), m = ramp('#171c0f #2a331a #414c26 #5b6632'), f = o => P.flatMap(([x, y]) => [12 + (x - 12) * o, 10 + (y - 10) * o]); b.poly(P.flat(), s[0]); b.poly(f(.9), s[1]); b.poly(f(.74).map((v, i) => i & 1 ? v - 1 : v + 1), s[2]); b.poly(f(.46).map((v, i) => i & 1 ? v - 2 : v + 2), s[3]);
  for (const [x, y] of [[7, 11], [14, 13], [16, 8]]) { b.rect(x + n % 2, y, 2, 2, ramp('#3a3f3a #6c7268')[1]); b.set(x + n % 2 + 1, y + 1, ramp('#3a3f3a #6c7268')[0]); } for (let i = 0; i < 9; i++) { const x = 5 + i * 1.6, y = 5 - Math.sin((x - 4) / 16 * Math.PI) * 2.4; b.line(x, y + 1, x + (hash2(i, n, 3) - .5) * 4, y - 2 - hash2(i, n, 7) * 3, m[1 + (hash2(i, n, 9) * 3 | 0)]); } for (let i = 0; i < 4; i++) { const x = 7 + i * 3; b.line(x, 16, x + (hash2(i, n, 13) - .5) * 5, 18 + hash2(i, n, 17) * 3, s[3]); } return b; });
HURL.clod = {
  r: 10, hit: { dmg: 18, stam: 28, push: 120, cut: 24 }, art: h => spunArt(Object.assign(h, { buf: h.hot ? CLODH[h.n % 3] : CLODB[h.n % 3] }), h.a),
  trail: h => { if (Math.random() < .5) part(h.x + rnd(-5, 5), h.y + rnd(-5, 5), rnd(-14, 14), rnd(-6, 30), rnd(.3, .7), h.hot && Math.random() < .6 ? pick(C.ember) : pick(C.dust), { g: h.hot ? 20 : 200, glow: h.hot, floor: false }); },
  land: h => { const g = hurlBed(h), y = Math.min(h.y, g - 2); snd('stone', h.x, .9); snd('puff', h.x, .8); shake(1.6); FX.dust(h.x, 10, 12, 80); FX.stone(h.x, y, 7, 110); for (let i = 0; i < 9; i++) part(h.x + rnd(-6, 6), y, rnd(-70, 70), -rnd(30, 130), rnd(.4, .8), pick(i & 1 ? C.leaf : C.dust), { g: 330, s: Math.random() < .4 ? 2 : 1 }); if (h.hot && !nearPit(h.x) && !h.met) G.patches.push({ x: h.x, t: 0, a: 0, foul: true, dim: true }); smite(h.x - 14, h.x + 14, g - 34, g + 3, Math.sign(h.vx) || 1, 1.4, null, { from: h.x }); },
};
/* раскалённый ком: тлеет изнутри */
const CLODH = CLODB.map((s, n) => { const b = new Buf(s.w, s.h), c = ramp('#4a1a0f #a8360f #ff8a2a #ffd070'); b.blit(s, 0, 0); for (const q of [[5, 9, 9, 8, 12, 11, 17, 10], [9, 8, 10, 5], [12, 11, 13, 15]]) { b.path(q.map((v, i) => i & 1 ? v + 1 : v), c[0]); b.path(q, c[n % 2 + 1]); } b.set(9, 8, c[3]); b.set(13, 11, c[3]); return b; });
/* роет: рыло в землю, пашет вперёд, подбрасывает всё, что вывернул */
function flingClods(f) {
  const F = f.face, hot = f.phase === 2, q = f.tip || [f.ox + 80, f.oy - 20], x = f.wx(q[0]), y = Math.min(f.wy(q[1]), ground(f.x) - 14), n = hot ? 6 : 4; snd('grunt', f.x, 1.2); snd('stone', x, 1.5); snd('swing2', f.x, .9); shake(4); kick(-F * 2, -3); FX.dust(x, 14, 16, 110); FX.stone(x, ground(x), 12, 170);
  for (let i = 0; i < n; i++) { const aim = i === 0 ? P.x + P.vx * .3 : f.x + F * (70 + (i - .5) * (hot ? 48 : 62) + rnd(-14, 14)), T = i === 0 ? clamp(Math.abs(aim - x) / 330, .46, .8) : rnd(.55, .95), g0 = 620; G.hurls.push({ kind: 'clod', n: i + (G.t * 7 | 0), x: x + rnd(-6, 6), y: y - rnd(0, 8), vx: (aim - x) / T, vy: ((i === 0 ? P.y - 18 : ground(aim)) - y) / T - g0 * T / 2, g: g0, t: 0, a: rnd(0, 6), va: rnd(5, 12) * F, src: f, hot }); }
}
{
  const low = o => ({ ...V_LOW, ...o }), snapE = u => 1 - Math.pow(1 - u, 2.6), dug = o => ({ px: 1, py: 1.4, cx: 1.6, cy: 5.4, arch: .8, na: 45, nl: 1.6, hd: 34, ear: .8, hk: .9, tl: -10, f1x: 2, f2x: 3, ...o });
  const a = ANIM.vDelve = [[0, V_LOW], WK(.16, low({ px: -1.6, cx: -2.6, cy: 1.4, na: 30, hd: 26, hk: .9, ear: .8, f1x: 1, f2x: 1 })), WK(.32, dug({ jaw: .3 }), snapE), WK(.44, dug({ px: 2.4, cx: 3.4, cy: 5.8, na: 47, nl: 2.6, hd: 30, h1x: -4, h1p: .5, h2x: -5, h2p: .4, jaw: .2 })), WK(.56, dug({ px: 1.4, cx: 2.2, cy: 5.2, na: 43, nl: 1.2, hd: 38, h1x: -2, h2x: -3, tl: 14, jaw: .4 })), WK(.7, dug({ px: 3.4, cx: 5, cy: 6, na: 48, nl: 3, hd: 28, h1x: -6, h1p: .7, h2x: -7, h2p: .6, tl: -16, jaw: .2 })), WK(.8, dug({ px: 2.6, cx: 3.6, cy: 6, na: 47, nl: 1, hd: 38, h1x: -4, h1p: .4, h2x: -5, h2p: .4, hk: 1.1, jaw: .3 })),
    WK(.9, { px: 4, py: -1, cx: 6, cy: -4.6, arch: -.6, na: -26, nl: 3, hd: -30, ear: 1, hk: 1.2, jaw: .8, tl: 34, h1x: -4, h1p: .6, h2x: -5, h2p: .5, f1x: 8, f1y: -5, f1p: .5, f2x: 6, f2y: -3, f2p: .4 }, snapE), WK(1, { px: 4, py: 0, cx: 6, cy: -5, arch: -.5, na: -34, nl: 2, hd: -38, ear: .9, hk: 1, jaw: .9, tl: 26, h1x: -4, h1p: .5, h2x: -5, h2p: .4, f1x: 9, f1y: -5, f1p: .4, f2x: 7, f2y: -3, f2p: .3 }, easeOut), WK(1.2, { px: 2, py: 1.4, cx: 3, cy: 2, arch: .3, na: 6, hd: -2, ear: .8, hk: .8, jaw: .4, f1x: 6, f2x: 5, h1x: -1, h2x: -2 }), [1.6, V_LOW]]; a.ch = WCH;
  const furrow = i => f => { const q = f.tip || [f.ox + 80, f.oy - 10], x = f.wx(q[0]); snd(i ? 'stone' : 'stompB', x, .9); snd('grunt', f.x, .7); shake(1.8); FX.dust(x, 9, 10, 90); FX.stone(x, ground(x), 5, 110); if (i === 0) crackAt(x, ground(x), 26, 6, f.phase === 2 ? 'ember' : 'steel'); for (let j = 0; j < 6; j++) part(x + rnd(-5, 5), ground(x), -f.face * rnd(-20, 90), -rnd(30, 110), rnd(.35, .7), pick(C.dust), { g: 330, s: Math.random() < .4 ? 2 : 1 }); };
  HO.delve = { anim: 'vDelve', glint: .52, from: .86, to: .95, lo: 10, hi: 98, dmg: 22, stam: 40, push: 190, cut: -60, fell: true, lock: .3, mute: true, dash: [[.34, .82, 34]], cues: [[.33, furrow(0)], [.46, furrow(1)], [.6, furrow(2)], [.72, furrow(3)], [.87, flingClods]], rest: [.35, .7] };
  const swine = Champion && Seahrimnir.prototype, choose0 = swine.choose; swine.choose = function (d) {
    const front = (P.x - this.x) * this.face > 0; if (front && d > 96 && this.last !== HO.delve && Math.random() < (this.phase === 2 ? .3 : .24)) return [HO.delve, 1, []]; return choose0.call(this, d); };
  /* обманный разбег: красного блика нет, в шаге от тебя встаёт как вкопанный и бьёт */
  const charge0 = swine.charge; swine.charge = function (n) { this.fake = n < 2 && Math.random() < (this.phase === 2 ? .42 : .3) * (habitOf(this) === 'roll' ? 1.5 : 1); charge0.call(this, n); };
  const act0 = swine.act; swine.act = function (s, dt, d) {
    if (s === 'paw' && this.fake && this.t < .1) { this.g1 = true; if (!this.fakeS) { this.fakeS = true; snd('grunt', this.x, .7); } }
    if (s === 'rush' && this.fake) { const dx = (P.x - this.x) * this.face; if (dx < 0 || P.state === 'die') this.fake = false; else if (dx < 150 && this.t > .16) { this.fake = this.fakeS = false; this.runs = 1; this.sham3 = Math.random() < .55 ? HO.hook : HO.rear; this.set('skid'); snd('stompB', this.x, 1.1); FX.dust(this.x + this.face * 40, 16, 14, 120); shake(2.4); return; } }
    if (s === 'skid' && this.sham3) { this.vx *= Math.exp(-9 * dt); if (this.t > .16) { const a = this.sham3; this.sham3 = null; this.runs = 0; this.begin(a); if (a === HO.rear) this.t = .2; } return; }
    act0.call(this, s, dt, d); if (s === 'skid' && this.state === 'idle') surgeOn(this);
  };
  THIRST.swine = (f, d) => { const front = (P.x - f.x) * f.face > 0; if (d > 120) f.begin(HO.delve); else if (d > 50 && front) f.begin(HO.gore, HO.hook); else if (!front) { f.face = -f.toP(); f.begin(HO.kick); f.face = -f.toP(); } else f.begin(HO.hook); return true; };
}
