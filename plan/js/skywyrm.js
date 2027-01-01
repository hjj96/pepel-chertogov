'use strict';
/* Змей бури. Череп, чешуя и плавник — те же живые поверхности, что у озёрного змея; порода небесная:
   тёмно-синяя спина, светлое брюхо, перепонки цвета молнии, золочёные рога. Тело вьётся в глубину: дальние кольца тонут в облаках. */
const SKR = {
  s: ramp('#070d18 #10203a #1c3a5a #2f5d7e #5388a0 #8fbac6 #dcf0ee'), m: ramp('#050914 #0b1528 #152744 #234168 #3b668a #6796ad #b0d8de'), b: ramp('#20243a #454f70 #7687a2 #abbccb #d9e4e4 #f4f7ec #ffffff'),
  f: ramp('#2a1406 #60340a #a96c12 #e0a52c #f8d660 #fff2ac #fffde6'), h: ramp('#2b1a06 #6b4713 #a97a24 #dcb04c #f7dc8a #fff8d8'), t: ramp('#4a4a58 #8f97a8 #ccd6da #f0f5ee #ffffff'), v: ramp('#140412 #360b26 #6a1836 #a4344a #d46c62 #f0ac94'), k: ramp('#010208 #050a14 #0c1524 #16233a'),
};
const SKJ = {}; for (const n in SKR) SKJ[n] = vmat(SKR[n]); SKJ.g = SJ.g; SKJ.w = SJ.w;
SKJ.e = vmat(Object.assign(ramp('#7a5a10 #d2a52a #ffe27a #fff6c0 #ffffff'), { lit: true })); SKJ.p = vmat(Object.assign(ramp('#08101e'), { lit: true })); SKJ.l = vmat(Object.assign(ramp('#ffffff'), { lit: true }));
class Skywyrm {
  constructor(w, h, k = 2.4) { this.b = new Buf(w, h); this.k = k; this.w = w; this.h = h; this.o = { x: w * .66, y: h * .5, hd: 0, yaw: .36, roll: 0, jaw: 0, lid: 1, fr: .5, look: [0, 0], tongue: 0, pupil: .3, n: 15, len: 23, amp: 1, far: 1, t: 0, hit: 0 }; this.fog = hex('#5a7f98'); }
  /* тело: волна бежит от головы, дальше кольцо уходит за тучи и возвращается */
  path() {
    const o = this.o, t = o.t, k = this.k, P = [], c = Math.cos(o.hd) * Math.cos(o.yaw), s = Math.sin(o.hd); let x = o.x - 15 * k * c, y = o.y - 15 * k * s, z = -Math.sin(o.yaw) * 15 * k; P.push([o.x - 5 * k * c, o.y - 5 * k * s, -Math.sin(o.yaw) * 5 * k]); P.push([x, y, z]);
    for (let i = 1; i < o.n; i++) { const g = Math.min(1, i / 3.4), a = i * .78 - t * 1.35, u = i / o.n; x -= o.len * (.72 + .28 * Math.cos(a * .5 + 1)) * (o.turn ? o.turn(i, u) : 1); y += Math.sin(a) * 17 * g * o.amp - (o.rise || 0) * (1 - u); z += (Math.cos(a) * 15 - 7) * g * o.far; P.push([x + Math.sin(a * .7) * 5 * g, y, z]); }
    return P;
  }
  frame() {
    const o = this.o, k = this.k, b = this.b.clear(), c = this.c = { k, G: [o.x, o.y], z0: 0, hd: o.hd, yaw: o.yaw, roll: o.roll, jaw: o.jaw, lid: o.lid, fr: o.fr, look: o.look, tongue: o.tongue, pupil: o.pupil, sniff: 0, M: o.materials || SKJ };
    const W = wyPath((o.path || (() => this.path()))(), 3), L = W.len / k, turn = wyLevel(W, k), girth = u => { const q = smooth(u / 22), t = 1 - Math.pow(clamp((u - L * .42) / (L * .58), 0, 1), 1.35) * .92; return [lerp(4.5, 6, q) * t, lerp(4.5, 5.8, q) * t, lerp(4.8, 6, q) * t]; }, S = this.S = wyBody(W, k, girth, turn);
    volBegin(b); wyTrunk(c, S, 0, S.len, { twist: turn, fin: o.fin || (u => 5.4 * smooth((u - 15) / 5) * (1 - smooth((u - L * .5) / (L * .45)) * .4) + 6 * smooth((u - L + 9) / 7)), scale: o.scale || 3.4, df: o.df || 30, plate: o.plate || 2.8 }); wyHead(c);
    volLight({ gap: o.gap || 4, warm: null }); volPut(b);
    /* глубина: что дальше, то ближе к цвету неба */
    { const D = b.d, Z = VOL.z, F = this.fog, n = b.w * b.h; for (let i = 0; i < n; i++) { const q = D[i]; if (!(q >>> 24)) continue; const f = clamp((-Z[i] - 26) / 150, 0, .72); if (f > .02) D[i] = mix(q, F, Math.round(f * 6) / 6); } }
    if (o.hit > .02) { const D = b.d, n = b.w * b.h, F = hex('#fff6c8'); for (let i = 0; i < n; i++) if (D[i] >>> 24) D[i] = mix(D[i], F, .5 * o.hit); }
    b.outline(hex('#0a1322')); this.cv = b.canvas(this.cv); const at = this.at = S(8.5, 0, .3); this.seat = [at[0], at[1]]; this.eye = c.eye; this.nose = c.nose; this.mouth = c.JP(15, -4, 0); return this;
  }
}
