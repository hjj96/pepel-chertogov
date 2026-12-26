'use strict';
/* Горящий дом. Пол горит волнами: щели наливаются жаром, встаёт пламя, потом одни угли — успевай. Сверху валятся балки.
   На чердаке сундук. Крыша, кажется, только на нём и держится. */

const HOTH = { x0: 2538, x1: 2764, step: 18, T: 4.7, span: 186, t: 0, beams: [], next: .8, fall: null, done: false, bits: [], rage: 0, hiss: 0, creak: 0 }, HOTHX = Array.from({ length: Math.floor((HOTH.x1 - HOTH.x0) / HOTH.step) + 1 }, (_, i) => HOTH.x0 + i * HOTH.step);
/* перекладины между стропилами и между столбами чердака: каждая держится на честном слове и падает один раз */
const LOOSE = [[2533, 84], [2575, 84], [2633, 65], [2675, 65], [2743, 84]], hangBeams = () => LOOSE.map(([x, h], i) => ({ x, h: h + 5, s: 'hang', t: 0, v: 0, a: (hash2(i, 1, 3206) - .5) * .06, w: (hash2(i, 2, 3206) < .5 ? -1 : 1) * (.5 + hash2(i, 3, 3206) * .7) }));
const roofless = () => HOTH.done, burnPart = id => LEDGES.find(l => l.id === id);
/* огонь в этом месте: [сколько тлеет, сколько горит] */
function blazeAt(x) {
  const q = HOTH; if (q.done && !(q.rage > 0)) return [0, 0]; const u = ((q.t / q.T - (x - q.x0) / q.span) % 1 + 1) % 1, k = q.rage > 0 ? smooth(q.rage / .8) * .9 : 0; return [Math.max(clamp(u / .2, 0, 1) * (u < .56 ? 1 : 0), k), Math.max(smooth((u - .2) / .05) * (1 - smooth((u - .46) / .1)), q.rage > 0 && (x - q.x0) / q.step % 3 < 1 ? k : 0)];
}
/* мокрого огонь только злит */
function singed(x) { const q = HOTH; if (MOD.coals) return; if (P.soak > 0) { if (G.t - q.hiss > .55) { q.hiss = G.t; P.soak = Math.max(.2, P.soak - 1.6); steam(P.x, P.y); } return; } if (G.t - q.hiss < 1.15) return; q.hiss = G.t; if (strikePlayer({ dmg: 12, stam: 0, x, push: 60, cut: -70, unblock: true, hot: 1, low: true }) === 'hit') scorch(1); }
const inHoth = () => LAND.id === 'holm' && P.x > BURN.x0 && P.x < BURN.x1;
function updHoth(dt) {
  const q = HOTH; if (Math.abs(P.x - 2645) > 620) return; q.t += dt; q.rage = Math.max(0, q.rage - dt); const F = -HBASE.burn, on = inHoth(), low = altOf() < 60 && P.y > F - 60;
  if (!q.done || q.rage > 0) for (const x of HOTHX) { const [w, k] = blazeAt(x), was = q['k' + x] || 0; if (k > .2 && was <= .2 && Math.abs(P.x - x) < 90) snd('flame', x, .22); q['k' + x] = k; if (Math.random() < dt * (k > .3 ? 5 : w > .1 ? 7 : .5)) part(x + rnd(-8, 8), F - rnd(0, 3), rnd(-8, 8), rnd(-70, -22), rnd(.35, .9), pick(C.ember), { g: -26, glow: true, floor: false, s: Math.random() < .2 ? 2 : 1 }); if (k > .6 && on && Math.abs(P.x - x) < q.step / 2 + 1 && !(P.inv > 0) && P.y > F - 11 && P.state !== 'die') singed(x); }
  if (on && P.state !== 'die' && !q.done && !q.fall && low && (q.next -= dt) < 0) { const b = q.beams.find(b => b.s === 'hang' && Math.abs(P.x + P.vx * .75 - b.x) < 24); if (b) { q.next = 1.1; b.s = 'warn'; b.t = 0; snd('timber', b.x, .55); } }
  for (const b of q.beams) {
    b.t += dt; if (b.s === 'hang') continue; if (b.s === 'warn') { if (Math.random() < dt * 34) part(b.x + rnd(-14, 14), -b.h + rnd(0, 5), rnd(-5, 5), rnd(10, 40), rnd(.4, .8), pick(Math.random() < .4 ? C.ember : C.dust), { g: 210, glow: Math.random() < .4 }); if (b.t > .72) { b.s = 'fall'; b.t = 0; b.v = 40; snd('crunch', b.x, .5); } }
    else { b.v += 1050 * dt; b.h -= b.v * dt; b.a += b.w * dt; if (!b.hit && Math.abs(P.x - b.x) < 19 && b.h < -P.y + 46 && b.h > -P.y - 4) { b.hit = 1; const o = { dmg: 21, stam: 34, x: b.x + (P.x < b.x ? 4 : -4), push: 110, cut: 84, unblock: true, hot: .5 }; if (strikePlayer(o) === 'hit' && !(P.soak > 0)) scorch(.8); } if (b.h <= -F + 3) { b.gone = true; landBeam(b); } }
  }
  q.beams = q.beams.filter(b => !b.gone);
  /* сундук открыт — крыша услышала */
  if (!q.done && !q.fall && G.taken.hc2) { q.fall = { t: 0, n: 0 }; q.beams = []; } if (q.fall) roofFalls(dt);
  for (const b of q.bits) { if ((b.d -= dt) > 0) continue; b.v += 620 * dt; b.y += b.v * dt; b.a += b.w * dt; if (b.y > F - 4) { b.gone = true; FX.dust(b.x, 9, 26, 90, F); FX.embers(b.x, F - 8, 9, 90); snd('crunch', b.x, .5); shake(2.4); if (Math.random() < .7) shatter(charBuf(), 21, 5, b.x, F - 6, 'wood', 4, 0, 1); } } if (q.bits.length) q.bits = q.bits.filter(b => !b.gone);
}
const charBuf = () => made('charbuf', () => { const b = new Buf(42, 11), r = HOLM.burnt, E = HOLM.ember; b.poly([1, 3, 12, 1, 31, 2, 41, 4, 40, 8, 25, 10, 8, 9, 0, 7], (x, y) => { const n = vnoise(x / 4, y / 2, 3201); return n > .74 ? E[n > .84 ? 4 : 3] : r[clamp((y < 3 ? 5 : y > 7 ? 1 : 3) + (vnoise(x / 7, y, 3202) > .6 ? 1 : 0), 0, r.length - 1)]; }); b.rect(0, 4, 1, 3, E[4]); b.rect(40, 5, 1, 3, E[4]); return b.outline(EDGE); });
const charCv = () => made('charcv', () => charBuf().canvas());
function landBeam(b) { const F = -HBASE.burn; snd('thump', b.x, .8); snd('crunch', b.x, .8); shake(3); kick(0, 3); FX.dust(b.x, 9, 16, 60, F); FX.embers(b.x, F - 6, 16, 110); shatter(charBuf(), 21, 5, b.x, F - 5, 'wood', 5, Math.sign(b.w) || 1, 1.1); lamp(b.x, F - 14, 90, '#ff9a4a', .3); G.patches.push({ x: b.x, t: .6, a: 0, foul: !(P.soak > 0), h: -F }); }

