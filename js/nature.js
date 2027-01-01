'use strict';
/* Живая природа: ветер, трава, деревья, река, птицы. Всё качается само и откликается на шаги и клинок. */

/* ветер: ровное дыхание и порывы, которые катятся по полю */
const wind = (x, t) => Math.sin(t * 1.1 + x * .013) * .3 + Math.sin(t * 2.3 + x * .041) * .14 + Math.pow(Math.max(0, Math.sin(t * .41 - x * .0047)), 4) * 1.05;

/* ---------- трава ---------- */
/* лист заготовок: строка — вид пучка, столбец — изгиб от «лёг влево» до «лёг вправо» */
const TUFT = { w: 30, h: 24, bends: 13, kinds: 12, stub: 9 }, TUFTS = [[], []];
let tuftArt = null;
function buildTufts() {
  const { w, h, bends, kinds } = TUFT, b = new Buf(w * bends, h * kinds), G1 = HUE.grass, dry = ramp('#1c1d14 #2a2b1e #3c3c2a #545239 #6f6b4b #8a8560'), fern = ramp('#17250f #223614 #33501d #4a6c28 #689038');
  /* высота, число стеблей, развал, краски */
  const K = [[6, 5, .9, G1], [8, 6, .85, G1], [12, 6, .7, G1], [9, 5, .7, G1], [9, 5, .7, G1], [14, 5, .5, dry], [12, 7, 1.5, fern], [5, 5, 1, dry], [8, 5, .8, dry], [3, 6, .8, G1], [4, 5, 1, G1], [3, 4, 1, dry]];
  for (let k = 0; k < kinds; k++) {
    const R = rng(700 + k), isFern = k === 6, [H, n, sp, r] = K[k], top = r.length - 1, blades = [];
    for (let i = 0; i < n; i++) { const v = i / (n - 1) * 2 - 1; blades.push({ x: w / 2 + v * n * (isFern ? .5 : .72), h: H * (1 - Math.abs(v) * .38) * R.range(.82, 1.08), l: v * sp * .8 + R.range(-.1, .1), c: clamp(Math.round(top * .52 + v * .9 + R.range(-.7, .7)), 1, top - 1), f: R() }); }
    blades.sort((p, q) => q.h - p.h);
    for (let q = 0; q < bends; q++) {
      const bend = (q - (bends - 1) / 2) / ((bends - 1) / 2), X0 = q * w, Y0 = k * h + h - 2, dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 0 && x < w - 1 && y > k * h && y < (k + 1) * h) b.set(X0 + x, y, c); };
      for (const p of blades) {
        const a = p.l * .7 + bend * 1.25, drop = 1 - Math.min(.55, Math.abs(bend) * .5); let ex = 0, ey = 0;
        for (let j = 0; j <= p.h; j += .5) { const u = j / p.h, x = p.x + a * (.25 * u + .75 * u * u) * p.h * .75, y = Y0 - j * lerp(1, drop, u); dot(x, y, r[clamp(p.c + (u > .62 ? 1 : u < .3 ? -1 : 0), 0, top)]); if (u < .5 && !isFern) dot(x + 1, y, r[Math.max(0, p.c - 1)]); if (isFern && j > 2 && (j | 0) % 2 === 0 && j === (j | 0)) { const s = (1 - u) * 3.6; for (let e = 1; e < s; e++) { dot(x - e, y + e * .4, r[clamp(p.c - 1, 0, 3)]); dot(x + e, y + e * .4, r[p.c]); } } ex = x; ey = y; }
        if ((k === 3 || k === 4) && p.f > .4) { const c = k === 3 ? hex(p.f > .7 ? '#e6cf6e' : '#c9ab4c') : hex(p.f > .7 ? '#dfe2ea' : '#a9a8c6'); dot(ex, ey, c); dot(ex + 1, ey, c); dot(ex, ey - 1, c); dot(ex + 1, ey - 1, mix(c, INK, .22)); }
        if (k === 5 && p.f > .3) for (let e = 0; e < 5; e++) { dot(ex + bend * e * .5, ey - e + 1, hex(e & 1 ? '#8a7a48' : '#b39d5e')); if (e > 0 && e < 4) dot(ex + bend * e * .5 + 1, ey - e + 1, hex('#7a6a3c')); }
      }
    }
  }
  tuftArt = b.canvas();
}
/* где какая трава растёт, решает земля; под сундуками и очагами — нигде */
function sow(plan, seed = 77) {
  TUFTS[0] = []; TUFTS[1] = []; const R = rng(seed), put = (row, x, k) => { if (!nearPit(x, 5)) TUFTS[row].push({ x, y: ground(x), k, b: 0, q: 0, cut: 0, flex: R.range(.75, 1.2) }); };
  const free = x => !CHESTS.some(c => !c.h && Math.abs(c.x - x) < 15) && !FIRES.some(f => f.land === LAND.id && Math.abs(f.x - x) < 19); plan(R, put, free);
  for (const l of TUFTS) l.sort((p, q) => p.x - q.x);
}
function sowRoad(R, put, free) {
  /* за спинами трава выше и гуще местами, перед ступнями низкая: ног она не прячет */
  for (let x = 6; x < 1078; x += R.range(5, 11)) if (free(x)) { const wild = fbm(x / 46, 3, 78, 2); put(0, x, R() < .06 ? 6 : wild > .56 ? (R() < .3 ? 5 : R() < .6 ? 2 : 1) : wild < .4 && R() < .34 ? (R() < .65 ? 3 : 4) : R.int(0, 1)); }
  for (let x = 9; x < 1078; x += R.range(8, 20)) if (free(x)) { const q = fbm(x / 30, 5, 79, 2); put(1, x, q > .6 && R() < .3 ? 0 : q < .36 && R() < .3 ? (R() < .7 ? 3 : 4) : 10); }
  /* на камне трава только в щелях */
  for (let x = 1184; x < LEVEL_W; x += R.range(22, 64)) if (free(x) && !(x > BRIDGE.x0 - 10 && x < BRIDGE.x1 + 10 && R() < .6)) { put(0, x, R() < .1 ? 6 : R() < .5 ? 7 : 8); if (R() < .4) put(0, x + 6, 7); if (R() < .3) put(1, x + 3, 11); }
}
/* пригнуть траву вокруг точки: приземление, взрыв, перекат */
function ruffle(x, r, s) { for (const l of TUFTS) for (const t of l) { const d = t.x - x; if (Math.abs(d) < r) t.q += (Math.sign(d) || 1) * s * (1 - Math.abs(d) / r); } }
/* клинок у самой земли срезает траву */
let mowT = 0;
function mow(x0, x1) {
  let n = 0; for (const l of TUFTS) for (const t of l) if (!t.cut && t.x > x0 && t.x < x1) { t.cut = 1; n++; const c = t.k === 7 || t.k === 8 || t.k === 11 ? hex('#6f6b4b') : HUE.grass[5 + (n & 1)]; for (let i = 0; i < 3; i++) part(t.x + rnd(-3, 3), t.y - rnd(3, 10), rnd(-30, 60) * P.face, rnd(-80, -20), rnd(.4, .9), c, { g: 170 }); }
  if (n && G.t - mowT > .12) { mowT = G.t; snd('rustle', (x0 + x1) / 2, .7); }
}
/* куст: клинок сносит верх, листья летят следом */
function trim(x0, x1, y0, y1, dir) {
  if (x0 > x1) [x0, x1] = [x1, x0]; for (const s of BUSHES) { const y = ground(s.x); if (s.cut || s.x + s.w * .3 < x0 || s.x - s.w * .3 > x1 || y < y0 - 6 || y - s.h > y1) continue; s.cut = 1; s.q += dir * 9; snd('rustle', s.x, 1.2); for (let i = 0; i < 16 + s.w * .4; i++) part(s.x + rnd(-s.w * .42, s.w * .42), y - s.h * rnd(.35, 1), dir * rnd(0, 70) + rnd(-26, 26), rnd(-90, -16), rnd(.9, 2.4), pick(s.tint.length ? s.tint : [HUE.grass[4]]), { g: 80, drag: 1.8, leaf: true, s: Math.random() < .5 ? 2 : 1 }); }
}
function regrow() { for (const s of BUSHES) s.cut = 0; for (const l of TUFTS) for (const t of l) t.cut = 0; for (const r of RAVENS) Object.assign(r, { s: 'sit', x: r.x0, y: r.y0, t: rnd(4), gone: false }); }

