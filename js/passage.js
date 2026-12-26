'use strict';
/* Проход сквозь туман. Стена стоит поперёк тропы, и мы видим её в перспективе: дальний столб левее и выше,
   ближний правее, ниже и крупнее. Герой идёт между ними: дальняя половина пелены у него за спиной, ближняя — перед ним. */
const PASS = { x0: 2476, x1: 2535, eye: -100, ox: 2446, oy: -226, w: 124, h: 200, cap: 21, mid: 2506 };
/* t — глубина вдоль стены (0 — дальний край проёма, 1 — ближний угол стены), v — высота (0 — порог, 1 — верх) */
const passX = t => lerp(PASS.x0, PASS.x1, t), passY = (t, v) => PASS.eye + lerp(.8, 1, t) * lerp(60, -88, v), passT = x => (x - PASS.x0) / (PASS.x1 - PASS.x0);
/* скрыт ли за ближним столбом */
const veiled = x => x > PASS.x0 + 38 && x < PASS.x1 + 20;
const FOGR = [[150, 152, 138], [171, 170, 150], [193, 189, 164], [213, 206, 178], [230, 222, 192], [243, 236, 208]];
let gateFar = null, gateNear = null, wispArt = null; const mistBuf = new Buf(PASS.w, PASS.h), mistCv = document.createElement('canvas');
function buildPassage() {
  const r = HUE.carve, { ox, oy, w, h, cap } = PASS, far = new Buf(w, h), near = new Buf(w, h), P2 = (t, v) => [passX(t) - ox, passY(t, v) - oy];
  /* грань стены, обращённая к тропе: в тени, строки кладки сходятся вдаль */
  const face = (b, t0, t1, v0, v1, k, seed, rows) => { const x0 = Math.round(passX(t0)), x1 = Math.round(passX(t1)); for (let x = x0; x < x1; x++) { const t = passT(x + .5), ya = Math.round(passY(t, v1)), yb = Math.round(passY(t, v0)); for (let y = ya; y < yb; y++) { const v = 1 - (y - ya) / (yb - ya), row = Math.floor(v * rows), f = v * rows - row, u = (t * 3.4 + (row & 1) * .5) % 1, q = hash2(Math.floor(t * 3.4 + (row & 1) * .5), row, seed); let c = k + (q > .66 ? 1 : q < .28 ? -1 : 0); if (rows > 1 && (f < .1 || u < .07)) c = 0; else if (rows > 1 && f > .88) c++; b.set(x - ox, y - oy, r[clamp(c, 0, 7)]); } } };
  /* резьба по этой же грани: узор ложится в перспективу */
  const cut = (b, t0, t1, v0, v1, kind, k) => { const C = CARVE[kind], put = (p, sx, sy) => { const o = []; for (let i = 0; i < p.length; i += 2) { let a = p[i], c = p[i + 1]; if (C.quad) { a = sx > 0 ? a / 2 : 1 - a / 2; c = sy > 0 ? c / 2 : 1 - c / 2; } else if (sx < 0) a = 1 - a; const [X, Y] = P2(lerp(t0, t1, a), lerp(v1, v0, c)); o.push(Math.round(X), Math.round(Y)); } return o; }, L = C.quad ? C.quad.flatMap(p => [[p, 1, 1], [p, -1, 1], [p, 1, -1], [p, -1, -1]]) : [...(C.full || []).map(p => [p, 1, 1]), ...(C.half || []).flatMap(p => [[p, 1, 1], [p, -1, 1]])]; for (const q of L) b.path(put(...q).map((v, i) => i % 2 ? v + 1 : v), r[Math.min(7, k + 2)]); for (const q of L) b.path(put(...q), r[Math.max(0, k - 2)]); };
  const belt = (b, t0, t1, v, th, k) => { const x0 = Math.round(passX(t0)), x1 = Math.round(passX(t1)); for (let x = x0; x < x1; x++) { const y = Math.round(passY(passT(x + .5), v)) - oy; b.rect(x - ox, y - th, 1, th, r[k]); b.set(x - ox, y - th, r[k + 2]); b.set(x - ox, y, r[0]); } };
  /* торец: смотрит на нас, на нём свет */
  const slab = (b, x, y0, y1, ww, k, seed) => { b.rect(x - ox, y0 - oy, ww, y1 - y0, wash(r, k, 15, 11, seed)); b.rect(x - ox, y0 - oy, 1, y1 - y0, r[k + 2]); b.rect(x - ox + ww - 1, y0 - oy, 1, y1 - y0, r[Math.min(7, k + 2)]); };
  const ledgeY = (b, x, y, ww, e, k, hh = 4) => { b.rect(x - e - ox, y - oy, ww + e * 2, hh, r[k]); b.rect(x - e - ox, y - oy, ww + e * 2, 1, r[7]); b.rect(x - e - ox, y + hh - 1 - oy, ww + e * 2, 1, r[1]); };
  /* ---- дальний столб: грань к тропе и откос проёма ---- */
  const fw = 15, fy0 = Math.round(passY(0, 1)), fy1 = Math.round(passY(0, 0)); face(far, -.3, 0, 0, 1, 2, 5, 9); cut(far, -.27, -.03, .1, .42, 'knot', 2); cut(far, -.27, -.03, .46, .76, 'oct', 2); slab(far, PASS.x0, fy0, fy1, fw, 4, 6); chisel(far, PASS.x0 + 2 - ox, fy1 - 52 - oy, fw - 4, 34, 'oct', r, 4, 1); chisel(far, PASS.x0 + 2 - ox, fy1 - 90 - oy, fw - 4, 34, 'knot', r, 4, 1); belt(far, -.33, 0, .06, 5, 3); ledgeY(far, PASS.x0, Math.round(passY(0, .06)) - 5, fw, 1, 5, 5); ledgeY(far, PASS.x0, Math.round(passY(0, .44)) - 3, fw, 1, 5, 3); belt(far, -.33, 0, .44, 3, 3);
  /* ---- перемычка и ближний столб ---- */
  const nx = PASS.x1, ny0 = Math.round(passY(1, 1)), ny1 = Math.round(passY(1, 0)), ly = Math.round(passY(1, .8)); face(near, .77, 1, 0, .8, 2, 8, 9); cut(near, .8, .97, .1, .4, 'knot', 2); cut(near, .8, .97, .44, .74, 'oct', 2);
  slab(near, nx, ly, ny1, cap, 4, 9); chisel(near, nx + 3 - ox, ny1 - 66 - oy, cap - 6, 46, 'knot', r, 4, 1); chisel(near, nx + 3 - ox, ny1 - 112 - oy, cap - 6, 38, 'oct', r, 4, 1);
  face(near, -.38, 1, .8, 1, 3, 10, 1); { const n = 9; for (let i = 0; i < n; i++) { const t0 = lerp(-.34, .97, i / n), t1 = lerp(-.34, .97, (i + 1) / n) - .02; cut(near, t0, t1, .835, .955, i & 1 ? 'oct' : 'weave', 3); } } belt(near, -.42, 1, .8, 3, 4); belt(near, -.44, 1, 1, 5, 5); belt(near, .75, 1, .06, 5, 3); belt(near, .75, 1, .42, 3, 3);
  slab(near, nx, ny0, ly, cap, 5, 11); chisel(near, nx + 3 - ox, ny0 + 8 - oy, cap - 6, ly - ny0 - 14, 'weave', r, 5, 1); ledgeY(near, nx, ny0 - 5, cap, 3, 5, 6); ledgeY(near, nx, ly - 3, cap, 2, 5, 4); ledgeY(near, nx, ny1 - 9, cap, 3, 5, 9); ledgeY(near, nx, Math.round(passY(1, .42)) - 3, cap, 1, 5, 3);
  /* навершия: каменные клыки */
  for (const [b, x, y, s] of [[near, nx + cap / 2, ny0 - 5, 1], [near, passX(-.18), passY(-.18, 1) - 5, .72]]) { b.poly([x - 9 * s - ox, y - oy, x - 2 * s - ox, y - 22 * s - oy, x - ox, y - oy], r[3]); b.poly([x - ox, y - oy, x - 2 * s - ox, y - 22 * s - oy, x + 9 * s - ox, y - oy], r[5]); b.path([x - 2 * s - ox, y - 22 * s - oy, x + 9 * s - ox, y - oy], r[7]); }
  mossCap(near, nx - ox - 2, nx + cap - ox + 2, ny0 - 4 - oy, 12, .5, 2); for (const [t, l] of [[-.2, 30], [.1, 16], [.52, 22]]) { const [x, y] = P2(t, 1); vine(near, x | 0, y - 2 | 0, l, 70 + l); } vine(near, nx + cap - 3 - ox, ny0 - oy, 64, 77); vine(near, nx + cap - 7 - ox, ny0 - oy, 38, 78);
  calm(far); calm(near); far.outline(rgb(8, 9, 7, 150)); near.outline(rgb(8, 9, 7, 170)); gateFar = far.canvas(); gateNear = near.canvas();
  /* клок тумана у земли */
  { const q = new Buf(96, 26); for (let y = 0; y < 26; y++) for (let x = 0; x < 96; x++) { const d = Math.hypot((x - 48) / 46, (y - 13) / 12), n = fbm(x / 13, y / 7, 21, 2), a = clamp((1 - d) * 1.5, 0, 1) * (.35 + n); if (a > .06) q.d[y * 96 + x] = rgb(214, 208, 184, Math.min(120, a * 120)); } wispArt = q.canvas(); }
}
/* front — то, что ближе героя: половина пелены, ближний столб и перемычка */
function drawPassage(X, Y, w, front, dt) {
  const { ox, oy, mid } = PASS, x0 = X(ox); if (x0 > w || x0 + PASS.w < 0) return; const T = G.t, y0 = Y(oy), k = G.passK = G.passK ?? 1; if (!front) { const to = G.bossDead && !G.inBoss ? 0 : LAND.mist ? LAND.mist() : 1; G.passK += (to - k) * Math.min(1, dt * 1.5); }
  if (!front) {
    g.drawImage(gateFar, x0, y0);
    if (k > .02) { mistBuf.clear(); const a0 = passX(0) + 6, a1 = passX(.79); for (let x = a0 | 0; x < a1; x++) { const t = passT(x), ya = passY(t, .8) | 0, yb = passY(t, 0) | 0, near = 1 - smooth((Math.abs(x - P.x) - 3) / 9); for (let y = ya; y < yb; y++) { const n = fbm(x / 8 + Math.sin(T * .6 + y * .045) * .7, y / 19 + T * .5, 12, 2), out = x < a0 + 9 ? fbm(y / 13 - T * .35, 3, 14, 2) * 14 - 5 : 9, e = smooth((x - a0 + out - 6) / 5) * Math.min(1, (a1 - x + 1) / 4), low = smooth((y - yb + 40) / 40) * .14, part = near * smooth((y - P.y + 50) / 12) * .3, a = (n * .95 + .22 + low - part) * e; if (a > .28) { const q = clamp((a - .28) * 9 | 0, 0, 5); mistBuf.d[(y - oy | 0) * PASS.w + x - ox] = rgb(FOGR[q][0], FOGR[q][1], FOGR[q][2], (46 + q * 36) * k); } } } mistBuf.canvas(mistCv); }
    addLight(mid, PASS.eye - 2, 92, '#d8cfa8', .7 * k, .13);
  }
  if (k > .02) { const m = X(mid) - x0; if (front) g.drawImage(mistCv, m, 0, PASS.w - m, PASS.h, x0 + m, y0, PASS.w - m, PASS.h); else g.drawImage(mistCv, 0, 0, m, PASS.h, x0, y0, m, PASS.h);
    for (let i = 0; i < 4; i++) { const f = i & 1 ? 1 : 0; if (f !== (front ? 1 : 0)) continue; const u = (T * (.05 + i * .012) + i * .27) % 1, s = i < 2 ? -1 : 1; g.globalAlpha = Math.sin(u * Math.PI) * .62 * k; g.drawImage(wispArt, PX(X(mid) + s * u * 66 - 48), Y(PASS.eye + 52) - 19 + (f ? 7 : 0) + (i & 2)); } g.globalAlpha = 1; }
  LAND.door?.(front, x0, y0, X(mid) - x0); if (front) g.drawImage(gateNear, x0, y0);
}
/* продолжение стены за дальним столбом: уходит вглубь, верх обвалился */
function passWall(b, Y0) {
  const r = HUE.carve, far = hex('#4a3f3c'); for (let x = 2404; x < PASS.x0 + 2; x++) { const t = passT(x + .5), u = smooth((x - 2404) / 74), v1 = .34 + .62 * u + (hash2(x / 7 | 0, 3, 5) - .5) * .12, ya = Math.round(passY(t, v1)), yb = Math.round(passY(t, 0)); for (let y = ya; y < yb; y++) { const v = (yb - y) / (yb - passY(t, 1)), row = Math.floor(v * 9), f = v * 9 - row, q = t * 3.4 + (row & 1) * .5, fr = q - Math.floor(q), k = hash2(Math.floor(q) + 40, row, 5); let c = 2 + (k > .66 ? 1 : k < .28 ? -1 : 0); if (f < .1 || fr < .07) c = 0; else if (f > .88) c++; if (y < ya + 2) c = 5; b.set(x, y + Y0, mix(r[clamp(c, 0, 7)], far, (1 - u) * .34)); } }
}
