'use strict';
/* Рудник, левое крыло: рудная жила, тайник за стеной, казарма, затопленный забой. */

/* ---------- глубина ---------- */
/* Небольшой фонарь за лестницей. Считаем проекцию того же бруса,
   что у крепи ниже. Второй параметр задаёт место на скосе или балке. */
function driftPeg(x,base,w,h,vx,vy,step,post,cut,[row,u]){
  const scale=(1-post/w)/(1+.1+row*step),v=Math.min(1,2-cut-Math.abs(u));
  const ax=rn(vx+(x+u*w*.5-vx)*scale);
  const ay=rn(vy+(base-h-vy)*scale*v);
  const n=scale>.46?2:1;
  return {x:ax,top:ay,y:ay+rn(scale*11)+n+2,n,scale};
}
function driftLight(b,q){
  const {x,y,n,top}=q,c=MINE.copper,m=HUE.iron;
  b.rect(x-1,top,3,2,m[1]);b.set(x,top,c[4]);
  for(let i=top+2;i<y-n;i++){
    b.set(x,i,(i-top)%2?m[3]:m[0]);
    if(n===2&&(i-top)%2)b.set(x+1,i,m[0]);
  }
  b.rect(x-n,y-n,2*n+1,2*n+2,c[0]);
  b.rect(x-n+1,y-n+1,2*n-1,2*n,hex('#f6a142'));
  b.rect(x,y-n+1,1,n+1,hex('#ffe399'));
  b.rect(x-n,y-n,2*n+1,1,c[3]);b.set(x,y-n-1,c[4]);
  b.rect(x-n+1,y+n+1,2*n-1,1,c[2]);
  gleam(x,WORLD_UP-y,n===2?34:27,MINE.lamp,.55,.13,.04);
}
/* боковая выработка уходит от нас: рамы крепи, рельсы и своды сходятся к дальней точке по настоящей перспективе */
function deepDrift(b, x, base, w, h, seed, o = {}) {
  const x0 = x - w / 2, x1 = x + w / 2, y0 = base - h, vx = x + (o.vx ?? w * .12), vy = base - h * (o.vy ?? .42), step = o.step ?? .55, far = o.far ?? 3.4, cut = o.cut ?? .34, p = MINE.rock, T = TIMB, m = HUE.iron, D = MINE.deep, post = o.post ?? 6, lz = o.lamp ?? 1.35;
  const peg=o.pendant&&driftPeg(x,base,w,h,vx,vy,step,post,cut,o.pendant);
  const ls=peg?.scale??1/(1+lz),lx=peg?.x??vx+(x-vx)*ls-3*ls,ly=peg?.y??vy+(y0+13-vy)*ls;
  for (let y = Math.floor(y0); y < base; y++) for (let px = Math.floor(x0); px < x1; px++) {
    const X = px + .5, Y = y + .5, up = Y < vy, a = X < vx ? (vx - X) / (vx - x0) : (X - vx) / (x1 - vx), c = up ? (vy - Y) / (vy - y0) : (Y - vy) / (base - vy); let s = Math.max(a, c); if (up) s = Math.max(s, (a + c) / (2 - cut)); if (s > 1) continue; s = Math.max(s, .05); const z = 1 / s - 1, floor = !up && c >= a, side = a >= c, u = (X - vx) / s, q = (Y - vy) / s; let col, k;
    /* рама крепи: плоское кольцо на своей глубине */
    let hit = 0; if (!floor) for (let i = 0; i < 6; i++) { const sk = 1 / (1 + .1 + i * step), in_ = sk * (1 - post * 2 / w); if (s <= sk && s >= in_) { const f = (sk - s) / (sk - in_); k = (side ? (X < vx ? 3 : 4) : 4) + (f < .3 ? 1 : f > .8 ? -2 : 0) + (vnoise((side ? q : u) / 9, i, seed) > .66 ? 1 : 0); col = T[clamp(k, 0, 7)]; hit = i + 1; break; } if (s > sk) break; }
    if (!hit) { if (floor) { const zz = z * 9, n = vnoise(u / 9, zz / 1.4, seed + 1); col = p[clamp((n > .66 ? 4 : n < .3 ? 2 : 3) + (z < .12 ? 1 : 0), 0, 7)]; if (o.rail !== 0) { const f = zz % 1.5; if (f < .5 && Math.abs(u - (o.rx || 0)) < 15) col = T[3]; for (const e of [-9, 9]) { const d = Math.abs(u - (o.rx || 0) - e) * s; if (d < Math.max(.6, 1.1 * s)) col = m[5]; else if (d < Math.max(1.2, 2.2 * s)) col = m[1]; } } }
      else { const g1 = facet((side ? z * 60 : u), (side ? q : z * 60), 24, 18, seed + (side ? X < vx ? 2 : 3 : 4)); col = p[clamp((side ? 2.6 : 1.9) + g1.id * 1.5 - g1.u * .8 - g1.v * 1.1 - (g1.e < .06 ? 1.2 : 0) | 0, 0, 7)]; } }
    const lit = Math.exp(-(((X - lx) ** 2 + (Y - ly) ** 2) / (520 * ls * ls))), dim = clamp(z / far, 0, 1), t = clamp(.18 + Math.pow(dim, .7) * .86 - lit * .5, 0, .97); b.set(px, y, mix(mix(col, D, t), hex('#e89a44'), lit * .3));
  }
  /* дальний фонарь */
  if(peg)driftLight(b,peg);
  else if (o.lamp !== 0) { const n = Math.max(2, Math.round(7 * ls)); b.rect(lx - n / 2, ly, n, n + 1, hex('#f0a03c')); b.rect(lx - n / 2 + 1, ly + 1, Math.max(1, n - 2), n - 1, hex('#ffe9a8')); b.rect(lx - n / 2, ly - 1, n, 1, MINE.copper[1]); gleam(lx, WORLD_UP - ly - 2, 40, MINE.lamp, .62, .16, .05); }
  /* край устья: порода отколота, видна её толща */
  for (let y = Math.floor(y0) - 3; y < base; y++) for (const [e, d] of [[x0, 1], [x1, -1]]) { const n = 1 + vnoise(y / 7, d, seed + 8) * 3 | 0; for (let i = 0; i < n; i++) if (y > y0 + cut * h * .3) b.set(e + i * d - (d < 0 ? 1 : 0), y, p[d > 0 ? 1 : 5]); }
}