/* ---------- деревья и кусты: качаются полосами, верхушка дальше комля ---------- */
/* p — доля хода камеры: деревья с p меньше единицы стоят дальше, тонут в дымке и мягче */
const HAZE = hex('#7f8d82');
function buildTrees() {
  for (const t of TREES) {
    const w = Math.ceil(t.h * ({ fir: t.wide * 2.7, scots: .72, birch: .82, dead: .46, oak: 1.24 })[t.kind]) + 14, up = t.up = t.kind === 'birch' ? Math.ceil(t.h * .05) + 3 : 0, b = new Buf(w, t.h + 12 + up), x = w / 2, y = t.h + 6 + up; if (t.kind === 'scots') scots(b, x, y, t.h, t.seed, { r: t.r, lean: t.lean }); else if (t.kind === 'birch') birch(b, x, y, t.h, t.seed, { leaf: t.r, lean: t.lean }); else if (t.kind === 'oak') oldOak(b, x, y, t.h, t.seed, { leaf: t.r, flip: t.flip }); else if (t.kind === 'dead') deadFir(b, x, y, t.h, t.seed, { r: t.r, lean: t.lean }); else fir(b, x, y, t.h, t.seed, { r: t.r, wide: t.wide });
    calm(b); const hz = t.haze ?? (t.p < 1 ? .34 : 0), low = t.p < 1 ? .3 : 0, hc = t.hc || HAZE; if (hz) b.map((c, i, j) => mix(c, hc, Math.min(.9, hz + low * smooth((j / b.h - .55) / .45)))); t.cv = b.canvas(); if (t.p < 1) t.cv = soften(t.cv, 1.5); t.w = w;
  }
  for (const s of BUSHES) { const w = s.w + 14, b = new Buf(w, s.h + 12); thicket(b, w / 2, s.h + 9, s.w, s.h, s.seed, { r: s.r, berry: s.berry }); s.cv = calm(b).canvas(); s.w1 = w; s.b = s.q = 0; s.tint = [.3, .5, .7].map(u => b.get(w * u, s.h * .6 + 4)).filter(Boolean); const q = new Buf(w, b.h); for (let x = 0; x < w; x++) { const cut = s.h * .62 + 3 - Math.round(hash2(x, s.seed, 5) * 5 + (hash2(x >> 2, s.seed, 6) > .7 ? 3 : 0)); for (let y = Math.max(0, cut | 0); y < b.h; y++) q.d[y * w + x] = y < cut + 2 && b.d[y * w + x] ? mix(b.d[y * w + x], hex('#a9b06a'), .3) : b.d[y * w + x]; } s.stub = q.canvas(); }
}
function swaying(cv, x, y, w, h, amp, step, t, seed, flutter) {
  let y0 = 0, last = null; const put = j => { if (j > y0) g.drawImage(cv, 0, y0, w, j - y0, x + last, y + y0, w, j - y0); y0 = j; };
  for (let j = 0; j < h; j += step) { const k = 1 - j / h, o = PX(amp * k * Math.sqrt(k) + (flutter ? Math.sin(t * 2.2 + j * .19 + seed) * flutter * Math.min(1, k * 2.2) : 0)); if (last !== null && o !== last) put(j); last = o; } put(h);
}
function drawTrees(X, Y, w, far) { const T = G.t, c0 = V.ex + V.w / 2; for (const t of TREES) { if (far !== t.p < 1) continue; const x = far ? farX((t.x - c0) * t.p + V.w / 2) - (t.w >> 1) : X(t.x) - (t.w >> 1); if (x > w || x + t.w < 0) continue; const y = far ? farY(V.gy + (V.eh - heightAt(t.x)) * t.p - 10) : Y(ground(t.x)); swaying(t.cv, x, y - t.h - 4 - t.up, t.w, t.h + 12 + t.up, wind(t.x, T) * (1.2 + t.h / 90) * (t.kind === 'dead' || t.kind === 'oak' ? .4 : 1), 7, T, t.seed, G.calm || t.kind === 'dead' ? 0 : t.kind === 'oak' ? .4 : .7); } }
function drawBushes(X, Y, w) { const T = G.t; for (const s of BUSHES) { const x = X(s.x) - (s.w1 >> 1); if (x > w || x + s.w1 < 0) continue; swaying(s.cut ? s.stub : s.cv, x, Y(ground(s.x)) - s.h - 7, s.w1, s.h + 12, wind(s.x, T) * 1.3 + s.b, 5, T, s.seed, .55); } }
/* трава: row 0 — за спинами, 1 — перед ступнями */
function drawTufts(row, X, Y, w) {
  const l = TUFTS[row], a = -X(0) - 20, b = a + w + 40, { w: tw, h: th, bends } = TUFT, m = (bends - 1) / 2; let i = 0, j = l.length; while (i < j) { const q = i + j >> 1; if (l[q].x < a) i = q + 1; else j = q; }
  const shade=row&&LAND.id==='wild' ? LAND.runtime?.dark||0 : 0;
  if(shade)g.globalAlpha=clamp(1-.8*shade,.2,1);
  for (; i < l.length && l[i].x < b; i++) { const t = l[i]; g.drawImage(W.tufts || tuftArt, clamp(Math.round(m + t.b * m), 0, bends - 1) * tw, (t.cut ? TUFT.stub : t.k) * th, tw, th, X(t.x) - tw / 2, Y(t.y) - th + (row ? 4 : 1), tw, th); }
  if(shade)g.globalAlpha=1;
}

