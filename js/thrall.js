'use strict';
/* «Меченые»: стражи Чертога, павшие этой ночью и поднятые Рунным королём. Тело и повадка — как у мертвецов тракта, только одежда ещё цела,
   а на груди горит чужая руна. Стоит меченому упасть, руна вылетает и уносится к королю. */

/* ---------- краски и головы ---------- */
const EYE_MARK = hex('#eedcff'); LIT.add(EYE_MARK);
{
  const S = { 5: hex('#2c2434'), 6: hex('#64545f'), 7: hex('#9a8789'), 8: hex('#c6b1a8'), 9: hex('#e0cdbf'), w: EYE_MARK }, H = { d: hex('#343d44'), e: hex('#5f6d74'), f: hex('#97a5a6'), g: hex('#d8dfd6'), 1: GD.gold[1], 2: GD.gold[2], 3: GD.gold[3], 4: GD.gold[4], 5: GD.gold[5], i: hex('#2b3134'), I: hex('#5d6a70') };
  const hair = s => { const r = ramp(s); return { a: r[0], A: r[1], e: r[2], E: r[3] }; }, brown = hair('#24150e #4d3020 #7a5034 #a4774c'), straw = hair('#5b431d #96742f #c8a34d #ecd183'), copper = hair('#3f160c #7c2f17 #b2502a #da8147'), grey = hair('#474b4e #777c7d #a9aba4 #d6d5c8');
  /* страж в шлеме с золотым гребнем и бородой */
  headArt('mkHelm', [
    '......5.......',
    '.....e4g......',
    '....de4fg.....',
    '...dde4ffg....',
    '..ddee4fffg...',
    '..ddee4ffffg..',
    '.dddee4ffffgg.',
    '.1223334444455',
    '.ddkkkk3kkkkg.',
    '.ddkwwk3kwwkg.',
    '.iikwwk4kwwkI.',
    '.iIi677377k8..',
    '.IiIaAAeeAAe..',
    '.iIiaAkkkkAe..',
    '.IiIaAAAAAAe..',
    '..i..aAAAAe...',
    '......aAAe....',
  ], { ...S, ...H, ...brown }, [15, 7, 10]);
  /* простоволосый, лоб перевязан */
  headArt('mkBand', [
    '....aAAeeE....',
    '..aAAAAeeeE...',
    '.aAAAAAAeeeE..',
    '.aAAAAAAAeeeE.',
    'aAAArrrrrrrRR.',
    'aAAArRRbbRRRR.',
    'aAA6kkkk6kkkk7',
    'aAA5kwwk6kwwk7',
    'aAA6kwwk6kwwk7',
    'aAAA667766k88.',
    '.aAAAAeeeAAe..',
    '.aAAAkkkkAAe..',
    '..aAAAAAAAe...',
    '..aa.aAAAe....',
  ], { ...S, ...straw, r: hex('#8f876f'), R: hex('#cfc6a6'), b: hex('#8a2118') }, [12, 6, 9]);
  /* дева щита: коса через плечо, золотой обруч */
  headArt('mkMaid', [
    '....aAAAe.....',
    '..aAAAAeeeE...',
    '.aAAAAAAeeeE..',
    '.aAAAAAAAeeeE.',
    'aAA3344444455.',
    'aAAA6677788e8.',
    'aAA6kkkk6kkkk7',
    'aAA5kwwk6kwwk7',
    'aAA6kwwk6kwwk7',
    'aAAA6677778 8.'.replace(' ', 'k'),
    '.aAA66777788..',
    '.aAA.67mm77...',
    '..aA..6777....',
  ], { ...S, ...H, ...copper, m: hex('#6a3f46') }, [11, 7, 8]);
  /* старый дружинник: борода лопатой */
  headArt('mkOld', [
    '....aAeeE.....',
    '..aAAAeeeEE...',
    '.aAA66777eEE..',
    'aAAA6677788eE.',
    'aAAA6677788888',
    'aAA66777777888',
    'aAA6kkkk6kkkk7',
    'aAA5kwwk6kwwk7',
    'aAA6kwwk6kwwk7',
    'aAAA667766k88.',
    'aAAAeeeeAeee..',
    '.aAAeekkkkeE..',
    '.aAAeeeeeeeE..',
    '..aAAeeeeeE...',
    '...aAAeeeE....',
  ], { ...S, ...grey }, [11, 6, 9]);
  /* ловчий в капюшоне */
  headArt('mkHood', [
    '.....UUv......',
    '...uUUUvvv....',
    '..uUUUUUvvvv..',
    '.uUUUUUUUvvvv.',
    '.uUUUUkkkkUvv.',
    'uUUUUkkkkkkkUv',
    'uUUUkkkkkkkkkU',
    'uUUUkkwwkkkwwk',
    'uuUUkkwwkkkwwk',
    'uuUUk5667k677k',
    '.uuUk5667kk67.',
    '.uuUUrRRRRRRr.',
    '..uuUrrRRRRr..',
    '...uuUUUUvv...',
    '....uuuUUv....',
  ], { ...S, u: hex('#141c33'), U: hex('#25365c'), v: hex('#415a8c'), r: GD.gold[1], R: GD.gold[3] });
  /* воевода: тяжёлый шлем с рогами вепря, борода в кольцах */
  headArt('mkHus', [
    '.........5..........',
    '.......4454gg.......',
    '.....deee45fffg.....',
    '....ddeee345fffg....',
    '...dddeee345ffffg...',
    '...ddeeee345ffffg...',
    '...1233334444455....',
    '....d3kkkk4kkkk4....',
    '....d3kwwk4kwwk4....',
    '....d3kwwk4kwwk4....',
    '....dd3333d3334.....',
    '....i6aA78kk8Ei.....',
    '....iaAAEEAEEEi.....',
    '....iaAAAkkkkAE.....',
    '....iaAAAAAAAAE.....',
    '.....aaAAAAAAE......',
    '......aaAAAAE.......',
  ], { ...S, ...H, a: hex('#5a1f10'), A: hex('#973c1c'), E: hex('#cf6d36') }, [13, 9, 12]);
}

