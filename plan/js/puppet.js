'use strict';
/* Куклы персонажей. Поза — набор чисел, анимация — ключевые кадры между позами.
   Все рисуются лицом вправо, при взгляде влево холст отражается. */

/* ---------- головы, пиксель в пиксель ---------- */
const HEADPAL = {
  k: hex('#14100b'), w: hex('#ffffff'), c: hex('#a8f6ff'), y: hex('#ffd964'), o: hex('#ff9a3a'),
  1: hex('#533a1a'), 2: hex('#83602a'), 3: hex('#b48a3d'), 4: hex('#e0bd6c'),
  s: hex('#dba271'), S: hex('#a8704a'), b: hex('#3d2415'), B: hex('#66391f'), n: hex('#8a4f2a'),
  5: hex('#26302b'), 6: hex('#3f4d44'), 7: hex('#5f7065'), 8: hex('#8a9a8a'), t: hex('#c4c1a1'), h: hex('#2e2a20'), H: hex('#4b4534'),
  a: hex('#23272a'), d: hex('#3e4548'), e: hex('#646d6e'), f: hex('#98a19c'), g: hex('#c9cfc4'),
  r: hex('#6a2a16'), R: hex('#9c4422'), q: hex('#c4652f'), u: hex('#2f3b1c'), U: hex('#4a5a2a'), v: hex('#66783a'),
};
const HEAD = {
  hero: ['....2333.....', '..223344432..', '.22333344332.', '.12233344333.', '1222333443332', '3444444444443', '1222kkkk2kkkk', '1222kwwk2kwwk', '1222kwwk2kwwk', '12221Sss2sss.', '.2221Sss2sss.', '.221bbbbbbbb.', '.121bBkkkkBb.', '..11bBBBBBb..', '....bbBBBb...'],
  heroB: ['....2333.....', '..223344432..', '.22333344332.', '.12233344333.', '1222333443332', '3444444444443', '1223332333321', '1223332333321', '1222332333221', '1222332333221', '.122332332221', '.12222223221.', '.12212221221.', '..121112121..', '....1111.....'],
  draugr: ['...567777....', '.h56677788...', 'hh556777788..', 'hH56677777...', 'hh5566777778.', 'H556kkkk7kkk.', 'hh56kcck7kck.', 'hH56kcck7kck.', 'hh55667787788', '.h556677kk77.', '.hh55666777..', '..h5tktktkt..', '..h55kkkkkk..', '...55tktkt...', '....56666....'],
  helm: ['......g......', '.....eff.....', '.....dfg.....', '....deffg....', '...ddeffg....', '...ddeefff...', '..dddeeffg...', '..ddeeefffg..', '.efffffffffg.', '.d.......e...', '.d.......e...', '.d.......e...'],
  hood: ['....uUUv.....', '..uuUUvvv....', '.uuUUUUvvv...', '.uuUUUUUUvv..', 'uuUUUkkkkUv..', 'uuUUkkkkkkUv.', 'uuUkkcckkcck.', 'uuUkkcckkcck.', 'uuUkk55667k..', 'uuUUk5tktkk..', '.uuUUk566k...', '.uuuUUkkkv...', '..uuuUUUv....'],
  huscarl: ['.t...............t.', '.tt.............tt.', '.gt....deffg....tg.', '..tt..ddeeffg..tt..', '..ttgdddeefffggtt..', '...tdddeeeffffgt...', '....ddddeeefffg....', '....gffffffffgg....', '....dkkkkdkkkke....', '....dkcckdkccke....', '....dkcckdkccke....', '....deeeedeeeff....', '....addeedeeef.....', '....atttdkdttf.....', '....atttttttt......', '.....ttHttHtt......', '.....tt.ttt.t......', '......t.tt..t......', '........tt.........'],
  beard: ['....UBnn.....', '..BBBnnnn....', '.BBBBnnnnn...', '.BBBnnnnnn...', 'BBBssssssss..', 'BBBsbbssbbs..', 'BBSswwsswws..', 'BBSswwsswws..', 'BBSsssssSss..', '.BBBsnnnnsn..', '.BBBnkkkknn..', '.bBBBnnnnnn..', '..bBBBnnnn...', '...bBBBnn....', '.....bBB.....'],
};
const _heads = {};
const headSprite = n => _heads[n] || (_heads[n] = (() => {
  if (n === 'draugrHelm') { const b = Buf.art([...Array(4).fill(''), ...HEAD.draugr], HEADPAL), h = Buf.art(HEAD.helm, HEADPAL); b.blit(h, 0, 0); return b; }
  return Buf.art(HEAD[n], HEADPAL);
})());

