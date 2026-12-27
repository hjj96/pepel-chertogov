'use strict';
/* Расколотый конунг у моста. В обломке статуи торчит громовое копьё, и раз в четыре вздоха в него бьёт молния.
   С дороги до него не дотянуться: прыгать надо сверху, с балки колоннады, и сразу после удара.
   Часы здесь живые: ворон сидит на древке и улетает за миг до грома. */

/* ---------- место ---------- */
/* SKYT — от удара до удара, SKYW — когда ворон срывается и копьё начинает гудеть */
const SKYX = 1777, SKYH = 115, SKY0 = 1748, SKY1 = 1807, SKYT = 4.6, SKYW = 3.2, SKYA = 82, SKYIN = 20;
const SKY = { t: 1.2, g: 1, wob: 0, hot: 0, lift: 0, sway: 0, hop: 0, hum: 0, steam: 0, k: 0, side: -1, n: 0, bird: { u: 0, s: 'sit', ph: 0, k: 1, x: 0, y: 0, F: 1, buf: null, cv: null } };
const skyStands = () => !BAG.arms.includes('bolt');
/* излом вниз по камню: его прожгла первая молния */
const SKYCRK = [[[1777, 111], [1774, 104], [1779, 97], [1775, 89], [1781, 81], [1777, 73]], [[1779, 97], [1786, 91], [1785, 85], [1791, 78]], [[1775, 89], [1768, 83], [1769, 77]]];

/* ---------- обломок: ровный скол, копоть, трещина ---------- */
function skyCut(q, B) {
  const T = B - (SKYH - 60), r = HUE.carve, X0 = 1778 - (q.w >> 1);
  for (let i = 0; i < q.w; i++) {
    const x = X0 + i, out = Math.max(SKY0 - x, x - SKY1, 0), n = vnoise(x / 4, 3, 41), e = T + (out ? 5 + out * 1.5 + n * 5 : x < SKY0 + 4 ? 2 : x > SKY1 - 5 ? 2 : 0) | 0; for (let y = 0; y < e; y++) q.d[y * q.w + i] = 0; if (out > 7) continue;
    /* скол светлый и свежий, край у него рваный */
    const th = 4 + (n > .6 ? 1 : 0) - (n < .34 ? 1 : 0); if (!out) for (let y = e; y < e + 13; y++) if (!q.d[y * q.w + i]) q.d[y * q.w + i] = r[y < e + 8 ? 3 : 2];
    for (let j = 0; j < th; j++) if (q.get(i, e + j)) q.set(i, e + j, r[j === 0 ? 7 : hash2(x >> 1, j, 43) > .62 ? 5 : 6]); if (q.get(i, e + th)) q.set(i, e + th, r[1]); if (q.get(i, e + th + 1)) q.set(i, e + th + 1, r[2]);
  }
}
function skyScorch(b, D) {
  const Y = h => D - (h - 42), r = HUE.carve, soot = hex('#14110f'), T = Y(SKYH);
  for (let x = SKY0 - 4; x <= SKY1 + 4; x++) for (let y = T; y < T + 40; y++) { const c = b.get(x, y); if (!(c >>> 24)) continue; const d = Math.hypot((x - SKYX) / 25, (y - T) / (y < T + 6 ? 9 : 21)), k = (1.06 - d) * .92 + (vnoise(x / 3.4, y / 3.4, 44) - .5) * .42; if (k > .08) b.set(x, y, mix(c, soot, clamp(k, 0, .84))); }
  /* лучи копоти от места удара */ for (let i = 0; i < 15; i++) { const s = i % 2 ? 1 : -1, l = 9 + hash2(i, 1, 45) * 17, y = T + (hash2(i, 2, 45) * 4 | 0); for (let j = 3; j < l; j++) if (hash2(i, j, 46) > j / l * .8) { const x = SKYX + s * j, c = b.get(x, y); if (c >>> 24) b.set(x, y, mix(c, soot, .72)); } }
  for (const [n, L] of SKYCRK.entries()) for (let i = 0; i + 1 < L.length; i++) { const [x0, h0] = L[i], [x1, h1] = L[i + 1]; b.line(x0 + 1, Y(h0), x1 + 1, Y(h1), r[4]); if (!n && i < 4) b.line(x0 - 1, Y(h0), x1 - 1, Y(h1), hex('#1b1715')); b.line(x0, Y(h0), x1, Y(h1), hex('#0d0b0b')); }
  /* камень тут плавился и застыл каплями */ for (const [x, l] of [[1766, 4], [1771, 6], [1783, 5], [1790, 3]]) for (let j = 0; j < l; j++) b.set(x, T + 5 + j, hex(j === l - 1 ? '#5a5348' : '#26211f'));
}
/* дощечка у края балки: четыре зарубки, последняя не дорезана */
const SLATEX = 1839, SLATEH = 184, slateArt = () => made0('slate4', () => {
  const b = new Buf(18, 22), r = HUE.carve; b.poly([2, 21, 2, 6, 4, 3, 9, 1, 14, 4, 15, 21], (x, y) => r[x < 4 ? 6 : x > 13 ? 2 : y > 18 ? 3 : hash2(x >> 1, y >> 1, 47) > .72 ? 4 : 5]); b.path([3, 5, 9, 2, 13, 5], r[7]);
  /* четыре зарубки: последняя не дорезана, рука дрогнула */ for (const x of [5, 7, 9]) { b.rect(x, 8, 1, 7, r[0]); } b.rect(11, 8, 1, 3, r[0]); b.set(12, 11, r[1]); b.path([4, 17, 12, 17], r[2]); for (const [x, y] of [[2, 19], [3, 20], [13, 20]]) b.set(x, y, HUE.moss[2]); return b.outline(EDGE).canvas(); });
