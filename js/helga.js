'use strict';
/* Хельга, травница. Изба стоит на ногах, в ступке всегда что-нибудь растёрто, на шее линза из горного хрусталя.
   Просит три ягоды морошки: одна на крыше чертога, одна у трясины, одна там, где огонь молчит. */
const HTEAL = ramp('#0d1f25 #18353c #285158 #417476 #6b9b92'), OCHRE = ramp('#3a260e #6b4919 #9c732e #c99e4b #ecce86'), HGREY = ramp('#5f5a4e #979181 #d2ccb8');
headArt('helga', [
  '.....yYy......',
  '..qrRRYyRRr...',
  '.qrRRTTTTRRr..',
  '.qrRTTTTTTRR..',
  'qrRRRTTTTRRRr.',
  'qrRrrrrrrrrrr.',
  'qrRhhHhsssshh.',
  'qrRhsBBssBBBs.',
  'qrRSswwssswwS.',
  'qrRSswwssswwS.',
  'qrRSlssSSssl..',
  '.qrRSsssssss..',
  '.qrRSskkkksl..',
  '..qrRSssssS...',
  '...qrRTSS.....',
  '....qRRr......',
], { q: hex('#3d1712'), r: hex('#6b241a'), R: hex('#8f3626'), T: hex('#b9573a'), h: HGREY[1], H: HGREY[2], B: hex('#6d6758'), y: hex('#f0cc50'), Y: hex('#8d9040'), l: hex('#b0714a') }, [12, 6, 9]);
{ /* ступка: камень, внутри зелень. Пестик и линза — во второй руке */
  const b = new Buf(14, 12), r = ramp('#33312d #56534b #7d786b #a39c88 #c9c1a8 #e8e1c8'); b.poly([1, 3, 12, 3, 10.4, 9, 8.6, 11, 4.4, 11, 2.6, 9], (x, y) => r[clamp((x < 4 ? 1 : x > 8 ? 3 : 2) - (y > 9 ? 1 : 0), 0, 5)]); b.rect(1, 2, 12, 2, r[4]); b.rect(1, 2, 12, 1, r[5]); b.rect(3, 2, 8, 1, MIRE.moss[4]); b.set(4, 1, MIRE.moss[6]); b.set(9, 1, hex('#e8c24a')); b.rect(2, 4, 10, 1, r[1]); b.path([5, 7, 9, 6], r[1]); WEAPON.mortar = { b: b.outline(EDGE), px: 4, py: 10, len: 8, hw: 3, hb: 4 }; GRIP.mortar = [6, 6.6, 6.2];
  const p = new Buf(13, 5), w = HUE.wood; p.rect(1, 1, 9, 2, w[5]); p.rect(1, 1, 9, 1, w[7]); p.rect(9, 0, 3, 4, w[4]); p.rect(9, 0, 3, 1, w[6]); p.rect(11, 1, 1, 2, w[2]); WEAPON.pestle = { b: p, px: 3, py: 2 };
  const l = new Buf(17, 21), m = HUE.gold; l.rect(7, 14, 3, 6, m[2]); l.rect(7, 14, 1, 6, m[4]); l.rect(6, 19, 5, 1, m[3]); l.ellipse(8.5, 7.5, 7, 7, m[2]); l.ellipse(8.2, 7.2, 6.8, 6.8, m[4]); l.ellipse(8.5, 7.5, 5.6, 5.6, hex('#9ec4c8')); l.ellipse(8.2, 7.2, 5.2, 5.2, hex('#c8e2df')); l.rect(5, 4, 7, 1, hex('#5b4a3a')); l.rect(5, 5, 7, 6, hex('#fbf6e2')); l.rect(8, 6, 3, 4, hex('#3a6a5c')); l.rect(9, 7, 2, 2, INK); l.set(8, 6, hex('#ffffff')); for (let i = 0; i < 4; i++) l.set(3 + i, 6 - i, hex('#ffffff')); WEAPON.lens = { b: l.outline(EDGE), px: 8, py: 18 };
}
LOOK.helga = { head: 'helga', headY: 4, torso: cloth(three(HTEAL)), sleeve: three(FKR.linen), cuff: three(HTEAL), legs: three(FKR.boot, 0), boots: three(FKR.boot), belt: [FKR.boot[1], FKR.gold[2]], skin: FKR.skin.slice(1), weapon: 'mortar', w: 6.2, arm: 2.2, seed: 27,
  tails: [{ at: 'head', x: -4.2, y: 6, len: 4, c: HGREY, w: [2.1, 1.7], rest: [8, 2, 0], k: [.24, .18, .14], lo: -.5, hi: 1.2, z: 'back', paint: braidArt }],
  fx: { chest(b, q) {
    const { cx, cy, hx, hy, w } = q, D = HTEAL, L = FKR.linen, O = OCHRE, M = MIRE.moss; const at = gown(b, q, D, { y0: -4, w0: .92, w1: 9.6, lines: [-.72, -.3, .8] }); seam(b, at, .9, -.92, .92, O[2]); seam(b, at, .96, -.92, .92, D[0]);
    /* фартук весь в травяных пятнах */ const f = gown(b, q, L, { x0: 1, x1: 1.5, y0: -2, w0: .72, w1: 6.4, lift: 5, lines: [-.36, .4], sway: 1.2 }); for (const [u, t, c, h] of [[-.4, .4, 4, 2], [.3, .3, 5, 1], [.1, .62, 3, 2], [-.55, .74, 5, 1], [.5, .68, 4, 2], [-.1, .84, 4, 1]]) { const s = f(u, t); b.rect(s[0], s[1], h + 1, h, mix(M[c], L[2], .35)); } seam(b, f, .97, -.94, .94, L[4]);
    b.rect(hx - w * .95, hy - 3, rn(w * 1.9), 2, FKR.boot[1]); b.rect(hx - w * .95, hy - 3, rn(w * 1.9), 1, FKR.boot[3]);
    /* пучки трав на поясе */ for (const [e, c, s] of [[-.86, ['#46501d', '#7f8c3a', '#b9b45a'], 1], [.62, ['#4f3f60', '#8a739e', '#b9a6c8'], 2]]) { const X = hx + w * e, Y = hy - 1; b.rect(X - 1, Y, 3, 2, O[3]); for (let i = 0; i < 7; i++) { const a = (hash2(i, s, 72) - .5) * 1, l = 4 + hash2(i, s, 73) * 4; b.line(X, Y + 2, X + Math.sin(a) * l * .7 + q.p.sway * .5, Y + 2 + Math.cos(a) * l, hex(c[i % 3])); } }
    /* шаль: два крыла и узел, по краю бахрома */ const S = [cx - w * 1.62, cy + 8.6, cx - w * 1.24, cy - 1, cx - w * .2, cy - 2.6, cx + w * .9, cy - 2, cx + w * 1.4, cy + 4.4, cx + w * .8, cy + 7.6, cx + w * .1, cy + 9.4, cx - w * .8, cy + 10.4]; for (let i = 0; i < 12; i++) { const u = i / 11, x = u < .4 ? lerp(cx - w * 1.6, cx - w * .8, u / .4) : lerp(cx - w * .8, cx + w * 1.2, (u - .4) / .6), y = u < .4 ? lerp(cy + 8.4, cy + 10.2, u / .4) : lerp(cy + 10.2, cy + 5.4, (u - .4) / .6); b.rect(x, y, 1, 2, O[i & 1 ? 0 : 3]); } b.poly(S, (x, y) => { const u = (x + .5 - cx) / w; return O[clamp((u < -.6 ? 1 : u > .6 ? 3 : 2) + (y < cy ? 1 : 0) - ((rn(y - cy) + 60) % 4 === 2 ? 1 : 0), 0, 4)]; }); b.path([cx - w * .3, cy + 1, cx + w * .3, cy + 5], O[1]); b.rect(cx + w * .08, cy + 4, 4, 3, O[3]); b.rect(cx + w * .08, cy + 4, 4, 1, O[4]); b.rect(cx + w * .08 + 1, cy + 7, 2, 4, O[2]);
  } } };
