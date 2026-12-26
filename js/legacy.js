'use strict';
/* Что остаётся после Брокка. Муха снова чистит лапки на его носу, а почесать он уже не может; молот стоит в полу
   и ждёт, кто потянет; на наковальне остывает последний обруч; а за выбитой дверью шумит водопад. */

Object.assign(MOD, { fly: 0 }); Object.assign(MOD0, { fly: 0 }); refit();
Object.assign(REST, { hoop: { name: 'Обруч Брокка', what: 'Медь обняла рог, и в него входит на глоток больше. Пустеет он всё равно быстро.' } });

/* ---------- голос из камня ---------- */
function stoneVoice(s, k = 1) { snd('stoneSay', STONEX, 1.25); FX.text(STONEX, -M3 - 122, s, hex('#d8d0b8')); longer(k); for (let i = 0; i < 5; i++) part(3544 + rnd(-10, 12), -M3 - rnd(50, 66), rnd(-8, 8), rnd(6, 24), rnd(.4, .8), pick(C.stone), { g: 170 }); }

/* ---------- движения ---------- */
/* машет рукой над головой */
ANIM.heroShoo = (() => { const w = k => ({ ln: -3 + k * 2, hx: 1 + k * .8, hy: -.6, hdx: .6, hdy: -.8, nod: -14, ax: 8 + k * 6, ay: -15 + Math.abs(k - .4), ab: 3, op1: 1, bx: -5, by: 10, bb: 4, f1x: 6, f2x: -5, f2p: -.3 }), a = [[0, P_IDLE], K(.2, w(-1), easeOut)]; for (let i = 0; i < 5; i++) a.push(K(.32 + i * .115, w(i & 1 ? -1 : 1))); a.push(K(1.1, P_IDLE)); a.free = true; return a; })();
/* ладонь замерла — и хлоп себя по шлему */
ANIM.heroSwat = (() => {
  const up = { ln: -2, hy: .4, hdy: -.4, nod: -3, ax: 12, ay: -12, ab: 4, op1: 1, bx: 8, by: 11, bb: 3, f1x: 5, f2x: -5 }, hit = { ln: 6, hx: 1, hy: 2.8, hdx: 1, hdy: 2, nod: 10, ax: 3, ay: -15, ab: 7, op1: 1, bx: 9, by: 12, bb: 3, f1x: 6, f2x: -6, lid: .1 }, look = { ln: 4, hy: 1, hdx: 1, nod: 11, ax: 11, ay: 1, ab: 5, bx: 6, by: 11, bb: 3, f1x: 5, f2x: -5 };
  const sway = (k, t) => K(t, { ln: k * 6, hx: k * 2.6, hy: 1.6, hdx: k * 1.2, nod: -k * 10, ax: 6 + k * 2, ay: 8, ab: 4, bx: 7 + k * 2, by: 10, bb: 3, f1x: 6, f2x: -6, lid: .45 }), a = [[0, P_IDLE], K(.3, up, easeOut), K(.58, { ...up, ay: -14, ln: -3 }), K(.65, hit, stab), K(.86, hit), sway(-1, 1.12), sway(1, 1.42), sway(-.6, 1.66), K(1.94, look), K(2.5, look), K(2.8, P_IDLE)]; a.free = true; return a;
})();
/* чешет каменный нос тем, что в руке: чем длиннее оружие, тем ниже рука */
ANIM.heroScratch = (() => { const o = { ln: -3, hy: -1.4, hdy: -.8, nod: -16, ax: 9, ay: -12, ab: 3, wa: -77, bx: -4, by: 10, bb: 4, f1x: 6, f2x: -5, f2p: -.4 }, a = [[0, P_IDLE], K(.42, o, easeOut), K(2.5, o), K(2.95, P_IDLE)]; a.live = (p, t) => { const W = WEAPON[P.L.weapon], L = W ? W.len * (P.L.wk || 1) : 26, k = smooth((t - .2) / .22) * smooth((2.7 - t) / .2); p.ay = lerp(p.ay, clamp(L * .97 - 49, -17, 6), k) + k * Math.sin(t * 19) * 2.4; p.ax += k * Math.sin(t * 9.5) * 1.6; p.wa += k * Math.sin(t * 19 + .7) * 4; p.two = 0; }; return a; })();
/* тянет молот из пола: три рывка, спина назад, пятки в пол. Кисти держатся за рукоять */
ANIM.heroHeave = (() => {
  const g0 = { ln: 2, hx: 0, hy: 0, hdx: .6, nod: -8, ax: 6, ay: -9, ab: 5, bx: 6, by: -12, bb: 4, f1x: 6, f2x: -5 }, h = k => ({ ln: -5 - 13 * k, hx: -1.4 - 2.4 * k, hy: 1 - .8 * k, tw: .3 * k, hdx: -1.4 * k, hdy: .3, nod: -8 + 15 * k, ax: 11, ay: -9, ab: 3, bx: 11, by: -12, bb: 3, f1x: 8.5, f1y: -9, f1p: .5, f2x: -7 - k, f2p: -.2, lid: 1 - .85 * k, jaw: k * .6 });
  const a = [[0, P_IDLE], K(.36, g0, easeOut), K(.5, h(.1)), K(.64, h(1), easeOut), K(.88, h(.86)), K(1.02, h(.14)), K(1.16, h(1.04), easeOut), K(1.4, h(.9)), K(1.54, h(.1)), K(1.68, h(1.14), easeOut), K(2.2, h(1.24))]; a.free = true;
  a.live = (p, t) => { p.gk = smooth((t - .12) / .22); p.g1x = 3621 - P.x; p.g1y = -35; p.g2x = 3621 - P.x; p.g2y = -39; }; return a;
})();
/* молот вдруг стал лёгким — и герой сел. Посмотрел, встал, поднял */
ANIM.heroFlop = (() => {
  const sit = { ln: 1, hx: -12, hy: 13, hdx: 1, nod: 8, ax: 9, ay: 4, ab: 4, wa: -26, two: 1, f1x: 7, f1p: -.2, f2x: 1, f2p: -.2, kn: 5 }, up = { ln: -4, hx: -1, hy: -.8, tw: .3, hdy: -.6, nod: -14, ax: 5, ay: -16, ab: 3, wa: -84, two: 0, bx: -5, by: 10, bb: 4, f1x: 7, f2x: -6 };
  const a = [K(0, { ln: -18, hx: -7, hy: 7, hdx: -1.6, nod: 6, ax: 12, ay: -4, ab: 3, wa: -30, two: 1, f1x: 11, f2x: -6 }), K(.13, { ln: -26, hx: -11, hy: 9, hdx: -1.6, nod: -4, ax: 7, ay: -7, ab: 3, wa: -74, two: 1, f1x: 12, f1y: -10, f1p: .5, f2x: 5, f2y: -4, f2p: .3 }, easeOut), K(.25, { ln: -12, hx: -12, hy: 14.6, hdy: 1.6, nod: 12, ax: 8, ay: 5, ab: 4, wa: -20, two: 1, f1x: 9, f1y: -1, f2x: 3, kn: 5, lid: .1 }), K(.36, { ...sit, hy: 12, ln: -5, f1y: -1, lid: .4 }), K(.52, sit), K(1.3, { ...sit, nod: 11, wa: -34, ay: 2 }), K(1.62, { ln: 17, hx: -5, hy: 7, hdx: 1, nod: 0, ax: 9, ay: 9, ab: 4, wa: -44, two: 1, f1x: 6, f2x: -8, f2p: -.5 }), K(2, up, easeOut), K(2.9, { ...up, hy: -.2, ay: -15 }), [3.3, ML_IDLE]];
  a.live = (p, t) => { if (t < .16) p.bare = true; p.slung = !!P.L.shield; }; return a;
})();
/* ставит рог на высокую наковальню, привстав на носки */
ANIM.heroPlace = (() => { const r = { ln: 7, hx: 3, hy: -2.4, tw: -.4, hdx: 1, hdy: -.8, nod: -13, ax: 2, ay: 11, ab: 4, bx: 12, by: -17, bb: 2, f1x: 5, f1p: -.5, f2x: -4, f2p: -.6 }, a = [[0, P_IDLE], K(.24, { ln: 3, hy: .6, nod: 9, ax: 7, ay: 11, bx: -4, by: 14, bb: 3, f1x: 5, f2x: -5 }, easeOut), K(.32, { ln: 3, hy: .6, nod: 9, ax: 7, ay: 11, bx: -4, by: 14, bb: 3, f1x: 5, f2x: -5 }), K(.62, r, easeOut), K(.8, r), K(1, P_IDLE)]; a.free = true; a.live = (p, t) => { p.item = t > .28 && t < .68 ? 'horn' : null; p.ia = lerp(60, -8, smooth((t - .34) / .26)); }; return a; })();
/* отскок, прыжок и молотом по наковальне; рог взлетает и падает в ладонь */
const BONGT = .9, CATCHT = 1.88, leapUp = t => t < .28 ? 7 * Math.max(0, Math.sin((t - .05) / .22 * Math.PI)) : t < .62 ? 0 : t < .86 ? 37 * Math.sin((t - .62) / .24 * Math.PI / 2) : t < .97 ? 37 : 37 * Math.max(0, 1 - Math.pow((t - .97) / .2, 2));
ANIM.heroBong = (() => {
  const wait = { ln: -4, hy: -.8, hdx: -.4, nod: -20, ax: 4, ay: 10, ab: 6, wa: -132, two: 0, bx: 11, by: -13, bb: 3, op2: 1, f1x: 6, f2x: -6 }, held = { ln: -2, hy: -.6, nod: -9, ax: 4, ay: 10, ab: 6, wa: -132, two: 0, bx: 13, by: -10, bb: 3, f1x: 6, f2x: -6 }, blow = { ln: 11, hx: 1, tw: 1, hdx: 2, hdy: 1, nod: 4, ax: 7, ay: -6, ab: 3, wa: 3, two: 1, f1x: 4, f1y: -5, f1p: -.3, f2x: -8, f2y: -8, f2p: -1.2 };
  const a = [[0, ML_IDLE], K(.15, { ln: -5, hy: 0, ax: 5, ay: 9, ab: 6, wa: -126, two: 1, f1x: 2, f1y: -1, f2x: -7, f2y: -1 }), K(.29, { ln: 4, hy: 4, ax: 5, ay: 9, ab: 6, wa: -132, two: 1, f1x: 7, f2x: -7 }), K(.5, { ln: 14, hx: -2, hy: 8, tw: -.7, hdy: 1, nod: -12, ax: -5, ay: 5, ab: -4, wa: -176, two: 1, f1x: 8, f2x: -9, f2p: -.3 }, easeOut), K(.63, { ln: 2, hx: -1, hy: 0, tw: -.8, nod: -8, ax: -6, ay: -10, ab: -5, wa: -172, two: 1, f1x: 7, f1p: -.5, f2x: -8, f2p: -.9 }), K(.8, { ln: -16, hx: -3, tw: -1, hdx: -2, nod: 6, ax: -9, ay: -16, ab: -5, wa: -210, two: 1, f1x: 9, f1y: -8, f1p: .3, f2x: -5, f2y: -8, f2p: -1 }, easeOut), K(BONGT, blow, whip), K(.96, { ...blow, wa: -1 }), K(1.06, { ln: 0, hx: 1, hdx: -1, nod: -6, ax: 7, ay: -12, ab: 3, wa: -48, two: 1, f1x: 5, f1y: -4, f2x: -6, f2y: -6, f2p: -.8 }, easeOut), K(1.19, { ln: 15, hx: 1, hy: 8.6, hdy: 2, nod: -6, ax: 8, ay: 5, ab: 4, wa: -72, two: 1, f1x: 9, f2x: -10, f2p: -.4 }), K(1.44, { ln: 3, hy: 2, nod: -12, ax: 5, ay: 9, ab: 6, wa: -124, two: .4, bx: 7, by: 0, bb: 3, op2: .6, f1x: 7, f2x: -7 }), K(1.7, wait), K(CATCHT - .03, { ...wait, by: -14 }), K(CATCHT + .08, { ...held, hy: 1.8, by: -5, nod: -3 }, easeOut), K(2.2, held), K(2.75, held), [3.1, ML_IDLE]];
  a.live = (p, t) => { const u = leapUp(t); p.hy -= u; p.f1y -= u; p.f2y -= u; p.airy = u > 2; p.slung = !!P.L.shield; p.item = t > CATCHT && t < 2.86 ? 'hornc' : null; if (t > .83 && t < .95) p.smear = { floor: P.oy + 1, life: .115, c: 'maul' }; }; return a;
})();
/* рог в медном обруче */
{ const q = WEAPON.horn, b = new Buf(q.w, q.h), c = MINE.copper; b.blit(q, 0, 0); let n = 0; for (let x = Math.round(q.w * .52); x < Math.round(q.w * .52) + 3; x++, n++) for (let y = 0; y < q.h; y++) if (b.get(x, y) >>> 24) b.set(x, y, c[n === 0 ? 5 : n === 1 ? 4 : 2]); WEAPON.hornc = b; }
PITICON.hoop = b => { b.blitRot(WEAPON.hornc, 11, 11.5, 5.5, 3.5, 0, 1.75, 1.75); const g = hex('#fff0c0'); b.set(17, 4, g); b.rect(16, 5, 3, 1, g); b.set(17, 6, g); b.set(17, 3, g); b.set(17, 7, g); };

