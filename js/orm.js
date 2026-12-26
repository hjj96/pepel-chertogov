'use strict';
/* Озёрный змей спит под серединой мёртвого озера. Череп у него тот же, что у каменного на лестнице (wyrm.js), только живой.
   С виду — гряда на дне. Когда над ним идёт ладья, он открывает глаз, кольца приходят в движение, голова поднимается из воды за бортом,
   обнюхивает гостя — и тянется к резному дракону на носу: двести лет ухаживает. Всё тело — одна кривая; её точки едут за головой с опозданием.
   x — от WYRMX, h — от дна */
const WYK = 3.8, ORMV = { w: 520, h: 262, ox: 250, oy: 244 }, ORMREST = [[-36, 29, -8], [-72, 20, -14], [-106, 10, -20], [-138, 8, -34], [-156, 22, -52], [-130, 35, -64], [-86, 38, -72], [-34, 35, -76], [18, 31, -78], [68, 37, -80], [110, 28, -80], [142, 8, -80], [168, -14, -80]];
const ORM0 = { s: 'sleep', t: 0, act: '', trip: 0, u: 0, hold: 0, x: -6, h: 24, hd: .05, yaw: .42, roll: 0, jaw: 0, lid: 0, fr: .1, tongue: 0, sniff: 0, look: 0, pupil: .2, wet: 0, stir: 0, wind: 0, mud: 1, cam: 0, out: 0, said: 0, gift: 0, key: '' }, ORM = { ...ORM0, V: {}, tips: [], runs: [], eye: null, nose: null, mouth: null, b: null, cv: null, cost: 0, odd: 0 };
const resetOrm = () => { Object.assign(ORM, ORM0); ORM.V = {}; ORM.tips = []; ORM.runs = []; ORM.eye = ORM.nose = ORM.mouth = null; };
/* пружина без перелёта: голова тяжёлая, рывков у неё нет */
function ormTo(k, to, w, dt) { const O = ORM, v = O.V[k] || 0, a = w * w * (to - O[k]) - 2 * w * v; O.V[k] = v + a * dt; O[k] += O.V[k] * dt; }

