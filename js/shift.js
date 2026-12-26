'use strict';
/* Рудник: смена. Всё, что лежит, висит, ворчит и шутит между боями: глыбы под кайлом, друзы, таблички с запретами, находки,
   носки над очагом и доска смен. Соседи (Альвис, соня, белка) — в kinsfolk.js, враги — в brood.js. */

/* ---------- что ломается ---------- */
MAT.gem = { c: ramp('#64409a #9a72cc #d0b0f0 #f8f0ff'), hit: 'gemhit', snap: 'gemsnap', tap: 'gemtap' };
Object.assign(SFX, {
  gemhit: (v, p, a) => { a.o({ w: 'triangle', f: 1660, f2: 1640, d: .5, a: .002, v: .13 * v, pan: p }); a.o({ w: 'sine', f: 2490, f2: 2470, d: .7, a: .002, v: .09 * v, pan: p }); a.n({ type: 'highpass', f: 3600, d: .05, v: .16 * v, pan: p }); },
  gemtap: (v, p, a) => { a.o({ w: 'sine', f: 2900 + Math.random() * 900, d: .16, a: .001, v: .07 * v, pan: p }); },
  gemsnap: (v, p, a) => { a.n({ type: 'highpass', f: 2400, d: .16, v: .34 * v, pan: p }); for (let i = 0; i < 9; i++) { const f = [1319, 1568, 1976, 2349, 2637, 3136][Math.random() * 6 | 0]; a.o({ w: 'triangle', f, f2: f * .985, d: .22 + Math.random() * .5, a: .002, v: .075 * v, dl: i * .034 + Math.random() * .03, pan: p }); } },
});
/* глыба с жилой: по ней бьют рудокопы */
function oreBlock(b, x, y, seed) {
  const C = MINE.copper, R = rng(seed + 11); boulderOf(b, x, y, 45, 32, seed, { r: MINE.rock, moss: 0, n: 8, lift: .4 }); const h = i => 13 + Math.sin(i / 11 + seed) * 6 + (vnoise(i / 5, 1, seed) - .5) * 7;
  for (let i = -23; i < 23; i++) { const c = h(i), w = 4.4 + vnoise(i / 7, 2, seed) * 4; for (let j = -w | 0; j <= w; j++) { const px = x + i, py = Math.round(y - c + j); if (!b.get(px, py) || !b.get(px - 1, py) || !b.get(px + 1, py)) continue; const q = facet(px, py, 8, 6, seed + 2), k = 2.6 + q.id * 1.5 - q.u * 1.2 - q.v * 1.5 - (q.e < .1 ? 1.4 : 0); b.set(px, py, C[clamp(k | 0, 0, 4)]); } }
  for (let i = 0; i < 4; i++) { const u = R.range(-15, 15) | 0, v = Math.round(y - h(u)) + R.int(-2, 2); if (!b.get(x + u, v)) continue; b.rect(x + u, v, 2, 2, C[4]); b.set(x + u + 1, v, C[5]); b.set(x + u, v + 2, C[1]); }
}
/* друза на камне: звенит, когда бьёшь, и рассыпается */
const DRUSES = { violet: [() => MINE.violet, '#b48cf0'], teal: [() => MINE.gem, '#5fd8cc'], amber: [() => MINE.amber, '#ffb84a'] };
function clusterArt(b, x, y, seed, o) { const r = DRUSES[o.hue || 'violet'][0](); boulderOf(b, x, y, 37, 15, seed, { r: MINE.stone, moss: 0, n: 7 }); druse(b, x + 1, y - 9, 7, seed + 3, { r, L: [11, 27], sp: 58, w: 11 }); boulderOf(b, x - 13, y + 1, 13, 9, seed + 5, { r: MINE.stone, moss: 0 }); boulderOf(b, x + 14, y + 1, 11, 7, seed + 6, { r: MINE.stone, moss: 0 }); }
function geodeLight(p, x, y) { if (p.s !== 'ok') return; const c = DRUSES[p.hue || 'violet'][1], t = (G.t * .8 + p.i * .37) % 3.1; addLight(p.x, p.y - 20, 52, c, .62 + Math.sin(G.t * 1.3 + p.x) * .06, .2); if (t < .34) { const a = Math.sin(t / .34 * Math.PI), i = Math.floor((G.t * .8 + p.i * .37) / 3.1), X = x + Math.round((hash2(i, p.i, 4) - .5) * 24), Y = y - 14 - Math.round(hash2(i, p.i, 5) * 16), n = Math.round(a * 3); g.fillStyle = '#ffffff'; g.fillRect(X - n, Y, n * 2 + 1, 1); g.fillRect(X, Y - n, 1, n * 2 + 1); } }
/* завал в лазу: доски крест-накрест и валуны; в щели тянет теплом и храпом */
function plugArt(b, x, y, seed) {
  const r = MINE.rock, R = rng(seed); for (const [u, v, w, h, s] of [[-2, 0, 30, 24, 1], [9, 15, 22, 20, 2], [-9, 19, 22, 20, 3], [1, 33, 25, 21, 4], [-7, 46, 17, 14, 5], [10, 44, 17, 16, 6]]) boulderOf(b, x + u, y - v, w, h, seed + s, { r, moss: 0 }); for (const [u, v] of [[-5, 13], [6, 17], [-1, 31], [3, 42], [-8, 38]]) b.poly([x + u - 2, y - v, x + u, y - v - 3, x + u + 3, y - v - 1, x + u + 1, y - v + 2], hex('#0c0807'));
  const plank = (x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l * 3, ny = dx / l * 3; b.poly([x0 + nx, y0 + ny, x1 + nx, y1 + ny, x1 - nx, y1 - ny, x0 - nx, y0 - ny], (px, py) => TIMB[(px * dy - py * dx - x0 * dy + y0 * dx) / l > 1.4 ? 5 : (px * dy - py * dx - x0 * dy + y0 * dx) / l < -1.6 ? 2 : 4]); for (const u of [.09, .9]) { b.rect(lerp(x0, x1, u) - 1, lerp(y0, y1, u) - 1, 2, 2, HUE.iron[1]); b.set(lerp(x0, x1, u), lerp(y0, y1, u) - 1, HUE.iron[4]); } };
  plank(x - 16, y - 12, x + 15, y - 27); plank(x - 15, y - 41, x + 16, y - 33); void R;
}
function plugLight(p, x, y, dt) { if (p.s !== 'ok') return; const k = .5 + .5 * Math.sin(G.t * 1.5); g.globalAlpha = .4 + k * .4; g.fillStyle = '#ffa64a'; for (const [u, v] of [[-4, 14], [7, 18], [0, 32], [4, 43], [-7, 39]]) { g.fillRect(x + u - 1, y - v, 2, 1); g.fillRect(x + u, y - v + 1, 1, 1); } g.globalAlpha = 1; if (Math.random() < dt * 1.6) part(p.x + rnd(-6, 8), p.y - rnd(12, 44), rnd(4, 12), rnd(-10, 2), rnd(.8, 1.6), pick(C.dust), { g: -2, drag: 1, floor: false }); addLight(p.x + 4, p.y - 28, 34, '#ff9a48', .3 + k * .15, .1); }
Object.assign(KIND, {
  ore: { w: 48, h: 36, mat: 'stone', hp: 3, n: 13, box: 17, art: (b, x, y, s) => oreBlock(b, x, y, s) },
  geode: { w: 42, h: 40, mat: 'gem', hp: 2, n: 12, box: 13, art: clusterArt, live: geodeLight },
  plug: { w: 36, h: 62, mat: 'stone', hp: 4, n: 17, box: 13, art: (b, x, y, s) => plugArt(b, x, y, s), live: plugLight },
});