/* ---------- руна на груди ---------- */
/* перевёрнутая руна жизни: знак смерти. Одна и та же картинка горит на груди и летит к королю */
const DEATHRUNE = ['..v..', '..v..', '.vvv.', 'v.v.v', 'v.v.v', '..v..', '..v..'], MARKV = ramp('#4a2486 #8a50de #c49bff #f6ecff'); for (const c of [MARKV[2], MARKV[3]]) LIT.add(c);
let _mark = null;
function markRune(b, q) {
  const x = rn(q.cx + q.w * (.3 - q.tw * .35)), y = rn(q.cy + 1.4 * q.k), k = .5 + .5 * Math.sin(G.t * 5 + q.cx), hot = MARKV[k > .35 ? 3 : 2]; _mark = [x, y + 3];
  DEATHRUNE.forEach((s, j) => { for (let i = 0; i < 5; i++) if (s[i] === 'v') for (const [u, v] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const c = b.get(x - 2 + i + u, y + j + v); if (c) b.set(x - 2 + i + u, y + j + v, mix(c, MARKV[1], .5)); } });
  DEATHRUNE.forEach((s, j) => { for (let i = 0; i < 5; i++) if (s[i] === 'v' && b.get(x - 2 + i, y + j)) b.set(x - 2 + i, y + j, hot); });
}

/* щит дружины, перечёркнутый чужой руной */
const markShield = S => (b, x, y, r0, sf) => {
  drawShield(b, x, y, r0, sf, { shield: S }); const k = r0 / 5.2, hot = MARKV[Math.sin(G.t * 5 + x) > -.2 ? 3 : 2], P = [[0, -3.6, 0, 3.8], [0, -1.4, -2.8, 2.6], [0, -1.4, 2.8, 2.6]], cx = x + (1 - sf) * 1.5; for (const [c, t] of [[MARKV[0], 3], [MARKV[1], 2], [hot, 1]]) for (const q of P) b.path(q.map((v, i) => i & 1 ? y + v * k : cx + v * k * sf), c, t);
};

