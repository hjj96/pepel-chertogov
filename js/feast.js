'use strict';
/* Дома, в которые входят. Дом стоит поперёк тропы длинной стороной к нам: внутри он нарисован в заднике, а передняя стена
   и ближний скат крыши — отдельным листом поверх героя. Вошёл — лист тает, вышел — снова глухая стена.
   Первый такой дом — утонувший чертог в Топи: здесь три дня пировали. На третий постучал гость с фонарём, его впустили, а следом вошла вода. */

/* ---------- общий приём ---------- */
/* {id, x0, x1, under(x) — ниже этой высоты ты внутри, face() → {cv, x, y}, near() — ближние столбы, видны только изнутри} */
const HOMES = []; const homeAt = x => HOMES.find(q => q.land === LAND.id && x > q.x0 - 3 && x < q.x1 + 3 && -P.y < q.under(x));
function stepHomes(dt) {
  const inn = homeAt(P.x);
  for (const q of HOMES) {
    if (q.land !== LAND.id) { q.k = 0; q.was = false; continue; }
    const to = inn === q && P.state !== 'gone' ? 1 : 0;
    if (to && !q.was) { q.was = true; q.enter?.(); }
    else if (!to && q.was) { q.was = false; q.leave?.(); }
    q.k = clamp((q.k || 0) + (to ? 1 : -1) * dt * 3.4, 0, 1);
    /* Щит касается выступающей стены на несколько кадров раньше, чем
       ступни пересекут порог. Свет в окне гаснет вместе со стеной,
       а разговор и прочие события по-прежнему ждут шага внутрь. */
    if (q.reveal && P.state !== 'gone') {
      const x = P.x + clamp(P.vx * .05, -7, 7);
      const d = Math.max(q.x0 - x, x - q.x1);
      const h = q.under(x) + P.y;
      q.k = Math.max(q.k, clamp(Math.min(q.reveal - d, h) / q.reveal, 0, 1));
    }
  }
}
function drawHomes(X, Y, w) { for (const q of HOMES) { if (q.land !== LAND.id || X(q.x0 - 60) > w || X(q.x1 + 60) < 0) continue; const k = smooth(q.k || 0); if (k > .01 && q.near) { const n = q.near(); g.globalAlpha = k; g.drawImage(n.cv, X(n.x), Y(n.y)); } if (k < .99) { const f = q.face(); g.globalAlpha = 1 - k; g.drawImage(f.cv, X(f.x), Y(f.y)); } g.globalAlpha = 1; } }