/* ---------- кривая тела ---------- */
function ormPath() {
  const O = ORM, T = G.t, W0 = WATERH - BEDH, gx = O.x, gh = O.h, rx = -58 + (gx + 20) * .3, c = Math.cos(O.hd) * Math.cos(O.yaw), s = Math.sin(O.hd), a = 1 + O.stir * 1.6, up = [
    [gx - 46 * c, gh + 46 * s * .8 - 5, -10], [lerp(gx - 46, rx, .35) - 30, lerp(gh, W0, .34) + 4, -18], [rx - 25, lerp(gh, W0, .74), -26], [rx - 2, W0 - 8, -32], [rx + 26, W0 - 40, -40], [rx + 62, 13, -50], [rx + 108, 10, -58], [rx + 148, 38, -62], [rx + 178, W0 + 9, -64], [rx + 208, W0 - 18, -64], [rx + 234, W0 - 24, -64], [rx + 258, W0 + 10, -64], [rx + 270, W0 + 34, -64]];
  return ORMREST.map((r, i) => { const u = smooth(clamp(O.u * 1.55 - i * .045, 0, 1)), k = i < 1 ? .3 : 1, f = i > 7 ? 1 + u * 1.4 : 1; return [lerp(r[0], up[i][0], u) + Math.sin(T * 1.05 - i * .8) * 1.5 * a * k, lerp(r[1], up[i][1], u) + Math.cos(T * .9 - i * .95) * 1.3 * a * k * f, lerp(r[2], up[i][2], u)]; });
}
/* где тело идёт спиной вниз, оно плавно поворачивается вокруг себя: хребет и плавник всегда сверху */
function wyLevel(W, k) {
  const P = W.P, n = P.length, t = new Float32Array(n), q = new Float32Array(n); for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 3)], b = P[Math.min(n - 1, i + 3)], l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; t[i] = (a[0] - b[0]) / l; }
  for (let i = 0; i < n; i++) { let s = 0, m = 0; for (let j = -5; j < 6; j++) if (t[i + j] !== undefined) { s += t[i + j]; m++; } q[i] = -Math.PI * smooth(clamp(-s / m * 1.2 - .06, 0, 1)); }
  return u => { const s = clamp(u * k, 0, W.len - .01), S = W.S; let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = lo + hi >> 1; if (S[m] <= s) lo = m; else hi = m; } return lerp(q[lo], q[hi], (s - S[lo]) / (S[hi] - S[lo] || 1)); };
}
function ormFrame() {
  const O = ORM, k = WYK, b = O.b || (O.b = new Buf(ORMV.w, ORMV.h)), X = x => x + ORMV.ox, Y = h => ORMV.oy - h; b.clear();
  const c = { k, G: [X(O.x), Y(O.h)], z0: 0, hd: O.hd, yaw: O.yaw, roll: O.roll, jaw: O.jaw, lid: O.lid, fr: O.fr, look: [O.look, 0], tongue: O.tongue, pupil: O.pupil, sniff: O.sniff, M: WJ }, J = q => [c.G[0] + q * Math.cos(c.yaw) * Math.cos(c.hd) * k, c.G[1] + q * Math.cos(c.yaw) * Math.sin(c.hd) * k, q * Math.sin(c.yaw) * k];
  const W = wyPath([J(-5), J(-10), ...ormPath().map(p => [X(p[0]), Y(p[1]), p[2]])], 3), L = W.len / k, turn = wyLevel(W, k), girth = u => { const q = smooth(u / 24), t = 1 - Math.pow(clamp((u - L * .5) / (L * .5), 0, 1), 1.5) * .9; return [lerp(4.5, 6.2, q) * t, lerp(4.5, 6, q) * t, lerp(4.8, 6.2, q) * t]; }, S = wyBody(W, k, girth, turn);
  volBegin(b); wyTrunk(c, S, 0, S.len, { twist: turn, fin: u => 5 * smooth((u - 1) / 6) * (1 - smooth((u - L * .55) / (L * .4)) * .35) + 4.5 * smooth((u - L + 8) / 6), scale: 3.2, df: 28, plate: 2.6 }); wyHead(c);
  const M = MERE, lx = M.x - 84 - WYRMX, lh = DECKH + 50 - BEDH, d = Math.hypot(lx - O.x - 30, lh - O.h); volLight({ gap: 5, warm: O.u > .3 && d < 170 ? [X(lx), Y(lh), 120, .62 * smooth(O.u), rgb(255, 176, 92), 20] : null }); volPut(b); if (O.mud > .02) muddy(b, O.mud); b.outline(EDGE); O.cv = b.canvas(O.cv);
  /* откуда капает, где глаз и ноздря — в клетках мира */
  const at = q => [q[0] - ORMV.ox + WYRMX, -(ORMV.oy - q[1]) - BEDH]; O.eye = at(c.eye); O.nose = at(c.nose); O.mouth = at(c.JP(15, -4, 0)); O.tips = [c.JP(12, -6, 0), c.JP(2, -7.6, 2), c.H(-22, 11, 6), c.H(-14, -6, 9), c.H(-16, 2, 10), c.H(-8, -10, 6), S(6, Math.PI), S(14, Math.PI), S(20, Math.PI)].map(at);
  /* где тело проходит сквозь гладь: там лежит вода и пена */
  O.runs = []; const y = ORMV.oy - (WATERH - BEDH + 5), D = b.d; for (let x = 1, a = -1; x < ORMV.w; x++) { const f = D[y * ORMV.w + x] >>> 24 === 255; if (f && a < 0) a = x; if (!f && a >= 0) { if (x - a > 5) O.runs.push([a - ORMV.ox, x - ORMV.ox]); a = -1; } }
}
/* двести лет ила: спящий сливается с дном. Проснулся — ил сползает хлопьями */
function muddy(b, k) {
  const W = b.w, d = b.d, r = DEEPC, c0 = [], S = []; for (let i = 0; i < 8; i++) { S.push(mix(r[Math.min(7, i)], hex('#3a3f34'), .34)); }
  for (let y = 0, i = 0; y < b.h; y++) for (let x = 0; x < W; x++, i++) { const c = d[i]; if (!(c >>> 24)) continue; const q = ((c & 255) * 3 + (c >>> 8 & 255) * 5 + (c >>> 16 & 255) * 2) / 10 / 255, n = vnoise(x / 13, y / 7, 5) * .7 + vnoise(x / 4, y / 3, 8) * .3; d[i] = n < k * .86 ? mix(c, S[clamp(1 + q * 6.4 | 0, 0, 7)], .5 + .42 * k) : mix(c, S[2], .3 * k); }
}
/* песок намело на кольца */
const siltArt = () => made('ormsilt', () => { const W = 392, H = 13, b = new Buf(W, H), r = DEEPC; for (let x = 0; x < W; x++) { const e = Math.min(1, Math.min(x, W - x) / 40), t = (3 + vnoise(x / 21, 2, 9) * 9) * e; for (let y = 0; y < t; y++) b.set(x, H - 1 - y, r[y > t - 1.6 ? 5 : y > t - 4 ? 4 : hash2(x >> 1, y, 3) > .8 ? 4 : 3]); } return b.canvas(); });
function drawOrm(X, Y, w) {
  const O = ORM, x0 = Math.round(X(WYRMX)) - ORMV.ox, yb = Math.round(Y(-BEDH)); if (x0 > w || x0 + ORMV.w < 0) return; const key = O.s === 'sleep' && O.stir < .02 && O.lid < .01 ? 's' + Math.floor(G.t * 6) : G.t; if (!O.cv || O.key !== key && (O.cost < 9 || (O.odd ^= 1))) { O.key = key; const t = performance.now(); ormFrame(); O.cost = lerp(O.cost, performance.now() - t, .08); } /* на слабом телефоне — через кадр */
  g.drawImage(O.cv, 0, 0, ORMV.w, ORMV.oy + 1, x0, yb - ORMV.oy, ORMV.w, ORMV.oy + 1); g.drawImage(siltArt(), Math.round(X(WYRMX)) - 196, yb - 12);
  /* гладь перед шеей и горбами */
  const yw = Y(-WATERH), T = G.t; for (const [a, z] of O.runs) { const l = Math.round(X(WYRMX)) + a, n = z - a; g.fillStyle = '#17262f'; g.fillRect(l - 4, yw - 4, n + 8, 6); g.fillStyle = '#2a4650'; g.fillRect(l - 2, yw - 5, n + 4, 1); for (let i = 0; i < n + 14; i += 3) { const s = Math.sin(T * 3.1 + i * .9) + Math.sin(T * 1.7 - i * .37); if (s < -.2) continue; g.globalAlpha = .5 + s * .22; g.fillStyle = s > .9 ? '#e6f4ee' : '#8fb8ba'; g.fillRect(l - 7 + i, yw - 5 + (i % 6 ? 0 : 1) + (Math.abs(i - n / 2) > n / 2 + 1 ? 1 : 0), 2 + (s > .5 ? 1 : 0), 1); } g.globalAlpha = 1; }
  if (O.eye && O.lid > .12) addLight(O.eye[0], -O.eye[1], lerp(86, 46, smooth(O.u)), '#ffb03a', lerp(.95, .6, smooth(O.u)) * O.lid, lerp(.34, .2, O.u)); if (O.u > .3) addLight(WYRMX + O.x + 10, -(O.h + BEDH) - 6, 104, '#9cc3d0', .5 * smooth(O.u), .05);
}

