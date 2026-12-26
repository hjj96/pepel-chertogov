'use strict';
/* Рудник: соседи, с которыми можно поговорить. Альвис всё знает, но за разговором забывает про солнце. Лежебока спит в лазу
   за завалом. Рататоск носит чужую брань и ждёт, когда расколют орех. Под сводами грота и раскопа висят мыши. */

const gifts = {}, handOver = id => { const q = gifts[id]; if (G.taken[id] || G.loot.some(l => l.id === id)) return; G.loot.push({ id, x: q.x, h: q.h, loot: q.loot, n: q.n || 1, t: 0 }); snd('chainTick', q.x, .8); FX.ring(q.x, -q.h - 8, 16, '#ffe7a8', .4); };
/* собеседник говорит сам, когда его спросят: s — слова, T — сколько секунд висят */
const tells = (n, s, T = 5.1) => { n.bark = s; n.talk = T; n.cd = 6; n.g = Math.max(n.g, .2); };

/* ---------- Альвис ---------- */
const WISE = ramp('#141a24 #222e3e #35475b #4e647a #718aa0'), PALE2 = ramp('#6f6354 #a39480 #cdbfa2 #e9dec4'), HOAR = ramp('#6a675c #9a9686 #c6c1ae #ebe6d6'), AMBR = ramp('#5e3512 #a8641f #e09a3a #ffd27a');
headArt('vis', [
  '.....hHIIJ.....',
  '...hhHHIIIJJ...',
  '..hHHHHIIIIJJ..',
  '.hHHHHHHIIIIJJ.',
  '.hHHHHHHHIIIIJ.',
  'hHHHHhhhhhhIIJ.',
  'hHHHhaSSSSSahJ.',
  'hHHhmwwmxmwwmh.',
  'hHHhkkkkxxkkkk.',
  'hHHhkookxxkook.',
  'hHHhkookxxkook.',
  'hHHhSssxxxxssS.',
  '.hHhnmmSxxSmmn.',
  '.hHnmwwmSSmwwmn',
  '.hHnmwwkkkkkwmn',
  '..hnmwwwwwwwwn.',
  '..hHnmwwwwwwmn.',
  '...hHnmmwwmmn..',
  '....hhnnmmnn...',
], { h: WISE[0], H: WISE[1], I: WISE[2], J: WISE[3], a: PALE2[0], S: PALE2[1], s: PALE2[2], x: PALE2[3], n: HOAR[0], m: HOAR[2], w: HOAR[3], o: HEADPAL.w }, [14, 7, 11]);
LIDS.vis = [PALE2[1], PALE2[0]];
{ /* посох: медные когти держат осколок янтаря */
  const W = FKR.wood, b = new Buf(56, 18), c = MINE.copper; b.rect(0, 8, 43, 1, W[1]); b.rect(0, 9, 43, 1, W[3]); for (const x of [5, 12, 20, 33]) b.set(x, x & 1 ? 8 : 9, W[x & 1 ? 0 : 4]); for (let j = 0; j < 4; j++) b.rect(26 + j * 2, 8, 1, 2, hex(j & 1 ? '#2c4a52' : '#4e8088')); b.rect(0, 8, 2, 2, HUE.iron[3]);
  b.rect(40, 7, 4, 4, c[2]); b.rect(40, 7, 4, 1, c[4]); b.path([43, 8, 46, 5, 50, 4], c[3]); b.path([43, 10, 46, 13, 50, 14], c[1]); b.poly([44, 9, 47, 5.4, 52, 6.4, 55, 9, 52, 12, 47, 12.8], (x, y) => AMBR[y < 7 ? 3 : y < 9 ? 2 : y < 11 ? 1 : 0]); b.path([46, 9, 53, 9], AMBR[3]); b.set(48, 7, hex('#fff4cf')); WEAPON.wisestaff = { b, px: 17, py: 9, len: 36, hw: 1, hb: 6 };
}
/* балахон до земли: швы, медная тесьма с насечкой, на поясе связка табличек */
const robeOf = (b, q) => {
  const { hx, hy, w, k } = q, R = WISE, C = MINE.copper, at = gown(b, q, R, { w1: 10.4, lift: 1, lines: [-.62, -.16, .34, .8] }); seam(b, at, .9, -.94, .96, C[2], 2); seam(b, at, .955, -.94, .96, R[0]); for (let i = 0; i < 7; i++) { const e = at(-.78 + i * .26, .9); b.set(rn(e[0]), rn(e[1]), C[4]); }
  const a = at(.16, .08), z = at(.1, .86); b.path([a[0], a[1], z[0], z[1]], C[2]); b.path([a[0] + 1, a[1], z[0] + 1, z[1]], R[1]); b.rect(hx - w * .98, hy - 1, rn(w * 1.96), 2, FKR.boot[1]); b.rect(hx - w * .98, hy - 1, rn(w * 1.96), 1, FKR.boot[3]); b.rect(hx + w * .1, hy - 2, 3, 3, C[3]); b.set(rn(hx + w * .1) + 1, rn(hy) - 1, C[5]);
  const s = Math.sin(G.t * 1.7 + 2) * .7; for (const [u, l] of [[-.62, 7], [-.4, 5]]) { const x = rn(hx + w * u + s), y = rn(hy + 1); b.rect(x, y, 4, l, HUE.carve[2]); b.rect(x, y, 4, 1, HUE.carve[5]); b.rect(x + 3, y, 1, l, HUE.carve[4]); b.rect(x + 1, y + 2, 1, l - 3, HUE.carve[0]); } void k;
};
LOOK.vis = { eye: '233,222,196', k: .92, w: 7.6, arm: 2.8, thigh: 3.2, head: 'vis', headY: 6, torso: cloth(three(WISE)), sleeve: three(WISE), legs: DV.soot.slice(0, 3), boots: DV.leather.slice(0, 3), belt: [FKR.boot[1], MINE.copper[4]], skin: PALE2, weapon: 'wisestaff', fx: { chest: robeOf, limb: bellSleeve(WISE, MINE.copper[3]) }, seed: 91,
  tails: [{ at: 'head', x: 2.4, y: 8, len: 4.1, c: [HOAR[1], HOAR[2], HOAR[3]], w: [3.9, .9], rest: [3, 0, -2], k: [.24, .18, .14], lo: -.5, hi: .9, z: 'over', chin: 1 }, tress(-5.4, -6, 3.2, [WISE[0], WISE[1], WISE[2]], { rest: [64, 28, 8], w: [3, 1], k: [.24, .18, .14], end: (b, e) => { b.rect(e.x - 1, e.y, 2, 2, AMBR[2]); b.set(e.x, e.y, AMBR[3]); } })] };