/* ---------- муха ---------- */
/* После боя её дорога простая: на улицу, обратно — и на каменный нос. Сгонять бесполезно, но камень это видит.
   bfly: 0–2 — сколько раз согнали, 3 — перебралась на героя, 4 — поймана, 5 — нос почёсан */
const calmHero = () => !P.air && Math.abs(P.vx) < 22 && ['move', 'cast', 'block', 'stroll'].includes(P.state);
function tendFly(dt) {
  const q = FLY, n = G.taken.bfly | 0; if (q.s === 'out') { if (q.t > 1) { q.s = 'away'; q.trail.length = 0; } return; } if (!G.bossDead || G.inBoss || q.s === 'gone') return; const near = onRoom('forge') && Math.abs(P.x - STONEX) < 250 && Math.abs(P.y + M3) < 60, mine = n > 2 && near;
  if (q.s === 'away') { q.cd -= dt; if (q.cd <= 0) { q.x = EXITX - 2; q.h = M3 + 46; q.trail.length = 0; q.buzz = 0; flySet('to', mine ? 'helm' : 'nose'); if (near) snd('buzz', EXITX, 1.7); } return; }
  if (q.s === 'work' || q.s === 'door') flySet('to', 'nose');
  if (q.s === 'roam') { if (q.t > 1.9) flySet('to', mine ? 'helm' : 'nose'); }
  else if (q.s === 'to') {
    if (q.who === 'helm' && !near) q.who = 'nose'; const [x, h] = flySpot(smithNow());
    if (q.t > 1 && Math.hypot(q.x - x, q.h - h) < 7 && (q.who === 'nose' || calmHero())) { flySet('sit'); q.trail.length = 0; if (q.who === 'helm') { if (!q.told) { q.told = 1; FX.text(P.x, P.y - 66, 'Не шевелиться…', C.gold[2]); longer(.4); } } else if (near && q.said !== n) { q.said = n; if (n === 1) FX.text(P.x, P.y - 64, 'Вернулась', C.gold[2]); else if (n === 2) stoneVoice('…нос… почеши…', 1.2); } }
  } else if (q.s === 'sit' && q.who === 'helm') { if (!near || !calmHero()) flyOff(); }
  else if (q.s === 'sit' && mine && q.t > 1.2) flySet('to', 'helm');
}
function flyPrompt() {
  const q = FLY, n = G.taken.bfly | 0; if (!G.bossDead || G.inBoss || !onRoom('forge')) return null;
  if (q.s === 'sit' && q.who === 'helm') return { s: 'Прихлопнуть', x: P.x, up: 62, run: () => {
    P.vx = 0; pSet('cast'); P.act = 'heroSwat'; P.inv = 5; later(.6, () => snd('swing', P.x, .6)); later(.65, () => { q.s = 'gone'; q.trail.length = 0; G.taken.bfly = 4; snd('slap', P.x, 1.3); snd('clang', P.x, .55); shake(2.4); freeze(.07); buzz('hit'); const [x, h] = helmOf(); FX.ring(x, -h, 20, '#fff3c4', .2); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; part(x, -h - 3, Math.cos(a) * 70, Math.sin(a) * 40 - 26, rnd(.35, .6), pick(C.gold), { g: 150, glow: true, s: i & 1 ? 2 : 1, floor: false }); } });
    later(1.9, () => { FX.text(P.x, P.y - 64, 'Попалась!', C.gold[3] || C.gold[2]); }); later(2.2, () => gain('fly')); later(2.8, () => { if (P.state === 'cast') pSet('move'); }); later(3.3, () => { if (G.taken.bfly === 4) stoneVoice('…спасибо…', .8); });
  } };
  if (!standsAt(3562, M3, 38)) return null; const spot = (act, fn) => () => strollTo(3562, () => { P.face = -1; P.inv = 4; pSet('cast'); P.act = act; fn(); });
  if (q.s === 'sit' && q.who === 'nose' && n < 3) return { s: 'Согнать муху', x: 3544, up: 96, run: spot('heroShoo', () => { later(.24, () => snd('swing', P.x, .5)); later(.34, () => { if (q.s === 'sit') flyOff(); G.taken.bfly = n + 1; }); later(.47, () => snd('swing', P.x, .5)); later(1.1, () => { if (P.state === 'cast') pSet('move'); }); }) };
  if (n === 4) return { s: 'Почесать нос', x: 3544, up: 96, run: spot('heroScratch', () => {
    for (let i = 0; i < 6; i++) later(.5 + i * .33, () => { snd('grind', 3544, .5); for (let j = 0; j < 3; j++) part(3544 + rnd(-4, 4), -M3 - 72, rnd(-14, 14), rnd(6, 30), rnd(.4, .7), pick(C.stone), { g: 210 }); }); later(.62, () => stoneVoice('…левее…', .3)); later(1.55, () => { G.taken.bfly = 5; stoneVoice('…о-о-о…', .9); });
    later(2.25, () => { snd('crumble', STONEX, .7); shake(1.6); spill(3542, -M3 - 34, 150); FX.dust(3546, 12, 16, 40); }); later(2.95, () => { if (P.state === 'cast') pSet('move'); saveGame(); });
  }) };
  return null;
}

