'use strict';
/* Новые удары Нёкка и Бьярки.
   Нёкк мешает омут посохом, как котёл: под ногами у героя закручивается воронка, тянет к себе, а потом из неё бьёт водяной столб. Вынырнул мимо — тут же уходит обратно под воду.
   Бьярки не ждёт, пока завязшая секира отпустит сама: рвёт её из пола вместе с половицами. А на того, кто пьёт, натравливает медведя. */

/* ---------- воронка ---------- */
/* s: spin — крутится и тянет, col — бьёт столб, out — колдовство сорвано, вода успокаивается. Крутится T секунд, за .42 до столба над ней блеснёт красным */
const EDDY = { q: [], art: [], jet: [], R: 37 };
Object.assign(SFX, {
  /* вода пошла по кругу: рокочет всё выше и быстрее */
  eddy: (v, p, a) => { a.n({ type: 'bandpass', f: 220, f2: 980, d: 1.15, a: .6, v: .34 * v, q: 1.5, pan: p, echo: .2 }); a.o({ w: 'triangle', f: 54, f2: 132, d: 1.15, a: .7, v: .34 * v, trem: 11, pan: p }); a.n({ type: 'highpass', f: 3200, d: .9, a: .5, v: .05 * v, dl: .2, pan: p }); },
  /* столб: удар снизу, шипение вверх, шлепок обратно */
  spout: (v, p, a) => { a.o({ f: 132, f2: 40, d: .42, v: .9 * v, pan: p }); a.n({ type: 'lowpass', f: 2600, f2: 420, d: .62, a: .01, v: .62 * v, pan: p, echo: .2 }); a.n({ type: 'highpass', f: 2200, f2: 5200, d: .42, a: .03, v: .16 * v, pan: p }); a.n({ type: 'lowpass', f: 1100, f2: 160, d: .5, a: .02, v: .4 * v, dl: .52, pan: p, echo: .3 }); },
});
Object.assign(VARY, { eddy: .05, spout: .07 }); Object.assign(LOUD, { eddy: 1.5, spout: 1.3 });
function eddyAt(f, x, T, hot) { const q = { f, x: clamp(x, ARENA.x0 + 32, ARENA.x1 - 32), T, hot, t: 0, t1: 0, k: 0, a: rnd(9), s: 'spin', seed: Math.random() * 99 | 0, hit: false, g1: false }; EDDY.q.push(q); snd('gurgle', q.x, .8); snd('eddy', q.x, 1); ripple(q.x, 1.4); return q; }
function updEddies(dt) {
  if (!EDDY.q.length) return;
  for (const q of EDDY.q) {
    const f = q.f; q.t += dt; if (q.s === 'out') { q.k = Math.max(0, q.k - dt * 3); q.a += dt * 3; continue; }
    if (q.s === 'spin') {
      const u = q.t / q.T, dx = q.x - P.x; q.k = smooth(Math.min(1, q.t / .3)); q.a += dt * (5 + 17 * u * u); if (f.dead || f.gone || ['cast', 'kneel', 'reel', 'recoil', 'die'].includes(f.state)) { q.s = 'out'; q.t1 = q.t; continue; }
      /* тянет к середине. Кувырок, прыжок и удар уходят, просто стоять нельзя */
      if (Math.abs(dx) < 64 && !P.air && wetHere(P.x, P.y) && !['roll', 'hop', 'die', 'riposte'].includes(P.state)) P.x += Math.sign(dx) * Math.min(Math.abs(dx), (30 + 18 * u) * q.k * dt);
      if (Math.random() < dt * (16 + 44 * u)) { const a = rnd(TAU), r = rnd(.55, 1) * EDDY.R * q.k; part(q.x + Math.cos(a) * r, 9 + Math.sin(a) * r * .27, -Math.sin(a) * (40 + 60 * u), rnd(-46, -8), rnd(.2, .42), pick(WETC), { g: 260, wet: true, floor: false }); }
      if (u > .6 && Math.random() < dt * 70 * u) part(q.x + rnd(-13, 13), rnd(4, 14), rnd(-16, 16), rnd(-150, -40), rnd(.2, .5), pick(q.hot ? COLD.slice(2) : WETC), { g: 300, wet: !q.hot, glow: q.hot, floor: false });
      if (!q.g1 && q.t > q.T - .42) { q.g1 = true; FX.glint(q.x, -15, true); G.glints[G.glints.length - 1].big = true; }
      if (q.t >= q.T) { q.s = 'col'; q.t1 = q.t; snd('spout', q.x, 1.2); snd('splash', q.x, .9); shake(4.6); kick(0, -7); ripple(q.x, 3); ripple(q.x, 2); waterUp(q.x, 30, 330, 13); for (let i = 0; i < 26; i++) part(q.x + rnd(-8, 8), -rnd(10, 90), rnd(-70, 70), rnd(-240, -40), rnd(.6, 1.1), pick(WETC), { g: 460, wet: true, floor: false, s: Math.random() < .45 ? 2 : 1 }); if (q.hot) { coldPuff(q.x, -40, 18, 150); } }
    } else {
      const w = q.t - q.t1; q.a += dt * 6; q.k = Math.max(0, 1 - w * 1.3); if (w > .2) continue; const m = OMUT.shade; if (m && m.state !== 'up' && Math.abs(m.x - q.x) < 24) { m.burst(1); FX.text(q.x, -112, 'Своего же', C.gold[2]); }
      if (!q.hit && Math.abs(P.x - q.x) < 26 && P.y > -112) { const r = strikePlayer({ dmg: q.hot ? 26 : 24, stam: 50, x: q.x + (P.x > q.x ? -6 : 6), push: 130, unblock: true, fell: true, cut: -86, src: f }); if (r !== 'none') q.hit = true; if (r === 'hit' && P.state === 'downed') { P.vy = -330; P.vx *= .8; } }
    }
  }
  EDDY.q = EDDY.q.filter(q => q.s === 'spin' || q.t - q.t1 < (q.s === 'col' ? .95 : .4));
}
/* вода воронки: рукава пены закручиваются внутрь, середина проваливается, дальняя стенка светлее ближней */
function eddyArt(n, q) {
  const o = EDDY.art[n] || (EDDY.art[n] = { b: new Buf(84, 38), cv: document.createElement('canvas') }), b = o.b.clear(), W = MIRE.water, R = Math.max(1, EDDY.R * q.k), u = q.s === 'spin' ? Math.min(1, q.t / q.T) : 1, deep = (2 + 9 * u) * q.k, H = R * .27, foam = hex('#eef6e4'), st = q.a * 4 | 0, arm = q.a / TAU * 3;
  for (let y = 0; y < 38; y++) for (let x = 0; x < 84; x++) {
    const dx = (x - 41.5) / R; if (dx < -1 || dx > 1) continue; let r = Math.abs(dx), dy = 0; for (let i = 0; i < 4; i++) { dy = (y - 11 - deep * Math.pow(1 - Math.min(1, r), 1.6)) / H; r = Math.hypot(dx, dy); } if (r > 1 || r > .82 && hash2(x >> 1, y, st) < (r - .82) / .18) continue;
    const ph = Math.atan2(dy, dx) / TAU * 3 + 1.55 * Math.log(r + .14) - arm, fr = ph - Math.floor(ph), k = 1.1 + r * 2.7 + (dy < 0 ? 1.1 : -.5) * (1 - r) * u + (fr < .3 ? 1.5 : fr > .8 ? -1.2 : 0); let c = W[clamp(Math.round(k), 0, 6)];
    if (r < .13 + .07 * u) c = W[0]; else if (fr < .1 + .06 * u) c = hash2(x >> 1, y, st) > .3 && r > .3 ? foam : W[7]; if (q.hot && r < .5 && fr < .42) c = mix(c, COLD[r < .26 ? 4 : r < .38 ? 3 : 2], .35 + .55 * u); b.set(x, y, c);
  }
  return b.canvas(o.cv);
}
/* столб: вода встаёт стеной, наверху раскрывается зонтом, зонт опадает по сторонам, и всё садится обратно */
function spoutArt(n, q, w) {
  const o = EDDY.jet[n] || (EDDY.jet[n] = { b: new Buf(116, 142), cv: document.createElement('canvas') }), b = o.b.clear(), W = MIRE.water, cx = 58, y0 = 134, up = easeOut(clamp(w / .16, 0, 1)), dn = clamp((w - .3) / .48, 0, 1), H = Math.max(2, 106 * up * (1 - dn * dn)), foam = hex('#dfe9d6'), st = w * 24 | 0, slim = 1 - dn * .35, k0 = clamp(w / .1, 0, 1) * clamp((.78 - w) / .3, 0, 1);
  /* струя сужается к концу, по гребню светлее. h — разброс у каждой свой, чтобы фонтан не был зеркальным */
  const h = i => hash2(i, q.seed, 31), jet = (L, r0, r1, c) => { for (let i = 0; i + 3 < L.length; i += 2) { const u = i / (L.length - 2), v = (i + 2) / (L.length - 2); b.capsule(L[i], L[i + 1], lerp(r0, r1, u), L[i + 2], L[i + 3], lerp(r0, r1, v), W[c]); } b.path(L.slice(0, Math.max(4, L.length - 4)), W[Math.min(7, c + 2)]); };
  /* зонт: пряди сходят с верхушки наружу и вниз */
  const open = clamp((w - .1) / .5, 0, 1); if (open > .02) for (const d of [-1, 1]) [[30, 74, 3.2, 4], [21, 50, 3.4, 4], [12, 28, 3.2, 5]].forEach(([r, f, t, c], n) => { const z = h(n + d * 4 + 9), L = [], m = 9; for (let i = 0; i <= m; i++) { const a = i / m * open; L.push(cx + d * (3 + r * (.74 + z * .5) * a * (1.1 - .1 * a)), Math.min(y0 + 2, y0 - H + 7 - 9 * a * (1 - a) + f * (.8 + z * .5) * a * a * 1.5)); } jet(L, t * slim, .8, c); });
  for (let j = 0; j < H; j++) {
    const z = j / H, hw = (8.2 + 9 * Math.exp(-j / 8) + 4.4 * Math.exp(-((z - .9) ** 2) / .01) + Math.sin(j * .19 - w * 26) * .8) * Math.sqrt(clamp((1 - z) * 10, 0, 1)) * slim, ox = Math.sin(j * .06 - w * 12) * 1.7 * z;
    for (let x = Math.floor(-hw - 2); x <= hw + 2; x++) {
      const e = x / Math.max(1, hw); if (Math.abs(e) > 1 + (vnoise(j / 5 + (x > 0 ? 40 : 0), w * 12, q.seed) - .5) * .36) continue; const s = vnoise((x + 60) / 2, (j - w * (dn > 0 ? 60 : 300)) / 17, q.seed);
      let c = W[clamp(Math.round(4.3 + (s > .6 ? 1.3 : s < .36 ? -1.5 : 0) + (e > .45 ? .8 : e < -.45 ? -.9 : 0) + (z > .82 ? 1 : 0)), 2, 7)]; if (z > .9 && hash2(x, j, st) > .45 || Math.abs(e) > .84 && hash2(x > 0 ? 1 : 2, j >> 1, st) > .66) c = z > .9 ? foam : W[7]; if (q.hot && Math.abs(e) < .5) c = mix(c, COLD[s > .6 ? 3 : s > .38 ? 2 : 1], .8 * (1 - z * .4)); b.set(Math.round(cx + ox + x), y0 - j, c);
    }
  }
  /* венец у подножия: вода встаёт воротником и загибается наружу */
  if (k0 > .05) for (const d of [-1, 1]) [[36, 9, 3.6, 3], [28, 18, 3.8, 4], [18, 27, 3.6, 5]].forEach(([r, H1, t, c], n) => { const z = h(n + d * 7 + 40), L = []; for (let i = 0; i <= 8; i++) { const a = i / 8; L.push(cx + d * (6 + (r * (.8 + z * .4) - 6) * a), y0 - Math.sin(Math.pow(a, .8) * 2.4) * H1 * (.7 + z * .6) * k0); } jet(L, t * (.4 + .6 * k0), .7, c); });
  b.outline(hex('#0b1615')); for (let j = 0; j < 8; j++) for (let i = 0; i < 116; i++) if (j > 1 || hash2(i, j, st) > .5) b.set(i, y0 + j, 0);
  for (let i = 0; i < 26; i++) { const x = (i / 25 - .5) * 66, h = hash2(i, st >> 2, q.seed); if (h < .56 * clamp((.9 - w) / .4, 0, 1)) b.rect(Math.round(cx + x), y0 + (h * 9 | 0) % 3, 1 + (h * 20 | 0) % 3, 1, foam); } return b.canvas(o.cv);
}
function drawEddies(X, Y, w) { let n = 0; for (const q of EDDY.q) { const x = X(q.x); if (q.k < .04 || x < -50 || x > w + 50) continue; const c = eddyArt(n++, q), y = Y(0) + 9; g.globalAlpha = Math.min(1, q.k * 1.6); g.drawImage(c, x - 42, y - 11); g.globalAlpha = 1; const u = q.s === 'spin' ? Math.min(1, q.t / q.T) : 1; addLight(q.x, 10, 46, q.hot ? LAMPC : '#9fc8b0', q.k * (q.hot ? .3 + .36 * u : .5), q.hot ? .16 : .12); } }
function drawSpouts(X, Y, w) { let n = 0; for (const q of EDDY.q) { const x = X(q.x), t = q.t - q.t1; if (q.s !== 'col' || t > .8 || x < -60 || x > w + 60) continue; g.drawImage(spoutArt(n++, q, t), x - 58, Y(0) + 9 - 134); addLight(q.x, -44, q.hot ? 74 : 84, q.hot ? LAMPC : '#9fc8b0', (q.hot ? .62 : .6) * (1 - t / .8), q.hot ? .16 : .12); } }
{
  const d0 = drawOmut, u0 = updOmut, r0 = resetOmut; resetOmut = function () { EDDY.q = []; return r0(); }; updOmut = function (dt) { u0(dt); updEddies(dt); };
  drawOmut = function (X, Y, w, dt, SX, SY) { drawEddies(X, Y, w); d0(X, Y, w, dt, SX, SY); drawSpouts(X, Y, w); };
}