const VS_IDLE = pose({ ln: 5, hx: -.6, hy: 1, hdx: 1, nod: 3, ax: 12, ay: 5, ab: 4, wa: -90, bx: 8, by: 10, bb: 4, f1x: 3.6, f2x: -3.6 });
{
  const V = o => ({ ...VS_IDLE, ...o }); Object.assign(ANIM, {
    /* гладит бороду, косится на луч, загибает пальцы */
    vIdle: [K(0, VS_IDLE), K(1.6, V({ ln: 6.4, nod: 7 })), K(2.6, V({ bx: 9, by: 3, bb: 5, nod: -2, ln: 4 })), K(3.2, V({ bx: 9.4, by: 9, bb: 5, nod: 5 })), K(3.8, V({ bx: 9, by: 3.4, bb: 5, nod: 0, ln: 4 })), K(4.4, V({ bx: 9.4, by: 10, bb: 5, nod: 6 })), K(5.6, V({ ln: 1, nod: -9, bx: 11, by: -5, bb: 5, op2: 1 })), K(6.7, V({ ln: 1.6, nod: -11, bx: 11.4, by: -5.6, bb: 5, op2: 1 })), K(7.5, V({ ln: 5, nod: 4, bx: 12, by: 5, op2: 1 })), K(8.2, V({ nod: 6, bx: 11.6, by: 5.6, op2: .3 })), K(8.8, V({ nod: 3, bx: 12, by: 5, op2: 1 })), K(9.8, VS_IDLE)],
    /* поучает: палец вверх, ладонь в сторону */
    vTalk: [K(0, V({ bx: 12, by: -2, bb: 4, op2: .6, ln: 3, nod: -2 })), K(.4, V({ bx: 12.6, by: -8, bb: 4, op2: .6, ln: 1.6, nod: -7 })), K(1.1, V({ bx: 12.4, by: -7, bb: 4, op2: .6, ln: 2, nod: -4 })), K(1.6, V({ bx: 14.6, by: 1, bb: 3, op2: 1, ln: 6, nod: 6 })), K(2.3, V({ bx: 13.4, by: 4, bb: 3, op2: 1, ln: 6.6, nod: 8 })), K(2.9, V({ bx: 12, by: -2, bb: 4, op2: .6, ln: 3, nod: -2 }))],
    /* свет лизнул сапоги: подскочил, подобрал полы */
    vCheer: [K(0, V({ hy: 3, ln: 9, nod: 9, bx: 9, by: 9, op2: 1 })), K(.14, V({ hy: -2.4, hx: 1, ln: -7, nod: -13, jaw: 1, bx: 12, by: -9, op2: 1, f1x: 5, f1y: -4, f2x: -1, f2y: -5.6, f1p: -.4, f2p: .5 }), whip), K(.32, V({ hy: 2, ln: 4, nod: 4, jaw: .6, bx: 11, by: 3, op2: 1, f1x: 4, f2x: -4 })), K(.5, V({ hy: -1.6, ln: -4, nod: -9, jaw: 1, bx: 12, by: -7, op2: 1, f1x: 5, f1y: -3, f2x: -2, f2y: -4 }), whip), K(.72, V({ hy: 2, ln: 6, nod: 6, jaw: .3, bx: 10, by: 6, op2: .6 })), K(1.1, VS_IDLE)],
  });
}
const VISX = 401, VISTO = 419, VISTALK = [
  'Альвис. Знаю, как всё зовётся, во всех девяти мирах. Спрашивай.',
  'Ветер. У людей ветер, у богов бродяга, у великанов ревун. У нас сквозняк.',
  'Огонь. У людей огонь, у богов пламя. У нас убыток.',
  'Ночь. У людей ночь, у богов мгла. У нас рабочий день.',
  'Солнце. У людей солнце, у богов светило. У нас обман Двалина. Вон он стоит, Двалин.',
], VISAFTER = [
  'Брокк ковал молот Тору. Муха цапнула его в веко, и рукоять вышла короткой.',
  'С той поры он мух не терпит. Услышит одну и про всё забудет.',
  'Рукоять от шлюза у надсмотрщика. Он в казарме, ест. Он всегда ест.',
  'Страх. У людей темнота. У нас рассвет.',
], VISWON = ['Брокк вышел на свет? Красивый, наверное, вышел камень.', 'Победа. У людей победа, у богов скука. У нас премия.'];
class Wiseman extends Folk {
  constructor() { super({ who: 'vis', x: VISX, name: 'Альвис', side: -1, tall: 66, up: 12, staff: true, mute: true, say: ['…'] }); this.on = M0; this.slow = 1.8; this.met = this.k = 0; }
  /* k: 0 — беседует, 1 — луч дополз, 2 — отскочил */
  think(dt) {
    if (this.k) { this.k += dt; const was = this.k - dt, at = s => was < s && this.k >= s; if (this.k > 1.12 && this.k < 1.12 + .62) this.x = lerp(VISX, VISTO, smooth((this.k - 1.12) / .62)); if (at(1.02)) { this.anim = 'cheer'; this.clock = 0; tells(this, 'Ай! Опять заговорили до полудня!', 3); snd('hiss', this.x, .7); snd('gruff', this.x, .9); FX.dust(this.x - 6, 6, 8, 30, -M0); for (let i = 0; i < 12; i++) part(this.x - rnd(2, 9), -M0 - rnd(1, 7), rnd(-10, 10), rnd(-30, -8), rnd(.5, 1), pick(SMOKE), { g: -18, drag: 1, floor: false }); }
      if (at(1.74)) { this.x = VISTO; this.anim = ''; } if (at(4.4)) tells(this, 'Тор тоже всё спрашивал, спрашивал. Второй раз на это не поймаешь. Держи и ступай.', 5.1); if (at(5.2)) { G.taken.visd = 1; handOver('mg1'); saveGame(); } if (at(9)) this.k = 0; return; }
    if (G.taken.visd) { this.x = VISTO; return; } this.x = VISX; const d = near2(this.x, M0, 150);
    if (!this.met && !G.taken.vis && d > .5 && P.x < this.x - 20 && G.mode === 'play' && !G.banner) { this.met = 1; tells(this, 'Стой. Не на свет иди, на голос.', 3.6); }
    if ((G.taken.vis | 0) >= VISTALK.length && RAYS[0].dx >= 12 && d > .2 && this.talk < .6) this.k = .001;
  }
  draw() { super.draw(); const q = this.tip; if (q) addLight(this.wx(q[0]), this.wy(q[1]), 38, '#ffb84a', .6 + Math.sin(G.t * 1.9) * .06, .2); }
}
const ALVIS = new Wiseman();
/* луч ползёт за разговором */
const rayGoal = () => G.taken.visd ? 12 : -20 + Math.min(4, Math.max(0, (G.taken.vis | 0) - 1)) * 8;
function updRays(dt, now) { const r = RAYS[0], to = rayGoal(); r.at = now || r.at === undefined ? to : r.at + clamp(to - r.at, -4.5 * dt, 4.5 * dt); r.dx = Math.round(r.at); }
function visPrompt() {
  const n = ALVIS, c = G.taken.vis | 0; if (n.k || !standsAt(n.x, M0, 46) || G.foes.some(f => f.aware && foeAlive(f) && Math.abs(f.x - P.x) < 150 && level(f.y, 40)) || !G.taken.visd && c >= VISTALK.length) return null;
  return { s: c ? 'Расспросить дальше' : 'Расспросить', x: n.x, up: 62, run: () => { const side = Math.sign(P.x - n.x) || -1, ask = () => { P.face = -side; if (!G.taken.visd) { tells(n, VISTALK[c], c === 4 ? 6 : 5.1); G.taken.vis = c + 1; saveGame(); } else { const L = G.won.mine ? VISWON : VISAFTER; n.n = (n.n ?? -1) + 1; tells(n, L[n.n % L.length]); } snd('gruff', n.x, .5); }; if (Math.abs(P.x - n.x) < 34) strollTo(n.x + side * 40, () => { pSet('move'); ask(); }); else ask(); } };
}
/* Двалин: бежал от рассвета, держал шапку и не дотянулся до тени одной ладони. Камень порос мхом */
const DVALST = ramp('#1c1916 #3a342d #5c5348 #807563 #a39782 #c5baa3 #e3dac4');
LOOK.dvalin = { ...LOOK.minerGrey, seed: 7, fx: { ...LOOK.minerGrey.fx, head: undefined } };
function dvalinArt(b, x, y) {
  const a = new Actor(0, 'dvalin', 130, 112, 62, 92), INK = hex('#17120e'); a.floor = () => 0; a.y = 0; a.face = 1; a.paint(pose({ ln: 9, hx: 3, hy: 2.4, hdx: 1, nod: -9, jaw: 1, ax: -5, ay: -10, ab: -5, op1: 1, bx: 17, by: -1, bb: 3, op2: 1, f1x: 12, f1p: -.2, f2x: -11, f2p: .6, bare: true, noShield: true, wick: 0 }), 'stone'); const q = a.buf;
  q.map(c => c === EDGE ? INK : DVALST[clamp(Math.round(.2 + ((c & 255) * .3 + (c >> 8 & 255) * .55 + (c >> 16 & 255) * .15) / 255 * 8), 1, 6)]);
  /* мох ложится сверху: на шапку, на локоть, на спину и сапог */
  for (let i = 0; i < q.w; i++) for (let j = 1, n = 9; j < q.h; j++) { const c = q.get(i, j); if (!c) { n = 0; continue; } if (c === INK) { if (!q.get(i, j - 1)) n = 0; else n = 9; continue; } const t = 1 + (vnoise(i / 4, 2, 19) * 2.4 | 0); if (n++ < t && vnoise(i / 4.4, j / 11, 27) > .4) q.set(i, j, HUE.moss[n === 1 ? 4 : n === 2 ? 3 : 2]); }
  b.blit(q, x - 62, y - 92);
}
addPaint('adit', (b, Y) => { const f = Y(M0); dvalinArt(b, 347, f - 5); fernArt(b, 325, f - 5, 11, 67); for (let x = 332; x < 366; x++) { const t = 1 + vnoise(x / 4, 3, 61) * 3; for (let j = 0; j < t; j++) b.set(x, f - 5 - j, HUE.moss[clamp(j > t - 2 ? 4 : 2, 0, 4)]); } });

