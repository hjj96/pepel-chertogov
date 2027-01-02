'use strict';
/* Кадр: параллакс, куклы, свет, интерфейс. Рисунок держится крупной клетки, а сдвигаться может на её долю:
   холст в V.q раз мельче клетки, поэтому камера, дали и фигуры плывут, а не прыгают с клетки на клетку. */
const V = { w: 480, h: 270, s: 2, q: 1, k: 4 / 3, ex: 0, eh: 0, fx: 0, fy: 0, gy: 186, land: true, touch: false, padR: 0 };
const cv = document.getElementById('game'), g = cv.getContext('2d', { alpha: false });
let W = null; /* слои мира */
const LM = document.createElement('canvas'), lg = LM.getContext('2d');
let VIG = null, VIGR = null;
/* PX — до ближайшей доли клетки. farX и farY — место на экране для того, что движется не вровень с миром */
const PX = v => Math.round(v * V.q) / V.q, farX = v => PX(v) + V.fx, farY = v => PX(v) + V.fy;
/* Мельче — плавнее, но и заливать больше. Не поспевает устройство — доля грубеет на ступень; если и целая клетка не помогла
   (экран сам идёт вдвое реже), дело не в ней, и доля возвращается. Минута ровного хода — ещё одна попытка */
const gov = { top: 3, best: 3, n: 0, sum: 0, first: 0, calm: 0, tries: 2, held: false };
function govern(raw) {
  if (gov.held || G.mode !== 'play' || raw > 15) return; gov.sum += raw; if (++gov.n < 120) return; const m = gov.sum / gov.n, to = q => { gov.top = q; resize(); }; gov.n = gov.sum = 0;
  if (m > 1.3) { gov.calm = 0; gov.first = gov.first || m; if (V.q > 1) to(V.q - 1); else { gov.held = true; if (m > gov.first * .85) to(gov.best); } return; }
  gov.first = 0; if (V.q < Math.min(gov.best, V.s) && ++gov.calm > 30 && gov.tries-- > 0) { gov.calm = 0; to(V.q + 1); }
}

function resize() {
  const box = document.getElementById('stage').getBoundingClientRect(), dpr = window.devicePixelRatio || 1, w = box.width * dpr, h = box.height * dpr; if (!w || !h) return;
  V.land = w / h > 1.12; let s = V.land ? Math.round(h / 246) : Math.round(w / (w / h < .78 ? 268 : 300)); s = Math.max(1, s, Math.ceil(w / 620));
  // На коротком экране округление до двух точек на клетку отрезало
  // почти треть высоты сцены. Оставляем место и для конька, и для
  // дороги. Шаг отрисовки остаётся целым, кнопки живут в координатах CSS.
  const pitch = V.land && h / s < 236 ? Math.max(1, h / 236, w / 620) : s;
  V.s = s; V.q = Math.min(s, gov.top); V.w = Math.ceil(w / pitch - 1e-8); V.h = Math.ceil(h / pitch - 1e-8); V.css = pitch / dpr;
  /* точка рисунка кнопок: целое число точек экрана, около 1,4 точки разметки; на узком и на низком экране мельче, на большом — крупнее */
  V.k = Math.max(1, Math.round((V.touch ? Math.min(box.width, box.height) >= 600 ? 1.6 : clamp(V.land ? box.height / 290 : box.width / 280, 1, 1.4) : box.height >= 860 && box.width > 900 ? 2 : 1.3) * dpr)) / dpr;
  const low = V.touch && !V.land ? 178 * V.k / V.css : 0; /* место под кнопки */
  V.gy = Math.round(V.land ? V.h * .7 : Math.min(V.h * .74, Math.max(V.h * .46, V.h - low - 14))); const sr = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sr')) || 0; V.padR = (Math.max(8, sr) + 4 + 77 * V.k) / V.css;
  /* лёжа камень владыки ложится между джойстиком и кувырком */ V.barL = V.touch && V.land ? Math.ceil((26 + 84 * V.k) / V.css) : 6; V.barR = V.touch && V.land ? Math.floor(V.w - (sr + 6 + 130 * V.k) / V.css) : V.w - 6;
  cv.width = V.w * V.q; cv.height = V.h * V.q; LM.width = V.w + 1; LM.height = V.h + 1; cv.style.width = V.w * V.css + 'px'; cv.style.height = V.h * V.css + 'px'; g.imageSmoothingEnabled = lg.imageSmoothingEnabled = false;
  document.documentElement.style.setProperty('--caption-foot',Math.ceil(32*V.css)+'px');
  /* шрифт меню: целое число пикселей экрана на пиксель буквы */
  const root = document.documentElement.style; root.setProperty('--k', V.k); if (_slabs.z) buildSlabs(); { const low = Math.min(box.width, box.height) < 600; root.setProperty('--ic', (low ? 24 * Math.max(1, Math.round(1.6 * dpr)) / dpr : 48) + 'px'); root.setProperty('--rk', V.touch || box.height < 660 ? V.k : Math.max(2, V.k)); } root.setProperty('--f', Math.round(2 * dpr) / dpr * 10 + 'px'); root.setProperty('--cap', Math.max(1, Math.round(V.k * 1.16 * dpr) / dpr) * 10 + 'px');
  const v = new Buf(V.w, V.h); for (let y = 0; y < V.h; y++) for (let x = 0; x < V.w; x++) { const a = (x / V.w - .5) * 2, b = (y / V.gy - .55) * 1.25, d = Math.hypot(a * .92, Math.min(b, .5)) + (hash2(x, y, 1) - .5) * .05, k = clamp((d - .72) * 5 | 0, 0, 4); if (k) v.d[y * V.w + x] = rgb(5, 6, 5, k * 26); }
  VIG = v.canvas(); VIGR = v.map(c => rgb(150, 20, 14, Math.min(255, (c >>> 24) * 1.7))).canvas(); _title = null;
}

/* ---------- свет ---------- */
const _lights = new Map();
/* у большого огня ступени мельче: на тёмном небе крупные видны кольцами */
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
function lightSprite(r, color) {
  const key = r + color; let c = _lights.get(key); if (c) return c;
  const n = r * 2, N = r < 40 ? 9 : r < 72 ? 14 : 22, b = new Buf(n, n), [R, G_, B] = [parseInt(color.slice(1, 3), 16), parseInt(color.slice(3, 5), 16), parseInt(color.slice(5, 7), 16)];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.hypot(x + .5 - r, y + .5 - r) / r; if (d >= 1) continue; let k = Math.pow(1 - d, 1.35); k = Math.floor(k * N + BAYER4[(y & 3) * 4 + (x & 3)] * .9) / N; if (k > 0) b.d[y * n + x] = rgb(R * k, G_ * k, B * k); }
  c = b.canvas(); _lights.set(key, c); return c;
}
let lights = [];
const addLight = (x, y, r, color, a = 1, glow = .22) => lights.push({ x, y, r: Math.round(r / 4) * 4, color, a, glow }); /* радиус кратен 4: спрайты света кэшируются */

/* ---------- огонь: классический клеточный автомат ---------- */
/* ---------- готовые спрайты ---------- */
const SPR = {};
function buildSprites() {
  const w = PAL.wood, c = PAL.cliff;
  { const b = new Buf(46, 20); b.path([10, 15, 32, 7], w[2], 4); b.path([10, 14, 32, 6], w[4], 1); b.path([35, 15, 13, 7], w[1], 4); b.path([35, 14, 13, 6], w[3], 1); b.path([23, 16, 23, 5], w[2], 3); for (let i = 0; i < 9; i++) { const x = 3 + i * 5, y = 14 + (i % 2); b.ellipse(x + 1, y + 1, 3.6, 3.2, c[1]); b.ellipse(x + 1, y + .4, 3, 2.4, c[3 + (i % 3 ? 0 : 1)]); b.set(x, y - 1, c[6]); } SPR.camp = b.canvas(); }
  { const b = new Buf(24, 66), r = ramp('#2a0c0b #4a1512 #6b201a #8a2f22'); for (let y = 0; y < 66; y++) for (let x = 0; x < 24; x++) { const cut = 50 + fbm(x / 4, 2, 5, 2) * 18; if (y > cut) continue; b.set(x, y, r[clamp((x % 8 < 2 ? 0 : x % 8 > 5 ? 2 : 1) + (y < 5 ? 1 : 0) - (y > cut - 4 ? 1 : 0), 0, 3)]); } const e = hex('#b8924a'); b.path([12, 14, 5, 22, 12, 30, 19, 22, 12, 14], e, 1); b.path([12, 18, 9, 22, 12, 26, 15, 22, 12, 18], e, 1); b.path([12, 32, 12, 44], e); b.path([8, 36, 12, 40, 16, 36], e); b.rect(0, 0, 24, 2, w[4]); SPR.bannerRaw = b; SPR.banner = b.canvas(); }
  { const b = Buf.art(['..r....', '..rr...', '.rqr.r.', '.rqqrr.', 'rrqyqr.', 'rqyyqr.', 'rqywyqr', '.rqyqr.', '..rrr..'], { r: hex('#a8371a'), q: hex('#ec7a26'), y: hex('#ffc85a'), w: hex('#fff3c4') }); SPR.ember = b.canvas(); }
  SPR.pot = WEAPON.pot.canvas(); for (const [r, c] of [[64, '#ffe2a8'], [80, '#ffe2a8'], [96, '#ffe2a8'], [112, '#ffb060'], [64, '#ffd08a'], [80, '#ff6a4a'], [128, '#ff9a4a'], [96, '#d8d2b8'], [96, '#fff3c4']]) lightSprite(r, c); /* вспышки ударов готовы заранее */
  /* пустой постамент — и страж, который с него не сошёл */
  { const b = new Buf(320, 230), r = PAL.cliff; LOOK.giant.draw(b, 150, 200, sample('gStatue', 0), LOOK.giant, null); b.map(q => { const l = ((q & 255) * .3 + (q >> 8 & 255) * .55 + (q >> 16 & 255) * .15) / 210; return r[clamp(l * 6.4 + .6 | 0, 0, 5)]; }); b.outline(rgb(9, 10, 8, 170)); SPR.statue = b.canvas(); }
  { /* чертог за вратами */
    const w2 = GATE.w, h = GATE.h, b = new Buf(w2, h), r = ramp('#3a1a10 #6e3316 #a8571f #dc8a34 #ffc05c #ffe6a0'); for (let y = 0; y < h; y++) for (let x = 0; x < w2; x++) { const d = Math.hypot((x - w2 / 2) / 58, (y - h * .62) / 104) + (fbm(x / 9, y / 9, 4, 2) - .5) * .12; b.d[y * w2 + x] = r[clamp((1.05 - d) * 6.4 | 0, 0, 5)]; }
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const x = w2 / 2 + s * (52 - i * 15), pw = 11 - i * 3; b.rect(x - pw / 2, 0, pw, h - 8 - i * 14, mix(r[i], r[0], .55)); b.rect(x - pw / 2 - 2, h - 12 - i * 14, pw + 4, 5, mix(r[i], r[0], .3)); }
    SPR.hall = b.canvas(); const cut = k => { const q = document.createElement('canvas'); q.width = w2 / 2; q.height = h; q.getContext('2d').drawImage(W.back, GATE.x - w2 / 2 + k * w2 / 2, WORLD_UP - 48 - h, w2 / 2, h, 0, 0, w2 / 2, h); return q; }; SPR.leaf = [cut(0), cut(1)]; }
  /* лучи тают с обоих концов, без жёсткого края */
  { const n = 400, b = new Buf(260, n); for (const [x, wd, a] of [[112, 24, 22], [148, 12, 28], [174, 40, 15]]) for (let y = 0; y < n; y++) { const u = y / n, e = Math.sin(u * Math.PI) * (1 - u * .3), x0 = x - u * 112, ww = wd * (1 + u * .5); for (let i = 0; i < ww; i++) { const q = Math.min(1, Math.min(i, ww - i) / 4), v = a * e * q; if (v >= 1) { const j = y * b.w + (x0 + i | 0); b.d[j] = rgb(230, 226, 180, Math.min(60, (b.d[j] >>> 24) + v)); } } } SPR.rays = b.canvas(); }
  /* солнце: диск за облаками и широкое сияние ступенями */
  const sun = (disc, glow, r) => { const n = 240, b = new Buf(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.hypot(x + .5 - 120, y + .5 - 120), c = fbm(x / 30, y / 7, 13, 3); if (d > 118) continue; let k = Math.pow(1 - d / 118, 1.7) * (.55 + c * .7); k = (k * 11 + ((x + y & 1) ? .3 : 0) | 0) / 11; if (d < r && c < .6) { b.d[y * n + x] = disc; continue; } if (k > 0) { const q = hex(glow); b.d[y * n + x] = rgb((q & 255) * k, (q >> 8 & 255) * k, (q >> 16 & 255) * k); } } return b.canvas(); };
  SPR.sun = sun(hex('#5a5a4c'), '#8c8c78', 15); SPR.sunLow = sun(hex('#b05a2c'), '#a84a24', 19);
}
function runeSprite(s, u, t, pal) { const r = ramp(pal); return runeText(s, u, t, (x, y) => { const k = clamp((y - 2 * u) / (6 * u + t), 0, 1) + (fbm(x / 5, y / 4, 31, 2) - .5) * .5; return r[clamp(k * r.length | 0, 0, r.length - 1)]; }, INK).canvas(); }
const _runes = new Map(); const RP = { dead: '#c8402c #a82a1e #7c1a16 #521010', fire: '#fff3c4 #ffd975 #f0a040 #c8641f', win: '#fff8df #f3e0a0 #d9b35c #a8792c', title: '#f3efdc #dcd8c0 #b9b59c #8f8b74 #a8743a #d8692a #ffb04a' };
function rune(s, u, kind) { const k = s + u + kind; let c = _runes.get(k); if (!c) { c = runeSprite(s, u, Math.max(2, Math.round(u * .85)), RP[kind]); _runes.set(k, c); } return c; }
function runeFit(s, max, umax, kind) { for (let u = umax; u >= 2; u--) { const c = rune(s, u, kind); if (c.width <= max || u === 2) return c; } }