/* ---------- оружие (остриём вправо, хват в точке px,py) ---------- */
const WEAPON = (() => {
  const steel = ramp('#59615f #8d9692 #d3d8c8 #f4f5e4'), rust = ramp('#3d3a33 #665a49 #978a70 #bdb290'), w = PAL.wood;
  const sword = (len, r, gd, notch) => { const b = new Buf(len + 9, 9); b.rect(0, 3, 2, 3, gd[1]); b.rect(2, 4, 4, 1, w[4]); b.rect(2, 3, 4, 1, w[5]); b.rect(2, 5, 4, 1, w[2]); b.rect(6, 1, 2, 7, gd[1]); b.rect(6, 1, 1, 7, gd[2]);
    for (let i = 0; i < len; i++) { const x = 8 + i, tip = len - i; if (notch && hash2(i, 3, 5) > .82) { b.set(x, 4, r[1]); b.set(x, 5, r[0]); continue; } if (tip > 2) b.set(x, 3, r[3]); b.set(x, 4, tip < 2 ? r[3] : r[2]); if (tip > 1) b.set(x, 5, r[i % 9 === 0 ? 0 : 1]); } return { b, px: 4, py: 4.5, len: len + 4 }; };
  const brass = ramp('#533a1a #8a6528 #c79b48'), iron = ramp('#26241d #4a4639 #716b58');
  /* широкая секира: тонкая шейка, лезвие расходится полумесяцем, борода смотрит к рукам */
  const axe = (() => { const b = new Buf(46, 24); b.rect(0, 8, 38, 1, w[5]); b.rect(0, 9, 38, 1, w[3]); b.rect(0, 10, 38, 1, w[1]); for (let i = 0; i < 4; i++) b.rect(3 + i * 3, 8, 1, 3, w[6]); b.rect(38, 8, 2, 3, brass[1]); b.rect(38, 8, 2, 1, brass[2]);
    const edge = x => 21.4 - Math.pow(Math.abs(x - 32.5) / 9.6, 2.4) * 4; b.poly([30, 11, 36, 11, 36.6, 13.4, 39.4, 15.6, 43, 16.6, 42, 18.2, 39, 20.4, 35, 21.6, 30, 21.6, 26, 20.4, 23, 18, 22, 15.8, 26, 15.4, 29.4, 13.6], (x, y) => { const e = edge(x) - y; return e < 1 ? steel[3] : e < 2.4 ? steel[2] : y < 14 || x > 38 ? steel[0] : steel[1]; });
    b.rect(30, 6, 6, 5, steel[1]); b.rect(30, 6, 6, 1, steel[2]); b.rect(35, 7, 1, 4, steel[0]); b.rect(31, 4, 4, 2, steel[0]); b.rect(31, 4, 4, 1, steel[1]); b.path([33, 13, 33, 17], brass[1]); b.path([31, 15, 35, 15], brass[1]); b.set(33, 15, brass[2]); return { b, px: 8, py: 9.5, len: 34, hw: 9 }; })();
  const horn = Buf.art(['43........g', '4ttt.....t.', '3tttt...tt.', '..tttt.ttH.', '..HttttttH.', '...HHttHH..', '.....HH....'], HEADPAL);
  const spear = (() => { const b = new Buf(66, 9); b.rect(0, 4, 53, 1, w[5]); b.rect(0, 5, 53, 1, w[2]); for (let i = 0; i < 4; i++) b.rect(13 + i * 3, 4, 1, 2, w[6]); b.rect(50, 3, 4, 4, brass[1]); b.rect(50, 3, 4, 1, brass[2]);
    b.poly([53, 5, 57, 1.4, 66, 4.6, 66, 5.4, 57, 8.6], (x, y) => y < 4 ? steel[3] : y < 5 ? steel[2] : y === 5 ? steel[0] : steel[1]); return { b, px: 17, py: 5, len: 48, hw: 1.5 }; })();
  /* клинок из жаровни: калёная кромка, тёмный обух */
  const brand = (() => { const q = sword(28, ramp('#1f1210 #4a1d14 #d8601e #ffd98a'), iron), b = q.b; for (let i = 0; i < 28; i++) { if (hash2(i >> 1, 2, 9) > .62) b.set(8 + i, 5, hex('#d2491a')); if (i % 7 === 3) b.set(8 + i, 4, hex('#ffb04a')); } return q; })();
  const pot = (() => { const b = new Buf(11, 13), c = ramp('#4a2416 #7a3d22 #a85c33 #cf8a52'); b.ellipse(5.5, 8, 5, 4.6, (x, y) => c[x < 3 ? 1 : x > 7 || y > 10 ? 0 : y < 7 ? 3 : 2]); b.rect(3, 3, 5, 1, c[3]); b.rect(3, 4, 5, 1, c[0]); b.rect(5, 1, 1, 2, hex('#ff9433')); b.rect(5, 0, 1, 1, hex('#ffe08a')); return b; })();
  const oil = (() => { const b = new Buf(9, 9), c = ramp('#5a2c0a #a8571f #e8901f #ffd36a'); b.ellipse(4.5, 5.5, 4, 3.4, (x, y) => c[y < 5 ? 3 : x > 5 ? 1 : 2]); b.rect(3, 0, 3, 3, w[5]); b.rect(3, 0, 3, 1, w[6]); return b; })();
  const cake = (() => { const b = new Buf(10, 7), c = ramp('#6a3a14 #a8692a #d99a3e #f7cf72'); b.ellipse(5, 3.6, 5, 3.4, (x, y) => c[y < 2 ? 3 : y > 4 ? 0 : x > 6 ? 1 : 2]); b.set(3, 2, c[0]); b.set(6, 3, c[0]); return b; })();
  return { sword: sword(26, steel, brass), rusty: sword(20, rust, iron, true), axe, spear, brand, horn, pot, oil, cake };
})();