/* ---------- удары по камню и по стоящему молоту ---------- */
const RAP = { n: 0 }, RAPS = { 3: '…ай…', 7: '…я всё чувствую…', 12: '…а нос?..', 18: '…богатырь…' };
function smiteForge(x0, x1, y1, w, o, y0, dir, seen) {
  if (!G.bossDead || G.inBoss || y0 > -M3 || y1 < -M3 - 104 || seen && seen.has(RAP)) return 0; const big = BIGM.s === 'stand' && x1 > BMX - 24 && x0 < BMX + 22, him = x1 > STONEX - 24 && x0 < STONEX + 36; if (!big && !him) return 0; seen && seen.add(RAP);
  const y = clamp((y0 + y1) / 2, -M3 - 80, -M3 - 14), d = dir || P.face, near = big && (!him || Math.abs(P.x - BMX) < Math.abs(P.x - STONEX) - 20);
  if (near) { BIGM.ring = .7; const x = BMX - 14 * d; snd('bong', x, .55); FX.sparks(x, -M3 - 22, -d, 9); shake(1.4); return 0; }
  const x = clamp(P.x + P.face * 26, STONEX - 22, STONEX + 34); snd('tapStone', x, 1.1); snd('stone', x, .5); FX.stone(x, y, -d, 70); FX.sparks(x, y, -d, 6); if (FLY.s === 'sit' && FLY.who === 'nose') flyOff(); const s = RAPS[++RAP.n]; if (s) later(.35, () => stoneVoice(s, .5)); return 0;
}