/* ---------- вороны ---------- */
const RAVENS = [[468, 126], [802, heightAt(802) + 23], [1207, 0], [1444, 0], [1930, 187], [2407, 192], [2518, 189]].map(([x, h], i) => ({ x0: x, h, i, x, y: 0, y0: 0, s: 'sit', t: i, face: i & 1 ? 1 : -1 }));
const CROW = ramp('#0b0c10 #181c24 #2a313d #47515f'), BEAK = ramp('#4e4a3e #7a7462');
function buildRavens() { for (const r of RAVENS) Object.assign(r, { y: r.y0, lk: 1, up: 0, ph: 0, bank: 0, buf: new Buf(48, 44), cv: document.createElement('canvas') }); }
/* ворон: тело, хвост и голова на шее; крыло — плечо и кисть, кисть отстаёт от плеча. Взмах считается в объёме: посередине крыло видно ребром.
   p: open — крылья раскрыты, up — взмах −1…1, tip — изгиб кисти, tilt — наклон тела, look — куда глядит, nod — клюв вниз, puff — нахохлился, bob — подскок */
function ravenArt(b, X, Y, p) {
  const K = CROW, o = p.open, a = lerp(-40, p.tilt, o) * RAD, c = Math.cos(a), s = Math.sin(a), bx = X, by = Y - lerp(4.6, 4, o) - p.bob, R = (u, v) => [bx + u * c - v * s, by + u * s + v * c], F = p.look < 0 ? -1 : 1, mixP = (A, B) => [lerp(A[0], B[0], o), lerp(A[1], B[1], o)];
  const wing = far => {
    const z = far ? -1 : 1, t1 = (p.up * 62 + 8) * RAD, t2 = t1 + p.tip * RAD, r1 = 5, r2 = 7.4, e = [-1.6, -Math.sin(t1) * r1 + z * Math.cos(t1) * r1 * .24], t = [e[0] - 2.4 - Math.abs(p.tip) * .02, e[1] - Math.sin(t2) * r2 + z * Math.cos(t2) * r2 * .24];
    const S = mixP(R(.8, -1.2), R(2, -1.6 + z * .5)), E = mixP(R(-2.6, -1), R(2 + e[0], -1.6 + z * .5 + e[1])), T = mixP(R(-7, .8), R(2 + t[0], -1.6 + z * .5 + t[1])), E2 = mixP(R(-3, 1.2), R(2 + e[0] - 5, -1.2 + z * .5 + e[1])), S2 = mixP(R(-.4, 1.6), R(-3.4, -1 + z * .5)); if (far && o < .25) return;
    const T2 = [lerp(T[0], E2[0], .46), lerp(T[1], E2[1], .46)], k = K[far ? 0 : 1]; b.poly([...S, ...E, ...T, ...T2, ...E2, ...S2], k); b.capsule(S[0], S[1], 1.1, E[0], E[1], .9, far ? k : K[2]); b.capsule(E[0], E[1], .8, T[0], T[1], .5, k); if (!far) { b.path([...S, ...E], K[3]); b.path([...E, lerp(E[0], T[0], .6), lerp(E[1], T[1], .6)], K[2]); }
  };
  wing(true); b.poly([...R(-2.6, -.8), ...R(-7.4 - o * .8, .2 + (1 - o) * .4), ...R(-7 - o * .8, 1.6 + (1 - o) * .4), ...R(-2.4, 1.6)], K[0]);
  if (o < .6) { const f = Y - 1 - p.bob; b.rect(bx - .8, f - 1, 1, 2, BEAK[0]); b.rect(bx + 1, f - 1, 1, 2, BEAK[0]); }
  const h0 = R(-1.8, .2), h1 = R(1.8, 0); b.capsule(h0[0], h0[1], 1.9 + p.puff * .6, h1[0], h1[1], 2.3 + p.puff * .6, (x, y) => K[y + .5 < by - 1.2 ? 2 : 1]); if (p.belly) b.capsule(h0[0] + .6, h0[1] + 1.4, .8, h1[0], h1[1] + 1.6, .8, K[0]);
  const n = R(2, -1), hd = [bx + lerp(1.4 * F + 1.2, 5.4 * c, o) + p.nod * 1.8 * F, by + lerp(-4.4, -1 + 5.4 * s, o) + p.nod * (p.down ?? 3.6)]; b.capsule(n[0], n[1], 1.7, hd[0], hd[1], 1.6, K[1]); wing(false); b.ellipse(hd[0], hd[1], 2, 1.8, (x, y) => K[y + .5 < hd[1] - .4 ? 2 : 1]);
  const bk = clamp(p.nod, 0, 1); if (p.caw > .1) b.capsule(hd[0] + F * 1.5, hd[1] + .8, .6, hd[0] + F * 3.6, hd[1] + 1 + p.caw * 1.6, .4, BEAK[0]); b.capsule(hd[0] + F * 1.7, hd[1] + .2, .8, hd[0] + F * (4.4 - bk * 1.2), hd[1] + .6 + bk * 2.2 - p.caw * .6, .4, BEAK[1]); b.set(rn(hd[0] + F * .5 - .2), rn(hd[1] - .8), p.lid ? hex('#ffe9b0') : K[0]);
  return hd;
}
/* чем ворон занят на насесте: оглядывается, клюёт или каркает, чистит перо, подскакивает, дремлет */
function ravenMood(r, T) {
  const u = (T + r.i * 2.3) % 11, win = (a, b, e = .16) => smooth(clamp(Math.min(u - a, b - u) / e, 0, 1)), low = r.h === 0, p = { open: 0, up: 0, tip: 0, tilt: 0, bob: 0, nod: 0, puff: .3 + Math.sin(T * 2 + r.i) * .2, look: win(2.2, 3.7) > .5 || win(6.3, 8) > .5 ? -1 : 1, lid: (T + r.i) % 3.1 > .12 && win(8.8, 10.6) < .5, caw: 0 };
  if (low) for (const q of [4.3, 4.75, 5.3]) p.nod += win(q, q + .34, .12) * 1.15; else for (const q of [4.3, 4.85]) { const w = win(q, q + .42, .14); p.caw = Math.max(p.caw, w); p.nod -= w * .22; } p.nod += win(6.4, 7.9) * (.62 + Math.sin(T * 13) * .16); p.puff += win(8.6, 10.8, .4) * .8; p.nod += win(8.8, 10.6, .4) * .18; if (win(3.8, 4.1, .01)) p.bob = Math.sin((u - 3.8) / .3 * Math.PI) * 2.6; return p;
}
/* На севере насестом бывает верхушка ограды, сушка рыбы или перила настила.
   После привала эта доска уже другая. Находим по пикселям под лапами. */
