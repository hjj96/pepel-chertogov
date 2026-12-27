'use strict';
/* Рунный король: облик, оружие из света и движения. Ростом с героя; величие в тишине, в осанке и в том, что он никогда не бежит.
   В руке у него золотое писало: он чертит им руну в воздухе, руна сжимается в кулак, и из писала растёт меч, копьё, молот или лук. */

/* ---------- краски ---------- */
const KG = {
  robe: ramp('#07060f #0f0c1f #19142f #261f45 #362c5f #4b3f80'), fur: ramp('#43465a #757a92 #a9aec0 #d3d6df #f2f2f2'), hair: ramp('#5a5e73 #8b90a6 #bcc0cc #e6e7ea'), skin: ramp('#5b4348 #8d6f6d #bd9c91 #e0c7b6'),
  gold: ramp('#241406 #4c300e #7e5a1c #b0862f #dab559 #f8e6ac'), line: ramp('#2b0d12 #571a1c #8a2e26'), night: ramp('#080816 #10102a #1a1a42 #282462 #3b3586'),
};
/* свет рун: от края к середине */
const KLIT = ramp('#3a1a86 #6d35d8 #a56bff #d2abff #f1e2ff #ffffff'); for (const c of KLIT.slice(2)) LIT.add(c);

/* ---------- голова ---------- */
{
  const C0 = ['........V........', '........5........', '...V....4....V...', '...5...444...5...', 'V..4...3v4...4..V', '5..34..3v4..44..5', '34.334.3V4.444.44', '.3333433V44444445', '.1122223V3333344.'];
  const P0 = { 1: KG.gold[1], 2: KG.gold[2], 3: KG.gold[3], 4: KG.gold[4], 5: KG.gold[5], v: KLIT[2], V: KLIT[4], a: KG.hair[0], A: KG.hair[1], e: KG.hair[2], E: KG.hair[3], S: KG.skin[1], s: KG.skin[2], l: KG.skin[3], d: KG.skin[0], w: EYE_KING };
  headArt('runeking', [...C0,
    '..aAAeSSssssSS...',
    '.aAAeEEESsEEEe...',
    '.aAAekkkEekkkS...',
    '.aAAekwwkkwwkS...',
    '.aAAekwwkkwwkS...',
    'aAAAeSkkSskkdS...',
    'aAAAeSSSslsSSs...',
    'aAAeAeEEeeEEeA...',
    '.aAAAeeekkkeeA...',
    '.aaAAAeeEeEeA....',
    '..aaAAAeEeeA.....',
  ], P0, [17, 8, 11]);
  headArt('runekingB', [...C0.slice(0, 4), 'V..4...344...4..V', '5..34..344..44..5', '34.334.344.444.44', '.3333433344444445', '.1122223333333344',
    '..aAAAeeAAAeeAA..',
    '.aAAAeeeAAAeeeAa.',
    '.aAAeeAAAAAeeAAa.',
    '.aAAeeAAAeeeAAAa.',
    '.aAeeeAAAeeAAAAa.',
    'aAAeeAAAAeeAAAAa.',
    'aAAeeAAAeeeAAAa..',
    'aAAeAAAAeeAAAAa..',
    '.aAeAAAAeAAAAa...',
    '.aaAAaAAAAaAa....',
  ], P0, [16, 8, 11]);
}

HEAD.runekingB = HEAD.runekingB || []; THIN.add('runeking'); THIN.add('runekingB');

