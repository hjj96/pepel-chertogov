'use strict';
/* Ход пролога: герой в полной силе и меч «Рассвет», раненый Кари, стена щитов, балки, толпа с галереи, люстра и тишина у золотых дверей. */

/* ---------- полная сила ---------- */
const NIGHTUP = { hp: 190, st: 160, str: 1.5 };
/* В полную силу светит каждый удар. В ночь падения даже раненый хранитель может пустить волну тяжёлым ударом. */
const DAYBREAK = { ...ARMS.sword, name: 'Рассвет', what: 'Пока жизнь полна, каждый удар пускает волну света. Раненым бей сильным.', look: 'dawn', reach: 56, mv: Object.fromEntries(Object.entries(SWORD).map(([k, a]) => [k, { ...a, reach: a.reach + 9, gap: (a.gap || GAP) + 5, w: (a.w || 1) * 1.12, wave: k === 'smash' ? () => sendDawn(.86 + .5 * (P.charge || 0)) : k === 'atk4' ? () => sendDawn(.6) : k === 'plunge' ? h => sendDawn(.7 + .3 * h) : () => { if (P.hp >= maxHp() - .5) sendDawn(.35); } }])) };
/* как называется кнопка там, где её жмут */
const nightKey = a => V.touch ? { light: '«Удар»', heavy: '«Сильный»', block: '«Щит»', roll: '«Кувырок»', jump: 'палец вверх' }[a] : I.pad ? { light: 'RB', heavy: 'RT', block: 'LB', roll: 'B', jump: 'A' }[a] : { light: 'J', heavy: 'K', block: 'L', roll: 'Пробел', jump: 'W' }[a];

/* ---------- волна света ---------- */
const DAWNS = [], DAWNC = ['#fffdf0', '#fff0b4', '#ffd560', '#f0962c', '#a8481a'].map(hex);
function sendDawn(k = 1) {
  const x = P.x + P.face * 30;
  if (!G.fall && walled(P.x, x, P.y)) {
    FX.sparks(P.x + P.face * 10, P.y - 20, -P.face, 8); snd('clang', P.x, .48); return;
  }
  DAWNS.push({ x, x0: x, y: P.y, dir: P.face, t: 0, k, cast: bladeCast(), hits: new Set(), b: new Buf(46, 76), cv: document.createElement('canvas') });
  snd('dawnWave', P.x, .7 + k * .5); lamp(x, P.y - 22, 128, '#ffd98a', .3); shake(1.4 + k * 1.6); kick(P.face * 3 * k, 0); FX.ring(x, P.y - 22, 22 + 18 * k, '#ffe9b0', .22); }