/* всё, что осталось от прошлого смельчака */
const singedArt = () => made0('singed', () => {
  const b = new Buf(24, 17), R = ramp('#0e0a08 #231914 #3c2b20 #58412e'), boot = (x, y, d) => { const c = i => R[clamp(i - d, 0, 3)]; b.poly([x, y - 10, x + 6, y - 11, x + 6, y - 5, x + 10, y - 3, x + 10, y, x, y], (X, Z) => c(X < x + 2 ? 1 : Z > y - 2 ? 1 : X > x + 5 ? 3 : 2)); b.rect(x, y - 1, 11, 1, R[0]); b.rect(x, y - 11, 6, 2, hex('#0b0808')); for (let i = 0; i < 6; i += 2) b.set(x + i, y - 12 + (i & 2 ? 0 : 1), hex('#0b0808')); b.path([x + 3, y - 7, x + 5, y - 7], c(0)); };
  boot(2, 15, 1); boot(11, 16, 0); return b.outline(EDGE).canvas();
});

/* ---------- копьё в камне ---------- */
const skyAng = () => { const q = SKY, w = Math.sin(q.t * 62) * q.wob * .055; return (SKYA + q.sway) * RAD + w; };
const skyTip = () => { const a = skyAng(); return [SKYX + Math.cos(a) * SKYIN, -SKYH + Math.sin(a) * SKYIN - SKY.lift]; };
const skyButt = () => { const a = skyAng(), [x, y] = skyTip(); return [x - Math.cos(a) * 80, y - Math.sin(a) * 80]; };
/* где древко на высоте h над камнем */
const skyShaft = h => SKYX - h / Math.tan((SKYA + SKY.sway) * RAD);
/* ворону есть где сидеть и без копья */
const SKYBOOT = 1763, skyPerch = () => { if (skyStands()) { const [x, y] = skyButt(); return [x, y + .5]; } return [SKYBOOT - 6, -SKYH - 11]; };