/* ---------- крыша ---------- */
/* Треск, пыль сверху, секунда на то, чтобы понять, — и настил уходит из-под ног. Куски крыши — это она сама, разрезанная на полосы */
function roofFalls(dt) {
  const q = HOTH, f = q.fall, was = f.t, F = -HBASE.burn; f.t += dt; const at = t => was < t && f.t >= t;
  if (f.t < 1.7) { if (Math.random() < dt * 60) part(rnd(2530, 2766), F - rnd(80, 126), rnd(-8, 8), rnd(20, 60), rnd(.6, 1.2), pick(Math.random() < .35 ? C.ember : C.dust), { g: 160, glow: Math.random() < .35 }); G.shake = Math.max(G.shake, .7 + f.t * .9); }
  if (at(.25)) { snd('timber', 2645, 1); FX.text(P.x, P.y - 66, 'Крыша…', C.ember[3]); } if (at(1.05)) { snd('crunch', 2645, 1); snd('timber', 2645, 1.2); shake(3); }
  if (at(1.7)) { ruinHouse(true); snd('boom', 2645, .8); snd('timber', 2645, 1.4); snd('rumble'); shake(9); kick(0, 8); buzz('big'); if (inHoth()) P.inv = Math.max(P.inv, 1.4); q.rage = 3.6; FX.dust(2645, 40, 130, 120, F); FX.embers(2645, F - 60, 70, 170); lamp(2645, F - 60, 260, '#ff9a4a', .6); }
  if (at(4.4)) { hint('Проветрили', 'Гореть здесь больше нечему.', 4.4); } if (f.t > 5) { q.fall = null; saveGame(); }
}
/* дом без крыши. Рисунок стены меняется на месте: старый кусок вырезан, новый вклеен */
function ruinHouse(live) {
  const q = HOTH; if (q.done) return; q.done = true; q.beams = []; for (const id of ['loft4', 'rburn']) { const l = burnPart(id); if (l) l.off = true; } { const l = LADDERS.find(o => o.id === 'lf'); if (l) l.off = true; }
  if (P.state === 'ladder' && P.lad.l.id === 'lf') { P.lad = null; pSet('jump'); P.air = true; P.vy = 0; } for (const c of G.chests) if (c.id === 'hc2') { c.h = HBASE.burn; if (live) snd('thump', c.x, .7); } for (const l of G.loot) if (l.h > 60 && l.x > BURN.loft[0] - 10 && l.x < BURN.loft[1] + 10) { l.sink = 1; }
  if (!W || LAND.id !== 'holm') return; const U = WORLD_UP - HBASE.burn, X0 = 2500, X1 = 2794;
  if (live) { for (let x = X0, i = 0; x < X1; x += 42, i++) { const c = document.createElement('canvas'); c.width = 42; c.height = 78; c.getContext('2d').drawImage(W.back, x, U - 142, 42, 78, 0, 0, 42, 78); q.bits.push({ cv: c, x: x + 21, y: -HBASE.burn - 103, v: 0, a: 0, w: rnd(-.9, .9), d: hash2(i, 3, 3203) * .7 }); } }
  if (q.torn !== W) wallOfHoth(true);
  for (const s of STREETSMOKE) if (s.x === 2608) s.h = 74; else if (s.x === 2736) s.h = 66;
}
function wallOfHoth(bare) { const U = WORLD_UP - HBASE.burn, X0 = 2500, X1 = 2794, H = 158, back = W.back.getContext('2d'), b = new Buf(LEVEL_W, H + 8); burnIn(b, H, bare); calm(b); const c = b.canvas(); back.clearRect(X0, U - H, X1 - X0, H - 14); back.clearRect(BURN.x0, U - 14, BURN.x1 - BURN.x0, 14); back.drawImage(c, X0, 0, X1 - X0, H, X0, U - H, X1 - X0, H); W.solid = null; HOTH.torn = bare ? W : null; }
/* другая запись — другой пожар: крыша снова на месте */
function mendHouse() { for (const id of ['loft4', 'rburn']) { const l = burnPart(id); if (l) l.off = false; } const l = LADDERS.find(o => o.id === 'lf'); if (l) l.off = false; if (W && HOTH.torn === W) wallOfHoth(false); }
/* новый вход в деревню: что было, то и осталось */
function resetHoth() { const q = HOTH; Object.assign(q, { beams: hangBeams(), bits: [], next: .8, fall: null, done: false, rage: 0 }); for (const s of STREETSMOKE) if (Math.round(s.x) === 2608) s.h = 122; else if (Math.round(s.x) === 2736) s.h = 100; if (G.taken.hc2) ruinHouse(false); else mendHouse(); }
const BARELIT = [[2536, 108, 0], [2567, 92, 0], [2604, 62, 1], [2668, 84, 0], [2702, 96, 0], [2744, 58, 1]];