/* ---------- нрав ---------- */
const ORMACT = { court: 6.4, gift: 5.6, yawn: 4, peek: 0 };
const ormSet = s => { ORM.s = s; ORM.t = 0; ORM.said = 0; };
/* говорит один раз за сцену */
const ormSay = (n, t, k) => { if (ORM.said < n && ORM.t > t) { ORM.said = n; sayF(k); } };
/* дыхание зверя треплет плащ и гребень */
function ormGust(f, dt) { for (const c of [P.cape, P.plume]) if (c && c.w) for (let i = 0; i < c.w.length; i++) c.w[i] -= f * P.face * dt * 16 * (i + 1) / c.w.length; }
function updOrm(dt, sail) {
  const O = ORM, M = MERE, T = G.t, on = aboardBoat() || M.rode && P.air, px = P.x - WYRMX, ph = -P.y + 38 - BEDH, W0 = WATERH - BEDH, bx = M.x - WYRMX, V0 = O.h; O.t += dt; O.wind = 0;
  let x = -6, h = 24 + Math.sin(T * .9) * 1.3, hd = .05, yaw = .42, roll = 0, jaw = 0, lid = 0, fr = .1 + Math.sin(T * .9) * .05, tongue = 0, sniff = 0, u = 0, w = 2.3, look = 0, pupil = .2, stir = 0;
  if (O.s === 'sleep') { if (sail && on && O.trip !== M.trip && Math.abs(bx) < 132) { O.trip = M.trip; O.act = M.trip === 1 ? 'court' : M.trip === 2 && !BAG.charms.includes('scale') ? 'gift' : pick(['yawn', 'peek', 'court', 'yawn']); ormSet('wake'); snd('rumble', M.x, 1.2); snd('hall', M.x); bubbles(WYRMX, -6, 40, 60); } else if (Math.random() < dt * .7 && O.nose) bubbles(O.nose[0] + 3, O.nose[1] + 3, 2, 2); }
  if (O.s === 'wake') { lid = O.t > .3 ? 1 : 0; stir = 1; look = clamp((bx - 20) / 60, -1, 1); fr = .3; hd = -.04; ormSay(1, .6, 'mid'); if (O.t > 1 && O.act !== 'peek' && Math.abs(bx - 58) < 46) { O.hold = 1; if (O.t > 1.7) ormSet('rise'); } if (O.act === 'peek' && O.t > 4.6 || !sail || O.t > 9) ormSet('doze'); }
  const T0 = O.t, risen = O.s === 'rise' || O.s === 'look' || O.s === 'act' || O.s === 'snort';
  if (risen) { u = 1; stir = .7; lid = 1; fr = .42 + Math.sin(T * 1.4) * .08; look = clamp((px - O.x - 20) / 60, -.7, .9); x = clamp(px - 76, -66, 22); h = Math.max(W0 + 62, ph + 26) + Math.sin(T * 1.2) * 2; hd = .27; O.hold = 1; if (!sail || !on && M.wet) ormSet('sink'); }
  if (O.s === 'rise') { w = 2.1; if (T0 < .42) { x = -20; h = 15; u = 0; jaw = 0; } else { x = -96; h = W0 + 84; hd = .02; jaw = .12; fr = .8; look = .5; } if (!O.out && O.h > W0 - 16) { O.out = 1; O.wet = 1; for (const q of [-34, -8, 22, 46]) plop(WYRMX + O.x + q, 1.7, q ? 'splash' : 'plash'); snd('splash', M.x, 1.3); snd('ormcall', M.x); for (let i = 0; i < 46; i++) part(WYRMX + O.x + rnd(-46, 62), -WATERH - 3, rnd(-60, 60), rnd(-250, -70), rnd(.5, 1.1), pick(C.water), { g: 430, floor: false, s: Math.random() < .4 ? 2 : 1 }); shake(4); kick(0, 5); buzz('big'); M.dip = -4; } if (T0 > 2.5) ormSet('look'); }
  else if (O.s === 'look') { /* принюхивается: дважды втягивает воздух, потом выдыхает */
    ormSay(1, .2, O.act === 'gift' ? 'orm2' : 'orm1'); const s = (a, l) => T0 > a && T0 < a + l ? Math.sin((T0 - a) / l * Math.PI) : 0, i = s(.75, .42) + s(1.4, .5), o = s(2.15, .9); sniff = i; O.wind = -i * 1.1 + o * 1.7; x += i * 7 + o * 2; h -= i * 3; w = 3; fr += o * .35; pupil = .2 + i * .1; if (O.sn !== 1 && T0 > .7) { O.sn = 1; snd('sniff', M.x); } if (O.sn === 1 && T0 > 2.1) { O.sn = 2; snd('puff', M.x, 1.2); }
    if (o > .2 && O.nose && Math.random() < dt * 44) part(O.nose[0] + 3, -O.nose[1], rnd(40, 96), rnd(4, 34), rnd(.4, .8), pick(['#7f9ea4', '#a9c2c4', '#5c7a82']), { g: -16, drag: 2.4, s: 2, floor: false }); if (T0 > 3.3) { O.sn = 0; ormSet(ORMACT[O.act] ? 'act' : 'sink'); } }
  else if (O.s === 'act') {
    if (O.act === 'yawn') { const k = smooth((T0 - .7) / .8) * smooth((ORMACT.yawn - .5 - T0) / .7); jaw = k; tongue = k * .3; hd = .16 - k * .5; x = -146 - k * 8; h = DECKH + 60 - BEDH + k * 16; fr = .4 + k * .6; lid = 1 - k * .8; w = 3; if (O.sn !== 1 && T0 > 1.1) { O.sn = 1; snd('ormcall', M.x, 1.2); shake(2); ormSay(1, 0, 'yawn'); } O.wind = k * 2.2; if (k > .6 && O.mouth && Math.random() < dt * 30) part(O.mouth[0], -O.mouth[1] - 10, rnd(60, 130), rnd(-10, 40), rnd(.4, .8), pick(['#7f9ea4', '#a9c2c4']), { g: -10, drag: 2, s: 2, floor: false }); }
    else { /* нос к носу с резной головой */
      const n = bx - 104, a = T0 % 2.6, nudge = T0 > 1.5 ? Math.max(0, Math.sin((T0 - 1.5) * 2.4)) : 0; x = n - 80 + nudge * 8; h = DECKH + 71 - BEDH + Math.sin(T * 1.6) * 2; hd = .02 - nudge * .06; roll = Math.sin(T0 * 1.3) * .16; look = .75; lid = .62 + .2 * Math.sin(T0 * 1.9); pupil = .42; fr = .3 + .2 * Math.sin(T0 * 2.6); w = 2.6; tongue = T0 > 1 && a > .7 && a < 1.25 ? 1 : 0; jaw = tongue * .2;
      if (O.sn !== 1 && T0 > .7) { O.sn = 1; snd('purr', M.x); } if (O.sn === 1 && T0 > 3.4) { O.sn = 2; snd('purr', M.x); } if (nudge > .9 && !O.nk) { O.nk = 1; M.dip = (M.dip || 0) - 1.6; M.sway = (M.sway || 0) + .16; snd('creak', M.x, .6); } if (nudge < .1) O.nk = 0;
      if (O.act === 'gift') { ormSay(1, .6, 'gift'); if (!O.gift && T0 > 1.7) { O.gift = 1; snd('knock', M.x); M.dip = (M.dip || 0) - 1.4; G.loot.push({ x: M.x - 28, h: DECKH, loot: 'scale', n: 1, t: 0, boat: 1 }); } } else { ormSay(1, .5, 'orm3'); ormSay(2, 4.4, 'orm4'); } }
    if (T0 > ORMACT[O.act]) { O.sn = 0; ormSet('sink'); } }
  else if (O.s === 'snort') { const k = smooth(T0 / .16) * smooth((1.3 - T0) / .4); x -= 26 * k; h += 16 * k; hd = -.12 * k + .1; jaw = k * .75; fr = 1; w = 6; lid = 1; pupil = .1; O.wind = k * 3; if (T0 > .22 && T0 < .8 && O.nose) for (let i = 0; i < 3; i++) part(O.nose[0], -O.nose[1], rnd(110, 260), rnd(0, 90), rnd(.3, .7), pick(C.water), { g: 240, floor: false, s: Math.random() < .5 ? 2 : 1 }); if (!O.sn && T0 > .24) { O.sn = 1; snd('boar', M.x, .8); snd('splash', M.x); shake(3); if (on) strikePlayer({ dmg: Math.min(6, Math.max(0, P.hp - 1)), stam: 34, x: WYRMX + O.x, push: 150, parry: false, cut: 0 }); ormSay(1, 0, 'ormhit'); } if (T0 > 1.4) { O.sn = 0; ormSet('sink'); } }
  if (O.s === 'sink') { const T1 = O.t; x = -14; h = 26; hd = .3; lid = T1 < 1.4 ? 1 : 0; look = .5; w = 1.75; fr = .2; stir = .6; if (T1 > .5) O.hold = 0; if (O.out && O.h < W0 + 20) { O.out = 0; for (const q of [-20, 14, 44]) plop(WYRMX + O.x + q, 1.4, 'splash'); snd('splash', M.x); shake(2); M.dip = -3; if (sail) M.v += M.go0 * 26; } if (O.out === 0) ormSay(1, 1.5, 'after'); if (T1 > 3.4) ormSet('doze'); }
  if (O.s === 'doze') { O.hold = 0; if (O.t > 1) ormSet('sleep'); }
  /* ил, камера и слова паромщика */
  O.mud = clamp(O.mud + (O.s === 'sleep' ? dt * .09 : -dt * .8), 0, 1); if (O.mud > .1 && O.mud < .9 && O.s !== 'sleep' && Math.random() < dt * 40) part(WYRMX + O.x + rnd(-60, 100), BEDH * -1 - rnd(8, 60), rnd(-14, 14), rnd(-8, 16), rnd(.8, 1.6), pick([DEEPC[4], DEEPC[5], DEEPC[3]]), { g: 14, drag: 1, floor: false });
  O.cam = clamp(O.cam + (O.hold && on ? dt * .9 : -dt * .7), 0, 1); if (FERRY) { FERRY.mum = O.cam > .2; const k = smooth(O.cam), tall = V.w < 340; FERRY.barkX = Math.round((tall ? 40 : 118) * k); FERRY.barkY = tall ? Math.round(-78 * k) : 0; }
  for (const [k, to, q] of [['x', x, w], ['h', h, w], ['hd', hd, w * 1.2], ['yaw', yaw, 2.4], ['roll', roll, 3], ['jaw', jaw, 7], ['lid', lid, 7], ['fr', fr, 5], ['tongue', tongue, 11], ['look', look, 7], ['pupil', pupil, 7], ['stir', stir, 2], ['u', u, u ? 1.7 : 1.5]]) ormTo(k, to, q, dt); O.sniff += (sniff - O.sniff) * Math.min(1, dt * 14);
  /* моргает целиком, как большая ящерица */
  { const c = T % 4.7; if (O.lid > .7 && c < .26) O.lid = Math.min(O.lid, 1 - Math.sin(c / .26 * Math.PI)); }
  if (O.wind && on) ormGust(O.wind, dt); O.wet = Math.max(0, O.wet - dt * .2); if (O.u > .3 && O.tips.length) { const n = O.wet * 64 + .6; if (Math.random() < dt * n) { const q = pick(O.tips); if (q[1] > WATERH + 4) part(q[0] + rnd(-4, 4), -q[1], rnd(-6, 6), rnd(0, 30), rnd(.5, 1), pick(C.water), { g: 420, floor: false }); } }
  if (O.u > .2 && O.runs.length && Math.random() < dt * 2.4) { const r = pick(O.runs); M.rings.push({ x: WYRMX + (r[0] + r[1]) / 2, t: 0, a: .9 }); if (M.rings.length > 14) M.rings.shift(); }
  if ((O.stir > .3 || Math.abs(O.h - V0) > .5) && Math.random() < dt * 8) bubbles(WYRMX + rnd(-130, 90), rnd(2, 20), 1);
}
/* ударили по морде */
function hitOrm(x0, x1, y0, y1) { const O = ORM; if (!O.out || !['look', 'act'].includes(O.s) || O.h < WATERH - BEDH + 30) return 0; const x = WYRMX + O.x, y = -(O.h + BEDH); if (x1 < x - 34 || x0 > x + 66 || y1 < y - 26 || y0 > y + 30) return 0; O.sn = 0; ormSet('snort'); snd('thunk', x, 1.1); FX.sparks && FX.sparks(clamp(P.x + P.face * 26, x0, x1), y, P.face, 6); return 1; }