/* ---------- руда ---------- */
/* рудное тело: крупные грани меди, по краю тёмная кайма, в нём самородки. Там, где медь видела воздух, она зелёная */
function lode(b, pts, w, seed, o = {}) {
  const C = o.r || MINE.copper, P = bend(pts, false, 2), n = P.length / 2, R = rng(seed); let ax = 1e9, ay = 1e9, zx = -1e9, zy = -1e9; for (let i = 0; i < n; i++) { ax = Math.min(ax, P[i * 2]); zx = Math.max(zx, P[i * 2]); ay = Math.min(ay, P[i * 2 + 1]); zy = Math.max(zy, P[i * 2 + 1]); }
  const W2 = i => w * (.34 + .78 * Math.pow(Math.sin((.06 + i / n * .9) * Math.PI), .8)) * (.68 + vnoise(i / 8, 1, seed) * .7); for (let y = ay - w * 1.6 | 0; y < zy + w * 1.6; y++) for (let x = ax - w * 1.6 | 0; x < zx + w * 1.6; x++) {
    if (!b.get(x, y)) continue; let e = 9; for (let i = 0; i < n; i++) { const dx = x - P[i * 2], dy = y - P[i * 2 + 1], d = dx * dx + dy * dy; if (d < 3000) { const v = Math.sqrt(d) / W2(i); if (v < e) e = v; } } if (e > 1.35) continue; const q = facet(x + (vnoise(x / 6, y / 6, seed) - .5) * 5, y, 17, 12, seed + 1), g2 = facet(x, y, 7, 6, seed + 2), E = e + (q.id - .5) * .42 + (g2.id - .5) * .16; if (E > 1.12) continue; if (E > 1) { b.set(x, y, mix(b.get(x, y), MINE.deep, .55)); continue; }
    const v = 2.15 + q.id * 1.7 - q.u * 1.2 - q.v * 1.6 - (q.e < .07 ? 1.6 : 0) + (q.v < -.3 && q.e < .16 ? 1 : 0) - E * .7, g3 = q.id > .8 && o.rust !== 0; b.set(x, y, (g3 ? [C[0], MINE.rust[0], MINE.rust[1], MINE.rust[2], MINE.rust[3]] : C)[clamp(v | 0, 0, 4)]);
  }
  for (let i = 0; i < n / 7; i++) { const k = R.int(n * .08 | 0, n * .92 | 0), ww = W2(k), x = Math.round(P[k * 2] + R.range(-.6, .6) * ww), y = Math.round(P[k * 2 + 1] + R.range(-.6, .6) * ww), s = R.int(2, 4); b.poly([x - s, y, x - 1, y - s, x + s, y - s + 1, x + s + 1, y + 1, x + 1, y + s, x - s + 1, y + s - 1], C[3]); b.poly([x - 1, y - s, x + s, y - s + 1, x + s + 1, y + 1, x, y - 1], C[4]); b.rect(x, y - s + 1, Math.max(1, s - 1), 1, C[5]); b.path([x - s, y + 1, x - s + 1, y + s, x + 1, y + s], C[0]); }
}