function seatRavens() {
  for (const r of RAVENS) {
    r.fright = 0; r.face = r.i & 1 ? 1 : -1;
    r.perch = G.props.find(p => {
      if (Math.abs(p.x - r.x0) > p.w / 2 + 2 || r.y0 >= p.y - 5) return false;
      const x = rn(r.x0 - p.x + p.ax), y = rn(r.y0 - p.y + p.ay);
      return p.raw.get(x, y) || p.raw.get(x, y + 1) || p.raw.get(x, y + 2);
    });
  }
}
function updRavens(dt) {
  for (const r of RAVENS) {
    r.t += dt; if (r.gone) continue; const d = P.x - r.x;
    if (r.s === 'sit') {
      const near = Math.abs(d) < 46 + r.i * 5 && Math.abs(P.y - r.y) < 200, noise = G.shake > 2.5 && Math.abs(d) < 170;
      const alarm = LAND.north && (r.fright || r.perch && (r.perch.s !== 'ok' || r.perch.sh > 0));
      if (near && !noise && !alarm && LAND.birdTrust?.(r)) continue;
      if (G.mode === 'play' && (alarm || (near || noise) && P.state !== 'rest')) {
        r.s = 'fly'; r.t = 0; r.face = d > 0 ? -1 : 1; r.vx = r.face * rnd(50, 80); r.vy = -rnd(60, 90);
        if (Math.abs(r.x - G.cam.x) < V.w * .7) snd('caw', r.x, .8);
        for (let i = 0; i < 4; i++) part(r.x, r.y - 4, rnd(-20, 20), rnd(-20, 10), rnd(.8, 1.6), hex('#1c2028'), { g: 26 });
      }
    }
    else { const climb = r.vy < -20, want = climb || (r.t + r.i) % 3.4 < 2.3 ? 1 : 0; r.flap = (r.flap ?? 1) + (want - (r.flap ?? 1)) * Math.min(1, dt * 5); r.ph = (r.ph || 0) + dt * TAU * (climb ? 4.6 : 3); r.vx += r.face * 40 * dt; r.vy += (Math.sin(r.t * 2.2) * 26 - 34 - r.vy) * dt; r.x += r.vx * dt; r.y += r.vy * dt; if (r.t > 7) r.gone = true; }
  }
}
function drawRavens(X, Y, w, SX, SY) {
  for (const r of RAVENS) {
    if (r.gone) continue; const x = X(r.x); if (x < -30 || x > w + 30) continue; const T = G.t, b = r.buf.clear(); let p, fx = 0;
    if (r.s === 'fly') { const o = smooth(clamp(r.t / .16, 0, 1)), k = r.flap ?? 1, c = Math.cos(r.ph || 0), q = Math.sin(r.ph || 0); p = { open: o, up: lerp(.16, c, k), tip: lerp(-14, q * 46 - 10, k), tilt: clamp(r.vy * .34, -34, 16), bob: -c * .9 * k + (1 - o) * -1.4, nod: 0, puff: 0, look: 1, lid: true, caw: r.t < .5 ? 1 : 0, belly: true }; } else p = ravenMood(r, T);
    ravenArt(b, 24, 28, p); b.outline(EDGE); b.canvas(r.cv); const y = r.s === 'fly' ? SY(r.y) : Y(r.y), sx = r.s === 'fly' ? SX(r.x) : x; if (r.face < 0) { g.save(); g.translate(sx, 0); g.scale(-1, 1); g.drawImage(r.cv, -24, y - 28); g.restore(); } else g.drawImage(r.cv, sx - 24, y - 28);
  }
}
/* стая вдали */
const flock = Array.from({ length: 6 }, (_, i) => ({ a: i * 1.3, r: 20 + i * 9, y: i * 7 % 23, s: .22 + i * .03 }));
function drawFlock(w, gy, ex, dusk) { g.fillStyle = dusk > .5 ? '#1a1418' : '#39443f'; const T = G.t, ox = w * .3 - ex * .05 + 60, oy = gy - Math.min(240, gy * .7); for (const f of flock) { const x = farX(ox + Math.cos(T * f.s + f.a) * f.r * 2.4), y = farY(oy + f.y + Math.sin(T * f.s + f.a) * f.r * .4), u = Math.sin(T * 7.8 + f.a * 3), v = PX(u * .9), z = PX(u * 1.5 + Math.sin(T * 7.8 + f.a * 3 - .9) * .8); g.fillRect(x, y, 1, 1); g.fillRect(x - 1, y + v, 1, 1); g.fillRect(x + 1, y + v, 1, 1); g.fillRect(x - 2, y + z, 1, 1); g.fillRect(x + 2, y + z, 1, 1); } }