const HEL_IDLE = pose({ ln: 5, hx: -.4, hy: .8, hdx: 1.2, hdy: .8, nod: 9, ax: 9, ay: 11, ab: 5, wa: 0, bx: 14, by: -3.4, bb: 5, op2: 0, f1x: 3.6, f2x: -3.6 });
{
  const Q = o => ({ ...HEL_IDLE, ...o });
  Object.assign(ANIM, {
    /* толчёт; понюхала, поморщилась, толчёт дальше */
    hIdle: [[0, HEL_IDLE], [3, Q({ hx: .5, ln: 6 })], [5.4, HEL_IDLE], [6, Q({ ln: 7, ax: 9, ay: 5, bx: 6, by: 12, nod: 14, hdy: 1.4 })], [7.1, Q({ ln: 7, ax: 9, ay: 4.6, bx: 6, by: 12, nod: 16, hdy: 1.6 })], [7.5, Q({ ln: 0, ax: 9, ay: 9, bx: 7, by: 12, nod: -9, hdx: 0 })], [8.4, Q({ ln: 1, bx: 10, by: 7, nod: -4 })], [9.2, HEL_IDLE]],
    /* говорит и тычет пестиком */
    hTalk: [[0, Q({ ln: 2, ax: 6, ay: 12, bx: 13, by: 4, nod: 0 })], [.5, Q({ ln: 4, ax: 6, ay: 12, bx: 16, by: -1, bb: 2, nod: -3 })], [1, Q({ ln: 5, ax: 6, ay: 12, bx: 15, by: 3, bb: 3, nod: 5 })], [1.5, Q({ ln: 1, ax: 6, ay: 11.4, bx: 13, by: -4, bb: 4, nod: -5 })], [2.2, Q({ ln: 3, ax: 6, ay: 12, bx: 14.6, by: 1, bb: 3, nod: 4 })], [2.9, Q({ ln: 2, ax: 6, ay: 12, bx: 13, by: 4, nod: 0 })]],
    /* поднесла линзу к глазу, наклонилась, разглядывает */
    hLook: [[0, Q({ ax: 6, ay: 12, bx: 6, by: 13, nod: 2 })], K(.34, Q({ ln: 8, hdx: 2, ax: 5, ay: 12, bx: 8.6, by: 1.6, bb: 5, nod: 2 }), easeOut), [1.5, Q({ ln: 11, hx: 1.2, hdx: 3, ax: 5, ay: 12, bx: 9.6, by: 2.2, bb: 5, nod: 4 })], [2.4, Q({ ln: 8, hdx: 2.4, ax: 5, ay: 12, bx: 9, by: .8, bb: 5, nod: -4 })], [3.2, Q({ ln: 8, hdx: 2.4, ax: 5, ay: 12, bx: 9, by: 1.6, bb: 5, nod: 2 })], [3.7, Q({ ln: 1, ax: 6, ay: 12, bx: 8, by: 12, nod: -6 })], [9, Q({ ln: 1, ax: 6, ay: 12, bx: 8, by: 12, nod: -4 })]],
    hSneeze: [[0, HEL_IDLE], K(.42, Q({ ln: -5, hdx: -1.4, ax: 8, ay: 10, bx: 10, by: 6, nod: -22, jaw: .7 }), easeOut), [.62, Q({ ln: -6, hdx: -1.6, ax: 8, ay: 10, bx: 10, by: 6, nod: -24, jaw: .8 })], K(.7, Q({ ln: 18, hx: 1, hy: 2.4, hdx: 3, hdy: 2.6, ax: 12, ay: 12, bx: 15, by: 8, nod: 26, jaw: 1 }), stab), [1, Q({ ln: 16, hx: 1, hy: 2, hdx: 2.6, hdy: 2, ax: 11, ay: 12, bx: 14, by: 8, nod: 20 })], [1.5, HEL_IDLE]],
    hCheer: [[0, Q({ ln: 1, hy: 2, ax: 7, ay: 11, bx: 12, by: -7, bb: 4, nod: 2 })], [.36, Q({ ln: -2, hy: -1.2, ax: 7, ay: 10, bx: 11, by: -13, bb: 4, nod: -11, jaw: .8, f1p: -.4, f2p: -.4 })], [.76, Q({ ln: 1, hy: 1.6, ax: 7, ay: 11, bx: 12, by: -6, bb: 4, nod: 0, jaw: .4 })], [1.12, Q({ ln: -2, hy: -1, ax: 7, ay: 10, bx: 10, by: -13.4, bb: 4, nod: -10, jaw: .8, f1p: -.4, f2p: -.4 })], [1.5, Q({ ln: 1, hy: 2, ax: 7, ay: 11, bx: 12, by: -7, bb: 4, nod: 2 })]],
  });
  /* герой нагнулся и сорвал */
  ANIM.heroPluck = [[0, P_IDLE], K(.26, { ln: 26, hx: 1, hy: 7, hdx: 3, hdy: 2, nod: 16, ax: -3, ay: 11, ab: 4, wa: -150, bx: 14, by: 15, bb: 3, op2: 1, f1x: 7, f2x: -6 }, easeOut), K(.5, { ln: 27, hx: 1, hy: 7.4, hdx: 3, hdy: 2, nod: 18, ax: -3, ay: 11, ab: 4, wa: -150, bx: 14, by: 16, bb: 3, op2: 0, f1x: 7, f2x: -6 }), K(.84, { ln: 2, hx: 0, hy: 1, hdx: 1, nod: 2, ax: -4, ay: 11, ab: 4, wa: -150, bx: 9, by: 3, bb: 4, op2: 0, f1x: 5, f2x: -5 }), [1.1, P_IDLE]]; ANIM.heroPluck.free = true;
}
SFX.sneeze = (v, p, a) => { a.o({ w: 'sawtooth', f: 520, f2: 760, d: .3, a: .1, v: .05 * v, lp: 1700, pan: p }); a.n({ type: 'bandpass', f: 2600, f2: 900, d: .22, a: .01, v: .4 * v, q: .8, pan: p, dl: .4 }); a.o({ w: 'sawtooth', f: 640, f2: 260, d: .22, v: .12 * v, lp: 1500, pan: p, dl: .4 }); };