/* ---------- молот ---------- */
function maulPrompt() {
  const q = BIGM; if (q.s !== 'stand' || G.inBoss || !G.bossDead || !standsAt(3622, M3, 20)) return null;
  return { s: 'Взять молот', x: BMX - 4, up: 84, run: () => {
    if (q.heat > .3) { snd('sizzle', BMX, .6); FX.text(P.x, P.y - 64, 'Пусть остынет', C.ember[3]); return; }
    strollTo(3619, () => {
      P.face = 1; pSet('cast'); P.act = 'heroHeave'; P.inv = 7; Object.assign(q, { s: 'take', t: 0, k: 1, pull: 0, glow: 0 }); snd('tapWood', BMX, .8); const tug = (t, v) => { later(t, () => { snd('creak', BMX, .8 * v); snd('grunt', P.x, .5 * v); }); later(t + .1, () => { snd('stone', BMX, .5 * v); FX.stone(BMX - 14, -M3, 3, 46); FX.dust(BMX - 8, 6, 18, 20); shake(.7 * v); }); }; tug(.52, .8); tug(1.04, 1); tug(1.56, 1.2);
      later(1.72, () => { snd('gem2', BMX, .8); snd('rumble', BMX, .4); }); later(2.2, () => { snd('shrink', BMX, 1.4); q.k = .999; P.act = 'heroFlop'; P.t = 0; BAG.arm = 'maul'; if (!BAG.arms.includes('maul')) BAG.arms.push('maul'); refit(); G.taken.bmaul = 1; saveGame(); lamp(BMX, -M3 - 30, 96, '#ffe6a8', .4); FX.ring(BMX, -M3 - 24, 60, '#ffe6a8', .3); });
      later(2.45, () => { snd('fall', P.x, .8); FX.dust(P.x - 12, 9, 12, 40); shake(2); kick(0, 3); }); later(2.98, () => { FX.text(P.x - 8, P.y - 50, 'По руке!', C.gold[2]); longer(.3); });
      later(4.1, () => { snd('win'); lamp(P.x, P.y - 66, 96, '#ffe2a0', .6); FX.ring(P.x + 6, P.y - 74, 52, '#fff0c0', .4); shake(1); for (let i = 0; i < 24; i++) part(P.x + rnd(-10, 18), P.y - rnd(50, 90), rnd(-30, 30), rnd(-46, 14), rnd(.5, 1.2), pick(C.gold), { g: 20, glow: true, floor: false }); gain('maul'); G.offer = null; }); later(5.5, () => { if (P.state === 'cast') pSet('move'); });
    });
  } };
}
/* молот тает на глазах: несколько уменьшенных обликов, каждый посчитан заново по своим клеткам */
const SHRINK = [.86, .72, .6, .5, .42], shrunk = i => forged('shrunk' + i, () => { const k = SHRINK[i], b = new Buf(200, 200); b.blitRot(bigMaul(BMA, 0), 100, 100, 100, 100, 0, k, k); return b.canvas(); });