/* ---------- Лежебока ---------- */
/* спит за завалом который год. Гамак висит на двух крюках: верёвки, полотно, тело и рука качаются врозь */
const HAMX = 121, HAMH = 21, HOOKS = [[91, 50], [151, 50]], HAMC = [ramp('#2a1a14 #4a2a20 #743f2c #9c5f40 #bd8a60'), ramp('#38352a #5b5743 #857e60 #aca37f #cbc39e')], SNORE = ['Ещё пять минуточек…', 'Смена кончилась? Нет? Тогда не меня.', 'Свою глыбу я отбил. Или приснилось.', 'На, возьми. Только не буди.'], SNORE2 = ['Тс-с. Сплю.', 'Скажешь надсмотрщику, я скажу, что гамак твой.', 'Работа не волк. Волк хотя бы сам приходит.', 'Ещё четыре минуточки…'], SNORE3 = ['Надсмотрщика нет? Тогда ещё десять минуточек.', 'И кто теперь скажет, что смена кончилась?'];
headArt('dozy', [
  '.....lLMMN.....',
  '...lLLLMMMNN...',
  '..lLLLLMMMMNN..',
  '.lLLLLMMMMMMNN.',
  '.lLLLLMMMMMMMN.',
  '.lLLLLMMMMMMMN.',
  '12233333444445.',
  '.1222222233333.',
  '.bBmmmmxxmmmm..',
  '.bBSssSxxSssS..',
  '.bBakkaxxakka..',
  'bBBSssSxxxsssn.',
  'bBnnmmmSsssmmn.',
  'bBnnnnmmmmmmmn.',
  'bBBnnnkkkkknnn.',
  '.bBnnnnnnnnnnB.',
  '.bBBnnnnnnnnB..',
  '..bBBnnnnnnB...',
  '...bbBBBBb.....',
], { ...DVPAL, ...beardPal(DV.straw) }, [14, 6, 10]);
class Slacker extends Talker {
  constructor() { super({ x: HAMX, on: M1, w: 104, h: 84, ax: 52, ay: 74, name: 'Лежебока', side: -1, up: 0, tall: 62 }); this.sw = 0; this.sv = 0; this.zs = []; this.zt = 1; this.br = 0; this.wake = 0; }
  poke(k) { this.sv += k; }
  think(dt) {
    this.sv += (-this.sw * 9 - this.sv * .7) * dt; this.sw += this.sv * dt; const say = this.talk > .3; this.wake = lerp(this.wake, say ? 1 : 0, 1 - Math.exp(-(say ? 9 : 2.4) * dt)); this.br += dt; const d = near2(HAMX, M1, 230);
    if (this.br > 3.5 && !say) { this.br = 0; if (d > .04) snd('snore', HAMX, .55 * d); } if (say) this.br = 2.2; const u = this.br / 3.5;
    if (!say && (this.zt -= dt) < 0 && u > .3 && u < .8) { this.zt = .34; this.zs.push({ x: HAMX - 25, y: -M1 - 40, t: 0, k: this.zs.length % 3 }); } for (const z of this.zs) { z.t += dt; z.x += (Math.sin(z.t * 3 + z.k) * 9 - 4) * dt; z.y -= 13 * dt; } this.zs = this.zs.filter(z => z.t < 1.9);
  }
  art(b) {
    const X = this.ax, Y = this.ay, T = G.t, sx = this.sw + Math.sin(T * .9) * .8, u = this.br / 3.5, breath = u < .42 ? smooth(u / .42) : smooth((1 - u) / .5), up = this.wake, [CA, CB] = HAMC, W = DV.linen, K0 = DV.skin;
    /* полотно провисает под телом: дальний край выше, ближний ниже, концы собраны на палках */
    const edge = (i, d, e) => [X + sx + i, Y - HAMH - 21 * Math.pow(Math.abs(i / 24), e) + d], far = i => edge(i, -4.4, 2), near = (i, d) => edge(i, d - (i < 0 ? 0 : 1), 3.3), hk = i => [X + HOOKS[i][0] - HAMX, Y - HOOKS[i][1]];
    const ropes = (n, d) => { for (const [q, i, s] of [[hk(0), -24, 1], [hk(1), 24, -1]]) { const e = d ? near(i, 2) : far(i); for (const o of d ? [-2, 1] : [0]) b.path(bend([[q[0], q[1] + 1], [lerp(q[0], e[0], .5) + s * .6, lerp(q[1], e[1], .5) + .8], [e[0], e[1] + o]], 0, 3), DV.straw[d ? 3 : 2]); void n; } };
    for (const i of [0, 1]) { const q = hk(i); b.rect(q[0] - 1, q[1] - 2, 3, 4, HUE.iron[2]); b.rect(q[0] - 1, q[1] - 2, 3, 1, HUE.iron[5]); } ropes(0, 0);
    { const o = []; for (let i = -24; i <= 24; i += 3) o.push(...far(i)); for (let i = 24; i >= -24; i -= 3) o.push(...near(i, 5)); b.poly(o, (x, y) => CA[(x + (y >> 1)) % 7 < 2 ? 0 : 1]); }
    /* тело: ноги согнуты, живот горой, на пятках полосатые носки, в одном дырка */
    const hip = [X + sx + 8, Y - HAMH - 6], belly = [X + sx - 1, Y - HAMH - 8.4 - breath * 1.7], chest = [X + sx - 9, Y - HAMH - 9.6 - breath * .7], RD = DV.wine, SK2 = [hex('#e6d9b4'), hex('#a8432c')];
    for (const i of [1, 0]) { const kn = [X + sx + 15 + i * 2.4, Y - HAMH - 15 - i * 1.6 + Math.sin(T * .9 + i) * .3], f = [X + sx + 22 + i * 2.6, Y - HAMH - 18 - i * 1.4]; b.capsule(hip[0], hip[1], 4.2, kn[0], kn[1], 3.3, DV.cloth[i ? 0 : 1]); b.capsule(kn[0], kn[1], 3.1, f[0], f[1], 2.6, DV.cloth[i ? 0 : 2]);
      const tw = up > .3 ? 0 : Math.sin(T * 2.3 + i * 2) > .86 ? 1 : 0, x = rn(f[0]), y = rn(f[1]); for (let r = 0; r < 12; r++) { const w = r < 3 ? 5 : r > 10 ? 3 : 4, c = SK2[(r >> 1) & 1]; b.rect(x - 1 + (r > 8 ? tw : 0), y + 2 - r, w, 1, i ? mix(c, hex('#1c120c'), .42) : c); b.set(x - 1 + (r > 8 ? tw : 0), y + 2 - r, mix(c, hex('#1c120c'), i ? .62 : .34)); } if (!i) { b.rect(x + tw, y - 9, 2, 2, K0[2]); b.set(x + 1 + tw, y - 10, K0[3]); } }
    b.capsule(chest[0], chest[1], 6.4, belly[0], belly[1], 7.6, W[1]); b.capsule(belly[0], belly[1], 7.6, hip[0], hip[1], 5.2, W[1]); b.capsule(chest[0] + 1, chest[1] - 1, 5.2, belly[0] + .6, belly[1] - 1.2, 6.2, W[2]); b.capsule(belly[0], belly[1] - 2.4, 4.2, belly[0] + 3, belly[1] - 2, 3.4, W[3]); b.path([belly[0] + 2, belly[1] - 6, belly[0] + 5, belly[1] - 4], W[4]);
    /* ремень сполз, пуговица держится на честном слове */
    b.path([hip[0] - 2, hip[1] - 5.4, hip[0] + 1.4, hip[1], hip[0] + 1.6, hip[1] + 4], DV.leather[1], 2); b.path([hip[0] - 1.4, hip[1] - 5.4, hip[0] + 2, hip[1] - .6], DV.leather[3]); for (const k of [-3.6, 1.6]) b.set(rn(belly[0] + k), rn(belly[1] - 5.6 - (k > 0 ? 1 : 0)), DV.brass[3]);
    /* голова на свёрнутой куртке; проснулся — приподнял и приоткрыл глаз */
    const hx = X + sx - 19.5, hy = Y - HAMH - 17 - up * 3; b.capsule(hx - 6, hy + 5, 4.6, hx + 1, hy + 10, 4.4, RD[1]); b.capsule(hx - 6.4, hy + 4, 3.2, hx, hy + 8.6, 3, RD[2]); b.path([hx - 9, hy + 5, hx - 6, hy + 8.6], RD[0]);
    const q = headAt('dozy', -56 + up * 34, up > .3 ? speaks(this) : breath * .55 * (u < .42 ? 1 : .5), 1), ox = rn(hx - q.b.w / 2), oy = rn(hy - q.b.h / 2); b.blit(q.b, ox, oy);
    if (up > .5) { const a = (-56 + up * 34) * RAD, ex = 3, ey = .5, x = rn(hx + ex * Math.cos(a) - ey * Math.sin(a)), y = rn(hy + ex * Math.sin(a) + ey * Math.cos(a)); b.rect(x - 1, y - 1, 4, 3, HEADPAL.k); b.rect(x, y, 2, 1, LITD); }
    /* дальняя рука на животе: дышит вместе с ним; разбудили — лениво машет: иди, мол */
    { const s = [chest[0] + 3, chest[1] - 3], wv = Math.sin(T * 7) * 2.6, h = [lerp(belly[0] + 4.4, belly[0] + 1 + wv, up), lerp(belly[1] - 6.8, belly[1] - 19, up)], e = [lerp(s[0], h[0], .5) - 1 + up * 3, lerp(s[1], h[1], .5) - 1.6 + up * 2]; b.capsule(s[0], s[1], 2.6, e[0], e[1], 2.3, W[1]); b.capsule(s[0], s[1] - .7, 1.5, e[0], e[1] - .7, 1.3, W[3]); b.capsule(e[0], e[1], 1.8, h[0], h[1], 1.6, K0[2]); const x = rn(h[0]), y = rn(h[1]); b.rect(x - 1, y - 1, 4, 3, K0[2]); b.rect(x - 1, y - 1, 4, 1, K0[3]); if (up > .4) for (const i of [0, 1, 2]) b.rect(x - 1 + i * 1.5 + wv * .14, y - 4 + (i === 1 ? -1 : 0), 1, 3, K0[3]); else for (const i of [0, 2]) b.set(x + 3, y - 1 + i, K0[1]); }
    /* ближний край полотна, полосы, бахрома */
    { const o = []; for (let i = -24; i <= 24; i += 3) o.push(...near(i, 1)); for (let i = 24; i >= -24; i -= 3) o.push(...near(i, 9 - Math.abs(i) * .2)); b.poly(o, (x, y) => { const s = ((x - rn(X + sx)) % 9 + 9) % 9, R = s < 3 ? CB : CA, e = near(clamp(x - X - sx, -24, 24), 1)[1]; return R[y < e + 1.4 ? 3 : y > e + 6 ? 1 : 2]; }); for (let i = -21; i <= 21; i += 3) { const e = near(i, 8.8 - Math.abs(i) * .2); b.rect(e[0], e[1], 1, 2 + (i & 1), CB[2]); } }
    for (const i of [-24, 24]) { const a = far(i), z = near(i, 5); b.path([a[0], a[1] - 1, z[0], z[1]], TIMB[4], 2); b.path([a[0] + 1, a[1] - 1, z[0] + 1, z[1]], TIMB[6]); } ropes(0, 1);
    /* ближняя рука свесилась через край: локоть на полотне, кисть качается над полом */
    { const s = [chest[0] - 1, chest[1] + 5], a1 = -.42 - sx * .02, el = [s[0] + Math.sin(a1) * 7.6, s[1] + Math.cos(a1) * 7.6], a2 = .05 - sx * .07 + Math.sin(T * .9 - 1) * .13, hd = [el[0] + Math.sin(a2) * 7.4, el[1] + Math.cos(a2) * 7.4]; b.capsule(s[0], s[1], 2.8, el[0], el[1], 2.4, W[1]); b.capsule(s[0] + .8, s[1], 1.6, el[0] + .8, el[1], 1.3, W[3]); b.capsule(el[0], el[1], 1.9, hd[0], hd[1], 1.5, K0[1]); b.capsule(el[0] + .5, el[1], 1.1, hd[0] + .5, hd[1], .9, K0[2]); const x = rn(hd[0]), y = rn(hd[1]); b.rect(x - 2, y, 4, 3, K0[2]); b.rect(x + 1, y, 1, 3, K0[3]); for (const [i, l] of [[-2, 2], [0, 3], [1, 2]]) b.rect(x + i, y + 3, 1, l, K0[i ? 1 : 2]); b.rect(x + 2, y + 1, 1, 2, K0[3]); }
  }
  /* «хр-р» уплывает буквами */
  letters(SX, SY) { for (const z of this.zs) { const x = SX(z.x), y = SY(z.y), s = 2 + z.k + (z.t > .7 ? 1 : 0); g.globalAlpha = Math.sin(Math.min(1, z.t / 1.9) * Math.PI) * .9; g.fillStyle = '#efe4c4'; g.fillRect(x, y, s, 1); g.fillRect(x, y + s - 1, s, 1); for (let i = 1; i < s - 1; i++) g.fillRect(x + s - 1 - i, y + i, 1, 1); } g.globalAlpha = 1; }
}
const DOZY = new Slacker();
function dozyPrompt() {
  const q = DOZY; if (!standsAt(HAMX, M1, 34) || q.talk > 1.2) return null; const c = G.taken.dozy | 0; return { s: c ? 'Ещё раз разбудить' : 'Разбудить', x: HAMX, up: 56, run: () => {
    P.face = Math.sign(HAMX - P.x) || 1; q.poke(P.face * 17); snd('creak', HAMX, .7); snd('gruff', HAMX, .6); if (c < SNORE.length) { tells(q, SNORE[c]); G.taken.dozy = c + 1; if (c === 3) later(1.6, () => handOver('mg2')); saveGame(); return; }
    const L = (G.taken.crank || G.taken.sluice) && !G.taken.dozyw ? (G.taken.dozyw = 1, SNORE3) : SNORE2; q.n++; tells(q, L[q.n % L.length]); } };
}

