'use strict';
/* Руны Рунного короля: как они пишутся, его голос и всё, что рождается из света — серпы, шипы, град копий, стрелы, цепь, зёрна, столпы.
   Правило: каждая руна означает свой удар. Прочёл руну — знаешь, что будет. */

/* ---------- одиннадцать рун ---------- */
const KRN = {
  sword: { s: 'меч', arm: 'rksword', l: [[0, 1, 0, -1], [-.72, -.3, 0, -1, .72, -.3]] },
  spear: { s: 'копьё', arm: 'rkspear', l: [[.5, -1, -.45, -.25, .45, .25, -.5, 1]] },
  maul: { s: 'молот', arm: 'rkmaul', l: [[-.45, 1, -.45, -1], [-.45, -.55, .55, 0, -.45, .55]] },
  road: { s: 'серп', arm: 'rksword', l: [[-.5, 1, -.5, -1, .45, -.52, -.5, -.02, .55, 1]] },
  bow: { s: 'лук', arm: 'rkbow', l: [[.5, -.5, 0, -1, 0, 1, -.5, .5]] },
  need: { s: 'цепь', arm: 'rksword', l: [[0, -1, 0, 1], [-.62, -.42, .62, .36]] },
  ice: { s: 'лёд', arm: 'rksword', l: [[0, -1, 0, 1], [-.42, -1, .42, -1], [-.42, 1, .42, 1]] },
  hail: { s: 'град', arm: 'rkspear', l: [[-.6, 1, -.6, -1], [.6, 1, .6, -1], [-.6, -.36, .6, .36]] },
  seed: { s: 'зёрна', arm: null, l: [[0, -.86, .72, 0, 0, .86, -.72, 0, 0, -.86]] },
  ward: { s: 'круг', arm: null, l: [[-.66, 1, .52, -.3, 0, -.98, -.52, -.3, .66, 1]] },
  dawn: { s: 'рассвет', arm: null, l: [[-.8, 1, -.8, -1, .8, 1, .8, -1, -.8, 1]] },
};
for (const k in KRN) { const q = KRN[k]; q.len = 0; q.seg = []; for (const l of q.l) for (let i = 0; i + 3 < l.length; i += 2) { const d = Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1]); q.seg.push([l[i], l[i + 1], l[i + 2], l[i + 3], q.len, d]); q.len += d; } }
/* где сейчас перо: u — доля написанного */
function krTip(k, u) { const q = KRN[k], d = clamp(u, 0, 1) * q.len, a = q.seg.find(a => d <= a[4] + a[5] + 1e-6) || q.seg[q.seg.length - 1], v = clamp((d - a[4]) / a[5], 0, 1); return [lerp(a[0], a[2], v), lerp(a[1], a[3], v)]; }
const KRTONE = [[KLIT[0], KLIT[0], KLIT[1]], [KLIT[0], KLIT[2], KLIT[4]], [KLIT[1], KLIT[3], KLIT[5]], [hex('#6b341d'), hex('#ffb133'), hex('#fff3b3')]];
/* чертит руну в буфер: s — половина высоты, u — сколько уже написано */
function krInk(b, k, x, y, s, u = 1, lv = 1, fat = 2) {
  const q = KRN[k], d = u * q.len, L = [], c = KRTONE[lv]; for (const a of q.seg) { if (a[4] >= d) break; const v = Math.min(1, (d - a[4]) / a[5]); L.push([x + a[0] * s, y + a[1] * s, x + lerp(a[0], a[2], v) * s, y + lerp(a[1], a[3], v) * s]); }
  if (fat > 1) for (const l of L) b.path(l, c[0], fat + 2); for (const l of L) b.path(l, c[1], fat); if (fat > 1) for (const l of L) b.path(l, c[2], Math.max(1, fat - 1));
}
const _krArt = new Map();
function krArt(k, s, lv = 1, fat = 2) { const key = k + s + '|' + lv + fat; let c = _krArt.get(key); if (!c) { const n = Math.ceil(s) * 2 + 9, b = new Buf(n, n); krInk(b, k, n / 2 - .5, n / 2 - .5, s, 1, lv, fat); _krArt.set(key, c = b.canvas()); } return c; }
const krPut = (k, x, y, s, lv, fat) => { const c = krArt(k, s, lv, fat); g.drawImage(c, farX(x - c.width / 2), farY(y - c.height / 2)); };
const KCSS = KLIT.map(c => css(c)), krHalo = (x, y, r, a, c = '#8a4cf0') => { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.drawImage(lightSprite(r, c), farX(x) - r, farY(y) - r); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
const krSpark = (x, y, vx, vy, t, o = {}) => part(x, y, vx, vy, t, KLIT[pick([2, 3, 3, 4])], { g: 40, glow: true, floor: false, ...o });

/* ---------- голос короля ---------- */
/* строка проступает по буквам над боем; коротким словам — крупный шаг */
const KSAY = { s: '', t: 99, dur: 0, big: false, L: null };
function kingSays(s, dur = 0, big = false) { Object.assign(KSAY, { s, t: 0, dur: dur || 1.5 + s.length * .062, big, L: null, syl: 0 }); }
function stepSay(dt) { const q = KSAY; if (q.t > q.dur) return; q.t += dt; const n = q.s.length / (q.big ? 16 : 30); if (q.t < n && (q.syl -= dt) < 0) { q.syl = rnd(.13, .21); snd('kingSyl', undefined, q.big ? 1.2 : .7); } }
function drawSay(w) {
  const q = KSAY; if (q.t >= q.dur || !q.s) return; const z = q.big ? 2 : 1, max = Math.floor((Math.min(V.w, 420) - 36) / z); if (!q.L || q.w !== max) { q.L = wrapText(q.s, max); q.w = max; } const a = clamp(Math.min(q.t * 5, (q.dur - q.t) * 2.4), 0, 1), lh = 14 * z, y0 = Math.max(V.land ? 40 : 96, V.gy - (V.land ? 122 : 196)) - (q.L.length - 1) * lh / 2; let n = q.t * (q.big ? 16 : 30);
  const wide = Math.max(...q.L.map(textWidth)) * z / 2 + 26, H = q.L.length * lh; for (let i = 0; i < 4; i++) { g.globalAlpha = a * .17; g.fillStyle = '#060309'; const e = i * 9; g.fillRect(Math.round(V.w / 2 - wide + e), y0 - 7 + i, Math.round(wide * 2 - e * 2), H + 9 - i * 2); }
  for (const [i, s] of q.L.entries()) { const m = clamp(Math.floor(n), 0, s.length); n -= s.length; if (m <= 0) break; const c = textSprite(s, KLIT[4], KG.robe[0]), cut = m >= s.length ? c.width : textWidth(s.slice(0, m)) + 1, x = Math.round(V.w / 2 - (c.width - 2) * z / 2), y = y0 + i * lh; g.globalAlpha = a; g.drawImage(c, 0, 0, cut, c.height, x, y, cut * z, c.height * z); }
  g.globalAlpha = 1;
}

/* ---------- всё, что живёт отдельно от короля ---------- */
const KFX = { k: null, wave: [], quake: [], hail: [], arr: [], mine: [], pil: [], ghost: [], pulse: [], shard: [], chain: null };
function clearKing() { for (const n of ['wave', 'quake', 'hail', 'arr', 'mine', 'pil', 'ghost', 'pulse', 'shard']) KFX[n].length = 0; KFX.chain = null; }
/* удар светом: общий для всего, что летит от короля */
const krHit = (o) => strikePlayer({ stam: 34, push: 130, src: undefined, ...o });
/* свет разлетается стеклом */
function krGlass(x, y, n = 16, v = 120, c) { for (let i = 0; i < n; i++) { const a = rnd(TAU), z = rnd(.25, 1) * v; part(x + rnd(-5, 5), y + rnd(-8, 8), Math.cos(a) * z, Math.sin(a) * z - 30, rnd(.3, .8), c || KLIT[pick([1, 2, 3, 4, 5])], { g: 260, glow: true, floor: true, s: Math.random() < .4 ? 2 : 1 }); } }

/* серп: встаёт с клинка и идёт через зал. Щит держит, отбитый летит обратно золотым, золотая волна героя его гасит */
function castWave(f, k = 1, v = 262) { const x = f.x + f.face * 40; KFX.wave.push({ x, y: f.y, dir: f.face, t: 0, k, v, b: new Buf(46, 84), cv: document.createElement('canvas') }); snd('kingWave', x, k); lamp(x, f.y - 26, 120, '#a878ff', .26); shake(1.6); }
const KWAVET = 1.5, KWPAL = [5, 4, 3, 2, 0].map(i => KLIT[i]), KWGOLD = ['#fffdf0', '#fff0b4', '#ffd560', '#f0962c', '#a8481a'].map(hex);
/* копьё неба */
function castHail(x, T = .92, big = 1) { x = clamp(x, ARENA.x0 + 8, ARENA.x1 - 8); KFX.hail.push({ x, t: 0, T, big, s: 0 }); snd('runeSet', x, .3); }
function castArrow(f, big) {
  const x = f.x + f.face * 30, y = f.y - 46, tx = P.x + P.vx * .12, ty = P.y - 23, d = Math.max(30, Math.abs(tx - x)), v = big ? 430 : 372, T = d / v; KFX.arr.push({ x, y, vx: f.face * v, vy: clamp((ty - y) / T, -120, 150), t: 0, big }); snd('kingArrow', x, big ? 1.1 : .75); lamp(x, y, big ? 96 : 60, '#b98cff', .14); krGlass(x, y, big ? 9 : 4, 60);
}
function castQuake(x, dir, k = 1) { KFX.quake.push({ x, dir, t: 0, k, v: 196 }); }
function castSeed(x, wait = .8) { x = clamp(x, ARENA.x0 + 12, ARENA.x1 - 12); KFX.mine.push({ x, t: -wait, on: 0, boom: 0 }); }
/* столпы: тёмные полосы пола, которые вот-вот вспыхнут. Между ними — спасение */
function castPillars(off, T, w = 31, gap = 27) { const P1 = w + gap; for (let x = ARENA.x0 - P1 + off; x < ARENA.x1 + P1; x += P1) { const a = clamp(x, ARENA.x0 - 10, ARENA.x1 + 10), z = clamp(x + w, ARENA.x0 - 10, ARENA.x1 + 10); if (z - a > 8) KFX.pil.push({ a, z, t: 0, T, hit: false, s: Math.random() * 9 }); } snd('pillarWarn', undefined, .8); }
/* след короля: миг, застывший в воздухе */
function krGhost(f, T = .4, a = .7, c = '#7a48e0') { if (!f.cv) return; const q = document.createElement('canvas'); q.width = f.cv.width; q.height = f.cv.height; const z = q.getContext('2d'); z.drawImage(f.cv, 0, 0); z.globalCompositeOperation = 'source-atop'; z.globalAlpha = .82; z.fillStyle = c; z.fillRect(0, 0, q.width, q.height); KFX.ghost.push({ cv: q, x: f.x, y: f.y, f: f.face, rx: f.rx ?? f.ox, ry: f.ry ?? f.oy, t: 0, T, a }); }
function castPulse(x, y, R = 66, o = {}) { KFX.pulse.push({ x, y, t: 0, T: .42, R, ...o }); snd('kingPulse', x, 1); shake(3); kick(0, 3); lamp(x, y - 10, 110, '#a878ff', .14); FX.dust(x, 14, 24, 90); }
/* осколки сорванной руны: каждая черта летит отдельно */
function shatterRune(k, x, y, s) { for (const a of KRN[k].seg) for (let i = 0; i < 3; i++) { const u = (i + .5) / 3, dx = lerp(a[0], a[2], u) * s, dy = lerp(a[1], a[3], u) * s, m = Math.atan2(a[3] - a[1], a[2] - a[0]); KFX.shard.push({ x: x + dx, y: y + dy, vx: dx * rnd(5, 11) + rnd(-30, 30), vy: dy * rnd(4, 9) - rnd(20, 90), a: m, va: rnd(-14, 14), l: a[5] * s / 3, t: 0, T: rnd(.5, .95) }); } krGlass(x, y, 22, 150); FX.ring(x, y, 40, '#e6ccff', .26); lamp(x, y, 130, '#b98cff', .24); }

/* цепь рун: летит от ладони, хватает и тянет */
function castChain(f) { const F = f.face; KFX.chain = { f, dir: F, x0: f.x + F * 24, y: f.y - 38, len: 0, t: 0, s: 'fly', max: 190 }; snd('kingChain', f.x, 1); }

function stepKFX(dt) {
  const K = KFX.k, Q = KFX, hitK = (o) => { if (K && !K.dead && foeAlive(K)) { K.hurt({ dir: o.dir, heavy: true, w: 2.1, cut: 80, ...o }); FX.gash(K.x, K.y - 30, o.dir, 80, K.gore, 2); impact(K.x, K.y - 32, o.dir, 80, 1.8); G.jit = K; snd('hitHard', K.x); buzz('hard'); } };
  for (const q of Q.wave) {
    q.t += dt; q.x += q.dir * q.v * (q.back ? 1.5 : 1) * dt; if (Math.random() < dt * 60) krSpark(q.x - q.dir * rnd(0, 10), q.y - rnd(0, 48 * q.k), -q.dir * rnd(10, 60), rnd(-30, 20), rnd(.25, .6), q.back ? {} : {});
    if (!q.back && !q.hit && Math.abs(q.x - P.x) < Math.max(12, bladeOut({ x: q.x, y: P.y - 24, vx: q.dir })) && P.y > q.y - 60) { const it = { x: q.x, y: P.y - 26, vx: q.dir * q.v }, r = krHit({ dmg: Math.round(44 * q.k), stam: 40, push: 160, x: q.x - q.dir * 30, parry: true, it, cut: 80 }); if (r === 'parry') { q.back = true; q.dir *= -1; q.t = .1; q.gold = 1; snd('dawnWave', q.x, .8); } else if (r !== 'none' && r !== 'dodge') { q.gone = true; krGlass(q.x, q.y - 26, 16, 130); } else if (r === 'dodge') q.hit = true; }
    if (q.back && K && Math.abs(q.x - K.x) < 16) { q.gone = true; hitK({ dmg: 92, poise: 62, dir: q.dir }); FX.text(K.x, K.y - 84, 'Своим же серпом!', C.gold[2]); K.stung?.(); }
    if (!q.back) for (const d of DAWNS) if (!d.gone && d.dir !== q.dir && Math.abs(d.x - q.x) < 26) { d.gone = q.gone = true; const x = (d.x + q.x) / 2; FX.ring(x, q.y - 26, 92, '#ffe9b0', .4); FX.ring(x, q.y - 26, 60, '#d2abff', .5); snd('parry', x, 1); snd('boom', x, .6); shake(6); kick(0, 5); freeze(.1); G.slow = Math.max(G.slow, .35); lamp(x, q.y - 26, 160, '#c8a48c', .34); krGlass(x, q.y - 26, 20, 190); for (let i = 0; i < 20; i++) part(x, q.y - rnd(4, 50), rnd(-190, 190), rnd(-120, 40), rnd(.3, .9), DAWNC[pick([1, 2, 3])], { g: 160, glow: true, floor: true }); if (!G.seen.clash) { G.seen.clash = 1; FX.text(x, q.y - 78, 'Свет о свет!', C.gold[2]); } }
    if (q.x < ARENA.x0 - 20 || q.x > ARENA.x1 + 20) q.gone = true;
  } Q.wave = Q.wave.filter(q => !q.gone && q.t < KWAVET);
  for (const q of Q.quake) { q.t += dt; const px = q.x; q.x += q.dir * q.v * dt; const gy = ground(q.x); if (Math.floor(px / 9) !== Math.floor(q.x / 9)) { for (let i = 0; i < 3; i++) krSpark(q.x + rnd(-4, 4), gy - rnd(0, 10), rnd(-16, 16), rnd(-150, -50), rnd(.2, .5), { g: 220 }); FX.stone(q.x, gy, 1, 60); } if (!q.hit && Math.abs(q.x - P.x) < 11) { const r = krHit({ dmg: Math.round(30 * q.k), stam: 30, x: q.x - q.dir * 20, push: 120, cut: -60, low: true, src: undefined }); if (r !== 'dodge') q.hit = true; } for (const m of Q.mine) if (!m.boom && m.t > 0 && Math.abs(m.x - q.x) < 10) m.boom = .01; if (q.x < ARENA.x0 - 6 || q.x > ARENA.x1 + 6) q.t = 9; } Q.quake = Q.quake.filter(q => q.t < 1.05);
  for (const q of Q.hail) { q.t += dt; if (!q.s && q.t > q.T) { q.s = 1; const y = ground(q.x); snd('hailHit', q.x, .9 * q.big); shake(2.2 * q.big); kick(0, 3); FX.stone(q.x, y, 7, 90); krGlass(q.x, y - 6, 10, 120); lamp(q.x, y - 14, 70, '#a878ff', .1); if (Math.abs(P.x - q.x) < 15 && P.y > y - 90) krHit({ dmg: Math.round(40 * q.big), stam: 40, x: q.x + (P.x < q.x ? 3 : -3), push: 120, unblock: true, cut: 86, fell: q.big > 1.1 }); smite(q.x - 9, q.x + 9, y - 60, y + 2, 1, 1.8, null, { foe: true, from: q.x }); } } Q.hail = Q.hail.filter(q => q.t < q.T + 1.15);
  for (const q of Q.arr) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; if (Math.random() < dt * 70) krSpark(q.x, q.y, -q.vx * .1 + rnd(-14, 14), rnd(-14, 14), rnd(.15, .4), { g: 0 });
    if (!q.back && !q.hit && Math.abs(q.x - P.x) < Math.max(9, bladeOut(q)) && q.y > P.y - 42 && q.y < P.y + 3) { const r = krHit({ dmg: q.big ? 52 : 33, stam: q.big ? 46 : 28, x: q.x - Math.sign(q.vx) * 30, push: q.big ? 170 : 80, parry: true, it: q, cut: 2 }); if (r === 'parry') { q.back = true; const d = K ? K.x - q.x : -q.vx, T = Math.max(.1, Math.abs(d) / 460); q.vx = Math.sign(d) * 460; q.vy = K ? (K.y - 36 - q.y) / T : 0; } else if (r === 'dodge') q.hit = true; else if (r !== 'none') { q.gone = true; krGlass(q.x, q.y, 10, 110); } }
    if (q.back && K && Math.abs(q.x - K.x) < 14) { q.gone = true; hitK({ dmg: q.big ? 96 : 58, poise: q.big ? 60 : 34, dir: Math.sign(q.vx), thrust: true, cut: 2 }); K.stung?.(); } if (q.y > ground(q.x) - 1) { q.gone = true; krGlass(q.x, ground(q.x) - 3, 8, 80); snd('thunk', q.x, .4); } if (q.x < ARENA.x0 - 30 || q.x > ARENA.x1 + 30) q.gone = true; } Q.arr = Q.arr.filter(q => !q.gone && q.t < 3);
  for (const q of Q.mine) { q.t += dt; if (q.t > 0 && !q.on) { q.on = 1; snd('runeSet', q.x, .35); } for (const d of DAWNS) if (q.t > 0 && Math.abs(d.x - q.x) < 14) q.boom ||= .01; if (q.t > .1 && !q.boom && Math.abs(P.x - q.x) < 15 && P.y > ground(q.x) - 26 && P.state !== 'die') { q.boom = .01; snd('mineTick', q.x, .8); } if (q.t > 11 && !q.boom) q.gone = true; if (q.boom && (q.boom += dt) > .3) { q.gone = true; const y = ground(q.x); snd('mineBoom', q.x, .9); shake(3.4); kick(0, 4); FX.ring(q.x, y - 10, 44, '#e6ccff', .28); krGlass(q.x, y - 10, 24, 190); FX.stone(q.x, y, 8, 120); lamp(q.x, y - 14, 130, '#b98cff', .26); if (Math.abs(P.x - q.x) < 30 && P.y > y - 40) krHit({ dmg: 36, stam: 44, x: q.x + (P.x < q.x ? 3 : -3), push: 170, cut: -74, fell: true }); if (K && Math.abs(K.x - q.x) < 24 && K.state === 'recoil') K.poise -= 20; } } Q.mine = Q.mine.filter(q => !q.gone);
  { let n = 0; for (const q of Q.pil) { const was = q.t; q.t += dt; if (was < q.T && q.t >= q.T) { n++; for (let i = 0; i < 5; i++) krSpark(rnd(q.a, q.z), -rnd(0, 30), rnd(-20, 20), rnd(-260, -80), rnd(.4, .9), { g: -20, s: 2 }); } if (q.t > q.T && q.t < q.T + .22 && !q.hit && P.x > q.a - 4 && P.x < q.z + 4) { q.hit = true; krHit({ dmg: 46, stam: 60, x: (q.a + q.z) / 2 + (P.x < (q.a + q.z) / 2 ? 3 : -3), push: 90, unblock: true, cut: -88 }); } } if (n) { snd('pillarUp', undefined, 1); shake(5); kick(0, 6); } Q.pil = Q.pil.filter(q => q.t < q.T + .55); }
  for (const q of Q.pulse) { q.t += dt; const r = q.R * easeOut(q.t / q.T); if (!q.hit && Math.abs(P.x - q.x) < r && P.y > q.y - 60 && Math.abs(P.x - q.x) > r - 34) { q.hit = true; if (!q.soft) krHit({ dmg: q.dmg ?? 22, stam: 34, x: q.x, push: q.push ?? 300, cut: -20, src: undefined }); } } Q.pulse = Q.pulse.filter(q => q.t < q.T);
  for (const q of Q.ghost) q.t += dt; Q.ghost = Q.ghost.filter(q => q.t < q.T);
  for (const q of Q.shard) { q.t += dt; q.vy += 300 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; } Q.shard = Q.shard.filter(q => q.t < q.T);
  const c = Q.chain; if (c) stepChain(c, dt);
}
function stepChain(c, dt) {
  const f = c.f, F = c.dir; c.t += dt; const h = f.hand2; if (h && c.s !== 'fade') { c.x0 = f.wx(h[0]); c.y = f.wy(h[1]); }
  if (c.s === 'fly') { c.len = Math.min(c.max, c.len + 560 * dt); const x = c.x0 + F * c.len, d = (P.x - c.x0) * F; if (Math.random() < dt * 80) krSpark(x, c.y, rnd(-20, 20), rnd(-20, 20), rnd(.2, .4)); if (d > 0 && c.len > d - 6 && c.len < d + 22 && P.y > c.y - 24 && P.y < c.y + 62) { const r = krHit({ dmg: 14, stam: 20, x: c.x0, push: 0, unblock: true, cut: 4 }); if (r === 'hit') { c.s = 'got'; c.t = 0; c.len = d; snd('kingGrab', P.x, 1); freeze(.08); shake(3); P.vx = 0; f.caught?.(); return; } } if (c.len >= c.max) { c.s = 'fade'; c.t = 0; } }
  else if (c.s === 'got') { const to = c.f.x + F * 48, k = 1 - Math.exp(-7.5 * dt); if (c.t > .12 && c.t < .62 && P.state !== 'die' && (P.x - to) * F > 0) { const x = P.x; P.x = lerp(P.x, to, k); P.vx = 0; P.face = -F; if (P.state === 'move') { pSet('hurt'); } if (Math.random() < dt * 60) FX.dust(P.x, 1, 4, 20); if (Math.abs(x - P.x) > 3) P.streak = 0; } c.len = Math.max(8, (P.x - c.x0) * F); if (c.t > .66 || P.state === 'roll') { c.s = 'fade'; c.t = 0; } }
  else if (c.t > .3) KFX.chain = null;
}

