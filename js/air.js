'use strict';
/* Воздух: свет и погода каждого места. Ключи расставлены вдоль карты, между ними всё плавно перетекает:
   золотое утро в стане, сырая прохлада курганов, дождь над заставой и мостом, закат в колоннаде, угольный сумрак чертога. */

/* mul — общий свет, low — цвет у земли, sun — сияние справа сверху, rain — дождь, dark — насколько важны свои огни */
const AIR = [
  { x: 40, mul: '#fff0d6', low: '#d9c6a6', sun: '#5c4320', rain: 0, dark: .12 }, { x: 430, mul: '#fdf1dc', low: '#d2c7a8', sun: '#4c3e20', rain: 0, dark: .1 }, { x: 700, mul: '#eef3e0', low: '#c3cdb0', sun: '#323c22', rain: 0, dark: .15 },
  { x: 930, mul: '#d6e4da', low: '#a7bbb0', sun: '#1c3030', rain: 0, dark: .4 }, { x: 1110, mul: '#d0dcdc', low: '#a6b4b6', sun: '#18262c', rain: .25, dark: .45 }, { x: 1250, mul: '#c6d3d9', low: '#9aa9b2', sun: '#141f28', rain: 1, dark: .6 },
  { x: 1600, mul: '#c8d6dc', low: '#93a6b0', sun: '#18262e', rain: .85, dark: .55 }, { x: 1800, mul: '#e2d6c8', low: '#b3a69a', sun: '#33281e', rain: .12, dark: .4 }, { x: 1930, mul: '#f4d8b6', low: '#bd9a7e', sun: '#54341a', rain: 0, dark: .32 },
  { x: 2160, mul: '#ecc09a', low: '#a57a6a', sun: '#562a16', rain: 0, dark: .5 }, { x: 2380, mul: '#c79c90', low: '#86666a', sun: '#3a1a16', rain: 0, dark: .85 }, { x: 2560, mul: '#a69396', low: '#76676e', sun: '#1a1013', rain: 0, dark: 1 }, { x: 2800, mul: '#ae9a90', low: '#7c665c', sun: '#241309', rain: 0, dark: 1 },
].map(k => ({ ...k, mul: hex(k.mul), low: hex(k.low), sun: hex(k.sun) }));
function airAt(x) { let i = 0; while (i < AIR.length - 2 && x > AIR[i + 1].x) i++; const a = AIR[i], b = AIR[i + 1], u = smooth((x - a.x) / (b.x - a.x)); return { mul: mix(a.mul, b.mul, u), low: mix(a.low, b.low, u), sun: mix(a.sun, b.sun, u), rain: lerp(a.rain, b.rain, u), dark: lerp(a.dark, b.dark, u) }; }
/* k — вспышка, bolt — ломаная молния над горами, clap — когда докатится гром */
const SKYFIRE = { wait: 7, k: 0, t: 9, bolt: null, clap: 0 };
let air = airAt(0), wet = 0;

/* ---------- лужи на камне ---------- */
const PUDDLES = [[1197, 25], [1270, 18], [1392, 20], [1470, 27], [1555, 19], [1652, 24], [1757, 28]];
const puddleAt = x => PUDDLES.find(p => Math.abs(p[0] - x) < p[1] * .5);
function drawPuddles(X, Y, w) {
  const T = G.t, R = air.rain; for (const [px, pw] of PUDDLES) {
    const x = X(px), y = Y(ground(px)); if (x < -30 || x > w + 30) continue; const h = pw >> 1, k = SKYFIRE.k;
    for (const [j, r, c] of LAND.pool || [[0, .72, '#8ba3aa'], [1, 1, '#6f8890'], [2, .94, '#5b737c'], [3, .6, '#4c636c']]) { g.fillStyle = c; g.fillRect(x - Math.round(h * r), y + j, Math.round(h * r) * 2, 1); }
    /* небо в воде дрожит */
    g.fillStyle = k > .2 ? '#eef6f8' : LAND.poolLit || '#b9cdd1'; for (let i = 0; i < 3; i++) { const s = Math.sin(T * (1.4 + i * .5) + px + i * 2.1), l = Math.round(2 + (s + 1) * 2.5); g.fillRect(x + Math.round((hash2(i, px, 3) - .5) * h * 1.3 + s) - (l >> 1), y + 1 + (i & 1), l, 1); }
    if (R > .1) for (let i = 0; i < 2; i++) { const c = T * 1.9 + hash2(i, px, 4), q = c - Math.floor(c), at = (hash2(Math.floor(c) & 255, px + i, 5) - .5) * h * 1.2, r = Math.round(q * 4); if (q < .8) { g.globalAlpha = (1 - q) * R; g.fillStyle = '#d3e2e4'; g.fillRect(Math.round(x + at) - r, y + 1, 1, 1); g.fillRect(Math.round(x + at) + r, y + 1, 1, 1); if (r) g.fillRect(Math.round(x + at) - r + 1, y + 2, r * 2 - 1, 1); g.globalAlpha = 1; } }
  }
}