/* ---------- таблички ---------- */
/* цверги боятся проверок больше обвалов. Эмаль на медном листе, картинка для тех, кто не умеет читать */
const PICTO = {
  pestle: ['....kkkkkkk....', '....kkkkkkk....', '....kkkkkkk....', '...............', '..r...r...r....', '..r...r...r....', '..............z', '...........zzz.', '.kk........z...', 'kkkkkkkkkkkkk..', 'kkkkkkkkkkkkkk.'],
  king: ['.k....k....k...', '.kk..kkk..kk...', '.kkkkkkkkkkk...', '.kkkkkkkkkkk...', '...............', '...rr..rr..rr..', '...rr..rr..rr..', '...rr..rr..rr..', '...rr..rr..rr..', '...rr..rr..rr..'],
  dragon: ['.........zzz...', '...........z...', '......zz..z....', '.......z..zzz..', '......zz.......', '..kkkkkk.......', '.kkkkkkkkkk....', 'kkkkkkkkkkkkkk.', '.kwwwwwwwwwkkkk', '..k..k..k..k...', '...............'],
  nofly: ['....rrrrrr.....', '..rrr....rrr...', '.rr.wwk.www.r..', '.rrrwwkkwww.rr.', 'rr.rrwkkww...r.', 'r...rrkk.....r.', 'r..k.krrkk...r.', 'r..k.kkrrk.k.r.', '.r..k.kkrrk.rr.', '.rr...kk..rrr..', '..rrr....rrr...', '....rrrrrr.....'],
  songs: ['......b........', '..v...b....v...', '..v...b....v...', '..v.r.b.r..v...', '..v.r.b.r..v.r.', '..v.r.b.r..v.r.', '..v.r.b.r..v.r.', '..v.r.b.r..v.r.', '...............', '.kkkkkkkkkkkkk.'],
  drown: ['...............', '...kkk....kkk..', '..kkkkk..kkkkk.', '..kwkwk..kwkwk.', '..kkkkk..kkkkk.', 'bb..bbbb..bbbbb', '..bb....bb.....', '...............', 'bbbb..bbbb..bbb', '....bb....bb...'],
  sock: ['....rrrr.......', '....wwww.......', '....rrrr.......', '....wwww..kkk..', '....rrrr....k..', '....wwwww..k...', '....rrrrrrr....', '.....wwwwwww...', '......rrrrr..k.'],
};
const PICPAL = { k: hex('#2a2320'), r: hex('#a63a26'), w: hex('#c9bfa2'), z: hex('#5b6a78'), b: hex('#3f6f7c'), v: hex('#6f5a86') };
/* пластина висит чуть криво, эмаль пооббилась, по краю медь */
function placardArt(b, x, y, kind, seed = 1, lean = 0) {
  const P0 = Buf.art(PICTO[kind], PICPAL), w = 23, h = P0.h + 7, q = new Buf(w + 8, h + 10), c = MINE.copper, e = ramp('#8f8668 #b5ac8c #d3cbab #e8e2c6'), X = 4, Y = 7; q.path([X + w / 2 - 6, Y, X + w / 2, 1, X + w / 2 + 6, Y], HUE.iron[3]); q.rect(X + w / 2 - 1, 0, 2, 2, HUE.iron[5]);
  q.rect(X, Y, w, h, c[2]); q.rect(X, Y, w, 1, c[4]); q.rect(X + w - 1, Y, 1, h, c[3]); q.rect(X, Y + h - 1, w, 1, c[1]); q.rect(X + 1, Y + 1, w - 2, h - 2, (px, py) => e[clamp(2 + (px > X + w * .7 ? 1 : 0) - (py > Y + h - 4 ? 1 : 0) - (vnoise(px / 5, py / 4, seed) > .74 ? 1 : 0), 0, 3)]); q.blit(P0, X + 4, Y + 4);
  for (const [u, v] of [[1, 1], [w - 2, 1], [1, h - 2], [w - 2, h - 2]]) q.set(X + u, Y + v, HUE.iron[2]); for (let i = 0; i < 34; i++) { const u = hash2(i, seed, 6) * w | 0, v = hash2(i, seed, 7) * h | 0, d = Math.min(u, v, w - 1 - u, h - 1 - v); if (d < 3 && vnoise(u / 3, v / 3, seed + 2) > .5) q.rect(X + u, Y + v, 2, 1, c[d < 1 ? 1 : 2]); }
  q.outline(EDGE); b.blitRot(q, x, y - h - 5, X + w / 2, 1, lean * RAD);
}
/* та же пластина на столбике — там, где стены нет */
function plateStake(b, x, base, kind, seed) { const w = TIMB; b.rect(x - 2, base - 40, 5, 41, (px) => w[px < x - 1 ? 2 : px > x + 1 ? 5 : 4]); b.rect(x - 2, base - 41, 5, 1, w[6]); b.rect(x - 3, base - 1, 7, 2, MINE.rock[2]); placardArt(b, x, base - 14, kind, seed, 2); }
/* приколотить роспись поверх готовой палаты */
const addPaint = (id, f) => { const was = MINEPAINT[id]; MINEPAINT[id] = (b, r) => { was(b, r); f(b, h => WORLD_UP - h, r); }; };
addPaint('adit', (b, Y) => boardSign(b, 80, Y(M0) - 1));
addPaint('delve', (b, Y) => { plateStake(b, 664, Y(M4) - 3, 'drown', 3); plateStake(b, 1464, Y(M3) - 3, 'pestle', 5); });
addPaint('grot', (b, Y) => placardArt(b, 1538, Y(M2 + 40), 'songs', 7, -3));
addPaint('melt', (b, Y) => { placardArt(b, 2456, Y(M3 + 34), 'king', 9, 2); placardArt(b, 2457, Y(430 + 32), 'dragon', 11, -2); });
addPaint('fore', (b, Y) => plateStake(b, 2894, Y(M3) - 3, 'nofly', 13));
addPaint('bunk', (b, Y) => placardArt(b, 196, Y(M2 + 66), 'sock', 15, 2));
/* on — высота пола, h — от пола до картинки */
const MINESIGNS = [
  { x: 80, on: M0, h: 36, s: 'Рудник Брокка. Посторонним вход воспрещён. Своим тоже, если не их смена.' },
  { x: 664, on: M4, h: 42, s: 'За плотиной двое. Кричали три дня. Потом перестали. Теперь молчат громче.' },
  { x: 1464, on: M3, h: 42, s: 'Не спи под пестом. Не ешь под пестом. Не стой под пестом. Дварин, бывший проверяющий.' },
  { x: 1538, on: M2, h: 64, s: 'Камни поют одно и то же. Повтори за ними, и они расступятся.' },
  { x: 2456, on: M3, h: 58, s: 'Щекотать короля мехами строго три раза. После третьего отойти.' },
  { x: 2454, on: 430, h: 56, s: 'Фафнир. Спит с прошлой эпохи. Не будить вагонетками.' },
  { x: 2894, on: M3, h: 44, s: 'С мухами в кузню нельзя. С одной уже было. Брокк.' },
  { x: 196, on: M2, h: 92, s: 'Чей левый? Верните правый. Сразу четверо ищут.' },
  { x: 138, on: M2, h: 84, get s() { return G.taken.zero ? 'ДНЕЙ БЕЗ ОБВАЛА: 0. Кто читал вслух?' : 'ДНЕЙ БЕЗ ОБВАЛА: 3. Рекорд.'; } },
];