/* ---------- кадр ---------- */
const motes = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), s: rnd(.4, 1.2), p: rnd(9) }));
let _title = null;
/* докуда сверху видно небо: ниже этой строки задник глухой на всю ширину экрана. Столбцы меряются один раз, только там, где он может быть глухим */
function skyRows(cx, w) {
  if (!W.solid) { const cw = W.back.width, from = LAND.wall ?? ARENA.x0 - 30, q = W.solid = new Int16Array(cw).fill(9999); if (from >= 0 && from < cw) { const n = cw - from, base = WORLD_UP - (LAND.wallH ?? 48), d = W.back.getContext('2d').getImageData(from, 0, n, base).data; for (let x = 0; x < n; x++) { let y = base - 1; while (y >= 0 && d[(y * n + x) * 4 + 3] === 255) y--; if (y < base - 60) q[from + x] = y + 1; } } }
  const q = W.solid; let m = 0; for (let x = Math.max(0, cx); x < cx + w; x += 1) m = Math.max(m, x < q.length ? q[x] : 0); return m;
}
function drawFrame(dt) {
  /* ex и eh — точное место камеры, cx и ch — его целые клетки, доля уходит в общий сдвиг холста; поэтому мир шире и выше экрана на клетку */
  const { gy } = V, w = V.w + 1, h = V.h + 1, cam = G.cam, sh = G.shake > .3 ? G.shake : 0, ex = V.ex = cam.x - V.w / 2 + G.kx + rnd(-sh, sh), eh = V.eh = cam.h - G.ky + rnd(-sh, sh) * .7, cx = Math.floor(PX(ex) + 1e-6), ch = Math.ceil(PX(eh) - 1e-6); V.fx = PX(ex) - cx; V.fy = ch - PX(eh);
  g.setTransform(V.q, 0, 0, V.q, 0, 0); g.imageSmoothingEnabled = false; g.save(); g.translate(-V.fx, -V.fy);
  /* X и Y — клетки мира: всё, что стоит. SX и SY — точное место: всё, что движется */
  const X = x => Math.round(x) - cx, Y = y => gy + ch + Math.round(y), SX = x => farX(x - ex), SY = y => farY(gy + eh + y), dusk = LAND.dusk(cam.x), T = G.t; lights = []; air = DEEP ? roomAir(0) : airAt(cam.x);
  /* небо и дали */
  const fog = (y, v, a) => { g.globalAlpha = a; const o = ((T * v + ex * .4) % 512 + 512) % 512; for (let x = -o; x < w; x += 512) g.drawImage(W.fog, farX(x), farY(y)); g.globalAlpha = 1; };
  const open = DEEP ? holesAt(cx, WORLD_UP - gy - ch, w, h) ? h : 0 : skyRows(cx, w) - (WORLD_UP - gy - ch); g.globalAlpha = 1; g.save(); if (open < h) { g.fillStyle = '#0d0e09'; g.fillRect(0, 0, w, h); g.beginPath(); g.rect(0, 0, w, Math.max(0, open)); g.clip(); }
  if (open > 0 && DEEP) LAND.depths?.(ex, eh, w, h, gy, SX, SY); else if (open > 0) { g.fillStyle = '#343e41'; g.fillRect(0, 0, w, h); const so = ((T * 1.6 + ex * .02) % 620 + 620) % 620;
  const sky = i => {
    const y = farY(gy - 464 + eh * .03);
    const top = y > 0 && LAND.north && W.vault ? W.vault(i, Math.ceil(y)) : null;
    for (let x = -so; x < w; x += 620) {
      if (top) g.drawImage(top, farX(x), y - top.height);
      g.drawImage(i, farX(x), y);
    }
  };
  sky(W.sky); if (dusk > .01) { g.globalAlpha = dusk; g.fillStyle = '#14161e'; g.fillRect(0, 0, w, h); sky(W.skyDusk); g.globalAlpha = 1; }
  /* бледное солнце за тучами; к вечеру — низкое и красное */
  if (!LAND.indoor) { g.globalCompositeOperation = 'lighter'; const a = 1 - smooth(dusk * 1.6), b = smooth(dusk * 1.7 - .5); if (a > .02) { g.globalAlpha = a * .85; g.drawImage(SPR.sun, farX(w * LAND.sun[0] - ex * .035) - 120, gy - Math.round(Math.min(292, gy * .84)) - 120); } if (b > .02) { g.globalAlpha = b * .8; g.drawImage(LAND.sunArt ? LAND.sunArt() : SPR.sunLow, farX(w * .5 - (ex - LAND.sun[1]) * .06) - 120, gy - 150 - 120); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; drawBolt(w, gy); drawFlock(w, gy, ex, dusk); }
  LAND.skylight?.(ex,eh,w,gy);
  const lay = (c, p, off) => g.drawImage(c, farX(-ex * p), farY(gy - c.base + off + eh * p));
  const [d0, d1, d2, d3] = LAND.lays; lay(W.far, d0[0], d0[1]); lay(W.near, d1[0], d1[1]); lay(W.hill, d2[0], d2[1]);
  fog(gy - 78 + eh * .3, 5, .8); lay(W.mid, d3[0], d3[1]); LAND.far?.(ex, eh, w, gy);
  if (dusk < 1) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - dusk) * (.8 + .2 * Math.sin(T * .4)); for (const x of LAND.rays) g.drawImage(SPR.rays, farX(x - ex * .85), gy - 392); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  drawTrees(X, Y, w, true); drawStag(X, Y, w); fog(gy - 60 + eh * .7, -7, .55);
  g.fillStyle = '#0d0e09'; g.fillRect(0, gy + ch + (LAND.soilDepth ?? 4), w, h); drawGorge(X, Y, w, h); drawTrees(X, Y, w, false); }
  g.restore();
  g.drawImage(W.back, cx, 0, w, W.back.height, 0, gy + ch - WORLD_UP, w, W.back.height); LAND.back?.(X, Y, w, dt, SX, SY); drawBushes(X, Y, w); drawRavens(X, Y, w, SX, SY); if (!DEEP) fog(gy + eh - heightAt(clamp(cam.x, 0, LEVEL_W - 1)) - 58, 8, .5 - dusk * .2); /* дымка отделяет бойцов от леса за спиной */ drawFace(X, Y, w); drawProps(X, Y, w, 0, dt); drawTufts(0, X, Y, w); drawRigs(X, Y, w); drawProps(X, Y, w, 1, dt); drawShafts(X, w, gy, ch); drawRain(w, h, ex, false);

  /* живые детали задника */
  if (G.gateOpen > 0) { const L = GATE.x - GATE.w / 2, top = Y(-48 - GATE.h); g.save(); g.beginPath(); g.rect(X(L), top, GATE.w, GATE.h); g.clip(); g.drawImage(SPR.hall, X(L), top); const o = PX(smooth(G.gateOpen) * 50); g.drawImage(SPR.leaf[0], X(L) - o, top); g.drawImage(SPR.leaf[1], X(GATE.x) + o, top); g.restore(); addLight(GATE.x, -48 - 70, 150, '#ffb45a', G.gateOpen, .4); }
  if (LAND.id === 'road' && cx + w > 2560) { g.drawImage(SPR.statue, X(2640) - 158, Y(-48 - 24) - 200); }
  FIRES.forEach((f, i) => { const sx = X(f.x); if (f.land !== LAND.id || sx < -140 || sx > w + 140) return; const y = yOf(f); g.drawImage(SPR.camp, sx - 23, Y(y) - 17); if (G.fires[i]) { g.drawImage(fireMid.at(i * 1.3), sx - 13, Y(y) - 33); addLight(f.x, y - 16, 128, '#ff9d4c', .95 + Math.sin(T * 9) * .06, .26); if (Math.random() < dt * 5) part(f.x + rnd(-6, 6), y - 22, rnd(-10, 10), rnd(-60, -26), rnd(.7, 1.9), pick(C.ember), { g: -10, glow: true, floor: false }); } });
  if (G.stain && G.stain.land === LAND.id) { const s = G.stain, x = X(s.x), y = Y(yOf(s)), b = PX(Math.sin(T * 4) * 1.5); g.globalAlpha = .9; fireSm.put(x, y - 1 + b, 0); g.drawImage(SPR.ember, x - 3, y - 13 + b); g.globalAlpha = 1; addLight(s.x, yOf(s) - 10, 46, '#ff8a3a', .8, .35); }

  drawBeacons(X, Y, w, dt); drawHound(X, Y, w, SX, SY); LAND.hearth?.(X, Y, w); drawGaps(X, Y, dt); drawRats(SX, SY, w); drawRunes(X, Y); drawPassage(X, Y, w, false, dt);

  /* куклы */
  const show = a => {
    if (a.saga && sagaLordArt(a)) return true;
    const j = G.stop > 0 && a === G.jit && !G.calm ? (T * 60 | 0) % 2 ? 2 : -1 : 0, x = SX(a.x) + j; if (x < -170 || x > w + 170 || DEEP && (SY(a.y) < -60 || SY(a.y) > h + 130)) return false; a.draw ? a.draw() : heroPose();
    if(a===P)LAND.heroBack?.(SX,SY,j);
    if(a.torchLight&&a.tip)a.torchLight.x+=j;
    const cv = a.cv, F = a.face < 0 ? -1 : 1, dim = a.fade !== undefined && a.fade < 1; if (dim) g.globalAlpha = Math.max(.04, a.fade); const low = a.brim !== undefined ? Y(a.brim) : a.sink > 0 ? Y(DEEP && a.floor ? a.floor(a.x) : ground(a.x)) + 1 : 0; /* brim — ниже этой строки фигуры не видно: дно омута */ if (low) { g.save(); g.beginPath(); g.rect(0, 0, w, low); g.clip(); } const rx = a.rx, ry = a.ry, put = (c, x, y, r, n) => { g.save(); g.translate(x + j, y); g.scale(F, 1); g.drawImage(c, 0, r, c.width, n, 0, r, c.width, n); g.restore(); };
    /* ступни стоят на клетках мира, всё выше плывёт вместе с телом */
    const n = a.cut ? a.oy + a.cut : cv.height; if (n < cv.height) { const r = a.lowY + a.cut - 1; put(a.lowCv, X(a.x) - a.ox * F, Y(a.y) - a.lowY, r, a.lowCv.height - r); } put(cv, SX(a.x - rx * F), SY(a.y + (a.lag || 0) + (a.sink || 0) - ry), 0, n); if (low) g.restore(); if (dim) g.globalAlpha = 1; return true;
  };
  const shadow = (x, y, r) => { g.globalAlpha = .3; g.fillStyle = '#0a0b07'; const k = Math.round(r); x = SX(x) - k; g.fillRect(x, Y(y) - 1, k * 2, 2); g.fillRect(x + 3, Y(y) + 1, k * 2 - 6, 1); g.globalAlpha = 1; };
  drawSpots(X, Y); drawBits(X, Y, true); drawThings(X, Y, shadow, dt);
  drawStake(X, Y); for (const n of NPCS) { const x = X(n.x); if (n.gone || x < -80 || x > w + 80 || DEEP && (Y(n.y) < -60 || Y(n.y) > h + 130)) continue; if (n.seat) n.seat(X, Y, dt); else { shadow(n.x - (n.sits ? 3 : 0), n.y, n.sits ? 18 : 12); if (n.sits) g.drawImage(LOG, x - 21, Y(n.y) - 11); } show(n); }
  const order = G.foes.slice().sort((a, b) => (b.rear ? 1 : 0) - (a.rear ? 1 : 0) || (b.boss ? 1 : 0) - (a.boss ? 1 : 0) || (a.state === 'sleep' ? -1 : 0)); const vis = [], over = P.state === 'riposte' && P.stage === 1 && P.target && P.target.state === 'impaled' ? P.target : null;
  northSigns(X,Y,w);
  const foe = f => { if (f.rye && ryeHidden(f)) return; if (f.apart) { vis.push(f); return; } if (X(f.x) > -170 && X(f.x) < w + 170) { if (!f.mirage && !f.dead && !(f.sink > 20) && !(f.crum >= 1)) shadow(f.x, f.floor ? f.floor(f.x) : ground(f.x), (f.shade || (f.boss ? 34 : f.state === 'down' ? 17 : f.r + 4)) * (f.lift ? .7 : 1) * (f.fade ?? 1)); f.behind?.(X, Y); if (show(f)) vis.push(f); } };
  for (const f of order) if (f !== over && !f.fore) foe(f);
  if (!P.spiked && !inPit(P.x) && P.state !== 'ladder' && P.state !== 'ride') shadow(P.x, floorY(P.x), P.state === 'downed' || P.state === 'die' ? 15 : P.air ? 7 : 10); drawFx('back', SX, SY, X, Y); drawGhosts(SX, SY); show(P); trailShot(dt); if (over) foe(over); /* клинок уходит в тело, наружу торчит остриё */
  drawBits(SX, SY, false);
  if (P.streak > 0 && P.hand && P.tip) { /* полосы скорости идут вдоль клинка и тянутся за остриём */ const F = P.face, k = P.streak, x0 = P.wx(P.hand[0]) + F * 8, x1 = P.wx(P.tip[0]) + F * 9, y = SY(P.wy(P.tip[1])), bar = (a, b, dy, h, c) => { const p = SX(Math.min(a, b)), q = SX(Math.max(a, b)); g.fillStyle = c; g.fillRect(p, y + dy, q - p, h); }; g.globalAlpha = k; bar(lerp(x1 - F * 12, x0, k), x1, 0, 1, '#fbf6e0'); bar(x0 + F * 4, lerp(x0, x1, .82), -4, 1, '#b9c0b0'); bar(x0 - F * 2, lerp(x0, x1, .66), 4, 1, '#b9c0b0'); g.globalAlpha = 1; }
  for (const a of G.shots) { const an = a.stuck ? Math.atan2(80, a.vx) : Math.atan2(a.vy, a.vx), c = Math.cos(an), s = Math.sin(an), x = SX(a.x), y = SY(a.y); g.fillStyle = '#a5936a'; for (let i = -15; i < 0; i++) g.fillRect(x + Math.round(c * i), y + Math.round(s * i), 1, 1); g.fillStyle = '#e8e6d4'; g.fillRect(x - 1, y, 2, 1); g.fillStyle = '#7a3a2a'; g.fillRect(x - Math.round(c * 15), y - Math.round(s * 15) - 1, 2, 3); }
  for (const r of G.rocks) { const u = clamp(r.t / .85, 0, 1), y = ground(r.x); if (r.t > -.2) { const k = Math.round(4 + u * 11); g.globalAlpha = .55; g.fillStyle = u > .6 ? '#d2491a' : '#0a0a07'; g.fillRect(X(r.x) - k, Y(y) - 1, k * 2, 2); g.globalAlpha = 1; } if (r.t > .1) { const Yr = y - (1 - Math.pow((r.t - .1) / .75, 1.7)) * 270, q = rockSprite((((r.seed + r.t * 14) * 4) % 48 + 48) % 48 | 0); g.drawImage(q, X(r.x) - 20, SY(Yr) - 28); addLight(r.x, Yr - 8, 34, '#ff7a2a', .8, .3); } }
  if (G.heart) { const q = G.heart, u = smooth(q.t / 2.4), x = lerp(q.x0, GATE.x, u), y = lerp(q.y0, -48 - GATE.h - 5, u) - Math.sin(u * Math.PI) * 30; q.x = x; q.y = y; const sx = SX(x), sY = SY(y); for (let i = 0; i < 9; i++) { g.fillStyle = i < 2 ? '#ffe08a' : i < 5 ? '#ff9433' : '#d2491a'; g.fillRect(sx - 7 + i, sY - 6 + i, 15 - i * 2 > 0 ? 15 - i * 2 : 1, 1); } addLight(x, y, 60, '#ff8a3a', 1, .5); if (Math.random() < .5 && u < 1) FX.embers(x, y, 1, 14); }

  drawFx('front', SX, SY, X, Y); drawRidges(X, Y); drawHook(SX, SY); for (const f of HEROSHOW) f(SX, SY, X, Y, dt); drawHurls(SX, SY); drawChamps(X, Y, SX); drawLuck(SX, SY); drawFires(X, Y, vis, dt, SX, SY); drawElems(SX, SY, vis, dt);

  LAND.mid?.(X, Y, w, dt, SX, SY);
  /* передняя кромка и тёмная трава */
  g.drawImage(W.front, cx, 0, w, FRONT_H, 0, gy + ch - FRONT_UP, w, FRONT_H); drawGaps(X, Y, dt, true); LAND.front?.(X, Y, w, dt, SX, SY, show, vis); drawTufts(1, X, Y, w); drawPuddles(X, Y, w); drawSplashes(X, Y, w, cx); drawPassage(X, Y, w, true, dt); drawUnder(X, Y, w, h); drawMist(X, Y, w);
  drawParts(SX, SY, false);
  if (DEEP) LAND.fore?.(ex, eh, w, h, gy); else { const o = ((ex * 1.25) % 720 + 720) % 720, mid = ex + V.w / 2, br = Math.max(smooth((ex + w * .6 - BRIDGE.x0) / 90) * smooth((BRIDGE.x1 - ex - w * .4) / 90), ...PITS.map(p => 1 - smooth((Math.abs(mid - (p.x0 + p.x1) / 2) - 90) / 130))), y = farY(gy + (V.h - gy) * .36 + eh * .35 + br * (V.land ? 34 : 22)); drawFore(false, ex, w, y); const st = LAND.dark(mid); for (let x = -o; x < w; x += 720) { if (st < 1) g.drawImage(W.dark, farX(x), y); if (st > 0) { g.globalAlpha = st; g.drawImage(W.dark2, farX(x), y); g.globalAlpha = 1; } } g.fillStyle = '#0d0f08'; g.fillRect(0, y + 170, w, h); drawFore(true, ex, w, y); }

  /* карта света */
  const heroLightIndex = lights.length;
  addLight(P.x, P.y - 22, 70, '#c9c4b0', .3 + dusk * .2, 0);
  for (const f of vis) if (f.boss && f.heartAt && f.heart > 0) addLight(f.wx(f.heartAt[0]), f.wy(f.heartAt[1]), 60 + f.heart * 40, f.hot ? '#ff7a2a' : '#c8703a', f.heart, .22);
  for (const f of vis) { const q = f.glim && f.glim(); if (q) addLight(...q); }
  for (const f of vis) if (f.lamp && !f.dead) addLight(f.x, f.y, 62, f.lamp, .95 * (f.fade ?? 1), .34); else if (f.type === 'torcher' && f.tip && !(f.dead && f.t > 1)) {
    if(f.torchLight&&f.apart)continue;
    addLight(f.torchLight?.x??f.wx(f.tip[0]),f.torchLight?.y??f.wy(f.tip[1]),78,'#ff9d4c',.95+Math.sin(T*11+f.home)*.07,.3);
  }
  for (const v of G.waves) if (v.hot) addLight(v.x, ground(v.x) - 8, 54, v.cold ? '#7ad0ff' : '#ff7a2a', .9, .3);
  /* вспышки рядом не складываются в белое пятно: третья в одном месте почти не добавляет света */
  for (const [i, l] of G.lamps.entries()) { let s = 0; for (let j = 0; j < i; j++) if (Math.abs(G.lamps[j].x - l.x) < 70) s += G.lamps[j].k; l.k = 1.1 * (1 - l.t / l.d) * (G.calm ? .4 : 1); addLight(l.x, l.y, l.r, l.c, l.k * clamp(2 - s, .1, 1), .36); }
  drawFlies(SX, SY, w); lg.globalCompositeOperation = 'source-over'; lg.globalAlpha = 1; gradeLight(w, h, cx, gy + ch); lg.globalCompositeOperation = 'lighter';
  if (DEEP) { shadeRooms(X, Y, w, h, lights[heroLightIndex]); LAND.beam?.(lg, X, Y, w, h); }
  for (const l of lights) { const s = lightSprite(l.r, l.color); lg.globalAlpha = clamp(l.a * (.3 + air.dark * .42), 0, 1); lg.drawImage(s, X(l.x) - l.r, Y(l.y) - l.r); }
  g.globalCompositeOperation = 'multiply'; g.drawImage(LM, 0, 0); if (G.dusk) drawDusk(w, h); g.globalCompositeOperation = 'lighter'; sunGlow(w, h, gy);
  for (const l of lights) if (l.glow) { g.globalAlpha = l.glow * l.a * (.55 + air.dark * .5); g.drawImage(lightSprite(l.r, l.color), SX(l.x) - l.r, SY(l.y) - l.r); }
  LAND.glow?.(SX, SY, w, dt); if (DAWNS.length && LAND.id !== 'fall') { g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; drawDawns(SX, SY); g.globalAlpha = 1; g.globalCompositeOperation = 'lighter'; }
  /* глаза светятся поверх темноты */
  const eye = (a, col, r, al) => { g.globalAlpha = al; const s = lightSprite(r, col); for (let i = 0; i < a.eyes.length; i += 2) g.drawImage(s, SX(a.wx(a.eyes[i])) - r, SY(a.wy(a.eyes[i + 1])) - r); };
  for (const f of vis) eye(f, f.boss ? f.eyeC || (f.hot ? '#ffa040' : '#9ad8e8') : EYES[f.type] || '#58c8e0', f.eyeR || (f.boss ? 12 : f.huge ? 9 : 6), (f.boss ? .4 * f.eye : f.aware ? .34 : .18) * (f.fade ?? 1) * roomK(f)); if (!P.spiked && !(P.wisp > .4) && !veiled(P.x)) eye(P, '#d8d0b0', 6, .38);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  if (G.glare > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, G.glare) * (G.calm ? .4 : 1); g.fillStyle = LAND.glare || '#8a7a52'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  drawRain(w, h, ex, true); drawParts(SX, SY, true); drawHush(X, Y, w, h); drawRings(X, Y); drawBursts(X, Y); drawSigns(X, Y); drawShower(SX, SY); drawCuts(X, Y); drawFx('glow', SX, SY, X, Y); drawGleam3(SX, SY); drawOpen(SX, SY, vis); drawGleams(SX, SY, vis); drawTame(SX, SY, w);
  for (const o of G.orbs) { g.fillStyle = '#ff9433'; g.fillRect(SX(o.x) - 1, SY(o.y) - 1, 3, 3); g.fillStyle = '#ffe9a8'; g.fillRect(SX(o.x), SY(o.y), 1, 1); }
  for (const f of G.glints) { const u = f.t / .26, r = Math.round((f.big ? 15 : 9) * Math.sin(u * Math.PI)), x = SX(f.x), y = SY(f.y); g.fillStyle = f.red === 'cold' ? '#8fdcff' : f.red ? '#ff4a2e' : '#fffbe6'; g.fillRect(x - r, y, r * 2 + 1, 1); g.fillRect(x, y - r, 1, r * 2 + 1); const q = r >> 1; g.fillRect(x - q, y - 1, q * 2 + 1, 3); g.fillRect(x - 1, y - q, 3, q * 2 + 1); if (f.red) { g.fillStyle = f.red === 'cold' ? '#f4fdff' : '#ffd0b0'; g.fillRect(x - 1, y - 1, 3, 3); } }
  for (const m of motes) { const x = ((m.x * w - ex * m.s * .6 + T * 6 * m.s) % w + w) % w, y = ((m.y * gy + T * (dusk > .5 ? -9 : 4) * m.s) % gy + gy) % gy, k = Math.sin(T * 1.4 + m.p); if (k > -.2) { g.globalAlpha = .28 + .4 * Math.max(0, k); g.fillStyle = dusk > .55 ? '#ff9a4a' : '#eef0dc'; g.fillRect(farX(x), farY(y), 1, 1); } } g.globalAlpha = 1;
  g.restore(); g.drawImage(VIG, 0, 0); LAND.over?.(w, h, dt); /* дальше — экран, а не мир */
  if (G.beat > 0) { g.globalAlpha = Math.min(1, G.beat); g.drawImage(VIGR, 0, 0); g.globalAlpha = 1; }
  if (G.redness > 0) { g.globalAlpha = Math.min(1, G.redness * 1.5); g.drawImage(VIGR, 0, 0); g.globalAlpha = Math.min(.3, G.redness * .24); g.fillStyle = '#7a100c'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
  if (G.mode !== 'title' && G.mode !== 'load') { const AX = x => PX(x - ex), AY = y => PX(gy + eh + y); drawLabels(AX, AY, vis); drawFloats(AX, AY); drawHud(dt); drawRead(AX, AY); drawPrompt(AX, AY); drawLesson(AX, AY); drawTip(AX, AY); } else if (G.mode === 'title') drawTitle();
  if (G.fade > 0) { g.globalAlpha = Math.min(1, G.fade); g.fillStyle = G.fadeCol || '#050604'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
  if (G.banner) drawBanner(dt);
  /* короткое приближение тяжёлого удара: растягивает сам холст */
  const z = G.zoom > .004; if (z || _zoomed) { cv.style.transform = z ? `translateX(-50%) scale(${(1 + G.zoom).toFixed(4)})` : ''; if (z) cv.style.transformOrigin = `${SX(G.zx) * V.css}px ${SY(G.zy) * V.css}px`; _zoomed = z; }
}
let _zoomed = false;
/* сундуки, находки и горящая земля */
const _chest = new Map();
/* глыба с потолка кувыркается: двенадцать поворотов одного камня */
const _rocks = [];
function rockSprite(k) { return _rocks[k] || (_rocks[k] = (() => { const b = new Buf(40, 40); stone(b, BOSSPART.fist[1], 20, 20, 11, 10.5, k * 7.5 * RAD); b.outline(EDGE); return b.canvas(); })()); }
function chestSprite(k, gold) { const key = k * 2 + (gold ? 1 : 0); let c = _chest.get(key); if (!c) { const b = new Buf(36, 36); drawChest(b, 18, 33, k / 8, gold); b.outline(EDGE); c = b.canvas(); _chest.set(key, c); } return c; }
function drawThings(X, Y, shadow, dt) {
  const w = V.w, seen = x => X(x) > -60 && X(x) < w + 60;
  if (LAND.north && LAND.runtime) northCaches(X, Y, w);
  for (const c of G.chests) if (seen(c.x)) { const y = yOf(c), gold = P.chest === c && P.state === 'open' && !P.got; shadow(c.x, y, 17); g.drawImage(chestSprite(Math.round(c.k * 8), gold), X(c.x) - 18, Y(y) - 33); if (gold && c.k > .2) addLight(c.x, y - 18, 64, '#ffc85a', c.k, .4); }
  for (const l of G.loot) if (seen(l.x)) { const y = yOf(l) - 9 - Math.sin(Math.min(1, l.t / .45) * Math.PI) * 20, b = PX(Math.sin(G.t * 3 + l.x) * 1.4), x0 = X(l.x), y0 = PX(y - yOf(l)) + Y(yOf(l)) + b, k = Math.sin(G.t * 5 + l.x) > 0 ? 1 : 0; g.fillStyle = '#ffd975'; g.fillRect(x0 - 3 - k, y0, 7 + k * 2, 1); g.fillRect(x0, y0 - 5 - k, 1, 10 + k * 2); g.fillRect(x0 - 1, y0 - 2, 3, 5); g.fillStyle = '#fff8df'; g.fillRect(x0 - 1, y0 - 1, 3, 3); addLight(l.x, y, 40, '#ffe2a0', .8, .42); }
  for (const q of G.patches) if (seen(q.x)) { const a = clamp((2.6 - q.t) * 2.4, 0, 1), y = Y(q.h ? -q.h : bed(q.x)); g.globalAlpha = a; for (const o of q.slim ? [0] : [-13, 12, 0]) fireSm.put(X(q.x + o), y + 2, q.x + o, o ? .72 : 1); g.globalAlpha = 1; addLight(q.x, (q.h ? -q.h : ground(q.x)) - 10, q.dim ? 66 : 88, '#ff8a3a', q.dim ? a * .7 : a, q.dim ? .1 : .3); }
}
/* снаряды героя и всё, что горит */
function drawFires(X, Y, vis, dt, SX, SY) {
  for (const b of G.bombs) { b.buf = WEAPON.pot; const q = spunArt(b, b.t * 12.5); g.drawImage(q, SX(b.x) - (q.width >> 1), SY(b.y) - 5 - (q.height >> 1)); addLight(b.x, b.y - 8, 44, '#ff9a48', .9, .35); }
  for (const f of G.flames) { const u = clamp((.62 - f.t) * 6, 0, 1), k = f.t < .06 ? .6 : 1; for (const [o, h] of [[0, 25], [-9, 18], [-17, 12]]) { const x = f.x + o * f.dir, q = h / 25 * k * u; if (q > .16 && f.t * 250 > -o) fireSm.put(X(x), Y(ground(x)) + 1, o, q); } addLight(f.x, ground(f.x) - 10, 80, '#ff7a2a', 1, .4); }
  for (const f of vis) if (f.burnT > 0) addLight(f.x, f.y - (f.mid || 22), 60, '#ff8a3a', clamp(f.burnT * 2, 0, .9), .32);
  if (P.tip && P.might >= 1 && (P.state === 'charge' || ATK[P.state]?.heavy)) { const u = Math.random(), x = lerp(P.wx(P.hand[0]), P.wx(P.tip[0]), .2 + u * .8), y = lerp(P.wy(P.hand[1]), P.wy(P.tip[1]), .2 + u * .8); addLight(P.wx(P.tip[0]) - P.face * 6, P.wy(P.tip[1]), 70, '#ffab3c', .9, .4); if (Math.random() < dt * 50) part(x, y, rnd(-8, 8), rnd(-40, -12), rnd(.2, .5), RUNELIT.str[pick([4, 5, 6, 7])], { g: -20, glow: true, floor: false, s: Math.random() < .3 ? 2 : 1 }); }
  if (P.tip && (P.burn > 0 || arm().hot)) { const hot = P.burn > 0, u = Math.random(), x = lerp(P.wx(P.hand[0]), P.wx(P.tip[0]), .3 + u * .7), y = lerp(P.wy(P.hand[1]), P.wy(P.tip[1]), .3 + u * .7), k = hot ? clamp(P.burn / 3, .3, 1) : .6; addLight(P.wx(P.tip[0]) - P.face * 6, P.wy(P.tip[1]), hot ? 64 : 44, '#ff8a3a', k, .3); if (Math.random() < dt * (hot ? 38 : 7)) part(x, y, rnd(-6, 6) + P.vx * .2, rnd(-44, -14), rnd(.2, .5), pick(C.ember), { g: -30, glow: true, floor: false, s: hot && Math.random() < .3 ? 2 : 1 }); }
}
/* кровь на земле подсыхает и пропадает */
function drawSpots(X, Y) {
  for (const q of G.spots) { const x = X(q.x); if (x < -2 || x > V.w + 2) continue; g.globalAlpha = .8 * clamp((26 - q.t) / 6, 0, 1); g.fillStyle = css(mix(q.c, INK, Math.min(.5, .15 + q.t * .05))); g.fillRect(x, Y(q.y ?? ground(q.x)) + q.d, q.s + (q.d & 1), 1); } g.globalAlpha = 1;
}
/* кусок, повёрнутый на любой угол: рисуется заново на своём же холсте, d — насколько истлел, от 0 до 10 */
function spunArt(q, ang, d = 0) {
  const k = ((Math.round(ang / (7.5 * RAD)) % 48) + 48) % 48, key = k * 11 + d; if (q.ck === key) return q.cv;
  const s = q.buf, n = Math.ceil(Math.hypot(s.w, s.h)) + 2, b = q.rb ? q.rb.clear() : (q.rb = new Buf(n, n)); b.blitRot(s, n / 2, n / 2, s.w / 2, s.h / 2, k * 7.5 * RAD);
  if (d) b.map((c, i, j) => { const h = hash2(i >> 1, j >> 1, 5); return h < d / 10 ? 0 : h < d / 10 + .16 ? C.ember[2] : mix(c, C.ember[0], .3 + d * .04); }); q.ck = key; return q.cv = b.canvas(q.cv);
}
/* куски тел и вещей. Лежачие остаются за спиной у бойцов, летящие — перед ними */
function drawBits(X, Y, lying) {
  for (const q of G.bits) {
    if (!!q.still !== lying) continue; const x = X(q.x); if (x < -40 || x > V.w + 40) continue; if (q.prop) { drawScrap(q, x, Y(q.y)); continue; } const c = spunArt(q, q.a, Math.min(10, Math.ceil(clamp((q.t - q.life) / .8, 0, 1) * 10)));
    if (q.flip) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(c, -(c.width >> 1), Y(q.y) - (c.height >> 1)); g.restore(); } else g.drawImage(c, x - (c.width >> 1), Y(q.y) - (c.height >> 1));
  }
}
/* ударное кольцо из точек: расходится и тает */
function drawRings(X, Y) {
  for (const r of G.rings) { const u = r.t / r.d, R = 4 + easeOut(u) * r.r, x = X(r.x), y = Y(r.y), n = Math.ceil(R * 5), t = u < .35 && !r.thin ? 2 : 1; g.globalAlpha = (1 - u) * .85; g.fillStyle = r.c; for (let i = 0; i < n; i++) { const a = i / n * TAU; if (r.thin && hash2(i / n * 26 | 0, r.thin, 5) < .2 + u * .5) continue; g.fillRect(Math.round(x + Math.cos(a) * R), Math.round(y + Math.sin(a) * R * r.k), t, t); } } g.globalAlpha = 1;
}
/* рана: светлая черта поперёк тела, к концу сходит на остриё */
function drawCuts(X, Y) {
  for (const c of G.cuts) { const u = c.t / .17, L = Math.abs(c.len), dir = Math.sign(c.len) || 1, cs = Math.cos(c.a) * dir, sn = Math.sin(c.a), x = X(c.x), y = Y(c.y), a0 = lerp(-1, .9, smooth((u - .25) / .75)), th = u < .3 ? 3 : u < .6 ? 2 : 1; g.fillStyle = c.c || (u < .45 ? '#ffffff' : '#f3e2c4'); for (let i = -L; i <= L; i += .5) { const v = i / L; if (v < a0) continue; const w = Math.max(1, Math.round(th * (1 - v * v))); g.fillRect(Math.round(x + cs * i), Math.round(y + sn * i - (w >> 1)), 1, w); } }
}
/* раскрытый враг помечен: сюда бить */
function drawOpen(X, Y, vis) {
  for (const f of vis) { if (f.dead || !f.stunned || !f.stunned() || f.t < .1 || P.state === 'riposte') continue; const k = (G.t * 1.9) % 1, r = Math.round(13 - easeOut(k) * 8), at = f.boss && f.heartAt ? f.heartAt : f.neck && f.L ? [(f.neck[0] + f.ox) / 2, f.neck[1] + 7] : [f.ox, f.oy - (f.state === 'down' ? 9 : f.mid || 22)], own = f.openAt?.(), x = X(own ? own[0] : f.wx(at[0])), y = Y(own ? own[1] : f.wy(at[1])); g.globalAlpha = clamp(k * 3, 0, 1) * (1 - Math.max(0, k - .75) * 3); g.fillStyle = '#ffd975'; for (const [i, j] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { g.fillRect(x + i * r - (i > 0 ? 3 : 0), y + j * r, 4, 1); g.fillRect(x + i * r, y + j * r - (j > 0 ? 3 : 0), 1, 4); } g.fillStyle = '#fff3c4'; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); g.globalAlpha = 1; }
}
/* урок парирования: подсказка ровно тогда, когда надо нажать */
function drawLesson(X, Y) {
  const L = G.lesson, on = L && G.mode === 'play' ? L.stage === 'wait' ? 'block' : L.stage === 'strike' && P.state !== 'parry' ? 'light' : '' : ''; if (V.touch && G.lit !== on) { G.lit = on; for (const b of document.querySelectorAll('#btns [data-a]')) b.classList.toggle('now', b.dataset.a === on); } if (!on) return;
  const key = on === 'block' ? I.pad ? 'LB' : 'L' : I.pad ? 'RB' : 'J', s = on === 'block' ? V.touch ? 'Жми щит!' : key + ' — отбей!' : V.touch ? 'Открыт! Бей!' : key + ' — добей!', sub = on === 'block' ? 'в самый миг удара' : 'он не успеет закрыться';
  if (on === 'block') { g.globalAlpha = .34; g.fillStyle = '#060704'; g.fillRect(0, 0, V.w, V.h); g.globalAlpha = 1; }
  const x = clamp(X(P.x), 74, V.w - 74), y = Math.max(74, Y(P.y) - 118), w = Math.max(textWidth(s) + 26, textWidth(sub) + 18) >> 1 << 1, k = Math.sin(G.t * 12) > 0 ? '#ffd975' : '#ff9433'; plaque(x - w / 2, y, w, 33, 'bronze'); drawText(g, s, x, y + 4, hex(k), .5); drawText(g, sub, x, y + 17, CREAM, .5);
}
/* слова над боем: «Отбито!», «Врасплох!», сердечки над псом */
function drawFloats(X, Y) { for (const f of G.floats) { const s = String(f.s), w = textWidth(s) >> 1, at = X(f.x); if (at < -6 || at > V.w + 6) continue; const up = Math.round((1 - easeOut(clamp(f.t * 9, 0, 1))) * 5), sx = clamp(at, w + 4, V.w - w - 4); let y = Math.max(sx - w < hudW() ? hudH() : 4, Y(f.y) + up);
  /* слово поднимается над именем и полосой, а не ложится поверх */
  for (const o of LABELS) if (Math.abs(o.x - sx) < o.hw + w && y > o.y - 15 && y < o.y + 9) y = o.y - 15;
  drawText(g, s, sx, y, f.c, .5, INK, clamp(Math.min(f.t * 14, (1.1 - f.t) * 3), 0, 1)); } }
/* что сделает кнопка действия. На телефоне это пишет сама кнопка */
function drawPrompt(X, Y) {
  const q = G.prompt; if (!q || V.touch || G.mode !== 'play' || P.state !== 'move' || G.lesson) return; const k = I.pad ? 'A' : 'E', wide = (k, s) => textWidth(k) + textWidth(s) + 20, w = wide(k, q.s), w2 = q.alt ? wide('W', q.alt) + 4 : 0;
  const y = Math.min(V.h - 20, Y(P.y) + 11, LAND.runtime?.promptCap ?? Infinity);
  const left = LAND.north && y + 16 > V.h - 43 ? sagaCellEdge() : 4;
  const last = V.w - w - w2 - 4, x = clamp(X(q.x) - (w + w2 >> 1), Math.min(left, last), last);
  if (q.alt) promptBox(x, y, w2 - 4, I.pad ? '' : 'W', q.alt); promptBox(x + w2, y, w, k, q.s);
}
/* рамка с клавишей и словом; пустая клавиша — стрелка вверх на геймпаде */
function promptBox(x, y, w, k, s) {
  plaque(x, y, w, 16); const kw = keycap(x + 2, y + 2, k); drawText(g, s, x + kw + 6, y + 3, hex('#ffd975'));
}
/* подсказка про прыжок */
function drawTip(X, Y) {
  const q = G.tip; if (!q || G.lesson || G.banner || G.mode !== 'play' || G.inBoss && !q.s) return; const s = q.s || (V.touch ? 'Джойстик вверх — прыжок' : (I.pad ? 'A' : 'W') + ' — прыжок'), sub = q.s ? q.sub || '' : 'можно забраться наверх', T = q.dur || 7;
  /* длинная подсказка переносится ровными строками и целиком стоит на экране */
  if (q.key !== s + sub + V.w) { const max = Math.min(V.w - 32, 236), even = t => { let L = wrapText(t, max), m = max; while (m > 40) { const N = wrapText(t, m -= 6); if (N.length > L.length || N.some(l => textWidth(l) > max)) break; L = N; } return L; }; q.key = s + sub + V.w; q.top = even(s); q.low = even(sub); q.wide = Math.max(...q.top.concat(q.low).map(textWidth)) + 20 >> 1 << 1; }
  const w = q.wide, n = q.top.length, h = 9 + 12 * (n + q.low.length), x = rn(clamp(X(P.x), w / 2 + 5, V.w - w / 2 - 5)), y = Math.max(74, Y(P.y) - 79 - h), up = PX(Math.abs(Math.sin(G.t * 4)) * 3);
  g.globalAlpha = clamp(Math.min(q.t * 4, (T - q.t) * 3), 0, 1); plaque(x - w / 2, y, w, h, 'bronze'); q.top.forEach((l, i) => drawText(g, l, x, y + 4 + i * 12, hex('#ffd975'), .5)); q.low.forEach((l, i) => drawText(g, l, x, y + 5 + (n + i) * 12, CREAM, .5));
  g.fillStyle = '#ffd975'; if (!q.s) for (let i = 0; i < 5; i++) g.fillRect(x - i, y + h + 5 - up + i, i * 2 + 1, 1); g.globalAlpha = 1;
}
/* вспышка касания: лучи по ходу клинка и тонкий разрез */
const BALL = new Buf(76, 64), ballCv = document.createElement('canvas'), BC = ramp('#2a1712 #7a2410 #d2491a #ff9433 #ffd36a #fffbe0');
/* огненный шар: раскрывается, рвётся на клочья и гаснет дымом */
function drawBall(c, x0, y0) {
  const u = c.n / c.max, r = 10 + easeOut(Math.min(1, u * 1.6)) * 21, b = BALL.clear();
  for (let y = 0; y < 64; y++) for (let x = 0; x < 76; x++) { const d = Math.hypot(x - 38, (y - 40 + u * 7) * 1.12) / r; if (d > 1.35) continue; const v = 1.02 - d + (fbm(x / 6 + c.seed, y / 6 + c.n * .2, 5, 2) - .5) * 1.1 - u * .8; if (v > 0) b.d[y * 76 + x] = BC[clamp(v * 5 + (1 - u) * 3.4 - u * 1.4 | 0, 0, 5)]; }
  g.drawImage(b.canvas(ballCv), x0 - 38, y0 - 40);
}
function drawBursts(X, Y) {
  for (const c of G.bursts) {
    if (c.contact) { drawSteelMark(c,X(c.x),Y(c.y)); continue; }
    if (c.steel) { drawSteel(c, X(c.x), Y(c.y)); continue; } const u = c.n / 9, x0 = X(c.x), y0 = Y(c.y), k = c.k, H = c.c; if (c.max) drawBall(c, x0, y0); if (u >= 1) continue;
    if (c.n < 2.2 && !G.calm) { g.fillStyle = H[0]; const r = Math.round((c.n < 1 ? 5 : 3) * k); for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); g.fillRect(x0 - w, y0 + j, w * 2 + 1, 1); } }
    for (let i = 0; i < 9; i++) { const h = hash2(i, c.seed, 3), an = c.a * .55 + (i / 8 - .5) * 2.5 + (h - .5) * .3, a0 = (4 + easeOut(u * 1.3) * 22 * (.55 + h * .7)) * k, len = 13 * (.5 + h) * (1 - u) * (1 - u) * k; if (len < 1) continue; const cs = Math.cos(an) * c.dir, sn = Math.sin(an); g.fillStyle = H[u < .3 ? 0 : u < .6 ? 1 : 2]; for (let q = 0; q < len; q++) { const w = u < .3 && q < len * .45 ? 2 : 1; g.fillRect(Math.round(x0 + cs * (a0 + q)), Math.round(y0 + sn * (a0 + q)), w, w); } }
    if (c.n > .4 && c.n < 7 && !c.max) { const v = (c.n - .4) / 6.6, L = 16 * k * (.5 + easeOut(v * 1.8) * .6), cs = Math.cos(c.a) * c.dir, sn = Math.sin(c.a), lo = v < .5 ? -1 : -1 + (v - .5) * 3.4; g.fillStyle = H[0]; for (let i = Math.max(-L, lo * L); i <= L; i += .5) { const bow = (1 - (i / L) * (i / L)) * 4; g.fillRect(Math.round(x0 + cs * i + sn * bow * c.dir), Math.round(y0 + sn * i - cs * c.dir * bow), Math.abs(i) < L * .45 && v < .35 ? 2 : 1, 1); } }
  }
}
function drawParts(X, Y, glow) { for (const p of G.parts) { if (p.glow !== glow) continue; const u = p.t / p.life; g.globalAlpha = u > .7 ? (1 - u) / .3 : 1; g.fillStyle = css(p.c); g.fillRect(X(p.x), Y(p.y), p.s, p.s); } g.globalAlpha = 1; }