/* ---------- последний обруч ---------- */
/* s: lie — обруч лежит на наковальне, set — в него вложен рог, fly — рог в воздухе, gone — на поясе */
const ANVX = 3346, ANVH = M3 + 47, HOOP = { s: 'lie', t: 0, x: 0, h: 0, a: 0, lent: false };
const hoopArt = h => forged('hoop' + h, () => { const b = new Buf(15, 9), c = h ? HEATS : MINE.copper, o = h ? 2 : 0; b.ellipse(7.5, 4.6, 6, 3, (x, y) => c[clamp((y < 4 ? 4 : 2) + (x > 9 ? 1 : 0) + o, 0, c.length - 1)]); b.ellipse(7.5, 4.2, 3.8, 1.5, 0); b.d.forEach((v, i) => { const x = i % 15, y = i / 15 | 0; if (((x + .5 - 7.5) / 3.8) ** 2 + ((y + .5 - 4.2) / 1.5) ** 2 < 1) b.d[i] = 0; }); return b.outline(EDGE).canvas(); });
const horncArt = c => forged('hornc' + c, () => { const q = c ? WEAPON.hornc : WEAPON.horn, b = new Buf(q.w + 2, q.h + 2); b.blit(q, 1, 1); return b.outline(EDGE).canvas(); });
function anvilPrompt() {
  if (!G.bossDead || G.inBoss || G.taken.banv || HOOP.s !== 'lie' || !standsAt(3324, M3, 30)) return null; const has = BAG.arms.includes('maul');
  return { s: has ? 'Оковать рог' : 'Осмотреть обруч', x: ANVX, up: 66, run: () => {
    if (!has) { snd('ting', ANVX, .4); FX.text(P.x, P.y - 66, 'Обруч как раз по рогу', C.gold[2]); later(1.4, () => FX.text(P.x, P.y - 66, 'Ударить бы. Чем потяжелее', C.ember[3])); return; }
    strollTo(3333, () => {
      P.face = 1; pSet('cast'); P.act = 'heroPlace'; P.inv = 6; later(.68, () => { HOOP.s = 'set'; snd('tapIron', ANVX, .7); snd('ting', ANVX, .25); });
      later(1, () => { pSet('cast'); P.act = 'heroBong'; HOOP.lent = true; HOOP.x0 = P.x; P.L = dressed({ ...BAG.on, arm: 'maul' }); snd('hop' in SFX ? 'hop' : 'jump', P.x, .5); }); later(1.62, () => snd('jump', P.x)); later(1.82, () => snd('swing2', P.x, 1.2));
      later(1 + BONGT, () => { snd('bong', ANVX, 1.25); snd('ting', ANVX, .9); snd('slam', ANVX, .7); freeze(.11); shake(7); kick(2, 5); zoom(ANVX, -ANVH, .03); buzz('big'); FX.ring(ANVX, -ANVH - 3, 70, '#ffe2a0', .34); lamp(ANVX, -ANVH - 8, 104, '#ffcf7a', .4); FX.sparks(ANVX, -ANVH - 3, 1, 22); FX.sparks(ANVX, -ANVH - 3, -1, 18); FX.embers(ANVX, -ANVH - 4, 14, 110); Object.assign(HOOP, { s: 'fly', t: 0, x: ANVX, h: ANVH + 5, a: 0 }); });
      later(2.18, () => { snd('land', P.x); FX.dust(P.x, 9, 12, 40); shake(1.6); }); later(2.36, () => { FX.text(P.x, P.y - 70, 'С одного удара!', C.gold[3] || C.gold[2]); longer(.3); });
      later(1 + CATCHT, () => { HOOP.s = 'gone'; snd('ting', P.x, .8); snd('win', undefined, .7); lamp(P.x + 8, P.y - 42, 70, '#ffd975', .5); G.horn = (G.horn | 0) + 1; P.flasks = flaskMax(); G.taken.banv = 1; G.cards.push({ id: 'hoop', n: 1, t: 0 }); saveGame(); for (let i = 0; i < 16; i++) part(P.x + rnd(-4, 14), P.y - rnd(40, 56), rnd(-30, 30), rnd(-50, 10), rnd(.4, .9), pick(C.gold), { g: 60, glow: true, floor: false }); });
      later(4.1, () => { if (P.state === 'cast') pSet('move'); suit(); HOOP.lent = false; }); later(4.7, () => { if (onRoom('forge')) stoneVoice('…криво…', .6); });
    });
  } };
}