/* ---------- рисунок ---------- */
/* на полу, под ногами: метки падающих копий, зёрна, полосы столпов */
function kfxFloor(X, Y, SX) {
  for (const q of KFX.hail) { if (q.s) continue; const u = clamp(q.t / q.T, 0, 1), y = Y(ground(q.x)), r = Math.round(lerp(4, 15 * q.big, easeOut(u))), x = X(q.x); g.globalAlpha = .55; g.fillStyle = '#12061f'; g.fillRect(x - r, y - 1, r * 2, 3); g.globalAlpha = 1; }
  for (const q of KFX.pil) { const x0 = X(q.a), n = X(q.z) - x0, u = clamp(q.t / q.T, 0, 1); if (q.t > q.T) continue; g.globalAlpha = .5 * u; g.fillStyle = '#12061f'; g.fillRect(x0, Y(0) - 2, n, 4); g.globalAlpha = 1; }
}
function kfxLights() {
  for (const q of KFX.wave) addLight(q.x, q.y - 26, 120, q.gold ? '#ffd27a' : '#a878ff', .9, .34); for (const q of KFX.quake) addLight(q.x, ground(q.x) - 10, 70, '#a878ff', .9 * clamp(3 - q.t * 3, 0, 1), .34);
  for (const q of KFX.hail) if (q.s) { const v = q.t - q.T, a = Math.max(.3, 1 - v * 3.2) * clamp((1.15 - v) * 3, 0, 1); addLight(q.x, ground(q.x) - 24, 70, '#a878ff', .8 * a, .2 * a); } else addLight(q.x, ground(q.x) - 4, 40, '#8a4cf0', .7 * q.t / q.T, .26);
  for (const q of KFX.arr) addLight(q.x, q.y, 58, q.back ? '#ffd27a' : '#a878ff', .9, .36); for (const q of KFX.mine) if (q.t > 0) addLight(q.x, ground(q.x) - 10, q.boom ? 80 : 44, '#a878ff', q.boom ? 1 : .6, .3); const c = KFX.chain; if (c) for (let d = 10; d < c.len; d += 46) addLight(c.x0 + c.dir * d, c.y, 52, '#a878ff', .6, .22);
  for (const q of KFX.pil) if (q.t > q.T) addLight((q.a + q.z) / 2, -36, 84, '#a878ff', .8 * clamp(1 - (q.t - q.T) / .5, 0, 1), .07); for (const q of KFX.pulse) addLight(q.x, q.y - 8, 120, '#a878ff', 1 - q.t / q.T, .2);
}
let _krSpear = null;
/* копьё из света, стоймя: три кадра дрожания */
const krSpear = () => _krSpear || (_krSpear = [0, .13, .29].map(T => { const b = new Buf(24, 108), f = KGARMS.rkspear.f; for (let y = 0; y < 108; y++) for (let x = 0; x < 24; x++) { const i = f(y - 32, x - 11.5, 1, T); if (i >= 0) b.set(x, y, KLIT[i | 0]); } return b.canvas(); }));
let _krDart = null;
const krDart = () => _krDart || (_krDart = [0, 1].map(big => { const b = new Buf(44, 17), n = big ? 40 : 28, h = big ? 1.6 : 1; for (let x = 0; x < n; x++) { const u = x / n, w1 = u > .74 ? (1 - u) / .26 * (big ? 5.6 : 3.8) : u < .12 ? h + 1 : h * (.5 + u); for (let y = 0; y < 17; y++) { const a = Math.abs(y - 8); if (a > w1) continue; b.set(x + 2, y, KLIT[a > w1 - 1 && w1 > 1.5 ? 2 : a < 1 ? 5 : 3]); } } return b.canvas(); }));
/* серп: тонкое лезвие-месяц, за ним рваный шлейф из струй */
function drawCrescent(q, SX, SY) {
  const u = q.t / KWAVET, a = clamp(Math.min(q.t / .06, (1 - u) * 4), 0, 1), b = q.b.clear(), h = 31 * q.k, t = q.t * 60, pal = q.gold ? KWGOLD : KWPAL;
  for (let j = Math.ceil(-h); j <= h; j++) {
    const v = j / h, w = Math.sqrt(Math.max(0, 1 - v * v)), out = 22 + w * 19, thick = 1.2 + 5.4 * Math.pow(w, 1.5) * q.k, n = vnoise(j / 2.3, t * .22, 6301), tail = thick + w * (4 + 17 * n * n) * (.5 + .5 * Math.min(1, q.t * 5));
    for (let i = 0; i < tail; i++) { const x = Math.round(out - i); if (x < 0) break; let c; if (i < thick) c = i < 1 ? 0 : i < thick * .55 ? 0 : i < thick - 1 ? 1 : 2; else { const z = (i - thick) / Math.max(1, tail - thick); if (vnoise(i / 5 + t * .4, j / 1.5, 6302) < .3 + z * .5) continue; c = z < .3 ? 2 : z < .65 ? 3 : 4; } b.set(x, Math.round(42 + j), pal[c]); }
  }
  b.canvas(q.cv); const x = SX(q.x), y = SY(q.y - 29 * q.k); g.save(); g.translate(x, y); if (q.dir < 0) g.scale(-1, 1); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .16 * a; g.drawImage(q.cv, -50, -42); g.globalAlpha = .34 * a; g.drawImage(lightSprite(56, q.gold ? '#c87a28' : '#6a38c8'), -52, -56); g.globalAlpha = a; g.globalCompositeOperation = 'source-over'; g.drawImage(q.cv, -36, -42); g.restore();
}
function drawKFX(SX, SY, w) {
  const T = G.ft;
  for (const q of KFX.ghost) { const u = q.t / q.T; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = q.a * (1 - u) * .8; g.translate(SX(q.x), SY(q.y)); g.scale(q.f < 0 ? -1 : 1, 1); g.drawImage(q.cv, -q.rx, -q.ry); g.restore(); }
  /* шипы света бегут по полу */
  for (const q of KFX.quake) { const k = clamp(Math.min(q.t * 14, (1.05 - q.t) * 4), 0, 1), y = SY(ground(q.x)); for (let i = 0; i < 7; i++) { const x = SX(q.x - q.dir * i * 5.5), h = Math.round((24 - i * 3) * q.k * k * (.72 + .5 * hash2(i, (T * 22) | 0, 6303))), w1 = i < 2 ? 5 : 4; for (let j = 0; j < h; j++) { const v = j / h, z = Math.max(1, Math.round(w1 * (1 - v))); g.fillStyle = KCSS[v > .7 ? 2 : i === 0 && v < .5 ? 5 : v < .34 ? 4 : 3]; g.fillRect(x - (z >> 1) + Math.round(q.dir * v * 3), y - j, z, 1); } } krHalo(SX(q.x), y - 8, 40, .5 * k); }
  for (const q of KFX.hail) { const x = SX(q.x), y = SY(ground(q.x)); if (!q.s) { const u = clamp(q.t / q.T, 0, 1), r = 15 * q.big * easeOut(Math.min(1, u * 1.4)), n = 22; for (let i = 0; i < n; i++) { const a = i / n * TAU + T * 2; if (i / n > u * 1.15) continue; g.fillStyle = KCSS[i % 3 ? 2 : 4]; g.fillRect(farX(x + Math.cos(a) * r), farY(y + Math.sin(a) * r * .24), i % 3 ? 1 : 2, 1); } /* тонкая нить сверху: отсюда упадёт */ g.globalAlpha = .1 + .34 * u; g.fillStyle = KCSS[2]; g.fillRect(x, y - 260, 1, 258); g.globalAlpha = 1; if (q.t > q.T - .1) { const v = (q.t - q.T + .1) / .1; g.drawImage(krSpear()[(T * 20 | 0) % 3], x - 12, farY(y - 98 - (1 - v) * 260)); } } else { const v = q.t - q.T, a = clamp((1.15 - v) * 2.4, 0, 1), s = v < .16 ? Math.sin(v * 110) * 2 * (1 - v / .16) : 0; g.globalAlpha = a; g.drawImage(krSpear()[(T * 14 | 0) % 3], 0, 0, 24, 100, farX(x - 12 + s), farY(y - 98), 24, 100); g.globalAlpha = 1; krHalo(x, y - 20, 40, a * (v < .3 ? .34 * (1 - v / .3) + .06 : .06)); } }
  for (const q of KFX.arr) { const x = SX(q.x), y = SY(q.y); krHalo(x, y, q.big ? 40 : 28, .6, q.back ? '#ffb84a' : '#8a4cf0'); g.save(); g.translate(x, y); g.rotate(Math.round(Math.atan2(q.vy, q.vx) / RAD / 3) * 3 * RAD); if (q.back) g.filter = 'none'; g.drawImage(krDart()[q.big ? 1 : 0], q.big ? -36 : -26, -8); g.restore(); }
  for (const q of KFX.mine) { const y0 = ground(q.x), x = SX(q.x), y = SY(y0); if (q.t < 0) { const u = clamp(1 + q.t / .8, 0, 1); g.globalAlpha = .4 + .4 * u; krPut('seed', x, y - 10 * u - 1, 5, 0); g.globalAlpha = 1; continue; } const b = Math.sin(T * 3 + q.x) * 1.4, hot = q.boom ? ((T * 40 | 0) & 1 ? 2 : 1) : 1, a = clamp((11 - q.t) * 1.2, 0, 1); g.globalAlpha = a; for (let i = 0; i < 14; i++) { const m = i / 14 * TAU + T; g.fillStyle = KCSS[i % 4 ? 1 : 3]; g.fillRect(farX(x + Math.cos(m) * 11), farY(y + Math.sin(m) * 2.6), 1, 1); } krPut('seed', x, y - 11 + b, q.boom ? 7 : 6, hot); g.globalAlpha = 1; krHalo(x, y - 10, 24, (q.boom ? .9 : .34 + .12 * Math.sin(T * 5 + q.x)) * a); }
  for (const q of KFX.pil) { const x0 = SX(q.a), n = Math.round(q.z - q.a), y = SY(0); if (q.t < q.T) { const u = clamp(q.t / q.T, 0, 1), bl = u > .72 && (T * 24 | 0) & 1; for (let j = 0; j < 5 + 17 * u; j++) { g.globalAlpha = (.05 + .4 * u) * (1 - j / (5 + 17 * u)); g.fillStyle = KCSS[bl ? 3 : 1]; g.fillRect(x0, y - 1 - j, n, 1); } g.fillStyle = KCSS[bl ? 5 : 3]; g.globalAlpha = .4 + .6 * u; g.fillRect(x0, y - 1, n, 2); for (let i = 0; i < 3; i++) { const h = Math.round((8 + 26 * u) * (.4 + .6 * hash2(i, q.s * 9 | 0, 6305))); g.globalAlpha = .5 * u; g.fillRect(x0 + Math.round((i + .5) * n / 3 + Math.sin(T * 5 + i + q.s) * 3), y - h, 1, h); } /* черта рун по полу */ g.globalAlpha = .4 + .6 * u; krPut('dawn', x0 + n / 2, y - 8 - 4 * u, 4, bl ? 2 : 1, 1); g.globalAlpha = 1; } else { const v = (q.t - q.T) / .55, a = clamp(1 - v, 0, 1), H = 330; g.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i += 2) { const e = Math.min(i, n - i) / (n / 2), z = hash2(i, (T * 26 | 0) + q.s * 7 | 0, 6306), h = H * (.35 + .65 * e) * (.6 + .4 * z) * clamp((q.t - q.T) * 12, 0, 1); g.globalAlpha = a * (.24 + .56 * e) * (.6 + .4 * z); g.fillStyle = KCSS[e > .62 ? 4 : e > .3 ? 3 : 2]; g.fillRect(x0 + i, y - h, 2, h); } g.globalAlpha = a * .26; g.drawImage(lightSprite(64, '#8a4cf0'), x0 + n / 2 - 64, y - 80); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } }
  for (const q of KFX.pulse) { const u = q.t / q.T, r = q.R * easeOut(u), x = SX(q.x), y = SY(q.y), n = 14, keys = Object.keys(KRN); g.globalAlpha = 1 - u * u; for (let i = 0; i < n; i++) { const a = i / n * TAU + u * .9; krPut(keys[i % 11], x + Math.cos(a) * r, y - 5 + Math.sin(a) * r * .2 - 9 * Math.sin(u * Math.PI), 4, 2, 1); } for (let i = 0; i < 80; i++) { const a = i / 80 * TAU; g.fillStyle = KCSS[i % 5 ? 3 : 5]; g.fillRect(farX(x + Math.cos(a) * r), farY(y + Math.sin(a) * r * .2), 2, 1); } g.globalAlpha = 1; krHalo(x, y - 10, 64, .4 * (1 - u)); }
  for (const q of KFX.shard) { const a = 1 - q.t / q.T, x = SX(q.x), y = SY(q.y), dx = Math.cos(q.a) * q.l / 2, dy = Math.sin(q.a) * q.l / 2, n = Math.max(2, Math.ceil(q.l)); g.globalAlpha = a; g.fillStyle = KCSS[a > .6 ? 5 : 3]; for (let i = 0; i <= n; i++) g.fillRect(farX(x + lerp(-dx, dx, i / n)), farY(y + lerp(-dy, dy, i / n)), 2, 1); g.globalAlpha = 1; }
  const c = KFX.chain; if (c) { const F = c.dir, a = c.s === 'fade' ? 1 - c.t / .3 : 1, y = SY(c.y), y1 = c.s === 'got' ? SY(P.y - 24) : y, keys = ['need', 'ice', 'need', 'sword']; g.globalAlpha = a; for (let d = 6, i = 0; d < c.len; d += 9, i++) { const u = d / c.len, sag = Math.sin(u * Math.PI) * (c.s === 'got' ? 2 : 7) * Math.sin(T * 26 + i * .5) * .5, X = SX(c.x0 + F * d), Yy = lerp(y, y1, u) + sag; g.fillStyle = KCSS[0]; g.fillRect(farX(X - 5), farY(Yy - 1), 10, 3); g.fillStyle = KCSS[i & 1 ? 3 : 4]; g.fillRect(farX(X - 5), farY(Yy), 10, 1); krPut(keys[i & 3], X, Yy, 3.6, 2, 1); } const X = SX(c.x0 + F * c.len); krPut('need', X, y1, 8, 2); krHalo(X, y1, 40, .7 * a); g.globalAlpha = 1; }
  for (const q of KFX.wave) drawCrescent(q, SX, SY);
}