Object.assign(SFX, {
  /* копьё гудит всё выше, по камню бегут щелчки */
  skyHum: (v, p, a) => { a.o({ w: 'sawtooth', f: 58, f2: 132, d: 1.36, a: 1.1, v: .2 * v, lp: 620, trem: 26, pan: p }); a.o({ w: 'triangle', f: 520, f2: 1480, d: 1.34, a: 1.2, v: .06 * v, trem: 34, pan: p, echo: .2 }); for (let i = 0; i < 15; i++) a.n({ f: 2600 + Math.random() * 3200, d: .011, v: (.05 + i * .014) * v, dl: 1.32 * Math.sqrt(i / 15) + Math.random() * .03, q: 5, pan: p }); },
  /* камень не отпускает */
  skyTug: (v, p, a) => { a.n({ type: 'lowpass', f: 900, f2: 260, d: .2, v: .5 * v, q: 1.2, pan: p }); a.o({ w: 'triangle', f: 196, f2: 226, d: .24, a: .02, v: .16 * v, trem: 24, pan: p }); a.o({ w: 'sawtooth', f: 88, f2: 74, d: .16, v: .16 * v, lp: 500, pan: p }); },
  skyOut: (v, p, a) => { a.n({ f: 1500, f2: 5200, d: .16, v: .5 * v, q: 1, pan: p }); for (const [f, k] of [[494, .2], [740, .17], [1108, .12], [1660, .08]]) a.o({ w: 'triangle', f, f2: f * 1.004, d: .9, v: k * v, pan: p, echo: .35 }); a.o({ f: 130, f2: 46, d: .26, v: .6 * v, pan: p }); },
}); Object.assign(VARY, { skyHum: .03, skyTug: .1, skyOut: .02 });