/* ---------- находки ---------- */
const VSC = { id: 'vsc', x0: 385, x1: 494, h: M1 + 53, wood: true };
const MINELOOT = {
  CHESTS: [{ id: 'mk1', x: 150, h: M4, loot: 'feet:miner' }, { id: 'mk2', x: 2134, h: M3, loot: 'draupnir' }],
  FINDS: [{ id: 'mf1', x: 456, h: M1 + 53, loot: 'pot', n: 3 }, { id: 'mf2', x: 72, h: M2, loot: 'cake', n: 2 }, { id: 'mf3', x: 1000, h: M4, loot: 'embers', n: 140 }, { id: 'mf4', x: 1476, h: M2, loot: 'oil', n: 2 }, { id: 'mf5', x: 2408, h: 430, loot: 'embers', n: 160 }, { id: 'mf6', x: 1902, h: M2 + 44, loot: 'embers', n: 120 }],
};
for (const k in MINELOOT) for (const q of MINELOOT[k]) LOOTIDS.push(q.id);
/* по мифу с золотого кольца Брокка каждую девятую ночь капают восемь таких же */
Object.assign(CHARMS, { draupnir: { name: 'Капля Драупнира', what: 'Каждый девятый удар подряд бьёт втрое сильнее. Промахнёшься или пропустишь — счёт сначала.', mod: { ninth: 1 } } }); MOD.ninth = MOD0.ninth = 0;

