'use strict';
/* Герой в полной силе — таким его видит пролог: золочёный пластинчатый доспех, алый плащ с горностаем, великий меч «Рассвет». */
{
  const g = GD.gold, L = ramp('#8a5a1e #e8b64a #ffe9a0 #fffbe6'), b = new Buf(62, 15), y = 7;
  b.rect(0, y - 2, 4, 5, g[2]); b.rect(0, y - 2, 4, 1, g[4]); b.set(1, y, hex('#d8382c')); b.set(2, y, hex('#ff8a6a')); for (let x = 4; x < 13; x++) { b.set(x, y - 1, x & 1 ? hex('#7a1f1a') : hex('#a8342a')); b.set(x, y, x & 1 ? hex('#541311') : hex('#7a1f1a')); b.set(x, y + 1, hex('#3b0d0c')); }
  b.poly([13, y - 6, 15, y - 6, 16, y - 1, 16, y + 2, 15, y + 7, 13, y + 7, 14, y], (x, v) => g[v < y - 3 ? 4 : v < y + 1 ? 3 : 2]); b.rect(13, y - 1, 4, 3, g[3]); b.set(14, y, hex('#fff6cf'));
  for (let i = 0; i < 44; i++) { const u = i / 43, h = u > .86 ? (1 - u) * 21 : 3.1 - u * .5, a = rn(y - h), z = rn(y + h); for (let v = a; v <= z; v++) b.set(17 + i, v, v === a && h > .8 ? L[3] : v === z && h > .8 ? L[0] : Math.abs(v - y) < .8 && u < .76 ? L[3] : v < y ? L[2] : L[1]); } for (const x of [22, 29, 36, 43]) { b.rect(x, y - 1, 1, 3, hex('#ffffff')); b.set(x + 1, y - 1, hex('#ffffff')); }
  WEAPON.dawn = { b, px: 8, py: y + .5, len: 52, hw: 3 }; GRIP.dawn = [-6, 4, -4]; TRAIL.dawn = [[255, 248, 214], [255, 190, 70]];
}
LOOK.dawn = { ...LOOK.hero, torso: { r: GD.gold, weave: WEAVE.lamel }, sleeve: ramp('#4a0f12 #7f1d1c #b5382c'), cuff: [GD.gold[1], GD.gold[2], GD.gold[4]], legs: ramp('#2a1616 #45211f #6b322b'), boots: [GD.gold[1], GD.gold[2], GD.gold[4]], bootTop: .12, belt: [hex('#4a0f12'), GD.gold[4]], cape: ramp('#3c0a10 #7a1519 #b62a26'), capeW: 8.6, collar: [GD.linen[1], GD.linen[3], GD.linen[4]], plume: ramp('#7a1016 #c9241e #ff5a3c'), pauldron: null, weapon: 'dawn', shield: { r: 8.8, rim: [GD.gold[1], GD.gold[3], GD.gold[5]], a: ramp('#4a0f12 #7f1d1c #a8302a') }, fx: { shoulder: plate([GD.gold[0], GD.gold[2], GD.gold[3], GD.gold[5]]) } };