/* ---------- вагонетка ---------- */
const CARTW = 50, CARTH = 34; /* задний борт и передний отдельно: между ними стоит герой */
function cartTub(b, x, base, o = {}) {
  const m = HUE.iron, c = MINE.copper, r = TIMB, hw = 23, lw = 18, t = base - CARTH + 1, z = base - 10;
  if (o.back !== 0) { b.poly([x - hw + 3, t - 3, x + hw + 1, t - 3, x + hw, t + 2, x - hw, t + 2], r[1]); b.rect(x - hw + 3, t - 4, hw * 2 - 2, 1, c[3]); b.rect(x - hw + 3, t - 3, hw * 2 - 2, 1, c[1]); } if (o.ore) oreHeap(b, x + 1, t + 3, hw * 2 - 6, 11, o.ore, { ore: o.gem ? MINE.gem : MINE.copper }); if (o.front === 0) return;
  /* борт из четырёх досок в железной раме */
  for (let y = t; y < z; y++) { const u = (y - t) / (z - t), q = lerp(hw, lw, u), n = (y - t) / 5.5 | 0; for (let px = Math.round(x - q); px < x + q; px++) { const e = Math.min(px - x + q, x + q - px), v = vnoise(px / 13, n * 3 + 1, 7), j = (y - t) % 5.5 < 1; b.set(px, y, r[clamp((j ? 1 : 4) + (v > .66 ? 1 : v < .28 ? -1 : 0) + ((y - t) % 5.5 >= 1 && (y - t) % 5.5 < 2 ? 1 : 0) - (e < 2 && px < x ? 1 : 0), 0, 7)]); } }
  for (const s of [-1, 1]) for (let y = t; y < z; y++) { const q = lerp(hw, lw, (y - t) / (z - t)) - 4, X = Math.round(x + s * q) - (s > 0 ? 1 : 0) - 1; b.rect(X, y, 4, 1, m[s > 0 ? 3 : 2]); b.set(X + 3, y, m[s > 0 ? 4 : 1]); if ((y - t) % 8 === 4) { b.set(X + 1, y, m[5]); } } b.rect(x - 1, t, 4, z - t, m[2]); b.rect(x + 2, t, 1, z - t, m[4]); b.set(x, t + 6, m[5]); b.set(x, t + 14, m[5]);
  b.rect(x - hw - 1, t - 1, hw * 2 + 3, 4, c[2]); b.rect(x - hw - 1, t - 1, hw * 2 + 3, 1, c[4]); b.rect(x - hw - 1, t + 2, hw * 2 + 3, 1, c[0]); for (let i = -hw + 3; i < hw; i += 8) b.set(x + i, t, c[5]);
  /* рама, буфера, колёса */
  b.rect(x - lw - 3, z, lw * 2 + 6, 4, m[2]); b.rect(x - lw - 3, z, lw * 2 + 6, 1, m[4]); b.rect(x - lw - 3, z + 3, lw * 2 + 6, 1, m[0]); for (const s of [-1, 1]) { b.rect(x + s * (lw + 5) - 2, z - 1, 4, 5, m[s > 0 ? 4 : 2]); b.rect(x + s * (lw + 5) - 2, z - 1, 4, 1, m[5]); } if (o.wheels !== 0) for (const s of [-1, 1]) cartWheel(b, x + s * 12, base - 6);
}
function cartWheel(b, x, y, a = 0) { const m = HUE.iron; b.ellipse(x + .5, y, 6.4, 6.4, m[0]); b.ellipse(x + .5, y, 5.6, 5.6, m[3]); b.ellipse(x + .5, y, 3.8, 3.8, m[1]); for (let i = 0; i < 3; i++) { const q = a + i * Math.PI / 3, c = Math.cos(q) * 4.4, s = Math.sin(q) * 4.4; b.line(x + .5 - c, y - s, x + .5 + c, y + s, m[3]); } b.ellipse(x + .5, y, 1.6, 1.6, MINE.copper[3]); b.set(x + 3, y - 4, m[5]); }
/* точило: каменный круг на козлах, под ним корытце */
function whetWheel(b, x, base) { const r = MINE.stone; for (const s of [-1, 1]) beam(b, x + s * 11, base, x + s * 3, base - 21, 4, 3 + s, { k: s < 0 ? 3 : 5 }); b.rect(x - 9, base - 9, 19, 5, TIMB[3]); b.rect(x - 9, base - 9, 19, 1, TIMB[6]); b.ellipse(x, base - 20, 12, 12, r[0]); b.ellipse(x, base - 20, 11, 11, (px, py) => { const d = Math.hypot(px + .5 - x, py + .5 - base + 20); return r[d > 9.4 ? (px > x ? 6 : 4) : d > 8.6 ? 2 : 4 + (vnoise(px / 3, py / 3, 4) > .66 ? 1 : 0)]; }); b.ellipse(x, base - 20, 2.6, 2.6, HUE.iron[1]); b.ellipse(x + .4, base - 20.4, 1.4, 1.4, HUE.iron[4]); b.path([x, base - 20, x + 8, base - 17, x + 8, base - 12], HUE.iron[3], 2); }

/* ---------- рудная жила ---------- */
MINEPAINT.vein = (b, r) => {
  const U = WORLD_UP, f = U - M1, hi = x => U - r.hi(clamp(x, r.x0, r.x1 - 1)); minedWall(b, r, 61, { lo: 1.5, dim: .28 });
  deepDrift(b, 305, f - 5, 62, 72, 62);
  lode(b, [[352, f - 14], [392, f - 34], [436, f - 42], [486, f - 66], [540, f - 78], [584, f - 104]], 21, 63); oreVein(b, [[206, f - 88], [246, f - 80], [292, f - 96], [350, f - 98], [402, f - 78]], 6, 64, { dim: .2 }); oreVein(b, [[470, f - 24], [520, f - 34], [560, f - 28]], 5, 65, { dim: .25 });
  pitDusk(b, r, { top: 24, side: 20, k: .5 });
  const VY = [[200, U - 654], [268, U - 658], [344, U - 671], [560, U - 651], [588, U - 648]], lid = cribwork(b, { x0: 200, x1: 588, y: VY, base: f, seed: 66, k: 4, posts: [[214, 67, { k: 3, sides: [1] }], [268, 68], [344, 69, { k: 5 }], [560, 71]], joints: [268, 344] });
  /* леса у жилы: до самородка дотянулись только с них */
  trestles(b, [[394, 1], [484, -1]], f - 35, f - 3, 72); deck(b, 384, 494, f - 48, 74, { t: 8 }); { const x = 438; for (const e of [0, 13]) b.rect(x + e, f - 66, 3, 62, (px, py) => TIMB[px === x + e + 2 ? 6 : px === x + e ? 2 : 4]); for (let y = f - 62; y < f - 6; y += 8) { b.rect(x + 2, y, 12, 2, TIMB[5]); b.rect(x + 2, y + 2, 12, 1, TIMB[0]); } } handrail(b, 456, 492, f - 53, 75, { h: 16 });
  pickAxe(b, 408, f - 53, -16); pail(b, 423, f - 53, { ore: 1 }); oreHeap(b, 474, f - 52, 20, 7, 76);
  /* колея и вагонетка под погрузкой */
  for (let x = 494; x < 590; x += 11) b.rect(x, f - 7, 7, 3, TIMB[(x / 11 & 1) + 3]); b.rect(492, f - 9, 100, 1, HUE.iron[5]); b.rect(492, f - 8, 100, 1, HUE.iron[2]); castSoft(b, 504, f - 38, f - 8, 10); cartTub(b, 528, f - 8, { ore: 77 }); b.rect(488, f - 15, 5, 10, TIMB[4]); b.rect(488, f - 15, 5, 1, TIMB[6]); b.path([493, f - 14, 499, f - 9], TIMB[3], 2);
  dirtFloor(b, 200, 574, () => M1, 78);
  oreHeap(b, 372, f - 4, 48, 18, 79); whetWheel(b, 252 + 116 - 86, f - 4); spade(b, 352, f - 5, 9); pickAxe(b, 508 - 22, f - 5, 12);
  hangLamp(b, 241, lid(241) + 1, 14); hangLamp(b, 376, lid(376) + 1, 20); hangLamp(b, 512, lid(512) + 1, 14);
};