/* ---------- морошка ---------- */
/* roof — растёт на крыше чертога, поэтому рисуется после неё */
const BERRIES = [{ id: 'mo0', x: 1452, roof: true, where: 'Одна на крыше чертога.' }, { id: 'mo1', x: 1088, where: 'Одна у трясины, между кочками.' }, { id: 'mo2', x: 2722, where: 'Одна там, где огонь молчит.' }], berryH = q => q.roof ? feastRidge(q.x) : heightAt(q.x), berryN = () => BERRIES.filter(q => G.taken[q.id]).length;
const BERC = ramp('#5e210c #a8431a #e0762a #ffb14a #ffe7a0');
const berryArt = on => made('moroshka' + (on ? 1 : 0), () => {
  const b = new Buf(30, 24), M = MIRE.moss, x = 15, y = 22; for (const [dx, h] of [[-7, 7], [0, 14], [7, 6]]) b.path([x + dx * .3, y, x + dx * .8, y - h * .5, x + dx, y - h], M[2]);
  /* лист: пять округлых лопастей с зубчиками */ const leaf = (lx, ly, r, k) => { for (let i = 0; i < 5; i++) { const a = (-150 + i * 60 + 0) * RAD; b.ellipse(lx + Math.cos(a) * r * .62, ly + Math.sin(a) * r * .4, r * .52, r * .38, (px, py) => M[clamp(k + (py < ly - 1 ? 1 : 0) + (px > lx + 1 ? 1 : 0) - (py > ly + r * .4 ? 2 : 0), 0, 7)]); } b.ellipse(lx, ly, r * .6, r * .4, M[k]); for (let i = 0; i < 3; i++) { const a = (-150 + i * 60) * RAD; b.line(lx, ly + 1, lx + Math.cos(a) * r * .8, ly + Math.sin(a) * r * .55, M[k - 1]); } };
  leaf(x - 8, y - 7, 6.4, 4); leaf(x + 8, y - 6, 6, 5); leaf(x - 1, y - 3, 6.6, 3);
  if (on) { for (const [dx, dy, k] of [[-3, 0, 1], [1, 1, 1], [-1, 1, 1], [-3, -2, 2], [0, -2, 2], [2, -1, 2], [-2, -4, 3], [1, -4, 3], [-1, -3, 3]]) { b.rect(x + dx, y - 15 + dy, 3, 3, BERC[k]); b.set(x + dx, y - 15 + dy, BERC[Math.min(4, k + 1)]); } b.set(x - 1, y - 19, BERC[4]); b.path([x - 4, y - 12, x, y - 11, x + 4, y - 12], M[5]); } else b.path([x - 2, y - 14, x, y - 13, x + 2, y - 14], M[5]);
  return b.outline(EDGE).canvas();
});
function drawBerries(X, Y, w, roof) { for (const q of BERRIES) { if (!!q.roof !== !!roof || X(q.x) < -20 || X(q.x) > w + 20 || roof && HOMES[0].k > .5) continue; const on = !G.taken[q.id], y = -berryH(q); g.drawImage(berryArt(on), X(q.x) - 15, Y(y) - 21); if (on) { addLight(q.x, y - 14, 40, '#ffb14a', .75, .3); const u = (G.t * .5 + q.x * .13) % 1; if (u < .12) { const s = Math.round(Math.sin(u / .12 * Math.PI) * 3); g.fillStyle = '#fff6d8'; g.fillRect(X(q.x) - s, Y(y) - 15, s * 2 + 1, 1); g.fillRect(X(q.x), Y(y) - 15 - s, 1, s * 2 + 1); } } } }
const berryPrompt = () => { if (P.air) return null; const q = BERRIES.find(q => !G.taken[q.id] && Math.abs(P.x - q.x) < 19 && Math.abs(-P.y - berryH(q)) < 14); return q ? { s: 'Сорвать морошку', x: q.x, up: 26, run: () => { P.face = Math.sign(q.x - P.x) || P.face; pSet('cast'); P.act = 'heroPluck'; later(.42, () => { if (G.taken[q.id]) return; G.taken[q.id] = 1; const n = berryN(); snd('pick', q.x); for (let i = 0; i < 9; i++) part(q.x + rnd(-4, 4), -berryH(q) - 14, rnd(-40, 40), rnd(-60, -10), rnd(.3, .7), pick(BERC.slice(2)), { g: 200, glow: true }); FX.text(q.x, -berryH(q) - 40, n < 3 ? `Морошка: ${n} из 3` : 'Вся морошка собрана', C.gold[3]); HELGA.renew = true; saveGame(); }); later(1.02, () => { if (P.state === 'cast') pSet('move'); }); } } : null; };