/* ---------- утонувший чертог ---------- */
const FEAST = { x0: 1342, x1: 1802, hole: [1556, 1612], wall: 60, loft: [1611, 1672, 72], table: [1398, 1552], cup: 1476, seat: 1738, k: 0 };
/* крыша выгнута, как днище перевёрнутой ладьи; дом осел правым краем, и вода поднялась ему по окна */
const feastRidge = x => { const u = clamp((x - FEAST.x0) / (FEAST.x1 - FEAST.x0), -.06, 1.06); return 106 + 34 * Math.sin((u * .86 + .1) * Math.PI) - 22 * u * Math.abs(u) + (vnoise(x / 23, 2, 921) - .5) * 1.6; };
/* пролом: рваная чаша от конька вниз. d — сколько ниже конька, k — запас по краям */
const holed = (x, k = 0) => x > FEAST.hole[0] - k && x < FEAST.hole[1] + k;
const torn = (x, d, D = 58, k = 0, sd = 922) => { const m = (FEAST.hole[0] + FEAST.hole[1]) / 2, hw = (FEAST.hole[1] - FEAST.hole[0]) / 2 + k, q = Math.max(0, d) / D, w = hw * Math.sqrt(Math.max(0, 1 - q * q)) + (vnoise(d / 3.4, x > m ? 1 : 5, sd) - .5) * 11 * Math.min(1, d / 5 + .1) + (vnoise(d / 1.3, x > m ? 3 : 7, sd) - .5) * 4; return d > -4 && q < 1 && Math.abs(x - m) < w; };
const HALLW = ramp('#0f0b09 #1c1511 #2b211a #3d3025 #524132 #6a5542 #857057 #a48f70'), SLIME = ramp('#141d14 #223020 #35492c #4d6539 #6c8049');
/* резной столб: пояс плетёнки, квадратная база и подушка под балкой */
function hallPost(b, x, y0, y1, w, seed, k = 0) {
  const r = HALLW, W2 = w / 2; for (let y = y1; y < y0; y++) for (let i = 0; i < w; i++) { const u = (i + .5) / w; b.set(x - W2 + i, y, r[clamp((u < .2 ? 2 : u < .72 ? 4 : 5) + k + (vnoise(i / 2.4, y / 13, seed) > .68 ? 1 : 0) - (vnoise(i / 2, y / 9, seed + 2) < .22 ? 1 : 0), 0, 7)]); }
  for (const [t, h, e] of [[y1, 6, 3], [y1 + 6, 3, 1], [y0 - 9, 9, 2]]) { b.rect(x - W2 - e, t, w + e * 2, h, (px, py) => r[clamp(3 + k + (px > x ? 1 : 0) - (py > t + h - 2 ? 1 : 0), 0, 7)]); b.rect(x - W2 - e, t, w + e * 2, 1, r[clamp(6 + k, 0, 7)]); b.rect(x - W2 - e, t + h - 1, w + e * 2, 1, r[1]); }
  /* плетёнка: две ленты огибают друг друга */ const n = Math.min(44, (y0 - y1) * .5), ty = y1 + 13; for (let j = 0; j < n; j++) for (const s of [0, Math.PI]) { const q = Math.sin(j / 3.6 + s) * (W2 - 2), on = Math.cos(j / 3.6 + s) > -.3; if (on) { b.set(Math.round(x + q), ty + j, r[clamp(7 + k, 0, 7)]); b.set(Math.round(x + q) + 1, ty + j, r[clamp(2 + k, 0, 7)]); } } b.rect(x - W2, ty - 1, w, 1, r[1]); b.rect(x - W2, ty + n | 0, w, 1, r[1]);
  /* тина до черты, где стояла вода */ for (let i = 0; i < w; i++) { const h = 14 + vnoise((x + i) / 3, 4, seed) * 7; for (let j = 0; j < h; j++) if (b.get(x - W2 + i, y0 - 1 - j)) b.set(x - W2 + i, y0 - 1 - j, SLIME[clamp((j > h - 2 ? 4 : 2) - (i < 2 ? 1 : 0) + (vnoise(i / 2, j / 3, seed) > .7 ? 1 : 0), 0, 4)]); }
}
/* бревенчатая стена: одно бревно — шесть строк, вниз темнее, у воды зелёная */
function logWall(b, x0, x1, y0, y1, seed, o = {}) {
  const r = o.r || HALLW, k = o.k ?? 0, H = o.log || 7; for (let y = y1; y < y0; y++) { const i = Math.floor((y0 - 1 - y) / H), v = (y0 - 1 - y) % H; for (let x = x0; x < x1; x++) { const n = vnoise(x / 17, i * 3.1, seed), m = vnoise(x / 41, i * 1.7, seed + 2); let c = [1, 2, 3, 4, 4, 5, 3][Math.min(6, v)] + k + (n > .7 ? 1 : n < .24 ? -1 : 0) - (m < .3 ? 1 : 0); if (hash2(x >> 2, i, seed + 3) > .965 && v > 1 && v < 5) c -= 2; b.set(x, y, r[clamp(c, 0, r.length - 1)]); } }
  if (o.slime !== 0) for (let x = x0; x < x1; x++) { const h = (o.slime || 15) + vnoise(x / 9, 5, seed) * 9 + vnoise(x / 2.6, 6, seed) * 3; for (let j = 0; j < h; j++) { const v = j % H; b.set(x, y0 - 1 - j, SLIME[clamp((j > h - 2 ? 3 : 1) + (v > 3 ? 1 : 0) - (v < 1 ? 1 : 0), 0, 4)]); } }
}
/* внутри: задняя стена, столбы, исподняя сторона крыши, пролом с небом */
function feastHouse(A, B, Y) {
  const U = WORLD_UP, { x0, x1, wall } = FEAST, r = HALLW, wl = U - 13, wt = U - wall, y9 = x => U - Math.round(feastRidge(x)) + 5;
  /* за домом ничего не видно: в проломе — только небо и дальние ряды */
  for (let x = x0; x < x1; x++) for (let y = y9(x); y < U + 20; y++) if (y > wt || !torn(x, y - y9(x), 50, 4, 931)) A.set(x, y, r[0]);
  /* крыша изнутри: стропила, между ними береста в копоти, чем выше, тем чернее */
  const purl = x => U - Math.round(60 + (feastRidge(x) - 60) * .52);
  for (let x = x0; x < x1; x++) for (let y = y9(x); y < wt; y++) { const d = y - y9(x); if (torn(x, d, 50, 4, 931)) continue; const u = (wt - y) / (wt - y9(x)), q = ((x - x0) % 23 + 23) % 23, raft = q < 6, n = vnoise(x / 6, y / 9, 924), lath = (wt - y) % 13 < 2, edge = torn(x, d - 2, 50, 7, 931); let c = raft ? [2, 4, 5, 4, 3, 1][q] : lath ? 3 : 1 + (n > .62 ? 1 : 0); c -= u > .82 ? 2 : u > .5 ? 1 : 0; if (edge) c = 5; B.set(x, y, r[clamp(c, 0, 7)]); }
  logWall(B, x0, x1, wl, wt, 925, { k: -1 });
  /* обвязка по верху стены и прогон под стропилами: столбы держат прогон, торцы поперечных балок лежат на обвязке */
  for (let x = x0; x < x1; x++) for (const [y, h] of [[wt - 3, 7], [purl(x), 5]]) { if (y < wt - 9 && torn(x, y - y9(x), 50, 5, 931)) continue; for (let j = 0; j < h; j++) B.set(x, y + j, r[clamp((j < 1 ? 5 : j > h - 2 ? 1 : 3) + (vnoise(x / 15, h, 926) > .66 ? 1 : 0), 0, 7)]); }
  for (let x = x0 + 38; x < x1 - 20; x += 76) { if (holed(x, 14)) continue; hallPost(B, x, U - 10, purl(x) + 4, 10, 930 + x, 0); B.rect(x - 7, wt - 12, 14, 11, r[2]); B.ellipse(x, wt - 6.5, 5.6, 5, RING[1]); B.ellipse(x + .4, wt - 7, 4.4, 3.8, RING[3]); B.ellipse(x + .8, wt - 7.4, 2.2, 1.8, RING[4]); B.set(x, wt - 7, RING[1]); }
  // Две фермы, между которыми провалилась крыша, и короткие
  // подкосы над остальными столбами. Сам пролом оставлен открытым.
  for(let x=x0+38;x<x1-20;x+=76){
    if(holed(x,14))continue;
    const y=purl(x);
    for(const s of [-1,1]){
      if(!holed(x+s*26,6))shoreKnee(B,x,y+3,s,21,r,x);
    }
    if(x===1532||x===1684){
      const a=x===1532?1551:1620;
      brace(B,x,y,a,y9(a)+5,7,x,{r});
      stanchion(B,a,y+2,y9(a)+3,7,x,{r});
      joist(B,a-5,a+6,y9(a)+4,5,x,{r});
      raftPin(B,a,y9(a)+6);
    }
  }
  /* щиты гостей, гобелен, рога: всё, что не всплыло */
  { const Pn = PAINT, L = [[1361, 0, 'red', 'bone'], [1576, 1, 'blue', 'ochre'], [1601, 3, 'ochre', 'black'], [1680, 4, 'bone', 'blue'], [1708, 5, 'red', 'black']]; for (const [x, i, a, c] of L) wallShield(B, x, U - 41, 9.4, Pn[a], Pn[c], 40 + i); } tapestry(B, 1476, U - 57, 42, 34, 941, { c: ramp('#1c2426 #2f3f40 #48605a #6c8474') }); tapestry(B, 1636, U - 57, 30, 30, 942, {});
  highSeat(B, FEAST.seat, U - 9); toppled(B, 1652, U - 6);
  /* полати у пролома: доски на двух балках, столб с подкосами до самого настила */
  { const [a, z, h] = FEAST.loft, y = U - h, w = HUE.wood, m = (a + z) >> 1; for (const x of [a + 5, z - 5]) { B.rect(x - 3, y + 3, 7, 7, w[2]); B.rect(x - 3, y + 3, 7, 1, w[5]); } B.rect(a, y, z - a, 4, (x, py) => w[py === y ? 6 : py > y + 2 ? 1 : (x - a) % 14 < 1 ? 1 : 4]); B.rect(m - 5, y + 4, 10, h - 10, (x) => w[x < m - 3 ? 2 : x < m + 2 ? 4 : 5]); for (const q of [-1, 1]) for (let i = 0; i <= 22; i++) for (let e = 0; e < 5; e++) B.set(m + q * (4 + i), y + 27 - i + e - 2, w[e < 1 ? 5 : e > 3 ? 1 : 3]); B.rect(m - 7, y + 4, 14, 4, w[5]); B.rect(m - 6, y + 26, 12, 4, w[2]); }
  /* Внутри вылом шире, чем в дёрне. Обе половины сломанной балки
     начинаются на целых стропилах. Щепа отходит от самой балки. */
  for (const [x, s, len] of [[x0 + 9 * 23 + 2, 1, 18], [x0 + 12 * 23 + 2, -1, 23]]) {
    const y = y9(x) + 6, end = x + s * len;
    B.path([x, y, end, y + 13], r[1], 6);
    B.path([x, y, end, y + 13], r[4], 4);
    B.line(x, y - 2, end, y + 11, r[6]);
    B.path([end - s * 10, y + 7, end - s * 3, y + 17], r[4], 3);
    B.line(end - s * 9, y + 7, end - s * 2, y + 17, r[5]);
    B.rect(x - 1, y - 1, 3, 3, r[1]); B.rect(x - 1, y - 1, 2, 1, HUE.iron[4]);
  }
  /* правый торец вывален: косые доски, за ними вода */
  for (const [x, s] of [[1786, -1], [1798, 1]]) { B.rect(x - 3, wt - 6, 7, wall + 4, (px, py) => r[clamp(px < x - 1 ? 2 : px < x + 2 ? 4 : 5, 0, 7)]); } B.path([1790, wt + 6, 1772, U - 8], r[3], 5); B.path([1791, wt + 5, 1773, U - 9], r[6]); B.path([1756, U - 7, 1796, U - 30], r[2], 5); B.path([1756, U - 9, 1796, U - 32], r[5]);
  /* порог и косяк у входа */
  B.rect(x0 - 2, wt - 4, 9, wall + 10, (px, py) => r[clamp(px < x0 ? 2 : px < x0 + 4 ? 4 : 6, 0, 7)]);
  const post = x0 - 32;
  stanchion(B, post, U + 7, wt - 4, 6, 947, { r });
  brace(B, post, wt + 14, post + 16, wt - 4, 4, 948, { r, k: -1 });
  joist(B, post - 6, x0 + 12, wt - 7, 6, 949, { r });
  for (const x of [post, x0 + 2]) {
    B.rect(x - 5, wt - 1, 11, 3, r[3]); B.rect(x - 5, wt - 1, 11, 1, r[5]);
    B.rect(x - 1, wt - 5, 3, 3, r[1]); B.rect(x - 1, wt - 5, 2, 1, HUE.iron[4]);
  }
  /* вода внутри чернее, в ней стоят столбы */
  const band = stillWater(x1 - x0, 34, -13, [{ b: Bshift(B, x0, x1), up: U, ax: -13, m: .5 }], { r: ramp('#070b0c #0b1213 #101a1b #172625 #203331 #2e4540 #44605a #6d8a7e'), seed: 951, k0: 5, k1: 2.6, shore: -13, span: 40, sq: 1.1 }); B.blit(band, x0, U - 13);
  sunkHearth(B, 1584, U - 3);
}
const Bshift = (B, x0, x1) => { const q = new Buf(x1 - x0, B.h); for (let y = 0; y < B.h; y++) q.d.set(B.d.subarray(y * B.w + x0, y * B.w + x1), y * q.w); return q; };
/* хозяйское место: резные столбы с головами, спинка, мокрая шкура */
function highSeat(b, x, base) {
  const r = HALLW, w = HUE.wood; b.rect(x - 15, base - 46, 30, 40, (px, py) => r[clamp(3 + ((px - x + 60) % 6 === 0 ? -2 : 0) + (vnoise(px / 4, py / 9, 961) > .66 ? 1 : 0), 0, 7)]); b.rect(x - 15, base - 46, 30, 2, r[6]); for (const s of [-1, 1]) { const X = x + s * 17; b.rect(X - 3, base - 58, 6, 58, (px) => r[px < X - 1 ? 3 : px < X + 2 ? 5 : 6]); b.ellipse(X, base - 61, 4.6, 5, r[5]); b.ellipse(X + .8, base - 62, 3, 3.4, r[6]); b.rect(X - 3, base - 62, 2, 2, r[0]); b.rect(X + 1, base - 62, 2, 2, r[0]); b.rect(X - 4, base - 55, 8, 2, r[1]); for (let j = 0; j < 5; j++) b.rect(X - 2, base - 50 + j * 9, 4, 2, r[2]); }
  b.rect(x - 16, base - 19, 32, 4, r[6]); b.rect(x - 16, base - 16, 32, 13, r[2]); const f = ramp('#2a2420 #4a4038 #6e6254 #94866f'); for (let i = -13; i < 14; i++) { const l = 15 + vnoise(i / 3, 1, 962) * 9; for (let j = 0; j < l; j++) b.set(x + i, base - 31 + j, f[clamp((j < 2 ? 3 : 2) - (Math.abs(i) > 10 ? 1 : 0) + (vnoise(i / 2.4, j / 4, 963) > .62 ? 1 : 0) - (j > l - 3 ? 1 : 0), 0, 3)]); }
  deadLamp(b, x + 1, base - 19); /* гость сидел здесь. Фонарь остался, огня в нём нет */
}
/* погасший фонарь: зелёная медь, пустое стекло с трещиной, внутри огарок. Стоит дном на y */
function deadLamp(b, x, y) {
  const I = ramp('#1d2a26 #34493f #4f6f5e #76977f #a9c4a6'), q = new Buf(19, 28), X = 9, B = 25; q.rect(X - 6, B - 2, 13, 2, I[1]); q.rect(X - 6, B - 2, 13, 1, I[3]); q.rect(X - 5, B - 14, 11, 12, hex('#0f1b1a')); q.poly([X - 1, B - 13, X + 4, B - 13, X, B - 3, X - 4, B - 3], hex('#1b3230')); q.rect(X - 4, B - 12, 2, 5, hex('#3f6560')); q.set(X - 4, B - 12, hex('#8fb8a8'));
  q.path([X + 4, B - 13, X + 2, B - 10, X + 4, B - 8, X + 1, B - 5], hex('#6f958a')); q.rect(X - 1, B - 6, 3, 4, hex('#cfc6a2')); q.rect(X + 1, B - 6, 1, 4, hex('#8f8764')); q.rect(X, B - 8, 1, 2, hex('#0a0f0e')); for (const [u, c] of [[-6, 2], [0, 1], [6, 3]]) q.rect(X + u, B - 14, 1, 12, I[c]);
  q.poly([X - 7, B - 14, X + 8, B - 14, X + 3, B - 19, X - 2, B - 19], (u, v) => I[clamp((u > X + 3 ? 1 : u > X - 3 ? 2 : 3) + (v < B - 17 ? 1 : 0), 0, 4)]); q.rect(X - 7, B - 14, 15, 1, I[0]); q.rect(X - 1, B - 21, 3, 2, I[3]); q.path([X - 3, B - 21, X - 3, B - 24, X, B - 25, X + 3, B - 24, X + 3, B - 21], I[2]); q.path([X + 5, B - 14, X + 7, B - 9, X + 6, B - 5], MIRE.moss[3]); q.path([X + 6, B - 14, X + 8, B - 10], MIRE.moss[5]); q.outline(hex('#0b0f0c')); b.blit(q, x - X, y - B);
}
/* второй стол опрокинут, по нему лежит рыбий скелет и пустая бочка */
function toppled(b, x, base) { const w = HUE.wood; b.poly([x - 34, base - 5, x + 26, base - 25, x + 30, base - 20, x - 30, base + 1], w[4]); b.path([x - 34, base - 5, x + 26, base - 25], w[7]); b.path([x - 30, base + 1, x + 30, base - 20], w[1]); for (const q of [-18, 12]) b.path([x + q, base - 6 - q * .33, x + q + 9, base + 6], w[3], 4); barrelDown && barrelDown(b, x + 30, base + 1); }
/* очаг под водой: кольцо камней, на цепи висит котёл */
function sunkHearth(b, x, base) { for (const [q, s] of [[-26, 13], [-14, 11], [0, 12], [13, 11], [25, 14]]) boulderOf(b, x + q, base + 2, s, s * .6, 970 + q, { moss: .5 }); }
/* стол, за которым сидят: рисуется поверх гостей */
const feastTable = () => made('feasttable', () => {
  const [a, z] = FEAST.table, W2 = z - a, b = new Buf(W2 + 20, 52), y = 18, w = HUE.wood, L = ramp('#5c584a #8b8670 #b8b298 #dad5bb'); for (const x of [16, 62, 108, W2 - 4]) { b.path([x - 7, 50, x + 3, y + 6], w[2], 5); b.path([x + 9, 50, x - 1, y + 6], w[3], 5); b.path([x + 9, 49, x - 1, y + 5], w[5]); } b.rect(12, y + 18, W2 - 4, 3, w[3]); b.rect(12, y + 18, W2 - 4, 1, w[5]);
  b.poly([12, y - 5, W2 + 8, y - 5, W2 + 12, y + 1, 8, y + 1], (px, py) => w[clamp(5 + (vnoise(px / 13, py / 2, 981) > .6 ? 1 : 0) - (py > y - 1 ? 0 : 1), 0, 7)]); b.rect(8, y + 1, W2 + 4, 5, (px, py) => w[py === y + 1 ? 7 : py > y + 4 ? 1 : 4]);
  /* скатерть сгнила, но свисает */ for (let i = 0; i < 74; i++) { const x = 38 + i, l = 8 + vnoise(i / 5, 2, 982) * 9 + (vnoise(i / 2, 3, 982) > .7 ? -5 : 0), f = Math.sin(i / 4.2); b.rect(x, y - 4, 1, 5, L[2]); for (let j = 0; j < l; j++) b.set(x, y + 1 + j, L[clamp(1 + (f > .3 ? 1 : 0) - (j > l - 3 ? 1 : 0), 0, 3)]); }
  /* миски, кубки, рыбий скелет, свечи */ const dish = (x, k) => { b.ellipse(x, y - 3, 7, 2.4, HUE.iron[k]); b.ellipse(x, y - 4, 5.6, 1.5, HUE.iron[1]); }; dish(24, 4); dish(92, 3); dish(138, 4); const I = IVORY; b.path([84, y - 5, 100, y - 5], I[3]); for (let i = 0; i < 5; i++) b.path([86 + i * 3, y - 7, 87 + i * 3, y - 3], I[2]); b.rect(100, y - 7, 4, 4, I[3]); b.set(102, y - 6, INK);
  for (const [x, h] of [[38, 6], [42, 9], [132, 9], [136, 6]]) { b.rect(x, y - 3 - h, 3, h, hex('#cfc6a4')); b.rect(x, y - 3 - h, 1, h, hex('#efe8ca')); b.rect(x - 1, y - 4, 5, 2, hex('#a89f7c')); } for (const x of [30, 152]) { b.rect(x, y - 11, 6, 8, w[4]); b.rect(x, y - 9, 6, 1, HUE.iron[4]); b.rect(x + 5, y - 11, 1, 8, w[6]); } b.outline(EDGE); return b.canvas();
});