/* ---------- Нёкк: мешает омут, как котёл ---------- */
{
  /* крюк с фонарём уходит в воду и ходит там по кругу; столб он выдёргивает из омута посохом */
  const stir = (a, o = {}) => ({ ln: 11 + Math.cos(a) * 1.6, hx: 2 + Math.cos(a) * .6, hy: 4.6 + Math.sin(a) * .7, tw: .5 + Math.cos(a) * .3, hdx: 3, hdy: 1.8, nod: 15, jaw: .3, ax: 13.6 + Math.cos(a) * 2.4, ay: 3 + Math.sin(a) * 2.2, ab: 4, wa: 21 + Math.sin(a + .6) * 7, bx: 8, by: 11, op2: .6, f1x: 10, f2x: -6.6, ...o });
  const raise = o => ({ ln: -6, hx: -2, hy: .6, tw: -.3, hdx: .2, hdy: -1.8, nod: -27, jaw: 1, ax: 12, ay: -10, ab: 3, wa: -84, bx: 14, by: -2, bb: 2, op2: 1, f1x: 7, f2x: -6.6, flare: 1, ...o }), dip = o => stir(1.6, { ln: 15, hx: 3, hy: 6.4, hdy: 2.6, ay: 7, wa: 25, nod: 24, jaw: .6, ...o });
  const lift = { ln: 3, hx: -1, hy: 2, tw: -.2, hdx: 2, hdy: .2, nod: 1, ax: 9, ay: -3, ab: 5, wa: -104, bx: 11, by: 7, op2: .7, f1x: 7, f2x: -6.4 };
  const rounds = (t0, n, dt, o) => Array.from({ length: n }, (_, i) => [t0 + i * dt, stir(i * TAU / 4, o), linear]);
  nkAnim('nkStir', [[0, NK_IDLE], K(.22, lift), ...rounds(.4, 11, .095), K(1.46, dip()), K(1.59, raise(), whipL), K(1.94, raise({ nod: -24, ln: -5 }), easeOut), [2.36, NK_IDLE]]);
  nkAnim('nkStirQ', [[0, NK_IDLE], K(.14, lift), ...rounds(.28, 5, .09), K(.74, dip()), K(.86, raise(), whipL), K(1.16, raise({ nod: -24, ln: -5 }), easeOut), [1.56, NK_IDLE]]);
  /* фонаря уже нет: крюк держит обеими руками и дирижирует тремя столбами подряд */
  const B = { burn: 1, two: 1 }, half = o => ({ ln: 2, hx: 0, hy: 2.4, tw: .1, hdx: 2, hdy: 0, nod: -6, jaw: .8, ax: 13, ay: -5, ab: 4, wa: -34, ...B, f1x: 8, f2x: -6.6, flare: .6, ...o }), low = o => ({ ln: 9, hx: 1.6, hy: 4, tw: .4, hdx: 2.8, hdy: 1.4, nod: 12, jaw: .5, ax: 14, ay: 3, ab: 4, wa: 4, ...B, f1x: 9, f2x: -6.6, ...o });
  nkAnim('nkStir2', [[0, NK_FURY], K(.2, { ...lift, ...B }), ...rounds(.36, 9, .105, B), K(1.26, dip(B)), K(1.37, half(), whipL), K(1.6, low()), K(1.77, half({ wa: -52, ay: -7, nod: -12, ln: 0 }), whipL), K(1.98, low({ wa: -8, ay: 1 })), K(2.16, raise({ ...B, burn: 1.2, ax: 10, ay: -12 }), whipL), K(2.5, raise({ ...B, ax: 10, ay: -11.4, nod: -22 }), easeOut), [2.92, NK_FURY]]);
  nkAnim('nkStirQ2', [[0, NK_FURY], K(.14, { ...lift, ...B }), ...rounds(.28, 5, .09, B), K(.74, dip(B)), K(.86, raise({ ...B, ax: 10, ay: -12 }), whipL), K(1.14, raise({ ...B, ax: 10, ay: -11.4, nod: -22 }), easeOut), [1.5, NK_FURY]]);
  const none = { glint: 9, from: 9, to: 9, lo: 0, hi: 0, dmg: 0, unblock: true, mute: true, lock: .4 }, plop = f => { const x = f.x + f.face * 96; snd('splash', x, .7); waterUp(x, 9, 110, 10); }, at = (lead, T) => f => { if (P.state !== 'die') eddyAt(f, P.x + P.vx * lead, T, f.phase === 2); };
  NA.whirl = { ...none, anim: 'nkStir', rest: [.3, .7], cues: [[.38, plop], [.42, at(.24, 1.16)], [1.5, f => snd('nokkH', f.x, 1.2)], [1.58, f => { waterUp(f.x + f.face * 80, 12, 200, 14); snd('swing2', f.x, .9); }]] };
  NB.whirl = { ...none, anim: 'nkStir2', rest: [.25, .6], cues: [[.34, plop], [.4, at(.24, .97)], [.8, at(.2, .97)], [1.2, at(.26, .96)], [1.34, f => snd('nokkH', f.x, 1)], [1.74, f => snd('nokkH', f.x, 1.1)], [2.12, f => { snd('nokkV', f.x, .8); waterUp(f.x + f.face * 40, 14, 200, 16); }]] };
  /* увидел рог: мешает коротко и зло */
  const quick = { ...none, rest: [.3, .6], lock: .3, cues: [[.26, plop], [.3, at(0, .55)], [.76, f => snd('nokkH', f.x, 1.2)], [.85, f => { waterUp(f.x + f.face * 80, 12, 200, 14); snd('swing2', f.x, .9); }]] }; NA.gulp = { ...quick, anim: 'nkStirQ' }; NB.gulp = { ...quick, anim: 'nkStirQ2' };

  /* ---- вынырнул мимо — и сразу обратно ---- */
  const again = (f, t) => {
    if (t < .58 || f.dive0 === f.swept) return; f.dive0 = f.swept; const two = f.phase === 2; if (f.done || P.state === 'downed' || P.state === 'die' || (f.dives | 0) > (two ? 1 : 0) || Math.random() > (two ? .5 : .3)) return;
    f.dives = (f.dives | 0) + 1; f.redive = true; f.plan = []; f.set('sink'); f.t = .16; if (!(f.diveSay > G.t)) { f.diveSay = G.t + 24; nkSay(f, pick(['Не там ищешь.', 'Ещё разок.'])); }
  };
  NA.rise.act = NB.rise.act = again;
  { const act0 = Nokk.prototype.act; Nokk.prototype.act = function (s, dt, d) { act0.call(this, s, dt, d); if (s === 'sink' && this.state === 'under') { if (this.redive) this.uT = rnd(.26, .44); else this.dives = 0; this.redive = false; } }; }

  /* ---- связки ---- */
  NB.reap.next = 1.16;
  { const choose0 = Nokk.prototype.choose; Nokk.prototype.choose = function (d) {
    const two = this.phase === 2, T = two ? NB : NA, cd = this.cd; if (cd.whirl === undefined) cd.whirl = 6;
    if (cd.whirl <= 0 && !OMUT.sham && d > 58 && P.state !== 'downed' && Math.random() < (d > 150 ? .6 : .34)) { cd.whirl = two ? rnd(9, 13) : rnd(12, 17); return [T.whirl]; }
    const L = choose0.call(this, d), q = L[0]; if (this.t0fight < 9 || typeof q !== 'object') return L; const p = Math.random(), k = two ? .55 : .32; if (p > k) return L;
    if (q === T.cut) return [T.cut, T.back, p < k * .5 ? T.spin : NA.claw]; if (q === NA.claw) return [NA.claw, NA.claw, p < k * .4 ? T.gore : T.cut]; if (q === T.back) return [T.back, NA.claw, T.cut]; if (q === NB.reap) return [NB.reap, T.spin]; return L;
  }; }
  /* замах посохом — а бьёт рукой; поднял посох к волнам — а сам наклонил рога */
  SHAMS.set(NA.cut, [.36, .2, (f, d) => d < 104 ? NA.claw : NA.gore]); SHAMS.set(NB.cut, [.3, .24, (f, d) => d < 150 ? NB.reap : NB.gore]); SHAMS.set(NA.knock, [.34, .2, (f, d) => d > 74 ? NA.gore : NA.back]); SHAMS.set(NB.knock, [.34, .24, (f, d) => d > 74 ? NB.gore : NB.spin]);
  THIRST.nokk = (f, d) => {
    if (OMUT.sham) return false; const T = f.phase === 2 ? NB : NA; if (d > 112 && !(f.cd.whirl > 7)) { f.begin(T.gulp); f.t = .08; f.cd.whirl = rnd(9, 13); }
    else if (d > 92) { f.begin(T.gore); f.t = .3; } else f.begin(NA.claw, Math.random() < .5 ? T.cut : T.back); return true;
  };
  BACKS.nokk = f => { f.begin((f.phase === 2 ? NB : NA).spin); f.t = .12; };
}