const DAWNT = .66;
/* свет стелется по земле: на ступень поднимется, через пропасть перелетит */
const dawnFloor = (x, y) => { let q; if (DEEP) { const l = floorFor(x, 14 - y); q = l ? -hOf(l, x) : y; } else q = ground(x); return Math.abs(q - y) < 18 ? q : y; };
function stepDawns(dt) {
  for (const q of DAWNS) {
    if (!bladeHere(q.cast)) { q.gone = true; continue; }
    q.t += dt; const u = q.t / DAWNT, v = 520 * (1 - .45 * u) * dt; if (LAND.id !== 'fall') { if (walled(q.x - q.dir * 14, q.x + q.dir * (v + 4), q.y)) { q.gone = true; FX.ring(q.x, q.y - 20, 26, '#ffe9b0', .22); FX.sparks(q.x, q.y - 20, -q.dir, 10); snd('clang', q.x, .4); continue; } q.y += (dawnFloor(q.x, q.y) - q.y) * .5; } q.x += q.dir * v; const h = 44 * q.k, y = q.y;
    for (const f of G.foes) if (foeAlive(f) && !q.hits.has(f) && Math.abs(f.x - q.x) < 12 + f.r && Math.abs(f.y - y) < 60) {
      if (!G.fall && (walled(q.x, f.x, y, f.y) || f.saga === 'surt' && q.cast.arm !== 'winter')) continue;
      q.hits.add(f);
      const poise = 60 * q.k, dir = q.dir, held = f.wave?.(q);
      const r = held ? 'immune' : f.hurt({ dmg: Math.round(46 * q.cast.scale * q.k), poise, dir,
        heavy: true, w: q.k > .6 ? 2.1 : 1.5, fell: q.k > .6, cut: 80 });
      if (r === 'none') continue;
      const x = f.x - dir * f.r * .5, hy = clamp(y - 25 * q.k, f.y - 2 * elMid(f), f.y - 6);
      steelImpact(f, r, { id: q.cast.arm, x, y: hy, dir, cut: 80, w: .8 + 1.15 * q.k,
        heavy: q.k > .6, shot: true, element: 'light', volume: .65 + .3 * q.k, own: !!held });
      if (!G.fall && (r === 'guard' || r === 'hit')) pressStance(f, poise, dir, r === 'guard');
      if (held || r === 'guard' || r === 'parry') { q.gone = true; break; }
      if (r !== 'kill' && r !== 'hit') continue;
      if (r === 'hit' && q.cast.seal) soakEl(f, q.cast.seal, .15);
      lamp(x, hy, 90, '#ffe0a0', .16);
    }
    const clip = !G.fall && ARMS[q.cast.arm]?.northSteel;
    smite(clip ? bladeLimit(q.x, y, q.x - 10) : q.x - 10, clip ? bladeLimit(q.x, y, q.x + 10) : q.x + 10, y - h, y, q.dir, 2.2, q.hits, {}); if (Math.random() < dt * 90) part(q.x - q.dir * rnd(0, 12), y - rnd(0, h), -q.dir * rnd(10, 70), rnd(-40, 12), rnd(.25, .6), DAWNC[pick([1, 2, 3])], { g: 20, glow: true, floor: false, s: Math.random() < .3 ? 2 : 1 });
    /* закрытые двери волну не пропускают, но за ними, у престола, она летит свободно */ if (LAND.id === 'fall' && NIGHT.door < .5 && q.x0 > FPOS.door - 10 !== q.x > FPOS.door - 10) { q.gone = true; FX.ring(q.x, y - 24, 34, '#ffe9b0', .24); FX.sparks(q.x, y - 24, -q.dir, 16); snd('clang', q.x, .6); }
  }
  for (let i = DAWNS.length; i--;) if (DAWNS[i].gone || DAWNS[i].t > DAWNT) DAWNS.splice(i, 1);
}
/* серп света: белый край впереди, золото за ним, хвост рвётся на языки */
function drawDawns(SX, SY) {
  for (const q of DAWNS) {
    const u = q.t / DAWNT, a = clamp(Math.min(q.t / .05, (1 - u) * 3.2), 0, 1), b = q.b.clear(), h = 27 * q.k, t = q.t * 60; for (let j = -h; j <= h; j++) { const v = j / h, edge = 30 + Math.sqrt(1 - v * v * .94) * 11, fat = Math.pow(1 - v * v, .8) * (9 + 5 * q.k) + 1.2, tail = fat * (1.5 + vnoise(j / 3.1, t * .28, 6101) * 1.7); for (let i = 0; i < tail; i++) { const w = i / tail, n = vnoise(i / 2.6 + t * .5, j / 2.4, 6102); if (w > .34 && n < (w - .34) * 1.25) continue; b.set(Math.round(edge - i), Math.round(38 + j), DAWNC[i < 1.4 ? 0 : i < fat * .42 ? 0 : i < fat * .72 ? 1 : w < .62 ? 2 : w < .84 ? 3 : 4]); } }
    b.canvas(q.cv); const x = SX(q.x), y = SY(q.y - 25 * q.k); g.save(); g.translate(x, y); if (q.dir < 0) g.scale(-1, 1); g.globalCompositeOperation = 'lighter'; const small = q.k <= .6 ? .5 : 1; g.globalAlpha = .34 * a * small; g.drawImage(q.cv, -54, -38); g.globalAlpha = .62 * a * small * small; g.drawImage(lightSprite(64, '#ffb84a'), -56, -64); g.globalAlpha = a; g.globalCompositeOperation = 'source-over'; g.drawImage(q.cv, -34, -38); g.restore();
    /* отблеск на полу: дорожка, по которой прошёл свет */ { const x0 = SX(q.x0), y0 = Math.round(SY(q.y)), n = 14; g.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const p = lerp(x0, x, i / n), z = lerp(x0, x, (i + 1) / n); g.globalAlpha = .5 * a * (i / n); g.fillStyle = '#e8a03c'; g.fillRect(Math.round(Math.min(p, z)), y0, Math.ceil(Math.abs(z - p)), 2); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    if (q.k > .6) addLight(q.x, q.y - 22, 128, '#ffd27a', a, .5); else addLight(q.x, q.y - 16, 80, '#d9994a', a * .7, .16);
  }
}

/* ---------- Кари, раненый страж ---------- */
{
  const flesh = ramp('#8d5b42 #c08a63 #e2b68a #f4d8ac'); headArt('kari', [
    '....aAAeeE....',
    '..aAAAAeeeE...',
    '.aAAAAAAeeeE..',
    '.aAAAAAAAeeeE.',
    'aAAArrrrrrrRR.',
    'aAAArRRbbRRRR.',
    'aAA6kkkk6kkkk7',
    'aAA5kwwk6kwwk7',
    'aAA6kwwk6kwwk7',
    'aAAA667766788.',
    '.aAAAAeeeAAe..',
    '.aAAAkkkkAAe..',
    '..aAAAAAAAe...',
    '..aa.aAAAe....',
  ], { 5: hex('#5d3a2c'), 6: flesh[0], 7: flesh[1], 8: flesh[2], 9: flesh[3], w: HEADPAL.w, a: hex('#3f160c'), A: hex('#7c2f17'), e: hex('#b2502a'), E: hex('#da8147'), r: hex('#8f876f'), R: hex('#cfc6a6'), b: hex('#a3241c') }, [12, 6, 9]);
  LOOK.kari = { ...LOOK.dawn, head: 'kari', headY: LOOK.mk1.headY, plume: undefined, cape: ramp('#1a2438 #2c3c5c #46608c'), capeW: 6.2, weapon: 'sword', shield: null, collar: ramp('#2c3c5c #46608c #6c88b0'), seed: 331 }; delete LOOK.kari.plume;
}
const KA_HOLD = pose({ ln: -4, hx: -2, hy: 2.8, hdx: -1, hdy: .6, nod: -4, jaw: .5, ax: 10, ay: 1, ab: 5, wa: -62, two: 1, bx: 8, by: 4, bb: 4, f1x: 8, f2x: -7 }), KA_SIT = pose({ ln: -4, hx: -2, hy: 13.4, hdx: 1, hdy: 2, nod: 10, ax: 8, ay: 11, ab: 5, wa: 8, bx: 4, by: 9.6, bb: 6, op2: .4, f1x: 17, f2x: 11, f1p: .5, f2p: .2, kn: 2 });
{
  const S = (o = {}) => ({ ...KA_SIT, ...o });
  Object.assign(ANIM, {
    /* сидит у столпа, зажимает бок; дышит тяжело, голова клонится */
    kIdle: [[0, S()], [.9, S({ sy: 1.2, ln: -5, nod: 6, by: 9 })], [1.9, S({ nod: 12, hdy: 2.6 })], [2.8, S({ sy: 1.2, ln: -5, nod: 8, by: 9 })], [3.7, S({ nod: 15, hdy: 3 })], [4.2, S({ nod: 15, hdy: 3, lid: .3 })], [4.8, S({ nod: 4, hdy: 1.6 })], [6, S()]],
    /* поднял голову и показывает вглубь зала */
    kTalk: [[0, S({ nod: 0, hdy: 1 })], [.4, S({ nod: -5, hdy: .6, ln: -3, bx: 9, by: 5, op2: .8 })], [.8, S({ nod: -4, hdy: .4, ln: -1, bx: 15, by: -1, bb: 2, op2: .2 })], [1.7, S({ nod: -2, hdy: .4, ln: -1, bx: 15.6, by: -1.6, bb: 2, op2: .2 })], [2.3, S({ nod: 5, ln: -3, bx: 10, by: 6, op2: .8 })], [3.2, S({ nod: 0, hdy: 1 })]],
    kCheer: [[0, S()], [1, S({ nod: 4 })], [2, S()]],
    /* меченый навалился на его клинок */
    mkPress: [[0, pose({ ln: 7, hx: 2, hy: 2, hdx: 3, hdy: 1, nod: 3, jaw: .6, ax: 12.6, ay: 1.4, ab: 3, wa: -54, two: 1, bx: 10, by: 4, bb: 4, f1x: 8, f2x: -9, f2p: -.4 })], [.5, pose({ ln: 9, hx: 3, hy: 2.6, hdx: 3.6, hdy: 1.4, nod: 6, jaw: .9, ax: 13.4, ay: .4, ab: 3, wa: -48, two: 1, bx: 11, by: 3, bb: 4, f1x: 8, f2x: -9, f2p: -.5 })], [1, pose({ ln: 7, hx: 2, hy: 2, hdx: 3, hdy: 1, nod: 3, jaw: .6, ax: 12.6, ay: 1.4, ab: 3, wa: -54, two: 1, bx: 10, by: 4, bb: 4, f1x: 8, f2x: -9, f2p: -.4 })]],
    /* прыгает с галереи: летит с занесённым клинком, приседает и выпрямляется */
    mkDrop: [[0, pose({ ln: 2, hx: 0, hy: -1, hdx: 1, nod: 8, jaw: .6, ax: -4, ay: -11, ab: 4, wa: -128, bx: 11, by: -8, bb: 3, op2: 1, f1x: 7, f1y: -8, f1p: .3, f2x: -6, f2y: -3, f2p: -.6, sf: .4 })], [.5, pose({ ln: 5, hx: 0, hy: 0, hdx: 2, nod: 12, jaw: .9, ax: -6, ay: -9, ab: 4, wa: -140, bx: 12, by: -4, bb: 3, op2: 1, f1x: 6, f1y: -4, f1p: -.2, f2x: -5, f2y: -1, f2p: -.4, sf: .4 })]],
    mkLand: [[0, pose({ ln: 11, hx: 0, hy: 8, hdx: 3, hdy: 3, nod: 20, ax: 9, ay: 12, ab: 4, wa: 26, bx: 9, by: 13, op2: 1, f1x: 9, f2x: -8, f2p: -.6, kn: 3 })], K(.16, { ln: 10, hx: 0, hy: 7, hdx: 3, hdy: 2.6, nod: 14, ax: 8, ay: 12, ab: 4, wa: 34, bx: 9, by: 12, op2: 1, f1x: 9, f2x: -8, f2p: -.5, kn: 2 }), K(.44, { ln: 4, hx: 0, hy: 2.4, hdx: 1.6, hdy: 1, nod: -6, jaw: .7, ax: 5, ay: 12, ab: 4, wa: 60, bx: 9, by: 9, op2: .6, f1x: 6, f2x: -6 })],
    /* отступил, опустил клинок остриём в пол и встал на колено, голова поднята */
    mkBow: [[0, pose({ ln: 2, hy: 1.6, ax: 6, ay: 12, wa: 60, bx: 6, by: 11, f1x: 5, f2x: -5 })], K(.5, { ln: 5, hy: 5, hdx: 1, hdy: 2, nod: 16, ax: 8, ay: 6, ab: 4, wa: 66, two: .6, bx: 9, by: 7, bb: 4, f1x: 8, f2x: -8, f2p: -.4, kn: 3 }), K(1, { ln: 5, hx: -1, hy: 6.4, hdx: 1, hdy: 2.4, nod: 22, ax: 8, ay: 7, ab: 4, wa: 52, bx: 8, by: 9, bb: 4, f1x: 9, f2x: -10, f2p: -.7, kn: 6 }), K(1.9, { ln: 4, hx: -1, hy: 6.4, hdx: 1, hdy: 1.6, nod: 4, ax: 8, ay: 7, ab: 4, wa: 52, bx: 8, by: 9, bb: 4, f1x: 9, f2x: -10, f2p: -.7, kn: 6 })],
    /* герой у горящих ворот: колено на камнях, клинок поднят перед лицом, как на присяге */
    nightVow: [[0, pose({ ln: 3, hx: -1, hy: 5.6, hdx: 1, hdy: 2.6, nod: 16, ax: 8, ay: 5, ab: 4, wa: -88, two: 1, bx: 8, by: 8, bb: 4, f1x: 9, f2x: -10, f2p: -.7, kn: 6 })], [1.4, pose({ ln: 3, hx: -1, hy: 5.2, sy: .8, hdx: 1, hdy: 2.2, nod: 14, ax: 8, ay: 4.6, ab: 4, wa: -88, two: 1, bx: 8, by: 7.6, bb: 4, f1x: 9, f2x: -10, f2p: -.7, kn: 6 })], [2.8, pose({ ln: 3, hx: -1, hy: 5.6, hdx: 1, hdy: 2.6, nod: 16, ax: 8, ay: 5, ab: 4, wa: -88, two: 1, bx: 8, by: 8, bb: 4, f1x: 9, f2x: -10, f2p: -.7, kn: 6 })]],
    nightRise: [[0, pose({ ln: 3, hx: -1, hy: 5.6, hdx: 1, hdy: 2.6, nod: 16, ax: 8, ay: 5, ab: 4, wa: -88, two: 1, bx: 8, by: 8, bb: 4, f1x: 9, f2x: -10, f2p: -.7, kn: 6 })], K(.34, { ln: 5, hx: 1, hy: 5, hdx: 1.4, hdy: 1.4, nod: -2, ax: 8, ay: 4, ab: 4, wa: -92, two: 1, bx: 8, by: 7, bb: 4, f1x: 9, f2x: -9, f2p: -.6, kn: 5 }), K(.8, { ln: 2, hx: 1, hy: .6, hdx: 1, hdy: 0, nod: -4, ax: 6, ay: -2, ab: 4, wa: -98, two: .7, bx: 7, by: 1, bb: 4, f1x: 7, f2x: -6, f2p: -.2 }), K(1.08, { ln: -2, hx: -1, hy: 0, hdx: 0, hdy: -.4, nod: -6, ax: -5, ay: -8, ab: 5, wa: -150, bx: 9, by: 5, bb: 4, f1x: 6, f2x: -5 }), K(1.3, { ln: 4, hx: 1, hy: 1.6, hdx: 1, hdy: .4, nod: 4, ax: 10, ay: 10, ab: 4, wa: 26, bx: -2, by: 10, bb: 4, f1x: 7, f2x: -6 }, whip), K(1.5, { ln: 3, hx: 1, hy: 1.2, hdx: 1, hdy: .3, nod: 2, ax: 8, ay: 12, ab: 4, wa: 40, bx: 1, by: 10, bb: 4, f1x: 6, f2x: -5 }), K(1.9, P_IDLE)],
  });
}
class Comrade extends Folk {
  constructor() { super({ who: 'kari', x: 373, name: 'Кари', side: 1, sits: true, tall: 40, up: 0, mute: true, say: ['Он у престола. Иди!', 'Иди. Я ещё посижу у огня.', 'Метит павших, и они встают. Своих бей в руну.'] }); this.stage = 'hold'; this.st = 0; this.face = 1; }
  draw() {
    const T = G.ft, dt = clamp(T - (this.sT ?? T), 0, .05); this.sT = T; this.st += dt; this.tall = this.stage === 'hold' ? 66 : 42; if (this.stage === 'sit') { super.draw(); if (this.lk) this.face = 1; return; } this.face = 1; let p, key = this.stage;
    if (this.stage === 'hold') { p = { ...KA_HOLD }; const w = Math.sin(T * 37) * .5, s = Math.sin(T * 6.2); p.ax += w; p.ay += Math.sin(T * 41) * .4; p.ln -= 1 + s; p.hx -= s * .8; p.wa += s * 3; p.lid = 1; }
    else { const k = clamp(this.st / .9, 0, 1), m = k < .3 ? smooth(k / .3) : 1, d = smooth((k - .22) / .78), P1 = pose({ ln: -1, hx: -1, hy: 2, hdx: 0, hdy: 1, nod: 10, ax: 8, ay: 10, ab: 5, wa: 26, bx: 4, by: 9, bb: 6, f1x: 7, f2x: -4 }); p = mixPose(mixPose(KA_HOLD, P1, m), KA_SIT, d); if (this.st > 1) { this.stage = 'sit'; this.clock = 0; } }
    this.paint(p, 'kari' + key);
  }
}
const KARI = new Comrade();
/* его противник: давит, пока не услышит героя */
class Presser extends Thrall {
  constructor(x) { super(x, { look: 'mk0', hpMax: 26 }); this.state = 'work'; this.face = -1; this.clash = .4; }
  sees() { return false; }
  update(dt) { if (this.state !== 'work') { super.update(dt); return; } this.base(dt); this.vx = 0; if ((this.clash -= dt) < 0) { this.clash = rnd(.5, 1.1); const x = this.x - 13, y = this.y - 33; FX.sparks(x, y, Math.random() < .5 ? 1 : -1, 7); snd('foil', x, .4); lamp(x, y, 56, '#ffe0b0', .12); } if (Math.abs(P.x - this.x) < 30 && P.state === 'move') { this.near = (this.near || 0) + dt; if (this.near > .9) { this.aware = true; this.set('alert'); } } }
  draw() { if (this.state !== 'work') { super.draw(); return; } _mark = null; const p = sample('mkPress', this.t % 1), s = Math.sin(G.ft * 6.2); p.ax += Math.sin(G.ft * 39) * .5; p.wa += s * 3; p.ln += s; this.paint(p, 'press'); this.mark = _mark; }
  die(o) { super.die(o); if (KARI.stage === 'hold') { KARI.stage = 'slide'; KARI.st = 0; NRUN.saved = .01; } }
}

/* ---------- бой в глубине зала ---------- */
/* пары на фоне пожара: страж бьёт, меченый падает, чужая руна поднимает его снова */
const SHADEP = [[104, 'dawn', 'mk4', 0], [392, 'mk0', 'mk3', 3.1], [668, 'dawn', 'mk1', 5.4]], SHADET = 8;
function shadeAnim(k, t, last) { /* k: 0 страж, 1 меченый */
  const at = (n, a, z, r = 1) => t >= a && t < z ? sample(n, Math.min((t - a) * r, animLen(n) - .01)) : null; const idle = o => { const p = pose({ ...P_IDLE, ...o }); p.sy = Math.sin(G.ft * 2.6 + k) * .6; return p; };
  if (!k) return at('atk1', .3, .78) || at('atk2', .78, 1.3) || at('ward', 5.2, 5.5) || at('atk4', 6.4, 7.1) || idle(t > 4.9 && t < 6 ? { ...P_BLOCK } : {});
  return at('dHurt', .46, .84) || at('die', .92, 3.4) || at('dRise', 3.4, 4.7) || at('dChop', 4.9, 6.1) || at('dReel', 6.62, 7.3) || idle({ wa: 40, ax: 5, ay: 12, ln: 5, nod: 6 });
}
function drawShades(ox, y, kind, ex) {
  if (!SHADES.length) for (const [x, a, b, t0] of SHADEP) { const mk = (l, f) => { const A = new Actor(0, l, 124, 96, 62, 82); A.floor = () => 0; A.y = 0; A.state = 'x'; A.face = f; return A; }; SHADES.push({ x, t0, a: mk(a, 1), b: mk(b, -1) }); }
  const T = G.ft, dt = clamp(T - (SHADES.T ?? T), 0, .05); SHADES.T = T;
  for (const q of SHADES) {
    const sx = ox + q.x; if (sx < -70 || sx > V.w + 70) continue; const t = (T + q.t0) % SHADET, gap = 17 + 5 * Math.sin(T * .7 + q.t0) - (t > .3 && t < 1.2 ? 4 : 0);
    for (const [k, A, s] of [[1, q.b, 1], [0, q.a, -1]]) { const p = shadeAnim(k, t); if (!p) continue; if (dt) A.simCloth(dt); A.paint(p, k + ''); const c = A.cv.getContext('2d'); c.globalCompositeOperation = 'source-atop'; c.fillStyle = k ? '#1c0f12' : '#1f110b'; c.globalAlpha = .93; c.fillRect(0, 0, A.cv.width, A.cv.height); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; g.save(); g.translate(farX(sx + s * gap), farY(y)); g.scale(-s * .9, .9); g.imageSmoothingEnabled = true; g.drawImage(A.cv, -A.rx ?? -62, -(A.ry ?? 82)); g.imageSmoothingEnabled = false; g.restore();
      if (k) { const up = t > 3 && t < 4.8 ? 1 - Math.abs(t - 3.7) / 1.1 : 0, dead = t > 1.5 && t < 3.3; if (!dead) { const lx = sx + s * gap, ly = y - (t > .92 && t < 1.5 || t > 3.3 && t < 4 ? 8 : 24); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .34 + .5 * Math.max(0, up); g.drawImage(lightSprite(16, '#8a50e0'), farX(lx) - 16, farY(ly) - 16); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } } }
  }
}

/* ---------- люстры ---------- */
/* железное колесо со свечами. Две просто висят, третью держит верёвка у столпа: перерубишь — рухнет на толпу */
const LUSTRES = [{ x: 500, h: 134 }, { x: 1092, h: 140 }, { x: 1508, h: 130, rope: 1436 }], LUSW = [[-40, 2, 7], [-26, 6, 6], [-8, 8, 8], [11, 8, 6], [28, 6, 7], [41, 2, 6], [-18, -6, 5], [19, -6, 6]];
const lustreArt = () => made0('lustre', () => {
  const b = new Buf(112, 74), I = ramp('#0f0b0a #1d1716 #332a27 #54463e #86705a'), G = FALL.gold, w = ramp('#4a3a28 #8d7650 #c4ad80 #ead9ac'), cx = 56, cy = 56;
  const cup = ([x, y, l]) => { b.rect(cx + x - 3, cy + y - 3, 7, 2, I[3]); b.rect(cx + x - 2, cy + y - 1, 5, 2, I[1]); for (let j = 0; j < l; j++) for (let i = 0; i < 3; i++) b.set(cx + x - 1 + i, cy + y - 4 - j, w[(i === 0 ? 1 : i === 2 ? 3 : 2) - (j < 2 ? 1 : 0)]); };
  for (const q of LUSW.slice(6)) cup(q); /* дальние свечи и дальняя дуга */
  for (let i = 0; i < 260; i++) { const a = -Math.PI * i / 259; for (let j = 0; j < 4; j++) b.set(cx + Math.cos(a) * 44, cy + Math.sin(a) * 8 + j, I[j === 0 ? 2 : 1]); }
  b.path([cx - 44, cy + 1, cx + 44, cy + 1], I[1], 3); b.path([cx - 44, cy, cx + 44, cy], I[3], 1); b.path([cx - 30, cy - 6, cx + 30, cy + 8], I[1], 2); b.path([cx + 30, cy - 6, cx - 30, cy + 8], I[1], 2);
  for (const s of [-1, 1]) for (let i = 0; i < 40; i++) { const u = i / 39, x = lerp(cx + s * 43, cx, u), y = lerp(cy - 1, 6, u); b.set(x, y, i % 3 ? I[3] : I[1]); b.set(x + 1, y, I[i % 3 ? 2 : 1]); } for (let y = 6; y < cy + 6; y++) b.set(cx, y, y % 3 ? I[3] : I[1]);
  for (let i = 0; i < 320; i++) { const a = Math.PI * i / 319, x = cx + Math.cos(a) * 45, y = cy + Math.sin(a) * 9; for (let j = 0; j < 6; j++) b.set(x, y + j, I[j === 0 ? 4 : j < 3 ? 3 : j < 5 ? 2 : 0]); if (i % 26 === 13) { b.rect(x - 1, y + 2, 2, 2, G[4]); b.set(x - 1, y + 4, G[1]); } }
  b.ring?.(cx, 4, 3, G[3]); b.rect(cx - 2, 1, 5, 6, G[2]); b.rect(cx - 1, 2, 3, 4, 0); b.rect(cx - 2, 1, 5, 1, G[4]); for (const q of LUSW.slice(0, 6)) cup(q); b.outline(rgb(6, 4, 3, 220)); return b.canvas();
});
/* верёвка: от колеса вверх, через балку к столпу и вниз, к крюку */
const ropeInk = ramp('#3a2413 #6d4a28 #a07a48');
function drawCord(x, y0, y1) { x = Math.round(x); y0 = Math.max(-4, Math.round(y0)); y1 = Math.min(V.h + 4, Math.round(y1)); if (y1 <= y0) return; g.fillStyle = css(ropeInk[1]); g.fillRect(x, y0, 2, y1 - y0); g.fillStyle = css(ropeInk[2]); for (let y = y0 - ((y0 % 5) + 5) % 5; y < y1; y += 5) g.fillRect(x, Math.max(y0, y), 1, 2); g.fillStyle = css(ropeInk[0]); g.fillRect(x + 2, y0, 1, y1 - y0); }
const swingOf = q => q.s === 'hang' ? Math.sin(G.t * .9 + q.x) * .012 + q.a : q.a;
function stepLustres(dt) {
  for (const q of LUSTRES) {
    if (q.s === 'hang') { q.va = (q.va || 0) - q.a * 9 * dt; q.va *= Math.exp(-.7 * dt); q.a += q.va * dt; for (const w of DAWNS) if (Math.abs(w.x - q.x) < 40) q.va += w.dir * dt * .5; }
    else if (q.s === 'fall') { q.t += dt; q.v += 1150 * dt; q.y -= q.v * dt; q.a += q.va * dt; if (Math.random() < dt * 60) part(q.x + rnd(-40, 40), -q.y - 8, rnd(-10, 10), rnd(-60, -10), rnd(.3, .8), pick(C.ember), { g: -10, glow: true, floor: false }); if (q.y <= 10) crashLustre(q); }
    else if (q.s === 'down') q.t += dt;
  }
}
function crashLustre(q) {
  q.s = 'down'; q.t = 0; q.y = 9; q.a = .06; const x = q.x; snd('boom', x, .8); snd('clang', x, 1.4); snd('crunch', x, 1.2); snd('chain', x, 1); shake(8); kick(0, 9); freeze(.07); buzz('big'); FX.dust(x, 26, 50, 110); FX.sparks(x - 30, -8, -1, 20); FX.sparks(x + 30, -8, 1, 20); FX.embers(x, -10, 44, 170); FX.ring(x, -6, 78, '#ffd98a', .34, .3); lamp(x, -14, 144, '#a8602c', .42);
  for (const d of [-40, -14, 16, 42]) G.patches.push({ x: x + d, t: rnd(0, .8), a: 0, slim: Math.abs(d) > 20 });
  let n = 0; for (const f of G.foes) if (foeAlive(f) && Math.abs(f.x - x) < 58 + f.r && Math.abs(f.y) < 60) { n++; f.hurt({ dmg: 120, poise: 99, dir: Math.sign(f.x - x) || 1, heavy: true, w: 2.4, fell: true, crit: false }); } if (Math.abs(P.x - x) < 46 && P.y > -34) strikePlayer({ dmg: 26, stam: 40, x, push: 140, unblock: true, fell: true, cut: 86 }); if (n > 1) { FX.text(x, -74, 'Рухнуло!', C.gold[2]); G.slow = Math.max(G.slow, .3); }
}
function cutRope(q) { if (q.s !== 'hang' || !q.rope) return 0; q.s = 'fall'; q.t = 0; q.v = 40; q.y = q.h; q.va = rnd(.05, .12); q.cut = G.t; snd('twang', q.rope); snd('chain', q.x, .7); FX.stone(q.rope, -30, 4, 40); lamp(q.rope, -30, 50, '#ffe0a0', .14); return 1; }
function drawLustres(X, Y, w) {
  for (const q of LUSTRES) {
    const s = X(q.x), a = swingOf(q); if (s > -90 && s < w + 90) {
      const h = q.s === 'hang' ? q.h : q.y, H = 300, px = s + Math.sin(a) * (H - h) * (q.s === 'hang' ? 1 : 0), py = Y(-h); if (q.s === 'hang') drawCord(px, Y(-H - 200), py - 50); else if (q.s === 'fall') drawCord(px, py - 190, py - 50);
      g.save(); g.translate(Math.round(px), Math.round(py)); if (Math.abs(a) > .02) g.rotate(-a); g.drawImage(lustreArt(), -56, -60); g.restore(); const lit = q.s !== 'down' ? 1 : clamp(1.6 - q.t * .4, 0, 1); if (lit > .1) for (const [i, c] of LUSW.entries()) { if (q.s === 'down' && i & 1) continue; fireWax.put(px + c[0], py + c[1] - 7 - c[2], q.x * .1 + i * 1.7, lit); }
      if (lit > .1) { addLight(q.x, -h - 8, 122, '#ffb060', .8 * lit + Math.sin(G.t * 8 + q.x) * .04, .2); }
    }
    if (q.rope) { const r = X(q.rope); if (r < -20 || r > w + 20) continue; if (q.s === 'hang') { drawCord(r, Y(-500), Y(-24)); /* крюк и моток */ g.drawImage(cleatArt(), r - 8, Y(-34)); if (NRUN.rope) { const k = .5 + .5 * Math.sin(G.t * 5); addLight(q.rope, -32, 40, '#ffd98a', .5 + k * .5, .3); } } else { const u = clamp((G.t - q.cut) * 2.2, 0, 1); if (u < 1) drawCord(r, Y(-500), Y(-34 - u * 260)); g.drawImage(cleatArt(), r - 8, Y(-34)); } }
  }
}
const cleatArt = () => made0('cleat', () => { const b = new Buf(18, 26), I = ramp('#120d0c #2a221f #54463e #8b745c'); b.rect(7, 4, 4, 18, I[1]); b.rect(7, 4, 1, 18, I[3]); b.rect(3, 6, 12, 3, I[2]); b.rect(3, 6, 12, 1, I[3]); b.rect(3, 17, 12, 3, I[2]); b.rect(3, 17, 12, 1, I[3]); for (let i = 0; i < 6; i++) { b.path([4, 8 + i * 1.7, 14, 10 + i * 1.7], ropeInk[1 + (i & 1)], 2); } b.outline(rgb(6, 4, 3, 220)); return b.canvas(); });

/* ---------- горящие балки ---------- */
/* свод сдаёт: сперва сыплются искры, потом балка летит и ложится поперёк дороги */
const BEAMS = [], beamArt = i => made0('nbeam' + i, () => { const b = new Buf(76, 18), r = FALL.wood; for (let x = 4; x < 72; x++) { const t = vnoise(x / 5, i, 5301) * 3, e = Math.min(x - 4, 71 - x), k = e < 4 ? 4 - e : 0; for (let y = 0; y < 9; y++) { const Y = 4 + y; if (y < k * .8 + (t > 2.2 ? 1 : 0) || y > 8 - k * .6) continue; const n = vnoise(x / 3.2, y / 2, 5302 + i), c = n > .72 ? FALL.fire[2 + (n > .8 ? 1 : 0)] : tn(r, y < 2 ? 3.4 : y > 6 ? .6 : 1.8 - t * .2); b.set(x, Y, c); } } for (const x of [16, 40, 61]) { b.rect(x, 3, 3, 11, FALL.gold[1]); b.rect(x, 3, 1, 11, FALL.gold[3]); } b.outline(rgb(6, 4, 3, 220)); return b; });
function dropBeam(x) { BEAMS.push({ x, h: 262, s: 'warn', t: 0, v: 0, a: rnd(-.16, .16), w: rnd(-.5, .5), i: BEAMS.length % 3 }); snd('timber', x, .5); }
function stepBeams(dt) {
  for (const q of BEAMS) {
    q.t += dt; if (q.s === 'warn') { if (Math.random() < dt * 46) part(q.x + rnd(-28, 28), -rnd(150, 240), rnd(-8, 8), rnd(20, 90), rnd(.6, 1.2), pick(C.ember), { g: 120, glow: true, floor: true, s: Math.random() < .2 ? 2 : 1 }); if (q.t > .78) { q.s = 'fall'; q.v = 60; } }
    else if (q.s === 'fall') { q.v += 1250 * dt; q.h -= q.v * dt; q.a += q.w * dt; if (Math.random() < dt * 90) part(q.x + rnd(-30, 30), -q.h - 6, rnd(-10, 10), rnd(-50, 10), rnd(.3, .7), pick(C.ember), { g: -10, glow: true, floor: false });
      if (!q.hit && Math.abs(P.x - q.x) < 30 && q.h < -P.y + 44) { q.hit = 1; strikePlayer({ dmg: 24, stam: 40, x: q.x + (P.x < q.x ? 4 : -4), push: 120, unblock: true, cut: 84 }); }
      if (q.h <= 6) { q.gone = true; snd('slam', q.x, 1); snd('crunch', q.x, 1); snd('flame', q.x, .8); shake(5); kick(0, 6); FX.dust(q.x, 14, 26, 80); FX.embers(q.x, -8, 34, 150); lamp(q.x, -14, 120, '#ff9a4a', .34); const B = beamArt(q.i); shatter(B, 38, 9, q.x, -5, 'wood', 6, Math.sign(q.w) || 1, 1.4); for (const d of [-20, 18]) G.patches.push({ x: q.x + d, t: rnd(0, .5), a: 0 }); for (const f of G.foes) if (foeAlive(f) && Math.abs(f.x - q.x) < 34 + f.r && Math.abs(f.y) < 50) f.hurt({ dmg: 60, poise: 70, dir: Math.sign(f.x - q.x) || 1, heavy: true, w: 2.1, fell: true }); } }
  }
  for (let i = BEAMS.length; i--;) if (BEAMS[i].gone) BEAMS.splice(i, 1);
}
function drawBeams(X, Y) {
  for (const q of BEAMS) { const s = X(q.x); /* тень предупреждает раньше балки */ { const k = q.s === 'warn' ? smooth(q.t / .78) * .5 : lerp(.95, .5, clamp(q.h / 260, 0, 1)); g.globalAlpha = k * .62; g.fillStyle = '#080403'; const r = Math.round(18 + 18 * k); g.fillRect(s - r, Y(0) - 1, r * 2, 2); g.fillRect(s - r + 5, Y(0) + 1, r * 2 - 10, 1); g.globalAlpha = 1; }
    if (q.s === 'warn') continue; const y = Y(-q.h); g.save(); g.translate(s, y); g.rotate(q.a); const c = q.cv || (q.cv = beamArt(q.i).canvas()); g.drawImage(c, -38, -9); g.restore(); for (const d of [-22, 0, 21]) fireSm.put(s + d * Math.cos(q.a), y + d * Math.sin(q.a) - 3, q.x + d, d ? .8 : 1); addLight(q.x, -q.h, 100, '#ff9a4a', .95, .3); }
}

/* ---------- ход пролога ---------- */
const NRUN = { i: 0, t: 0, open: 0, lives: 0, crowd: 0, ct: 0, rope: false, saved: 0, lift: null, noise: 1, quiet: 0, beamT: 0, call: 0 };
const markedLeft = () => G.foes.filter(f => f.type === 'thrall' && !f.dead && f.state !== 'yield' && f.state !== 'bow').length;
const bring = (f, h) => { G.foes.push(f); if (h) f.plunge(h); return f; };
const saysKari = (s, d = 0) => later(d, () => { if (LAND.id !== 'fall') return; KARI.bark = s; KARI.talk = Math.max(3.4, 1.6 + s.length * .062); KARI.cd = 9; });
/* первый удар берсерка — всегда красный прыжок */
const MKLEAP = { ...BZ.leap, unblock: true, dash: [.56, .9, 280] };
class ThrallRed extends ThrallBer { think() { return Math.random() < .45 ? [BZ.one, BZ.two] : [MKLEAP]; } begin(...p) { super.begin(...p.map(a => a === BZ.leap ? MKLEAP : a)); } update(dt) { if (!this.sprung && this.state === 'chase' && this.dist() < 190) { this.sprung = true; this.leapT = 4; this.face = this.toP(); this.begin(MKLEAP); hint('Красный блик', nightKey('roll') + ' — щит такое не держит', 5); } super.update(dt); } }
const NBEATS = [
  /* у ворот видно, как Кари прижали к столпу */
  { x: 232, go() { hint('Кари прижали!', nightKey('light') + ' — удар мечом', 5); } },
  /* двое павших поднимаются прямо под ногами, третья бежит навстречу */
  { x: 430, go() { for (const f of G.foes) if (f.state === 'sleep') later(f.x < 500 ? .05 : .55, () => { if (f.state === 'sleep' && !f.dead) f.rise(); }); bring(new Thrall(690, { look: 'mk2', rush: true, speed: 66 })); hint('Бей подряд', 'Четвёртый удар в серии пускает свет.', 5); } },
  /* стена щитов перед очагом */
  { x: 566, go() { [728, 751, 774].forEach((x, i) => bring(new ThrallPike(x, { wall: true, noname: i !== 1, title: 'Стена щитов' }))); snd('wardB', 740, 1); hint('Стена щитов', 'Держи ' + nightKey('heavy') + ' и отпусти: ударит волна света.', 6); } },
  /* воевода у очага: урок отбитого удара */
  { x: 792, when: () => P.x > 792 && (!G.foes.some(f => f.look === 'mkpike' && !f.dead) || P.x > 880), go() { const f = bring(new ThrallHus(Math.max(985, P.x + 150), { rush: true })); NRUN.hus = f; G.noLesson = !!NIGHT.mute; snd('roarS', f.x, .9); } },
  /* свод сдаёт, с галереи прыгает берсерк */
  { x: 1016, go() { dropBeam(1070); later(.55, () => dropBeam(1128)); NRUN.beamT = 3; later(1.5, () => { const f = NRUN.ber = bring(new ThrallRed(Math.min(1206, Math.max(1160, P.x + 90)), {}), 236); snd('roarS', f.x, 1); }); } },
  { x: 1186, when: () => P.x > 1186 && !(NRUN.ber && !NRUN.ber.dead), go() { if (!G.taken.jump) hint('Пол прогорел', nightKey('jump') + ' — прыжок, с разбега дальше', 4.6); } },
  /* за провалом они прыгают отовсюду */
  { x: 1338, go() { NRUN.crowd = 1; NRUN.ct = 0; AU.music('fall2'); snd('horn', 1500, 1); [[1398, 'mk1'], [1446, 'mk0'], [1494, 'mk4'], [1540, 'mk2']].forEach(([x, look], i) => later(i * .24, () => bring(new Thrall(x, { look }), 250 + i * 14))); } },
];
function stepCrowd(dt) {
  const q = NRUN; q.ct += dt; const n = markedLeft(); if (q.crowd === 1 && q.ct > 2 && n < 2) {
    q.crowd = 2; q.ct = 0; q.rope = true; const o = P.x < 1470 ? 1 : -1; [[1356, 'mk3'], [1470, 'mk1'], [1512, 'mk0'], [1548, 'mk4']].forEach(([x, look], i) => later(i * .2, () => bring(new Thrall(x, { look }), 250 + i * 16))); [1580, 1602].forEach((x, i) => later(.9 + i * .25, () => { const f = new ThrallPike(x, { speed: 34 }); f.cool = 1; bring(f, 260); })); later(1.4, () => { if (LUSTRES[2].s === 'hang') hint('Люстра держится на верёвке', 'Верёвка у столпа. Переруби, когда они встанут под ней.', 6); });
  } else if (q.crowd === 2 && q.ct > 3 && n < 3) {
    q.crowd = 3; q.ct = 0; [[P.x + 74, 'mk2'], [P.x - 66, 'mk3'], [1500, 'mk0'], [1524, 'mk1'], [1560, 'mk4'], [1476, 'mk3'], [1590, 'mk0'], [1612, 'mk2']].forEach(([x, look], i) => later(i * .17, () => { const f = new Thrall(clamp(x, 1342, 1616), { look }); if (i > 4) { f.late = true; f.speed = 26; f.cool = 6; f.hp = f.hpMax = 60; } bring(f, 240 + i * 12); }));
  } else if (q.crowd === 3 && q.ct > 3.2 && (n <= 3 || q.ct > 40)) hushCall();
}
/* король говорит одно слово: огонь пригибается, уцелевшие отступают и встают на колено, золотые двери открываются */
function hushCall() {
  const q = NRUN; q.crowd = 4; q.ct = 0; q.quiet = .01; AU.music(null); clearField(); snd('kingWord', FPOS.door, 1); NIGHT.dip = 1; G.shake = 5; kingSays('Довольно.', 2.6, true); later(3.1, () => kingSays('Пусть войдёт.', 2.2)); const at = [1560, 1596, 1476, 1610, 1400, 1384]; let i = 0;
  for (const f of G.foes) if (f.type === 'thrall' && !f.dead) { f.kneel(at[i++ % at.length]); f.wake0 = i * 1.3; } P.mood = 'keen';
}
function nightPrompt() { return null; }
/* руна жизни ещё у героя: смерть отступает */
function runeOfLife(from, fell, pit) {
  if (!G.fall) return false; if (LAND.last?.(from, fell)) return true; const q = NRUN, x = P.x, y = P.y; q.lives++; P.hp = P.chip = Math.max(pit ? P.hp * .8 : 0, maxHp() * .66); P.st = maxSt(); P.rally = 0; P.inv = 1.7; G.redness = .2; P.gulp = false; P.flash = 0; G.lesson = null;
  snd('runeLife', x); shake(5); freeze(.12); G.slow = .5; buzz('big'); FX.ring(x, y - 24, 132, '#ffab7c', .5); FX.ring(x, y - 24, 74, '#ffe6c4', .3); lamp(x, y - 26, 176, '#ff7a4a', .7); signAt('hp', 0, -64, { who: P, d: 1.5, up: 12, in: .18 }); for (let i = 0; i < 40; i++) { const a = rnd(TAU), v = rnd(40, 190); part(x, y - 24, Math.cos(a) * v, Math.sin(a) * v - 30, rnd(.4, 1.1), RUNELIT.hp[pick([4, 5, 6, 7])], { g: -20, glow: true, floor: false, drag: 1.6, s: Math.random() < .3 ? 2 : 1 }); }
  for (const f of G.foes) if (foeAlive(f) && !f.boss && Math.abs(f.x - x) < 128 && Math.abs(f.y - y) < 70 && !['drop', 'bow', 'yield'].includes(f.state)) f.fell(Math.sign(f.x - x) || 1, 200, 160);
  if (pit) { P.air = false; P.vx = P.vy = 0; /* второй раз подряд руна выносит на дальний край */ q.pits = (q.pits | 0) + 1; const s = P.safe < (pit.x0 + pit.x1) / 2 && q.pits < 2 ? pit.x0 - 22 : pit.x1 + 22; q.lift = { t: 0, T: .78, x0: P.x, y0: P.y, x1: s, y1: ground(s) }; P.face = Math.sign(s - P.x) || P.face; pSet('ride'); } else { pSet('move'); P.air = P.y < ground(P.x) - 2; if (P.air) { P.vy = 0; pSet('jump'); P.t = .3; } }
  if (q.lives === 1) hint('Руна жизни', 'Пока она у тебя, смерть отступает.', 5); return true;
}
const NLIFT = pose({ ln: -7, hx: -1, hy: -2, hdx: -2, nod: -20, ax: -10, ay: 0, ab: 5, wa: 158, bx: 12, by: -4, bb: 4, op2: 1, f1x: 4, f1y: -3, f1p: -.7, f2x: -3, f2y: -1, f2p: -.9 });
function nightRide(dt) {
  const q = NRUN.lift; if (!q) { pSet('move'); return; } q.t += dt; const u = clamp(q.t / q.T, 0, 1), k = u * u * (3 - 2 * u); P.x = lerp(q.x0, q.x1, k); P.y = lerp(q.y0, q.y1, k) - Math.sin(u * Math.PI) * 42; P.inv = 1.2; if (Math.random() < dt * 60) part(P.x + rnd(-6, 6), P.y - rnd(4, 30), rnd(-14, 14), rnd(-10, 40), rnd(.4, .8), RUNELIT.hp[pick([4, 5, 6])], { g: 30, glow: true, floor: false });
  if (u >= 1) { NRUN.lift = null; P.y = q.y1; P.air = false; P.hard = true; pSet('land'); snd('land', P.x, 1.3); FX.dust(P.x, 9, 10, 50); }
}
const nightRidePose = () => { const q = NRUN.lift; const p = { ...NLIFT }; if (q) { p.rot = Math.sin(clamp(q.t / q.T, 0, 1) * Math.PI) * -10; p.ax += Math.sin(q.t * 13) * 1.4; p.bx += Math.cos(q.t * 11) * 1.4; } return p; };
/* начало: колено на камнях у ворот, город внизу горит */
function stepOpen(dt) {
  const q = NRUN; if (q.open <= 0) return; q.open += dt; if (P.state !== 'cast') { q.open = 0; P.mood = null; return; } const any = Object.keys(I.buf).some(a => I.has(a)) || I.axis();
  if (P.act === 'nightVow') { P.mood = q.open < 2.5 ? 'shut' : 'keen'; const u = clamp((q.open - 1.7) / 1.1, 0, 1); if (u > 0 && u < 1 && P.tip && P.hand) { const x = lerp(P.wx(P.hand[0]), P.wx(P.tip[0]), u), y = lerp(P.wy(P.hand[1]), P.wy(P.tip[1]), u); lamp(x, y, 34, '#a8662a', .025); if (Math.random() < .7) part(x + rnd(-2, 2), y, rnd(-16, 16), rnd(-30, 10), rnd(.3, .6), DAWNC[pick([1, 2])], { g: 30, glow: true, floor: false }); } if (u >= 1 && !q.glint) { q.glint = 1; snd('glint', P.x, .8); G.glints.push?.({ x: P.wx(P.tip?.[0] ?? 0), y: P.wy(P.tip?.[1] ?? 0), t: 0 }); } if (q.open > 3 || any && q.open > .9) { P.act = 'nightRise'; P.t = 0; q.rise = 1; P.mood = 'keen'; } }
  else if (P.act === 'nightRise') { if (P.t > 1.08 && q.rise === 1) { q.rise = 2; snd('swing2', P.x, .8); lamp(P.x + 20, P.y - 26, 80, '#ffd98a', .16); } if (P.t > 1.86 || any && P.t > 1.4) { q.open = 0; pSet('move'); P.mood = null; } }
}
function updRun(dt) {
  const q = NRUN; q.t += dt; stepOpen(dt); stepLost(dt); stepDawns(dt); stepLustres(dt); stepBeams(dt); NIGHT.dip = Math.max(0, (NIGHT.dip || 0) - dt * .42); const b = NBEATS[q.i]; if (b && (b.when ? b.when() : P.x > b.x)) { q.i++; q.t = 0; b.go(); }
  /* Кари спасён */
  if (q.saved && (q.saved += dt) > .1 && !q.told) { q.told = 1; if (G.tip) G.tip = null; saysKari('Ты вовремя… Не жалей их. Наших там больше нет.', .5); saysKari('Он чертит руну, и павшие встают.', 5); saysKari('Он у престола. Иди!', 9.2); }
  if (q.hus && !q.hus.dead) G.noLesson = !!NIGHT.mute; else if (q.hus) G.noLesson = true;
  if (q.ber && !q.ber.dead && (q.beamT -= dt) < 0 && BEAMS.length < 2) { q.beamT = rnd(2.4, 3.6); dropBeam(clamp(P.x + rnd(-34, 62), 1016, 1226)); }
  if (q.crowd && q.crowd < 4) stepCrowd(dt); if (q.quiet) stepQuiet(dt);
  /* далёкий бой: звон, крики, треск свода */
  if ((q.noise -= dt) < 0) { q.noise = rnd(.5, 1.7); if (!q.quiet) { const x = P.x + rnd(-260, 260); snd(pick(['foil', 'clash', 'hitMail', 'thunk', 'roarS', 'groan', 'crunch', 'block']), x, rnd(.05, .14)); } } if (Math.random() < dt * 9) part(G.cam.x + rnd(-V.w / 2, V.w / 2), -rnd(0, 60), rnd(-8, 14), rnd(-50, -18), rnd(1.2, 2.8), NIGHT.vio > .5 ? FALLVIO[pick([2, 3, 4])] : pick(C.ember), { g: -6, glow: true, floor: false });
}
function stepQuiet(dt) {
  const q = NRUN; q.quiet += dt; if (q.quiet > 1.1 && !q.moan) { q.moan = 1; snd('grind', FPOS.door, 1.2); snd('hall', FPOS.door, .8); } if (q.quiet > 1.4 && NIGHT.door < 1) { NIGHT.door = Math.min(1, NIGHT.door + dt * .42); NIGHT.glow = smooth(NIGHT.door * 1.6); shake(.5); if (Math.random() < dt * 14) FX.dust(FPOS.door + rnd(-26, 26), 1, 6, 30); if (NIGHT.door >= 1) { snd('boom', FPOS.door, .5); shake(2); } }
  /* перед престолом руна жизни наполняется сама */
  if (q.quiet > 2.6 && P.hp < maxHp() && P.state !== 'die') { if (!q.fill) { q.fill = 1; signAt('hp', 0, -62, { who: P, d: 1.7, up: 10, in: .2 }); snd('runeLife', P.x, .35); } P.hp = Math.min(maxHp(), P.hp + dt * 105); P.chip = Math.max(P.chip, P.hp); }
  /* взгляды: каждый стоящий на колене поворачивает лицо за героем; это делает сам меченый */
  if (q.quiet > 3 && P.mood === 'keen' && !q.eased) { q.eased = 1; P.mood = null; }
}
function resetRun() {
  Object.assign(NRUN, { i: 0, t: 0, open: 0, lives: 0, crowd: 0, ct: 0, rope: false, saved: 0, told: 0, pits: 0, fill: 0, lift: null, noise: 1, quiet: 0, beamT: 0, hus: null, ber: null, moan: 0, glint: 0, rise: 0, eased: 0 }); resetKing(); Object.assign(NIGHT, { door: 0, vio: 0, tree: 0, glow: 0, dip: 0, king: null }); LOST.length = DAWNS.length = BEAMS.length = 0; for (const q of LUSTRES) Object.assign(q, { s: 'hang', t: 0, a: 0, va: 0, v: 0, y: q.h }); Object.assign(KARI, { stage: 'hold', st: 0, talk: 0, idx: -1, cd: 0, bark: null, gone: false }); G.felled = 0;
}
function nightFoes() { resetRun(); return [new Presser(407), new Thrall(472, { look: 'mk1', sleep: true }), new Thrall(538, { look: 'mk3', sleep: true })]; }
/* верёвку рубят у столпа, люстру можно сбить и прыжком */
function nightSmite(x0, x1, y1, w, o, y0) { let n = 0; for (const q of LUSTRES) if (q.rope && q.s === 'hang' && !o.foe && q.rope > x0 - 5 && q.rope < x1 + 5 && y1 > -96 && y0 < -6) n += cutRope(q); return n; }
Object.assign(SFX, {
  /* волна света: взмах, звон стекла и тёплый гул */
  dawnWave: (v, p, a) => { a.n({ type: 'bandpass', f: 500, f2: 2600, ft: .3, q: 1.4, d: .5, a: .02, v: .5 * v, pan: p, echo: .2 }); for (const [f, d] of [[523, 0], [784, .02], [1046, .05], [1568, .08]]) a.o({ w: 'triangle', f, f2: f * 1.02, d: .7, a: .01, v: .085 * v, dl: d, pan: p, echo: .45 }); a.o({ w: 'sawtooth', f: 98, f2: 147, ft: .2, d: .5, a: .02, v: .2 * v, lp: 700, pan: p }); },
  /* руна жизни: удар сердца и раскрытый аккорд */
  runeLife: (v, p, a) => { a.o({ f: 78, f2: 40, d: .5, v: .9 * v, pan: p }); a.o({ f: 78, f2: 40, d: .5, v: .6 * v, dl: .22, pan: p }); for (const [f, d] of [[294, .05], [440, .1], [587, .15], [880, .22], [1175, .3]]) a.o({ w: 'triangle', f, d: 1.6, a: .03, v: .1 * v, dl: d, pan: p, echo: .5 }); a.n({ type: 'highpass', f: 2600, f2: 7000, d: .7, a: .05, v: .16 * v, pan: p, echo: .3 }); },
  /* слово короля: низкий голос и хор под ним */
  kingWord: (v, p, a) => { for (const [f, d] of [[55, 0], [82.4, .02], [110, .05]]) for (const e of [-9, 8]) a.o({ w: 'sawtooth', f: f * 1.06, f2: f, ft: .3, det: e, d: 1.7, a: .06, v: .19 * v, dl: d, lp: 520, pan: p, echo: .5 }); a.n({ type: 'bandpass', f: 320, f2: 190, q: 3, d: 1.1, a: .05, v: .5 * v, pan: p, echo: .4 }); for (const f of [220, 330, 392]) a.o({ w: 'sine', f, d: 2.4, a: .6, v: .045 * v, pan: p, echo: .6 }); },
  /* боевой рог вдали */
  horn: (v, p, a) => { for (const e of [-6, 0, 7]) { a.o({ w: 'sawtooth', f: 138, f2: 147, ft: .2, det: e, d: 1.1, a: .12, v: .12 * v, lp: 900, pan: p, echo: .5 }); a.o({ w: 'sawtooth', f: 196, f2: 220, ft: .15, det: e, d: 1.6, a: .1, v: .13 * v, dl: .9, lp: 1100, pan: p, echo: .5 }); } },
});
/* ночь: боевые барабаны, струны внизу и хор; для толпы — плотнее, с рогами */
const NTUNE = [[0, 62, 6], [6, 65, 3], [9, 67, 3], [12, 69, 9], [21, 67, 3], [24, 65, 6], [30, 62, 3], [33, 64, 3], [36, 60, 12], [48, 62, 6], [54, 65, 3], [57, 69, 3], [60, 70, 9], [69, 69, 3], [72, 67, 6], [78, 65, 3], [81, 64, 3], [84, 62, 12]];
function nightSong(a, t, i, hot) {
  const b = a.mus, s = i % 12, bar = i / 12 | 0, dt = hot ? .112 : .128, R = [38, 34, 41, 36][(bar >> 1) & 3], drum = (v, f, d = .28) => { a.o({ at: t, f, f2: 40, d, v, bus: b, echo: .14 }); a.n({ at: t, type: 'lowpass', f: 640, d: .07, v: v * .36, bus: b }); };
  if (s === 0) drum(.86, 104); if (s === 6) drum(.62, 96); if (s === 3 || s === 9) drum(hot ? .5 : .28, 132, .2); if (hot && [2, 5, 8, 11].includes(s)) drum(.26, 168, .14); if (bar % 4 === 3 && s > 7) drum(.3 + s * .03, 150, .16);
  if (s % 3 === 0) a.n({ at: t, type: 'highpass', f: 5400, d: .03, v: hot ? .06 : .035, bus: b });
  { const m = R + [0, 0, 12, 0, 7, 0, 0, 12, 0, 10, 7, 3][s]; for (const d of [-7, 6]) a.o({ at: t, w: 'sawtooth', f: M(m), det: d, d: dt * 1.3, v: s % 3 ? .06 : .092, lp: hot ? 900 : 640, bus: b }); }
  if (s === 0) for (const [m, v] of [[R - 12, .12], [R + 7, .05]]) for (const d of [-6, 6]) a.o({ at: t, w: 'sawtooth', f: M(m), det: d, d: dt * 11.6, a: .06, v, lp: 360, bus: b });
  if (s === 0 && bar % 2 === 0) for (const m of [R + 24, R + 31, R + (R === 38 ? 27 : 28)]) for (const d of [-9, 8]) a.o({ at: t, w: 'sawtooth', f: M(m), det: d, d: dt * 23, a: dt * 5, v: .024, lp: 980, bus: b, echo: .35 });
  const n = NTUNE.find(q => q[0] === i % 96); if (n && (hot || i >= 48)) { const m = n[1] - (hot ? 0 : 12); for (const [d, q] of [[-6, 1], [7, 1]]) a.o({ at: t, w: 'sawtooth', f: M(m) * .985, f2: M(m), ft: .07, det: d, d: dt * n[2] * .96, a: .04, v: (hot ? .062 : .05) * q, lp: hot ? 1350 : 900, bus: b, echo: .36 }); if (hot) a.o({ at: t, w: 'triangle', f: M(m - 12), d: dt * n[2], a: .04, v: .06, bus: b }); }
  return dt;
}
Object.assign(MUSIC, { fall: (a, t, i) => nightSong(a, t, i, false), fall2: (a, t, i) => nightSong(a, t, i, true) });