/* ---------- лист фасада ---------- */
/* ближний скат: дёрн сползает к карнизу, местами видна береста; стена из брёвен по пояс в воде */
const feastFace = () => made('feastface', () => {
  const { x0, x1, wall } = FEAST, ox = x0 - 70, up = 190, W2 = x1 - x0 + 140, b = new Buf(W2, up + 60), X = x => Math.round(x) - ox, r = HALLW, M = MIRE.moss, S = HUE.soil, BK = ramp('#6d6a5a #a19d88 #cfccb6 #ebe8d4'), R = rng(990), eave = x => 41 + (feastRidge(x) - 118) * .3 + Math.sin(x / 47) * 1.2, L0 = u => lerp(x0 - 30, x0 - 13, u), L1 = u => lerp(x1 + 28, x1 + 10, u);
  logWall(b, X(x0) - 3, X(x1) + 3, up + 14, up - wall + 6, 991, { k: 0, slime: 13, log: 8 });
  /* столбы обвязки и окошки-продухи с заслонками */
  for (let x = x0 + 4; x < x1; x += 92) { b.rect(X(x) - 4, up - wall, 9, wall + 14, (px, py) => r[clamp((px < X(x) - 2 ? 2 : px < X(x) + 3 ? 4 : 6) - (py > up - 6 ? 1 : 0), 0, 7)]); b.rect(X(x) - 5, up - 20, 11, 3, r[2]); b.rect(X(x) - 5, up - 21, 11, 1, r[6]); }
  for (const x of [1396, 1488, 1672]) { b.rect(X(x) - 8, up - 33, 17, 13, r[1]); b.rect(X(x) - 6, up - 31, 13, 9, hex('#07090a')); b.rect(X(x) - 9, up - 34, 19, 2, r[6]); b.rect(X(x) - 9, up - 21, 19, 2, r[5]); b.rect(X(x) - 9, up - 19, 19, 1, r[1]); b.rect(X(x), up - 31, 1, 9, r[2]); }
  /* скат: рядами лежат куски дёрна, каждый ряд чуть нависает над следующим */
  for (let x = x0 - 30; x < x1 + 28; x++) {
    const top = up - Math.round(feastRidge(x)), low = up - Math.round(eave(x) - vnoise(x / 5, 4, 992) * 5 - vnoise(x / 17, 6, 992) * 4), H = low - top; for (let y = top; y < low; y++) {
      const d = y - top, u = d / H; if (x < L0(u) || x > L1(u) || torn(x, d, 60, 2)) continue; const e = low - y, q = d + Math.sin(x / 31) * 1.6 + vnoise(x / 9, 2, 1001) * 2, row = Math.floor(q / 10), f = q - row * 10, sod = Math.floor((x + (row & 1) * 13 + hash2(row, 1, 1002) * 9) / 25), sx = (x + (row & 1) * 13 + hash2(row, 1, 1002) * 9) % 25, tone = hash2(sod, row, 1003), n = vnoise(x / 13, d / 5, 995) * .6 + vnoise(x / 4, d / 2.4, 996) * .4, rd = vnoise(x / 15, d / 8, 997) > .76, bald = vnoise(x / 13, d / 10, 998) > .8 && u > .34;
      let t = M, k = 4.3 - u * 1.3 + (n > .62 ? 1 : n < .34 ? -1 : 0) + (tone > .7 ? .7 : tone < .24 ? -.8 : 0); if (rd) { t = MIRE.red; k -= .6; } if (f < 1.2) k += 1; if (f > 8.6) k -= 2; if (sx < 1.3 && f > 1.5) k -= 1; let c = t[clamp(Math.round(k), 0, t.length - 1)];
      if (d < 2) c = M[6]; else if (bald) c = f < 1.4 ? S[1] : BK[clamp((n > .55 ? 2 : 1) - (sx < 2 ? 1 : 0), 0, 3)]; if (e < 7) c = S[clamp(3 - (e < 2 ? 2 : 0) + (hash2(x >> 1, e, 997) > .7 ? 1 : 0), 0, 5)]; if (torn(x, d, 63, 5)) c = d > 3 ? S[clamp(3 + (n > .6 ? 1 : 0), 0, 5)] : c; b.set(X(x), y, c);
    }
    if (x < x0 - 13 || x > x1 + 10) continue; b.set(X(x), low, BK[2]); b.set(X(x), low + 1, BK[1]); for (let j = 0; j < 4; j++) b.set(X(x), low + 2 + j, r[[5, 4, 3, 0][j]]); if (hash2(x >> 2, 3, 999) > .7) for (let j = 0, l = 3 + hash2(x >> 2, 4, 999) * 11; j < l; j++) b.set(X(x), low + 6 + j, M[j < l * .5 ? 3 : 2]);
  }
  /* камни на скате держат дёрн */
  for (let x = x0 + 6; x < x1; x += R.range(40, 74)) if (!holed(x, 26)) boulderOf(b, X(x), up - eave(x) - 7, R.range(12, 19), R.range(6, 10), R.int(1, 900), { moss: .3 });
  /* трава по скату и по коньку */
  for (let i = 0; i < 760; i++) { const x = R.range(x0 - 24, x1 + 22), u = Math.pow(R(), 1.6), top = up - feastRidge(x), y = Math.round(lerp(top, up - eave(x) - 8, u)); if (x < L0(u) + 2 || x > L1(u) - 2 || torn(x, y - top, 62, 6)) continue; const l = R.range(3, 7) * (u < .05 ? 1.7 : 1), s = R.range(-.3, .5), c = R() < .2 ? REED[5] : M[clamp(Math.round(6.4 - u * 2.4 + R.range(-1, 1)), 2, 7)]; b.line(X(x), y, X(x) + s * l, y - l, c); }
  /* торцевые доски: от конька до карниза, наверху выгибаются в драконью шею */
  for (const [L, s] of [[L0, -1], [L1, 1]]) {
    const xr = s < 0 ? x0 - 30 : x1 + 28, xe = s < 0 ? x0 - 13 : x1 + 10, yr = up - feastRidge(xr), ye = up - eave(xe) + 5; for (let y = Math.round(yr) - 2; y < ye; y++) { const u = clamp((y - yr) / (ye - yr), 0, 1), x = X(L(u)), kn = (y - yr) % 9; for (let e = -3; e < 4; e++) b.set(x + e, y, r[clamp((e < -2 ? 2 : e < 1 ? 5 : e < 3 ? 6 : 3) - (Math.abs(e) < 2 && (kn + e * (kn > 4 ? 1 : -1) | 0) % 5 === 0 ? 2 : 0), 0, 7)]); }
    const P2 = wayOf([[X(xr) - s * 1, yr + 5], [X(xr) + s * 1, yr - 8], [X(xr) + s * 9, yr - 19], [X(xr) + s * 12, yr - 31]]); spar(b, P2, t => lerp(5, 4, t), (q, S2, l) => r[clamp(5 + (l > .3 ? 1 : l < -.3 ? -2 : 0), 0, 7)]); dragonFace(b, X(xr) + s * 14, yr - 34, s, .66, r, { mono: true, k: 5, eye: hex('#e8d08a') });
  }
  // Настоящий навес над крыльцом. Короткий скат примыкает
  // к боковой доске, на передней стойке видна опора прогона.
  const gate=X(x0-32),t=up-wall;
  stanchion(b,gate,up+16,t-3,8,950,{r});
  shoreKnee(b,gate,t,1,17,r,951);
  joist(b,gate-8,gate+29,t-6,7,952,{r});
  for(let i=-9;i<=25;i++){
    const y=t-10-rn((i+9)*.35),u=gate+i;
    b.rect(u,y,1,t-6-y,(_,v)=>r[(i+9)%7?3:1]);
    b.rect(u,y-3,1,7,(_,v)=>r[[6,5,4,3,3,2,1][v-y+3]]);
    b.rect(u,y-5,1,2,M[i%4?4:5]);
  }
  for(const a of [gate,gate+16])raftPin(b,a,t-3);
  joist(b,gate-6,gate+7,up-19,6,953,{r});
  // Под грузом мокрого дёрна венцы распирает. Их стягивают
  // вертикальные брусья, врубленные в открытые концы балок.
  for(let p=x0+4;p<x1-20;p+=92){
    const u=X(p),v=up-rn(eave(p));
    for(const s of [-1,1]){
      if(p===x0+4&&s<0)continue;
      brace(b,u,v+22,u+20*s,v+2,5,p,{r,k:0});
    }
    joist(b,u-10,u+11,v,6,p,{r});
    b.ellipse(u,v,6,6,r[1]);b.ellipse(u,v-1,5,5,r[4]);raftPin(b,u,v-1);
  }
  { const Pn = PAINT; for (const [x, a, c, i] of [[1436, 'red', 'bone', 1], [1528, 'blue', 'black', 2], [1622, 'ochre', 'red', 3], [1712, 'bone', 'blue', 4]]) wallShield(b, X(x), up - 25, 10, Pn[a], Pn[c], 60 + i); }
  calm(b); b.outline(rgb(9, 10, 8, 130)); FEAST.faceBuf = b; return { cv: b.canvas(), x: ox, y: -up };
});
/* то, что ближе героя, пока он внутри: столбы ближнего ряда */
const feastNear = () => made('feastnear', () => { const { x0, x1, wall } = FEAST, ox = x0 - 10, up = 150, b = new Buf(x1 - x0 + 20, up + 30); for (let x = x0 + 76; x < x1 - 40; x += 152) { if (holed(x, 20)) continue; hallPost(b, x - ox, up + 14, up - Math.round(Math.min(116, feastRidge(x) - 14)), 13, 960 + x, -2); } b.outline(rgb(6, 7, 6, 150)); return { cv: b.canvas(), x: ox, y: -up }; });
/* брёвна порога под водой: в передней кромке */
function feastSills(f) { }
HOMES.push({ id: 'feast', land: 'bog', x0: FEAST.x0, x1: FEAST.x1, under: x => feastRidge(x) - 26, face: feastFace, near: feastNear, enter: () => LAND.feastIn?.(), leave: () => { } });