/* ---------- подписи над головами ---------- */
/* Имя врага звучит один раз, когда он тебя заметил: дальше над ним только полоса удара.
   Надписи не ложатся на руны жизни и друг на друга. */
const LABELS = [], CALLED = 2.6, hudW = () => (HS.S ? HS.S.width : 0) + 9, hudH = () => (HS.low || 40) + (G.shelf ? 15 : 3);
function calledA(f) { if (!f.aware) { f.calledAt = undefined; return 0; } if (f.calledAt === undefined || G.t < f.calledAt) f.calledAt = G.t; const u = G.t - f.calledAt; return clamp(Math.min(u * 5, (CALLED - u) * 2.4), 0, 1); }
function drawLabels(X, Y, vis) {
  for (const n of LAND.voices ? NPCS.concat(LAND.voices()) : NPCS) { const x = X(n.x); if (n.gone || x < -60 || x > V.w + 60 || DEEP && (!level(n.y, 150) || roomAt(n.x, 14 - n.y) !== ROOM)) continue; const y = Y(n.y) - n.tall - (n.anim === 'cheer' ? n.up : 0); const near = n.talk > 0 ? 1 : smooth((168 - Math.abs(P.x - n.x)) / 46); if (!n.mum && near > .02 && !(x - 24 < hudW() && y < hudH())) drawText(g, n.name, x, y, CREAM, .5, INK, near);
    if (n.talk > 0) { const k = linesOf(n), s = n.bark || k[n.idx % k.length], ls = wrapText(s, 128), bw = Math.max(...ls.map(textWidth)) + 12, bh = ls.length * 11 + 7, bx = clamp(x - (bw >> 1) + (n.barkX || 0), 4, V.w - bw - 4), by = y - bh - 5 + (n.barkY || 0); g.globalAlpha = clamp(Math.min(n.talk * 5, (5.2 - n.talk) * 6), 0, 1); plaque(bx, by, bw, bh); if (!n.barkY) tailTo(clamp(x, bx + 7, bx + bw - 7), by + bh); ls.forEach((l, i) => drawText(g, l, bx + 6, by + 3 + i * 11, CREAM)); g.globalAlpha = 1; } }
  /* имена соседей встают в два этажа, а не друг на друга */
  const put = LABELS; put.length = 0;
  for (const f of G.foes) {
    const called = calledA(f);
    if (f.boss || !vis.includes(f) || f.dead && f.t > .6 || (!f.aware || f.noname) && f.bar <= 0 || Math.abs(P.x - f.x) > 190) { f.up = undefined; continue; }
    // У Кормчего есть камень с уроном, стихиями и стойкой. Над
    // фигурой оставляем только отсчёт до конца оглушения.
    if (f.northKind === 'drowned' && (f.dead || f.shownBar())) {
      if (!f.dead && f.state === 'stun') leanRow(f, X(f.x), Y(f.y) - 52, 40);
      continue;
    }
    const bar = f.bar > 0, x = X(f.x); if (!bar && (called <= 0 || put.some(o => o.name === nameOf(f) && Math.abs(o.x - x) < 84))) { f.up = undefined; continue; }
    const bw = f.huge ? 72 : f.hpMax > 110 ? 40 : 28, hw = Math.max(textWidth(nameOf(f)), bw) / 2 + 2, base = headOf(f) + rn(-(f.lift || 0)); let up = 0;
    for (let k = 0; k < 4; k++) { const q = put.find(o => Math.abs(o.x - x) < o.hw + hw && Math.abs(o.at - base - up) < 16); if (!q) break; up = q.at + 16 - base; }
    f.up = f.up === undefined ? up : Math.abs(up - f.up) < .6 ? up : lerp(f.up, up, .25); const y = Y(f.y) - headOf(f) - PX(f.up); put.push({ x, hw, at: base + up, y, name: bar ? '' : nameOf(f) });
    if (!bar) { if (!(x - hw < hudW() && y - 6 < hudH())) drawText(g, nameOf(f), x, y - 4, CREAM, .5, INK, .85 * called); continue; }
    foeBar(x - bw / 2, y + 3, bw, clamp(f.hp / f.hpMax, 0, 1), clamp(f.barHp / f.hpMax, 0, 1)); elRow(f, x, y + 3); leanRow(f, x, y + 6, bw);
    if (G.t - f.dmgT < 1.3) drawText(g, f.lastDmg, x + bw / 2 + 4, y, CREAM);
  }
}
const NAMES = { draugr: 'Драугр', archer: 'Лучник', warg: 'Варг', huscarl: 'Хускарл', mimic: 'Мимик', levy: 'Копейщик', bog: 'Болотник', torcher: 'Факельщик', berserk: 'Берсерк', wail: 'Плакальщица', mosstroll: 'Тролль моста', boar: 'Вепрь', corbie: 'Ворон', wisp: 'Огонёк', cling: 'Утопленник', miner: 'Рудокоп', dvergr: 'Щитоносец', sapper: 'Подрывник', warden: 'Надсмотрщик', copper: 'Медный страж', cinder: 'Уголёк', coat: 'Рослый цверг', ashen: 'Зольник', dreambear: 'Медведь из пепла', denbear: 'Медведь' }, nameOf = f => f.title || NAMES[f.type] || 'Мертвец';
/* каким светом горят глаза */
const EYES = { warg: '#d8a830', mimic: '#d8a830', boar: '#d8a830', levy: '#58c8e0', bog: '#a8d860', torcher: '#8a3a12', berserk: '#e8e0c8', wail: '#b8a8e8', mosstroll: '#ffe28c', corbie: '#ff6a42', wisp: '#8ff0c8', cling: '#a8d860', miner: '#ffb347', dvergr: '#ffb347', sapper: '#ffb347', warden: '#ffb347', copper: '#ff9a3c', cinder: '#ffd070', coat: '#ffb347', sawyer: '#ffb347', ashen: '#ffcf70', dreambear: '#ffb24a', denbear: '#ffd98a', thrall: '#b684ff' };