/* ---------- тайник за стеной ---------- */
/* здесь прячется тот, кто устал работать. Гамак и хозяин — живые, их рисует жизнь палаты */
MINEPAINT.den = (b, r) => {
  const U = WORLD_UP, f = U - M1, hi = x => U - r.hi(clamp(x, r.x0, r.x1 - 1)); minedWall(b, r, 81, { lo: 1.7, dim: .22 }); pitDusk(b, r, { top: 14, side: 12, k: .4 });
  /* загородка между двумя стойками, зарубки: сколько дней не ходил на работу. Стойки распёрты под свод, на них и висит гамак */
  for (let x = 92; x < 151; x += 10) { const w = Math.min(9, 150 - x); b.rect(x, f - 64 + (hash2(x, 1, 82) * 4 | 0), w, 66, (px, py) => TIMB[clamp((px === x + w - 1 ? 0 : 2) + (vnoise(px / 3, py / 11, 83) > .62 ? 1 : 0) - (px === x ? -1 : 0) - (py > f - 24 ? 1 : 0), 0, 7)]); } for (const h of [55, 21]) { b.rect(91, f - h, 60, 4, TIMB[4]); b.rect(91, f - h, 60, 1, TIMB[6]); b.rect(91, f - h + 4, 60, 1, TIMB[0]); for (let x = 96; x < 151; x += 10) b.set(x, f - h + 2, HUE.iron[4]); }
  for (let i = 0; i < 4; i++) { const x = 97 + i * 13, y = f - 46; for (let j = 0; j < 4; j++) { b.rect(x + j * 2, y, 1, 8, hex('#1a100a')); b.rect(x + j * 2 + 1, y, 1, 8, TIMB[5]); } b.path([x - 1, y + 7, x + 8, y + 1], hex('#1a100a')); }
  for (const x of [88, 154]) { const y = Math.round(Math.max(hi(x - 4), hi(x), hi(x + 4))) + 3; b.rect(x - 7, y - 6, 14, 6, (px, py) => woodC(py === y - 6 ? 4 : 2)); upright(b, x, y, f - 2, 7, x, 4); }
  /* полка на косых подпорках: кувшин, кружка, сыр; колбасы висят прямо со свода; печурка с трубой */
  b.rect(158, f - 40, 25, 3, TIMB[4]); b.rect(158, f - 40, 25, 1, TIMB[6]); b.rect(158, f - 37, 25, 1, TIMB[0]); for (const x of [161, 178]) b.poly([x, f - 37, x + 3, f - 37, x + 3, f - 34, x + 1, f - 30, x, f - 30], TIMB[3]); urnArt(b, 163, f - 40, 8, 11, 3, { kind: 1 }); b.poly([168, f - 40, 168, f - 43, 171, f - 45, 176, f - 45, 176, f - 40], hex('#c9a35a')); b.rect(171, f - 45, 5, 1, hex('#f0dc9c')); b.rect(168, f - 41, 8, 1, hex('#96702f')); b.set(172, f - 43, hex('#96702f')); b.set(174, f - 42, hex('#96702f'));
  for (const [x, l] of [[161, 8], [168, 11], [175, 7]]) { const y = Math.round(hi(x)) - 1; b.rect(x, y, 1, 5, TIMB[5]); b.capsule(x, y + 6, 2, x + 1, y + 4 + l, 2, hex('#5c1e14')); b.capsule(x + .6, y + 6, .8, x + 1.4, y + 3 + l, .8, hex('#a34a2c')); }
  { const x = 74, m = HUE.iron; b.rect(x - 2, hi(x) - 4, 4, f - 24 - hi(x) + 4, (px, py) => m[px < x - 1 ? 1 : px > x ? 4 : 2]); b.rect(x - 3, f - 40, 6, 3, m[3]); b.poly([x - 9, f - 6, x - 10, f - 22, x - 6, f - 26, x + 6, f - 26, x + 10, f - 22, x + 9, f - 6], (px, py) => m[px < x - 5 ? 1 : px > x + 5 ? 4 : 2]); b.rect(x - 11, f - 27, 22, 2, m[4]); b.rect(x - 6, f - 19, 12, 9, m[0]); b.rect(x - 5, f - 18, 10, 7, hex('#c4501a')); b.rect(x - 4, f - 15, 8, 4, hex('#ffb048')); b.rect(x - 1, f - 13, 3, 2, hex('#ffe9a8')); for (const e of [-3, 0, 3]) b.rect(x + e, f - 19, 1, 9, m[1]); for (const e of [-8, 7]) b.rect(x + e, f - 6, 2, 4, m[2]); gleam(x, M1 + 18, 84, MINE.hot, .95, .26, .08); }
  dirtFloor(b, 60, 200, () => M1, 84);
  /* шкура под гамаком, бочонок с краном, сундучок вместо стола */
  { const y = f - 2, p = ramp('#1c1512 #33261f #4d3b2f #6a5444 #8a715d'); b.poly([96, y - 4, 104, y - 6, 140, y - 6, 150, y - 4, 146, y, 100, y], (px, py) => p[clamp(2 + (vnoise(px / 3, py, 85) > .5 ? 1 : 0) + (py < y - 4 ? 1 : 0) - (px < 102 ? 1 : 0), 0, 4)]); b.poly([146, y - 4, 156, y - 6, 159, y - 3, 152, y - 1], p[2]); b.set(156, y - 4, p[0]); }
  barrelArt(b, 170, f - 4, 17, 21, 86); b.rect(161, f - 12, 4, 2, MINE.copper[3]); b.rect(160, f - 14, 2, 3, MINE.copper[4]); { const x = 159; b.rect(x, f - 8, 5, 5, hex('#8d6c48')); b.rect(x, f - 8, 5, 1, hex('#f0e6c8')); b.rect(x - 2, f - 7, 2, 3, hex('#6f5236')); }
  /* сапоги стоят отдельно от хозяина */
  for (const [x, k] of [[134, 1], [141, 0]]) { const L = CLOTH.hide; b.rect(x, f - 13, 5, 9, L[1 + k]); b.rect(x + 4, f - 13, 1, 9, L[3 + k]); b.rect(x, f - 13, 5, 1, L[4]); b.rect(x, f - 6, 8, 3, L[1 + k]); b.rect(x + 5, f - 6, 3, 1, L[3 + k]); b.rect(x, f - 3, 8, 1, L[0]); }
  candles(b, 179, f - 40, 1, 87); gleam(172, M1 + 46, 84, MINE.lamp, .95, .2, .06); gleam(122, M1 + 34, 88, '#ffc98a', .8, 0, .03);
};