/* ---------- дождь ---------- */
/* near — редкие длинные струи у объектива, поверх всего; дальние — за спиной бойцов */
function drawRain(w, h, ex, near) {
  const R = air.rain; if (R < .02) return; const T = G.t, n = Math.round((near ? 30 : 95) * R * w * h / 125000), L = near ? 18 : 10, v = near ? 640 : 440, H = h + 50, W1 = w + 60, par = near ? 1.4 : .9; g.fillStyle = near ? '#cbdae0' : '#9db2ba'; g.globalAlpha = near ? .4 : .36;
  for (let i = 0; i < n; i++) { const a = hash2(i, 3, 17), b = hash2(i, 5, 18), y = (a * 7919 + T * v * (.85 + b * .3)) % H - 26, x = ((b * 7907 - ex * par - y * .2) % W1 + W1) % W1 - 26; for (let j = 0; j < L; j += 5) g.fillRect(Math.round(x - j * .2), Math.round(y + j), 1, 5); } g.globalAlpha = 1;
}
/* капли разбиваются о землю и настилы */
const DRIPS = [[1287, 78], [1331, 78], [1305, 115], [1385, 115], [1243, 122], [1266, 122], [1430, 60]];
function drawSplashes(X, Y, w, cx) {
  const R = air.rain; if (R < .05) return; const T = G.t, n = Math.round(30 * R * w / 500); g.fillStyle = '#cfdfe2';
  for (let i = 0; i < n; i++) { const c = T * 2.6 + hash2(i, 1, 21), k = Math.floor(c), u = c - k, x = cx + ((hash2(i, k & 1023, 22) * w - cx) % w + w) % w; if (inPit(x) || airAt(x).rain < .1) continue; let y = ground(x); for (const l of LEDGES) if (!l.hung && x > l.x0 && x < l.x1) y = Math.min(y, -l.h); const sx = X(x), sy = Y(y); g.globalAlpha = .75 * (1 - u); if (u < .22) g.fillRect(sx, sy - 2, 1, 2); else { const r = Math.round(1 + u * 2.6), z = u < .6 ? 3 : 1; g.fillRect(sx - r, sy - z, 1, 1); g.fillRect(sx + r, sy - z, 1, 1); if (u < .45) g.fillRect(sx, sy - 1, 1, 1); } }
  /* с досок и карнизов капает */
  for (const [x, h] of DRIPS) { const sx = X(x); if (sx < 0 || sx > w) continue; const lo = heightAt(x), fall = Math.sqrt((h - lo) / 420), c = (T + hash2(x, 1, 3) * 3) % (fall + .5 + hash2(x, 2, 3) * .8); g.globalAlpha = R * .9; if (c < fall) g.fillRect(sx, Y(-h + 420 * c * c), 1, 3); else if (c < fall + .16) { const r = 1 + ((c - fall) * 16 | 0); g.fillRect(sx - r, Y(-lo) - 2, 1, 1); g.fillRect(sx + r, Y(-lo) - 2, 1, 1); } } g.globalAlpha = 1;
}
/* молния: видна между облаками и горами */
function drawBolt(w, gy) {
  const S = SKYFIRE; if (S.k < .02) return; g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, S.k * .8); const x0 = Math.round(S.x * w), top = gy - Math.min(280, gy + 8), q = lightSprite(176, '#6f8ea0'); g.drawImage(q, x0 - 176, top - 20); if (S.bolt && S.t < .22) { g.globalAlpha = 1; for (const [x, y, l, d] of S.bolt) { g.fillStyle = d ? '#b7cfdc' : '#f2fbff'; for (let i = 0; i < l; i++) g.fillRect(x0 + Math.round(x + (d || 0) * i * .8 + (hash2(y + i >> 2, S.seed, 1) - .5) * 5), top + y + i, d ? 1 : 2, 1); } } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