/* ---------- ущелье: стены с водопадом, река, пар ---------- */
let fallArt = null, foreArt = null;
function buildFall() { const w = 26, h = 128, b = new Buf(w, h), r = ramp('#6f8a88 #8fa9a5 #b4c9c3 #dfeae2'); for (let x = 0; x < w; x++) { const e = Math.sin((x + .5) / w * Math.PI); for (let y = 0; y < h; y++) { const n = lerp(vnoise(x / 1.7, y / 15, 5), vnoise(x / 1.7, (y - h) / 15, 5), smooth(y / h)); if (n < .5 - e * .55) continue; b.d[y * w + x] = r[clamp(n * 5 - .6 | 0, 0, 3)]; } } fallArt = b.canvas(); }
const GORGE = [hex('#6d7f75'), hex('#3a4a44')];
function drawGorge(X, Y, w, h) {
  const x0 = X(BRIDGE.x0 - 14), x1 = X(BRIDGE.x1 + 14); if (x1 < 0 || x0 > w) return;
  const T = G.t, top = Y(-44), wy = Y(RIVER), L = Math.max(0, x0), R = Math.min(w, x1), cx = 1610 - V.ex, gx = farX(cx - 230 + (V.w / 2 - cx) * .2);
  g.save(); g.beginPath(); g.rect(L, top, R - L, h); g.clip(); g.fillStyle = '#141c18'; g.fillRect(L, wy - 20, R - L, h);
  /* сквозь пролом и своды видна туманная глубина */
  for (let i = 0; i < 10; i++) { const y0 = top + Math.round((wy - top) * i / 10); g.fillStyle = css(mix(GORGE[0], GORGE[1], i / 9)); g.fillRect(L, y0, R - L, Math.ceil((wy - top) / 10) + 1); }
  g.drawImage(W.gorgeFar, farX(cx - 260 + (V.w / 2 - cx) * .4), wy - 98); g.drawImage(W.gorge, gx, wy - 118);
  /* водопад */
  for (const [q, ww, a] of [[128, 26, .92], [306, 15, .7]]) { const o = PX(T * 118) % 128; g.globalAlpha = a; const ft = wy - 44; for (let y = wy - 256 + o; y < wy; y += 128) { const a0 = Math.max(0, ft - y), hh = Math.min(128, wy - y) - a0; if (hh > 0) g.drawImage(fallArt, 0, a0, ww, hh, gx + q, y + a0, ww, hh); } g.globalAlpha = 1; for (let i = 0; i < 9; i++) { const u = (T * (.7 + i * .06) + i * .37) % 1, k = Math.round((1 - u) * 5) + 1; g.globalAlpha = (1 - u) * .5; g.fillStyle = '#dfeae2'; g.fillRect(gx + q + ww / 2 + Math.round(Math.sin(i * 7.3) * (ww * .7 + u * 12)) - (k >> 1), wy - Math.round(u * 13) - 1, k, k > 3 ? 3 : 2); } g.globalAlpha = 1; }
  /* река: отражение идёт рябью, строка за строкой */
  for (let j = 0; j < 46; j++) { const y = wy + j * 2; if (y > h) break; const o = ((T * (9 + j * .5) + Math.sin(T * 1.7 + j * .8) * (1.5 + j * .16)) % 560 + 560) % 560; for (let x = x0 - PX(o); x < R; x += 560) g.drawImage(W.river, 0, j, 560, 1, x, y, 560, 2); }
  for (let i = 0; i < 22; i++) { const q = hash2(i, 1, 9), y = wy + 2 + (q * q * 60 | 0), s = Math.sin(T * (1 + q) + i * 2.4); if (s < .1) continue; const len = Math.round((5 + q * 16) * s), x = x0 + ((hash2(i, 2, 9) * 388 + T * (6 + q * 14)) % 388); g.globalAlpha = .5; g.fillStyle = '#a9c0b6'; g.fillRect(PX(x - len / 2), y, len, 1); } g.globalAlpha = 1;
  /* отражение быков дробится рябью */
  for (const p of [1430, 1550, 1670, 1790]) for (let y = wy + 12, j = 0; y < h && j < 34; y += 2, j++) { g.globalAlpha = .5 * (1 - j / 34); g.fillStyle = '#0b1311'; const o = PX(Math.sin(T * 1.9 + j * .9 + p) * (1 + j * .13)), k = 15 - (j % 5 === 3 ? 4 : 0); g.fillRect(X(p) - k + o, y, k * 2, 2); } g.globalAlpha = 1;
  /* пена у опор и круги от падения */
  for (const p of [1430, 1550, 1670, 1790]) for (let i = 0; i < 5; i++) { const s = Math.sin(T * 2.4 + i * 1.7 + p), x = X(p) + (i - 2) * 6; g.fillStyle = s > 0 ? '#c4d4ca' : '#7f988e'; g.fillRect(PX(x + s), wy + 14 + (i & 1), 5, 1); }
  if (G.splash) { const s = G.splash, u = s.t / 1.6; for (const k of [1, .6]) { const r = Math.round((8 + u * 46) * k); g.globalAlpha = (1 - u) * .8; g.fillStyle = '#dfeae2'; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; g.fillRect(X(s.x) + Math.round(Math.cos(a) * r), wy + 5 + Math.round(Math.sin(a) * r * .22), 2, 1); } } g.globalAlpha = 1; }
  drawFish(X, wy, w); for (const [v, a, dy] of [[9, .75, -40], [-6, .5, -14]]) { g.globalAlpha = a; const o = ((T * v + 900) % 512 + 512) % 512; for (let x = x0 - o; x < R; x += 512) g.drawImage(W.fog, PX(x), wy + dy); } g.globalAlpha = 1; g.restore();
}
/* холодный пар поднимается над мостом и перед ним */
/* от, до, высота земли, подъём, густота, ход, мягкость края */
const MISTS = [[1320, 1880, 42, 40, .5, 11, 90], [770, 1090, 6, 44, .42, -8, 80], [2280, 2620, 48, 46, .3, 7, 90]];
function drawMist(X, Y, w) { for (const [a, z, h, up, k, v, e] of MISTS) mistBand(X, Y, w, a, z, Y(-h) - up, k, v, e); }