/* ---------- Рататоск ---------- */
/* живая белка: k — от сидячей позы (0) к бегу (1), лапы идут по пути, хвост — семь звеньев с запаздыванием */
const RUST = ramp('#35170d #67301a #a04f22 #cf7936 #eeae6a'), CREAMY = ramp('#a88a62 #dcc49a #f6e8c8'), NUTG = ramp('#7a5414 #c8922c #f6cf5e #fff2b4');
const RSEAT = [1556, 80], RATALK = ['Змей велел передать орлу, что тот курица.', 'Орёл велел передать змею, что тот шнурок.', 'А про тебя оба молчат. Даже обидно.', 'Этот орех я и зубом, и камнем. Песты посильнее будут.', 'Вверх по корню, вниз по корню. Вести всё те же, зато ноги!'], RATWON = ['Скорлупка к лицу? Знаю, что к лицу.', 'Орёл спросил, откуда шлем. Сказала: наследство.', 'Передам змею, что ты щедрый. Он не поверит.'], RATNUT = ['Плита треснула, орех цел. Ставлю на орех.', 'Орех смеётся. Я сама слышала.', 'Скорлупки золотые! Чур, мои!'];
class Ratatosk extends Talker {
  constructor() { super({ x: RSEAT[0], on: M3, w: 72, h: 64, ax: 36, ay: 48, name: 'Рататоск', side: -1, up: 0, tall: 34, mute: true, foot: -M3 }); this.X = RSEAT[0]; this.H = RSEAT[1]; this.f = -1; this.k = 0; this.an = 0; this.gait = 0; this.path = []; this.tl = Array.from({ length: 7 }, () => [0, 0]); this.nb = 0; this.seen = 0; this.scare = 0; this.idx = -1; this.wt = 2; }
  /* путь: точки в мире, между ними бежит; лапы касаются дерева, поэтому по стойке — головой вверх или вниз */
  go(...pts) { this.path.push(...pts); }
  think(dt) {
    const d = Math.abs(P.x - this.x), near = level(-M3, 60) && ROOM && ROOM.id === 'stamp', n = nutN();
    if (this.path.length) { const q = this.path[0]; if (q.call) { this.path.shift(); q(); } else { const dx = q[0] - this.X, dh = q[1] - this.H, l = Math.hypot(dx, dh), v = 118 * dt; this.gait += v * .55; const a = Math.abs(dh) > Math.abs(dx) ? (dh > 0 ? -90 : 90) : 0; if (a) { this.an = lerpAng(this.an, a, 1 - Math.exp(-18 * dt)); } else { this.an *= Math.exp(-14 * dt); if (Math.abs(dx) > .5) this.f = Math.sign(dx); } this.k = Math.min(1, this.k + dt * 7); if (l <= v) { this.X = q[0]; this.H = q[1]; this.path.shift(); } else { this.X += dx / l * v; this.H += dh / l * v; } if (Math.random() < dt * 9) snd('tapWood', this.X, .1); } }
    else { this.k = Math.max(0, this.k - dt * 6); this.an *= Math.exp(-12 * dt); if (near && d < 120 && d > 5) this.f = Math.sign(P.x - this.X); }
    this.mum = this.path.length > 0; this.x = this.X; this.y = -M3 - this.H; this.face = this.f; this.wt -= dt; this.scare = Math.max(0, this.scare - dt); if (!near) return;
    /* каждый удар песта по ореху — новая сплетня */
    if (n !== this.seen) { this.seen = n; if (n > 0 && n < 3) later(.7, () => tells(this, RATNUT[n - 1], 4.4)); if (n === 3) this.fetch(); }
    if (!this.path.length && this.scare <= 0 && this.H === RSEAT[1] && ATK[P.state] && P.whoosh && d < 76) { this.scare = 5; snd('squeak', this.X, .7); tells(this, 'Эй! Я гонец! Гонцов не бьют!', 2.6); this.go([this.X, 104], [1572, 105]); later(3.6, () => this.go([1556, 105], RSEAT)); }
    if (d < 44 && this.talk <= 0 && this.cd <= 0 && this.scare <= 0 && !this.path.length && G.mode === 'play' && !G.banner && !NUT.wait && NUT.s === 'bowl' && !G.foes.some(f => f.aware && foeAlive(f) && Math.abs(f.x - P.x) < 170 && level(f.y, 40))) { const L = n > 2 ? RATWON : RATALK; this.idx++; tells(this, L[this.idx % L.length], 4.8); this.cd = 9; snd('squeak', this.X, .25); }
  }
  /* сбегает за золотой скорлупкой и возвращается в шлеме */
  fetch() { later(1.1, () => { tells(this, RATNUT[2], 3.4); snd('squeak', this.X, .8); }); later(1.5, () => this.go([1556, 9], [1548, 9], [1541, 5], () => { G.taken.shell = 1; snd('chainTick', this.X, .8); FX.glint(this.X, -M3 - 16); }, [1548, 9], [1556, 9], RSEAT)); }
  art(b) {
    const X = this.ax, Y = this.ay, T = G.t, k = smooth(this.k), a = this.an * RAD, C = RUST, g0 = this.gait, sit = 1 - k, br = Math.sin(T * 5) * .3 * sit, say = speaks(this), nib = sit > .8 && !say && this.talk <= .3 ? (Math.sin(T * .7 + 1) > .1 ? 1 : 0) : 0, jit = nib * Math.sin(T * 34) * .5, bob = k * Math.sin(g0) * 1.4;
    const at = (u, v) => [X + u * Math.cos(a) - v * Math.sin(a), Y + u * Math.sin(a) + v * Math.cos(a)], mixp = (p, q) => at(lerp(p[0], q[0], k), lerp(p[1], q[1], k) - bob), ball = (p, r, c) => b.ellipse(p[0], p[1], r, r, c);
    /* хвост: у сидящей завит над спиной, у бегущей стелется */
    const tip = [[-5, -4], [-9, -6], [-11.6, -10.6], [-11.6, -15.6], [-9.6, -20], [-10.4, -24], [-13, -26.4]], run = [[-7, -6], [-11, -7.4], [-15, -7.6], [-19, -6.8], [-23, -6], [-26.6, -6.2], [-29.6, -7.4]], R = [2, 3, 3.7, 4, 3.8, 3.1, 1.7], pts = this.tl; for (let i = 0; i < 7; i++) { const w = Math.sin(T * 2.6 - i * .8) * i * .22 + (this.scare > 0 ? Math.sin(T * 30) * .6 : 0), w2 = Math.sin(g0 - i * .7) * k * i * .4, p = mixp([tip[i][0] + w, tip[i][1]], [run[i][0], run[i][1] + w2]); const f = 1 - Math.exp(-(.36 - i * .03)); pts[i][0] = lerp(pts[i][0] || p[0], p[0], .3 + f * .5); pts[i][1] = lerp(pts[i][1] || p[1], p[1], .3 + f * .5); }
    const puff = this.scare > 0 ? 1.18 : 1; for (let i = 0; i < 6; i++) b.capsule(pts[i][0], pts[i][1], R[i] * puff, pts[i + 1][0], pts[i + 1][1], R[i + 1] * puff, C[1]); for (let i = 0; i < 6; i++) b.capsule(pts[i][0] + .8, pts[i][1] - .4, R[i] * .7, pts[i + 1][0] + .8, pts[i + 1][1] - .4, R[i + 1] * .7, C[2]); for (let i = 2; i < 6; i++) b.capsule(pts[i][0] + 1.4, pts[i][1] - .8, R[i] * .34, pts[i + 1][0] + 1.2, pts[i + 1][1] - .8, R[i + 1] * .34, C[3]);
    /* лапы дальней стороны, бедро, спина, белая грудка */
    const leg = (hx, hy, ph, far, back) => { const s = Math.sin(g0 + ph), c = Math.cos(g0 + ph), h = at(hx, hy - bob * k), f = at(hx + s * 6 * k + (back ? 0 : 1), Math.min(-1, -1 - Math.max(0, c) * 3.4) * 1), kn = at(hx + s * 2.4 * k + (back ? 1.6 : 1), (hy - 1) * .5); b.capsule(h[0], h[1], 1.7, kn[0], kn[1], 1.3, C[far ? 1 : 2]); b.capsule(kn[0], kn[1], 1.2, f[0], f[1], 1, C[far ? 0 : 1]); }; if (k > .3) { leg(-4, -5, Math.PI + .5, true, true); leg(5, -5, .5, true, false); }
    const hip = mixp([-1.6, -4.4], [-4, -6]), sho = mixp([1.6, -10 + br], [4.4, -6.6]); b.capsule(hip[0], hip[1], lerp(4.6, 3.8, k), sho[0], sho[1], lerp(3.3, 3.2, k), C[2]); const h2 = mixp([-2, -6], [-4, -8]), s2 = mixp([.6, -11 + br], [4, -8.4]); b.capsule(h2[0], h2[1], 2.6, s2[0], s2[1], 1.8, C[3]); const b1 = mixp([2.4, -4], [-2, -3.6]), b2 = mixp([4, -9 + br], [5, -4.6]); b.capsule(b1[0], b1[1], 1.8, b2[0], b2[1], 1.7, CREAMY[1]);
    if (sit > .3) { const q = at(-1, -3.4); ball(q, 3.6 * sit, C[2]); ball([q[0] + .5, q[1] - .8], 2.4 * sit, C[3]); b.rect(rn(X - 1), rn(Y - 2), 7, 2, C[1]); b.rect(rn(X), rn(Y - 2), 5, 1, C[3]); } if (k > .3) { leg(-4, -5, 0, false, true); leg(5, -5, Math.PI, false, false); }
    /* голова: кисточки на ушах, глаз 2×2 с бликом, усы */
    const hd = mixp([4.6 + jit * .4, -14.4 + br - this.scare * .2], [9.4, -9]), fw = at(1, 0), ux = fw[0] - X, uy = fw[1] - Y, H = (u, v) => [hd[0] + u * ux - v * uy, hd[1] + u * uy + v * ux]; for (const [u, c] of [[-2.2, C[1]], [-.2, C[3]]]) { const e = H(u, -2), t = H(u - 1.2, -7.4); b.poly([...H(u - 1.4, -1.6), ...t, ...H(u + 1.3, -2)], c); b.path([...t, ...H(u - 1.8, -9)], C[1]); void e; }
    b.ellipse(hd[0], hd[1], 3.7, 3.4, C[2]); { const q = H(-.4, -1.2); b.ellipse(q[0], q[1], 2.6, 1.9, C[3]); } { const q = H(3, 1), z = H(1.6, 2); ball(q, 1.7, CREAMY[1]); ball(z, 1.6, CREAMY[1]); const o = H(4.8, .6); b.set(rn(o[0]), rn(o[1]), hex('#1a0d08')); b.set(rn(o[0]), rn(o[1]) + 1, C[1]); if (say > .3 || nib) { const m = H(3, 3); b.rect(rn(m[0]), rn(m[1]), 2, say > .5 ? 2 : 1, hex('#3a120c')); } }
    { const e = H(1.2, -.8), blink = (T + 1.3) % 3.7 < .12; if (blink) b.rect(rn(e[0]) - 1, rn(e[1]), 3, 1, C[1]); else { b.rect(rn(e[0]) - 1, rn(e[1]) - 1, 3, 3, hex('#1a0d08')); b.set(rn(e[0]), rn(e[1]) - 1, hex('#fff6e0')); } }
    /* золотая скорлупка вместо шлема */
    if (G.taken.shell) { const q = H(-1, -2.4), n = NUTG; b.ellipse(q[0], q[1], 4, 2.8, n[1]); b.ellipse(q[0] + .6, q[1] - .6, 2.8, 1.7, n[2]); b.set(rn(q[0]) + 1, rn(q[1]) - 2, n[3]); const z = H(-4.6, -1.4), v = H(2.8, -1.8); b.path([...z, ...v], n[0]); }
    /* грызёт жёлудь */
    if (sit > .6) { const p1 = at(6.4 + jit * .3, -10.6 + br + (nib ? -1 : say * -1.4)), s1 = at(3, -10 + br); b.capsule(s1[0], s1[1], 1.2, p1[0], p1[1], 1, C[2]); if (nib) { b.rect(rn(p1[0]), rn(p1[1]) - 2, 3, 3, hex('#8a5a28')); b.rect(rn(p1[0]), rn(p1[1]) - 3, 3, 1, hex('#4a3418')); b.set(rn(p1[0]) + 1, rn(p1[1]) - 1, hex('#d39a52')); if (Math.random() < .03) part(this.X + this.f * 7, -M3 - this.H - 9, rnd(-8, 8), rnd(-4, 4), .6, hex('#a87a40'), { g: 240 }); } b.rect(rn(p1[0]) - 1, rn(p1[1]) - 1, 2, 2, CREAMY[0]); }
  }
}
const RATATOSK = new Ratatosk();