function skyStrike() { const S = SKYFIRE, R = rng(S.seed = Math.random() * 1e4 | 0); S.t = 0; S.v = 1; S.x = R.range(.18, .82); S.clap = R.range(.9, 2); S.bolt = []; let x = 0; for (let y = 0; y < 150; y += 14) { S.bolt.push([x, y, 15, 0]); if (R() < .4) S.bolt.push([x, y, R.int(16, 40), R.pick([-1, 1])]); x += R.range(-9, 9); } }

/* ---------- светлячки и блуждающие огни ---------- */
const FLIES = Array.from({ length: 26 }, (_, i) => ({ x: 560 + hash2(i, 1, 31) * 500, h: 12 + hash2(i, 2, 31) * 62, a: .4 + hash2(i, 3, 31) * .5, b: 1 + hash2(i, 4, 31), p: hash2(i, 5, 31) * 9, dx: 0, dy: 0 }));
const WISPS = [[866, 40], [893, 46], [921, 34]].map(([x, h], i) => ({ x, h, i, k: 1 })), SOUL = { b: null, cv: document.createElement('canvas') };
function drawFlies(SX, SY, w) {
  const T = G.t; for (const f of FLIES) { const x = f.x + Math.sin(T * f.a + f.p) * 24 + Math.sin(T * f.b + f.p * 2) * 8 + f.dx, sx = SX(x); if (sx < -20 || sx > w + 20) continue; const y = -heightAt(clamp(f.x, 0, LEVEL_W - 1)) - f.h + Math.sin(T * f.b * .8 + f.p) * 9 + f.dy, k = Math.max(0, Math.sin(T * (1.1 + f.a) + f.p * 3)); if (k < .08) continue; const sy = SY(y); g.globalAlpha = k * .5; g.globalCompositeOperation = 'lighter'; g.drawImage(lightSprite(12, '#a8c840'), sx - 12, sy - 12); g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.min(1, k * 1.4); g.fillStyle = k > .6 ? '#f6ffb0' : '#c6e060'; g.fillRect(sx, sy, 1, 1); } g.globalAlpha = 1;
  for (const q of WISPS) { if (q.px === undefined || q.k < .03) continue; const sx = SX(q.px), sy = SY(q.py); if (sx < -40 || sx > w + 40) continue; const s = SOUL; s.b = s.b || new Buf(44, 40); const o = q.x * .37 + q.i; soulArt(s.b.clear(), 22, 28, { r: 4.4, len: 11 + Math.sin(T * 2.3 + o) * 1.6, lean: clamp(-q.vx * .22, -9, 9), t: T + o, face: [clamp((P.x - q.px) / 60, -1, 1), clamp((P.y - 26 - q.py) / 60, -.6, 1), (T + o) % 3.7 > .13] }); s.b.canvas(s.cv); g.globalAlpha = clamp(q.k * 1.2, 0, .95); g.drawImage(s.cv, sx - 22, sy - 28); g.globalAlpha = 1; addLight(q.px, q.py - 3, 52, '#5fb8d8', q.k * .85, .34); }
}