/* ---------- герой тащит ---------- */
{
  const G0 = { ln: 3, hx: 1, hy: 3, hdx: .4, tw: .1, ax: 11, ay: 2, ab: 5, bx: 10, by: 9, bb: 4, f1x: 8, f2x: -6 }, J = (ln, hy, up, k = 1) => ({ ln, hx: -2 * k, hy, hdx: -.8 * k, tw: 0, ax: 15 + k, ay: -1 - up, ab: 4, bx: 14.4 + k, by: 6 - up, bb: 4, f1x: 11 + k, f2x: -7, f2p: -.2, nod: -5 * k });
  ANIM.heroTug = [[0, P_IDLE], K(.2, G0, easeOut), K(.3, { ...G0, hy: 5, ln: 5 }), K(.4, J(-5, 5, 1), whip), K(.54, J(-4, 4.4, .4, .8)), K(.68, { ...G0, hy: 5.4, ln: 4 }), K(.79, J(-8, 5.2, 2, 1.2), whip), K(.94, J(-6, 4.6, 1, 1)), K(1.06, { ...G0, hy: 6, ln: 3 }), K(1.18, J(-10, 6.2, 3, 1.4), whip), K(1.62, J(-13, 5, 5, 1.7))]; ANIM.heroTug.free = true;
  /* руки не съезжают с древка, как бы ни гнулось тело; на последнем рывке его трясёт */
  ANIM.heroTug.live = (p, t) => { const k = smooth((t - 1.18) / .2) * (G.calm ? .4 : 1), w = Math.sin(t * 71), a = skyAng(), [x, y] = skyTip(), at = s => [(x - Math.cos(a) * s - P.x) * P.face, y - Math.sin(a) * s - P.y]; p.hdy = (p.hdy || 0) + Math.sin(t * 57) * .35 * k; p.ln += w * .8 * k; p.op1 = p.op2 = t < .16 ? 1 : 0; p.gk = smooth((t - .04) / .18); [p.g1x, p.g1y] = at(48); [p.g2x, p.g2y] = at(42.4); /* плечо держится от древка ровно на длину руки */ const [, , cx, cy] = spineOf(p, 1), dy = cy + 2 - p.g1y, d = p.g1x - cx, hi = Math.sqrt(Math.max(16, 210 - dy * dy)) - 1; p.hx += (d > hi ? d - hi : d < 11.5 ? d - 11.5 : 0) * p.gk; };
  /* вырвал: отлетел на шаг, присел, вскинул остриё навстречу молнии */
  ANIM.heroThor = [K(0, { ln: -20, hx: -5, hy: 4, hdx: -1.4, tw: -.4, ax: 5, ay: -7, ab: 3, wa: -104, two: 1, f1x: 10, f1y: -4, f1p: .3, f2x: -10 }), K(.13, { ln: 6, hx: 0, hy: 6.4, hdy: 1.2, tw: -.5, ax: 6, ay: 5, ab: 6, wa: -66, two: 1, f1x: 9, f2x: -9 }, easeOut), K(.25, { ln: -6, hx: 1, hy: -1.4, hdx: -.8, hdy: -.6, tw: .5, ax: 4, ay: -13, ab: -3, wa: -90, bx: 7, by: 11, sf: .5, f1x: 8, f2x: -7, nod: -14 }, whip), K(.4, { ln: -8, hx: 1, hy: -1.8, hdx: -1, hdy: -.6, tw: .6, ax: 4, ay: -13.8, ab: -3, wa: -91, bx: 6, by: 12, sf: .5, f1x: 8, f2x: -7, nod: -16 }), K(.45, { ln: 1, hx: 0, hy: 3.6, hdy: .8, tw: .2, ax: 4, ay: -11, ab: -3, wa: -88, bx: 8, by: 9, sf: .55, f1x: 10, f2x: -9, nod: 2 }, easeOut), K(.66, { ln: -7, hx: 1, hy: -1.4, hdx: -.8, tw: .6, ax: 4, ay: -13.4, ab: -3, wa: -91, bx: 6, by: 12, sf: .5, f1x: 9, f2x: -8, nod: -12 }), K(1.35, { ln: -7, hx: 1, hy: -1.2, hdx: -.8, tw: .6, ax: 4, ay: -13.2, ab: -3, wa: -90, bx: 6, by: 12, sf: .5, f1x: 9, f2x: -8, nod: -10 }), [1.8, BT_LOW]];
}
const SKYOUT = 1.5, SKYTUGS = [.36, .75, 1.14];
function skyGrab() {
  const s = Math.sign(P.x - SKYX) || -P.face, x = skyShaft(30) + s * 13; SKY.side = s;
  strollTo(x, () => { if (!skyStands()) { pSet('move'); return; } P.x = x; P.vx = 0; P.face = -s; pSet('cast'); P.act = 'heroTug'; SKY.n = 0; feels?.('mad', 1.6, 3); });
}
/* копьё вышло: оно уже в руке, и последняя молния бьёт в поднятое остриё */
function skyFree() {
  const F = P.face; SKY.lift = SKY.sway = 0; SKY.t = 0; SKY.hot = 1; SKY.steam = 2.4; wield('bolt'); gain('bolt'); G.offer = null; pSet('cast'); P.act = 'heroThor'; P.inv = 3; snd('skyOut', SKYX); snd('stone', SKYX, 1.2); buzz('big'); shake(3); kick(-F * 4); freeze(.05); FX.stone(SKYX, -SKYH, 14, 150); FX.dust(SKYX, 9, 14, 60, -SKYH); FX.ring(SKYX, -SKYH - 2, 34, '#f7e27a', .24, .3); BOLT.k = 1; lamp(SKYX, -SKYH - 12, 110, '#f7e9a8', .2);
  later(.05, () => { duskIt(1.5, .7, '#343d48'); snd('boltCloud', SKYX); });
  later(.4, () => {
    if (P.act !== 'heroThor') return; const x = P.tip ? P.wx(P.tip[0]) : P.x, y = P.tip ? P.wy(P.tip[1]) : P.y - 100; boltPillar(x, y); skyFlash(x, 1); BOLT.k = 1; BOLT.hot = 6; snd('elStorm', x, 1.3); snd('boltSky', x); lamp(x, y + 6, 130, '#b4c0b6', .16); lamp(P.x, P.y - 20, 110, '#efe6b4', .24); shake(6); kick(0, 6); buzz('big'); freeze(.09); if (!G.calm) G.zoom = Math.max(G.zoom || 0, .035); FX.ring(P.x, P.y - 2, 60, '#f7e27a', .34, .3); snapGhost('gold', .4, .5); skyArcs(1); SKY.hop = 1; feels?.('wow', 2.4, 3); if (P.flasks < flaskMax()) { P.flasks++; }
    later(.5, () => snd('thunder', P.x, 1)); later(1.6, () => hint('Копьё признало тебя', V.touch ? '«Сильный» мечет его, «Удар» зовёт обратно' : 'Сильный удар мечет его, простой зовёт обратно', 6));
  });
  later(1.8, () => { if (P.state === 'cast' && P.act === 'heroThor') pSet('move'); });
}
const skyPrompt = () => skyStands() && Math.abs(P.x - SKYX) < 24 && Math.abs(P.y + SKYH) < 6 ? { s: 'Вытащить копьё', x: SKYX - 4, up: 76, run: skyGrab } : null;