/* ---------- значки снаряжения, 22×22 ---------- */
/* шкура, растянутая лапами в стороны */
const pelt24 = (b, r) => { b.poly([11, 1, 14, 3, 14, 6, 20, 4, 21, 7, 16, 10, 16, 14, 20, 18, 18, 20, 14, 17, 12, 21, 10, 21, 8, 17, 4, 20, 2, 18, 6, 14, 6, 10, 1, 7, 2, 4, 8, 6, 8, 3], (x, y) => r[clamp((x > 12 ? 2 : 1) + (hash2(x >> 1, y >> 1, 77) > .66 ? 1 : 0) - (y > 15 ? 1 : 0), 0, 3)]); b.path([11, 4, 11, 17], r[0]); b.rect(9, 3, 1, 1, INK); b.rect(12, 3, 1, 1, INK); };
const ICON = (() => {
  const st = ramp('#59615f #8d9692 #d3d8c8 #f4f5e4'), hot = ramp('#7a2412 #d8601e #ff9433 #ffe9a8'), br = hex('#c79b48'), bone = ramp('#8a7f5c #cfc49a #f3ecd0'), W = () => PAL.wood;
  const blade = (b, r, hilt) => { b.path([8, 14, 17, 5], r[0], 4); b.path([8, 13, 17, 4], r[1], 3); b.path([8, 12, 17, 3], r[3], 1); b.rect(18, 3, 1, 1, r[3]); b.path([5, 11, 11, 17], hilt, 2); b.path([3, 19, 6, 16], W()[4], 2); b.rect(2, 19, 2, 2, hilt); };
  return {
    sword: b => blade(b, st, br),
    brand: b => { blade(b, hot, hex('#6b6c60')); for (const [x, y] of [[13, 2], [20, 7], [10, 5], [17, 12]]) b.set(x, y, hot[3]); },
    spear: b => { b.path([2, 20, 14, 8], W()[2], 2); b.path([2, 19, 13, 8], W()[6]); b.poly([11, 8, 14, 11, 20, 2], st[1]); b.poly([10.5, 7.5, 12.5, 9, 20, 2], st[3]); b.path([10, 10, 12, 12], br, 1); },
    axe: b => { b.path([4, 20, 15, 5], W()[2], 2); b.path([4, 19, 14, 5], W()[6]); b.poly([11, 7, 16, 11, 14, 17, 21, 13, 21, 5, 13, 3], st[1]); b.poly([19, 13.5, 21.5, 12, 21.5, 5, 20, 5], st[3]); b.path([12, 6, 17, 10], st[0]); b.rect(13, 3, 3, 2, br); },
    great: b => { b.poly([5, 13, 17, 1, 21, 0, 20.5, 4, 8.5, 16], st[1]); b.poly([5, 13, 17, 1, 21, 0, 13, 8, 6.6, 14.4], st[2]); b.path([6, 13, 17, 2, 20, 1], st[3]); b.path([8, 13.4, 16.4, 5], st[0]); b.path([9, 16, 20, 5], st[0]); b.path([1, 11, 5, 13, 9, 17, 11, 21], br, 2); b.path([1, 10, 5, 12, 9, 16], hex('#f2d488')); b.path([6, 16, 3, 19], W()[3], 3); b.path([5, 16, 3, 18], W()[6]); b.ellipse(2, 20, 1.9, 1.9, br); b.set(1, 19, hex('#f2d488')); },
    seax: b => { b.poly([6, 12, 14, 5, 21, 1, 18.5, 9, 10, 16.5], st[1]); b.poly([9.4, 16, 18, 9, 21, 1, 16.6, 7.4, 8.6, 14.6], st[3]); b.path([6, 12, 14, 5, 20, 1], st[0], 1); b.path([8, 12.6, 14.4, 7], br); for (const [x, y] of [[9, 11], [12, 9], [14, 7]]) b.set(x, y, hex('#f2d488')); b.path([5, 12, 10, 17], br, 2); b.path([7, 15, 2, 20], W()[2], 4); b.path([6, 15, 2, 19], W()[5], 2); b.path([5, 18, 3, 16], W()[1]); b.rect(1, 19, 3, 2, br); },
    raven: b => { b.poly([2, 11, 7, 5, 15, 5, 20, 11, 15, 17, 7, 17], hex('#1b1f27')); b.poly([2, 11, 7, 5, 15, 5, 20, 11], hex('#39424f')); b.poly([4, 11, 8, 7, 14, 7, 18, 11, 14, 15, 8, 15], hex('#d2691f')); b.poly([6, 11, 9, 8, 13, 8, 16, 11], hex('#ffb04a')); b.ellipse(11, 11, 2.4, 3.4, INK); b.rect(10, 9, 1, 1, hex('#fff3c4')); },
    fang: b => { b.path([3, 4, 8, 2, 14, 2, 19, 4], W()[5], 1); b.poly([7, 5, 16, 5, 15, 11, 10, 19, 6, 21, 8, 14], bone[1]); b.poly([12, 5, 16, 5, 15, 11, 10, 19, 6, 21, 11, 13], bone[0]); b.path([8, 6, 9, 13], bone[2], 2); b.rect(6, 3, 11, 3, br); b.rect(6, 3, 11, 1, hex('#f2d488')); },
    lynx: b => { const c = hex('#d9a35c'), d = hex('#8f5f2e'); for (const [x, y, r] of [[4.6, 9, 2.4], [8.8, 5.4, 2.6], [13.6, 5.4, 2.6], [17.8, 9, 2.4]]) { b.ellipse(x, y + 1, r, r + .8, d); b.ellipse(x, y, r, r + .6, c); } b.ellipse(11.2, 15.4, 6, 4.6, d); b.ellipse(11.2, 14.4, 5.8, 4.2, c); b.ellipse(10, 13, 2.4, 1.4, hex('#f3cf8f')); },
    flint: b => { const c = ramp('#1d2026 #343a44 #565f6b #8b95a0 #c3ccd2'); b.poly([4, 17, 3, 10, 8, 4, 15, 3, 18, 9, 16, 16, 10, 19], c[1]); b.poly([5, 15, 5, 10, 9, 5, 14, 4, 11, 11], c[2]); b.poly([14, 4, 17, 9, 15, 15, 11, 11], c[3]); b.path([9, 5, 14, 4, 17, 9], c[4]); b.path([11, 11, 10, 18], c[0]); b.path([17, 3, 20, 1], hex('#ffd36a')); b.path([19, 5, 21, 5], hex('#ff9433')); b.path([15, 1, 15, 0], hex('#ff9433')); b.set(20, 3, hex('#fff3c4')); },
    feather: b => { const c = ramp('#4a3420 #8a6238 #c9a064 #f0dcae'); b.poly([4, 20, 6, 10, 12, 4, 19, 2, 18, 9, 12, 16], c[1]); b.poly([5, 18, 8, 10, 13, 5, 19, 2, 13, 10], c[2]); for (const [x, y] of [[8, 14], [10, 11], [13, 8]]) { b.path([x, y, x + 4, y + 1], c[0]); b.path([x - 1, y - 1, x - 2, y - 4], c[0]); } b.path([3, 21, 8, 13, 18, 3], c[3]); },
    heart: b => { const c = ramp('#6a2e0c #b8611a #f0a040 #ffe0a0'); b.poly([11, 20, 2, 10, 4, 4, 9, 3, 11, 6, 13, 3, 18, 4, 20, 10], c[1]); b.poly([11, 16, 5, 9, 6, 5, 9, 5, 11, 9, 13, 5, 16, 5, 17, 9], c[2]); b.path([6, 7, 8, 5], c[3], 2); b.path([11, 9, 11, 15], c[3], 1); b.path([14, 7, 12, 12], c[0], 1); },
    shard: b => { b.poly([3, 4, 12, 2, 19, 7, 14, 10, 17, 14, 11, 15, 10, 20, 5, 14], hex('#7c2a20')); b.poly([3, 4, 12, 2, 19, 7, 14, 8, 8, 9, 5, 12], hex('#a8412c')); b.path([3, 4, 12, 2, 19, 7], st[2], 2); b.path([8, 5, 9, 13], hex('#d9b35c'), 1); b.ellipse(11, 8, 2.2, 2.2, st[1]); b.rect(10, 7, 1, 1, st[3]); },
    needle: b => { const c = ramp('#12301f #1f4a2c #356b3a #5c9150 #a9d08a'), w = W(); b.path([3, 19, 18, 4], w[2], 2); b.path([3, 18, 17, 4], w[5]); for (let i = 0; i < 7; i++) { const x = 5 + i * 1.9, y = 17 - i * 1.9, l = 7 - Math.abs(i - 2.6) * .8; b.path([x, y, x - l * .9, y - l * .5], c[1 + (i & 1)], 2); b.path([x, y - 1, x - l * .8, y - 1 - l * .45], c[3]); b.path([x + 1, y, x + 1 + l * .5, y + l * .9], c[1 + (i & 1)], 2); b.path([x + 1, y, x + 1 + l * .45, y + l * .7], c[2]); } b.ellipse(18, 4, 2.4, 2.4, c[3]); b.rect(17, 2, 2, 2, c[4]); },
    tusk: b => { b.poly([3, 6, 8, 3, 9, 9, 13, 14, 20, 16, 14, 20, 7, 17, 3, 12], bone[1]); b.poly([4, 7, 7, 5, 8, 10, 12, 15, 18, 16.4, 13, 18, 8, 15, 5, 11], bone[0]); b.path([5, 8, 6, 12, 10, 16], bone[2]); b.rect(3, 3, 7, 4, br); b.rect(3, 3, 7, 1, hex('#f2d488')); b.path([4, 5, 9, 5], hex('#7a5a20')); b.path([6, 3, 6, 0, 13, 0, 17, 3], W()[5]); },
    band: b => { const c = ramp('#4a3010 #8a5f1e #c8973a #ffe08a'); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, x = 11 + Math.cos(a) * 7.6, y = 12 + Math.sin(a) * 6.8; if (a > 4.2 && a < 5.2) continue; b.ellipse(x, y, 2.3, 2.3, c[i % 5 < 2 ? 1 : i % 5 === 4 ? 0 : 2]); if (i % 5 === 2) b.set(rn(x - .6), rn(y - .8), c[3]); } for (const s of [-1, 1]) { b.ellipse(11 + s * 4.6, 5.4, 2.8, 2.6, c[2]); b.set(rn(11 + s * 5.4), 5, hex('#2a1206')); b.rect(rn(10.5 + s * 3.4), 4, 2, 1, c[3]); } },
    tear: b => { const c = ramp('#0f3a5a #1f6f98 #4fb4d8 #a8ecf8 #f2ffff'); b.path([4, 4, 7, 2, 11, 1, 15, 2, 18, 4], W()[4], 1); b.poly([11, 3, 15, 10, 17, 14, 15, 19, 11, 21, 7, 19, 5, 14, 7, 10], c[1]); b.poly([11, 5, 14, 11, 15, 14, 13, 18, 10, 19, 8, 16, 8, 12], c[2]); b.poly([10, 9, 11, 7, 11, 13, 9, 16, 8, 14], c[3]); b.rect(9, 13, 2, 2, c[4]); b.set(13, 17, c[3]); b.rect(9, 2, 4, 2, br); b.rect(9, 2, 4, 1, hex('#f2d488')); },
    konung: b => { b.poly([6, 20, 7, 11, 9, 8, 13, 8, 15, 11, 16, 20], bone[1]); b.poly([12, 8, 15, 11, 16, 20, 12, 20], bone[0]); b.rect(5, 19, 12, 2, bone[2]); b.rect(5, 19, 12, 1, bone[0]); b.ellipse(11, 7, 3.6, 3.6, bone[1]); b.ellipse(12, 6.6, 2.4, 2.8, bone[0]); b.rect(9, 6, 1, 2, INK); b.rect(12, 6, 1, 2, INK); for (const x of [8, 10.4, 13]) b.poly([x, 4, x + 1, 1, x + 2, 4], br); b.rect(7, 3, 8, 2, br); b.rect(7, 3, 8, 1, hex('#f2d488')); b.path([8, 13, 14, 13], bone[2]); b.path([8, 16, 14, 16], bone[2]); b.path([11, 11, 11, 19], bone[2]); },
    scale: b => { const c = ramp('#0a2226 #15454a #237070 #3fa09a #7fe0d0 #e2fff4'); b.poly([4, 7, 7, 3, 15, 3, 18, 7, 18, 13, 15, 18, 11, 21, 7, 18, 4, 13], c[1]); b.poly([5, 7, 8, 4, 14, 4, 17, 7, 17, 13, 14, 17, 11, 20, 8, 17, 5, 13], c[2]); b.poly([10, 4, 14, 4, 17, 7, 17, 13, 14, 17, 11, 19], c[3]); b.poly([13, 5, 16, 8, 16, 12, 14, 15, 13, 11], c[4]); for (let i = 0; i < 3; i++) b.path([6 + i, 9 + i * 3, 11, 12 + i * 3, 16 - i, 9 + i * 3], c[1]); b.path([11, 5, 11, 18], c[1]); b.set(14, 6, c[5]); b.set(15, 8, c[5]); b.path([5, 3, 8, 1, 14, 1, 17, 3], W()[4], 1); b.rect(9, 2, 4, 2, br); b.rect(9, 2, 4, 1, hex('#f2d488')); },
    stew: b => { const c = HUE.iron; b.ellipse(11, 12, 8.4, 7, (x, y) => c[x < 6 ? 2 : x > 15 ? 4 : 3]); b.rect(2, 7, 18, 3, c[4]); b.rect(2, 7, 18, 1, c[5]); b.ellipse(11, 8, 7, 1.8, hex('#8a4a1e')); b.ellipse(11, 7.6, 5, 1, hex('#d08a3a')); b.rect(8, 7, 2, 1, hex('#f4c878')); b.path([5, 19, 4, 21], c[2], 2); b.path([17, 19, 18, 21], c[2], 2); for (const [x, y] of [[7, 3], [12, 2], [15, 4]]) b.path([x, y + 2, x + 1, y, x, y - 2], hex('#c9cfc4')); },
    pot: b => { const c = ramp('#4a2416 #7a3d22 #a85c33 #cf8a52'); b.ellipse(10.5, 14, 7, 6.4, (x, y) => c[x < 7 ? 1 : x > 14 || y > 17 ? 0 : y < 12 ? 3 : 2]); b.rect(7, 6, 7, 2, c[3]); b.rect(7, 8, 7, 1, c[0]); b.path([10, 6, 11, 3, 13, 2], W()[6]); b.rect(13, 1, 3, 3, hot[2]); b.rect(14, 1, 1, 2, hot[3]); b.rect(6, 13, 9, 1, c[0]); },
    oil: b => { const c = ramp('#5a2c0a #a8571f #e8901f #ffd36a'); b.ellipse(11, 14, 6.4, 5.6, (x, y) => c[y < 12 ? 3 : x > 13 ? 1 : 2]); b.rect(9, 4, 5, 6, W()[4]); b.rect(9, 4, 5, 1, W()[6]); b.rect(8, 8, 7, 2, br); b.rect(8, 13, 2, 3, hex('#fff0b8')); },
    cake: b => { const c = ramp('#6a3a14 #a8692a #d99a3e #f7cf72'); b.ellipse(11, 13, 8.6, 5.6, c[0]); b.ellipse(11, 11.4, 8.6, 5, (x, y) => c[y < 9 ? 3 : x > 15 ? 1 : 2]); for (const [x, y] of [[7, 11], [11, 9], [14, 12], [10, 13]]) b.rect(x, y, 2, 1, c[0]); b.rect(6, 8, 4, 1, hex('#ffe9a8')); },
    horn: b => b.blitRot(WEAPON.horn, 11, 11.5, 5.5, 3.5, 0, 1.75, 1.75),
    hatchet: b => { const one = (s, dx) => { const P = a => a.map((v, i) => i & 1 ? v : s > 0 ? v + dx : 21 - v - dx); b.path(P([3, 20, 14, 6]), W()[2], 2); b.path(P([3, 19, 13, 6]), W()[6]); b.poly(P([10, 5, 15, 3, 20, 5, 20, 10, 16, 12, 14, 8]), st[s > 0 ? 1 : 0]); b.path(P([15, 3, 20, 5, 20, 10, 17, 12]), st[s > 0 ? 3 : 2]); }; one(-1, 0); one(1, 0); },
    hide: b => pelt24(b, ramp('#3a3026 #5b4a38 #85705a #b39b7c')), white: b => pelt24(b, ramp('#6d757b #a9b0b0 #d3d8d0 #f6f7ee')), ...PITICON,
  };
})();
const _icons = new Map();
function icon(id) { let c = _icons.get(id); if (!c) { let b = new Buf(24, 24); if (ICON[id]) { const q = new Buf(22, 22); ICON[id](q); b.blit(q, 1, 1); b.outline(INK); } else b = wearIcon(id); c = b.canvas(); _icons.set(id, c); } return c; }