/* ---------- казарма ---------- */
/* ниша-спальня: ступенчатый свод, внутри две лежанки одна над другой. Кто спит — рисует жизнь палаты */
const BUNKS = []; /* [x, h, занята ли] — где лежанки */
function cotNiche(b, x, base, seed, o = {}) {
  const w = 74, h = 88, r = HUE.carve, tiers = [16, 50]; stepArch(b, x, base, w, h, seed, { t: 9, cut: 20, kw: 9, fill: (px, py, e) => { const u = (base - py) / h; return mix(r[e > -9 && px < x ? 0 : 1], MINE.deep, u > .7 ? .6 : u > .4 ? .35 : .15); } });
  for (const [i, q] of tiers.entries()) { const y = base - q, seedy = seed * 3 + i; b.rect(x - w / 2 + 2, y, w - 3, 4, (px, py) => TIMB[py === y ? 6 : py === y + 3 ? 1 : 4]); b.rect(x - w / 2 + 2, y + 4, w - 3, 3, r[0]);
    /* тюфяк, подушка, шкура складками; край свисает */
    const L = x - w / 2 + 5, W2 = w - 10, p = [ramp('#2a1a14 #45291d #663d29 #8a573a #ac7750'), ramp('#1f2624 #333f3a #4c5c53 #687a6c #8b9c88'), ramp('#2c1518 #4a2124 #6d3230 #92493f #b26b57')][(seed + i) % 3]; b.rect(L, y - 5, W2, 5, (px, py) => STRAW[clamp((py === y - 5 ? 4 : 2) + (vnoise(px / 2, py, seedy) > .6 ? 1 : 0), 0, 5)]); b.poly([L + 1, y - 5, L + 3, y - 10, L + 14, y - 10, L + 16, y - 5], hex('#9c9378')); b.rect(L + 3, y - 10, 11, 1, hex('#cfc7a8')); b.rect(L + 2, y - 6, 13, 1, hex('#6b6450'));
    if (!(o.empty || [])[i]) { BUNKS.push([x, WORLD_UP - y + 5, (seed + i) % 3]); } const lift = (o.empty || [])[i] ? 3 : 4; for (let px = L + 17; px < L + W2; px++) { const u = (px - L - 17) / (W2 - 17), top = y - 5 - lift - Math.sin(u * 5 + seedy) * 1.2, low = y + 5 + (vnoise(px / 5, 1, seedy) * 5 | 0); for (let py = Math.round(top); py < low; py++) { const f = Math.sin(px / 3.4 + (py - y) * .16 + seedy); b.set(px, py, p[clamp(2 + (f > .5 ? 1 : f < -.6 ? -1 : 0) + (py < top + 1 ? 2 : 0) - (py > low - 2 ? 2 : 0) + (py === y - 1 ? -1 : 0), 0, 4)]); } } }
  /* лесенка на второй ярус, сапоги внизу */
  { const X = x + 24; for (const e of [0, 9]) b.rect(X + e, base - 66, 2, 66, TIMB[e ? 5 : 3]); for (let y = base - 60; y < base - 4; y += 9) { b.rect(X + 1, y, 9, 2, TIMB[5]); b.rect(X + 1, y + 2, 9, 1, TIMB[0]); } } for (const q of [-24, -16]) { b.rect(x + q, base - 8, 4, 7, CLOTH.hide[2]); b.rect(x + q + 3, base - 8, 1, 6, CLOTH.hide[4]); b.rect(x + q, base - 2, 7, 2, CLOTH.hide[1]); b.rect(x + q, base - 8, 4, 1, CLOTH.hide[4]); }
}
/* очаг цвергов: зев под каменным челом, решётка, котёл на крюке. Огонь живой */
function dwarfHearth(b, x, base, seed) {
  const r = HUE.carve, c = MINE.copper, m = HUE.iron; b.rect(x - 34, base - 60, 68, 60, wash(r, 3, 17, 9, seed)); b.rect(x - 34, base - 60, 3, 60, r[1]); b.rect(x + 31, base - 60, 3, 60, r[5]); stepArch(b, x, base - 5, 44, 40, seed, { t: 7, kw: 7, fill: (px, py, e) => mix(hex('#3a160a'), hex('#0c0705'), clamp((base - py) / 44, 0, 1)) }); /* чело: лицо сводом, широкая дымовая грудь до потолка */
  b.poly([x - 38, base - 60, x + 38, base - 60, x + 24, base - 84, x + 20, base - 132, x - 20, base - 132, x - 24, base - 84], (px, py) => { const u = (px - x) / 30, row = (base - py) / 13 | 0, j = (base - py) % 13 === 0; return j ? r[1] : r[clamp((u < -.45 ? 2 : u > .5 ? 5 : 4) + (hash2((px + (row & 1) * 9) / 18 | 0, row, seed) > .62 ? 1 : 0) - ((px + (row & 1) * 9) % 18 === 0 ? 2 : 0), 0, 7)]; }); b.rect(x - 42, base - 65, 84, 7, r[5]); b.rect(x - 42, base - 65, 84, 1, r[7]); b.rect(x - 42, base - 59, 84, 1, r[0]); b.rect(x - 42, base - 65, 3, 7, r[3]); for (let i = 0; i < 82; i++) { const z = Math.abs(i % 12 - 6); b.set(x - 41 + i, base - 63 + z * .6, c[i % 12 > 6 ? 4 : 3]); }
  b.rect(x - 26, base - 5, 52, 5, (px, py) => r[py === base - 5 ? 6 : 3]); for (let i = 0; i < 7; i++) b.rect(x - 15 + i * 5, base - 10, 2, 5, m[i & 1 ? 3 : 2]); b.rect(x - 17, base - 11, 35, 2, m[3]);
}
/* бочка на боку в колыбели: днищем к нам, с медным краном */
function tunArt(b, x, base, R0, seed) { const w = TIMB, m = HUE.iron, c = MINE.copper, y = base - R0 - 5; for (const s of [-1, 1]) b.poly([x + s * (R0 + 2), base, x + s * (R0 - 3), base - 12, x + s * (R0 - 13), base - 4, x + s * (R0 - 13), base], w[s < 0 ? 3 : 5]); b.rect(x - R0 + 4, base - 5, R0 * 2 - 8, 5, w[3]); b.rect(x - R0 + 4, base - 5, R0 * 2 - 8, 1, w[5]); b.ellipse(x, y, R0 + 1, R0 + 1, w[0]); b.ellipse(x, y, R0, R0, (px, py) => { const dx = px + .5 - x, dy = py + .5 - y, d = Math.hypot(dx, dy) / R0; if (d > .93) return w[dx - dy > 0 ? 5 : 3]; if (d > .83) return m[dx - dy > R0 * .5 ? 4 : dx - dy > -R0 * .4 ? 3 : 2]; if (d > .78) return w[0]; const n = Math.floor((dx + R0) / 7); return w[clamp(((dx + R0) % 7 < 1 ? 1 : 4) + (hash2(n, seed, 1) > .6 ? 1 : 0) + (vnoise(px / 3, py / 13, seed) > .7 ? 1 : 0) - (dy < -R0 * .5 ? 1 : 0), 0, 7)]; }); b.rect(x - R0 * .74, y - 2, R0 * 1.48, 5, w[3]); b.rect(x - R0 * .74, y - 2, R0 * 1.48, 1, w[6]); b.rect(x - R0 * .74, y + 2, R0 * 1.48, 1, w[0]); hammerSign(b, x, y - R0 * .42, 1, c); b.rect(x - 2, y + R0 * .42, 5, 3, c[2]); b.rect(x - 1, y + R0 * .42 + 3, 3, 4, c[3]); b.rect(x + 1, y + R0 * .42 + 3, 1, 4, c[5]); b.rect(x - 4, y + R0 * .42 - 2, 9, 2, c[4]); }
/* стол на козлах: кружки, хлеб, кости для игры, светильник */
function longTable(b, x0, x1, base, seed) { const w = TIMB, y = base - 22; for (const x of [x0 + 9, x1 - 9]) { beam(b, x - 8, base, x + 5, y + 4, 4, x, { k: 3 }); beam(b, x + 8, base, x - 5, y + 4, 4, x + 1, { k: 4 }); } b.rect(x0 + 8, base - 11, x1 - x0 - 16, 3, w[3]); b.rect(x0 + 2, y - 3, x1 - x0 - 4, 3, w[6]); b.rect(x0 + 3, y - 4, x1 - x0 - 8, 1, w[5]); b.rect(x0, y, x1 - x0, 4, (x, py) => w[py === y ? 7 : py === y + 3 ? 1 : 4 + (vnoise(x / 11, 2, seed) > .6 ? 1 : 0)]); b.rect(x0 + 2, y + 4, x1 - x0 - 4, 2, w[0]);
  const mug = (x, foam) => { b.rect(x, y - 9, 6, 7, hex('#7c5a38')); b.rect(x, y - 7, 6, 1, HUE.iron[4]); b.rect(x + 5, y - 9, 1, 7, hex('#a98055')); b.rect(x + 6, y - 7, 2, 4, hex('#5a3d24')); if (foam) { b.rect(x - 1, y - 11, 7, 2, hex('#e8dcc0')); b.set(x + 1, y - 12, hex('#fff6dc')); } }; mug(x0 + 9, 1); mug(x0 + 21, 0); mug(x1 - 16, 1); b.ellipse(x1 - 26, y - 4, 7, 3, hex('#7a4c22')); b.ellipse(x1 - 25, y - 5, 5.6, 2, hex('#b8803c')); b.rect(x1 - 28, y - 6, 1, 2, hex('#5c3516')); for (const [q, e] of [[x0 + 33, 0], [x0 + 38, 1]]) { b.rect(q, y - 5 + e, 3, 3, IVORY[4]); b.set(q + 1, y - 4 + e, INK); } }