/* ---------- оружие и облик ---------- */
{
  const st = ramp('#2b2a3c #5b5a78 #9a9cbc #e2ddf6'), again = (from, to, keep) => { const s = WEAPON[from], b = new Buf(s.b.w, s.b.h); b.d.set(s.b.d); b.map((c, x, y) => keep(x, y) ? c : st[clamp(Math.floor(lumOf(c) * 4.4), 0, 3)]); WEAPON[to] = { ...s, b }; GRIP[to] = GRIP[from]; TRAIL[to] = [[240, 222, 255], [150, 92, 230]]; };
  again('sword', 'mksword', x => x < 9); again('skegg', 'mkskegg', x => x < 14); again('axe', 'mkaxe', (x, y) => { const w = WEAPON.axe; return Math.abs(y - w.py) < 2.2; }); again('pike', 'mkpike', x => x < WEAPON.pike.b.w - 16);
}
const TUNIC = { red: ramp('#3a0f10 #6d1e1b #9c3327 #c65a3e'), blue: ramp('#101a33 #213355 #38527e #5d7aa6'), moss: ramp('#1b2114 #353f25 #56633a #7d8a55'), sand: ramp('#3a2d1a #6a5533 #987f52 #c2a977'), plum: ramp('#24142c #432647 #683f68 #90628a') };
/* рубаха дружины: складки и золотая кайма у ворота и по подолу */
const livery = (r, i, lx, ly, u, v) => { if (v < .06 || v > 1.26) return GD.gold[u > .3 ? 4 : 3]; const n = vnoise(lx / 2.4, ly / 4.4, 16); return r[clamp(i + 1 + (n > .68 ? 1 : n < .3 ? -1 : 0), 0, 3)]; };
const MKSKIN = ramp('#64545f #9a8789 #c6b1a8'), MKLEG = ramp('#1f1b1c #3c3432 #5e5049'), MKBOOT = ramp('#1c130e #43301f #6a4d32');
{
  const man = (head, t, o = {}) => corpse({ head, headY: 3, torso: { r: TUNIC[t], weave: livery }, sleeve: TUNIC[t].slice(0, 3), cuff: ramp('#543912 #84601f #c9a548'), legs: MKLEG, boots: MKBOOT, bootTop: .28, belt: [hex('#24140b'), GD.gold[4]], skin: MKSKIN, weapon: 'mksword', fx: { chest: markRune }, rag: .5, w: 6.4, arm: 2.4, ...o }), T = (r, o) => mane(r, o);
  const br = ramp('#24150e #4d3020 #7a5034'), sw = ramp('#5b431d #96742f #c8a34d'), cp = ramp('#3f160c #7c2f17 #b2502a'), gr = ramp('#474b4e #777c7d #a9aba4');
  Object.assign(LOOK, {
    mk0: man('mkHelm', 'red', { headY: 4, torso: cloth(ramp('#2b3138 #535f69 #8794a0'), 'mail'), sleeve: TUNIC.red.slice(0, 3), cape: TUNIC.red.slice(0, 3), capeW: 6.2, collar: ramp('#2f2418 #5f4c30 #947c52'), tails: [tress(-5, 6, 2.8, br, { rest: [10, 4, 0] })], seed: 301 }),
    mk1: man('mkBand', 'blue', { tails: [...T(sw), strip(-1, 1, 3, TRESS.sash)], seed: 302 }),
    mk2: man('mkMaid', 'plum', { w: 5.8, arm: 2.1, tails: [{ at: 'head', x: -3.4, y: 6, len: 3.1, c: cp, w: [2, 1.2], rest: [14, 6, 0, -2], k: [.2, .16, .13, .1], z: 'front', paint: braidArt, air: .4, lead: .5, lo: -.6, hi: 1.2 }, strip(0, 1, 3, TRESS.hemp)], seed: 303 }),
    mk3: man('mkOld', 'sand', { weapon: 'mkskegg', w: 6.8, tails: [...T(gr), beard(1.6, 2.4, gr), strip(-1, 1, 3, TRESS.blue)], seed: 304 }),
    mk4: man('mkHelm', 'blue', { headY: 4, tails: [tress(-5, 6, 2.8, br, { rest: [10, 4, 0] }), strip(1, 1, 3, TRESS.sash)], seed: 305 }),
    mkpike: { ...LOOK.levy, ...man('mkHelm', 'blue', { headY: 4, weapon: 'mkpike' }), torso: cloth(ramp('#1d2638 #36486a #5a7298'), 'mail'), shield: { r: 9.6, art: markShield({ r: 9.6, split: 1, rim: [GD.gold[1], GD.gold[2], GD.gold[4]], a: ramp('#5a1717 #97302a'), b: ramp('#8a6a2a #c69c44') }) }, tails: [LOOK.levy.tails[1]], seed: 306 },
    mkbow: { ...LOOK.archer, head: 'mkHood', torso: { r: TUNIC.blue, weave: livery }, sleeve: TUNIC.blue.slice(0, 3), legs: MKLEG, boots: MKBOOT, skin: MKSKIN, cape: ramp('#141c33 #25365c #415a8c'), fx: { ...LOOK.archer.fx, chest: markRune }, seed: 307 },
    mkhus: { ...LOOK.huscarl, head: 'mkHus', headY: 6, torso: cloth(ramp('#262c33 #4d5963 #828e98'), 'mail'), sleeve: TUNIC.red.slice(0, 3), cuff: ramp('#543912 #84601f #c9a548'), legs: MKLEG, boots: MKBOOT, skin: MKSKIN, cape: ramp('#141c33 #25365c #3f5788'), collar: ramp('#3a3022 #75603e #b0966a'), pauldron: ramp('#543912 #a07c30 #e6c976'), shield: { r: 12, art: markShield({ r: 12, split: 1, rim: [GD.gold[1], GD.gold[3], GD.gold[5]], a: ramp('#5a1717 #97302a'), b: ramp('#1b2747 #35497a') }) }, weapon: 'mkaxe', fx: { ...(LOOK.huscarl.fx || {}), chest: markRune }, tails: LOOK.huscarl.tails.map(t => ({ ...t, c: ramp('#5a1f10 #973c1c #cf6d36') })), seed: 308 },
    mkber: { ...LOOK.berserk, torso: { r: ramp('#64545f #9a8789 #c6b1a8 #e0cdbf'), weave: LOOK.berserk.torso.weave }, sleeve: MKSKIN, skin: MKSKIN, fx: { ...LOOK.berserk.fx, chest: (b, q) => { LOOK.berserk.fx.chest(b, q); markRune(b, q); } }, seed: 309 },
  });
}