/* ---------- ткань ---------- */
/* плащ — ночное небо: ткань движется, а звёзды-руны в ней стоят на месте, как в окне */
const KGPOS = { x: 0, y: 0, f: 1, t: 0, ox: 0, oy: 0, q: null };
function kgCape(b, c, A, D, k, L, fl) {
  const n = c.length, W = (L.capeW || 7) * k, F = x => fl ? fl(x) : 999, l = [[D[0], D[1]]], r = [[A[0], A[1]]], mid = [[(A[0] + D[0]) / 2, (A[1] + D[1]) / 2]]; let ex = 0, ey = 1;
  for (let i = 1; i < n; i++) { const a = c[i - 1], d = c[Math.min(n - 1, i + 1)]; let dx = d.x - a.x, dy = d.y - a.y; const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m; const h = lerp(4.4 * k, W, Math.pow(i / (n - 1), .8)), { x, y } = c[i]; l.push([x + dy * h, Math.min(F(x + dy * h), y - dx * h)]); r.push([x - dy * h, Math.min(F(x - dy * h), y + dx * h)]); mid.push([x, Math.min(F(x), y)]); ex = dx; ey = dy; }
  /* рваный край: языки ткани разной длины */
  const N = 9, hem = [], T = KGPOS.t, a1 = l[n - 1], b1 = r[n - 1]; for (let i = 0; i <= N; i++) { const f = i / N, z = (i & 1 ? 3.4 + 3 * hash2(i, 7, 6212) : .3) * k + Math.sin(T * 2.7 + i * 1.3) * .5, x = lerp(a1[0], b1[0], f) + ex * z, y = lerp(a1[1], b1[1], f) + ey * z; hem.push([x, Math.min(F(x), y)]); }
  const at = (i, f) => [lerp(l[i][0], r[i][0], f), lerp(l[i][1], r[i][1], f)], pal = L.cape;
  b.poly([...l, ...hem, ...r.slice().reverse()].flat(), (x, y) => { const X = Math.floor(KGPOS.x + (x - KGPOS.ox) * KGPOS.f), Y = Math.floor(KGPOS.y + y - KGPOS.oy), h = hash2(X, Y, 6210); if (h > .987) { const q = Math.sin(T * (1.1 + (h - .987) * 160) + h * 900); return q > .1 ? KLIT[q > .82 ? 4 : q > .5 ? 3 : 2] : KLIT[0]; } const v = vnoise(X / 10, Y / 15, 6211); return KG.night[clamp(Math.round(v * 3.6 - .6), 0, 4)]; });
  /* складки: тёмные долины и лиловые гребни */
  for (const [f, tone, z] of [[.2, 0, 2], [.46, 0, 2], [.74, 0, 2]]) { const o = []; for (let i = 0; i < n; i++) o.push(...at(i, lerp(.5, f, smooth(i / (n - 1) * 1.6)))); b.path(o, KG.night[tone], z); }
  for (const f of [.1, .34, .62]) { const o = []; for (let i = 1; i < n; i++) o.push(...at(i, lerp(.5, f, smooth(i / (n - 1) * 1.6)))); b.path(o, KG.robe[4]); }
  b.path(l.flat(), KG.robe[5]); /* край рвани тлеет рунным светом */ for (let i = 0; i <= N; i++) if (i & 1) { const q = hem[i]; b.set(rn(q[0]), rn(q[1]) - 1, KLIT[Math.sin(T * 3 + i * 2) > 0 ? 2 : 1]); }
}
/* пояс спереди: золотая кайма и три оправы. Пустые, пока руны не вырваны у героя */
const KGSOCK = [0, 0, 0], KGOURS = [hex('#ff5a4a'), hex('#ffb84a'), hex('#8fe05a')], KGDIM = [hex('#6b201c'), hex('#6d4716'), hex('#3a5c22')];
function kgTabard(b, q, t, k) {
  const n = q.length - 1, W = 3.1 * k, at = (u, v) => { const f = clamp(u, 0, .999) * n, i = Math.floor(f), g1 = f - i, a = q[i], d = q[i + 1], m = Math.hypot(d.x - a.x, d.y - a.y) || 1; return [lerp(a.x, d.x, g1) + (d.y - a.y) / m * v, lerp(a.y, d.y, g1) - (d.x - a.x) / m * v]; };
  const L = [], R = []; for (let i = 0; i <= n; i++) { L.push(...at(i / n, W)); R.unshift(...at(i / n, -W)); } const e = at(1, 0), e2 = q[n - 1], m = Math.hypot(e[0] - e2.x, e[1] - e2.y) || 1; const fy = KGPOS.oy - 1, T = [e[0] + (e[0] - e2.x) / m * 3.4 * k, Math.min(fy, e[1] + (e[1] - e2.y) / m * 3.4 * k)]; for (const A of [L, R]) for (let i = 1; i < A.length; i += 2) A[i] = Math.min(A[i], fy); const P1 = []; for (let i = 0; i < R.length; i += 2) P1.push(R[i], R[i + 1]);
  b.poly([...L, ...T, ...P1], (x, y) => KG.robe[(x + y & 3) === 0 ? 2 : 1]); b.path([...L.slice(-4), ...T, ...P1.slice(0, 4)], KG.gold[3]); b.path(L, KG.robe[3]); b.path(P1, KG.robe[4]); b.set(rn(T[0]), rn(T[1]) - 1, KG.gold[5]);
  for (let i = 0; i < 3; i++) { const c = at(.2 + i * .3, 0), x = rn(c[0]) - 1, y = rn(c[1]) - 2; b.rect(x, y - 1, 3, 1, KG.gold[3]); b.rect(x, y + 4, 3, 1, KG.gold[2]); b.rect(x - 1, y, 1, 4, KG.gold[2]); b.rect(x + 3, y, 1, 4, KG.gold[3]); b.rect(x, y, 3, 4, KG.robe[0]); runeBit(b, x, y, i, KGSOCK[i] > .5 ? KGOURS[i] : KGSOCK[i] > 0 ? KGDIM[i] : KG.robe[3]); }
}
/* ряса: от пояса до пола, спереди распахнута — в шаге видны золочёные поножи и тёмно-красный подбой */
const kgHem = q => { const { p, k, hx, Y, X } = q, a = X + p.f1x * k, c = X + p.f2x * k, s = (p.sway || 0), B = clamp(Math.min(a, c) - 5 * k, hx - 13.5 * k, hx - 7 * k) + s, F = clamp(Math.max(a, c) + 3 * k, hx + 6.4 * k, hx + 10.5 * k) + s; return { B, F, y: Math.min(Y - 1, q.hy + 19 * k) - Math.max(0, F - B - 20 * k) * .22 }; };
function kgSkirt(b, q) {
  const { hx, hy, w, k, p } = q, H = kgHem(q), y0 = hy - 2, y1 = H.y, S = (u, t) => { const x0 = lerp(hx - w * 1.02, hx + w * 1.02, u), xm = lerp(lerp(hx - w * 1.24, H.B, .42), lerp(hx + w * 1.24, H.F, .42), u), x1 = lerp(H.B, H.F, u), a = lerp(x0, xm, t), c = lerp(xm, x1, t); return [lerp(a, c, t), lerp(y0, y1, t) + Math.sin(u * 9 + KGPOS.t * 2.1) * .7 * t]; };
  const paint = (u0, u1, tone) => { const L = [], R = []; for (let i = 0; i <= 8; i++) { L.push(...S(u0(i / 8), i / 8)); R.unshift(...S(u1(i / 8), i / 8)); } const Q = []; for (let i = 0; i < R.length; i += 2) Q.push(R[i], R[i + 1]); b.poly([...L, ...Q], tone); };
  const u = (x, y) => { const t = clamp((y + .5 - y0) / (y1 - y0), 0, 1), a = S(0, t)[0], c = S(1, t)[0]; return [(x + .5 - a) / (c - a), t]; };
  const cloth1 = (x, y) => { const [v, t] = u(x, y); let c = 2 + (v > .62 ? 1 : v < .16 ? -1 : 0); for (const l of [.2, .36, .53]) { const d = (v - l - t * .02) * 22; if (d > -.7 && d <= .5) c -= 1; else if (d > .5 && d <= 1.6) c += 1; } return KG.robe[clamp(c, 0, 5)]; };
  /* зад и бок сплошные, перед расходится ниже колена */
  paint(() => 0, t => lerp(1, .66, smooth(clamp((t - .12) / .7, 0, 1))), cloth1);
  /* кайма: золото и мелкие руны по краю */
  for (let v = 0; v <= .64; v += .012) { const e = S(v, .985), f = S(v, .88); b.set(rn(e[0]), rn(e[1]), KG.gold[v > .4 ? 4 : 3]); b.set(rn(e[0]), rn(e[1]) - 1, KG.gold[2]); const i = Math.floor(v * 28); if (i % 3 === 1) { b.set(rn(f[0]), rn(f[1]) + 1, KLIT[2]); if (hash2(i, 3, 6204) > .5) b.set(rn(f[0]), rn(f[1]), KLIT[1]); } }
  { const L = []; for (let i = 1; i <= 8; i++) L.push(...S(lerp(1, .66, smooth(clamp((i / 8 - .12) / .7, 0, 1))), i / 8)); b.path(L, KG.gold[3]); }
}
/* золотая пластина оплечья: перья внахлёст, верхний край загнут наружу */
const kgPlate = (b, x, y, k, f, dim = 0) => {
  const g1 = KG.gold, t = i => g1[clamp(i - dim, 0, 5)]; for (let i = 2; i >= 0; i--) { const X = x + f * (i * .8 - .3) * k, Y = y + (i * 1.7 - .4) * k, w1 = (3.5 - i * .3) * k, h1 = 1.9 * k; b.poly([X - f * w1 * .8, Y - h1 * .5, X + f * w1 * .5, Y - h1 * (i ? .5 : .9), X + f * w1 * 1.08, Y - h1 * (i ? 0 : .7), X + f * w1 * .96, Y + h1 * .7, X + f * w1 * .1, Y + h1 * 1.05, X - f * w1 * .8, Y + h1 * .7], t(i & 1 ? 2 : 3)); b.path([X - f * w1 * .8, Y - h1 * .5, X + f * w1 * .5, Y - h1 * (i ? .5 : .9), X + f * w1 * 1.08, Y - h1 * (i ? 0 : .7)], t(i ? 4 : 5)); b.path([X + f * w1 * .9, Y + h1 * .7, X + f * w1 * .1, Y + h1 * 1.0, X - f * w1 * .8, Y + h1 * .7], t(1)); }
};
/* оплечье: широкий золотой ворот с камнями-рунами, под ним цепь */
function kgMantle(b, q) {
  const { cx, cy, w, k } = q, A = KG.gold, l = cx - w * 1.02, r = cx + w * 1.02; b.poly([l, cy + .4 * k, cx - w * .6, cy - 3.4 * k, cx + w * .5, cy - 3.6 * k, r, cy + .2 * k, r - .4 * k, cy + 3.4 * k, cx + w * .35, cy + 5.8 * k, cx - w * .3, cy + 5.6 * k, l + .2 * k, cy + 3.4 * k], (x, y) => { const u = (x + .5 - cx) / w, v = (y - cy) / k; return A[clamp((u > .45 ? 3 : u < -.4 ? 1 : 2) + (Math.abs(v - 1.2) < .5 ? -1 : 0) + ((x * 2 + y & 3) === 0 && v > 1.6 ? 1 : 0), 0, 5)]; });
  b.path([l, cy + 3.5 * k, cx - w * .3, cy + 5.8 * k, cx + w * .35, cy + 6 * k, r - .4 * k, cy + 3.5 * k], A[4]); b.path([cx - w * .6, cy - 3.2 * k, cx + w * .5, cy - 3.4 * k], A[5]);
  for (const [u, v, c] of [[-.52, 2.4, 2], [-.1, 3.7, 3], [.34, 3.8, 4], [.76, 2.4, 3]]) { const x = rn(cx + u * w), y = rn(cy + v * k); b.rect(x, y, 2, 2, KLIT[c]); b.set(x, y, KLIT[Math.min(5, c + 1)]); }
}
const kgSleeve = (b, S, E, H, r, part, far, k) => {
  if (part !== 'arm') return; const c = far ? KG.robe.slice(0, 3) : KG.robe.slice(1, 5), a = Math.atan2(H[1] - E[1], H[0] - E[0]), px = -Math.sin(a), py = Math.cos(a), at = u => [lerp(E[0], H[0], u), lerp(E[1], H[1], u)], m = at(.1), e = at(.62);
  /* широкий рукав: колокол расходится к запястью и провисает вниз */ const dn = 3.2 * k; b.poly([m[0] + px * r * .9, m[1] + py * r * .9, m[0] - px * r, m[1] - py * r, e[0] - px * r * 1.05, e[1] - py * r * 1.05, e[0] + px * r * 1.2, e[1] + py * r * 1.2 + dn, m[0] + px * r * .4, m[1] + py * r * .4 + dn * .8], (x, y) => c[(x * 2 + y) % 7 === 0 ? 0 : 1]); b.path([e[0] - px * r * 1.05, e[1] - py * r * 1.05, e[0] + px * r * 1.2, e[1] + py * r * 1.2 + dn], KG.gold[far ? 2 : 4]);
};
LOOK.runeking = {
  k: 1.16, bone: { ...BONE, hip: BONE.hip + 3, spine: BONE.spine + 1.6, thigh: BONE.thigh + 1.7, shin: BONE.shin + 1.6, up: BONE.up + 1.1, fore: BONE.fore + .9 }, head: 'runeking', headY: 3, torso: cloth(KG.robe.slice(1, 4)), sleeve: KG.robe.slice(1, 4), cuff: [KG.gold[1], KG.gold[2], KG.gold[4]], legs: [KG.robe[1], KG.robe[2], KG.robe[3]], boots: [KG.robe[0], KG.robe[2], KG.gold[3]], bootTop: .2, belt: [KG.gold[2], KG.gold[5]], skin: KG.skin.slice(0, 3), cape: [KG.night[0], KG.night[2], KG.robe[4]], capeW: 9, mantle: kgCape, weapon: 'rkpen', w: 5.7, arm: 2.2, seed: 201,
  draw(b, X, Y, p, L, sim) { KGPOS.q = { p, X, Y }; KGPOS.ox = X; KGPOS.oy = Y; KGPOS.t = G.ft; return drawHuman(b, X, Y, p, L, sim); },
  hang: { rest: [15, 13, 12, 12, 13, 15, 18], k: [.2, .16, .13, .115, .1, .09, .08], air: .7, lead: .5, bend: .5, lo: -.3, hi: 1.6 },
  tails: [tress(-5.4, 2, 5.6, KG.hair, { w: [2.7, .8], rest: [16, 9, 4] }), tress(-4.2, 5, 5.2, KG.hair, { w: [2.3, .7], rest: [8, 4, 0] }), tress(-3.4, 7, 4, [KG.hair[1], KG.hair[2], KG.hair[3]], { w: [1.7, .5], rest: [4, 0, -2], z: 'mid' }),
    /* коса бороды: живая, на конце золотое кольцо */
    tress(1.5, 9.4, 2.5, [KG.hair[0], KG.hair[1], KG.hair[2]], { w: [2.4, .8], rest: [2, 0, -2], k: [.26, .2, .16], lo: -.5, hi: .9, z: 'over', chin: 1, end: (b, e) => { const x = rn(e.x), y = rn(e.y); b.rect(x - 1, y - 2, 3, 1, KG.gold[5]); b.rect(x - 1, y - 1, 3, 1, KG.gold[2]); b.set(x, y, KG.hair[3]); b.set(x, y + 1, KG.hair[2]); } }),
    { at: 'hip', x: 2.6, y: 1, len: 4.1, c: KG.robe.slice(1, 4), w: [3, 3], rest: [-3, -2, 0], z: 'front', air: .42, bend: .4, lo: -.8, hi: .8, k: [.24, .2, .17], paint: kgTabard }],
  fx: {
    back(b, q) { if (q.rot) return; kgPlate(b, q.cx + (q.o2 ?? 3.6) * q.k + 1.6 * q.k, q.cy + 1.6 * q.k, q.k * .94, 1, 1); const { cx, cy, w, k } = q; /* подбой рясы за ногами */ const H = kgHem({ ...q, ...KGPOS.q }); b.poly([q.hx - w, q.hy, q.hx + w, q.hy, H.F, H.y - 1, H.B, H.y - 1], (x, y) => KG.line[(x + (y >> 1)) % 5 === 0 ? 0 : 1]); },
    limb: kgSleeve,
    shoulder(b, x, y, k) { kgPlate(b, x - .4 * k, y + .6 * k, k, -1); },
    chest(b, q) { kgSkirt(b, q); const { hx, hy, w, k } = q; b.rect(hx - w * .96, hy - 1, rn(w * 1.92), 3, KG.gold[2]); b.rect(hx - w * .96, hy - 1, rn(w * 1.92), 1, KG.gold[4]); for (let i = -2; i <= 2; i++) b.set(rn(hx + i * 2.6 * k), rn(hy), KLIT[2]); kgMantle(b, q); },
  },
};
{ /* писало: золотой стержень с гранёным остриём */
  const b = new Buf(16, 7), g1 = KG.gold; b.rect(1, 3, 11, 1, g1[4]); b.rect(1, 4, 11, 1, g1[2]); b.rect(0, 2, 2, 4, g1[3]); b.set(0, 2, g1[5]); b.rect(6, 2, 2, 4, g1[3]); b.set(6, 2, g1[5]); b.rect(12, 3, 3, 1, KLIT[4]); b.rect(12, 4, 2, 1, KLIT[2]); WEAPON.rkpen = { b, px: 4, py: 4, len: 12, hw: 1 }; GRIP.rkpen = [-3, 2, 0]; TRAIL.rkpen = [[232, 214, 255], [140, 90, 230]];
}