/* ---------- интерфейс ---------- */
/* строка управления рвётся только между подсказками */
function hintLines(max) {
  const s = disarmed() ? (I.pad ? ['Стик — шаг', 'B кувырок', 'X рог', 'A действие, прыжок'] : ['A D — шаг', 'W прыжок', 'Пробел кувырок', 'Q рог', 'E действие'])
    : I.pad ? ['Стик — шаг', 'RB удар', 'RT тяжёлый', gunOn() ? 'LB выстрел' : 'LB щит', 'B кувырок', 'X рог', 'A действие, прыжок'] : ['A D — шаг', 'W прыжок', 'J удар', 'K тяжёлый', gunOn() ? 'L выстрел' : 'L щит', 'Пробел кувырок', 'Q рог', 'E действие'];
  if (hasCells()) s.push(...I.pad ? ['Y припас', '↑ оружие', 'VIEW снаряжение'] : ['R припас', 'G оружие', 'I снаряжение']);
  const L = ['']; for (const q of s) { const t = L[L.length - 1] ? L[L.length - 1] + ' · ' + q : q; if (textWidth(t) > max && L[L.length - 1]) L.push(q); else L[L.length - 1] = t; } return L;
}
/* ячейки под рукой: оружие и припас. На телефоне их роль играют кнопки */
const hasCells = () => !disarmed() && (BAG.arms.length > 1 || Object.values(BAG.goods).some(n => n > 0) || Object.values(BAG.gear).some(a => a.length > 1));
/* карточка находки: что это и зачем */
function drawCard(dt) {
  for (const q of G.cards) if (q.t < 0) q.t = Math.min(0, q.t + dt); const ready = G.cards.filter(q => q.t >= 0), c = ready[0]; if (!c) return; const it = thing(c.id), small = !!GOODS[c.id] && G.seen[c.id], dur = small ? 1.9 : 4.8; c.t += dt; if (c.t > dur || ready.length > 1 && c.t > dur * .55) { if (GOODS[c.id]) G.seen[c.id] = 1; G.cards.splice(G.cards.indexOf(c), 1); return; }
  const x0 = V.land ? 12 + (HS.S ? HS.S.w : 0) : 9, x1 = V.land ? V.w - V.padR - 54 : V.w - 9;
  if (LAND.north && V.land && (x1 - x0 < 178 || LAND.id === 'pass' && LAND.runtime?.chill >= .09)) return sagaSideCard(c,it,small,dur);
  const name = it.name + (c.n > 1 ? ' × ' + c.n : ''), most = Math.min(x1 - x0, 232), hd = wrapText(name, most - 42), ls = small ? [] : wrapText(it.what, most - 42), w = Math.min(most, Math.max(...hd.map(textWidth), ...ls.map(textWidth)) + 42), dy = (hd.length - 1) * 11, h = Math.max(32, 21 + ls.length * 11 + dy), a = clamp(Math.min(c.t * 7, (dur - c.t) * 5), 0, 1), x = Math.round(clamp((V.w - w) / 2, x0, Math.max(x0, x1 - w))), y = (V.land ? 6 : Math.max(58, HS.low + (G.shelf ? 28 : 14)) + (BS.b ? LORDH + 6 : 0)) - Math.round((1 - easeOut(clamp(c.t * 5, 0, 1))) * 8);
  g.globalAlpha = a; plaque(x, y, w, h, 'bronze'); g.drawImage(icon(c.id), x + 5, y + 4); hd.forEach((l, i) => drawText(g, l, x + 35, y + 4 + i * 11, hex('#ffd975'))); ls.forEach((l, i) => drawText(g, l, x + 35, y + 16 + dy + i * 11, CREAM)); g.globalAlpha = 1;
}
function drawHud(dt) {
  if (G.mode === 'end') return;
  const lift=LAND.hudRise?.()||0;
  if(lift){g.save();g.translate(0,-lift);}
  drawHeroStone(5, 5, dt); if (!G.fall) { G.shelf = drawShelf(9, HS.low + 2, dt);
  drawCells(); drawCard(dt);
  /* счёт углей: рядом с сумкой, а на узком экране под ней */
  if (V.land) drawPurse(V.w - 5 - V.padR, 8, dt); else drawPurse(V.w - 8, Math.ceil((12 + 38 * V.k) / V.css), dt); northCompass(); }
  if(lift)g.restore();
  /* хозяин места — или тот, кто хозяином себя считает */
  if (G.inBoss && LAND.id === 'twins') { twinsStones(dt); return; }
  const b = G.foes.find(f => f.boss && !f.dead && G.inBoss || f.mini && f.shownBar?.()); if (b && (b.shownBar ? b.shownBar() : !['statue', 'wake'].includes(b.state) && !(b.dead && b.t > 2.4))) drawLordStone(b, dt); else BS.b = null;
  if (G.hint > 0 && !V.touch && !G.inBoss && !BS.b && !(LAND.runtime?.legendT>0)) { G.hint -= 1 / 60; const ls = hintLines(V.w - (hasCells() ? 150 : 30)); g.globalAlpha = clamp(G.hint, 0, 1); ls.forEach((l, i) => drawText(g, l, V.w / 2, V.h - 6 - (ls.length - i) * 12, CREAM, .5)); g.globalAlpha = 1; }
}
function drawBanner(dt) {
  const b = G.banner; b.t += dt; const a = clamp(Math.min(b.t * 2.2, (b.dur - b.t) * 1.6), 0, 1); if (b.t >= b.dur) { G.banner = null; return; }
  const area = b.c === 'area', ls = (V.w < 330 && b.short ? b.short : [b.s]).map(s => runeFit(s, V.w - 26, area ? V.land ? 2 : 3 : b.c === 'fire' ? 3 : 5, area ? 'win' : b.c)), hh = ls.reduce((q, c) => q + c.height + 1, 0), y0 = Math.max(Math.round(V.gy * (area ? .3 : .46) - hh / 2), !V.land && BS.b && G.t - BS.at < .2 ? BS.low + 12 : 0, area ? hudH() + 6 : 0);
  g.fillStyle = '#060704';
  if (area) {
    /* имя места лежит на мягкой тени, края её тают, руны жизни остаются на виду */
    const bw = Math.max(...ls.map(c => c.width)) + 26, x0 = Math.round((V.w - bw) / 2);
    for (let i = 0; i < 9; i++) { const k = i * 7; g.globalAlpha = a * (V.land ? .055 : .08); g.fillRect(x0 - 56 + k, y0 - 5 - (i >> 1) + 4, bw + 112 - k * 2, hh + 2 + (i >> 1) * 2); }
  } else { g.globalAlpha = a * .62; g.fillRect(0, y0 - 4, V.w, hh + 10); g.globalAlpha = a * .3; g.fillRect(0, y0 - 9, V.w, 5); g.fillRect(0, y0 + hh + 6, V.w, 5); }
  g.globalAlpha = a; let y = y0; for (const c of ls) { g.drawImage(c, Math.round((V.w - c.width) / 2), y); y += c.height + 1; }
  if (b.sub) drawText(g, b.sub, V.w / 2, y0 + hh + 14, CREAM, .5); g.globalAlpha = 1;
}
function drawTitle() {
  if (!_title) { const u = V.w > 420 ? 6 : 5; _title = ['ПЕПЕЛ', 'ЧЕРТОГОВ'].map(s => runeFit(s, V.w - 24, Math.min(u, V.h < 235 ? 4 : 6), 'title')); }
  const top = Math.round(V.land ? V.h * .05 : V.gy * .13); g.fillStyle = '#060704'; for (let i = 0; i < 10; i++) { g.globalAlpha = .05; g.fillRect(0, 0, V.w, top + _title[0].height * 2 + 60 - i * 9); } g.globalAlpha = 1;
  let y = top; for (const c of _title) { const x = Math.round((V.w - c.width) / 2); g.drawImage(c, x, y); if (Math.random() < .35) part(G.cam.x - V.w / 2 + x + Math.random() * c.width, y + c.height - 10 - V.gy - G.cam.h, rnd(-8, 8), rnd(-34, -10), rnd(.6, 1.7), pick(C.ember), { g: -8, glow: true, floor: false }); y += c.height - (V.land ? 9 : 5); }
  V.titleY = y;
}