/* ---------- руны уходят к королю ---------- */
/* одна сорванная руна: вспыхнула над телом, повисла, развернулась и помчалась вправо, к золотым дверям */
const LOST = []; const MARKGORE = ramp('#241040 #5a2f9a #b98cf2');
const _markCv = [0, 1, 2].map(k => { const b = new Buf(9, 11); DEATHRUNE.forEach((s, j) => { for (let i = 0; i < 5; i++) if (s[i] === 'v') b.set(i + 2, j + 2, MARKV[k === 2 ? 3 : k + 1]); }); if (k < 2) b.outline(MARKV[0]); return b.canvas(); });
function freeRune(x, y, o = {}) { LOST.push({ x, y, x0: x, t: 0, vx: rnd(-26, 26), vy: rnd(-90, -60), w: rnd(TAU), h: rnd(54, 104), ...o }); snd('markOff', x); FX.ring(x, y, 26, '#c49bff', .3); lamp(x, y, 96, '#a56bff', .34); }
function stepLost(dt) {
  for (const q of LOST) {
    q.t += dt; if (q.t < .55) { q.vx *= Math.exp(-3 * dt); q.vy *= Math.exp(-3.4 * dt); q.x += q.vx * dt; q.y += q.vy * dt; continue; }
    /* у короля руна встаёт в круг за его плечами, вдали просто улетает за край кадра */
    const K = NIGHT.king, tx = K ? K.x : FPOS.seat, near = K && Math.abs(tx - q.x) < 460, ty = near ? K.y - 46 : -q.h + Math.sin(q.t * 5 + q.w) * 7, a = Math.min(1, (q.t - .55) * 1.6), v = 60 + 330 * a * a; if (near && Math.abs(tx - q.x) < 14) { q.gone = true; K.took?.(); continue; }
    q.x += Math.sign(tx - q.x) * v * dt; q.y = lerp(q.y, ty, 1 - Math.exp(-(near ? 6 : 2.4) * dt)); if (Math.random() < dt * 40) part(q.x + rnd(-2, 2), q.y + rnd(-3, 3), rnd(-14, 14) - Math.sign(tx - q.x) * 20, rnd(-14, 14), rnd(.25, .6), MARKV[pick([1, 2, 3])], { g: 0, glow: true, floor: false });
    if (Math.abs(q.x - G.cam.x) > V.w * .5 + 60 && !near) q.gone = true;
  }
  for (let i = LOST.length; i--;) if (LOST[i].gone) LOST.splice(i, 1);
}
function drawLost(SX, SY) {
  for (const q of LOST) { const x = SX(q.x), y = SY(q.y), u = clamp(q.t / .16, 0, 1); if (x < -40 || x > V.w + 40) continue; const s = lightSprite(16, '#a56bff'); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .85 * u; g.drawImage(s, x - 16, y - 16); if (q.t < .22) { g.globalAlpha = 1 - q.t / .22; g.drawImage(lightSprite(32, '#c49bff'), x - 32, y - 32); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(_markCv[q.t < .3 || Math.sin(q.t * 17) > .2 ? 2 : 1], x - 4, y - 5); }
}

/* ---------- сами меченые ---------- */
/* любой враг тракта становится меченым: чужая руна на груди, сиреневые глаза, угли не сыплются, а руна улетает */
const marked = C => class extends C {
  brand(look, o) { this.type = 'thrall'; this.title = o.title || 'Меченый'; this.souls = 0; this.gore = MARKGORE; if (look && LOOK[look] !== this.L) { this.L = LOOK[look]; const k = this.L.k || 1; this.cape = this.L.cape ? new Chain(4.4 * k, { ...CAPE, ...this.L.hang }) : null; this.tails = this.L.tails ? this.L.tails.map(t => new Chain(t.len * k, { ...HAIR, ...t })) : null; this.roots = this.L.tails ? this.L.tails.map(() => [this.ox, this.oy - 30 * k]) : null; } if (o.rush) { this.aware = true; this.state = 'chase'; } this.wake0 = rnd(TAU); }
  /* толпа не зовёт соседей и не теряет героя из виду */
  alarm() {}
  /* прыгает с галереи на высоте h */
  plunge(h) { this.lift = -h; this.fv = 0; this.aware = true; this.set('drop'); return this; }
  /* король велел: отступить к стене и встать на колено */
  kneel(x) { if (this.dead) return; this.plan = []; this.lift = 0; this.bowX = x; this.aware = true; this.set('yield'); }
  update(dt) {
    const s = this.state; if (s === 'drop') { this.fv = Math.min(540, this.fv + 980 * dt); this.lift = Math.min(0, this.lift + this.fv * dt); this.vx = 0; this.base(dt); if (this.lift >= 0 && !this.dead) { this.lift = 0; this.set('landed'); FX.dust(this.x, 9, 14, 60); FX.stone(this.x, this.y, 3, 50); snd('land', this.x, 1.3); snd('stone', this.x, .5); shake(1.3); } return; }
    if (s === 'landed') { this.base(dt); this.vx = 0; this.face = this.toP(); if (this.t > .5 && !this.dead) { this.cool = rnd(.1, .5); this.set('chase'); } return; }
    if (s === 'yield') { this.base(dt); if (this.dead) return; const d = this.bowX - this.x; this.face = Math.sign(P.x - this.x) || this.face; if (this.t < .5 || Math.abs(d) < 3) { this.vx *= .8; if (this.t > .5) this.set('bow'); } else this.vx = lerp(this.vx, Math.sign(d) * 34, .12); if (this.t > 2.6) this.set('bow'); return; }
    if (s === 'bow') { this.base(dt); this.vx = 0; if (!this.dead) this.face = Math.sign(P.x - this.x) || this.face; return; }
    super.update(dt);
  }
  hurt(o) { const s = this.state, h = -(this.lift || 0); if (s === 'drop') this.alt = Math.max(this.alt, h); const r = super.hurt(o); if (s === 'drop' && r === 'hit') this.fell(o.dir, 120, 40); if ((s === 'bow' || s === 'yield') && r === 'hit') { this.set('hurt'); this.hurtDur = .5; } return r; }
  draw() {
    _mark = null; const s = this.state; if (['drop', 'landed', 'yield', 'bow'].includes(s) && !this.dead) { let p; if (s === 'drop') p = sample('mkDrop', Math.min(this.t, .49)); else if (s === 'landed') p = sample('mkLand', Math.min(this.t, .43)); else if (s === 'yield') { p = pose({ ln: 1, hy: 1.4, hdx: .4, nod: 4, ax: 5, ay: 12.4, wa: 66, bx: 6, by: 11, f1x: 5, f2x: -5 }); if (Math.abs(this.vx) > 6) gait(p, this.ph, this.vx, 1, { sa: 1, sb: 1.6 }); } else { p = sample('mkBow', Math.min(this.t, 1.88)); p.sy += Math.sin(G.ft * 1.7 + this.wake0) * .6; p.nod += Math.sin(G.ft * .9 + this.wake0) * 2; } this.paint(p, s); } else super.draw();
    this.mark = this.apart ? null : _mark;
  }
  glim() { return this.mark && !this.dead && this.state !== 'sleep' ? [this.wx(this.mark[0]), this.wy(this.mark[1]), 30, '#9a63f0', .62 + .16 * Math.sin(G.t * 5 + this.wake0), .34] : null; }
  die(o) { super.die(o); freeRune(this.x, this.y - (this.mid || 22) - 4); G.felled = (G.felled | 0) + 1; }
  parried(line) { super.parried(line); this.stunDur = 2.6; }
};
class Thrall extends marked(Draugr) {
  constructor(x, o = {}) { const look = o.look || 'mk' + (x * 7 % 5 | 0); super(x, { hpMax: 26, speed: 60, poiseMax: 5, sight: 230, lungeT: rnd(1, 4), noname: true, ...o, look }); this.brand(look, o); }
  rise() { super.rise(); FX.ring(this.x, this.y - 8, 40, '#c49bff', .36); lamp(this.x, this.y - 10, 120, '#a56bff', .5); snd('markOn', this.x); for (let i = 0; i < 16; i++) part(this.x + rnd(-16, 16), this.y - rnd(0, 8), rnd(-14, 14), rnd(-90, -30), rnd(.5, 1.1), MARKV[pick([1, 2, 3])], { g: -20, glow: true, floor: false }); }
  /* бьют просто, но без передышки */
  think() { const r = Math.random(); return this.meek ? [DR.slash] : r < .55 ? [DR.slash] : r < .85 ? [DR.slash, DR.back] : [DR.low]; }
}
class ThrallPike extends marked(Levy) {
  constructor(x, o = {}) { super(x, { hpMax: 34, speed: 40, poiseMax: 8, sight: 230, ...o }); this.brand('mkpike', { title: 'Меченый щитник', ...o }); if (o.wall) { this.state = 'wall'; this.aware = true; this.pokeT = 3.4; } }
  guarding() { return !this.dead && this.state === 'wall' || super.guarding(); }
  /* строй: шаг в шаг, щит к щиту; колет только передний и только с предупреждением */
  update(dt) {
    if (this.wall && this.state === 'chase') this.set('wall'); if (this.state !== 'wall') { super.update(dt); if (this.state === 'stun' || this.state === 'down') this.wall = false; return; } this.base(dt); if (this.dead) return; const row = G.foes.filter(f => f.wall && !f.dead), i = row.indexOf(this), F = this.face = row.length > 1 ? row[0].wallF || (row[0].wallF = this.toP()) : this.toP(), d = (P.x - this.x) * F, beat = (G.t * 1.15) % 1, step = beat < .55 ? Math.sin(beat / .55 * Math.PI) : 0;
    if ((P.x - this.x) * F < -26 || row.length < 2 && this.t > .6) { this.wall = false; this.set('chase'); return; } const near = i === 0 ? d - 60 : (row[i - 1].x - this.x) * F - 23; this.vx = F * (near > 3 ? step * 62 : near < -3 ? -26 : 0); if (step > 0 && !this.foot && near > 3) { this.foot = 1; if (i === 0) { snd('stone', this.x, .5); snd('wardB', this.x, .35); shake(.5); } } else if (!step) this.foot = 0;
    if (i === 0 && (this.pokeT -= dt) < 0 && d < 92) { this.pokeT = rnd(2.4, 3.2); this.begin(LV.jab); }
  }
  draw() { if (this.state !== 'wall' || this.dead) { super.draw(); return; } _mark = null; const p = mixPose(L_IDLE, sample('lBrace', .5), .75); if (Math.abs(this.vx) > 4) gait(p, this.ph, this.vx, 1, { sa: .6, sb: .5, sway: .6 }); p.sy += Math.sin(G.ft * 2.4 + this.wake0) * .4; this.paint(p, 'wall'); this.mark = _mark; }
}
class ThrallBow extends marked(Archer) { constructor(x, o = {}) { super(x, { hpMax: 22, ...o }); this.brand('mkbow', { title: 'Меченый ловчий', ...o }); } }
class ThrallHus extends marked(Huscarl) { constructor(x, o = {}) { super(x, { hpMax: 190, sight: 210, ...o }); this.brand('mkhus', { title: 'Меченый воевода', ...o }); } }
class ThrallBer extends marked(Berserk) { constructor(x, o = {}) { super(x, { hpMax: 110, sight: 230, ...o }); this.brand('mkber', { title: 'Меченый берсерк', ...o }); } }
Object.assign(SFX, {
  /* руна сорвалась с тела: звонкий осколок и вздох, который уходит вверх */
  /* чужая руна загорается: низкий гул и треск, будто лёд пошёл */
  markOn: (v, p, a) => { for (const f of [74, 111]) a.o({ w: 'sawtooth', f, f2: f * 1.26, d: .8, a: .1, v: .16 * v, lp: 620, pan: p, echo: .3 }); a.o({ w: 'sine', f: 620, f2: 930, ft: .4, d: .6, a: .05, v: .07 * v, pan: p, echo: .5 }); for (let i = 0; i < 5; i++) a.n({ type: 'bandpass', f: 2200 + i * 300, q: 6, d: .04, v: .14 * v, dl: .04 + i * .05, pan: p }); },
  markOff: (v, p, a) => { for (const [f, d] of [[1180, 0], [1770, .03], [2360, .07]]) a.o({ w: 'sine', f, f2: f * 1.5, ft: .5, d: .5, a: .004, v: .05 * v, dl: d, pan: p, echo: .5 }); a.n({ type: 'bandpass', f: 700, f2: 3200, ft: .5, q: 5, d: .5, a: .03, v: .1 * v, pan: p, echo: .4 }); },
});
Object.assign(VARY, { markOff: .08 });