/* ---------- оружие из света ---------- */
/* Форма задаётся вдоль клинка (u) и поперёк (v): 0 — край, 5 — белая середина, −1 — пусто. Свет дрожит и бежит от рукояти к острию */
const KGARMS = {
  /* меч: прямой клинок, крестовина из двух лучей */
  rksword: { len: 58, r: 9, f(u, v, g, T) { const L = 58 * g; if (u < 4.2 || u > L) return -1; const a = Math.abs(v); if (u < 7.6) return a < 7.6 - (u < 5.4 ? 1.4 : 0) ? (a > 5.8 ? 2 : u < 6.4 ? 4 : 3) : -1; const e = L - u, w1 = Math.min(e * .4, 2.75 + .22 * Math.sin(u * .19 - T * 13)); if (a > w1) return -1; if (a > w1 - .9) return (u + a * 3 & 1) && a > 1.6 ? 1 : 2; const m = ((u - T * 26) % 11 + 11) % 11; return a < .8 ? (m < 2.2 ? 3 : 5) : m < 1.2 ? 2 : 4; } },
  /* копьё: тонкое древко в обе стороны от руки, лист-наконечник */
  rkspear: { len: 72, r: 7, back: 30, f(u, v, g, T) { const L = 72 * g, a = Math.abs(v + .2); if (u > L || u < -30 * g) return -1; if (u < 50) { if (a < .9 + (u < -26 * g ? .8 : 0)) return ((u - T * 40) % 13 + 13) % 13 < 3 ? 5 : 3; return ((u + 64) % 16 | 0) === 0 && a < 2.4 ? 2 : -1; } const e = u - 50, w1 = e < 5 ? 1 + e * .92 : Math.max(0, (22 - e) * .335); if (a > w1) return e < 3 && a < 4 ? 1 : -1; return a > w1 - 1 ? 2 : a < .8 ? 5 : 4; } },
  /* молот: брус света с вырезанной руной */
  rkmaul: { len: 56, r: 17, f(u, v, g, T) { const a = Math.abs(v); if (u < 34) return u < 5 || u > 34 * Math.min(1, g * 1.6) || a > 1.3 ? -1 : a > .8 ? 1 : ((u - T * 30) % 9 + 9) % 9 < 2 ? 5 : 3; const k = clamp(g * 1.8 - .8, 0, 1), H = 16 * k, W1 = 34 + 22 * k; if (a > H || u > W1) return -1; const c = Math.min(H - a, u - 34, W1 - u); if (a > H - 3 && Math.min(u - 34, W1 - u) < 3 - (H - a)) return -1; if (c < 1) return 1; if (c < 2.2) return 4; /* туриc на щеке */ const x = u - 45, y = v; if (Math.abs(x + 4.4) < .9 && a < 9 || Math.abs(Math.abs(y) - (3.4 - x) * .9) < 1 && x > -4 && x < 4.4) return 5; return c < 4 ? 3 : (rn(u) + rn(v) & 1) ? 2 : 1; } },
};
for (const n in KGARMS) { WEAPON[n] = { ...WEAPON.rkpen, len: KGARMS[n].len, hw: n === 'rkmaul' ? 15 : 2.4, live: true }; TRAIL[n] = [[240, 226, 255], [138, 84, 236]]; } GRIP.rksword = [-3, 3, 5]; GRIP.rkspear = [-16, -8, -13]; GRIP.rkmaul = [10, 24, 17];
function kgLight(b, H, a, name, g1, T, sc = 1) {
  const A = KGARMS[name]; if (!A || g1 <= .02) return; sc = clamp(sc, .25, 1); const c = Math.cos(a), s = Math.sin(a), ox = H[0] + .5, oy = H[1] + .5, p = [], r = A.r; for (const u of [-(A.back || 0) - 1, A.len + 1]) for (const v of [-r, r]) p.push([ox + c * u * sc - s * v, oy + s * u * sc + c * v]);
  const x0 = Math.max(0, Math.floor(Math.min(...p.map(q => q[0])))), x1 = Math.min(b.w - 1, Math.ceil(Math.max(...p.map(q => q[0])))), y0 = Math.max(0, Math.floor(Math.min(...p.map(q => q[1])))), y1 = Math.min(b.h - 1, Math.ceil(Math.max(...p.map(q => q[1])))), fl = KGPOS.oy + 1;
  for (let y = y0; y <= y1; y++) { if (y > fl) break; for (let x = x0; x <= x1; x++) { const dx = x + .5 - ox, dy = y + .5 - oy, u = (dx * c + dy * s) / sc, v = dy * c - dx * s; if (v > r || v < -r) continue; const i = A.f(u, v, g1, T); if (i >= 0) b.d[y * b.w + x] = KLIT[i | 0]; } }
}
/* лук света в дальней руке: рога гнутся, тетива — нить, стрела — руна в полёте */
function kgBow(b, H1, H2, a, d, g1, on) {
  const c = Math.cos(a), s = Math.sin(a), pt = (u, v) => [H2[0] + .5 + u * c - v * s, H2[1] + .5 + u * s + v * c], bend = d * 5, h = 23 * g1, L = [], N = 14; for (let i = -N; i <= N; i++) { const t = i / N, q = 1 - t * t; L.push(pt(3.2 * q - bend * (1 - q) * 1.4 - (Math.abs(t) > .8 ? (Math.abs(t) - .8) * -9 : 0), t * h * (1 - d * .12))); }
  for (let i = 1; i < L.length; i++) { const w1 = Math.abs(i - N) < 3 ? 1.9 : 1.2; b.capsule(L[i - 1][0], L[i - 1][1], w1, L[i][0], L[i][1], w1, KLIT[2]); } for (let i = 1; i < L.length; i++) b.line(L[i - 1][0], L[i - 1][1], L[i][0], L[i][1], KLIT[5]);
  const S = d > .02 ? [H1[0] + .5, H1[1] + .5] : pt(-3, 0), u = L[0], v = L[L.length - 1]; b.path([u[0], u[1], S[0], S[1], v[0], v[1]], KLIT[3]); if (on) { const e = pt(17 - d * 1.5, 0); b.path([S[0], S[1], e[0], e[1]], KLIT[4], 2); const m = Math.atan2(e[1] - S[1], e[0] - S[0]); for (const q of [-1, 1]) b.path([e[0] + Math.cos(m) * 4, e[1] + Math.sin(m) * 4, e[0] - Math.cos(m + q * .5) * 5, e[1] - Math.sin(m + q * .5) * 5], KLIT[5], 2); }
}
LOOK.runeking.fx.blade = (b, H, a, sc, k, pass, p) => { if (pass && KGPOS.g > .02) { if (KGPOS.arm === 'rkbow') kgBow(b, H, KGPOS.H2 || H, a, p.draw || 0, KGPOS.g, p.arrow); else kgLight(b, H, a, KGPOS.arm, KGPOS.g, KGPOS.t, sc); } };
{ const old = LOOK.runeking.fx.limb; LOOK.runeking.fx.limb = (b, S, E, H, r, part, far, k) => { if (part === 'arm' && far) KGPOS.H2 = H; old(b, S, E, H, r, part, far, k); }; }
KGPOS.arm = null; KGPOS.g = 0;