/* ---------- ход времени ---------- */
function updAir(dt) {
  air = DEEP ? roomAir(dt) : airAt(G.cam.x); const S = SKYFIRE; S.t += dt;
  if (air.rain > .5 && G.mode === 'play') { if ((S.wait -= dt) < 0) { S.wait = rnd(13, 26); skyStrike(); } } if (S.clap > 0 && (S.clap -= dt) <= 0) snd('thunder', P.x, rnd(.6, 1));
  const u = S.t; S.k = (G.calm ? 0 : u < .07 ? 1 : u < .13 ? .25 : u < .2 ? .85 : Math.max(0, .7 - (u - .2) * 1.9)) * (S.v ?? 1);
  for (const f of FLIES) { const x = f.x + Math.sin(G.t * f.a + f.p) * 24, d = x + f.dx - P.x, e = ground(f.x) - f.h + f.dy - P.y + 24, r = Math.hypot(d, e); if (r < 40 && Math.abs(P.vx) > 20) { f.dx += Math.sign(d || 1) * (40 - r) * dt * 5; f.dy += Math.sign(e || -1) * (40 - r) * dt * 3; } f.dx *= Math.exp(-.7 * dt); f.dy *= Math.exp(-.7 * dt); }
  /* души кружат над могилами; подойдёшь — нырнут в землю, отойдёшь — выглянут */
  for (const q of WISPS) { const T = G.t, o = q.i * 2.4 + q.x * .01, shy = Math.abs(P.x - q.x) < 34 && level(ground(q.x), 40); q.k += ((shy ? 0 : 1) - q.k) * Math.min(1, dt * (shy ? 5 : .7)); const x = q.x + Math.sin(T * .57 + o) * 13 + Math.sin(T * 1.31 + o * 1.7) * 5, y = ground(q.x) - q.h + Math.sin(T * .83 + o * 1.3) * 7 + Math.sin(T * 2.1 + o) * 2 + (1 - q.k) * 18; q.vx = q.px === undefined || dt <= 0 ? 0 : lerp(q.vx || 0, (x - q.px) / dt, .2); q.px = x; q.py = y; if (q.k > .5 && Math.random() < dt * 2.4) part(x + rnd(-3, 3), y - rnd(2, 12), rnd(-6, 6) - q.vx * .3, rnd(-16, -4), rnd(.4, .9), pick(FROSTY), { g: -14, drag: 1, glow: true, floor: false }); }
  /* шаг по луже */
  if (!P.air && level(ground(P.x)) && Math.abs(P.vx) > 24 && puddleAt(P.x)) { wet += Math.abs(P.vx) * dt; if (wet > 24 || P.state === 'roll' && wet > 8) { wet = 0; for (let i = 0; i < 9; i++) part(P.x + rnd(-6, 6), P.y - 1, rnd(-60, 60) + P.vx * .2, rnd(-110, -30), rnd(.25, .5), pick(C.water), { g: 420, s: Math.random() < .3 ? 2 : 1 }); snd('plash', P.x); } } else wet = 18;
  /* золотой лист с берёз, пыль в закатных лучах */
  if (!G.calm) { const a = G.cam.x - V.w / 2, x = a + Math.random() * V.w; if (Math.random() < dt * 2.6 && LAND.gold(x)) part(x + 40, P.y - rnd(110, 190), rnd(-34, -8), rnd(14, 30), rnd(3, 5), pick(GOLDLEAF), { g: 0, floor: false, s: 2, leaf: true }); if (Math.random() < dt * 5 && LAND.dust(x)) part(x, P.y - rnd(6, 130), rnd(-10, 4), rnd(-3, 7), rnd(1.6, 3.2), pick(LAND.dustC || SUNDUST), { g: 0, floor: false, glow: true, drag: .4 }); }
}
const GOLDLEAF = ramp('#c9962e #e0b548 #b0661f #a8411c #8a7a2a'), SUNDUST = ramp('#8a5a2c #a87038 #6e4424');