MINEPAINT.bunk = (b, r) => {
  const U = WORLD_UP, f = U - M2, c = f - 120, st = HUE.carve; BUNKS.length = 0; facedWall(b, 44, 588, f, c - 4, 101, { lo: 2, h: 24 }); zigBelt(b, 44, 588, f - 113, 13, 102, { lo: 3 });
  /* у входа и между нишами — гранёные столпы */
  dwarfHearth(b, 196, f, 103); for (const [x, e] of [[310, [0, 0]], [404, [1, 0]], [498, [0, 1]]]) cotNiche(b, x, f - 4, x, { empty: e }); for (const x of [262, 357, 451, 546]) facedPost(b, x, f - 2, 15, 112, x, { lo: 3, belts: [.8] });
  /* угол надсмотрщика: бочка, стол, доска на стене */
  tunArt(b, 88, f - 4, 25, 104); b.rect(118, f - 82, 40, 28, TIMB[2]); b.rect(118, f - 82, 40, 1, TIMB[6]); b.rect(120, f - 80, 36, 24, hex('#1c2122')); b.rect(120, f - 80, 36, 1, hex('#0c0f10')); for (let j = 0; j < 3; j++) for (let i = 0; i < (j === 2 ? 3 : 9); i++) if (hash2(i, j, 106) > .14) b.rect(123 + i * 3.4, f - 76 + j * 6, 2, 3, hex(j === 2 ? '#d8c9a0' : '#8f978f')); b.rect(118, f - 54, 40, 1, TIMB[0]); b.rect(136, f - 86, 3, 4, HUE.iron[3]);
  for (let i = 0; i < 4; i++) { const x = 66 + i * 11, y = f - 92; b.rect(x, y, 2, 3, HUE.iron[4]); if (i === 1) { b.ellipse(x + 1, y + 7, 5, 4, HUE.iron[3]); b.rect(x - 5, y + 8, 12, 2, HUE.iron[2]); b.rect(x + 1, y + 4, 3, 1, HUE.iron[5]); } else if (i === 2) { b.path([x + 1, y + 2, x - 2, y + 9, x + 1, y + 15, x + 4, y + 9, x + 1, y + 2], hex('#6b4a2a'), 2); b.path([x + 2, y + 15, x + 6, y + 21, x + 3, y + 25], hex('#8a6438')); } }
  corners(b, r, { top: 16, side: 14 }); floorTop(b, 44, 588, M2, 107, 7); longTable(b, 122, 172 - 14, f - 5, 108); for (const x of [116, 164]) { b.rect(x - 5, f - 12, 11, 3, TIMB[5]); b.rect(x - 5, f - 12, 11, 1, TIMB[6]); b.rect(x - 4, f - 9, 2, 5, TIMB[3]); b.rect(x + 3, f - 9, 2, 5, TIMB[4]); }
  hangLamp(b, 108, f - 106, 8); hangLamp(b, 357, f - 104, 12); hangLamp(b, 546, f - 104, 10); gleam(196, M2 + 20, 96, MINE.hot, .9, .26, .08);
};

