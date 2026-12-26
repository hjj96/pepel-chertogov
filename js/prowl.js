'use strict';
/* Обход. Пока хозяин Хольма спит, его медведь ходит вокруг корчмы. Изнутри видны только щели: лучи гаснут один за другим,
   потом темнеет дыра, и в неё смотрит глаз. Замрёшь — пройдёт мимо. Шевельнёшься — сквозь доски придёт лапа. */

Object.assign(SFX, {
  /* шаг за стеной: доски гудят, на полке звякнуло */
  prowlStep: (v, p, a) => { a.o({ f: 58, f2: 30, d: .42, a: .008, v: .62 * v, pan: p, echo: .3 }); a.n({ type: 'lowpass', f: 240, f2: 90, d: .22, v: .34 * v, pan: p }); a.o({ w: 'triangle', f: 176, f2: 150, d: .16, a: .02, dl: .05, v: .06 * v, pan: p }); for (const d of [.09, .15, .24]) a.o({ f: 2300 + Math.random() * 900, d: .05, v: .018 * v, dl: d, pan: p }); },
  prowlBreath: (v, p, a) => { a.n({ f: 300, f2: 620, d: .5, a: .22, v: .3 * v, q: 1.1, pan: p }); a.n({ type: 'lowpass', f: 900, f2: 220, d: .8, a: .05, v: .4 * v, dl: .56, pan: p, echo: .2 }); a.o({ w: 'sawtooth', f: 62, f2: 44, d: .7, a: .06, v: .12 * v, lp: 260, trem: 19, dl: .56, pan: p }); },
  /* глаз открылся: низкий тон и сердце в ушах */
  prowlEye: (v, p, a) => { for (const [f, d] of [[55, -7], [55, 7], [82.5, 0], [116.5, 4]]) a.o({ w: 'sawtooth', f, f2: f * 1.03, det: d, d: 3.6, a: 1, v: .08 * v, lp: 360, pan: p, echo: .3 }); a.n({ type: 'highpass', f: 4200, d: 2.6, a: 1, v: .012 * v, pan: p }); },
  pulse: (v, p, a) => { a.o({ f: 66, f2: 40, d: .15, a: .006, v: .5 * v }); a.o({ f: 58, f2: 36, d: .18, a: .006, v: .36 * v, dl: .2 }); },
});
Object.assign(LOUD, { prowlStep: 1.8, prowlBreath: 2, prowlEye: 1.8, pulse: 1.8 });

const PWX = TAVHOLE[0], PWH = TAVHOLE[1], PWK = 2.5;
/* s: off, hush — шаги вдалеке, walk — идёт за стеной, sniff — встал у дыры, eye — смотрит, rage — заметил, paw — бьёт, leave — уходит */
const PROWL = { s: 'off', t: 0, b: null, F: -1, lid: 0, gx: 0, gy: 0, tx: 0, pup: 1, wait: 0, side: 0, home: 0, cue: 0, st: 0, lit: -1, paws: [], n: 0, hp: 0, mask: null, torn: null, nose: 0, near: 0, dim: 0, cov: 0, gapT: 0, fr: 0 };
const PWGAP = TAVGAP.map(([x, w, h, h0]) => ({ x: x + w / 2, w, h, h0, k: 0 })), prowlOn = () => PROWL.s !== 'off';