/* ---------- сама ---------- */
const HELX = 2252, SITLINE = 'Изба, сидеть!', LENSLINE = 'Погоди, рассмотрю… Нет, лучше не стало.';
function helgaSay() {
  const n = berryN(), left = BERRIES.filter(q => !G.taken[q.id]).map(q => q.where), nam = G.taken.nokkname;
  if (G.taken.helga > 1) return ['Глотни из рога и бей, пока внутри горит.', 'Огней он зажжёт много. А в воде горит один.', nam ? 'Нёкк, значит. Громко не говори, прибежит здороваться.' : 'Имя у него есть. Спроси тех, кто третий день пирует.', 'Волну перепрыгивай. Или учись плавать.', 'Всплывает он всегда за спиной. Вежливый.', SITLINE, 'Кто гремел? Это ступка. Не изба. Изба молчит.'];
  if (n > 2) return ['Неужто все три? Давай сюда, пока сам не съел.'];
  if (n) return [n > 1 ? 'Две есть. Третью не съешь по дороге.' : 'Одна есть. Ещё две, и будет толк.', ...left, SITLINE, 'Воду из омута не пей. Она потом пьёт тебя.'];
  return [LENSLINE, 'Изба на ногах стоит. Ноги не мои.', 'Тролль задолжал. Отдал, чем мог.', 'Сделай доброе дело: принеси морошки. Три ягоды.', ...left, SITLINE];
}
class Helga extends Folk {
  constructor() { super({ who: 'helga', x: HELX, on: DECK, name: 'Хельга', side: -1, tall: 60, up: 10, say: [LENSLINE], win: ['Светло-то как. И ничего зелёного.', 'Дождался омут рассвета. И я дождалась.', 'Фонарь его теперь людей домой водит. Привык водить.', 'Ноги гулять просятся. Пущу на денёк.', SITLINE] }); this.sn = 11; this.last = ''; this.rub = 0; }
  line() { return this.talk > 0 ? this.bark || linesOf(this)[Math.max(0, this.idx) % linesOf(this).length] : ''; }
  draw() {
    const T = G.ft, dt = clamp(T - (this.dT ?? T), 0, .05); this.dT = T; const d = P.x - this.x, near = G.mode === 'play' && Math.abs(d) < 96 && Math.abs(P.y - this.y) < 60; if (!near) this.lk = this.side; else if (Math.abs(d) > 7) this.lk = Math.sign(d); if (this.face !== this.lk && T - (this.turnT ?? -9) > .4) this.face = this.lk;
    const line = this.line(), act = this.sneeze > 0 ? 'hSneeze' : line === LENSLINE ? 'hLook' : this.anim === 'cheer' && !line ? 'hCheer' : line ? 'hTalk' : 'hIdle'; if (this.act !== act) { this.act = act; this.clock = 0; } this.clock += dt;
    const t = this.t + this.x, p = sample(act, this.clock, !['hLook', 'hSneeze'].includes(act)), b = Math.sin(t * 1.8), j = speaks(this); p.sy += b * .5; p.hdy += Math.sin(t * 1.8 - .5) * .25; p.sway = Math.sin(t * .8) * .8 + b * .3; p.lid = act === 'hSneeze' ? (this.clock > .3 && this.clock < 1.1 ? 0 : 1) : (t + this.x * .37) % 4.7 < .14 ? 0 : 1; if (j) { p.jaw = j; p.nod += Math.sin(t * 5.1) * 2; }
    if (act === 'hLook' && this.clock > .2 && this.clock < 3.6) { p.item = 'lens'; p.ia = 6; } else { p.item = 'pestle'; p.ia = act === 'hTalk' ? -52 : act === 'hCheer' ? -84 : 96; }
    if (act === 'hIdle') { const c = this.clock % 9.2, k = smooth(c / .4) * (1 - smooth((c - 5.1) / .4)), a = t * 6.6; p.bx += Math.cos(a) * 1.5 * k; p.by += Math.sin(a) * 1.1 * k; p.ia += Math.cos(a) * 13 * k; this.rub = k; }
    this.paint(p, act); this.eyes = [];
  }
}
const HELGA = new Helga(), HLAMPS = [[2131, -1], [2451, 1]];
/* Пока щит за спиной, рука после передачи успевает вернуться к поясу. */
const helgaPeace = () => LAND.id === 'bog' && !arm().hold && !P.L.shield?.gun &&
  !G.inBoss && !G.foes.some(f => f.aware && !f.dead && Math.abs(f.x - P.x) < 280);