/* ---------- люлька каменщиков, свечи ---------- */
const GLOWS = [[2398, 72], [2366, 44], [2456, 44]]; /* тепло от огарков у земли */
function drawRigs(X, Y, w) {
  const l = LEDGES0.find(l => l.id === 'cradle'), cr = CRADLE, x = l ? X((l.x0 + l.x1) / 2) : -999; if (x > -90 && x < w + 90) {
    const s = Math.round(Math.sin(G.t * .9) * 1.4 + wind(l.x0, G.t) * 1.2), y = Y(-l.h + cr.y), top = Y(-250), rope = (a, b, c, d) => { const n = Math.max(1, Math.abs(d - b)); for (let i = 0; i <= n; i++) { g.fillStyle = i % 4 < 2 ? '#b59c66' : '#6a5636'; g.fillRect(Math.round(lerp(a, c, i / n)), b + i, 1, 1); } }; const rx = x + 2, q = Math.round(s * .5), wx = X(1998) + 3; rope(wx, Y(-48 - 23), X(1987), Y(-249)); if (cr.s === 'down' || cr.s === 'fall') { rope(rx, top, rx + q * 3, top + 46); rope(rx, y - 13, x - 22, y - 2); rope(rx, y - 13, x + 22, y - 2); g.drawImage(SPR.cradle, x - 25, y - 4); } else { rope(rx, top, rx + q, y - 34); rope(rx + q, y - 34, x - 22 + s, y - 2); rope(rx + q, y - 34, x + 22 + s, y - 2); g.fillStyle = '#7c7d70'; g.fillRect(rx + q - 2, y - 36, 5, 4); g.drawImage(SPR.cradle, x - 25 + s, y - 4); } }
  for (const c of CANDLES) { const q = X(c[0]); if (q < -4 || q > w + 4) continue; const k = Math.sin(G.t * 9 + c[0] * 1.7), y = Y(c[1]); g.fillStyle = '#ffd36a'; g.fillRect(q - 1, y - 2 - (k > .3 ? 1 : 0), 1, 2 + (k > .3 ? 1 : 0)); g.fillStyle = '#fff3c4'; g.fillRect(q - 1, y - 1, 1, 1); }
  for (const [x, r] of GLOWS) addLight(x, ground(x) - 9, r, '#ff9448', .62 + Math.sin(G.t * 7 + x) * .06, .24);
}

/* каменный лик над вратами: глаза тлеют, пока страж жив, и разгораются вместе с его сердцем */
let faceK = 0; const FACEYE = { b: null, cv: [document.createElement('canvas'), document.createElement('canvas')] };
function drawFace(X, Y, w) {
  const B = G.foes.find(f => f.boss), to = !B || B.dead || B.state === 'statue' ? 0 : B.phase === 2 ? 1 : .3; faceK += (to - faceK) * .03; const x = X(GATE.x); if (faceK < .02 || x < -120 || x > w + 120) return;
  /* квадратные глаза, как у всех, только каменные и величиной с ладонь: сперва тлеют углём, с пробуждением сердца из них вырываются языки */
  const y = Y(-48 - 236 - 88), k = faceK * (.92 + Math.sin(G.t * 6.3) * .05 + Math.sin(G.t * 17) * .03), hot = smooth((faceK - .34) / .5), c = Fire.pal, q = FACEYE; q.b = q.b || [new Buf(28, 44), new Buf(28, 44)];
  [-1, 1].forEach((d, i) => { const b = q.b[i].clear(), T = G.t + i * 7.3, m = n => c[clamp(n - (hot > .5 ? 0 : hot > .12 ? 1 : 2), 0, 5)]; if (hot > .04) { flameBed(b, 8, 20, () => 32, x => hot * (1 - Math.abs(x - 14) * .05), T, { pal: c, step: 3.4, h: 29, r: 4.4, seed: 3 + i, under: 0 }); for (let e = 21; e < 32; e++) { const z = Math.round((e - 21) * .32); b.rect(0, e, 4 + z, 1, 0); b.rect(24 - z, e, 4 + z, 1, 0); } } b.rect(7, 26, 14, 14, m(2)); b.rect(8, 27, 12, 12, m(3)); b.rect(9, 28, 10, 10, m(4)); b.rect(11, 31, 6, 5, m(5)); for (const [e, f] of [[7, 26], [20, 26], [7, 39], [20, 39]]) b.set(e, f, m(1)); b.canvas(q.cv[i]); g.globalAlpha = clamp(faceK * 3.4, 0, 1); g.drawImage(q.cv[i], x + d * 32 - 14, y - 33); });
  g.globalAlpha = 1; for (const d of [-1, 1]) addLight(GATE.x + d * 32, -48 - 236 - 88, 70, '#ff7a2a', k, .55); addLight(GATE.x, -48 - 236 - 60, 120, '#c8501a', k * .8, .1);
  if (faceK > .7 && Math.random() < .12) part(GATE.x + (Math.random() < .5 ? -1 : 1) * rnd(22, 42), -48 - 236 - 86, rnd(-10, 10), rnd(-34, -12), rnd(.8, 1.8), pick(C.ember), { g: -8, glow: true, floor: false });
}