/* ---------- свет кадра ---------- */
/* обе заливки готовятся в запасном холсте и обновляются, только когда сменились место или цвет: каждый кадр их считать незачем */
const sheet = () => { const cv = document.createElement('canvas'); return { cv, c: cv.getContext('2d'), key: '' }; }, LBASE = sheet(), LGLOW = sheet();
function renew(s, key, w, h) { if (s.key === key) return false; s.key = key; if (s.cv.width !== w || s.cv.height !== h) { s.cv.width = w; s.cv.height = h; } return true; }
function gradeLight(w, h, cx, gy) {
  if (DEEP) { lg.fillStyle = css(air.mul); lg.fillRect(0, 0, w, h); return; }
  const at = cx >> 3 << 3, low = css(air.low); if (renew(LBASE, [w, h, at, gy].join(), w, h)) {
    const c = LBASE.c, a = c.createLinearGradient(0, 0, w, 0); c.globalCompositeOperation = 'source-over'; for (let i = 0; i <= 4; i++) a.addColorStop(i / 4, css(airAt(at + w * i / 4).mul)); c.fillStyle = a; c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'multiply'; const b = c.createLinearGradient(0, gy - 30, 0, h); b.addColorStop(0, '#ffffff'); b.addColorStop(1, low); c.fillStyle = b; c.fillRect(0, gy - 30, w, h);
  }
  lg.drawImage(LBASE.cv, 0, 0);
}
/* сияние справа сверху — оттуда же, откуда светит на все предметы */
function sunGlow(w, h, gy) {
  const s = air.sun, q = i => Math.round((s >> i & 255) / 3) * 3, r = Math.max(w, gy) * .82, H = Math.min(h, Math.ceil(gy * .06 + r)), key = [w, H, gy, q(0), q(8), q(16)].join();
  if (renew(LGLOW, key, w, H)) { const c = LGLOW.c, sun = rgb(q(0), q(8), q(16)), a = c.createRadialGradient(w * .84, gy * .06, 0, w * .84, gy * .06, r); a.addColorStop(0, css(sun)); a.addColorStop(.45, css(mix(sun, hex('#000000'), .62))); a.addColorStop(1, '#000000'); c.fillStyle = a; c.fillRect(0, 0, w, H); }
  g.drawImage(LGLOW.cv, 0, 0); if (SKYFIRE.k > .02) { g.globalAlpha = SKYFIRE.k * .5; g.fillStyle = '#3d5562'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
}
/* туман полосой, тает к краям: края ломтиками, середина целым куском */
function mistBand(X, Y, w, x0, x1, y, a, v, edge = 90) {
  const L = X(x0), Z = X(x1); if (Z < 0 || L > w) return; const at = PX(((G.t * v + 9999) % 512 + 512) % 512), o = Math.floor(at), H = W.fog.height, end = Math.min(w, Z) + 1; g.save(); g.translate(o - at, 0);
  const put = (sx, ex, k) => { g.globalAlpha = a * k; while (sx < ex) { const u = Math.floor(((sx - L + o) % 512 + 512) % 512), n = Math.min(ex - sx, 512 - u); g.drawImage(W.fog, u, 0, n, H, sx, y, n, H); sx += n; } };
  for (let sx = Math.max(0, L); sx < end;) { const k = Math.min(smooth((sx - L) / edge), smooth((Z - sx) / edge)), to = k >= 1 && Z - edge > sx ? Math.min(end, Z - edge) : Math.min(end, sx + 12); if (k >= .02) put(sx, to, k); sx = to; } g.restore();
}
/* косые лучи заката между колоннами */
const SHAFTS = [[1902, 1], [1972, .7], [2130, .55], [2262, .8], [2330, 1], [2470, .6]];
function buildAir() {
  const n = 300, b = new Buf(190, n); for (const [x, wd, a] of [[150, 20, 30], [176, 9, 40]]) for (let y = 0; y < n; y++) { const u = y / n, e = Math.sin(Math.min(1, u * 1.25) * Math.PI * .5) * (1 - smooth((u - .55) / .45)), x0 = x - u * 128, ww = wd * (1 + u * .9); for (let i = 0; i < ww; i++) { const q = Math.min(1, Math.min(i, ww - i) / 4), v = a * e * q; if (v >= 1) { const j = y * b.w + (x0 + i | 0); if (x0 + i >= 0 && x0 + i < b.w) b.d[j] = rgb(255, 176, 96, Math.min(70, (b.d[j] >>> 24) + (v / 6 | 0) * 6)); } } } SPR.shaft = b.canvas();
}
function drawShafts(X, w, gy, ch) { g.globalCompositeOperation = 'lighter'; for (const [x, a, h = 48, s = 'shaft'] of SHAFTS) { const sx = X(x); if (sx < -140 || sx > w + 160) continue; g.globalAlpha = a * (.75 + .25 * Math.sin(G.t * .5 + x)); g.drawImage(SPR[s], sx - 60, gy + ch - h - 268); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