/* ---------- утварь ---------- */
const MINESTUFF = [
  /* штольня: глыба, по которой бьёт первый рудокоп */
  ['ore', 300, M0, { loot: 7 }], ['barrel', 244, M0], ['sack', 226, M0], ['bigcrate', 562, M0, { tag: 'ma' }], ['crate', 560, M0, { over: 'ma' }], ['tar', 1360, M0],
  /* раскоп, левые ярусы */
  ['barrel', 604, M0], ['jar', 716, M0], ['crate', 620, M2], ['barrel', 668, M2], ['urn', 752, M2],
  /* жила: двое бьют одну глыбу */
  ['ore', 372, M1, { loot: 7, z: 0 }], ['plug', 192, M1, { once: 'den' }], ['tar', 224, M1], ['sack', 324, M1], ['crate', 562, M1],
  /* казарма */
  ['jar', 262, M2], ['urn', 276, M2], ['crate', 357, M2], ['sack', 446, M2], ['barrel', 548, M2],
  /* забой под водой */
  ['bones', 206, M4], ['barrel', 392, M4], ['crate', 540, M4], ['bones', 446, M4],
  /* дно раскопа */
  ['ore', 846, M4, { loot: 7 }], ['tar', 752, M4], ['bones', 934, M4], ['crate', 962, M4],
  /* толчея */
  ['barrel', 1664, M3], ['jar', 1790, M3], ['crate', 1916, M3], ['bones', 1832, M3], ['barrel', 2084, M3], ['urn', 1508, M3],
  /* грот: за друзу берутся и кайлом, и мечом */
  ['geode', 2102, M2, { hue: 'violet', loot: 14 }], ['geode', 1790, M2, { hue: 'teal', loot: 10 }], ['geode', 2010, M2, { hue: 'amber', loot: 12 }], ['barrel', 1938, M2], ['sack', 1408, M2],
  /* галерея и плавильня */
  ['crate', 2348, 430], ['barrel', 2334, M3], ['tar', 2408, M3], ['sack', 2352, M3], ['crate', 2716, M3], ['barrel', 2842, M3],
  /* двор кузни */
  ['bowl', 2966, M3, { lit: 1, stone: 1, h: 26 }], ['bowl', 3064, M3, { lit: 1, stone: 1, h: 26 }],
];