/* камера берёт в кадр и ладью, и того, кто к ней поднялся */
const ormEye = tx => ORM.cam > 0 ? lerp(tx, clamp(WYRMX + (V.w < 340 ? 4 : -6), P.x - V.w / 2 + 34, P.x + V.w / 2 - 34), smooth(ORM.cam)) : tx;

/* ---------- подарок ---------- */
Object.assign(MOD, { save: 0 }); Object.assign(MOD0, { save: 0 });
CHARMS.scale = { name: 'Чешуя озёрного змея', what: 'Спасает от одного смертельного удара. Силу ей возвращает очаг.', mod: { save: 1 } };
HOWTO.scale = 'Кто-то в Мёртвом озере дарит подарки деревянной голове на носу ладьи. Прокатись дважды.'; PRIZES.push('scale');
/* чешуя треснула, но удержала */
function scaleSaves() {
  if (!MOD.save || P.spared) return false; P.spared = true; P.hp = P.chip = Math.max(1, Math.round(maxHp() * .18)); P.rally = 0; const x = P.x, y = P.y - 24; snd('parry', x, .7); snd('ormcall', x, .8); buzz('parry'); freeze(.2); G.slow = .5; shake(4); G.redness = .3;
  FX.ring(x, y, 54, '#7fe0d8', .4); FX.ring(x, y, 30, '#e8fff8', .22); lamp(x, y, 150, '#7fe0d8', .5); for (let i = 0; i < 30; i++) { const a = rnd(TAU), v = rnd(60, 220); part(x, y, Math.cos(a) * v, Math.sin(a) * v - 40, rnd(.4, .9), pick(['#7fe0d8', '#3f9a98', '#d8fff4']), { glow: true, g: 340, s: Math.random() < .3 ? 2 : 1 }); } FX.text(x, P.y - 62, 'Чешуя удержала', '#a8f0e4'); return true;
}