/* ---------- ближний план: проносится перед самым объективом ---------- */
const FORE = [[330, 'top', 0], [610, 'fern', 0], [800, 'top', 1], [1010, 'fern', 1], [1340, 'column', 0], [1840, 'column', 1], [2110, 'stone', 1], [2230, 'top', 2], [2700, 'stone', 0], [2960, 'column', 1]];
/* то, что проходит у самого объектива: тёмное, не в фокусе */
function buildFore() {
  const pr = ramp('#040706 #070e0b #0b1711 #112318 #193121 #23432b'), dk = ramp('#060605 #0b0b09 #11110e #191914 #22221b #2d2d25 #3a3a30 #4a4a3e'), wd = ramp('#060504 #0c0907 #15100b #1f1710 #2b2016 #392b1d #4a3826 #5d4831'), S = foreArt = {}, out = (b, k = 1.7) => soften(calm(b).canvas(), k);
  /* еловая ветвь входит сверху; третья — голая */
  S.top = [0, 1, 2].map(k => { const b = new Buf(210, 118), R = rng(30 + k), dir = k === 1 ? -1 : 1, x0 = dir > 0 ? 6 : 204, at = u => [x0 + dir * u * 176, -10 + u * 34 + u * u * 30]; if (k < 2) for (let i = 10; i >= 0; i--) { const u = i / 11, [x, y] = at(u), L = 56 * (1 - u * .62) * R.range(.8, 1.1); paw(b, x, y, dir, L, L * .55, 11 * (1 - u * .4), pr, 2 + (R() < .4 ? 1 : 0), R); paw(b, x, y + 2, -dir, L * .5, L * .42, 9 * (1 - u * .4), pr, 1 + (R() < .3 ? 1 : 0), R); }
    else for (let i = 0; i < 9; i++) { const u = .1 + i / 10, [x, y] = at(u), a = R.range(.3, 1.2), L = R.range(20, 46) * (1 - u * .5); b.path([x, y, x + dir * Math.cos(a) * L * .5, y + Math.sin(a) * L * .6, x + dir * Math.cos(a * .6) * L, y + Math.sin(a) * L], dk[2], 2); b.path([x + dir * Math.cos(a) * L * .5, y + Math.sin(a) * L * .6, x + dir * L * .4, y + L * 1.05], dk[1]); }
    const p = []; for (let i = 0; i <= 12; i++) p.push(...at(i / 12)); b.path(p, k < 2 ? pr[0] : dk[1], k < 2 ? 2 : 4); return out(b); });
  S.fern = [0, 1].map(k => { const b = new Buf(130, 80), R = rng(40 + k); for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .27 + R.range(-.08, .08), L = R.range(42, 66), m = R() < .5 ? 0 : 1; for (let j = 0; j < L; j++) { const u = j / L, x = 65 + Math.cos(a) * j, y = 80 + Math.sin(a) * j + u * u * 22 * Math.abs(Math.cos(a)); b.set(x, y, pr[1]); if (j > 6 && j % 4 === 0) { const s = (1 - u) * 13 + 2; for (const d of [-1, 1]) quill(b, x, y, a + d * 1.15, s, 3.4, pr[m + (d > 0 ? 2 : 1)]); } } } return out(b, 1.5); });
  S.stone = [0, 1].map(k => { const b = new Buf(150, 70); boulderOf(b, 58, 78, 104, 54 + k * 10, 60 + k, { r: dk, moss: 0 }); boulderOf(b, 118, 76, 50, 30, 64 + k, { r: dk, moss: 0 }); return out(b); });
  S.column = [0, 1].map(k => { const b = new Buf(150, 96); if (k) { drumBlock(b, 26, 112, 42, 100, 5); } else column(b, 66, 100, 46, 58, 4, { side: 14, kinds: ['oct'], cut: 1, moss: 0 }); const q = new Buf(150, 96); q.blit(b, 0, 0, false, c => mix(mix(c, hex('#0a0a08'), .8), hex('#1a1610'), .2)); boulderOf(q, 118, 102, 44, 26, 70 + k, { r: dk, moss: 0 }); return out(q); });
  S.cross = [0, 1].map(k => { const b = new Buf(90, 92); if (k) { b.path([48, 92, 43, 22], dk[2], 4); b.path([26, 40, 62, 36], dk[3], 4); b.rect(41, 14, 5, 9, dk[4]); b.path([49, 92, 44, 22], dk[4]); } else { b.path([44, 92, 48, 18], wd[2], 7); b.path([48, 92, 52, 18], wd[4], 2); b.path([22, 38, 74, 44], wd[2], 7); b.path([22, 35, 74, 41], wd[4], 2); for (const [x, y] of [[40, 34], [44, 34], [40, 44]]) b.path([x, y, x + 14, y + 10], wd[5]); } const R = rng(50 + k); for (let i = 0; i < 12; i++) quill(b, 16 + i * 5, 92, -Math.PI / 2 + R.range(-.5, .5), R.range(12, 26), 4, pr[R.int(0, 2)]); return out(b); });
  S.post = [0].map(() => { const b = new Buf(90, 100); b.path([36, 100, 38, 20], wd[2], 9); b.path([41, 100, 43, 20], wd[4], 2); b.poly([10, 30, 60, 24, 74, 31, 60, 40, 10, 44], wd[3]); b.path([10, 30, 60, 24, 74, 31], wd[5]); const R = rng(9); for (let i = 0; i < 13; i++) quill(b, 6 + i * 6, 100, -Math.PI / 2 + R.range(-.5, .5), R.range(14, 30), 4.4, pr[R.int(0, 2)]); return out(b); });
  S.chain = [0, 1].map(k => { const b = new Buf(60, 150), n = k ? 12 : 9; for (const [x0, m] of [[22, n], [40, n - 5]]) for (let i = 0; i < m; i++) { const y = -4 + i * 11, x = x0 + Math.sin(i * .5 + k) * 1.4; if (i & 1) { b.ellipse(x, y + 5, 3.4, 6.6, dk[3]); b.ellipse(x, y + 5, 1.2, 4, 0); for (let q = -4; q <= 4; q++) b.set(x, y + 5 + q, 0); b.path([x + 2, y, x + 3, y + 5, x + 2, y + 10], dk[6]); } else { b.rect(x - 1, y - 1, 3, 13, dk[2]); b.rect(x + 1, y - 1, 1, 13, dk[5]); } } if (k) { b.path([22, n * 11 - 4, 22, n * 11 + 6, 28, n * 11 + 13, 34, n * 11 + 7], dk[4], 3); } return out(b, 1.5); });
  S.cloth = [0].map(() => { const b = new Buf(90, 130), rd = ramp('#0f0505 #1c0908 #2b0e0b #3d1510'); for (let x = 8; x < 78; x++) { const l = 74 + fbm(x / 9, 2, 5, 2) * 60 - Math.abs(x - 44) * .4; for (let y = 0; y < l; y++) { const f = Math.sin(x / 6.4 + y / 44) + Math.sin(x / 13); b.set(x, y, rd[clamp(1.5 + f * .9 | 0, 0, 3)]); } } return out(b); });
}
/* top: ветви рисуются поверх травы, камни и обломки — в ней */
const HANG = { top: 2.4, chain: 1.2, cloth: 5 };
function drawFore(top, ex, w, y0) { const T = G.t; for (const [x, k, i] of FORE) { const up = HANG[k]; if (!!up !== top) continue; const c = foreArt[k][i], sx = farX((x - ex - V.w / 2) * 1.5 + V.w / 2 - c.width / 2); if (sx > w || sx + c.width < 0) continue; if (up) { const o = wind(x, T) * up; for (let j = 0; j < c.height; j += 6) g.drawImage(c, 0, j, c.width, 6, sx + PX(o * j / c.height + Math.sin(T * 1.6 + j * .12) * .6), j - 14, c.width, 6); } else g.drawImage(c, sx, y0 + 74 - c.height); } }