function drawShield(b, cx, cy, r, sf, look) {
  if (look.shield.art) return look.shield.art(b, cx, cy, r, sf, look.shield);
  const c = look.shield, rx = Math.max(2, r * sf);
  b.ellipse(cx, cy, rx, r, c.rim[0]); b.ellipse(cx - .4, cy - .4, rx - .7, r - .7, c.rim[1]);
  b.ellipse(cx, cy, rx - 1.6, r - 1.6, (x, y) => {
    const u = (x + .5 - cx) / Math.max(1, rx), v = (y + .5 - cy) / r;
    if (c.split) return u * v > 0 ? c.a[v < -.3 ? 1 : 0] : c.b[v < -.3 ? 1 : 0];
    return Math.abs(u + v * .1) < .1 ? c.a[0] : c.a[v < -.25 || u < -.45 ? 2 : v > .5 ? 0 : 1];
  });
  b.ellipse(cx, cy, Math.max(1.4, rx * .3), r * .28, c.rim[1]); b.set(cx - 1, cy - 1, c.rim[2]);
}

/* ---------- облик ---------- */
const cloth = (r, tex) => ({ r, tex });

/* ---------- облики ---------- */
const skinMan = ramp('#8a5a3a #b98055 #e2ad7c'), skinDead = ramp('#2f3a34 #4d5c52 #728375');
const steelTrim = ramp('#2c3336 #6f7a7b #c9cfc4');
const LOOK = {
  hero: { head: 'hero', headY: 4, torso: cloth(ramp('#6a6a60 #918f80 #b9b6a3'), 'mail'), sleeve: ramp('#3a3d42 #63676b #8d9190'), cuff: ramp('#2a1a10 #5a3a1e #8a6528'), legs: ramp('#302c26 #4a443a #655c4d'), boots: ramp('#291c13 #452f1f #6a4b32'), belt: [hex('#2a1a10'), hex('#c79b48')], skin: skinMan, cape: ramp('#0b1026 #17204a #2a3a70'), collar: ramp('#141a35 #1e2750 #303f75'), plume: ramp('#6b1012 #a81c1a #dc4030'), shield: { r: 8.6, rim: ramp('#39464d #8b989b #e4e8dc'), a: ramp('#3a4a55 #546672 #748893') }, weapon: 'sword', pauldron: ramp('#533a1a #8a6528 #d9b35c'), seed: 3 },
  draugr: { head: 'draugr', headY: 3, torso: cloth(ramp('#2b2018 #443424 #5d4a33'), 'rag'), sleeve: ramp('#2f3a34 #4d5c52 #687a6c'), cuff: ramp('#17100b #33271b #4d3c29'), legs: ramp('#211d17 #373126 #4d4636'), boots: ramp('#1a1510 #2f261e #463a2d'), belt: [hex('#17100b'), hex('#5f5848')], skin: skinDead, weapon: 'rusty', w: 5.8, arm: 1.9, seed: 7 },
  draugr2: { head: 'draugrHelm', headY: 3, torso: cloth(ramp('#23262a #3a4045 #555d60'), 'mail'), sleeve: ramp('#2f3a34 #4d5c52 #687a6c'), cuff: ramp('#1b1e22 #3a4045 #606a6d'), legs: ramp('#211d17 #373126 #4d4636'), boots: ramp('#1a1510 #2f261e #463a2d'), belt: [hex('#17100b'), hex('#5f5848')], skin: skinDead, weapon: 'rusty', w: 6.1, arm: 2, seed: 9 },
  archer: { head: 'hood', headY: 3, torso: cloth(ramp('#23240f #3a3b1c #51532b'), 'rag'), sleeve: ramp('#1d2110 #333a1c #48512a'), legs: ramp('#211d17 #373126 #4d4636'), boots: ramp('#1a1510 #2f261e #463a2d'), belt: [hex('#17100b'), hex('#5f5848')], skin: skinDead, weapon: 'bow', cape: ramp('#141a0b #232c13 #39461f'), capeW: 6, strap: 1, w: 5.6, arm: 1.9, seed: 11 },
  huscarl: { k: 1.22, head: 'huscarl', headY: 6, torso: cloth(ramp('#24282b #3d4447 #5e6767'), 'mail'), sleeve: ramp('#24282b #454d50 #6a7475'), cuff: ramp('#1d120b #473a2b #7a6a4a'), legs: ramp('#221e1b #38332e #4f4942'), boots: ramp('#1c1611 #34291f #524332'), belt: [hex('#1d120b'), hex('#a58a4a')], skin: ramp('#2a3530 #47564d #6c7d70'), cape: ramp('#250b0b #401312 #64211b'), capeW: 7.5, collar: ramp('#2b2418 #46391f #6b5a38'), shield: { r: 11.5, split: 1, rim: ramp('#2b2a24 #7a7561 #c9c1a0'), a: ramp('#4a1512 #742219'), b: ramp('#24231d #3a382e') }, weapon: 'axe', pauldron: ramp('#2c3336 #5b6566 #9aa49f'), w: 6.8, arm: 2.4, seed: 13 },
};