/* ---------- Бьярки: секира вместе с половицами ---------- */
/* вырванная половица: верх светлее, концы обломаны щепой. С четвёртой по седьмую — обугленный конец ещё тлеет */
const ripPlank = i => made('bjPlank' + i, () => {
  const w = [40, 33, 45, 29][i & 3], h = 8, b = new Buf(w + 4, h + 4), r = HOLM.char, E = HOLM.ember, sd = 7301 + i * 17, hot = i > 3;
  const jag = (y, s) => (hash2(y >> 1, s, sd) * 8 + (y & 1) * 1.6) * (.5 + .5 * Math.abs(y - h * (s === 1 ? .3 : .7)) / h * 2);
  for (let y = 0; y < h; y++) { const a = 2 + jag(y, 1), z = w + 2 - jag(y, 2); for (let x = Math.ceil(a); x < z; x++) {
    const n = vnoise(x / 10, y * .8, sd), end = Math.min(x - a, z - x), u = hot ? smooth((x - w * .5) / (w * .34)) : 0; let k = (y < 2 ? 6 : y < 3 ? 5 : y < h - 2 ? 4 : 2.6) + (n > .64 ? -1 : n < .32 ? .7 : 0); if (end < 2.4 && u < .5) k = 7;
    let c = r[clamp(Math.round(k), 0, 7)]; if (u > .5 + (n - .5) * .5) c = end < 2 || alligator(x, y, sd) ? E[end < 2 ? 4 : 2 + (n * 2 | 0)] : HOLM.burnt[clamp(Math.round(k * .5), 0, 5)]; b.set(x, y + 2, c);
  } }
  for (const x of [8, w - 9]) if (!(hot && x > w / 2)) { b.set(x, 4, r[0]); b.set(x + 1, 4, r[7]); } return b.outline(hex('#0a0706'));
});
HURL.plank = {
  r: 8, hit: { dmg: 16, stam: 28, push: 130, cut: 34, fell: false }, light: null, art: h => spunArt(Object.assign(h, { buf: ripPlank(h.i) }), h.a),
  trail: h => { if (Math.random() < .4) part(h.x, h.y, rnd(-16, 16), rnd(-14, 26), rnd(.2, .5), pick(h.i > 3 && Math.random() < .5 ? C.ember : HOLM.char.slice(4)), { g: 180, floor: false, glow: false }); },
  land: h => { const y = hurlBed(h); snd('tapWood', h.x, 1); snd('crack', h.x, .45); FX.dust(h.x, 5, 10, 46); shatter(ripPlank(h.i), 22, 9, h.x, y, 'wood', 3, Math.sign(h.vx) || 1, .7, { grain: 0 }); if (h.i > 3) FX.embers(h.x, y - 4, 6, 70); },
  met: h => { const f = h.src; if (!f || f.dead || f.immune()) return; f.hurt({ dmg: 24, poise: 28, dir: Math.sign(h.vx) || 1, heavy: true, w: 1.4, cut: 30 }); impact(f.x, f.y - f.mid * 1.5, Math.sign(h.vx) || 1, 30, 1.6); f.say(pick(['Мебель верни.', 'Полегче с полом.'])); },
};
const plankTo = (f, x, y, to, T, i) => { to = clamp(to, ARENA.x0 + 10, ARENA.x1 - 10); const g = 760; G.hurls.push({ kind: 'plank', x, y, vx: (to - x) / T, vy: (ground(to) - 6 - y) / T - g * T / 2, g, t: 0, a: rnd(-.6, .6), va: rnd(7, 12) * (to > x ? 1 : -1), src: f, i }); };
/* пролом в полу: доски обломаны, под ними темно. Остаётся до конца боя, лишние затягиваются. Строка 6 рисунка — верх пола */
const gapArt = i => made('bjGap' + i, () => {
  const w = 46, b = new Buf(w, 20), r = HOLM.char, sd = 7411 + i * 13, e = (y, s) => hash2(y, s, sd) * 5;
  for (let y = 0; y < 9; y++) for (let x = Math.ceil(5 + e(y >> 1, 1) + (y > 5 ? 2 : 0)); x < w - 5 - e(y >> 1, 2) - (y > 5 ? 2 : 0); x++) { const n = vnoise(x / 5, y / 2, sd); b.set(x, y + 6, y > 5 && n > .56 ? HOLM.mud?.[1] ?? r[1] : y < 1 ? hex('#050403') : r[n > .6 ? 1 : 0]); }
  /* обломанные концы досок встали дыбом по обе стороны: клинья, а не волоски */
  for (const d of [-1, 1]) for (let j = 1; j >= 0; j--) { const x = d < 0 ? 5 + j * 6 : w - 6 - j * 6, L = 5 + hash2(j, d + 5, sd) * 4 - j * 2, lean = d * (6 - j * 5 + (hash2(j, d + 9, sd) - .5) * 3), W = 3; for (let i = 0; i <= L; i++) { const u = i / L, X = x + lean * u, z = W * (1 - u * .55); for (let k = 0; k < z; k++) b.set(Math.round(X - z / 2 + k), 8 - i, r[k < 1 ? 6 : k < 2 ? 5 : 3]); if (i > L - 1.4) b.set(Math.round(X), 8 - i, r[7]); } }
  const q = new Buf(w, 20); q.d.set(b.d); q.outline(hex('#0a0706')); for (let y = 0; y < 7; y++) for (let x = 0; x < w; x++) if (!b.get(x, y) && q.get(x, y)) b.set(x, y, q.get(x, y));
  return b.canvas();
});
const GAPS = [];
function gapAt(x) { GAPS.push({ x: Math.round(x), i: Math.random() * 3 | 0, out: 0 }); }
/* щепа — за спиной бойцов, а сама дыра — поверх переднего края пола: его рисуют после них */
function drawGaps(X, Y, dt, front) {
  if (!GAPS.length) return; if (!front) { const live = GAPS.filter(q => !q.out); if (live.length > 5) live[0].out = .001; }
  for (let i = GAPS.length - 1; i >= 0; i--) {
    const q = GAPS[i]; if (!front && q.out && (q.out += dt) > 1) { GAPS.splice(i, 1); continue; } const x = X(q.x); if (x < -30 || x > V.w + 30) continue; const c = gapArt(q.i), y = Y(ground(q.x)) - 6; g.globalAlpha = q.out ? 1 - q.out : 1;
    if (front) g.drawImage(c, 0, 5, c.width, c.height - 5, x - 23, y + 5, c.width, c.height - 5); else g.drawImage(c, 0, 0, c.width, 5, x - 23, y, c.width, 5);
  }
  g.globalAlpha = 1;
}
{ const r0 = resetDream; resetDream = function () { GAPS.length = 0; return r0(); }; }
/* пол трескается и уходит вместе с секирой. Над очагом вместо досок летят угли */
function ripBoards(f) {
  const F = f.face, x = clamp(f.ripX ?? f.x + F * 166, ARENA.x0 + 12, ARENA.x1 - 12), y = ground(x), hot = f.phase === 3; snd('crack', x, 1.25); snd('timber', x, .9); snd('swing2', f.x, 1); shake(6); kick(-F * 3, -6); FX.dust(x, 16, 22, 90);
  if (onCoals(x)) { flingCoals(f, x, y - 12, hot ? 6 : 5, P.x + P.vx * .3, 130, .86); ashBurst(x, y - 4, 44, 34, 18, F, 170); return; }
  gapAt(x); for (let i = 0; i < 16; i++) part(x + rnd(-16, 16), y - rnd(2, 10), rnd(-90, 90) + F * 20, rnd(-210, -50), rnd(.5, 1.1), pick(HOLM.char.slice(3)), { g: 460, s: Math.random() < .5 ? 2 : 1 });
  const at = P.x + P.vx * .34, near = (at - f.x) * F > 40, n = hot ? 4 : 3; for (let i = 0; i < n; i++) plankTo(f, x + rnd(-12, 12), y - rnd(8, 20), i === 0 && near ? at : x + F * [30, 74, 122, -46][i] + rnd(-12, 12), rnd(.78, 1.02), (Math.random() * 4 | 0) + (hot && i & 1 ? 4 : 0));
}
{
  const bj = (n, a) => { ANIM[n] = a.map(([t, p, e]) => [t, p.ed !== undefined ? p : pose({ ...BI_FACE, ...p }), ...(e ? [e] : [])]); ANIM[n].ch = [...CH, ...Object.keys(BI_FACE)]; };
  const stuck = o => ({ ln: 13, hx: 6, hy: 6.2, tw: .6, hdx: 1.6, hdy: 2.2, ax: 13, ay: 11, ab: 3, wa: 394, two: 1, nod: 12, jaw: .5, f1x: 16, f2x: -9, f2p: -.5, ...o }), over = o => ({ ln: -9, hx: -4, hy: 2, tw: -1, hdx: -1.2, ax: -5, ay: -13.6, ab: -5, wa: 226, two: 1, nod: -20, jaw: 1, f1x: 14, f1y: 0, f2x: -9.4, f2p: -.3, ...o });
  /* дёрнул — не идёт. Упёрся ногой, просел, рванул всем телом — и вынес секиру вверх вместе с полом */
  bj('bjRip', [[0, stuck()], [.12, stuck({ ln: 7, hx: 3.6, hy: 6.8, ax: 12.4, ay: 10.6, wa: 391, nod: 2, jaw: .2, brow: -1 }), easeOut], [.2, stuck({ ln: 14, hx: 5, hy: 7.2, wa: 394, nod: 12, jaw: .2, brow: -1 })], [.32, stuck({ ln: 17, hx: 4, hy: 8.6, ax: 12, ay: 12, wa: 395, nod: 18, f1x: 19, f2x: -10, jaw: .1, brow: -1 }), easeOut], [.52, stuck({ ln: 1, hx: -1, hy: 8, tw: .9, ax: 13.4, ay: 9.4, wa: 385, nod: 4, f1x: 20, f2x: -11, jaw: .9, brow: -1 })], [.62, { ln: -4, hx: -2, hy: 4, tw: .3, hdx: .6, ax: 12, ay: -3, ab: 2, wa: 318, two: 1, nod: -14, jaw: 1, f1x: 18, f2x: -10.6 }, whip], [.74, over({ wa: 246, ax: 0, ay: -13, f1x: 17 }), whipL], [.9, over()], [1.02, over({ nod: -16, jaw: .5 })], [1.46, BI_IDLE]]);
  /* рука вперёд: «Взять!» */
  bj('bjSic', [[0, BI_IDLE], [.2, { ln: 1, hx: -2, hy: 3, tw: .9, hdx: .4, ax: -10, ay: 10, ab: 5, wa: 160, bx: -8, by: -11, bb: -4, op2: .6, up2: 1, nod: -9, jaw: .6, f1x: 8, f2x: -8 }], [.33, { ln: 12, hx: 3.4, hy: 3.8, tw: -.9, hdx: 2, hdy: .8, ax: -11, ay: 9, ab: 5, wa: 162, bx: 19, by: -4, bb: 1, op2: 1, up2: .6, nod: 4, jaw: 1, f1x: 12, f2x: -8 }, whip], [.66, { ln: 11, hx: 3, hy: 3.8, tw: -.9, hdx: 2, hdy: .8, ax: -11, ay: 9, ab: 5, wa: 162, bx: 18, by: -3, bb: 1, op2: 1, up2: .4, nod: 5, jaw: .8, f1x: 12, f2x: -8 }], [1.05, BI_IDLE]]);
  BJK.rip = {
    anim: 'bjRip', glint: .24, from: .56, to: .7, lo: -6, hi: 172, dmg: 40, stam: 52, push: 210, cut: -72, heavy: true, fell: true, lock: 0, smear: [.54, .78], from0: 300, next: .92, rest: [.25, .6],
    cues: [[.03, f => snd('creak', f.x + f.face * 150, 1)], [.26, f => { const x = f.ripX ?? f.x + f.face * 160; snd('creak', x, 1.2); snd('grunt', f.x, .7); shake(1.6); FX.dust(x, 5, 10, 34); }], [.56, ripBoards], [.66, f => f.second('A', 60)]],
    act(f, t) { if (t < .1 && f.tip) f.ripX = f.wx(f.tip[0]) - f.face * 12; if (t > .9 && f.plan[0] === BJK.chop) { const L = f.plan.slice(1); f.start(BJK.chop); f.plan = L; f.t = .58; } },
    /* древко держит, руки дрожат */
    deck(p, t) { if (t > .28 && t < .54) { const k = Math.sin(t * 92) * .5; p.ax += k; p.ay += k * .5; p.hx -= k * .4; } },
  };
  Object.assign(BJK.chop, { next: 1.46, from0: 236, act(f, t) { if (t > 1.3 && f.plan[0] === BJK.rip && (P.x - f.x) * f.face < -6) f.plan = []; } }); BJK.cross.next = 2.06; BJK.ram.from0 = 420;
  /* медведь срывается с места по его руке */
  BJK.sic = { anim: 'bjSic', glint: 9, from: 9, to: 9, lo: 0, hi: 0, dmg: 0, mute: true, lock: .3, rest: [.2, .5], cues: [[.1, f => { const k = f.kinB; if (!k || !k.ready()) return; FX.glint(k.x + f.face * 34, k.y - 106, true); G.glints[G.glints.length - 1].big = true; snd('bearG', k.x, .8); }], [.24, f => { f.say(pick(['Взять!', 'Ату его!'])); snd('bjarki', f.x, .9); }], [.36, f => { const k = f.kinB; if (k && k.ready()) k.trample(f.x, f.face); }]] };

  { const choose0 = Bjarki.prototype.choose; Bjarki.prototype.choose = function (d) {
    const L = choose0.call(this, d), S = BJK, hot = this.phase === 3, p = Math.random(), z = L[L.length - 1];
    if (z === S.chop && p < (hot ? .62 : .42)) { L.push(S.rip); if (Math.random() < (hot ? .5 : .32)) L.push(S.chop); } else if (L.length === 1) { if (z === S.claw && p < .3) L.push(S.claw, S.chop); else if (z === S.low && p < .3) L.push(S.spin); else if (z === S.cross && p < (hot ? .4 : .24)) L.push(S.ram); } return L;
  }; }
  SHAMS.set(BJK.chop, [.5, .22, (f, d) => d < 104 ? BJK.low : BJK.ram]);
  THIRST.bjarki = (f, d) => { if (f.seated) return false; if (f.phase === 3 && d > 86 && f.kinB && f.kinB.ready()) f.begin(BJK.sic); else if (d < 100) f.begin(BJK.claw, Math.random() < .5 ? BJK.low : BJK.chop); else if (d < 176) f.begin(BJK.low); else { f.begin(BJK.ram); f.t = .16; } return true; };
  BACKS.bjarki = f => { if (f.seated) return; const d = f.dist(); f.face = f.toP(); f.begin(d < 58 ? BJK.kick : BJK.claw, ...(Math.random() < .5 ? [BJK.low] : [])); };
}