/* ---------- затопленный забой ---------- */
const TIDEH = M4 + 66; /* докуда стояла вода: ниже камень тёмный и зелёный */
MINEPAINT.sump = (b, r) => {
  const U = WORLD_UP, f = U - M4, hi = x => U - r.hi(clamp(x, r.x0, r.x1 - 1)), wl = U - TIDEH, W = ramp('#0f1c1b #1a2e2b #2a463f #416358 #5f8373 #86a590'); minedWall(b, r, 111, { lo: 1.4, dim: .3 });
  deepDrift(b, 214, f - 5, 74, 74, 112, { lamp: 0, vx: -10, far: 2.4 }); oreVein(b, [[300, f - 82], [352, f - 70], [410, f - 86], [470, f - 74]], 8, 113, { r: MINE.gem, dim: .22 }); oreVein(b, [[78, f - 74], [118, f - 60], [160, f - 78]], 6, 114, { dim: .3 });
  /* покосившаяся крепь: одна рама упала */
  const SY = U - 128; cribwork(b, { x0: 252, x1: 590, y: SY, base: f, seed: 120, k: 3, posts: [[268, 116], [420, 119], [548, 121]], joints: [420] });
  /* рама у завала: прогон сорвало, одним концом он лежит на подбалке, другим ушёл в камни */
  frameSet(b, 164, f, () => SY + 10, 115, { k: 3 }); crossbar(b, 66, 190, x => SY + 4 + (166 - x) * .36, 10, 118, 3);
  /* след воды: зелень, ракушки, полосы, где она стояла */
  for (let y = Math.round(wl) - 3; y < f; y++) for (let x = r.x0 - 14; x < r.x1 + 16; x++) { const c = b.get(x, y); if (!c) continue; const e = y - wl - (vnoise(x / 17, 1, 121) - .5) * 5; if (e < 0) continue; const n = vnoise(x / 9, y / 13, 122), drip = Math.pow(vnoise(x / 3.2, 1, 123), 2) * 34 + vnoise(x / 11, 2, 123) * 9; b.set(x, y, mix(c, W[e < 1.4 ? 4 : e < drip ? (n > .6 ? 3 : 2) : n > .6 ? 1 : 0], e < 1.4 ? .72 : e < drip ? .5 - e / drip * .2 : .34)); } for (let y = 0; y < 3; y++) for (let x = r.x0 - 10; x < r.x1 + 12; x++) if (vnoise(x / 21, y, 124) > .42) { const Y = wl + 8 + y * 13 + (vnoise(x / 17, 1, 121) - .5) * 5, c = b.get(x, Y); if (c) b.set(x, Y, mix(c, W[4], .4)); }
  pitDusk(b, r, { top: 26, side: 22 });
  sumpPump(b, 346, f - 4);
  /* завал слева: под ним остались двое */
  for (const [x, y, w, h, s] of [[70, 0, 40, 34, 1], [96, 0, 34, 22, 2], [60, 20, 34, 26, 3], [120, 0, 22, 14, 4]]) boulderOf(b, x, f - 2 - y, w, h, 130 + s, { r: MINE.rock, moss: 0 });
  dirtFloor(b, 44, 590, () => M4, 125, { dep: 8 }); for (const [x, w] of [[156, 40], [286, 34], [438, 56], [520, 26]]) { b.ellipse(x, f - 4, w / 2, 2.6, hex('#0f1b1d')); b.ellipse(x, f - 4, w / 2 - 2, 1.8, hex('#22393a')); b.rect(x - w * .2, f - 5, w * .3, 1, hex('#5f8a86')); }
  for (let x = 420; x < 590; x += 14) if (hash2(x, 1, 126) > .2) b.rect(x, f - 7, 7, 3, TIMB[2 + (x & 1)]); for (let x = 420; x < 590; x++) if (vnoise(x / 9, 1, 127) > .28) { b.set(x, f - 9, MINE.copper[2]); b.set(x, f - 8, MINE.copper[0]); }
  { const q = new Buf(80, 56); cartTub(q, 40, 50, { ore: 0 }); q.map((c, x, y) => { const n = vnoise(x / 5, y / 4, 128); return n > .6 && y > 16 ? mix(c, W[n > .72 ? 4 : 3], .6) : mix(c, W[1], .24); }); b.blitRot(q, 486, f - 5, 40, 50, -7 * RAD); }
  druse(b, 304, f - 5, 5, 131, { L: [9, 22], a: -96 }); druse(b, 552, f - 6, 4, 132, { L: [8, 17], a: -80, sp: 40 }); gleam(304, M4 + 12, 66, MINE.teal, .7, .2, .02); gleam(552, M4 + 12, 54, MINE.teal, .6, .16, .02); hangLamp(b, 402, Math.round(hi(402)) + 14, 14, { kind: 1 });
};
/* водоотливная машина: медный цилиндр, коромысло живое, трубы уходят вверх и в пол */
const PUMP = { x: 346, h: 0 };
function sumpPump(b, x, base) {
  const c = MINE.copper, m = HUE.iron, r = HUE.carve; pipe(b, [x + 34, base, x + 34, base - 40, x + 52, base - 40, x + 52, base - 150], 8, 141); pipe(b, [x - 30, base - 8, x - 12, base - 8], 7, 142); b.rect(x - 28, base - 7, 80, 7, (px, py) => r[py === base - 7 ? 6 : px < x - 20 ? 2 : 4]); b.rect(x - 28, base - 1, 80, 1, r[0]);
  for (const [X, w, h] of [[x - 6, 26, 46], [x + 34, 15, 30]]) { b.rect(X - w / 2, base - 7 - h, w, h, (px, py) => { const u = (px - X + w / 2) / w, n = vnoise(px / 7, py / 7, 143) > .7; return n ? MINE.rust[u < .3 ? 0 : u < .8 ? 1 : 2] : c[u < .12 ? 0 : u < .34 ? 1 : u < .66 ? 2 : u < .86 ? 4 : 3]; }); for (const q of [0, h * .5 | 0, h - 4]) { b.rect(X - w / 2 - 2, base - 7 - h + q, w + 4, 4, m[2]); b.rect(X - w / 2 - 2, base - 7 - h + q, w + 4, 1, m[5]); for (let i = 0; i < w; i += 6) b.set(X - w / 2 + i, base - 5 - h + q, m[4]); } }
  hammerSign(b, x - 6, base - 34, 1, [c[0], c[0], c[0], c[0], c[1]]); b.ellipse(x + 11, base - 44, 5, 5, m[1]); b.ellipse(x + 11, base - 44, 4, 4, IVORY[4]); b.path([x + 11, base - 44, x + 8, base - 46], INK); /* стойка коромысла */
  beam(b, x + 14, base - 6, x + 14, base - 82, 7, 144, { k: 4 }); b.rect(x + 9, base - 86, 11, 9, m[2]); b.rect(x + 9, base - 86, 11, 1, m[5]);
}