/* ---------- всё вместе ---------- */
function buildNature() { buildTufts(); sow(sowRoad); buildTrees(); buildRavens(); buildFall(); buildFore(); const b = new Buf(50, 12); planks(b, 1, 49, 4, 71); b.outline(EDGE); SPR.cradle = b.canvas(); }
function updNature(dt) {
  const T = G.t, a = G.cam.x - V.w / 2 - 40, z = a + V.w + 80, feet = []; if (!P.air && !P.spiked && Math.abs(P.y - ground(P.x)) < 3) feet.push([P.x, 12, clamp(Math.abs(P.vx) / 90, .55, 1.3)]); for (const f of G.foes) if (!f.apart && f.x > a && f.x < z && !(f.lift < -6)) feet.push([f.x, f.boss ? 34 : f.state === 'down' ? 18 : 12, f.boss ? 1.4 : 1]);
  for (const l of TUFTS) for (const t of l) { if (t.x < a || t.x > z) { t.b = t.q = 0; continue; } let to = wind(t.x, T) * .62 * t.flex; for (const [x, r, k] of feet) { const d = t.x - x; if (Math.abs(d) < r) to += (d < 0 ? -1 : 1) * (1 - Math.abs(d) / r * .6) * k; } t.q += ((clamp(to, -1.1, 1.1) - t.b) * 120 - t.q * 9) * dt; t.b += t.q * dt; if (Math.abs(t.b) > 1.2) { t.b = Math.sign(t.b) * 1.2; t.q *= -.2; } }
  for (const s of BUSHES) { const d = s.x - P.x, near = Math.abs(d) < s.w * .5 && level(ground(s.x), 26) ? Math.sign(d || 1) * Math.abs(P.vx) / 40 : 0; s.q += ((near - s.b) * 90 - s.q * 7) * dt; s.b += s.q * dt; }
  updRavens(dt); if (G.splash && (G.splash.t += dt) > 1.6) G.splash = null;
  /* листья и хвоя в лесу, пепел у Чертога */
  if (!G.calm && Math.random() < dt * 1.6) { const x = a + rnd(V.w + 120), k = LAND.fall(x); if (k) part(x, P.y - rnd(90, 190), rnd(8, 34), rnd(12, 26), rnd(3, 5), k.length > 1 ? pick(k) : k[0], { g: 0, floor: false, s: k.length > 1 ? 2 : 1, leaf: true }); }
  /* приземление, перекат и рубка у земли */
  const s = P.state, low = Math.abs(P.y - ground(P.x)) < 3; if (low && ATK[s] && !ATK[s].airy) { const q = ATK[s], t = P.t; if (t > q.from + .02 && t < q.to + .03 && (q.heavy || q.spin || q.cut > 40)) mow(P.x + (P.face > 0 ? 8 : -q.reach + 4), P.x + (P.face > 0 ? q.reach - 4 : -8)); } if (low && s === 'roll' && P.t < .05) ruffle(P.x, 34, 7);
}