/* ---------- общее ---------- */
function resetLegacy() { Object.assign(HOOP, { s: G.taken.banv ? 'gone' : 'lie', t: 0, lent: false }); RAP.n = 0; BIGM.ring = 0; BIGM.pull = 0; BIGM.glow = 0; FLY.said = G.taken.bfly | 0; FLY.told = 0; }
function updLegacy(dt) {
  tendFly(dt); const q = BIGM, o = HOOP; o.t += dt; if (q.ring > 0) q.ring = Math.max(0, q.ring - dt);
  if (q.s === 'take') { if (P.state !== 'cast' && q.k >= 1) { q.s = 'stand'; q.pull = 0; return; } const t = q.t += dt; if (q.k >= 1) { q.pull = [.54, 1.06, 1.58].some((a, i) => t > a && t < a + [.32, .34, 9][i]) ? 1 : 0; q.glow = smooth((t - 1.66) / .4); } else { q.k = Math.max(0, q.k - dt * 6.6); if (q.k <= 0) q.s = 'gone'; } }
  if (o.s === 'fly') { const u = o.t / (CATCHT - BONGT); o.x = lerp(ANVX, P.x + 13, smooth(clamp(u * 1.1, 0, 1))); o.h = lerp(ANVH + 5, M3 + 41, u) + Math.sin(clamp(u, 0, 1) * Math.PI) * 58; o.a = u * TAU * 3; if (Math.random() < .6) part(o.x, -o.h, rnd(-8, 8), rnd(-8, 8), rnd(.2, .5), pick(C.gold), { g: 40, glow: true, floor: false }); }
  if (o.lent && P.state === 'cast' && P.act === 'heroBong') P.x = lerp(o.x0, o.x0 - 40, smooth((P.t - .05) / .23)); else if (o.lent && P.state !== 'cast') { o.lent = false; suit(); }
}
/* позади героя: обруч и рог на наковальне */
function backLegacy(X, Y, SX, SY, w) {
  if (!G.bossDead || HOOP.s !== 'lie' && HOOP.s !== 'set' || !onScreen(X(ANVX), w, 60)) return; const x = X(ANVX), y = Y(-ANVH), h = HOOP.s === 'lie' && G.inBoss ? 0 : 1; g.drawImage(hoopArt(h), x - 7, y - 7); if (HOOP.s === 'set') g.drawImage(horncArt(0), x - 6, y - 9); addLight(ANVX, -ANVH - 3, 30 + 3 * Math.sin(G.t * 5), '#ff9a48', .8, .12);
}
/* поверх героя: тающий молот и летящий рог */
function drawLegacy(X, Y, SX, SY, w) {
  const q = BIGM, o = HOOP; if (q.s === 'take' && q.k < 1) { const i = clamp(Math.floor((1 - q.k) * 5), 0, 4), u = 1 - q.k; g.drawImage(shrunk(i), SX(lerp(q.x, P.x + 6, u)) - 100, SY(lerp(-q.h, P.y - 20, u)) - 100); addLight(q.x, -q.h, 90, '#ffe6a8', 1, .3 * q.k); }
  if (o.s === 'fly') { whirl(horncArt(1), SX(o.x), SY(-o.h), Math.round(o.a / .26) * .26); addLight(o.x, -o.h, 40, '#ffd27a', .8, .16); }
}
/* искра на том, что ещё не взято; руна на молоте разгорается, когда он поддаётся */
const twink = (x, y, seed) => { const u = (G.t * .36 + seed) % 1; if (u > .15) return; const r = Math.round(Math.sin(u / .15 * Math.PI) * 4); if (r < 1) return; g.fillStyle = '#fff2c4'; g.fillRect(x, y - r, 1, r * 2 + 1); g.fillRect(x - r, y, r * 2 + 1, 1); if (r > 2) g.fillRect(x - 1, y - 1, 3, 3); };
function glowLegacy(SX, SY, w) {
  if (!G.bossDead || G.inBoss) return; const q = BIGM; g.globalAlpha = 1; if (HOOP.s === 'lie' && onScreen(SX(ANVX), w, 20)) twink(SX(ANVX + 3), SY(-ANVH - 4), .1); if ((q.s === 'stand' || q.s === 'take' && q.k >= 1) && onScreen(SX(BMX), w, 40)) { if (q.s === 'stand' && q.heat < .3) twink(SX(BMX - 12), SY(-M3 - 100), .6); if (q.glow > 0) addLight(BMX, -M3 - 20, 70 * q.glow, '#ffd27a', 1, .3 * q.glow); }
}