/* ---------- носки над очагом ---------- */
const SOCKS = [[168, 0, 11], [178, 1, 12], [215, 2, 11], [225, 3, 12]], SOCKH = M2 + 57, sockArt = i => forged('sock' + i, () => {
  const b = new Buf(13, 15), P0 = [[hex('#8c2f22'), hex('#c9bc96')], [hex('#3f6153'), hex('#2a4238')], [hex('#b08a3c'), hex('#7c5c24')], [hex('#6b7078'), hex('#4b5058')]][i], d = c => mix(c, hex('#0c0807'), .34); for (let y = 0; y < 13; y++) { const leg = y < 8, x0 = leg ? 3 : 3 + (y > 11 ? 1 : 0), x1 = leg ? 7 : 11 - (y === 8 ? 2 : y === 12 ? 1 : 0); for (let x = x0; x <= x1; x++) { const c = P0[i === 0 ? (y >> 1) & 1 : i === 1 && (y === 1 || y === 2) || i === 3 && y > 9 ? 1 : 0]; b.set(x, y + 1, x === x0 ? d(c) : c); } }
  if (i === 2) { b.rect(5, 6, 3, 2, P0[1]); b.path([4, 5, 9, 9], hex('#3a2a12')); } if (i === 3) { b.set(10, 11, hex('#120d0b')); b.set(9, 12, hex('#120d0b')); } b.rect(4, 0, 2, 2, TIMB[5]); return b.outline(EDGE).canvas();
});
function drawSocks(X, Y, w) { for (const [x, i] of SOCKS) { const sx = X(x), sy = Y(-SOCKH); if (!onScreen(sx, w, 20)) continue; const c = sockArt(i), a = Math.sin(G.t * 1.4 + i * 1.9) * 1.5 + Math.sin(G.t * .53 + i) * .8; for (let y = 0; y < c.height; y += 2) g.drawImage(c, 0, y, c.width, 2, sx - 6 + Math.round(a * (y / c.height) ** 1.4), sy + y, c.width, 2); } }