/* ---------- лучи из щелей ---------- */
/* солнце низко и справа, за стеной: из каждой щели свет косо ложится на пол */
const tavBeam = i => made('tavbeam' + i, () => {
  const { w, h, h0 } = PWGAP[i], sl = Math.round(h * .52), W2 = sl + w + 8, H = h + 3, c = document.createElement('canvas'); c.width = W2; c.height = H; const q = c.getContext('2d');
  for (let y = 0; y < h; y++) { const u = y / h, x = sl * (1 - u) + 4, a = .46 * (1 - u * .6), low = h - y < h0 ? 1 : 0; q.fillStyle = `rgba(255,176,104,${a.toFixed(3)})`; q.fillRect(Math.round(x), y, w + Math.round(u * 1.6), 1); q.fillStyle = `rgba(255,160,90,${(.12 * (1 - u * .5)).toFixed(3)})`; const end = low ? lerp(sl + 4, x, (h - y) / Math.max(1, h0) * .0 + 1 - (h - y) / Math.max(1, h0)) : sl + 4; if (end > x + w) q.fillRect(Math.round(x + w), y, Math.round(end - x - w), 1); }
  q.fillStyle = 'rgba(255,206,140,.5)'; q.fillRect(3, H - 3, w + 3, 1); q.fillStyle = 'rgba(255,176,104,.3)'; q.fillRect(1, H - 2, w + 6, 1); return { cv: c, sl };
});
/* дыры: одна от сучка, остальные пробила лапа. Из каждой падает широкий сноп */
const PWALL = [], pwHole = (x, h, rx, ry) => { PWALL.push({ x, h, rx, ry, k: 0 }); for (const q of PWGAP) q.in = PWALL.some(o => Math.abs(o.x - q.x) < o.rx - 1); };
const tavShaft = o => made('tavshaft' + [o.rx, o.ry, o.h], () => {
  const { h, rx, ry } = o, sl = Math.round(h * .52), W2 = sl + rx * 2 + 14, H = h + ry + 3, ox = sl + rx + 8, c = document.createElement('canvas'); c.width = W2; c.height = H; const q = c.getContext('2d');
  for (let v = h + ry; v >= 0; v--) { let a = 1e9, z = -1e9; for (let i = -rx; i <= rx; i++) { const t = ry * Math.sqrt(1 - (i / rx) ** 2), lo = Math.max(v, h - t), hi = h + t; if (hi < v) continue; a = Math.min(a, i - (hi - v) * .52); z = Math.max(z, i - (lo - v) * .52); } if (z <= a) continue; for (let x = Math.ceil(a); x <= z; x++) { const n = vnoise((x + (h - v) * .52) / 4.6, 3, 4404), e = Math.min(x - a, z - x), k = (.07 + .09 * n) * (e < 1.5 ? .45 : 1) * (v > h - ry && x > -rx ? .4 : 1); q.fillStyle = `rgba(255,172,102,${k.toFixed(3)})`; q.fillRect(ox + x, h + ry - v, 1, 1); } }
  q.fillStyle = 'rgba(255,196,130,.34)'; q.fillRect(ox - sl - rx + 2, H - 3, rx * 2 - 4, 1); q.fillStyle = 'rgba(255,170,100,.24)'; q.fillRect(ox - sl - rx - 1, H - 2, rx * 2 + 2, 1); return { cv: c, ox, sl };
});
function drawTavBeams(X, Y, w) {
  const open = tavOpen(); if (open < .02 || X(TAV.x0) > w + 20 || X(TAV.x1) < -20) return; g.globalCompositeOperation = 'lighter';
  const motes = (i, x, h, sl, wd, a, n) => { for (let j = 0; j < n; j++) { const u = (hash2(i, j, 4401) + G.t * (.03 + .02 * hash2(j, i, 4402))) % 1, k = Math.sin(u * Math.PI) * (.4 + .6 * Math.max(0, Math.sin(G.t * 1.6 + i + j * 2))); g.globalAlpha = a * k * .8; g.fillStyle = '#ffd9a0'; g.fillRect(X(x) - Math.round(sl * u) + Math.round((hash2(i, j, 4403) - .5) * wd), Y(-h * (1 - u)), 1, 1); } };
  for (const [i, q] of PWGAP.entries()) { const a = open * (1 - q.k) * (.82 + .18 * Math.sin(G.t * .9 + i * 1.7)); if (q.in || a < .02) continue; const { cv, sl } = tavBeam(i); g.globalAlpha = a; g.drawImage(cv, X(q.x - q.w / 2) - sl - 4, Y(-q.h)); motes(i, q.x, q.h, sl, 4, a, 3); }
  for (const [i, o] of PWALL.entries()) { const a = open * (1 - o.k) * (.9 + .1 * Math.sin(G.t * .7 + i)); if (a < .02) continue; const { cv, ox, sl } = tavShaft(o); g.globalAlpha = a; g.drawImage(cv, X(o.x) - ox, Y(-o.h - o.ry)); motes(20 + i, o.x, o.h + 6, sl, o.rx * 1.6, a, 9); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (open < .3) return; for (const q of PWGAP) if (!q.in && q.k < .9) addLight(q.x - q.h * .3, -q.h * .4, 28, '#ffb070', .42 * (1 - q.k) * open, .1); for (const o of PWALL) if (o.k < .9) addLight(o.x - o.h * .3, -o.h * .5, 48, '#ffae6c', .6 * (1 - o.k) * open, .12);
}

/* ---------- за стеной ---------- */
class Prowler extends Bruin {
  constructor(x, F) { super(x, 'ash', { face: F, form: 0, heat: .7, peer: 0 }); this.y = 0; this.pf = F; this.claws = null; }
  pose() { const p = { ...UR_LOW }; if (Math.abs(this.vx) > 4) bearGait(p, this.ph, this.vx, this.k); const u = this.peer; if (u > 0) { p.na += 17 * u; p.hd -= 8 * u; p.nl += 1.6 * u; p.cy += 2 * u; p.hk += .4 * u; } return p; }
}
/* морда вплотную к доскам. Холст 48×38, середина в 24,19. Сначала нюхает нос, потом его место занимает глаз */
const PWE = { f: UR.ash.f, i: ramp('#2a0d05 #6a270a #a9470f #e67a18 #ffae3e #ffdf90'), k: hex('#0b0503'), s: hex('#2c1009'), n: ramp('#070505 #120c0d #211719 #35272a #54423f #857069 #d9c8b4') }, _pwe = [0, 1].map(() => ({ b: new Buf(48, 38), cv: null }));
/* дыхание носа: меньше нуля — тянет воздух, больше — выдыхает жар */
const pwBreath = t => { for (const a of [.35, 1.2]) { const u = t - a; if (u > 0 && u < .5) return -Math.sin(u / .5 * Math.PI); if (u >= .56 && u < 1.05) return Math.sin((u - .56) / .49 * Math.PI); } return 0; };
function noseArt(q) {
  const o = _pwe[1], b = o.b.clear(), T = G.t, br = q.s === 'sniff' ? pwBreath(q.t) : 0, cx = 24 + (br < 0 ? Math.sin(T * 41) * .8 : 0), cy = 17 + (br < 0 ? -1 + Math.sin(T * 33) * .9 : br * 1.3), R = PWE.f, N = PWE.n, fl = 1 - br * .3;
  /* мочка: широкая сверху, клином к губе */
  const pad = y => y < -7 || y > 7.4 ? 0 : y < -3.4 ? 10.4 * Math.sqrt(1 - ((-3.4 - y) / 4) ** 2) : y < .6 ? 10.4 : lerp(10.4, 1.6, ((y - .6) / 6.8) ** .8);
  for (let y = 0; y < 38; y++) for (let x = 0; x < 48; x++) {
    const dx = x - cx, dy = y - cy, s = Math.abs(dx), h = pad(dy), lip = 9.4 + s * .5 - s * s * .028; let c;
    if (s < h) {
      const v = 2.3 - dy * .2 - s * .04 + (vnoise(x / 1.5, y / 1.5, 4417) - .5) * 1.1; c = N[clamp(Math.round(v), 1, 4)]; if (h - s < 1.1) c = N[0]; if (s < .7 && dy > .5) c = N[0];
      /* ноздри — запятые, раструбом наружу */ const X = s - 5.4, Y = dy - 1, e = (X / (2.5 * fl)) ** 2 + ((Y + X * .5) / (2.1 * fl)) ** 2; if (e < 1 || s > 6 && s < 10 && Math.abs(dy + .6 + (s - 6) * .55) < .7 * fl) c = N[0]; else if (dy < 0 && e < 2.1 && s < 7) c = N[3];
      if (dy < -4.4 && dy > -6.1 && dx < -.5 && dx > -6) c = N[6]; else if (dy < -3.2 && dy > -4.6 && dx < -5.6 && dx > -8) c = N[5]; else if (dy < -4.6 && dy > -5.8 && dx > 2.6 && dx < 5) c = N[4];
    } else {
      /* короткая шерсть: на переносице вверх, на щеках в стороны */ const a = dy < -4 ? Math.atan2(dy, dx * .5) : Math.atan2(dy + 5, dx * 1.6), r = Math.hypot(dx, dy), n = vnoise(a * 11 + 40, r / 3.4, 4415), lit = dy < -3 ? 3.1 - s * .1 : dy < lip ? 2.7 - s * .09 : .5; c = R[clamp(Math.round(lit + (n - .5) * 2.6), 0, 5)];
      if (s < h + 1.5) c = R[0]; if (dy > 7 && s < .8 || Math.abs(dy - lip) < .8) c = N[0]; if (dy < lip - 1 && dy > 1 && s > 11 && s < 17 && (Math.round(s) * 3 + Math.round(dy) * 2) % 7 === 0) c = R[0];
    }
    b.d[y * 48 + x] = c;
  }
  o.cv = b.canvas(o.cv); return o.cv;
}
function eyeArt(q) {
  const o = _pwe[0], b = o.b.clear(), F = q.F, T = G.t, lid = q.lid, cx = 24 + Math.round(Math.sin(T * 1.1) * .6), cy = 18 + Math.round(Math.sin(T * 1.7) * .7), R = PWE.f, rage = q.s === 'rage' ? 1 : 0, RX = 13, RY = 9.6;
  for (let y = 0; y < 38; y++) for (let x = 0; x < 48; x++) {
    const dx = x - cx, dy = y - cy, a = Math.atan2(dy * 1.25, dx), r = Math.hypot(dx, dy * 1.25), n = vnoise(a * 7 + 30, r / 6, 4411) * .7 + vnoise(x / 2.2, y / 3.6, 4412) * .5; let c = R[clamp(Math.round(n * 3.4 + (dy < 0 ? .5 : -.2) - .3), 0, 4)];
    /* сомкнутые веки сходятся почти по прямой, поэтому закрытый глаз не похож на рот */
    const u = dx / RX, w = Math.sqrt(Math.max(0, 1 - u * u)), up = -RY * w, lo = RY * .84 * w, mid = 1.6 * w + u * F * 1.2, brow = rage * (u * F * .5 + .5) * 5, top = lerp(mid - .5, up + brow, lid), bot = lerp(mid + .5, lo, Math.min(1, lid * 1.5));
    if (Math.abs(u) < 1) {
      if (dy > top && dy < bot) { const ix = q.gx * 4, iy = q.gy * 2.4, e = Math.hypot(dx - ix, dy - iy), pr = lerp(1.2, 4.2, q.pup), ph = lerp(7, 4.5, q.pup), an = Math.atan2(dy - iy, dx - ix), fib = hash2(Math.round(an * 6), 3, 4413) * .9; c = lid < .06 ? R[0] : ((dx - ix) / pr) ** 2 + ((dy - iy) / ph) ** 2 < 1 ? PWE.k : e < 9.6 ? PWE.i[clamp(Math.round(5.3 - e * .5 + fib - (dy < top + 2 ? 1.4 : 0)), 1, 5)] : e < 10.8 ? PWE.i[0] : PWE.s; }
      else if (dy > top - 1.6 && dy <= top) c = R[lid > .05 ? 5 : 3]; else if (dy >= bot && dy < bot + 1.4) c = R[lid > .05 ? 3 : 1]; else if (Math.abs(dy - top + 4.6 + w) < .7 || Math.abs(dy - bot - 3.4) < .6 && Math.abs(u) < .7) c = R[1]; else if (dy > top - 4 && dy < bot + 3) c = R[dy < 0 ? 3 : 2];
    } else if (Math.abs(u) < 1.24 && Math.abs(dy - u * F * 1.2) < 2 - (Math.abs(u) - 1) * 7) c = R[0];
    b.d[y * 48 + x] = c;
  }
  if (lid > .2) { const ix = cx + q.gx * 4, iy = cy + q.gy * 2.4; b.rect(Math.round(ix - 5), Math.round(iy - 5), 3, 2, hex('#fff6d8')); b.set(Math.round(ix - 5), Math.round(iy - 3), hex('#fff6d8')); b.set(Math.round(ix + 3), Math.round(iy + 4), PWE.i[5]); }
  /* вокруг глаза тлеют трещины */
  for (const [i, L] of [[15, -3, 19, -7, 21, -13], [-15, 3, -18, 8, -23, 9], [7, 11, 9, 15, 7, 19], [-9, -11, -13, -14, -12, -19]].entries()) { const h = .5 + .5 * Math.sin(T * 3 + i * 2), P = L.map((v, j) => (j & 1 ? cy : cx) + v); b.path(P.map((v, j) => j & 1 ? v + 1 : v), R[0], 2); b.path(P, GLOW[h > .6 ? 2 : h > .25 ? 1 : 0], 1); }
  o.cv = b.canvas(o.cv); return o.cv;
}
/* где стена сквозная: по этой трафаретке всё, что за ней, видно только в щели и дыры */
function wallMask() {
  const q = PROWL; if (q.mask && q.maskW === W) return q.mask; const w = TAV.x1 - TAV.x0, h = 64, c = document.createElement('canvas'), p = c.getContext('2d'); c.width = w; c.height = h; p.fillStyle = '#000'; p.fillRect(0, 0, w, h); p.globalCompositeOperation = 'destination-out'; p.drawImage(W.back, TAV.x0, WORLD_UP - h, w, h, 0, 0, w, h); q.mask = c; q.maskW = W; return c;
}
const _behind = document.createElement('canvas');
function drawBehind(X, Y, w) {
  const q = PROWL, b = q.b; if (!b || tavOpen() < .02 || b.form < .02) return; const c = _behind, x0 = TAV.x0, W2 = TAV.x1 - x0, H = 64, F = b.face; if (c.width !== W2) { c.width = W2; c.height = H; } const p = c.getContext('2d'); p.globalCompositeOperation = 'source-over'; p.globalAlpha = 1; p.clearRect(0, 0, W2, H); p.imageSmoothingEnabled = false;
  /* в щели видно немного: рисовать его каждый кадр незачем */ if (!b.drawn || ++q.fr % (q.s === 'walk' || q.s === 'leave' ? 2 : 4) === 0) { b.draw(); b.drawn = true; } p.save(); p.translate(Math.round(b.x - b.rx * F) - x0, Math.round(H + b.y - b.ry)); p.scale(F, 1); p.drawImage(b.cv, 0, 0); p.restore();
  if (q.nose > .02) { p.globalAlpha = Math.min(1, q.nose * 1.6); p.drawImage(noseArt(q), PWX - x0 - 24 + Math.round((1 - smooth(q.nose)) * 12 * -F), H - PWH - 18 + Math.round((1 - smooth(q.nose)) * 9)); }
  if (q.nose > .05) addLight(PWX - 4, -PWH + 4, 30, '#ffc890', .95 * q.nose, .04); if (q.near > .02) { p.globalAlpha = Math.min(1, q.near * 1.6); p.drawImage(eyeArt(q), PWX - x0 - 24 + Math.round((1 - smooth(q.near)) * 14 * -F), H - PWH - 18); } p.globalAlpha = 1;
  p.globalCompositeOperation = 'destination-in'; p.drawImage(wallMask(), 0, 0); g.drawImage(c, X(x0), Y(-H));
  /* взгляд ложится в комнату янтарным пятном */
  if (q.lid > .05) { const a = q.lid * (.9 + .1 * Math.sin(G.t * 7)), x = X(PWX), y = Y(-PWH), tx = X(q.tx), F0 = Y(-1); g.globalCompositeOperation = 'lighter'; for (const [k, r] of [[.05, 30], [.075, 20], [.1, 10]]) { g.globalAlpha = k * a; g.fillStyle = '#ffb24a'; g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x + 9, y); g.lineTo(tx + r, F0); g.lineTo(tx - r, F0); g.fill(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; addLight(q.tx, -20, 52, '#ffb24a', 1.05 * a, .16); addLight(PWX, -PWH, 34, '#ffb24a', 1.2 * a, .34); }
}

/* ---------- лапа ---------- */
/* доски лопаются: рваные торцы, свежий скол. Дыра остаётся насовсем */
function ripWall(x, h, rx, ry, seed) {
  const p = W.back.getContext('2d'), M = 9, w = rx * 2 + M * 2, H = ry * 2 + M * 2, x0 = Math.round(x) - rx - M, y0 = WORLD_UP - h - ry - M, a = new Buf(w, H), b = new Buf(w, H), r = HOLM.char, fresh = [hex('#c98f56'), hex('#9a6538'), hex('#6b4022')];
  for (let i = 0; i < w; i++) { const u = (i - rx - M) / rx; if (Math.abs(u) > 1) continue; const bd = Math.floor((x0 + i - TAV.x0) / 9), jag = (hash2(bd, seed, 4421) - .5) * 9 + (hash2(i, seed, 4422) - .5) * 5, v = Math.sqrt(1 - u * u) * ry, t = Math.round(ry + M - v - jag * .5), z = Math.round(ry + M + v + (hash2(bd, seed, 4423) - .5) * 9 + (hash2(i, seed, 4424) - .5) * 5), crack = hash2(i, 7, seed) > .84; for (let y = Math.max(0, t - 9); y < Math.min(H, z + 9); y++) if (y > t && y < z) a.set(i, y, r[0]); else { const d = y <= t ? t - y : y - z; if (d < 3) b.set(i, y, fresh[d]); else if (crack) b.set(i, y, r[1]); } }
  p.save(); p.globalCompositeOperation = 'destination-out'; p.drawImage(a.canvas(), x0, y0); p.globalCompositeOperation = 'source-atop'; p.drawImage(b.canvas(), x0, y0); p.restore(); PROWL.mask = null; pwHole(Math.round(x), h, rx, ry);
}
const pwPlank = () => made('pwplank', () => { const b = new Buf(30, 13), r = HOLM.char; b.poly([0, 3, 21, 2, 29, 5, 22, 6, 27, 9, 18, 10, 0, 11], (x, y) => r[clamp((y < 4 ? 6 : y > 9 ? 2 : 4) + (vnoise(x / 7, y / 2, 4431) > .6 ? 1 : 0), 0, 7)]); b.path([22, 3, 28, 5], hex('#c98f56')); b.path([20, 9, 26, 8], hex('#c98f56')); b.outline(EDGE); return b; });
/* d — в какую сторону падает, L — на сколько от дыры. Время: 0 — доски выгнулись, .5 — вышла, .82 — ударила, 1.4 — скребёт назад */
const PWT = { out: .5, up: .64, hit: .82, drag: 1.34, end: 1.78 }, PWFH = 44, _pw = { b: new Buf(190, 150), cv: null };
function pawAt(q) {
  const t = q.t, L = q.L, T = PWT, H = q.top; if (t < T.up) { const u = smooth((t - T.out) / (T.up - T.out)); return { x: lerp(2, -2, u), y: lerp(-PWFH, -92, easeOut(u)), a: lerp(-.9, -1.9, u), up: 1 }; }
  if (t < T.hit) { const s = clamp((t - T.up - .08) / (T.hit - T.up - .08), 0, 1), u = s * s, r = u * Math.PI / 2; return { x: -2 - (1 - s) * 2 + (L + 2) * Math.sin(r), y: -H - (92 - H) * Math.cos(r) - (t < T.up + .08 ? 2 : 0), a: lerp(-2, .15, u), up: u < .7 ? 1 : 0 }; }
  if (t < T.drag) { const u = (t - T.hit) / (T.drag - T.hit); return { x: L + Math.min(3, u * 12) + (q.sore > 0 ? Math.sin(t * 60) * 2 : 0), y: -H, a: q.sore > 0 ? -.3 : 0, up: 0 }; }
  const u = clamp((t - T.drag) / (T.end - T.drag), 0, 1), k = smooth(u / .62), v = smooth((u - .55) / .45); return { x: lerp(L + 3, 8, k), y: lerp(-H, -PWFH - 4, v), a: lerp(.1, -.8, v), up: 0 };
}
const PWPROF = [[0, 5.4, 5.4, 4.4], [.5, 6.2, 6, 4.8], [1, 5.9, 5.6, 4.8], [1.5, 5.2, 5.2, 4.6], [2, 4.6, 4.8, 4.3], [2.5, 4.3, 4.3, 4], [3, 3.8, 3.7, 3.7], [3.5, 3.6, 3.5, 3.5]];
function drawPaw(q, X, Y, SX, SY) {
  const t = q.t; if (t < PWT.out || t > PWT.end) return; const b = _pw.b.clear(), ox = 70, oy = 132, k = PWK, M = UR.ash.M, p = pawAt(q), cs = Math.cos(p.a), sn = Math.sin(p.a), fx = ox + p.x, fy = oy + p.y - 1, pv = 1, fl = oy - q.top;
  const loc = (u, w) => { const o = [fx + (pv + (u - pv) * cs - w * sn) * k, fy + ((u - pv) * sn + w * cs) * k]; if (p.y > -q.top - 3) o[1] = Math.min(o[1], fl); return o; }, S = [ox, oy - PWFH - 3], K0 = loc(-1.1, -2.9), D = Math.hypot(K0[0] - S[0], K0[1] - S[1]) || 1, bow = Math.min(12, D * .3), nx = (K0[1] - S[1]) / D, ny = -(K0[0] - S[0]) / D, up = p.y < -PWFH ? -1 : 1, E = [(S[0] + K0[0]) / 2 + nx * bow * up * (up < 0 ? 1 : -1) * .8, (S[1] + K0[1]) / 2 + Math.min(-2, ny * bow) - (up > 0 ? 5 : 0)], F = loc(-.3, -1.2);
  SEFLOOR = fl - 1; volBegin(b); const P = [[S[0], S[1], -3 * k], [(S[0] * 2 + E[0]) / 3, (S[1] * 2 + E[1]) / 3, -.6 * k], [E[0], E[1], 1.6 * k], [K0[0], K0[1], 3 * k], [F[0], F[1], 3 * k]], R = seFlat(pathRings(P, PWPROF, k, { seed: 7 }), fl); VMAT[M.f].fr = [E[0], E[1], 1, 0, 0, 1];
  volHide(R, i => i > 3 ? M.l : M.f, { open: true, tone: (i, j) => (hash2(i, j, 33) - .5) * .5 }); const c = { k, M, hot: true, big: true }; urPaw(c, loc, 3 * k, .2, false, !!p.up);
  for (let i = 0; i < 9; i++) { const h = hash2(i, 5, 4441), u = .5 + i * .27, [o, tx, ty] = onPath(P, u), s = i & 1 ? 1 : -1; seTuft([o[0] - ty * 4.6 * k * s, o[1] + tx * 4.6 * k * s, o[2] + (.3 + h) * k], [-tx * .7 - ty * .6 * s, -ty * .7 + tx * .6 * s + .2], (2.8 + h * 1.8) * k, 1.4 * k, h > .5 ? M.m : M.g, (h - .5) * .9, .3 * k); }
  /* жар в трещинах до самого запястья */
  for (const [n, L] of [[0, [[.5, -2], [.9, 1], [1.3, -1.4], [1.7, 1.2]]], [1, [[1.3, -1.4], [1.6, -3]]], [2, [[1.9, 1.4], [2.3, -.8], [2.7, .8]]]]) { const g0 = .5 + .5 * Math.sin(G.t * 4 + n * 2), Q = L.map(([u, w]) => { const [o, tx, ty] = onPath(P, u), x = o[0] - ty * w * k, y = o[1] + tx * w * k; return [x, y, volZ(x, y)]; }).filter(o => o[2] > -1e8); if (Q.length > 1) { volLine(Q.map(o => [o[0], o[1] + 1, o[2]]), SJ.k, .4, 3); volLine(Q, SJ.e, 2.4 + g0 * 1.6, 4); } }
  volLight({ gap: 5, warm: [ox, oy - PWFH, 30 * k * .5, .5, rgb(255, 116, 36), 0] }); volPut(b); b.outline(EDGE); if (q.fl > 0) b.map(o => o >>> 24 ? mix(o, hex('#fff2d0'), .7) : o);
  if (t < PWT.up) { const u = smooth((t - PWT.out) / .1); if (u < 1) b.map((o, x, y) => Math.hypot(x - ox, (y - oy + PWFH) * 1.1) > 14 + u * 70 ? 0 : o); } if (t > PWT.end - .16) { const u = (PWT.end - t) / .16; b.map((o, x, y) => o && hash2(x, y, 4442) > u ? 0 : o); }
  { const now = G.ft; q.L4 = q.L4 || []; if (t > PWT.up + .06 && t < PWT.hit + .02 && (!q.L4.length || q.L4[q.L4.length - 1].t < now)) q.L4.push({ x: fx + cs * 5 * k, y: fy + sn * 5 * k, t: now }); if (q.L4.length) clawTrail(b, q.L4, now); }
  _pw.cv = b.canvas(_pw.cv); g.save(); g.translate(SX(q.x), SY(0)); g.scale(q.d, 1); g.drawImage(_pw.cv, -ox, -oy); g.restore(); addLight(q.x + q.d * p.x, p.y - 8, 40, '#ff7a30', .7, .16);
}
/* удар нацелен туда, где герой стоял, когда доски затрещали. Столбы и бочки лапа обходит */
function aimPaw() {
  const q = PROWL, hx = clamp(P.x, 1990, 2202), lanes = [[2000, 2030], [2070, 2122]]; let best = null; for (const [a, z] of lanes) for (const d of [-1, 1]) { const x = clamp(hx - d * 34, a, z), L = (hx - x) * d; if (L < 14) continue; const w = Math.abs(L - 34) + (q.paws.some(o => Math.abs(o.x - x) < 20) ? 14 : 0); if (!best || w < best.w) best = { x, d, L: Math.min(L, 92), w }; }
  if (!best) best = { x: 2100, d: hx < 2100 ? -1 : 1, L: Math.max(20, Math.abs(hx - 2100)) }; q.n++; const to = best.x + best.d * best.L; q.paws.push({ x: best.x, d: best.d, L: best.L, top: seated() && to > TAV.table[0] - 2 && to < TAV.table[1] + 4 ? DTH + 1 : 0, t: 0, fl: 0, sore: 0, hits: 0, cue: 0 }); if (q.b) { q.b.x = best.x - q.F * 16; q.b.face = q.F; } snd('timber', best.x, .7); snd('creak', best.x, .9);
}
function stepPaw(q, dt) {
  const was = q.t, T = PWT, at = k => was < k && q.t >= k; q.t += dt * (q.sore > 0 && q.t > T.hit ? 1.7 : 1); q.fl -= dt; q.sore = Math.max(0, q.sore - dt); const x1 = q.x + q.d * q.L;
  if (q.t < T.out) { if (Math.random() < dt * 40) part(q.x + rnd(-14, 14), -PWFH + rnd(-12, 12), rnd(-12, 12), rnd(4, 26), rnd(.4, .8), pick(HOLM.ash), { g: 160 }); if (at(.06)) FX.glint(q.x, -PWFH, true); if (at(.26)) FX.glint(q.x, -PWFH, true); }
  if (at(T.out)) { ripWall(q.x, PWFH, 15, 13, q.x | 0); G.taken['pw' + (q.x < 2050 ? 0 : 1)] = q.x | 0; shatter(pwPlank(), 15, 6, q.x - 6, -PWFH - 6, 'wood', 6, q.d, 1.5); shatter(pwPlank(), 15, 6, q.x + 8, -PWFH + 6, 'wood', 5, -q.d, 1.2); snd('crunch', q.x, 1.2); snd('bearG', q.x, 1.2); shake(3.4); kick(q.d * 3, 2); FX.dust(q.x, 10, 14, 80, -PWFH); FX.embers(q.x, -PWFH, 12, 110); }
  if (at(T.hit - .02)) { snd('swing2', x1, 1); }
  if (q.t > T.hit - .05 && q.t < T.hit + .07 && !q.met) { if (Math.abs(P.x - x1) < 27 && P.y > -58) { const r = strikePlayer({ dmg: 44, stam: 60, x: q.x, push: 190, cut: 84, unblock: true, fell: true, heavy: true }); if (r !== 'none') q.met = r; } }
  if (at(T.hit)) {
    shake(4); kick(q.d * 2, 5); snd('slam', x1, .8); FX.stone(x1, -q.top, q.top ? 5 : 12, 110); FX.dust(x1, 12, 18, 80, -q.top); ashBurst(x1, -q.top, 18, 20, 10, 0, 80); buzz('hit');
    if (q.top) { DICE.jolt = .4; snd('thunk', x1, 1.2); snd('tapWood', DTX, 1); for (let i = 0; i < 14; i++) part(pick([TAV.table[0] + 12, TAV.table[1] - 10]) + rnd(-3, 3), -DTH - 8, rnd(-40, 40), rnd(-150, -60), rnd(.5, .9), pick([hex('#d59a3c'), hex('#f0c870'), hex('#a8672a')]), { g: 460 }); gunSay(0, 'Стол не трогай!', 1.5); later(1.55, () => gunSay(1, 'Тсс. Мы же мёртвые.', 2.2)); }
  }
  if (q.t > T.drag && q.t < T.end - .2 && Math.random() < dt * 50) { const p = pawAt(q); part(q.x + q.d * p.x + rnd(-6, 8) * q.d, p.y - 1, rnd(-20, 20), rnd(-60, -10), .4, pick(HOLM.ash), { g: 240 }); } if (at(T.drag + .04)) snd('rip', q.x, .9);
  if (at(T.end)) q.gone = true;
}

/* ---------- сам обход ---------- */
const gunSay = (i, s, T = 2.6) => { if (LAND.id !== 'holm' || DICE.s === 'brawl') return; if (seated()) GUNS[i].tell(s, T); else if (G.taken.dice) { for (const h of GUNHEADS) h.talk = Math.min(h.talk, .2); GUNHEADS[i].bark = s; GUNHEADS[i].talk = T; HEADSAY.t = Math.max(HEADSAY.t, T + 2); } };
const PW = (s, o) => { Object.assign(PROWL, { s, t: 0, cue: 0 }, o); };
function startProwl(F) { PW('hush', { F, b: null, lid: 0, near: 0, nose: 0, jit: 0, jitT: 0, gx: 0, gy: 0, tx: PWX, pup: 1, n: 0, hp: 3, paws: [], seen: false, over: false }); AU.hush(3); }
/* шелохнулся: шаг, прыжок, кувырок, замах. Поднятый щит не в счёт */
const stirred = strict => P.state === 'die' ? false : P.air || Math.abs(P.vx) > (strict ? 8 : 20) || !['move', 'block', 'ward', 'rest'].includes(P.state);
function updProwl(dt) {
  const q = PROWL, room = inTav() && tavOpen() > .7, b = q.b, F = q.F; q.t += dt; const mark = (...L) => { while (q.cue < L.length && q.t >= L[q.cue][0]) { const s = q.s; L[q.cue++][1](); if (q.s !== s) return; } };
  if (q.s === 'off') {
    if (q.k0 > 0 || PWGAP.some(o => o.k > 0)) for (const o of PWGAP) o.k = Math.max(0, o.k - dt * 2); if (!room) { q.wait = Math.min(0, q.wait + dt); q.side = 0; } else { if (q.dn !== DICE.n) { if (q.dn !== undefined) q.wait = Math.max(q.wait, 12); q.dn = DICE.n; } if (!q.side) q.side = P.x < DTX ? -1 : 1; if (!G.taken.prowl && !G.bossDead && !G.won.holm && G.mode === 'play' && DICE.s !== 'brawl' && !DICE.game && quiet() && P.state === 'move') { q.wait += dt; const out = (P.x - DTX) * -q.side; if (q.wait > 13 || q.wait > .9 && out > 44 && P.vx * -q.side > 20) startProwl(out > 44 ? q.side : P.x < DTX ? 1 : -1); } }
  } else {
    /* игроки притворяются мёртвыми. Это им удаётся */
    DICE.eye = q.s === 'hush' && q.t < 1.1 ? 0 : .3; if (b) { b.t += dt; b.simCloth(dt); if (P.state === 'die' && q.s !== 'leave' && q.s !== 'paw') PW('leave'); }
    if (q.s !== 'off') { P.mood = ['sniff', 'eye'].includes(q.s) && room ? 'wow' : q.s === 'rage' ? 'fear' : q.s === 'paw' ? 'mad' : 'keen'; P.gaze = [clamp((PWX - P.x) * P.face / 40, -1, 1), P.y - 30 < -PWH ? 0 : -.6]; }
    if (q.s === 'hush') mark([.05, () => prowlThud(-F * 210, .45)], [.2, () => gunSay(F < 0 ? 1 : 0, 'Тсс. Обход.', 1.5)], [.8, () => prowlThud(-F * 170, .7)], [1.5, () => { q.b = new Prowler(F < 0 ? TAV.x1 + 34 : TAV.x0 - 34, F); snd('ashGather', q.b.x, .9); PW('walk'); }]);
    else if (q.s === 'walk') { b.form = Math.min(1, b.form + dt * 1.2); const to = PWX - F * 58, d = (to - b.x) * F; b.vx = F * clamp(d * 1.5, 0, 40) * smooth(q.t / .7); b.walk(dt); prowlSteps(b, 1); if (d < 3) { b.vx = 0; if (!room) PW('leave'); else if (!quiet()) PW('leave'); else { PW('sniff'); hint('Замри', 'Не шевелись, пока он смотрит.', 4.6); } } }
    else if (q.s === 'sniff') { b.vx = 0; b.peer = smooth(q.t / .7); q.nose = smooth(q.t / .34) * (1 - smooth((q.t - 2.2) / .24)); q.near = smooth((q.t - 2.36) / .26); q.lid = 0; mark([.35, () => prowlPuff(1)], [1.2, () => prowlPuff(.8)], [2.7, () => { if (!inTav()) { PW('leave'); return; } snd('prowlEye', PWX, 1); PW('eye', { tx: F < 0 ? GUNX[1] : GUNX[0], look: 0 }); }]); }
    else if (q.s === 'eye') {
      const A = GUNX[F < 0 ? 1 : 0], B2 = GUNX[F < 0 ? 0 : 1], t = q.t, me = room ? P.x : B2, to = t < 1.1 ? A : t < 1.9 ? B2 : t < 3.7 ? me : PWX + F * 70, e = 1 - Math.exp(-(t > 1.9 && t < 3.7 ? 9 : 7) * dt); q.lid += ((t < .3 ? .4 : t < 4.1 ? 1 : 0) - q.lid) * (1 - Math.exp(-12 * dt)); /* зрачок живой: мелко скачет с точки на точку */ if ((q.jitT -= dt) < 0) { q.jitT = rnd(.16, .42); q.jit = rnd(-.14, .14); } if (t > 1.5 && t < 1.58 || t > 3.62 && t < 3.7) q.lid = .1;
      q.tx = lerp(q.tx, to, e); q.gx = clamp((q.tx - PWX) / 56 + q.jit, -1, 1); q.gy = lerp(q.gy, t < 3.7 ? .5 : -.4, e); q.pup = lerp(q.pup, t > 1.9 && t < 3.7 ? .34 : 1, e); mark(...[2, 2.75, 3.5].map(k => [k, () => { if (room) snd('pulse', undefined, 1); }]));
      if (room && t > .55 && t < 4 && stirred(t > 1.9 && t < 3.7)) { PW('rage'); } else if (!room && t > .8 && t < 3.6) q.t = 3.7; else if (t > 4.5) { q.over = room; PW('leave'); prowlPuff(1.2); }
    }
    else if (q.s === 'rage') { q.lid += (1 - q.lid) * .3; q.tx = lerp(q.tx, P.x, .3); q.gx = clamp((q.tx - PWX) / 60, -1, 1); q.pup = lerp(q.pup, 0, .3); q.near = q.t < .62 ? 1 : 1 - smooth((q.t - .62) / .16); mark([0, () => { q.seen = true; G.tip = null; snd('bearN', PWX, 1.4); shake(4); kick(0, 3); FX.text(P.x, P.y - 62, 'Заметил!', hex('#ff8a4a')); buzz('hard'); lamp(PWX, -PWH, 120, '#ff8a3a', .3); }], [.55, () => { q.lid = 0; aimPaw(); PW('paw', { gap: 0 }); }]); }
    else if (q.s === 'paw') { q.near = Math.max(0, q.near - dt * 6); q.lid = 0; if (b) b.peer = Math.max(0, b.peer - dt * 3); if (q.paws.every(o => o.gone)) { q.gap += dt; if (q.hp <= 0) { q.over = true; PW('leave', { fast: true }); } else if (q.gap > .34) { if (q.n < 2 && inTav() && P.state !== 'die') { q.gap = 0; aimPaw(); } else PW('leave', { fast: true }); } } }
    else if (q.s === 'leave') { q.lid = Math.max(0, q.lid - dt * 6); q.near = Math.max(0, q.near - dt * 3); q.nose = Math.max(0, q.nose - dt * 4); if (!b) { endProwl(); return; } b.peer = Math.max(0, b.peer - dt * 2); b.vx = lerp(b.vx, F * 44, 1 - Math.exp(-3 * dt)); b.walk(dt); prowlSteps(b, .8); const off = (b.x - (F < 0 ? TAV.x0 : TAV.x1)) * F; if (off > -30 || q.fast) b.form = Math.max(0, b.form - dt * (q.fast ? 1.5 : .8)); if (b.form <= 0) endProwl(); }
  }
  for (const p of q.paws) if (!p.gone) stepPaw(p, dt);
  /* какие щели он закрыл собой */
  let sum = 0; for (const o of [...PWGAP, ...PWALL]) { const u = q.b ? (o.x - q.b.x) * q.b.face : 0, k = q.b ? smooth((u + 58) / 12) * smooth((72 - u) / 12) * smooth(q.b.form * 1.6) : 0; o.k += (k - o.k) * (1 - Math.exp(-14 * dt)); if (!o.rx) sum += o.k; } q.cov = q.s === 'off' && sum < .02 ? 0 : smooth(sum / 3.6); /* внутри и без него темнее, чем на улице */ q.dim = Math.max(.26 * tavOpen(), q.cov); if (Math.abs(q.dim - q.lit) > .035) { q.lit = q.dim; LBASE.key = ''; }
}
function prowlThud(dx, v) { snd('prowlStep', clamp(DTX + dx, P.x - 160, P.x + 160), v); shake(.7 * v); for (let i = 0; i < 7; i++) part(rnd(TAV.x0 + 10, TAV.x1 - 10), -TAV.wall - rnd(0, 26), rnd(-3, 3), rnd(6, 26), rnd(.8, 1.5), pick(HOLM.ash), { g: 60 }); }
function prowlSteps(b, v) { const n = Math.floor(b.ph / Math.PI); if (n === PROWL.st) return; PROWL.st = n; if (Math.abs(b.vx) < 6) return; snd('prowlStep', b.x, v); shake(.9 * v); for (let i = 0; i < 9; i++) part(b.x + rnd(-40, 40), -TAV.wall - rnd(-4, 24), rnd(-4, 4), rnd(8, 30), rnd(.7, 1.4), pick(HOLM.ash), { g: 80, s: Math.random() < .2 ? 2 : 1 }); }
/* выдох в дыру: зола и искры летят в комнату */
function prowlPuff(k) { snd('prowlBreath', PWX, k); later(.56, () => { if (LAND.id !== 'holm' || PROWL.s === 'off') return; for (let i = 0; i < 26 * k; i++) part(PWX + rnd(-9, 9), -PWH + rnd(-4, 7), rnd(-34, 34), rnd(4, 34), rnd(.7, 1.5), pick(Math.random() < .24 ? C.ember : HOLM.ash), { g: -8, drag: 1.7, glow: Math.random() < .2, floor: false, s: Math.random() < .4 ? 2 : 1 }); }); }
function endProwl() {
  const q = PROWL, won = q.over, seen = q.seen; PW('off', { b: null, wait: won || seen ? 0 : -8, near: 0, nose: 0, lid: 0 }); DICE.eye = 0; P.mood = null; P.gaze = null; DICE.talkT = Math.max(DICE.talkT, 7); if (!won && !seen) return; if (P.state === 'die') return; G.taken.prowl = seen ? 2 : 1;
  if (won) { spill(PWX, -PWH - 6, seen ? 150 : 110); snd('ember', PWX, 1); FX.text(P.x, P.y - 62, seen ? 'Отдёрнул лапу!' : 'Не заметил', C.gold[2]); }
  const L = seen ? won ? [[1, 'Ты его по пальцам?'], [0, 'Когтям. У меня вот пальцев жальче.']] : [[0, 'Вот теперь точно сквозит.'], [1, 'Зато вид, Гуннар. Вид!']] : [[1, 'Ушёл?'], [0, 'Ушёл. Можно дышать, Гуннар.'], [1, 'А мы умеем?']]; L.forEach(([i, s], n) => later(1 + n * 2.7, () => { if (!G.foes.some(f => f.aware && !f.dead)) gunSay(i, s, 2.6); })); saveGame();
}
/* рубанул по лапе, пока она на полу, или ткнул прямо в глаз */
function prowlSmite(x0, x1, y1, w, o, y0) {
  const q = PROWL; if (o.foe || q.s === 'off' || q.gapT > G.t) return 0; let n = 0;
  for (const p of q.paws) { const x = p.x + p.d * p.L; if (p.gone || p.t < PWT.hit - .04 || p.t > PWT.end - .3 || x1 < x - 24 || x0 > x + 20 || y1 < -p.top - 34) continue; q.gapT = G.t + .16; p.fl = .07; p.sore = .3; q.hp -= w >= 2 ? 1.5 : 1; snd('hit', x, 1); snd('bearG', x, .8); FX.sparks(x, -p.top - 12, P.face, 8); ashBurst(x, -p.top - 6, 14, 12, 12, P.face, 90); shake(1.6); if (q.hp <= 0) { p.t = Math.max(p.t, PWT.drag); snd('bearN', x, .9); } n++; }
  if (!n && (q.s === 'eye' || q.s === 'rage' && q.t < .5) && q.lid > .3 && x1 > PWX - 14 && x0 < PWX + 14 && y1 > -PWH - 12 && (y0 ?? -99) < -PWH + 10) { n = 1; q.gapT = G.t + .5; q.over = q.seen = true; q.hp = 0; q.lid = 0; snd('hitBig', PWX, 1); snd('bearN', PWX, 1.3); snd('squeal', PWX, .5); FX.text(PWX, -76, 'В глаз!', C.gold[2]); FX.sparks(PWX, -PWH, P.face, 14); ashBurst(PWX, -PWH + 6, 30, 12, 12, 0, 100); shake(4); PW('leave', { fast: true }); }
  return n;
}
/* новый вход в деревню: дыры, что он пробил, на месте */
function resetProwl() { const q = PROWL; if (q.s !== 'off') P.mood = P.gaze = null; Object.assign(q, { s: 'off', t: 0, b: null, wait: 0, side: 0, near: 0, nose: 0, lid: 0, paws: [], dim: 0, cov: 0, lit: -1, gapT: 0 }); PWALL.length = 0; pwHole(TAVHOLE[0], TAVHOLE[1], TAVHOLE[2] - 2, TAVHOLE[3] - 2); for (const o of PWGAP) o.k = 0; for (const k of ['pw0', 'pw1']) if (G.taken[k]) { if (W && q.torn !== W) ripWall(G.taken[k], PWFH, 15, 13, G.taken[k]); else pwHole(G.taken[k], PWFH, 15, 13); } if (W && q.torn !== W) { q.torn = W; q.mask = null; } }
/* пока он заслоняет щели, в корчме темнеет */
{ const was = airAt; airAt = x => { const a = was(x), q = PROWL, at = LAND && LAND.id === 'holm' && q.dim > .01 ? smooth((x - TAV.x0 + 60) / 60) * smooth((TAV.x1 + 60 - x) / 60) * q.dim : 0; if (at <= 0) return a; return { ...a, mul: mix(a.mul, hex('#5c5460'), at * .86), low: mix(a.low, hex('#382f36'), at * .86), sun: mix(a.sun, hex('#120a0a'), at), dark: Math.max(a.dark, .5 + at * .5) }; }; }