/* ---------- рисунок ---------- */
function drawHoth(X, Y, w) {
  const q = HOTH, x0 = X(BURN.x0); if (x0 > w + 60 || X(BURN.x1) < -60) return; const open = houseOf('burn').k || 0, F = Y(-HBASE.burn);
  if (open > .02 && (!q.done || q.rage > 0)) for (const [i, x] of HOTHX.entries()) { const [m, k] = blazeAt(x), sx = X(x); if (sx < -20 || sx > w + 20) continue; if (m > .02) { g.globalAlpha = m * open * (.7 + .3 * Math.sin(G.t * 14 + i)); g.fillStyle = '#ff8a34'; g.fillRect(sx - 9, F - 1, 18, 1); g.fillStyle = '#ffd27a'; for (let e = 0; e < 5; e++) if (hash2(e, i, 3204) < m) g.fillRect(sx - 8 + e * 4, F - 1, 2, 1); g.globalAlpha = 1; } if (m > .5 && k < .3) fireWax.put(sx + (i & 1 ? 3 : -4), F + 1, x, m * .8); if (k > .06) { const f = [fireSm, fireMid, fireSm][i % 3]; g.globalAlpha = Math.min(1, k * 1.6) * open; f.put(sx, F + 3, x * .7, .45 + .55 * k); g.globalAlpha = 1; addLight(x, -HBASE.burn - 12, 44, '#ff8a34', k * open * .9, .16); } }
  for (const b of q.beams) { if (open < .02) continue; const loose = b.s !== 'hang', sh = b.s === 'warn' ? Math.round(Math.sin(b.t * 52) * Math.min(1.6, .5 + b.t * 2.4)) : 0; g.save(); g.globalAlpha = open; g.translate(X(b.x) + sh, Y(-b.h) + (b.s === 'warn' ? Math.round(b.t * 3) : 0)); g.rotate(b.a); g.drawImage(charCv(), -21, -5); g.restore(); if (!loose) { fireWax.put(X(b.x + (b.w > 0 ? 12 : -13)), Y(-b.h) - 2, b.x, .7 * open + .1); continue; } fireSm.put(X(b.x - 9) + sh, Y(-b.h) - 1, b.x, .55); fireWax.put(X(b.x + 10) + sh, Y(-b.h) - 2, b.x + 5, 1); addLight(b.x, -b.h, 52, '#ff9a4a', .8, .2); }
  for (const b of q.bits) { const u = clamp((b.y + HBASE.burn + 103) / 90, 0, 1); g.save(); g.translate(X(b.x) + (b.d > 0 ? Math.round(rnd(-1, 1)) : 0), Y(b.y)); g.rotate(b.a); g.globalAlpha = 1 - u * u * .5; g.drawImage(b.cv, -21, -39); g.restore(); g.globalAlpha = 1; }
}
/* бочка с дождевой водой у порога: окатился — и вперёд */
const BUTT = { x: 2476 }, buttArt = () => made('rainbutt', () => { const b = new Buf(36, 44); barrelArt(b, 17, 42, 25, 31, 3205, {}); b.ellipse(17.5, 11.5, 10.4, 3, HOLM.char[1]); b.ellipse(17.5, 12, 9.4, 2.2, hex('#4a3a44')); b.path([10, 12, 16, 11, 22, 12], hex('#c8806a')); b.path([18, 13, 25, 12], hex('#8e6058')); b.outline(rgb(10, 6, 5, 190)); return b.canvas(); });
const buttPrompt = () => Math.abs(P.x - BUTT.x) < 24 && !P.air && altOf() < 6 && !(P.soak > 6) ? { s: 'Окатиться водой', x: BUTT.x, up: 62, run: () => douse(BUTT.x) } : null;
function drawButt(X, Y, w) { const x = X(BUTT.x); if (x > -30 && x < w + 30) g.drawImage(buttArt(), x - 17, Y(ground(BUTT.x)) - 41); }