/* ---------- прирученная муха ---------- */
/* Сидит под плащом. В драке раз в четверть минуты вылетает, садится врагу на нос — и тот на миг забывает про героя */
const TAME = { s: 'home', x: 0, y: 0, t: 0, cd: 6, f: null, trail: [], buzz: 0, left: false }, NOFLY = new Set(['wisp', 'corbie', 'cinder', 'mimic', 'clinger', 'wail']);
const noseAt = f => { const h = f.head, k = f.L && f.L.k || 1, b = !f.lastP || f.lastP.bx === undefined; return [f.wx(h[0] + (b ? 10 : 6.6) * k), f.wy(h[1] + (b ? 3 : 2) * k)]; };
/* рядом с обычным врагом муха и сама обычная */
const TINY = { up: ['.wv.wv.', '..www..', '.bBbhh.', 'bTBbhr.', '.bbbh..'], down: ['.......', 'vww.wv.', '.vBbvh.', 'bTBbhr.', '.bbbh..'], sit: ['.......', '.vww...', 'vwwbhh.', 'bTBbhr.', '.l.l.l.'], rub: ['.......', '.vww...', 'vwwbhh.', 'bTBbhrl', '.l.l...'] };
const tinyArt = (n, left) => forged('tiny' + n + left, () => { const q = Buf.art(TINY[n], flyPal), b = left ? new Buf(q.w, q.h) : q; if (left) b.blit(q, 0, 0, true); return b.canvas(); });
/* мотает головой и трёт нос свободной рукой */
function itchPose(p, left) { const T = G.ft, k = smooth(Math.min(left / .2, (1.3 - left) / .14)), o = Object.assign({}, p), s = Math.sin(T * 30); o.nod = (p.nod || 0) + s * 10 * k; if (p.hdx !== undefined) o.hdx += s * 1.1 * k; if (p.bx !== undefined && !(p.two > .5)) { o.bx = lerp(p.bx, 9 + Math.sin(T * 23) * 2, k); o.by = lerp(p.by, -7 + Math.cos(T * 23) * 2, k); } return o; }
function updTame(dt) {
  const q = TAME; if (!MOD.fly || P.state === 'die' || G.inBoss && G.foes.every(f => f.boss || f.dead)) { q.s = 'home'; q.trail.length = 0; return; }
  const fit = f => foeAlive(f) && f.aware && !f.boss && !f.fly && !NOFLY.has(f.type) && f.head && f.alt <= 0 && ['idle', 'chase', 'back', 'circle', 'atk', 'alert'].includes(f.state) && Math.abs(f.x - P.x) < 132 && Math.abs(f.y - P.y) < 46; q.t += dt;
  if (q.s === 'home') { const near = G.foes.filter(fit); if (!near.length) return; q.cd -= dt; if (q.cd > 0) return; const f = near.sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0]; Object.assign(q, { s: 'go', t: 0, f, x: P.x - P.face * 4, y: P.y - 34, buzz: 0 }); q.trail.length = 0; }
  const f = q.f, home = [P.x - P.face * 4, P.y - 32]; let to = home; if (q.s !== 'back') { if (!f || f.dead || f.gone || !f.head || q.s === 'go' && q.t > 2.6) { q.s = 'back'; q.t = 0; } else to = noseAt(f); }
  if (q.s === 'sit') { [q.x, q.y] = to; if (!(f.itch > 0)) { q.s = 'back'; q.t = 0; q.cd = 14; } return; }
  const k = 1 - Math.exp(-(q.s === 'go' ? 6.5 : 5) * dt), w = Math.max(0, 1 - q.t * .8) * 14; q.x += (to[0] + Math.sin(G.t * 9) * w + (vnoise(G.t * 5, 1, 9) - .5) * 26 - q.x) * k; q.y += (to[1] + Math.cos(G.t * 11) * w * .6 + (vnoise(G.t * 6, 2, 9) - .5) * 18 - q.y) * k; q.left = to[0] < q.x; q.trail.push([q.x, q.y]); if (q.trail.length > 30) q.trail.shift(); if ((q.buzz -= dt) <= 0) { q.buzz = .45; snd('buzz', q.x, .6); }
  if (q.s === 'go' && q.t > .4 && Math.hypot(q.x - to[0], q.y - to[1]) < 9 && fit(f) && !(f.state === 'atk' && f.atk && f.t > (f.atk.from || .3) - .16)) { q.s = 'sit'; q.t = 0; q.trail.length = 0; f.itch = 1.3; f.plan = []; if (f.state === 'atk') f.set('chase'); shout(f, f.L && f.L.legs4 || BEASTS.has(f.type) ? pick(['Фр-р!', 'Апчхи!']) : pick(['Кыш!', 'Апчхи!', 'Уйди!', 'Муха?!']), C.spark[1]); snd('buzz', f.x, 1.2); }
  if (q.s === 'back' && Math.hypot(q.x - home[0], q.y - home[1]) < 9) { q.s = 'home'; q.trail.length = 0; if (q.cd <= 0) q.cd = 5; }
}
function drawTame(SX, SY, w) {
  const q = TAME; if (q.s === 'home' || !onScreen(SX(q.x), w, 20)) return; const x = Math.round(SX(q.x)), y = Math.round(SY(q.y)), sit = q.s === 'sit', f = q.f; g.fillStyle = '#d9d2b4'; if (!sit) for (let i = q.trail.length - 5; i > 0; i -= 4) { g.globalAlpha = .55 * i / 30; g.fillRect(SX(q.trail[i][0]), SY(q.trail[i][1]), 1, 1); } g.globalAlpha = 1;
  g.drawImage(tinyArt(sit ? (G.t * 9 | 0) & 1 ? 'rub' : 'sit' : (G.t * 34 | 0) & 1 ? 'up' : 'down', (sit ? f && f.face < 0 : q.left) ? 1 : 0), x - 3, y - (sit ? 4 : 3));
}
