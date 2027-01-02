'use strict';
/* Сурт — «чёрный». Кузнец последнего огня: ростом с рыцаря, в плечах шире его вдвое.
   Базальтовая кожа с живыми трещинами, кожаный передник, одно железное оплечье, закопчённый плащ с тлеющим краем.
   Волосы и борода у него из огня. Языки не заготовлены заранее: они растут по тем же нитям, что коса и плащ,
   отстают от головы и вытягиваются на бегу.
   Меч — заготовка: грубая полоса с гардой-наковальней. Она остывает и раскаляется, у неё тринадцать цветов каления.
   Во второй половине полоса разбита, и из рукояти растёт чистый огонь. */
const SURTR = (() => {
  const { sin, cos, PI } = Math;
  const BAS = ramp('#110d11 #1f191d #30272a #473836 #664f45 #906d53'), IRN = ramp('#15131a #26232b #3d3941 #5b555d #857c7c #bfb0a2');
  const HID = ramp('#1b100c #331e15 #533322 #7a5031 #a87748'), SOOT = ramp('#0f0c10 #1f191e #352a2f #523d3b #7d5846');
  const FIRE = ramp('#571208 #a32a0b #e0601a #ff9f33 #ffd673 #fff2c0'), COLD = ramp('#0e2c3f #1b5570 #3c93b3 #86cfe2 #d2f4fa #ffffff');
  /* цвета каления: тёмно-вишнёвый, вишнёвый, красный, оранжевый, жёлтый, белый */
  const HOT = ramp('#33110f #541612 #821f10 #b33a12 #dd5f1c #f78f2d #ffbd52 #ffe08f #fffae0');
  /* что сейчас с кузнецом; перед каждым рисунком это заполняет его поза */
  const now = { t: 0, temp: .2, body: .35, rage: 0, fire: 0, cold: 0, tools: 1, vx: 0, whirl: 0, out: 0 };
  const ember = v => HOT[clamp(Math.floor(v * 8), 0, 8)];

  /* ---------- пламя прядями ---------- */
  /* Поле жара вокруг головы. Языки складываются по наибольшему, потом поле раскладывается на ровные тона, как у всех огней игры */
  const FW = 210, FH = 180, F = new Float32Array(FW * FH);
  let fx0 = 0, fy0 = 0, lo = FH, hi = 0, le = FW, ri = 0;
  const open = (x, y) => { for (let j = lo; j <= hi; j++) F.fill(0, j * FW + le, j * FW + ri + 1); fx0 = rn(x) - (FW >> 1); fy0 = rn(y) - (FH * .6 | 0); lo = FH; hi = 0; le = FW; ri = 0; };
  const heatAt = (xx, yy, f) => { const i = yy * FW + xx; if (f > F[i]) F[i] = f; if (yy < lo) lo = yy; if (yy > hi) hi = yy; if (xx < le) le = xx; if (xx > ri) ri = xx; };
  /* один язык: растёт из корня в свою сторону и отгибается к ветру, в конце жизни отрывается и тает */
  function lick(x, y, a, len, r, o) {
    const { t, s, wind = [0, -1], bend = 1, sway = 1, heat = 1, life = .5 } = o, c = t / (life * (.8 + .5 * hash2(s, 3, 17))) + hash2(s, 5, 17), q = c % 1, n = Math.floor(c), j = hash2(s, n, 23);
    const grow = q < .4 ? .35 + .65 * smooth(q / .4) : 1, fade = q > .7 ? (q - .7) / .3 : 0, L = len * (.66 + .5 * j) * grow, cut = o.whole ? 0 : fade * L * .5; let dx = cos(a), dy = sin(a), X = x, Y = y;
    for (let v = 0; v < L; v += .7) {
      const e = v / L; dx += wind[0] * bend * .05; dy += wind[1] * bend * .05; const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m; X += dx * .7; Y += dy * .7; if (v < cut) continue;
      const w = sin(t * 8.5 - v * .34 + s * 2.1) * sway * e * 1.7, px = X - dy * w - fx0, py = Y + dx * w - fy0, R = r * Math.pow(1 - e, .66) * (1 - fade * .35), h = heat * (1.1 - e * .74) * (1 - fade * .5); if (R < .35) continue;
      const y0 = Math.max(0, Math.ceil(py - R - .5)), y1 = Math.min(FH - 1, Math.floor(py + R - .5)), x0 = Math.max(0, Math.ceil(px - R - .5)), x1 = Math.min(FW - 1, Math.floor(px + R - .5)); if (x1 < x0 || y1 < y0) continue;
      if (y0 < lo) lo = y0; if (y1 > hi) hi = y1; if (x0 < le) le = x0; if (x1 > ri) ri = x1;
      for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) { const ex = xx + .5 - px, ey = yy + .5 - py, f = (1 - (ex * ex + ey * ey) / (R * R) * .9) * h, i = yy * FW + xx; if (f > F[i]) F[i] = f; }
    }
  }
  /* капля жара: из них складывается лента огня */
  const blob = (x, y, r, h) => { const px = x - fx0, py = y - fy0; for (let yy = Math.max(0, Math.ceil(py - r - .5)), y1 = Math.min(FH - 1, Math.floor(py + r - .5)); yy <= y1; yy++) for (let xx = Math.max(0, Math.ceil(px - r - .5)), x1 = Math.min(FW - 1, Math.floor(px + r - .5)); xx <= x1; xx++) { const ex = xx + .5 - px, ey = yy + .5 - py, f = (1 - (ex * ex + ey * ey) / (r * r) * .9) * h; if (f > .03) heatAt(xx, yy, f); } };
  const tone = f => f > .86 ? 5 : f > .68 ? 4 : f > .46 ? 3 : f > .26 ? 2 : f > .12 ? 1 : 0;
  function pour(b, pal) { for (let y = lo; y <= hi; y++) for (let x = le; x <= ri; x++) { const f = F[y * FW + x]; if (f > .04) b.set(x + fx0, y + fy0, pal[tone(f)]); } }
  /* во льду пламя синеет и прижимается */
  const pal = () => now.cold > .55 ? COLD : FIRE;
  const along = (q, u) => { const n = q.length - 1, i = Math.min(n - 1, u * n | 0), f = u * n - i; return [lerp(q[i].x, q[i + 1].x, f), lerp(q[i].y, q[i + 1].y, f)]; };
  const lean = q => { const e = q[q.length - 1], d = Math.hypot(e.x - q[0].x, e.y - q[0].y) || 1; return [(e.x - q[0].x) / d, (e.y - q[0].y) / d]; };
  /* корни прядей сидят на черепе: место даёт первый узел нити, поворот — наклон головы из позы */
  const onSkull = (q, x0, y0) => { const a = ((now.p?.rot || 0) + (now.p?.nod || 0)) * RAD, c = cos(a), s = sin(a); return (x, y) => [q[0].x + (x - x0) * c - (y - y0) * s, q[0].y + (x - x0) * s + (y - y0) * c]; };
  function mane(b, q, t, k) {
    const w = lean(q), T = now.t, c = now.cold, big = (1 + now.rage * .75) * (1 - c * .62) * (1 - now.out), on = onSkull(q, t.x, t.y); now.hx = q[0].x; now.hy = q[0].y; if (big < .08) return; open(q[0].x, q[0].y);
    /* корни идут по темени от лба к затылку; каждая прядь тянется за своей нитью */
    const R = [[5.4, -6.2, -.95, 6.4, 2.1], [3, -7.4, -1.25, 9, 2.7], [.2, -7.9, -1.55, 11.5, 3.1], [-2.6, -7.5, -1.9, 12.5, 3.3], [-5, -5.8, -2.25, 12, 3.2], [-6.6, -3.2, -2.55, 11, 3], [-7.2, -.2, -2.75, 10, 2.7], [-7, 2.8, -2.95, 8.4, 2.3], [-5.6, 5.4, -3.1, 6.4, 1.9]];
    R.forEach(([x, y, a, l, r], i) => { const p = on(x, y); for (let m = 0; m < 2; m++) lick(p[0], p[1], a + (m ? .22 : -.12), l * big * (m ? .74 : 1) * (i > 1 && i < 6 ? 1 + now.rage * .35 : 1), r * (m ? .8 : 1) * (1 + now.rage * .12), { t: T, s: i * 2 + m + 1, wind: w, bend: 1.5, sway: 1, heat: 1 + now.rage * .12 - (i > 6 ? .16 : 0), whole: !m, life: .46 }); });
    pour(b, pal());
  }
  function beard(b, q, t, k) {
    const w = lean(q), T = now.t, big = (1 + now.rage * .3) * (1 - now.cold * .5) * (1 - now.out), on = onSkull(q, t.x, t.y); if (big < .08) return; open(q[0].x, q[0].y);
    for (const [i, x, y, a, l, r] of [[0, -4.4, 4.2, 2.3, 4, 1.4], [1, -2, 5.6, 2, 5, 1.8], [2, .8, 6.4, 1.66, 6, 2.1], [3, 3.2, 6.2, 1.3, 5.2, 1.9], [4, 5.2, 4.8, .9, 3.6, 1.4]]) { const p = on(x, y); lick(p[0], p[1], a, l * big, r, { t: T, s: 40 + i, wind: w, bend: 1.3, sway: .7, heat: .98, whole: true, life: .7 }); }
    pour(b, pal());
  }

  /* ---------- голова ---------- */
  const EYE = hex('#ffe9a0'); LIT.add(EYE);
  const SKULL = [
    '....OOyyyOO....',
    '..OOyyYYYYyO...',
    '.OyyYYYYYYYyO..',
    '.iiIIIIIIjjjJJ.',
    '.iIjIIjIIjIIJj.',
    '.12233333334445',
    '122kkkk3kkkk45.',
    '122kwwk3kwwk4..',
    '122kwwk3kwwk4..',
    '.12233345444...',
    '.1r2333455433..',
    '.rRRooooRoooR..',
    '.rRooOOOOOooR..',
    '..rRoooOOooR...',
    '...rRRooooR....',
    '.....rrRR......',
  ], FACE = (E, eye) => ({ 1: BAS[1], 2: BAS[2], 3: BAS[3], 4: BAS[4], 5: BAS[5], i: IRN[1], I: IRN[2], j: IRN[3], J: IRN[4], r: E[0], R: E[1], o: E[2], O: E[3], y: E[4], Y: E[5], w: eye });
  const JAW = [12, 4, 9, 4, (x, y, q, W) => y === 0 || x === 0 || x === W ? HOT[1] : y > q - 2 ? HOT[6] : HOT[3]];
  headArt('surtr', SKULL, FACE(FIRE, EYE), JAW); headArt('surtrC', SKULL, FACE(COLD, EYE), JAW);
  /* остывший: волосы и борода застыли чёрным стеклом, глаза погасли */
  const DEAD = ramp('#141015 #201a20 #332a30 #4b3f43 #6b5b59 #97837a'); headArt('surtrD', SKULL, FACE(DEAD, BAS[0]), JAW);

  /* ---------- полоса: тринадцать цветов каления ---------- */
  const X0 = 15, LEN = 47, GY = 10, GRIPX = 7;
  const top = i => -4 + Math.max(0, (i - LEN + 8) * .95), low = i => 3.6 + 1.5 * i / LEN - [0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 2, 2, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0][i];
  const PLAIN = ramp('#171319 #28222a #3d353b #5a4d4c #82705f');
  function hiltArt(b, h) {
    b.rect(0, GY - 2, 3, 5, IRN[2]); b.rect(0, GY - 2, 3, 1, IRN[4]); b.rect(0, GY + 2, 3, 1, IRN[0]);
    b.rect(3, GY - 1, 8, 3, HID[2]); b.rect(3, GY - 1, 8, 1, HID[4]); b.rect(3, GY + 1, 8, 1, HID[0]); for (const x of [5, 8]) b.rect(x, GY - 1, 1, 3, HID[1]);
    /* гарда — маленькая наковальня: рог вверх, лицо вниз */
    b.poly([11, GY - 4, 12, GY - 9, 13.4, GY - 9, 15.4, GY - 4, 15.4, GY + 5, 17, GY + 5, 17, GY + 8, 9, GY + 8, 9, GY + 5, 11, GY + 5], (x, y) => x < 12 ? IRN[3] : x > 14 ? IRN[1] : IRN[2]);
    b.rect(9, GY + 5, 8, 1, IRN[4]); b.rect(9, GY + 7, 8, 1, IRN[0]); b.rect(11, GY - 4, 1, 9, IRN[4]); if (h > .35) b.rect(15, GY - 3, 1, 8, ember(h * .6));
  }
  const stage = i => stage.all[i] || (stage.all[i] = (() => {
    const h = i / 12, b = new Buf(X0 + LEN + 3, 24);
    for (let x = 0; x < LEN; x++) {
      const a = rn(top(x)), z = rn(low(x)), u = x / (LEN - 1);
      for (let y = a; y <= z; y++) {
        const edge = z - y, back = y - a, dent = vnoise(x / 4.2 + 9, y / 3.4 + 3, 61), crust = vnoise(x / 3.3, y / 2.1, 29);
        /* каление идёт от острия к рукояти, край остывает раньше середины */
        const q = h * 1.34 - .2 - (1 - u) * .3 - (edge === 0 || back === 0 ? .09 : 0) + (dent - .5) * .12; let c;
        if (q < .02) { const s = back === 0 ? 4 : edge === 0 ? 1 : edge === 1 ? 4 : edge === 2 ? 3 : dent > .62 ? 1 : 2; c = q > -.12 && s < 3 ? mix(PLAIN[s], HOT[1], .55) : PLAIN[s]; }
        else { let s = q * 8.4 + (edge === 1 ? .9 : 0) + (back === 0 ? .5 : 0) - (edge === 0 ? 1 : 0); if (q < .74 && crust > .5 + q * .28) s -= 2.6; c = s < 0 ? PLAIN[1] : HOT[clamp(Math.floor(s), 0, 8)]; }
        b.set(X0 + x, GY + y, c);
      }
    }
    hiltArt(b, h); return b;
  })()); stage.all = [];
  /* обломок: во второй половине, пока огонь сбит, из гарды торчит чёрный зубец */
  const STUB = new Buf(X0 + 12, 24); { for (let x = 0; x < 10; x++) { const a = -4 + (x > 5 ? (x - 5) : 0), z = 4 - (x > 2 ? (x - 2) * .7 : 0); for (let y = rn(a); y <= z; y++) STUB.set(X0 + x, GY + y, y === rn(a) ? PLAIN[3] : x > 7 ? HOT[2] : PLAIN[hash2(x, y, 8) > .7 ? 1 : 2]); } hiltArt(STUB, .2); }
  const SLAB = { px: GRIPX, py: GY + .5, hw: 4.4, hb: 4.4, squat: true };
  WEAPON.surtslab = { ...SLAB, b: stage(0), len: X0 + LEN - GRIPX }; GRIP.surtslab = [-5, 2.4, -4.6]; TRAIL.surtslab = [[204, 170, 146], [96, 54, 44]]; TRAIL.surthot = [[255, 208, 120], [222, 78, 24]]; TRAIL.surtfire = [[255, 240, 190], [244, 112, 28]];
  const FLAME = 70;
  function tool(p) {
    if (p) now.p = p;
    if (now.fire > .04) return { ...SLAB, b: STUB, len: lerp(17, FLAME, now.fire), least: .12 }; /* огонь о плиты сплющивается, сталь только укорачивается */
    if (now.fire < 0) return { ...SLAB, b: STUB, len: 17 };
    return { ...WEAPON.surtslab, b: stage(clamp(rn(now.temp * 12), 0, 12)) };
  }
  /* Клинок из огня: белая жила, рыжее тело, рваный тёмный край. Края считаются один раз на кадр, по столбцам вдоль клинка */
  const UP = new Float32Array(96), DN = new Float32Array(96), MID = new Float32Array(96);
  function torch(b, H, wa, k) {
    const t = now.t, L = Math.min(94, (lerp(17, FLAME, now.fire) - 8) * k + 3), c = cos(wa), s = sin(wa), lag = clamp(now.whirl, -1, 1), P = pal();
    for (let i = 0; i < L; i++) {
      const u = i / L, body = 6.4 * Math.pow(sin(PI * Math.min(1, .2 + u * .8)), .6) * (1 - u * .16), tick = (n, w, v) => vnoise(i / w - t * v, n, 31);
      MID[i] = (sin(t * 8.6 - i * .15) * 1.5 + sin(t * 15 - i * .31) * .7) * u - lag * u * u * 5;
      UP[i] = body * (.52 + .72 * tick(3, 5, 13)) + Math.max(0, tick(7, 3.4, 17) - .56) * 15 * u * (1 + Math.max(0, lag)); DN[i] = body * (.5 + .66 * tick(5, 5, 12)) + Math.max(0, tick(11, 3.4, 16) - .6) * 11 * u * (1 + Math.max(0, -lag));
    }
    const ox = H[0] + .5 + c * 8, oy = H[1] + .5 + s * 8, ex = ox + c * L, ey = oy + s * L, m = 14; open((ox + ex) / 2, (oy + ey) / 2 + 12);
    for (let y = Math.max(0, rn(Math.min(oy, ey) - m) - fy0), y1 = Math.min(FH - 1, rn(Math.max(oy, ey) + m) - fy0); y <= y1; y++) for (let x = Math.max(0, rn(Math.min(ox, ex) - m) - fx0), x1 = Math.min(FW - 1, rn(Math.max(ox, ex) + m) - fx0); x <= x1; x++) {
      const X = x + fx0 + .5 - ox, Y = y + fy0 + .5 - oy, i = X * c + Y * s; if (i < 0 || i >= L) continue; const n = i | 0, v = -X * s + Y * c - MID[n], d = v < 0 ? -v / UP[n] : v / DN[n]; if (d > 1) continue;
      const u = i / L, f = 1.06 - d * .86 - u * u * .44; if (f > .03) heatAt(x, y, f);
    }
    /* огонь тянется вверх, даже когда клинок опущен; на взмахе языки ложатся за ним */
    const calm = 1 - Math.min(1, Math.abs(now.whirl)) * .6, n = rn(L / 6.4); for (let i = 1; i < n; i++) { const u = (i + .3 * sin(i * 7)) / n, a = u * L, j = Math.min(95, a | 0), side = lag ? -Math.sign(lag) : 0; lick(ox + c * a - s * MID[j], oy + s * a + c * MID[j], -PI / 2 + (side ? side * .7 : 0), (6 + 8 * u) * calm + 4 * Math.abs(lag), 2.5 - u * .6, { t, s: 70 + i, wind: [-s * side * .6, c * side * .6 - 1], bend: 1.2, sway: 1.1, heat: .78, life: .4 }); }
    pour(b, P);
  }

  /* ---------- тело ---------- */
  /* трещины — изолинии шума: они связны, идут по камню и не мигают. Жар расширяет их */
  const crust = (r, i, lx, ly, u, v) => { const d = Math.abs(vnoise(lx / 5.1, ly / 4.3, 47) - .5), w = .026 + now.body * .066; if (d < w) return now.cold > .5 ? COLD[2] : ember(clamp(now.body * (1.05 - d / w * .5) + .12 * sin(now.t * 3 + lx * .4), .08, .99)); return r[d < w + .05 && i ? i - 1 : i]; };
  const vein = (b, A, B, pts, v) => { const dx = B[0] - A[0], dy = B[1] - A[1], m = Math.hypot(dx, dy) || 1, o = []; for (const [u, w] of pts) o.push(A[0] + dx * u - dy / m * w, A[1] + dy * u + dx / m * w); b.path(o, now.cold > .5 ? COLD[2] : ember(clamp(v, .06, .99))); };
  const LOOKS = {
    k: 1.17, bone: { hip: 15.4, spine: 14.4, up: 8.6, fore: 9.2, thigh: 8.5, shin: 8.4 }, head: 'surtr', headY: 4, headX: 1, torso: { r: [BAS[1], BAS[2], BAS[3]], weave: crust }, sleeve: [BAS[1], BAS[2], BAS[3]], cuff: [IRN[0], IRN[2], IRN[4]], legs: [BAS[0], BAS[1], BAS[2]], boots: [IRN[1], IRN[2], IRN[4]], bootTop: .16, belt: [HID[0], IRN[4]],
    skin: [BAS[1], BAS[3], BAS[4]], cape: [SOOT[0], SOOT[2], SOOT[3]], capeW: 8.6, mantle: 31, trimC: (x, y) => { const f = vnoise(x / 2.2, y / 2.2 - now.t * 1.3, 12); return f > .62 ? HOT[5] : f > .42 ? HOT[3] : HOT[1]; },
    weapon: 'surtslab', squat: true, w: 8, sh: 1.5, arm: 3.7, thigh: 3.6, seed: 211,
    tails: [{ at: 'head', x: -1, y: -5, len: 4.4, c: [0, 0, 0], w: [1, 1], rest: [156, 146, 136], k: [.3, .22, .16], air: .8, bend: .9, lo: -.9, hi: .9, z: 'mid', paint: mane },
      { at: 'head', x: 2, y: 5, chin: true, len: 3, c: [0, 0, 0], w: [1, 1], rest: [-8, 2, 10], k: [.3, .22, .16], air: .55, bend: .7, lo: -.6, hi: .9, z: 'front', paint: beard }],
    fx: {
      tool, blade(b, H, wa, k, _, front) { now.bx = H[0]; now.by = H[1]; now.ba = wa; now.bl = k; if (front && now.fire > .04) torch(b, H, wa, k); },
      limb(b, A, M, E, r, part, far, k) {
        const v = now.body * (far ? .7 : 1);
        if (part === 'arm') { vein(b, A, M, [[.2, .8], [.42, -.9], [.62, .7], [.86, -.3]], v); vein(b, M, E, [[.02, .9], [.2, -.4]], v * .9); const at = u => [lerp(M[0], E[0], u), lerp(M[1], E[1], u)], a = at(.34), z = at(.8); b.set(rn(a[0]), rn(a[1]) - 1, IRN[5]); b.set(rn(z[0]), rn(z[1]) - 1, far ? IRN[3] : HOT[clamp(rn(2 + v * 4), 0, 8)]); }
      },
      shoulder(b, x, y, k) {
        /* литая чаша, нижний обод ещё не остыл */
        x -= 1; k *= 1.2; b.ellipse(x - .9 * k, y + .5 * k, 4.9 * k, 4 * k, IRN[0]); b.ellipse(x - .8 * k, y - .2 * k, 4.5 * k, 3.3 * k, IRN[1]); b.ellipse(x - .4 * k, y - .8 * k, 3.7 * k, 2.4 * k, IRN[2]); b.ellipse(x + .2 * k, y - 1.5 * k, 2.4 * k, 1.2 * k, IRN[3]); b.rect(x - 1.1 * k, y - 2.7 * k, rn(2.9 * k), 1, IRN[4]);
        for (let i = -4; i <= 4; i++) { const u = i / 4.4, X = x - .9 * k + u * 4.7 * k, Y = y + .5 * k + Math.sqrt(1 - u * u) * 3.5 * k; b.set(rn(X), rn(Y), ember(clamp(.24 + now.body * .55 + .16 * sin(now.t * 2.3 + i), .1, .95))); } b.set(rn(x - 3.6 * k), rn(y + .6 * k), IRN[4]); b.set(rn(x + 1.8 * k), rn(y + .6 * k), IRN[4]);
      },
      chest(b, q) {
        const { cx, cy, hx, hy, w, k, p } = q;
        /* короткий кожаный передник до колен, подол прожжён искрами и тлеет */
        const at = gown(b, q, HID, { y0: 0, w0: .8, w1: 6.2 * k, x0: 1 * k, x1: 1.2 * k, lift: 9.4 * k, k: 2, lines: [-.34, .42], sway: 1.1 });
        for (let i = -6; i <= 6; i++) { const e = at(i / 6.4, 1), n = hash2(i, 4, 66); if (n > .5) { b.set(rn(e[0]), rn(e[1]), 0); b.set(rn(e[0]), rn(e[1]) - 1, HOT[clamp(rn(2 + now.body * 4 + sin(now.t * 3 + i)), 1, 6)]); } }
        /* ремень от оплечья через голую грудь */
        const A = [cx - w * .62, cy + .4 * k], B = [hx + w * .8, hy - 3 * k]; b.path([A[0], A[1], B[0], B[1]], HID[0], 4); b.path([A[0], A[1] - .6, B[0], B[1] - .6], HID[2], 2); b.path([A[0] + 1, A[1] - 1.6, B[0], B[1] - 1.6], HID[4]); { const x = rn(lerp(A[0], B[0], .56)), y = rn(lerp(A[1], B[1], .56)); b.rect(x - 1, y - 2, 4, 4, IRN[3]); b.rect(x - 1, y - 2, 4, 1, IRN[5]); b.rect(x, y, 2, 1, HID[0]); }
        /* широкий ремень, пряжка — наковальня */
        b.rect(hx - w * .96, hy - 2, rn(w * 1.92), 4, HID[0]); b.rect(hx - w * .96, hy - 2, rn(w * 1.92), 1, HID[2]); { const x = rn(hx + w * .16), y = rn(hy - 2); b.rect(x - 1, y, 7, 2, IRN[4]); b.rect(x - 1, y, 7, 1, IRN[5]); b.rect(x + 1, y + 2, 3, 1, IRN[3]); b.rect(x, y + 3, 5, 1, IRN[4]); }
      }
    }
  };
  LOOK.surtr = LOOKS;
  /* ---------- свет от огня на самом кузнеце ---------- */
  /* Кромка силуэта, что смотрит на гриву, на клинок или на раскалённый пол, теплеет. Само пламя не трогаем */
  const FLM = new Set([...FIRE, ...COLD, ...HOT, EYE]), EDGE0 = EDGE;
  /* L: [[x, y, докуда достаёт, сила, цвет], …] в клетках рисунка */
  function rim(b, L) {
    const d = b.d, W = b.w, H = b.h, out = c => !c || c === EDGE0;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x, c = d[i]; if (!c || c === EDGE0 || FLM.has(c)) continue;
      const l = out(d[i - 1]) ? 1 : 0, r = out(d[i + 1]) ? 1 : 0, u = out(d[i - W]) ? 1 : 0, n = out(d[i + W]) ? 1 : 0; if (!(l | r | u | n)) continue;
      const nx = r - l, ny = n - u, m = Math.hypot(nx, ny); if (!m) continue; let best = 0, col = 0;
      for (const q of L) { const dx = q[0] - x, dy = q[1] - y, s = Math.hypot(dx, dy) || 1, a = (dx * nx + dy * ny) / (s * m), k = a <= .12 ? 0 : (a * .7 + .3) * q[3] * Math.max(0, 1 - s / q[2]); if (k > best) { best = k; col = q[4]; } }
      if (best > .06) SPOT.push(i, mix(c, col, Math.min(.82, best)));
    }
    for (let i = 0; i < SPOT.length; i += 2) d[SPOT[i]] = SPOT[i + 1]; SPOT.length = 0;
  }
  const SPOT = [], AMBER = hex('#ff9a3e'), RED = hex('#e2561c'), PALE = hex('#ffd58a'), ICE = hex('#9fe4f6');
  /* откуда светит: грива над головой, клинок по всей длине, жар из щелей пола */
  function lamps(o) {
    const c = now.cold > .55, hair = (1 - now.out) * (c ? .5 : 1) * (.86 + .14 * sin(now.t * 11)), q = [[now.hx - 1, now.hy - 9, 34 + 10 * now.rage, .8 * hair, c ? ICE : PALE]], h = now.fire > .04 ? now.fire : now.fire < 0 ? 0 : Math.max(0, now.temp - .25) / .75;
    if (h > .05 && now.bl) for (const u of [18, 40]) q.push([now.bx + cos(now.ba) * u * now.bl, now.by + sin(now.ba) * u * now.bl, 30 + 16 * h, .74 * h, now.fire > .04 || h > .6 ? AMBER : RED]);
    if (o) q.push([o[0], o[1] + 12, 42, .5 * (1 - now.out * .7), RED]); return q;
  }
  return { now, rim, lamps, DEAD, BAS, IRN, HID, SOOT, FIRE, COLD, HOT, ember, stage, STUB, torch, open, lick, blob, pour, tone, EYE, LEN: WEAPON.surtslab.len, FLAME, hiltArt };
})();