/* ---------- доска смен ---------- */
/* прочёл рекорд вслух — рекорду конец */
const SLATE = { t: -1, k: 0, n: 0 };
function updSlate(dt) {
  const q = SLATE; if (G.taken.zero) { q.k = Math.min(1, q.k + dt * 3); return; } if (q.t < 0) { if (G.read && G.read.q === MINESIGNS[8] && G.read.t > 1.7) q.t = 0; return; } const was = q.t; q.t += dt; const at = s => was < s && q.t >= s;
  if (at(.1)) { snd('rumble', 150, .7); shake(1.4); } if (q.t > .3 && q.t < 2.2 && Math.random() < dt * 34) { const x = P.x + rnd(-70, 70); part(clamp(x, 70, 560), -M2 - rnd(96, 116), rnd(-6, 6), rnd(20, 60), rnd(.8, 1.4), pick(C.dust), { g: 260 }); }
  if (at(1)) { snd('crumble', P.x, 1.1); shake(3.6); kick(0, 4); } if (q.t > .9 && q.t < 1.9 && Math.random() < dt * 9) G.bits.push({ buf: chipOf(q.n++), flip: false, x: clamp(P.x + (Math.random() < .5 ? -1 : 1) * rnd(24, 70), 66, 566), y: -M2 - 112, vx: rnd(-10, 10), vy: rnd(0, 60), a: 0, va: rnd(-7, 7), t: 0, life: 9, prop: 'stone', flat: 0, r: 4 });
  if (at(2.5)) { G.taken.zero = 1; q.k = 0; snd('page', 138); for (let i = 0; i < 12; i++) part(134 + rnd(-8, 8), -M2 - 63, rnd(-14, 14), rnd(-10, 14), rnd(.5, 1), hex('#d8d8cc'), { g: 40, drag: 2, floor: false }); saveGame(); } if (at(2.5)) later(.7, () => FX.text(138, -M2 - 96, 'Уже ноль', C.dust[3] || C.dust[2]));
}
const chipOf = i => { const b = new Buf(13, 11), s = 30 + i % 6; boulderOf(b, 6, 9, 5 + i % 3 * 2, 5 + i % 2 * 2, s, { r: MINE.rock, moss: 0 }); return b.outline(EDGE); };
function drawSlate(X, Y, w) { const q = SLATE, x = X(118), y = Y(-M2) - 82; if (!G.taken.zero || !onScreen(x, w, 60)) return; g.fillStyle = '#1c2122'; g.fillRect(x + 4, y + 17, 22, 7); g.globalAlpha = .34; g.fillStyle = '#8f978f'; g.fillRect(x + 5, y + 20, 13, 1); g.fillRect(x + 7, y + 18, 9, 1); g.globalAlpha = q.k; g.fillStyle = '#efe4bc'; const n = 2; for (const [a, b, c, d] of [[21, 17, 3, 1], [21, 23, 3, 1], [20, 18, 1, 5], [24, 18, 1, 5]]) g.fillRect(x + a + n, y + b, c, d); g.globalAlpha = 1; }

/* ---------- всё вместе ---------- */
const mineTables = () => ({ CHESTS: MINELOOT.CHESTS, FINDS: MINELOOT.FINDS, SIGNS: MINESIGNS, PLACES: MINESTUFF.map(([k, x, on, o], i) => [k, x, { seed: 60 + i, on, ...o }]), RATS: [[250, M1], [590, M2], [700, M4], [2060, M3], [2300, M3], [2600, 430]].filter(r => r[0] < 2480), MISTS: [[600, 1360, M4 + 2, 34, .3, 6, 70], [70, 560, M4 + 3, 26, .3, -4, 60], [1520, 2180, M2 + 2, 22, .2, 4, 80]] });
/* завал в лазу разобран — путь к лежебоке открыт. Пока цел, из щелей слышно храп */
function updPlug() { if (G.taken.den) return; const p = (G.props || []).find(q => q.once === 'den'); if (!p || p.s === 'ok') return; G.taken.den = 1; const w = wallBy('den'); if (w) w.off = true; refence(); snd('rubble', 192, 1.1); FX.dust(192, 18, 22, 70, -M1); shake(3); later(.5, () => FX.text(178, -M1 - 74, 'За камнями кто-то храпит', C.gold[2])); saveGame(); }
function updShift(dt) { updSlate(dt); updPlug(); }