ANIM.helgaGift = ANIM.heroOffer.slice();
ANIM.helgaGift.free = true;
ANIM.helgaGift.live = (p, t) => {
  if (t > .72 && helgaPeace()) Object.assign(p, flowPose(p, P_EASE, smooth((t - .72) / .26)));
};
function helgaPrompt() {
  if (G.taken.helga > 1 || berryN() < 3 || P.air || Math.abs(P.x - HELX) > 40 || Math.abs(P.y + DECK) > 10) return null;
  return { s: 'Отдать морошку', x: HELX, up: 70, run: () => strollTo(HELX + (P.x < HELX ? -25 : 25), () => {
    P.face = Math.sign(HELX - P.x); pSet('cast'); P.act = helgaPeace() ? 'helgaGift' : 'heroOffer'; P.inv = 2; G.taken.helga = 2;
    HELGA.bark = 'Ну, живём! Держи туесок. И не спорь.'; HELGA.talk = 5; HELGA.cd = 7; HELGA.renew = true;
    later(1.1, () => {
      snd('win'); gain('berry'); lamp(HELX, -DECK - 30, 70, '#ffb14a', .5); saveGame();
      if (P.state !== 'cast') return;
      if (P.act === 'helgaGift' && helgaPeace()) { P.calm = 9; P.ease = 1; }
      pSet('move');
    });
  }) };
}
function updHelga(dt) {
  const n = HELGA, d = Math.abs(P.x - n.x), line = n.line(); if (n.renew && n.talk <= 0) { n.renew = false; n.idx = -1; n.cd = Math.min(n.cd, .6); } n.say = helgaSay();
  if (line !== n.last) { n.last = line; if (line === SITLINE) { HUT.sitT = 3.4; later(.5, () => snd('creak', HUTX, 1)); } if (line === LENSLINE) snd('glint', n.x, .4); if (line && !G.taken.helga && n.idx > 2) G.taken.helga = 1; }
  if (n.act === 'hIdle' && n.rub > .6 && d < 130) { const c = Math.floor((n.t + n.x) * 6.6 / TAU); if (c !== n.beat) { n.beat = c; snd('tapWood', n.x, .1); } }
  /* чихает она, а подпрыгивает изба */
  if (n.sneeze > 0) { const was = n.sneeze; n.sneeze -= dt; if (was > .84 && n.sneeze <= .84) { HUT.hop = 1; const x = n.x + n.face * 13; for (let i = 0; i < 14; i++) part(x, -DECK - 24, n.face * rnd(10, 90), rnd(-50, 10), rnd(.4, 1.1), pick(MIRE.moss.slice(3)), { g: 40, drag: 2 }); if (d < 240) { n.bark = 'Апчхи!'; n.talk = 1.5; later(.5, () => { snd('thump', HUTX, .9); shake(1.4); for (let i = 0; i < 12; i++) part(HUTX + rnd(-50, 50), -HUTF + rnd(-60, 4), rnd(-10, 10), rnd(0, 20), rnd(.6, 1.2), pick(HUE.soil.slice(2)), { g: 120 }); }); } } }
  else if (n.talk <= 0 && (n.sn -= dt) < 0) { n.sn = rnd(17, 30); if (d < 300) { n.sneeze = 1.5; snd('sneeze', n.x, .9); } }
}
/* фонари на столбах качаются от ветра */
function drawHelga(X, Y, w) { for (const [x, s] of HLAMPS) { const sx = X(x); if (sx < -30 || sx > w + 30) continue; const a = Math.sin(G.t * 1.3 + x) * .1 + Math.sin(G.t * 2.9 + x) * .03, y = -DECK - 50; g.save(); g.translate(sx, Y(y)); g.rotate(a); g.fillStyle = '#17140f'; g.fillRect(0, 0, 1, 4); g.drawImage(cartLamp(), -4, 3); g.restore(); addLight(x - a * 12, y + 11, 78, '#ffb45a', .85 + Math.sin(G.t * 9 + x) * .05, .26); } }