/* ---------- мыши ---------- */
let MBATS = null; const mineBats = () => MBATS || (MBATS = [[326, 'adit'], [331, 'adit'], [391, 'adit'], [1612, 'grot'], [1628, 'grot'], [1700, 'grot'], [1866, 'grot'], [1884, 'grot'], [2058, 'grot'], [842, 'delve'], [860, 'delve'], [1252, 'delve'], [470, 'sump'], [486, 'sump']].map(Bat.of));

/* ---------- обереги соседей и подарки ---------- */
Object.assign(gifts, { mg1: { x: VISTO - 18, h: M0, loot: 'whisker' }, mg2: { x: HAMX - 28, h: M1, loot: 'pillow' }, mg3: { x: CARTEND + 34, h: 430, loot: 'wheel' } });
for (const id in gifts) LOOTIDS.push(id);
Object.assign(CHARMS, {
  whisker: { name: 'Ус Альвиса', what: 'На карте видно, где лежит всё, что ты ещё не нашёл.', mod: { know: 1 } },
  pillow: { name: 'Подушка лежебоки', what: 'Стоишь на месте — сила возвращается вдвое быстрее.', mod: { nap: 1 } },
  wheel: { name: 'Колесо вагонетки', what: 'Удар с разбега и из прыжка в полтора раза сильнее.', mod: { rush: .5 } },
}); Object.assign(MOD, { know: 0, nap: 0, rush: 0 }); Object.assign(MOD0, { know: 0, nap: 0, rush: 0 });