/* ---------- звук ---------- */
Object.assign(SFX, {
  /* слог: низкий голос с эхом, без слов */
  kingSyl: (v, p, a) => { const f = pick([82, 87, 92, 98, 104]), F = pick([420, 560, 700, 880]); for (const e of [-8, 7]) a.o({ w: 'sawtooth', f: f * 1.04, f2: f * rnd(.86, 1), ft: .16, det: e, d: rnd(.16, .26), a: .02, v: .13 * v, lp: F, echo: .4 }); a.n({ type: 'bandpass', f: F * 1.6, q: 5, d: .12, a: .01, v: .1 * v, echo: .3 }); },
  /* перо чертит по воздуху: стекло и шорох */
  runeWrite: (v, p, a) => { a.n({ type: 'bandpass', f: 2600, f2: 5200, ft: .5, q: 3, d: .55, a: .03, v: .22 * v, pan: p, echo: .2 }); for (const [f, d] of [[659, 0], [784, .12], [988, .26], [1319, .42]]) a.o({ w: 'sine', f, d: .5, a: .02, v: .07 * v, dl: d, pan: p, echo: .5 }); },
  /* руна встала: глухой толчок и звон */
  runeSet: (v, p, a) => { a.o({ f: 118, f2: 52, d: .26, v: .6 * v, pan: p }); for (const f of [523, 787, 1175]) a.o({ w: 'triangle', f, d: .8, a: .005, v: .1 * v, pan: p, echo: .5 }); },
  /* сорвана: стекло вдребезги и низкий выдох */
  runeBreak: (v, p, a) => { a.n({ type: 'highpass', f: 3000, d: .3, a: .001, v: .7 * v, pan: p, echo: .3 }); for (let i = 0; i < 8; i++) a.o({ w: 'triangle', f: rnd(1300, 4200), d: rnd(.08, .4), v: .08 * v, dl: rnd(0, .22), pan: p, echo: .4 }); a.o({ w: 'sawtooth', f: 180, f2: 62, d: .5, v: .24 * v, lp: 700, pan: p, echo: .3 }); },
  /* оружие вырастает из писала */
  lightGrow: (v, p, a) => { a.o({ w: 'sawtooth', f: 146, f2: 587, ft: .2, d: .4, a: .02, v: .12 * v, lp: 2400, pan: p, echo: .3 }); a.n({ type: 'bandpass', f: 900, f2: 5200, ft: .2, q: 1.2, d: .34, a: .02, v: .3 * v, pan: p, echo: .2 }); a.o({ w: 'triangle', f: 1175, d: .6, dl: .14, v: .08 * v, pan: p, echo: .5 }); },
  /* взмах света: гул вместо свиста */
  lightSwing: (v, p, a) => { a.n({ type: 'bandpass', f: 380, f2: 1500, ft: .12, q: .8, d: .28, a: .015, v: .7 * v, pan: p, echo: .14 }); a.o({ w: 'sawtooth', f: 92, f2: 168, ft: .1, d: .3, a: .01, v: .2 * v, lp: 900, pan: p }); a.o({ w: 'triangle', f: 740, f2: 988, d: .26, v: .05 * v, pan: p, echo: .4 }); },
  kingWave: (v, p, a) => { a.n({ type: 'bandpass', f: 420, f2: 1900, ft: .3, q: 1.2, d: .6, a: .02, v: .6 * v, pan: p, echo: .2 }); for (const [f, d] of [[466, 0], [622, .03], [932, .06]]) a.o({ w: 'triangle', f, f2: f * .97, d: .8, a: .01, v: .09 * v, dl: d, pan: p, echo: .5 }); a.o({ w: 'sawtooth', f: 116, f2: 78, d: .6, a: .02, v: .22 * v, lp: 640, pan: p }); },
  kingArrow: (v, p, a) => { a.o({ w: 'sawtooth', f: 392, f2: 98, d: .16, v: .22 * v, lp: 2600, pan: p }); a.o({ w: 'triangle', f: 1568, f2: 784, d: .34, v: .14 * v, pan: p, echo: .4 }); a.n({ type: 'highpass', f: 2400, d: .16, a: .002, v: .3 * v, pan: p }); },
  hailHit: (v, p, a) => { a.n({ type: 'lowpass', f: 900, f2: 160, d: .3, v: .7 * v, pan: p }); a.o({ f: 150, f2: 46, d: .3, v: .6 * v, pan: p }); for (const f of [1047, 1397, 2093]) a.o({ w: 'triangle', f, d: .5, v: .06 * v, pan: p, echo: .5 }); },
  kingChain: (v, p, a) => { for (let i = 0; i < 6; i++) a.o({ w: 'triangle', f: 700 + i * 130, d: .12, v: .1 * v, dl: i * .035, pan: p, echo: .3 }); a.n({ type: 'bandpass', f: 1800, f2: 3600, q: 2, d: .3, a: .01, v: .3 * v, pan: p }); },
  kingGrab: (v, p, a) => { a.o({ w: 'sawtooth', f: 220, f2: 60, d: .3, v: .3 * v, lp: 1200, pan: p }); a.n({ type: 'highpass', f: 2600, d: .2, v: .4 * v, pan: p, echo: .2 }); },
  kingPulse: (v, p, a) => { a.o({ f: 98, f2: 36, d: .6, v: .9 * v, pan: p }); a.n({ type: 'bandpass', f: 260, f2: 1300, ft: .3, q: 1, d: .5, a: .01, v: .5 * v, pan: p, echo: .3 }); for (const f of [294, 440, 622]) a.o({ w: 'triangle', f, d: 1, a: .02, v: .08 * v, pan: p, echo: .5 }); },
  mineTick: (v, p, a) => { for (let i = 0; i < 3; i++) a.o({ w: 'square', f: 1175 + i * 200, d: .05, v: .09 * v, dl: i * .08, pan: p }); },
  mineBoom: (v, p, a) => { a.o({ f: 130, f2: 34, d: .5, v: .9 * v, pan: p }); a.n({ type: 'bandpass', f: 1500, f2: 300, q: .7, d: .4, v: .6 * v, pan: p, echo: .3 }); for (const f of [988, 1480]) a.o({ w: 'triangle', f, f2: f * .5, d: .5, v: .1 * v, pan: p, echo: .4 }); },
  pillarWarn: (v, p, a) => { for (const f of [146, 147.5, 220]) a.o({ w: 'sawtooth', f: f * .7, f2: f, ft: .8, d: 1, a: .3, v: .09 * v, lp: 800, echo: .4 }); a.n({ type: 'bandpass', f: 500, f2: 2400, ft: .9, q: 4, d: 1, a: .5, v: .2 * v }); },
  pillarUp: (v, p, a) => { a.o({ f: 88, f2: 30, d: .8, v: v }); a.n({ type: 'bandpass', f: 700, f2: 4200, ft: .2, q: .6, d: .6, a: .005, v: .6 * v, echo: .3 }); for (const f of [220, 330, 440, 659]) a.o({ w: 'sawtooth', f, d: .7, a: .01, v: .06 * v, lp: 2200, echo: .4 }); },
  kingBlink: (v, p, a) => { a.n({ type: 'bandpass', f: 3800, f2: 600, ft: .18, q: 1.6, d: .24, a: .01, v: .4 * v, pan: p, echo: .3 }); a.o({ w: 'sine', f: 988, f2: 247, d: .22, v: .16 * v, pan: p, echo: .4 }); },
  /* короткий смешок сквозь зубы, удивление */
  kingHm: (v, p, a) => { for (const e of [-7, 6]) a.o({ w: 'sawtooth', f: 104, f2: 88, d: .3, a: .03, det: e, v: .16 * v, lp: 520, pan: p, echo: .3 }); a.n({ type: 'bandpass', f: 460, q: 4, d: .2, a: .03, v: .2 * v, pan: p }); },
});