/* ---------- гроза по часам ---------- */
/* небо вспыхивает над тем местом, куда ударило, гром докатывается позже */
function skyFlash(x, v) { const S = SKYFIRE; S.t = .03; S.v = .34 * v; S.bolt = null; S.x = clamp((x - G.cam.x) / V.w + .5, 0, 1); S.wait = Math.max(S.wait, 9); if (v > .35) S.clap = .5; }
/* ток по мокрому сколу: от древка к обоим краям и вниз по трещине */
function skyArcs(k) {
  const seed = Math.random() * 1e5 | 0; putFx({ d: G.calm ? .18 : .34, glow(q, u, SX, SY) { const r = rng(seed + (u * 5 | 0)), v = (1 - u) * k; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const e = s < 0 ? SKY0 + 2 : SKY1 - 2, L = jagged(SKYX, -SKYH - 2, lerp(SKYX, e, .72 + r() * .3), -SKYH - 1 - r() * 9, 9, r); g.globalAlpha = v * .6; if (!i) strokeBolt(L, SX, SY, 2, EL_EDGE); g.globalAlpha = v; strokeBolt(L, SX, SY, 1, EL_CORE); } g.globalAlpha = 1; } });
}
function skyZap(busy) {
  const q = SKY, [bx, by] = skyButt(), d = Math.abs(P.x - SKYX), v = busy * clamp(1.2 - d / 290, 0, 1), top = P.y < -SKYH + 8 && P.y > -SKYH - 46; q.n++; q.wob = 1; q.hot = 1; q.steam = 1.7; q.hop = 1; boltPillar(bx, by); skyFlash(bx, v); snd('elStorm', SKYX, .5 + v * .7); snd('boltSky', SKYX, .3 + v * .7);
  if (d < 260) G.dusk = { t: .12, d: 1, a: .7 * (busy < 1 ? .6 : 1) * (1 - smooth((d - 170) / 90)) * (G.calm ? .5 : 1), c: '#343d48', sky: 1 };
  lamp(bx, by + 4, 120, '#aebcb4', .12); lamp(SKYX, -SKYH - 12, 84, '#efe6b4', .24); if (d < 190) { shake(1.2 + 3 * v); buzz('tap'); } skyArcs(1); FX.ring(SKYX, -SKYH - 2, 38, '#f7e27a', .24, .3); FX.stone(SKYX, -SKYH, 6, 110); for (let i = 0; i < 22; i++) part(SKYX + rnd(-24, 24), -SKYH + rnd(-3, 3), rnd(-90, 90), rnd(-120, -10), rnd(.5, 1.2), pick(ELC.storm.slice(1)), { g: 330, glow: true });
  if (top && d < 32 && P.state !== 'die') { /* влево бросает слабее: там, за мостом, провал */ const s = Math.sign(P.x - SKYX) || -P.face, r = strikePlayer({ dmg: 34, stam: 90, x: P.x - s * 9, push: s < 0 ? 100 : 200, unblock: true, fell: true, cut: -80 }); if (r !== 'dodge' && r !== 'none') { arcBolt({ x: SKYX, y: -SKYH - 26, mid: 0 }, P); FX.sparks(P.x, P.y - 24, s, 12); if (!G.seen.sky) { G.seen.sky = 1; later(.8, () => hint('Молния бьёт по часам', 'Прыгай сразу после удара')); } } }
}
/* ворон: сидит на древке, срывается перед ударом, делает круг и садится обратно. Пока рядом герой, круг не кончается */
const BIRDT = 2.9;
function skyBird(dt, near) {
  const b = SKY.bird, [px, py] = skyPerch(); if (b.s === 'sit') { b.x = px; b.y = py; if (near && !b.shy) { b.shy = 1; b.go = 1; } if (!b.go) return; b.go = 0; b.s = 'fly'; b.u = 0; b.F = -1; snd('caw', px, clamp(1.1 - Math.abs(P.x - px) / 330, 0, 1)); snd('flap', px, .5); for (let i = 0; i < 3; i++) part(px, py - 5, rnd(-20, 20), rnd(-20, 10), rnd(.8, 1.6), hex('#1c2028'), { g: 26 }); return; }
  const x0 = b.x, y0 = b.y, R = 74, H = 27, e = 1 - Math.exp(-1.7 * dt); b.px = lerp(b.px ?? px, px, e); b.py = lerp(b.py ?? py, py, e); b.far = clamp((b.far || 0) + (near ? dt * 1.2 : -dt * 1.6), 0, 1); b.u += dt / BIRDT; if (b.u >= 1) { if (near || SKY.t > SKYW - .5 && skyStands()) b.u -= 1; else { b.s = 'sit'; b.shy = 0; b.px = b.py = undefined; b.x = px; b.y = py; snd('flap', px, .3); return; } }
  const a = b.u * TAU; const f = smooth(b.far); b.x = b.px - R * (1 - Math.cos(a)) / 2 - 34 * f; b.y = b.py - H * Math.sin(a) - 7 * smooth(b.u / .1) * smooth((1 - b.u) / .1) - (skyStands() ? 12 : 52) * f; b.vx = (b.x - x0) / dt; b.vy = (b.y - y0) / dt; if (Math.abs(b.vx) > 6) b.F = Math.sign(b.vx); const climb = b.vy < -14 || b.u < .16 || b.u > .84; b.k += ((climb || (b.u * 7) % 1 < .55 ? 1 : 0) - b.k) * Math.min(1, dt * 6); b.ph += dt * TAU * (climb ? 4.4 : 3);
}
function updSky(dt) {
  const q = SKY, on = skyStands(), d = Math.abs(P.x - SKYX); q.wob = Math.max(0, q.wob - dt * 1.7); q.hot = Math.max(0, q.hot - dt * .75); q.steam = Math.max(0, q.steam - dt); if (d > 420) { q.t = Math.min(q.t, SKYW - 1); return; }
  const play = G.mode === 'play', busy = G.foes.some(f => f.aware && !f.dead && Math.abs(f.x - P.x) < 230) ? .4 : 1, near = d < 62 && P.y < -SKYH + 40 && P.y > -SKYH - 96, tug = P.state === 'cast' && P.act === 'heroTug', b = q.bird;
  if (q.hop > 0) q.hop = Math.max(0, q.hop - dt * 3.4);
  if (on && play && !G.inBoss) {
    const was = q.t; q.t += dt; if (was < SKYW && q.t >= SKYW) { b.go = 1; snd('skyHum', SKYX, busy * clamp(1.1 - d / 240, 0, 1)); }
    const w = clamp((q.t - SKYW) / (SKYT - SKYW), 0, 1), n = vnoise(G.ft * 9, 2, 6); q.g = w > 0 ? 1 + w * 2 + (n > .6 ? .7 : 0) : 1 + 2 * q.hot * (n > .4 ? 1 : .5); q.k = w;
    if (w > 0) { /* камень искрит до самых краёв: видно, где нельзя стоять */
      if (Math.random() < dt * (8 + w * 44)) part(rnd(SKY0 + 2, SKY1 - 2), -SKYH - rnd(0, 2), rnd(-6, 6), rnd(-90, -34) * (.5 + w), rnd(.2, .5), pick(ELC.storm.slice(2)), { g: 0, glow: true, floor: false }); if (was < SKYT - .42 && q.t >= SKYT - .42) { const [x, y] = skyButt(); FX.glint(x, y - 2, true); }
      if (near && Math.random() < dt * 24 * w) part(P.x + rnd(-8, 8), P.y - rnd(10, 48), rnd(-6, 6), rnd(-70, -30), rnd(.2, .4), ELC.storm[3], { g: 0, glow: true, floor: false });
    }
    /* небо темнеет перед ударом: так видно и молнию, и беду */ if (w > 0 && d < 260 && (!G.dusk || G.dusk.sky)) G.dusk = { t: .5, d: 1, a: smooth(w) * .62 * busy * (1 - smooth((d - 170) / 90)) * (G.calm ? .5 : 1), c: '#3a434e', sky: 1 };
    if (q.t >= SKYT) { q.t = 0; if (tug && P.t > 1.12) skyFree(); else skyZap(busy); }
  }
  /* рывки */
  if (tug && on) { const t = P.t; if (q.n < 3 && t >= SKYTUGS[q.n]) { q.n++; snd('skyTug', SKYX, .7 + q.n * .2); snd('stone', SKYX, .5 + q.n * .2); shake(.6 + q.n * .5); buzz(q.n > 2 ? 'hit' : 'tap'); FX.stone(SKYX, -SKYH, 2 + q.n * 2, 60 + q.n * 16); FX.dust(SKYX, 4, 5, 26, -SKYH); P.st = Math.max(8, P.st - 7); P.stLock = .4; }
    const i = q.n - 1, u = i < 0 ? 0 : t - SKYTUGS[i], pulled = i < 0 ? 0 : [1.2, 2.4, 4.6][i]; q.lift = lerp(q.lift, u < .2 || i > 1 ? pulled : pulled * .55, 1 - Math.exp(-30 * dt)); q.sway = lerp(q.sway, (i < 0 ? 0 : u < .2 || i > 1 ? 3.4 : 0) * -P.face * (i > 1 ? 1.6 : 1), 1 - Math.exp(-24 * dt)); if (t >= SKYOUT) skyFree(); }
  else if (on) { q.lift = lerp(q.lift, 0, 1 - Math.exp(-14 * dt)); q.sway = lerp(q.sway, 0, 1 - Math.exp(-14 * dt)); }
  /* пар со скола, дымок из сапог */
  if (q.steam > 0 && Math.random() < dt * 22) part(rnd(SKY0 + 6, SKY1 - 6), -SKYH - 1, rnd(-8, 8), rnd(-34, -14), rnd(.5, 1.1), pick(C.dust), { g: -10, drag: 1.4, floor: false }); if (Math.random() < dt * 2.4) part(SKYBOOT + rnd(-6, 5), -SKYH - 13, rnd(-4, 7), rnd(-22, -12), rnd(.7, 1.4), pick(C.dust), { g: -6, drag: .8, floor: false });
  skyBird(dt, near);
}
/* ---------- рисунок ---------- */
function drawSky(X, Y, w, dt, SX, SY) {
  const sx = X(SKYX); if (sx < -170 || sx > w + 170) return; const q = SKY; const lx = X(SLATEX); g.drawImage(slateArt(), lx - 9, Y(-SLATEH) - 21);
  const hop = Math.sin(q.hop * Math.PI) * 5; g.drawImage(singedArt(), X(SKYBOOT) - 12, Y(-SKYH) - 16 - Math.round(hop));
  if (skyStands()) { const [x, y] = skyTip(); g.drawImage(boltPic(skyAng(), clamp(Math.floor(q.g), 0, 3), 81 - SKYIN + Math.round(q.lift)), SX(x) - 88, SY(y) - 88); addLight(SKYX - 4, -SKYH - 30, 36 + q.g * 14, '#f4e29a', .06 + q.g * .15, .03 + q.g * .03); if (q.k > 0 && !G.calm) addLight(SKYX, -SKYH, 30 + q.k * 40, '#f4e29a', q.k * .6, .16); }
  /* ворон */
  const b = q.bird; b.buf ||= new Buf(48, 44); b.cv ||= document.createElement('canvas'); b.buf.clear(); let p; if (b.s === 'sit') { const [x, y] = skyPerch(); b.x = x; b.y = y; p = ravenMood({ i: 4, h: 1 }, G.t); if (skyStands() && q.t > SKYW - .5) { p.look = 1; p.nod = -.2; p.puff = 0; p.bob = 0; } }
  else { const o = smooth(clamp(b.u / .05, 0, 1)) * smooth(clamp((1 - b.u) / .05, 0, 1)), c = Math.cos(b.ph), s = Math.sin(b.ph); p = { open: o, up: lerp(.16, c, b.k), tip: lerp(-14, s * 46 - 10, b.k), tilt: clamp((b.vy || 0) * .3, -34, 16), bob: -c * .9 * b.k, nod: 0, puff: 0, look: 1, lid: true, caw: b.u < .12 ? 1 : 0, belly: true }; }
  ravenArt(b.buf, 24, 28, p); b.buf.outline(EDGE); b.buf.canvas(b.cv); const F = b.s === 'sit' ? -1 : b.F, bx = SX(b.x), by = SY(b.y); g.save(); g.translate(bx, 0); if (F < 0) g.scale(-1, 1); g.drawImage(b.cv, -24, by - 28); g.restore();
}
/* поверх темноты: жила в копье, свечение в трещине, искры по древку */
function glowSky(SX, SY, w) {
  const q = SKY; if (SX(SKYX) < -90 || SX(SKYX) > w + 90) return; const k = Math.max(q.hot, q.k * .55);
  if (k > .03) for (const L of SKYCRK) { const M = L.map(([x, h]) => [x, -h]); g.globalAlpha = k * .4; strokeBolt(M, SX, SY, 3, EL_HALO); g.globalAlpha = k; strokeBolt(M, SX, SY, 1, k > .7 ? EL_CORE : EL_EDGE); }
  if (skyStands()) {
    const a = skyAng(), c = Math.cos(a), s = Math.sin(a), [tx, ty] = skyTip(), at = (x, y) => { const u = x - 80, v = y - 7; return [tx + c * u - s * v, ty + s * u + c * v]; }, V0 = BOLTP.vein.slice(0, 2).map(p => at(p[0], p[1])); if (q.g > 1.4) { g.globalAlpha = q.g * .13; strokeBolt(V0, SX, SY, 3, EL_HALO); } g.globalAlpha = clamp(q.g * .3 - .12, 0, 1); strokeBolt(V0, SX, SY, 1, q.g > 2 ? EL_CORE : EL_EDGE);
    if (q.k > 0 || q.hot > .25) { const r = rng(G.ft * (G.calm ? 5 : 20) | 0), n = 1 + Math.round(q.k * 3); for (let i = 0; i < n; i++) { const p = at(6 + r() * 52, 7), e = r() < .34 ? [rn(lerp(SKY0, SKY1, r())), -SKYH - 1] : [p[0] + (r() - .5) * 26, p[1] + (r() - .5) * 22]; g.globalAlpha = .4 + r() * .5; strokeBolt(jagged(p[0], p[1], e[0], e[1], 9, r), SX, SY, 1, r() < .4 ? EL_CORE : EL_EDGE); } }
  } g.globalAlpha = 1;
}
SIGNS.push({ x: SLATEX, on: SLATEH, h: 30, cold: 1, s: 'Гром бьёт в копьё, потом молчит. Считай до четырёх и тащи. Я сбился на трёх.' });
{ const L = LANDS.road, W = { upd: L.upd, back: L.back, prompt: L.prompt, glow: L.glow, spawn: L.spawn }; Object.assign(L, { spawn: () => { Object.assign(SKY, { t: 1.2, wob: 0, hot: 0, lift: 0, sway: 0, k: 0, g: 1 }); Object.assign(SKY.bird, { s: 'sit', u: 0, go: 0, shy: 0 }); return W.spawn(); }, upd: dt => { W.upd?.(dt); updSky(dt); }, back: (X, Y, w, dt, SX, SY) => { W.back?.(X, Y, w, dt, SX, SY); drawSky(X, Y, w, dt, SX, SY); }, prompt: () => skyPrompt() || W.prompt?.(), glow: (SX, SY, w, dt) => { W.glow?.(SX, SY, w, dt); glowSky(SX, SY, w); } }); }
HOWTO.bolt = 'Торчит в разбитой статуе у моста, и в него бьёт молния. Подойти можно только сверху.';
HAUNTS.push({ land: 'road', x: SKYX, s: 'zap', dy: 26, on: skyStands });
TALES.push({ who: 'orm', on: skyStands, s: 'Третий день гром бьёт в одну статую, у моста. Там копьё торчит.' });