/* ---------- всё вместе ---------- */
const mineNpcs = () => [ALVIS, DOZY, RATATOSK];
function kinRest() { ALVIS.k = 0; ALVIS.anim = ''; ALVIS.x = G.taken.visd ? VISTO : VISX; updRays(0, true); for (const id in gifts) if ({ mg1: G.taken.visd, mg2: (G.taken.dozy | 0) > 3, mg3: G.taken.rideok }[id] && !G.taken[id] && !G.loot.some(l => l.id === id)) G.loot.push({ id, x: gifts[id].x, h: gifts[id].h, loot: gifts[id].loot, n: 1, t: 9 }); const q = RATATOSK; q.X = RSEAT[0]; q.H = RSEAT[1]; q.path = []; q.y = -M3 - q.H; q.seen = nutN(); q.scare = 0; if (nutN() > 2) G.taken.shell = 1; if (MBATS) for (const b of MBATS) b.back(); }
function updKin(dt) { ALVIS.think(dt); updRays(dt); DOZY.think(dt); RATATOSK.think(dt); for (const b of mineBats()) if (Math.abs(b.x - P.x) < 700) b.update(dt); }
function drawKin(X, Y, SX, SY, w) { DOZY.letters(SX, SY); for (const b of mineBats()) if (ROOM && (ROOM.id === b.r || b.r === 'delve')) b.draw(SX, SY, w); }