/* туесок */
{ const more = { warm: 0 }; Object.assign(MOD, more); Object.assign(MOD0, more); }
CHARMS.berry = { name: 'Туесок морошки', what: 'Глоток из рога ещё и греет кровь: шесть секунд удары сильнее на пятую часть.', mod: { warm: 1 } };
PITICON.berry = b => { const w = ramp('#5a4a34 #9a8664 #d8caa6 #f4ecd2'); b.poly([5, 9, 19, 9, 18, 21, 6, 21], x => w[x < 8 ? 1 : x > 15 ? 3 : 2]); for (const [x, y] of [[8, 13], [13, 16], [9, 18], [15, 12]]) b.rect(x, y, 3, 1, hex('#4a3c2a')); b.rect(4, 9, 16, 2, w[0]); b.path([6, 9, 8, 2, 16, 2, 18, 9], hex('#8a6a3c'), 1); for (const [x, y, k] of [[6, 6, 1], [10, 5, 2], [14, 6, 1], [8, 3, 3], [12, 3, 3]]) { b.rect(x, y, 4, 4, BERC[k]); b.rect(x, y, 2, 1, BERC[Math.min(4, k + 1)]); } };
HOWTO.berry = 'Хельга из избушки на ногах отдаст за три ягоды морошки.'; PRIZES.push('berry');
