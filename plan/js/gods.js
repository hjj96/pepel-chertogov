'use strict';
/* Боги нашего роста и новые люди большого плана: Рунный король, близнецы Соль и Мани, бог бури, Полудница, Мертвовод;
   косец, рунник, скелет, коробейник. Тот же скелет, те же глаза и те же пропорции, что у героя: здесь только облик. */

/* ---------- краски ---------- */
const GD = {
  gold: ramp('#2c1c0a #543912 #84601f #b38a38 #d6b765 #f2e3b0'), sil: ramp('#1b2030 #363e55 #606a84 #929cb0 #c1c9d4 #eff3f5'), ink: ramp('#0a0816 #15112a #231c44 #362c63 #514488 #7a6bb4'),
  hair: ramp('#565a6b #83889a #b1b6c2 #dfe2e6'), pale: ramp('#634a46 #94746a #c09f8c #dcc4b0'), tan: ramp('#5e331b #8f562f #bb8150 #d8aa76'), night: ramp('#080d1f #101a38 #1b2c58 #2b457f #4a6db0 #86a8dd'), sun: ramp('#4c1407 #822b0d #b45216 #db842b #f2bb5c #ffe9ae'),
  storm: ramp('#0c1117 #18212a #2a3742 #42525f #667883 #95a6ad #c6d2d3'), straw: ramp('#35240a #594118 #84652b #a8863e #c9a95e #e6d196'), linen: ramp('#423d34 #676152 #8e8571 #b2a88d #d3caae'), poppy: ramp('#480e0b #821c13 #b3391f #da6a44'), corn: ramp('#1c2c66 #3a5ab0 #7ea2ea'),
  bone: ramp('#2f271c #584c37 #877659 #b2a17b #d2c59f #eee6ca'), crypt: ramp('#0b0a0d #17151b #26232c #3a3642 #56515f #7b7584'), blood: ramp('#26090b #4a1214 #7a2220 #ab3c2e'), teal: ramp('#071a1e #0f2d33 #1a474d #2a686b #46918c #82c3b2'), felt: ramp('#2b1712 #4d281c #78402a #a5633f #cd915f'),
};
const RUNE_V = hex('#e6ccff'), RUNE_M = hex('#a56bff'), EYE_KING = hex('#f3e2ff'), EYE_SOL = hex('#fff2b8'), EYE_MANI = hex('#c8e4ff'), EYE_STORM = hex('#fdfbd2'), EYE_NOON = hex('#fff0a8'), EYE_GRAVE = hex('#e4f58a'), EYE_REAP = hex('#ffe9a6'), EYE_RUNE = hex('#9df0ff'), EYE_BONE = hex('#ffcf6a');
for (const c of [RUNE_V, EYE_KING, EYE_SOL, EYE_MANI, EYE_STORM, EYE_NOON, EYE_GRAVE, EYE_REAP, EYE_RUNE, EYE_BONE]) LIT.add(c);

/* ---------- головы ---------- */
/* Рунный король: золотой венец в пять зубцов, белые волосы, спокойное молодое лицо */
headArt('rking', [
  '.......5.......',
  '.5.....4.....5.',
  '.4..5.444.5..4.',
  '.34.4.4v4.4.44.',
  '.33434v5v44444.',
  '..333434v44444.',
  '..2333334444445',
  '..1122222222233',
  '.aAAeSsssssseA.',
  '.aAeSssssssssA.',
  'aAAekkkkskkkkA.',
  'aAAekwwkskwwkA.',
  'aAAekwwkskwwk..',
  'aAAeSsssssSs...',
  'aAAAeSsssssS...',
  'aAAAeSsmmmsS...',
  '.aAAAeSssss....',
  '.aAAA.eSSs.....',
], { 1: GD.gold[0], 2: GD.gold[1], 3: GD.gold[2], 4: GD.gold[3], 5: GD.gold[5], v: RUNE_M, a: GD.hair[0], A: GD.hair[1], e: GD.hair[2], S: GD.pale[1], s: GD.pale[2], w: EYE_KING, m: hex('#8e5a56') }, [15, 7, 9]);
/* Соль: волосы пламенем, обруч с лучами */
headArt('sol', [
  '.....d..dD.....',
  '...ddDdDDEd....',
  '..dDDDDEEEEd...',
  '.dDDDDEEEFEED..',
  '.dDD55555555D..',
  'dDDD33444454D..',
  'dDDEsSsssssSE..',
  'dDDEsbbbsbbbs..',
  'dDDSswwssswws..',
  'dDDSswwssswws..',
  'dDDSssssSSss...',
  '.dDDSsssssss...',
  '.dDDDSsttss....',
  '..dDD.SsSS.....',
], { d: GD.sun[2], D: GD.sun[3], E: GD.sun[4], F: GD.sun[5], 3: GD.gold[2], 4: GD.gold[3], 5: GD.gold[5], S: GD.tan[1], s: GD.tan[2], b: GD.sun[1], w: EYE_SOL, t: hex('#a4402c') }, [12, 7, 8]);
/* Мани: то же лицо в ночной краске, на лбу полумесяц */
headArt('mani', [
  '.....dddd......',
  '...ddDDDDdd....',
  '..dDDDDDDDDd...',
  '.dDDDDEEDDDDd..',
  '.dDD33333333D..',
  'dDDD12435421D..',
  'dDDDsSs44ssSE..',
  'dDDDsbbbsbbbs..',
  'dDDSswwssswws..',
  'dDDSswwssswws..',
  'dDDSssssSSss...',
  '.dDDSsssssss...',
  '.dDDDSsttss....',
  '..dDD.SsSS.....',
], { d: GD.night[1], D: GD.night[2], E: GD.night[4], 1: GD.sil[1], 2: GD.sil[2], 3: GD.sil[2], 4: GD.sil[4], 5: hex('#eef4ff'), S: hex('#7484a8'), s: hex('#b9c8e2'), b: GD.night[1], w: hex('#ffffff'), t: hex('#5a6a96') }, [12, 7, 8]);
/* бог бури: крылатый шлем, борода тучей */
headArt('storm', [
  '.f...................',
  '.Ff...............f..',
  '.FFf....4445.....fF..',
  '..FFf.34444555..fFF..',
  '.fFFF.34444455.fFFf..',
  '..FFFf33444445fFFF...',
  '..fFFF33344444FFFf...',
  '...FFe1222222223eF...',
  '....Eakkkkskkkk4.....',
  '.....akwwkskwwk4.....',
  '.....akwwkskwwk......',
  '.....AASssssSSss.....',
  '.....AAAeeeeeeeE.....',
  '.....aAAekkkkeeE.....',
  '.....aAAAeeeeeE......',
  '......aAAAeeeE.......',
  '.......aAAeeE........',
], { 1: GD.gold[1], 2: GD.gold[2], 3: GD.storm[3], 4: GD.storm[4], 5: GD.storm[6], F: GD.linen[3], f: hex('#fbfaf0'), E: GD.storm[6], e: GD.storm[5], a: GD.storm[3], A: GD.storm[4], S: hex('#87603f'), s: hex('#c99a70'), w: EYE_STORM }, [13, 9, 12]);
/* Полудница: белое лицо, венок из колосьев, маков и васильков */
headArt('noon', [
  '..5..5...5..5..',
  '..45.45.54.54..',
  '...4545454545..',
  '..344R4B4R4454.',
  '.334RrR444RrR4.',
  '.33344B444B444.',
  '.aAAeessssseE..',
  'aAAekkkkskkkk..',
  'aAAekwwkskwwk..',
  'aAAekwwkskwwk..',
  'aAAeSsssSSss...',
  '.aAAeSssssss...',
  '.aAAAeSsttS....',
  '..aAA..SSS.....',
], { 3: GD.straw[1], 4: GD.straw[3], 5: GD.straw[5], R: GD.poppy[2], r: GD.poppy[0], B: GD.corn[1], a: GD.straw[2], A: GD.straw[3], e: GD.straw[4], E: GD.straw[4], S: hex('#c9a27e'), s: hex('#efd9bd'), w: EYE_NOON, t: hex('#c2503c') }, [12, 8, 9]);
/* Мертвовод: клобук, под ним череп; на темени горят свечи */
headArt('grave', [
  '...L....L...L..',
  '...lL..lL..lL..',
  '..clLcclLcclLc.',
  '.cCCllCClCCCCD.',
  '.cCCCCCCDDDDDD.',
  'cCCCCkkkkkkkkD.',
  'cCCCkTttttttkkD',
  'cCCkTkkkktkkkkD',
  'cCCkTkwwktkwwkD',
  'cCCkTkwwktkwwk.',
  'cCCkkTttkkttT..',
  '.cCCkkTttttt...',
  '.cCCCkTktktk...',
  '..cCCCkTtTt....',
  '...cCC.........',
], { c: GD.crypt[1], C: GD.crypt[2], D: GD.crypt[4], T: GD.bone[2], t: GD.bone[4], l: GD.bone[3], L: GD.bone[5], w: EYE_GRAVE }, [12, 6, 11]);
/* косец: соломенная шляпа, лицо замотано от солнца */
headArt('reaper', [
  '.....4444......',
  '....344455.....',
  '....334445.....',
  '...33344445....',
  '...rRRRRRRR....',
  '.33334444444555',
  '112223333334444',
  '..aAkkkkakkkk..',
  '..aAkwwkakwwk..',
  '..aAkwwkakwwk..',
  '..LlnNnnnNnnN..',
  '..LllnnNnnnn...',
  '...LlnnnnNn....',
  '....LlnnnN.....',
], { 1: GD.straw[0], 2: GD.straw[1], 3: GD.straw[2], 4: GD.straw[3], 5: GD.straw[4], r: GD.poppy[0], R: GD.poppy[1], a: hex('#6f4a2c'), A: hex('#9b6c44'), L: GD.linen[0], l: GD.linen[1], n: GD.linen[2], N: GD.linen[3], w: EYE_REAP });
/* рунник: колпак набок, борода клином, под колпаком только глаза */
headArt('runner', [
  '..uU...........',
  '.uUUU..........',
  'uUUVUU.........',
  '.uuUUVUU.......',
  '..uUUUVVV......',
  '..uUUUUVVVV....',
  '.uUUUUUUVVVV...',
  '.uUUggggggggG..',
  '.uUkkkkkkkkkk..',
  '.uUkkwwkkkwwk..',
  '.uUkkwwkkkwwk..',
  '..uUkkSSkkSk...',
  '..uUaAAeeAAe...',
  '...uaAAAeeee...',
  '....aAAAeee....',
  '......aAAe.....',
], { u: GD.teal[1], U: GD.teal[2], V: GD.teal[3], g: GD.gold[2], G: GD.gold[4], S: hex('#7a5a44'), a: hex('#4d4a45'), A: hex('#8a867b'), e: hex('#c3beae'), w: EYE_RUNE });
/* скелет: голый череп, трещина через темя */
headArt('skull', [
  '....34444.....',
  '..2334444555..',
  '.233344k4555..',
  '.23334444k45..',
  '223333444445..',
  '2233344444445.',
  '223kkkkk3kkkk.',
  '223kkwwk3kwwk.',
  '223kkwwk3kwwk.',
  '.2233333k4k4..',
  '.12233334kk4..',
  '..1255555555..',
  '..12k5k5k5k5..',
  '...13333333...',
  '....122333....',
], { 1: GD.bone[0], 2: GD.bone[1], 3: GD.bone[2], 4: GD.bone[3], 5: GD.bone[4], w: EYE_BONE }, [12, 4, 11]);
/* коробейник: меховая шапка, усы вразлёт, румянец */
headArt('snorri', [
  '....oOOO.......',
  '...oOOPPP......',
  '..oOOOPPPP.....',
  '..oOOOOPPPP....',
  '.HhHhhGhGhGhG..',
  'HhHhHhGhhGhhGg.',
  '.HhHhHhhGhGhG..',
  '..aAsbbbssbbb..',
  '..aAswwssswws..',
  '..aAswwssswws..',
  '..aASqssSSSsq..',
  'eE.AeEEeeEEe.eE',
  '.eEEEEeeeEEEEe.',
  '..aAeSkkkkSe...',
  '...aASssssS....',
  '.....SSSS......',
], { o: GD.felt[1], O: GD.felt[2], P: GD.felt[3], H: hex('#4c3f33'), h: hex('#7d6a55'), G: hex('#a8937a'), g: hex('#c9b69c'), a: hex('#6a2f14'), A: hex('#a44f1f'), e: hex('#a44f1f'), E: hex('#d9782f'), b: hex('#7e3a18'), q: hex('#d97a5a') }, [13, 6, 9]);

/* ---------- оружие ---------- */
{
  const g = GD.gold, w = PAL.wood, V = ramp('#4a2a8c #8a55e0 #c79cff #f6ecff');
  /* рукоять с гардой: 9 точек до клинка, хват в середине */
  const hilt = (b, y, c, r = 3) => { b.rect(0, y - 1, 3, 3, c[2]); b.rect(0, y - 1, 3, 1, c[4]); b.rect(3, y - 1, 6, 1, c[1]); b.rect(3, y, 6, 1, c[2]); b.rect(3, y + 1, 6, 1, c[0]); for (const x of [4, 6, 8]) b.rect(x, y - 1, 1, 3, c[3]); b.rect(9, y - r, 2, r * 2 + 1, c[2]); b.rect(9, y - r, 2, 1, c[4]); b.rect(9, y - r, 1, r * 2 + 1, c[3]); };
  /* клинок: обух, дол и кромка. half(u) — полуширина от гарды к острию */
  const blade = (b, x0, y, len, half, c, bend = () => 0) => { for (let i = 0; i < len; i++) { const u = i / (len - 1), h = half(u), m = y + bend(u), a = rn(m - h), z = rn(m + h); for (let v = a; v <= z; v++) b.set(x0 + i, v, v === a && h > .6 ? c[3] : v === z && h > .6 ? c[0] : Math.abs(v - m) < .6 && h > 1.6 ? c[1] : c[2]); } };
  /* рунный клинок: свет, застывший в форме меча */
  { const b = new Buf(56, 13); hilt(b, 6, g, 4); blade(b, 11, 6, 44, u => u > .9 ? (1 - u) * 24 : 2.4 - Math.abs(u - .2) * .4, V); for (const [x, r] of [[17, 0], [25, 1], [33, 2], [41, 3]]) { b.rect(x, 5, 1, 3, V[3]); if (r & 1) b.set(x + 1, 5, V[3]); else b.set(x + 1, 6, V[3]); if (r > 1) b.set(x + 1, 7, V[3]); } WEAPON.runeblade = { b, px: 5, py: 6.5, len: 49, hw: 2.4 }; GRIP.runeblade = [-4, 1, -2]; TRAIL.runeblade = [[232, 214, 255], [140, 90, 230]]; }
  { const b = new Buf(86, 13), y = 6; b.rect(2, y, 62, 1, V[2]); b.rect(2, y + 1, 62, 1, V[0]); for (const x of [22, 26, 30, 48, 52]) b.rect(x, y, 1, 2, g[4]); b.rect(0, y - 1, 3, 4, g[3]); b.poly([62, y - 1, 68, y - 5, 72, y - 2, 86, y + .8, 72, y + 3.6, 68, y + 6.4, 62, y + 2.6], (x, v) => v < y - .4 ? V[3] : v < y + 1.4 ? V[2] : V[1]); b.path([66, y + .5, 80, y + .5], V[3]); WEAPON.runespear = { b, px: 27, py: 7, len: 58, hw: 3 }; GRIP.runespear = [-18, 6, -12]; TRAIL.runespear = TRAIL.runeblade; }
  { const b = new Buf(54, 31), y = 15; b.rect(0, y - 1, 38, 1, w[5]); b.rect(0, y, 38, 1, w[3]); b.rect(0, y + 1, 38, 1, w[1]); for (const x of [3, 6, 9, 12, 26, 30]) b.rect(x, y - 1, 1, 3, g[3]); b.poly([35, 3, 47, 2, 50, 5, 50, 26, 47, 29, 35, 28, 33, 25, 33, 6], (x, v) => V[x > 47 ? 1 : v < 5 ? 3 : v > 25 ? 0 : x < 35 ? 3 : 2]); b.path([38, 8, 45, 8, 41, 15, 45, 22, 38, 22], V[3]); b.rect(33, 13, 17, 5, V[1]); b.rect(33, 13, 17, 1, V[3]); WEAPON.runemaul = { b, px: 9, py: 15.5, len: 40, hw: 13 }; GRIP.runemaul = [-6, 14, 8]; TRAIL.runemaul = TRAIL.runeblade; }
  /* солнечный меч: фламберг, лезвие волной, гарда — солнце с лучами, по кромке языки огня */
  { const S = GD.sun, c = [S[2], S[5], S[4], S[5]], b = new Buf(58, 23), y = 11; hilt(b, y, g, 3);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .13, r = i & 1 ? 6.4 : 8.6; b.path([11 + Math.cos(a) * 3.6, y + .5 + Math.sin(a) * 3.6, 11 + Math.cos(a) * r, y + .5 + Math.sin(a) * r], i & 1 ? S[2] : g[3], i & 1 ? 1 : 2); }
    const mid = u => Math.sin(u * 15.4) * 1.5 * (1 - u * .5), half = u => u > .86 ? (1 - u) * 20 : 3 - u * .3 + Math.sin(u * 15.4 + 1.6) * .5;
    /* языки: сначала тёмный огонь, поверх него клинок */ for (let i = 0; i < 9; i++) { const u = .1 + i * .095, x = 15 + u * 42, m = y + mid(u), h = half(u); b.poly([x - 2.4, m - h + 1, x + 3.4, m - h - 2.6 - (i % 3), x + 2, m - h + 1.4], S[i & 1 ? 2 : 3]); b.poly([x + .4, m + h - 1, x + 5.6, m + h + 1.8 + (i + 1) % 3, x + 4.4, m + h - 1.4], S[i & 1 ? 1 : 2]); }
    blade(b, 15, y, 43, half, c, mid); for (let i = 0; i < 43; i++) { const u = i / 42; if (u < .8) b.set(15 + i, rn(y + mid(u)), i % 7 < 5 ? hex('#fffdf0') : S[5]); }
    b.ellipse(11, y + .5, 4.6, 4.6, g[2]); b.ellipse(11, y + .5, 3.7, 3.7, g[4]); b.ellipse(10.6, y, 2.4, 2.4, S[5]); b.set(10, y - 1, hex('#ffffff')); b.set(13, y + 3, g[1]); b.set(12, y + 4, g[1]);
    WEAPON.sunblade = { b, px: 5, py: y + .5, len: 51, hw: 3.6 }; GRIP.sunblade = [-4, 1, -2]; TRAIL.sunblade = [[255, 240, 180], [240, 120, 30]]; }
  /* лунный: изогнут, как молодой месяц */
  { const N = GD.night, L = GD.sil, b = new Buf(62, 31), y = 21, len = 46, bend = u => -Math.pow(u, 2) * 15 + Math.sin(u * 3.1) * 2.4, half = u => u > .76 ? (1 - u) * 13 : 2.7 + Math.sin(u * 4) * .5; hilt(b, y, L, 3); blade(b, 12, y, len, half, [N[3], L[2], L[3], L[5]], bend);
    /* по спинке — полоса ночи со звёздами */ for (let i = 4; i < 38; i++) { const u = i / (len - 1), m = y + bend(u); b.set(12 + i, rn(m + .9), N[i % 9 === 0 ? 5 : 3] || N[3]); if (i % 9 === 0) { b.set(12 + i, rn(m), hex('#ffffff')); b.set(12 + i, rn(m + 1.9), L[4]); } }
    /* гарда — месяц, рогами обнимает лезвие */ const c = new Buf(20, 21); c.ellipse(9, 10.5, 8, 8.6, L[2]); c.ellipse(8.6, 10, 7.2, 7.8, L[4]); c.ellipse(8.2, 9.4, 6, 6.6, L[5]); for (let v = 0; v < 21; v++) for (let x = 0; x < 20; x++) if (Math.hypot((x + .5 - 13.4) / 7.4, (v + .5 - 10.5) / 7) < 1) c.d[v * 20 + x] = 0; c.rect(4, 9, 3, 3, L[3]); b.blit(c, 8, y - 10); b.rect(11, y - 1, 3, 3, N[4]); b.set(12, y - 1, hex('#e8f4ff'));
    WEAPON.moonblade = { b, px: 5, py: y + .5, len: 51, hw: 3 }; GRIP.moonblade = [-4, 1, -2]; TRAIL.moonblade = [[236, 246, 255], [90, 140, 220]]; }
  /* громовое копьё: древко, оковка и наконечник зигзагом */
  { const c = GD.storm, b = new Buf(98, 25), y = 12, W0 = hex('#fffef0'), Y1 = hex('#ffe98a'), Y2 = hex('#f0b93c'), Y3 = hex('#a8661c'); b.rect(2, y, 60, 1, w[5]); b.rect(2, y + 1, 60, 1, w[2]); b.rect(0, y - 1, 3, 4, c[4]); b.rect(0, y - 1, 3, 1, c[5] || c[4]);
    /* древко обвито медной лентой */ for (let i = 0; i < 9; i++) { b.set(18 + i * 4, y, g[3]); b.set(19 + i * 4, y + 1, g[2]); b.set(20 + i * 4, y + 1, g[1]); } b.rect(56, y - 3, 3, 8, g[1]); b.rect(56, y - 3, 3, 2, g[4]); b.rect(59, y - 2, 4, 6, g[2]); b.rect(59, y - 2, 4, 1, g[4]);
    const Z = [61, y - 2, 74, y - 9, 72, y - 2.6, 84, y - 6.4, 81.4, y - .8, 97, y + 1.4, 78, y + 4.6, 80, y + .8, 67, y + 7.4, 69.4, y + 1.6, 61, y + 4]; b.poly(Z, Y2); b.poly([62, y - 1, 73, y - 7.4, 71, y - 1, 82.6, y - 4.8, 80, y + .4, 93, y + 1.6, 79, y + 3, 81, y - .4, 69, y + 4.4, 71, y + .4, 62, y + 2.6], Y1); b.path([63, y + .4, 72, y - 4.6, 71.4, y, 81, y - 2.6, 79.6, y + 1.4, 92, y + 1.6], W0); b.path([68, y + 6, 78, y + 1.8], Y3); b.path([79, y + 4, 94, y + 2], Y3);
    WEAPON.bolt = { b, px: 27, py: y + 1, len: 68, hw: 3 }; GRIP.bolt = [-18, 6, -12]; TRAIL.bolt = [[255, 252, 220], [190, 200, 120]]; }
  /* коса: косовище с двумя рукоятками, лезвие смотрит вниз от конца */
  const scythe = (name, W, S, big) => { const n = big ? 60 : 50, h = big ? 30 : 23, b = new Buf(n + 8, h + 8), y = 4; b.rect(0, y, n, 1, W[2]); b.rect(0, y + 1, n, 1, W[1]); b.rect(0, y + 2, n, 1, W[0]); for (const x of [2, 9]) b.rect(x, y, 2, 3, W[3]); b.rect(20, y + 2, 3, 6, W[1]); b.rect(20, y + 2, 1, 6, W[2]); b.rect(19, y + 7, 5, 2, W[2]);
    b.rect(n - 5, y - 1, 5, 5, S[0]); b.rect(n - 5, y - 1, 5, 1, S[2]);
    /* лезвие: дуга от оковки назад и вниз, к острию тоньше */ const R = h * 1.02, N = 40; for (let i = 0; i < N; i++) { const u = i / (N - 1), a = lerp(-8, 82, u) * RAD, wd = lerp(4.6, .5, Math.pow(u, 1.2)) * (big ? 1.15 : 1), px = n + 3 - (1 - Math.cos(a)) * R * 1.02, py = y + 2 + Math.sin(a) * R; for (let q = 0; q <= wd; q += .5) { const X = px - Math.cos(a) * q, Y = py - Math.sin(a) * q; b.set(rn(X), rn(Y), q < 1 ? S[3] : q > wd - 1 ? S[0] : q < 2.4 ? S[2] : S[1]); } }
    WEAPON[name] = { b, px: 9, py: y + 1.5, len: n - 7, hw: 2, hb: h }; GRIP[name] = big ? [-7, -4, -6] : [-4, 16, 12]; TRAIL[name] = [[250, 246, 226], [200, 178, 110]]; };
  scythe('scythe', ramp('#3a260e #6b4919 #9c732e #c99e4b'), ramp('#5b625f #8f9892 #d2d7c8 #fbfcf0'), false); scythe('noonscythe', [GD.linen[1], GD.linen[3], GD.linen[4], GD.gold[3]], ramp('#8a7a52 #cfc08c #f6ecc4 #ffffff'), true);
  /* посох Мертвовода: рёбра держат колокол */
  { const c = GD.bone, b = new Buf(70, 28), y = 12; b.rect(0, y, 50, 1, c[4]); b.rect(0, y + 1, 50, 1, c[2]); b.rect(0, y + 2, 50, 1, c[1]); for (let x = 3; x < 48; x += 6) { b.rect(x, y - 1, 2, 5, c[3]); b.rect(x, y - 1, 2, 1, c[5]); } b.path([48, y, 56, y - 1, 62, y + 2, 65, y + 7, 63, y + 12], c[4], 2); b.path([49, y + 2, 56, y + 2, 60, y + 4, 62, y + 8], c[2]); b.poly([46, y - 1, 52, y - 7, 55, y - 7, 51, y], c[3]); b.path([47, y - 1, 53, y - 7], c[5]); WEAPON.gravestaff = { b, px: 23, py: y + 1.5, len: 40, hw: 2 }; GRIP.gravestaff = [-16, 6, -10]; }
  /* посох рунника: в развилке камень с руной */
  { const c = FKR.wood, b = new Buf(62, 19), y = 9; b.rect(0, y, 46, 1, c[3]); b.rect(0, y + 1, 46, 1, c[1]); for (const x of [6, 15, 24, 33]) b.set(x, y, c[4]); for (let i = 0; i < 4; i++) b.rect(28 + i * 2, y, 1, 2, GD.teal[4]); b.path([45, y, 50, y - 5, 56, y - 6], c[2], 2); b.path([45, y + 1, 50, y + 6, 55, y + 7], c[1], 2); b.poly([49, y - 2, 54, y - 4, 58, y, 55, y + 4, 50, y + 3], (x, v) => v < y - 1 ? GD.teal[5] : x > 55 ? GD.teal[2] : GD.teal[3]); b.path([52, y - 2, 52, y + 2, 54, y], EYE_RUNE); WEAPON.runestaff = { b, px: 19, py: y + 1, len: 32, hw: 3 }; GRIP.runestaff = [-14, 6, -8]; }
}

/* ---------- детали одежды ---------- */
/* руны из шкалы героя: жизнь, сила, выносливость — король носит их на груди */
/* плащ бога бури — туча: клубится и вспыхивает изнутри */
const stormCloth = (c, k, q) => { const t = G.t, S = GD.storm, f = Math.floor(t * 8), on = hash2(f, 1, 77) > .74, x0 = c[1].x, y0 = c[0].y, seed = f % 13; return (x, y) => { const n = vnoise(x / 3.6 + t * .9, y / 3.2 - t * .7, 61) * .65 + vnoise(x / 1.8 - t * .5, y / 1.8, 62) * .35; if (on) { const z = x0 + ((Math.floor((y - y0) / 3) * 7 + seed) % 5) - 2 + ((y - y0) % 3) * .8 - (y - y0) * .16; if (Math.abs(x - z) < .8) return hex('#fff8c8'); if (Math.abs(x - z) < 2.4) return S[5]; } return S[n > .62 ? 4 : n > .5 ? 3 : n > .34 ? 2 : 1]; }; };
const OURS = [hex('#ff5a4a'), hex('#ffb84a'), hex('#8fe05a')], runeBit = (b, x, y, n, c) => { for (const [u, v] of [[[0, 0], [0, 1], [0, 2], [0, 3], [1, 1], [2, 0]], [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0], [2, 1], [1, 2]], [[1, 0], [1, 1], [1, 2], [1, 3], [0, 1], [2, 1]]][n]) b.set(rn(x + u), rn(y + v), c); };
/* платье с каймой: полотно gown, снизу полоса узора */
const hemmed = (b, at, w1, T, step = 3) => { seam(b, at, .93, -.94, .94, T[1], 2); for (let i = -4; i <= 4; i += 1) { const p = at(i / 4.6, .93); if ((i + 40) % step === 0) b.rect(p[0], p[1], 1, 2, T[3]); } seam(b, at, .99, -.95, .95, T[0]); };
/* сияние за головой: лучи солнца или рога месяца */
const nimbusSun = (b, q) => { const x = q.cx + 1.2 * q.k, y = q.cy - 9.6 * q.k, a0 = G.t * .22; for (let i = 0; i < 12; i++) { const a = a0 + i * TAU / 12, l = i & 1 ? 15.4 : 18.6 + Math.sin(G.t * 3 + i) * .8, r = 11, c = Math.cos(a), s = Math.sin(a), h = .16; b.poly([x + Math.cos(a - h) * r, y + Math.sin(a - h) * r, x + c * l, y + s * l, x + Math.cos(a + h) * r, y + Math.sin(a + h) * r], i & 1 ? GD.sun[3] : GD.sun[4]); } for (let r = 12; r > 8.6; r -= .4) { const n = 72; for (let i = 0; i < n; i++) { const a = i * TAU / n; b.set(rn(x + Math.cos(a) * r - .5), rn(y + Math.sin(a) * r - .5), r > 11 ? GD.sun[2] : r > 10 ? GD.sun[4] : GD.sun[5]); } } };
const MOON = { phase: .3 };
const nimbusMoon = (b, q) => { const x = q.cx + 1.4 * q.k, y = q.cy - 10.4 * q.k, R = 15.2, S = GD.sil, N = GD.night, c = Math.cos(-.62), s = Math.sin(-.62), z = Math.cos(MOON.phase * Math.PI); for (let v = -17; v <= 17; v++) for (let u = -17; u <= 17; u++) { const d = Math.hypot(u, v); if (d > R) continue; const a = u * c - v * s, h = u * s + v * c, W = Math.sqrt(Math.max(0, R * R - h * h)), lit = -a > W * z, e = -a - W * z; let k; if (lit) { const m = vnoise((u + 40) / 4.2, (v + 40) / 4.2, 93); k = d > R - 1.2 ? S[2] : e < 1.1 ? S[3] : m > .66 ? S[3] : m < .3 ? S[5] : S[4]; } else { k = d > R - 1 ? N[4] : d > R - 2 ? N[3] : hash2(u, v, 94) > .975 ? S[3] : N[2]; } b.set(rn(x + u), rn(y + v), k); } };
/* широкий рукав с каймой — из одежды людей у костра */
const coatSleeve = (R, T) => bellSleeve(R, T);
/* наплечник из перьев внахлёст */
/* наплечник: три пластины внахлёст облегают плечо, лицо остаётся открытым */
const plate = R => (b, x, y, k) => { for (let i = 2; i >= 0; i--) { const X = x - (.9 + i * .42) * k, Y = y + (1 + i * 1.75) * k, w = (2.9 - i * .22) * k; b.ellipse(X, Y + .5 * k, w, 1.7 * k, R[0]); b.ellipse(X, Y - .1 * k, w * .94, 1.4 * k, R[1]); b.ellipse(X + .5 * k, Y - .6 * k, w * .66, .95 * k, R[2]); b.rect(X - w * .3, Y - 1.25 * k, rn(w * .95), 1, R[3]); } b.set(rn(x - 1.2 * k), rn(y + 1 * k), R[3]); };
const feathered = (R, n = 3) => (b, x, y, k) => { for (let i = 0; i < n; i++) { const Y = y - 2.6 * k + i * 2 * k; b.ellipse(x - i * .5 * k, Y + 1.4 * k, (4.4 + i * .5) * k, 1.9 * k, R[1]); b.ellipse(x - i * .5 * k, Y + .8 * k, (4 + i * .5) * k, 1.3 * k, R[2]); b.rect(x - 2.6 * k - i * .5 * k, Y, rn(4 * k), 1, R[3]); } };

/* ---------- облик ---------- */
/* длинные волосы: пряди от виска до пояса */
const flowing = (c, l = 5, o = {}) => [tress(-5.2, 2, l, c, { w: [2.5, .8], rest: [16, 9, 4], ...o }), tress(-4, 5, l * .92, c, { w: [2.2, .7], rest: [8, 4, 0], ...o }), tress(-3, 7, l * .7, c, { w: [1.6, .5], rest: [4, 0, -2], z: 'mid', ...o })];
/* огненные волосы: пряди поднимаются, как языки */
const flameLock = (x, y, len, rest) => ({ at: 'head', x, y, len, c: [GD.sun[2], GD.sun[3], GD.sun[4]], w: [2.4, .5], rest, z: 'back', air: .7, bend: .8, lo: -.9, hi: 1.4 });
Object.assign(LOOK, {
  rking: {
    k: 1.16, head: 'rking', headY: 5, torso: cloth(three(GD.ink)), sleeve: three(GD.ink), cuff: [GD.gold[1], GD.gold[2], GD.gold[3]], legs: three(GD.ink, 0), boots: [GD.ink[0], GD.ink[1], GD.gold[2]], belt: [GD.gold[1], GD.gold[4]], skin: GD.pale.slice(0, 3), cape: [GD.ink[0], GD.ink[1], GD.ink[3]], capeW: 8.4, weapon: 'runeblade', w: 5.9, arm: 2.2, seed: 201,
    tails: flowing([GD.hair[0], GD.hair[1], GD.hair[2]], 5.4),
    fx: {
      limb: bellSleeve(GD.ink, GD.gold[3]), shoulder: plate([GD.gold[0], GD.gold[2], GD.gold[3], GD.gold[5]]),
      chest(b, q) {
        const { cx, cy, hx, hy, w, k, p } = q, D = GD.ink, A = GD.gold; const at = gown(b, q, D, { y0: -2, w0: .94, w1: 10.4, lift: 1, k: 2, lines: [-.66, -.3, .62] });
        /* пола распахнута: внутри золотой подбой */ const s0 = at(.08, 0), s1 = at(-.06, 1), s2 = at(.52, 1); b.poly([s0[0], s0[1] + 3, s1[0], s1[1], s2[0], s2[1]], (x, y) => A[(x + y & 3) === 0 ? 2 : 1]); b.path([s0[0], s0[1] + 3, s1[0], s1[1]], A[3]); b.path([s0[0], s0[1] + 3, s2[0], s2[1]], A[4]);
        for (const u of [-.86, -.62, -.38, -.18, .66, .86]) { const e = at(u, .92); b.rect(e[0], e[1] - 1, 1, 3, RUNE_M); if (u > -.5) b.set(rn(e[0] + 1), rn(e[1] - 1), RUNE_V); } seam(b, at, .985, -.95, .95, A[2]);
        /* оплечье и цепь с тремя рунами */ b.poly([cx - w * .98, cy + .6, cx - w * .4, cy - 2.4, cx + w * .74, cy - 2.4, cx + w * 1.04, cy + 1, cx + w * .7, cy + 4.6, cx + w * .1, cy + 6, cx - w * .7, cy + 4.4], (x, y) => { const u = (x + .5 - cx) / w; return A[clamp((u > .4 ? 3 : u < -.4 ? 1 : 2) + ((x + y * 2 & 3) === 0 ? 1 : 0), 0, 5)]; });
        b.path([cx - w * .7, cy + 4.6, cx + w * .1, cy + 6.4, cx + w * .7, cy + 4.8], A[0]);
        /* три руны героя: жизнь, сила, выносливость — в оправах вдоль борта */ OURS.forEach((c, i) => { const m = at(.21, .2 + i * .25), x = rn(m[0]), y = rn(m[1]); b.rect(x - 2, y - 1, 6, 7, A[3]); b.rect(x - 1, y, 4, 5, D[0]); runeBit(b, x, y, i, c); });
        b.rect(hx - w * .96, hy - 1, rn(w * 1.92), 2, A[2]); b.rect(hx - w * .96, hy - 1, rn(w * 1.92), 1, A[4]);
      },
    } },
  sol: {
    k: 1.04, head: 'sol', headY: 3, torso: cloth([GD.gold[1], GD.gold[2], GD.gold[3]]), sleeve: GD.tan.slice(0, 3), cuff: [GD.gold[1], GD.gold[2], GD.gold[4]], legs: GD.tan.slice(0, 3), boots: [GD.gold[1], GD.gold[2], GD.gold[4]], bootTop: .2, belt: [GD.sun[1], GD.gold[5]], skin: GD.tan.slice(0, 3), cape: [GD.sun[0], GD.sun[1], GD.sun[2]], capeW: 7, weapon: 'sunblade', w: 5.6, arm: 2, seed: 202,
    tails: [flameLock(-4.4, -2, 4.4, [104, 118, 130]), flameLock(-5, 2, 4.8, [82, 96, 112]), flameLock(-4.6, 5, 4.4, [58, 74, 92])],
    fx: {
      back: nimbusSun, shoulder: plate([GD.sun[1], GD.gold[2], GD.gold[3], GD.gold[5]]),
      chest(b, q) {
        const { cx, cy, hx, hy, w } = q, A = GD.gold, S = GD.sun, L = GD.linen; const at = gown(b, q, [S[0], S[1], S[2], S[3], S[4]], { y0: -1, w0: .96, w1: 8.6, lift: 9, k: 2, lines: [-.6, -.1, .5], sway: 1.6 });
        for (let i = -3; i <= 3; i++) { const e = at(i / 3.4, 1); b.poly([e[0] - 2, e[1] - 2, e[0] + 2, e[1] - 2, e[0] + (i & 1 ? .4 : 0), e[1] + 2.6], S[i & 1 ? 4 : 3]); } seam(b, at, .8, -.94, .94, S[4]);
        /* нагрудник: солнце на золоте */ b.poly([cx - w * .92, cy, cx - w * .3, cy - 1.4, cx + w * .56, cy - 1.4, cx + w * .96, cy + .4, hx + w * .86, hy, hx - w * .84, hy], (x, y) => { const u = (x + .5 - lerp(cx, hx, clamp((y - cy) / (hy - cy || 1), 0, 1))) / w; return A[clamp(u > .5 ? 4 : u > -.1 ? 3 : u > -.6 ? 2 : 1, 0, 5)]; }); const x = cx + w * .22, y = cy + 4.6; for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .2; b.set(rn(x + Math.cos(a) * 3.4), rn(y + Math.sin(a) * 3.4), A[1]); } b.ellipse(x + .5, y + .5, 1.8, 1.8, S[5]);
        b.rect(hx - w * .95, hy - 1, rn(w * 1.9), 2, L[4]); b.rect(hx - w * .95, hy, rn(w * 1.9), 1, A[1]);
      },
    } },
  mani: {
    k: 1.04, head: 'mani', headY: 3, torso: cloth(three(GD.night)), sleeve: three(GD.night), cuff: [GD.sil[1], GD.sil[2], GD.sil[4]], legs: three(GD.night, 0), boots: [GD.sil[0], GD.sil[1], GD.sil[3]], bootTop: .2, belt: [GD.sil[1], GD.sil[5]], skin: [hex('#5b6a8e'), hex('#8d9dc2'), hex('#c4d2ea')], cape: [GD.night[0], GD.night[1], GD.night[3]], capeW: 7.6, weapon: 'moonblade', w: 5.7, arm: 2, seed: 203,
    tails: flowing([GD.night[1], GD.night[2], GD.night[3]], 4.2),
    fx: {
      back: nimbusMoon, limb: bellSleeve(GD.night, GD.sil[4]), shoulder: plate([GD.sil[0], GD.sil[1], GD.sil[3], GD.sil[5]]),
      chest(b, q) {
        const { cx, cy, hx, hy, w } = q, D = GD.night, A = GD.sil; const at = gown(b, q, D, { y0: -2, w0: .94, w1: 9.2, lift: 2, k: 2, lines: [-.62, -.2, .3, .7] }); seam(b, at, .97, -.95, .95, A[3]); seam(b, at, .9, -.94, .94, A[1]);
        for (const [u, t] of [[-.6, .5], [-.2, .72], [.3, .4], [.62, .66], [-.44, .3], [.1, .56]]) { const e = at(u, t); b.set(rn(e[0]), rn(e[1]), A[4]); }
        /* серебряный ворот углом и месяц на груди */ b.poly([cx - w * .9, cy, cx - w * .3, cy - 2, cx + w * .7, cy - 2, cx + w * .98, cy + .4, cx + w * .3, cy + 6.4], (x) => A[x > cx + w * .4 ? 3 : x < cx - w * .2 ? 1 : 2]); b.poly([cx - w * .44, cy - 1.4, cx + w * .72, cy - 1.4, cx + w * .3, cy + 4], D[1]); { const x = cx + w * .28, y = cy + 7.6; for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) if (Math.hypot(u, v) < 2.5 && Math.hypot(u, v + 1.4) > 1.9) b.set(rn(x + u), rn(y + v), A[5]); }
        b.rect(hx - w * .95, hy - 1, rn(w * 1.9), 2, A[2]); b.rect(hx - w * .95, hy - 1, rn(w * 1.9), 1, A[4]);
      },
    } },
  storm: {
    k: 1.3, head: 'storm', headY: 4, torso: cloth(three(GD.storm), 'mail'), sleeve: [hex('#7c5638'), hex('#a87a54'), hex('#cf9f74')], cuff: [GD.gold[1], GD.gold[2], GD.gold[4]], legs: [GD.storm[0], GD.storm[1], GD.storm[2]], boots: ramp('#24190f #4d3520 #7a5a38'), bootTop: .15, belt: [hex('#2a1a10'), GD.gold[4]], skin: [hex('#7c5638'), hex('#a87a54'), hex('#cf9f74')], cape: [GD.storm[1], GD.storm[2], GD.storm[4]], capeW: 9, collar: [GD.storm[3], GD.storm[5]].concat(GD.storm[6]), weapon: 'bolt', w: 6, arm: 2.4, seed: 204,
    tails: [beard(1, 3.6, [GD.storm[3], GD.storm[4], GD.storm[5]], { y: 8, w: [2.5, 1], end: (b, e) => { b.rect(e.x - 1, e.y - 1, 3, 2, GD.gold[3]); b.set(rn(e.x), rn(e.y - 1), GD.gold[5]); } }), beard(3.8, 3, [GD.storm[3], GD.storm[5], GD.storm[6]], { y: 8, w: [1.9, .8], end: (b, e) => b.rect(e.x - 1, e.y - 1, 2, 2, GD.gold[3]) }), tress(-4.6, 6, 4.4, [GD.storm[2], GD.storm[3], GD.storm[4]], { w: [2.4, .9], rest: [14, 6, 0] })],
    fx: { shoulder: plate([GD.gold[0], GD.gold[2], GD.gold[3], GD.gold[5]]), cape: stormCloth,
      /* знак молнии на бицепсе */ limb: (b, A, E, H, r, part, far) => { if (part !== 'arm' || far) return; const p = u => [lerp(A[0], E[0], u), lerp(A[1], E[1], u)], a = p(.5), z = p(.95), c = hash2(Math.floor(G.t * 7), 2, 3) > .72 ? hex('#ffffff') : hex('#ffe98a'); b.path([a[0], a[1], a[0] + 1, a[1] + 2, a[0] - 1, a[1] + 2, z[0], z[1] + 1], c); },
      chest(b, q) {
      const { cx, cy, hx, hy, w, k } = q, A = GD.gold, S = GD.storm; /* пластинчатый пояс и юбка из кожаных полос */ for (let i = 0; i < 6; i++) { const x = lerp(hx - w * 1.04, hx + w * .82, i / 5), l = 7 + (i % 2), sw = (q.p.sway || 0) * .4; b.poly([x - 1.4, hy + .6, x + 2.2, hy + .6, x + 2 + sw, hy + l, x + .4 + sw, hy + l + 1.6, x - 1.4 + sw, hy + l], hex(i < 2 ? '#33231a' : i < 4 ? '#5a3f2a' : '#7a5a3c')); b.set(rn(x + .4 + sw), rn(hy + l - 1), A[3]); }
      b.rect(hx - w * .98, hy - 2, rn(w * 1.96), 3, hex('#2a1a10')); b.rect(hx - w * .98, hy - 2, rn(w * 1.96), 1, hex('#5a3f2a')); b.rect(hx + w * .1, hy - 3, 5, 5, A[2]); b.rect(hx + w * .1, hy - 3, 5, 1, A[4]); b.path([hx + w * .1 + 3, hy - 2, hx + w * .1 + 1, hy, hx + w * .1 + 3, hy, hx + w * .1 + 1, hy + 1], hex('#fff7c0'));
      /* перевязь */ b.path([cx - w * .8, cy, hx + w * .8, hy - 3], hex('#33231a'), 3); b.path([cx - w * .8, cy - 1, hx + w * .8, hy - 4], hex('#6b4c33')); b.rect(cx + w * .02, cy + 5, 3, 3, A[3]);
    } } },
  noon: {
    k: 1.08, head: 'noon', headY: 3, torso: cloth([GD.linen[1], GD.linen[2], GD.linen[3]]), sleeve: [GD.linen[1], GD.linen[3], GD.linen[4]], cuff: [GD.poppy[0], GD.poppy[1], GD.poppy[2]], legs: [GD.linen[0], GD.linen[1], GD.linen[2]], boots: [hex('#b08c7e'), hex('#dcbda8'), hex('#f3dccb')], belt: [GD.poppy[1], GD.poppy[3]], skin: [hex('#b7977c'), hex('#dcc2a8'), hex('#f6e6d0')], weapon: 'noonscythe', w: 5.3, arm: 2, seed: 205,
    tails: [{ at: 'head', x: -4.6, y: 5, len: 6.6, c: [GD.straw[2], GD.straw[3], GD.straw[4]], w: [2.3, 1.9], rest: [8, 2, 0], k: [.24, .18, .14], lo: -.5, hi: 1.2, z: 'back', paint: braidArt }, strip(3, 0, 4.2, [GD.poppy[0], GD.poppy[1], GD.poppy[2]], { w: [1.3, 1.5] }), strip(4.8, 0, 3.4, [GD.poppy[0], GD.poppy[2], GD.poppy[3]], { w: [1.1, 1.3], rest: [4, 0, 0] })],
    fx: { limb: bellSleeve([GD.linen[1], GD.linen[2], GD.linen[3]], GD.poppy[1]),
      chest(b, q) {
        const { cx, cy, hx, hy, w } = q, L = GD.linen, S = GD.straw, R = GD.poppy; const at = gown(b, q, L, { y0: -3, w0: .9, w1: 10.8, lift: 0, k: 3, lines: [-.74, -.42, -.1, .3, .7], sway: 1.8 });
        /* вышивка по подолу, снизу платье выгорело до соломы */ for (let i = -11; i <= 11; i++) { const e = at(i / 11.6, .86), m = i & 1; b.rect(e[0], e[1] + m, 1, 2, R[1]); if (!m) b.set(rn(e[0]), rn(e[1] + 3), R[2]); } seam(b, at, .8, -.95, .95, R[1]); for (let i = -9; i <= 9; i++) { const e = at(i / 9.4, 1); b.path([e[0], e[1] - 3 - (i & 1) * 2, e[0] + (i & 1 ? 1 : 0), e[1]], S[i % 3 ? 3 : 4]); }
        b.poly([cx - w * .44, cy - 1.8, cx + w * .66, cy - 1.8, cx + w * .5, cy + 2, cx + w * .1, cy + 3, cx - w * .3, cy + 1.6], hex('#e9d3ba')); b.path([cx - w * .5, cy - 1, cx - w * .3, cy + 2.4, cx + w * .1, cy + 3.8, cx + w * .56, cy + 2.4, cx + w * .74, cy - 1], R[1]); b.path([cx + w * .1, cy + 4, lerp(cx, hx, .8) + w * .1, hy - 3], R[0]); for (let i = 0; i < 3; i++) b.rect(cx + w * .1 - 1, cy + 5 + i * 2.4, 3, 1, R[2]);
        b.rect(hx - w * .95, hy - 2, rn(w * 1.9), 3, R[1]); b.rect(hx - w * .95, hy - 2, rn(w * 1.9), 1, R[2]); for (let i = 0; i < 5; i++) b.set(rn(hx - w * .7 + i * w * .34), rn(hy - 1), S[5]);
      } } },
});
/* голая кость вместо рук и ног: две кости с суставами */
const boneLimb = (b, S, E, H, r, part, far, k) => { const c = far ? GD.bone[1] : GD.bone[3], h = far ? GD.bone[2] : GD.bone[5]; for (const [A, B] of [[S, E], [E, H]]) { b.capsule(A[0], A[1], .95 * k, B[0], B[1], .85 * k, c); b.line(A[0], A[1] - .6, B[0], B[1] - .6, h); } for (const q of part === 'arm' ? [E] : [E, H]) b.ellipse(q[0], q[1], 1.5 * k, 1.4 * k, h); };
const NOCLOTH = [0, 0, 0];
Object.assign(LOOK, {
  grave: {
    k: 1.2, head: 'grave', headY: 4, torso: cloth(three(GD.crypt, 0)), sleeve: three(GD.crypt, 0), cuff: [GD.bone[1], GD.bone[2], GD.bone[4]], legs: three(GD.crypt, 0), boots: three(GD.crypt, 0), belt: [GD.bone[1], GD.bone[4]], skin: [GD.bone[1], GD.bone[2], GD.bone[4]], cape: [GD.crypt[0], GD.crypt[1], GD.crypt[3]], capeW: 7.6, weapon: 'gravestaff', w: 5.8, arm: 2.1, seed: 206,
    tails: [{ at: 'staff', x: 40.4, y: 11.6, len: 1.6, c: [GD.gold[1], GD.gold[2], GD.gold[4]], w: [.6, .6], rest: [0, 0], z: 'front', air: .5, bend: .4, end: (b, e) => { const x = rn(e.x), y = rn(e.y), g = GD.gold; b.rect(x - 2, y, 5, 2, g[3]); b.rect(x - 3, y + 2, 7, 4, g[2]); b.rect(x - 3, y + 2, 2, 4, g[4]); b.rect(x - 4, y + 6, 9, 2, g[3]); b.rect(x - 4, y + 7, 9, 1, g[1]); b.rect(x, y + 8, 1, 2, g[1]); } }, strip(-3, 1, 4, three(GD.crypt, 2), { w: [1.6, 1.8] })],
    fx: { limb: bellSleeve(GD.crypt, GD.bone[3]), head: (b, on) => { [[-3.4, -7.6], [1.6, -7.6], [5.6, -7.6]].forEach(([x, y], i) => { const p = on(x, y), s = Math.sin(G.t * 11 + i * 2) * .5 + Math.sin(G.t * 5.3 + i) * .4, X = rn(p[0]), Y = rn(p[1]); b.set(X, Y, hex('#fff3b8')); b.set(X, Y - 1, hex('#ffd36a')); b.set(rn(X + s), Y - 2, hex('#ffa53a')); if (Math.sin(G.t * 9 + i * 3) > 0) b.set(rn(X + s), Y - 3, hex('#e8702a')); }); }, chest(b, q) {
      const { cx, cy, hx, hy, w } = q, D = GD.crypt, B = GD.bone; const at = gown(b, q, D, { y0: -2, w0: .96, w1: 10.4, lift: 0, k: 2, lines: [-.7, -.44, .66] }); for (let i = 0; i < 9; i++) { const e = at(-1 + i / 4, 1); b.set(rn(e[0]), rn(e[1]), 0); }
      /* епитрахиль с черепами */ const a0 = at(-.16, 0), a1 = at(.5, 0), z0 = at(-.2, .9), z1 = at(.36, .9); b.poly([a0[0], cy + 1, a1[0], cy + 1, z1[0], z1[1], (z0[0] + z1[0]) / 2, z1[1] + 3, z0[0], z0[1]], (x, y) => B[x > (a0[0] + a1[0]) / 2 + 1 ? 3 : 2]); for (const t of [.3, .56, .8]) { const e = at(.12, t), x = rn(e[0]) - 1, y = rn(e[1]) - 1; b.rect(x - 1, y, 4, 3, D[1]); b.rect(x - 1, y, 4, 2, B[5]); b.set(x - 1, y + 1, D[0]); b.set(x + 2, y + 1, D[0]); b.set(x, y + 2, B[4]); b.set(x + 1, y + 2, B[4]); }
      /* рёбра поверх рясы — чужие */ for (let i = 0; i < 4; i++) { const y = cy + 1.4 + i * 2.5; b.path([cx - w * .96, y + 1.6, cx - w * .5, y, cx - w * .1, y + .6], B[i ? 3 : 4]); b.path([cx + w * .98, y + 1, cx + w * .74, y - .2, cx + w * .5, y + .4], B[4]); }
      /* нитка фаланг вместо пояса */ for (let x = -w * .95; x < w * .95; x += 2) b.rect(hx + x, hy - 1 + ((rn(x) & 2) ? 1 : 0), 1, 2, B[4]);
    } } },
  reaper: {
    head: 'reaper', headY: 3, torso: { r: [GD.linen[0], GD.linen[1], GD.linen[2], GD.linen[3]], weave: shroud }, sleeve: [GD.linen[0], GD.linen[1], GD.linen[2]], cuff: [GD.poppy[0], GD.poppy[1], GD.poppy[2]], legs: ramp('#2a2419 #4e4531 #74684a'), boots: ramp('#4a3511 #7a5a1f #ad8736'), bootTop: .35, belt: [GD.poppy[1], GD.poppy[3]], skin: [hex('#6f4a2c'), hex('#9b6c44'), hex('#c08a58')], weapon: 'scythe', w: 6, arm: 2.2, rag: 1, seed: 207,
    tails: [strip(-2.4, 1, 3.2, [GD.poppy[0], GD.poppy[1], GD.poppy[2]], { w: [1.2, 1.3] }), tress(-4.6, 5, 2.8, [GD.linen[0], GD.linen[1], GD.linen[2]], { w: [1.8, 1.4], rest: [30, 14, 4] })],
    fx: { chest(b, q) { const { cx, cy, hx, hy, w } = q, R = GD.poppy; b.path([cx + w * .3, cy - 1, cx + w * .3, cy + 6], R[1], 2); for (let i = 0; i < 3; i++) b.set(rn(cx + w * .3 + (i & 1)), rn(cy + i * 2.4), R[3]); for (let i = -3; i <= 3; i++) b.rect(hx + i * 1.9 - .5, hy + 3 + (i & 1), 1, 1, R[1]); /* брусок в чехле у пояса */ b.rect(hx - w * .7, hy, 3, 5, hex('#4d3520')); b.rect(hx - w * .7, hy, 3, 1, hex('#8a6a44')); b.rect(hx - w * .7 + 1, hy - 2, 1, 2, hex('#a7aea6')); } } },
  runner: {
    k: 1.02, head: 'runner', headY: 4, torso: cloth(three(GD.teal, 0)), sleeve: three(GD.teal, 0), cuff: [GD.gold[1], GD.gold[2], GD.gold[3]], legs: three(GD.crypt, 0), boots: OLDBOOT, belt: [hex('#2a1a10'), GD.gold[4]], skin: BONEHAND, cape: [GD.teal[0], GD.teal[1], GD.teal[2]], capeW: 6.8, weapon: 'runestaff', w: 5.6, arm: 2, seed: 208,
    tails: [beard(2.4, 3.4, [hex('#4d4a45'), hex('#8a867b'), hex('#c3beae')], { y: 7, w: [2.2, .6] })],
    fx: { limb: bellSleeve(GD.teal, GD.gold[2]), chest(b, q) {
      const { cx, cy, hx, hy, w } = q, D = GD.teal, A = GD.gold; const at = gown(b, q, D, { y0: -2, w0: .95, w1: 9.4, lift: 1, k: 2, lines: [-.66, -.3, .1, .6] }); seam(b, at, .97, -.94, .94, A[1]); for (const u of [-.7, -.4, -.1, .2, .5, .8]) { const e = at(u, .88); b.rect(e[0], e[1], 1, 3, A[2]); b.set(rn(e[0] + 1), rn(e[1] + (u * 10 & 1)), A[2]); }
      /* связка костяных рун на поясе */ b.rect(hx - w * .95, hy - 1, rn(w * 1.9), 2, hex('#2a1a10')); for (const [u, l] of [[-.5, 5], [-.14, 7], [.3, 5]]) { const x = hx + w * u, y = hy + 1; b.path([x, y, x, y + l - 3], GD.linen[1]); b.rect(x - 1, y + l - 3, 3, 4, GD.bone[4]); b.set(rn(x), rn(y + l - 2), EYE_RUNE); b.set(rn(x), rn(y + l - 1), EYE_RUNE); }
    } } },
  skull: {
    head: 'skull', headY: 3, torso: cloth(NOCLOTH), sleeve: NOCLOTH, legs: NOCLOTH, boots: [0, GD.bone[3], GD.bone[5]], bootTop: .92, belt: [0, 0], skin: [GD.bone[1], GD.bone[2], GD.bone[4]], weapon: 'rusty', w: 5.4, arm: 1.6, seed: 209,
    tails: [strip(-1, 0, 3.4, three(GD.blood, 0)), strip(1.6, 0, 2.6, three(GD.blood, 0), { rest: [2, 0, 0] })],
    fx: { limb: boneLimb, chest(b, q) {
      const { cx, cy, hx, hy, w } = q, B = GD.bone, K = hex('#17110c'); b.poly([cx - w * .8, cy - 1, cx + w * .86, cy - 1.4, cx + w * .96, cy + 5, cx + w * .3, cy + 8.6, cx - w * .7, cy + 6.4], K);
      /* хребет, таз, ключица, рёбра: ближние светлее */ for (let i = 0; i < 6; i++) { const t = i / 5, x = lerp(cx - w * .24, hx - w * .1, t), y = lerp(cy + 5, hy - 1, t); b.rect(x - 1, y, 3, 2, B[i & 1 ? 2 : 3]); } b.poly([hx - w * .7, hy - 2, hx + w * .74, hy - 2, hx + w * .5, hy + 2.4, hx + w * .1, hy + .6, hx - w * .4, hy + 2.4], (x, y) => B[y < hy ? 4 : 2]); b.path([cx - w * .8, cy - .4, cx + w * .3, cy + .2, cx + w * .92, cy - 1.2], B[4], 2);
      for (let i = 0; i < 4; i++) { const y = cy + 1.6 + i * 1.9, r = w * (.92 - i * .1); b.path([cx - r * .84, y + .6, cx - r * .3, y + 1.2, cx + r * .4, y + 1, cx + r, y - .6], B[i ? 4 : 5]); b.set(rn(cx + r), rn(y - .6), B[2]); } b.rect(cx + w * .24, cy, 1, 8, B[2]); b.rect(hx - w * .7, hy - 1, rn(w * 1.4), 2, GD.blood[1]); b.rect(hx - w * .7, hy - 1, rn(w * 1.4), 1, GD.blood[2]);
    } } },
  snorri: {
    head: 'snorri', headY: 3, torso: cloth(three(FKR.moss)), sleeve: three(FKR.moss), cuff: [hex('#4c3f33'), hex('#7d6a55'), hex('#c9b69c')], legs: three(FKR.hide, 0), boots: three(FKR.boot), bootTop: .2, belt: [FKR.boot[1], FKR.gold[3]], skin: skinMan, weapon: 'crook', w: 7.8, arm: 2.6, seed: 210,
    fx: {
      /* короб за спиной: ящички, медный котёл, скатка, фонарь и вымпел */
      back(b, q) {
        const x = q.cx - q.w * 2.6, y = q.cy - 17, W = HUE.wood, g = GD.gold, s = Math.sin(G.t * 2.1) * .5; b.rect(x - 1, y + 2, 17, 34, W[1]); b.rect(x, y + 3, 15, 32, W[3]); b.rect(x, y + 3, 4, 32, W[2]); b.rect(x + 13, y + 3, 2, 32, W[4]);
        for (const [Y, h] of [[4, 7], [12, 7], [20, 7], [28, 6]]) { b.rect(x + 1, y + Y, 13, h, W[1]); b.rect(x + 2, y + Y + 1, 5, h - 2, W[4]); b.rect(x + 8, y + Y + 1, 5, h - 2, W[4]); b.rect(x + 2, y + Y + 1, 5, 1, W[6]); b.rect(x + 8, y + Y + 1, 5, 1, W[6]); b.set(x + 4, y + Y + 3, g[4]); b.set(x + 10, y + Y + 3, g[4]); }
        for (const [X, Y, c] of [[2, 13, GD.poppy[1]], [8, 21, GD.teal[3]], [8, 5, GD.corn[1]]]) { b.rect(x + X, y + Y, 5, 5, W[0]); b.rect(x + X + 1, y + Y + 1, 3, 4, c); b.set(x + X + 1, y + Y + 1, hex('#ffffff')); }
        /* скатка сверху */ b.capsule(x - 1, y - .4, 3.6, x + 16, y - .4, 3.6, GD.poppy[1]); b.capsule(x - 1, y - 1.6, 1.6, x + 16, y - 1.6, 1.6, GD.poppy[2]); for (const X of [3, 11]) b.rect(x + X, y - 4, 2, 8, FKR.boot[3]); b.ellipse(x + 17, y - .4, 2.4, 3.2, GD.poppy[2]); b.ellipse(x + 17, y - .4, 1.2, 1.7, GD.poppy[0]);
        /* котёл и фонарь сбоку */ const X = x - 3 + s, Y = y + 20; b.path([x, y + 14, X, Y - 1], FKR.hide[3]); b.ellipse(X, Y + 3, 4.4, 4, g[1]); b.ellipse(X - .4, Y + 2.6, 3.6, 3.2, g[2]); b.rect(X - 4, Y - .6, 9, 2, g[3]); b.rect(X - 3, Y + 1.4, 1, 3, g[4]);
        const U = x + 1 - s, V = y - 15; b.path([x + 3, y - 3, x + 3, V], FKR.wood[2], 2); b.path([x + 3, V, x - 3, V], FKR.wood[2]); b.rect(x - 5 - s, V + 2, 5, 6, hex('#2a2118')); b.rect(x - 4 - s, V + 3, 3, 4, hex('#ffcf6a')); b.rect(x - 4 - s, V + 5, 3, 2, hex('#fff2b8')); b.rect(x - 4 - s, V + 1, 3, 1, g[3]); b.poly([x + 5, V, x + 14, V + 2 + s, x + 11, V + 4 + s * 2, x + 14, V + 6 + s, x + 5, V + 7], GD.corn[1]); b.path([x + 5, V, x + 14, V + 2 + s], GD.corn[2]); b.rect(x + 6, V + 3, 3, 1, g[4]);
      },
      chest(b, q) {
        const { cx, cy, hx, hy, w } = q, M = FKR.moss, F = [hex('#2f261e'), hex('#4c3f33'), hex('#7d6a55'), hex('#a8937a'), hex('#c9b69c')]; const at = gown(b, q, M, { y0: -3, w0: .98, w1: 9.6, lift: 8, k: 2, lines: [-.5, .5] }); for (let i = -9; i <= 9; i++) { const e = at(i / 9.6, .97); b.rect(e[0], e[1] - 1 + (hash2(i, 1, 9) > .5 ? 1 : 0), 1, 3, F[2 + (i & 1)]); }
        b.poly([cx - w * .9, cy - 1.4, cx + w, cy - 1.4, cx + w * 1.12, hy - 1, cx + w * .8, hy + 2, hx - w * .92, hy + 2, hx - w, hy - 3], (x, y) => M[clamp((x > cx + w * .5 ? 3 : x < cx - w * .3 ? 1 : 2), 0, 4)]); b.path([cx + w * .34, cy - 1, hx + w * .36, hy + 3], F[1], 2); for (const t of [.2, .5, .8]) { const x = lerp(cx + w * .34, hx + w * .36, t), y = lerp(cy - 1, hy + 2, t); b.rect(x + 1, y, 3, 2, FKR.gold[2]); b.set(rn(x + 1), rn(y), FKR.gold[3]); }
        b.poly([cx - w * .96, cy + 1.4, cx - w * .4, cy - 2.4, cx + w * .8, cy - 2.4, cx + w * 1.04, cy + 1.4, cx + w * .5, cy + 3.4, cx - w * .5, cy + 3.4], (x, y) => F[clamp(2 + Math.round(vnoise(x / 1.6, y / 2, 77) * 3 - 1), 0, 4)]);
        b.rect(hx - w * .98, hy, rn(w * 1.96), 3, FKR.boot[1]); b.rect(hx - w * .98, hy, rn(w * 1.96), 1, FKR.boot[3]); b.rect(hx + w * .2, hy, 4, 3, FKR.gold[2]); b.rect(hx + w * .2, hy, 4, 1, FKR.gold[3]); b.rect(hx - w * .7, hy + 2, 4, 5, FKR.boot[2]); b.rect(hx - w * .7, hy + 2, 4, 1, FKR.boot[4]);
        /* лямки короба */ b.path([cx - w * .7, cy, cx - w * .5, hy - 1], FKR.boot[1], 2); b.path([cx + w * .72, cy + 1, cx + w * .82, hy - 2], FKR.boot[1], 2);
      },
    } },
});

/* ---------- движения: по тем же гладким кривым, что у героя ---------- */
const POSE_OF = {
  rking: { ln: -1, hdx: .4, nod: -2, ax: 7, ay: 12.6, ab: 4, wa: 62, bx: 14, by: 5, bb: 6, op2: .7, f1x: 3.6, f2x: -3.2 },
  sol: { ln: 2, hy: 1, hdx: .6, ax: 11, ay: 5, ab: 4, wa: -54, bx: -8, by: 8, bb: -4, op2: .8, f1x: 6, f2x: -5 },
  mani: { ln: 0, hy: .6, hdx: .4, ax: 9, ay: 11, ab: 4, wa: 24, bx: -7, by: 9.6, bb: -4, op2: .5, f1x: 4.6, f2x: -5 },
  storm: { ln: 1, hy: .4, ax: 11, ay: 4, ab: 4, wa: -86, bx: -7, by: 10, bb: -4, f1x: 6, f2x: -5 },
  noon: { ln: 1, hdx: .4, nod: 1, ax: 11, ay: 7.4, ab: 5, wa: -82, two: 1, bx: 9, by: 9, f1x: 3, f2x: -3 },
  grave: { ln: 4, hx: -.6, hdx: 1, hdy: 1, nod: 6, ax: 11, ay: 4, ab: 4, wa: -86, bx: 7, by: 9, bb: 5, op2: .4, f1x: 3.4, f2x: -3.6 },
  reaper: { ln: 2, hy: 1, ax: 8, ay: 9, ab: 4, wa: -108, two: 1, bx: 9, by: 2, f1x: 5, f2x: -5 },
  runner: { ln: 3, hdx: .8, nod: 2, ax: 9, ay: 6, ab: 4, wa: -87, bx: 10, by: 5, bb: 5, op2: .5, f1x: 3.6, f2x: -3.4 },
  skull: { ln: 4, hy: 1, hdx: .8, nod: 3, ax: 9, ay: 9, ab: 4, wa: -26, bx: 6, by: 9, bb: 4, f1x: 5, f2x: -5 },
  snorri: { ln: 5, hx: -.6, hy: .8, hdx: 1.4, hdy: .6, nod: 3, ax: 12, ay: 5, ab: 4, wa: -88, bx: 9, by: 10, bb: 4, f1x: 4, f2x: -4 },
};
{
  const at = n => (t, o = {}, e) => K(t, { ...POSE_OF[n], ...o }, e), A = {}; let k = at('rking');
  /* король: стоит, как стоят те, кого не бьют. Свободной рукой чертит руну — и меч уже копьё */
  A.rkIdle = [k(0), k(1.9, { ay: 13.2, nod: 0, by: 4, ln: 0 }), k(3.8)];
  A.rkDraw = [k(0), k(.24, { ln: -3, hdx: -.2, nod: -5, bx: 14, by: -12, bb: 4, op2: 0 }, easeOut), k(.56, { ln: -1, nod: 0, bx: 14, by: 6, bb: 4, op2: 0 }), k(.74, { ln: -2, nod: -2, bx: 9, by: -5, bb: 4, op2: 0 }, easeOut), k(.9, { ln: -3, nod: -5, bx: 14, by: -12, bb: 4, op2: 0 }), k(1.08, { ln: -1, nod: -3, bx: 18, by: -5, bb: 3, op2: 0 }), k(1.3, { ln: 4, hdx: 1, nod: 2, bx: 17, by: -2, bb: 3, op2: 1, tw: -.3 }, easeOut), k(1.7, { ln: 3, hdx: 1, nod: 1, bx: 15, by: 0, bb: 3, op2: 1 }), k(2.1)];
  const pen = (n, S) => { const o = [k(0)]; for (const [t, bx, by, e, q] of S) o.push(k(t, { ln: q ?? -2, hdx: -.1, nod: by < -4 ? -5 : -1, bx, by, bb: 4, op2: 0 }, e)); o.push(k(1.3, { ln: 4, hdx: 1, nod: 2, bx: 17, by: -2, bb: 3, op2: 1, tw: -.3 }, easeOut), k(1.7, { ln: 3, hdx: 1, nod: 1, bx: 15, by: 0, bb: 3, op2: 1 }), k(2.1)); A[n] = o; };
  pen('rkDrawM', [[.24, 13, -12, easeOut], [.56, 13, 7], [.74, 13, -8, easeOut], [.9, 19, -3], [1.08, 13, 2]]); pen('rkDrawS', [[.24, 18, -12, easeOut], [.46, 12, -5], [.74, 18, -1], [1.08, 12, 7]]);
  A.rkCut = [k(0), k(.42, { ln: -8, hx: -4, hy: 2, tw: -1, hdx: -1, ax: -12, ay: -9, ab: -5, wa: -186, bx: 13, by: 2, f1x: 4, f1y: -3, f2x: -7 }, easeOut), k(.62, { ln: -9, hx: -4.6, hy: 2.4, tw: -1, hdx: -1, ax: -13, ay: -9, ab: -5, wa: -192, bx: 13.6, by: 1, f1x: 5, f1y: -4, f2x: -7 }), k(.74, { ln: 3.6, hx: 8, hy: 3, tw: 1, hdx: 1, ax: 19, ay: 8, ab: 2, wa: 46, bx: -9, by: 6, f1x: 14, f2x: -6 }, whip), k(1.04, { ln: 3.8, hx: 8, hy: 3.2, tw: 1, hdx: 1, ax: 17, ay: 11, ab: 2, wa: 62, bx: -9, by: 7, f1x: 14, f2x: -6 }), k(1.6)];
  A.rkThrust = [k(0, { ax: 9, ay: 6, wa: -82 }), k(.4, { ln: -7, hx: -5, hy: 3, tw: -.8, ax: -7, ay: 4, ab: 5, wa: -6, bx: 13, by: 2, two: 1, f1x: 6, f1y: -2, f2x: -8 }, easeOut), k(.58, { ln: -8, hx: -5.6, hy: 3.4, tw: -.9, ax: -9, ay: 4, ab: 5, wa: -4, bx: 12, by: 2, two: 1, f1x: 7, f1y: -3, f2x: -8 }), k(.68, { ln: 4, hx: 10, hy: 3.4, tw: .8, hdx: 1.2, ax: 20, ay: 3, ab: 2, wa: -1, two: 1, f1x: 16, f2x: -7 }, stab), k(1, { ln: 3.6, hx: 9.4, hy: 3.4, tw: .8, hdx: 1.2, ax: 18, ay: 4, ab: 2, wa: 1, two: 1, f1x: 16, f2x: -7 }), k(1.6, { ax: 9, ay: 6, wa: -82 })];
  A.rkSlam = [k(0, { ax: 4, ay: 7, wa: -128 }), k(.5, { ln: -10, hx: -4, hy: -1, tw: -.6, hdx: -1, nod: -8, ax: -3, ay: -14, ab: -4, wa: -150, two: 1, f1x: 4, f1y: -3, f2x: -6 }, easeOut), k(.72, { ln: -11, hx: -4.4, hy: -1.4, tw: -.6, hdx: -1, nod: -9, ax: -4, ay: -15, ab: -4, wa: -156, two: 1, f1x: 5, f1y: -4, f2x: -6 }), k(.84, { ln: 5.4, hx: 7, hy: 4.2, tw: .6, hdx: 1.4, hdy: .4, nod: 6, ax: 17, ay: 12, ab: 3, wa: 22, two: 1, f1x: 12, f2x: -6 }, whip), k(1.2, { ln: 5, hx: 7, hy: 4.4, tw: .6, hdx: 1.4, hdy: .4, nod: 7, ax: 16.6, ay: 12.4, ab: 3, wa: 24, two: 1, f1x: 12, f2x: -6 }), k(1.9, { ax: 4, ay: 7, wa: -128 })];
  /* Соль бьёт широко и шагает в удар; Мани отвечает снизу */
  k = at('sol'); A.soIdle = [k(0), k(1.1, { ay: 5.8, by: 7, hy: 1.5, wa: -50 }), k(2.2)];
  A.soCut = [k(0), k(.36, { ln: -7, hx: -4, hy: 2, tw: -1, hdx: -1, ax: -12, ay: -10, ab: -5, wa: -178, bx: 13, by: 3, f1x: 4, f1y: -4, f2x: -7 }, easeOut), k(.52, { ln: -8, hx: -4.4, hy: 2.4, tw: -1, hdx: -1, ax: -13, ay: -10, ab: -5, wa: -184, bx: 13, by: 2, f1x: 5, f1y: -5, f2x: -7 }), k(.63, { ln: 4, hx: 8, hy: 2.8, tw: 1, hdx: 1, ax: 19, ay: 7, ab: 2, wa: 42, bx: -10, by: 4, f1x: 14, f2x: -6 }, whip), k(.9, { ln: 4, hx: 8, hy: 3, tw: 1, hdx: 1, ax: 17, ay: 10, ab: 2, wa: 54, bx: -10, by: 6, f1x: 14, f2x: -6 }), k(1.4)];
  k = at('mani'); A.maIdle = [k(0), k(1.5, { ay: 11.6, by: 9, nod: 2 }), k(3)];
  A.maCut = [k(0), k(.34, { ln: 5, hx: -2, hy: 5, tw: -1, ax: -9, ay: 13, ab: 5, wa: 158, bx: 12, by: 4, f1x: 6, f2x: -8 }, easeOut), k(.5, { ln: 5, hx: -2.6, hy: 5.6, tw: -1, ax: -10, ay: 13, ab: 5, wa: 164, bx: 13, by: 3, f1x: 7, f1y: -3, f2x: -8 }), k(.61, { ln: -2, hx: 8, hy: 0, tw: 1, hdy: -1, ax: 18, ay: -8, ab: 3, wa: -48, bx: -9, by: 9, f1x: 15, f2x: -6, f2p: -.6 }, whip), k(.9, { ln: -4, hx: 8, hy: .4, tw: 1, hdy: -1, ax: 14, ay: -12, ab: 3, wa: -72, bx: -9, by: 9, f1x: 15, f2x: -6, f2p: -.6 }), k(1.5)];
  k = at('storm'); A.stIdle = [k(0), k(1.4, { ay: 4.6, hy: .9, by: 9.4 }), k(2.8)];
  A.stCall = [k(0), k(.44, { ln: -7, hx: -1, hy: -.8, hdx: -1, nod: -20, ax: 5, ay: -15, ab: 3, wa: -91, bx: -10, by: 5, op2: 1, jaw: .6 }, easeOut), k(1.24, { ln: -8, hx: -1, hy: -1, hdx: -1, nod: -22, ax: 5, ay: -15.6, ab: 3, wa: -90, bx: -11, by: 4, op2: 1, jaw: .8 }), k(1.62, { ln: -8, hx: -5, hy: 3, tw: -1, nod: 0, ax: -12, ay: -2, ab: 6, wa: -8, bx: 13, by: 0, op2: .4, f1x: 6, f1y: -3, f2x: -8 }, easeOut), k(1.8, { ln: -9, hx: -5.6, hy: 3.4, tw: -1, ax: -13, ay: -2, ab: 6, wa: -6, bx: 13, by: 0, op2: .4, f1x: 7, f1y: -4, f2x: -8 }), k(1.9, { ln: 5, hx: 8, hy: 2.8, tw: 1, hdx: 1.4, ax: 21, ay: 3, ab: 1, wa: 6, bx: -8, by: 6, f1x: 14, f2x: -7 }, stab), k(2.3, { ln: 4.6, hx: 7.6, hy: 2.8, tw: 1, hdx: 1.4, ax: 19, ay: 4, ab: 1, wa: 8, bx: -8, by: 7, f1x: 14, f2x: -7 }), k(3)];
  k = at('noon'); A.noIdle = [k(0), k(1.7, { ay: 8.2, ln: 0, nod: 4, wa: -85 }), k(3.4)];
  A.noReap = [k(0), k(.5, { ln: -8, hx: -4, hy: 1, tw: -1, hdx: -1, ax: -8, ay: -10, ab: -5, wa: -198, f1x: 3, f1y: -3, f2x: -6 }, easeOut), k(.72, { ln: -9, hx: -4.4, hy: 1.4, tw: -1, hdx: -1, ax: -9, ay: -10, ab: -5, wa: -204, f1x: 4, f1y: -4, f2x: -6 }), k(.86, { ln: 4, hx: 7, hy: 2.6, tw: 1, hdx: 1, ax: 18, ay: 5, ab: 2, wa: 6, f1x: 12, f2x: -6 }, whip), k(1.06, { ln: 4, hx: 7, hy: 2.8, tw: .8, hdx: 1, ax: 17, ay: 7, ab: 2, wa: 12, f1x: 12, f2x: -6 }), k(1.34, { ln: -3, hx: 3, hy: 2, tw: -.4, ax: 4, ay: 6, ab: 5, wa: 10, f1x: 13, f2x: -6 }, easeOut), k(1.9)];
  k = at('grave'); A.grIdle = [k(0), k(1.3, { ay: 4.6, hdy: 1.5, nod: 8 }), k(2.6)];
  A.grToll = [k(0), k(.42, { ln: 0, hdx: 0, hdy: 0, nod: -6, ax: 11, ay: -6, bx: 9, by: 6 }, easeOut), k(.6, { ln: -1, hdx: -.4, hdy: 0, nod: -8, ax: 11, ay: -7, bx: 9, by: 5 }), k(.7, { ln: 7, hy: 1.6, hdx: 1.6, hdy: 1.6, nod: 9, ax: 12, ay: 6, bx: 9, by: 7 }, stab), k(1, { ln: 3, hdx: .6, nod: 0, ax: 12, ay: 5, bx: 14, by: -4, bb: 3, op2: 1 }, easeOut), k(1.9, { ln: -2, hdx: -.4, nod: -9, ax: 12, ay: 4.6, bx: 14, by: -13, bb: 4, op2: 1, jaw: .7 }), k(2.5, { ln: -1, nod: -7, ax: 12, ay: 4.6, bx: 14, by: -12, bb: 4, op2: 1, jaw: .4 }), k(3.2)];
  k = at('reaper'); A.reIdle = [k(0), k(1.2, { ay: 9.6, by: 2.6, hy: 1.4 }), k(2.4)];
  A.reMow = [k(0, { ln: 8, hy: 2, tw: -.8, ax: -4, ay: 12, ab: 5, wa: 148, f1x: 7, f2x: -7 }), k(.5, { ln: 6, hx: -1, hy: 2.4, tw: -1, ax: -8, ay: 11, ab: 5, wa: 166, f1x: 7, f2x: -7 }, easeOut), k(.86, { ln: 12, hx: 2, hy: 3, tw: 1, ax: 15, ay: 11, ab: 3, wa: 34, f1x: 8, f2x: -6 }, whipL), k(1.14, { ln: 11, hx: 2, hy: 3, tw: 1, ax: 16, ay: 9, ab: 3, wa: 16, f1x: 8, f2x: -6 }), k(1.9, { ln: 8, hy: 2, tw: -.8, ax: -4, ay: 12, ab: 5, wa: 148, f1x: 7, f2x: -7 })];
  k = at('runner'); A.ruIdle = [k(0), k(1.4, { by: 4, hdy: .4, nod: 4 }), k(2.8)];
  A.ruCast = [k(0), k(.24, { ln: 0, nod: -4, bx: 18, by: -11, bb: 3, op2: 0 }, easeOut), k(.5, { ln: 1, nod: -1, bx: 11, by: -3, bb: 4, op2: 0 }), k(.78, { ln: 2, nod: 1, bx: 18, by: 5, bb: 3, op2: 0 }), k(1, { ln: -5, hx: -3, tw: -.6, nod: -3, bx: 7, by: -3, bb: 5, op2: .2, f1x: 4, f2x: -5 }, easeOut), k(1.18, { ln: -6, hx: -3.4, tw: -.7, nod: -3, bx: 6, by: -3, bb: 5, op2: .2, f1x: 4, f2x: -5 }), k(1.28, { ln: 11, hx: 4, hy: 1.6, tw: .6, hdx: 2, nod: 5, ay: 3, bx: 19, by: -3, bb: 2, op2: 1, f1x: 10, f2x: -5 }, stab), k(1.7, { ln: 9, hx: 3.6, hy: 1.4, tw: .5, hdx: 1.6, nod: 4, ay: 4, bx: 18, by: -2, bb: 2, op2: 1, f1x: 10, f2x: -5 }), k(2.3)];
  /* ᛁ: одна черта сверху вниз, потом ладонь бьёт в землю */
  A.ruIce = [k(0), k(.26, { ln: 0, nod: -5, bx: 17, by: -13, bb: 3, op2: 0 }, easeOut), k(.72, { ln: 2, nod: 3, bx: 17, by: 7, bb: 3, op2: 0 }), k(1, { ln: -4, hx: -2, hy: -.6, tw: -.5, nod: -5, bx: 10, by: -13, bb: 4, op2: .8, f1x: 4, f1y: -3, f2x: -5 }, easeOut), k(1.18, { ln: -5, hx: -2.4, hy: -.8, tw: -.6, nod: -6, bx: 9, by: -14, bb: 4, op2: .8, f1x: 5, f1y: -4, f2x: -5 }), k(1.28, { ln: 13, hx: 4, hy: 5, tw: .5, hdx: 2, hdy: 1, nod: 8, ay: -1, bx: 16, by: 15, bb: 2, op2: 1, f1x: 10, f2x: -6 }, stab), k(1.8, { ln: 12, hx: 3.8, hy: 4.8, tw: .5, hdx: 2, hdy: 1, nod: 7, ay: -1, bx: 16, by: 14.6, bb: 2, op2: 1, f1x: 10, f2x: -6 }), k(2.4)];
  /* ᛏ: древко вверх и два взмаха пера, потом бросок, как у копейщика */
  A.ruSpear = [k(0), k(.2, { ln: 2, nod: 2, bx: 13, by: 8, bb: 4, op2: 0 }, easeOut), k(.44, { ln: 0, nod: -5, bx: 13, by: -13, bb: 4, op2: 0 }), k(.6, { ln: 0, nod: -4, bx: 7.4, by: -6, bb: 5, op2: 0 }), k(.68, { ln: 0, nod: -5, bx: 13, by: -13, bb: 4, op2: 0 }), k(.84, { ln: 1, nod: -3, bx: 18.6, by: -6, bb: 3, op2: 0 }), k(1.02, { ln: -7, hx: -4, tw: -.9, nod: -4, ax: 12, ay: 2, bx: -8, by: -9, bb: 5, op2: .2, f1x: 6, f1y: -3, f2x: -7 }, easeOut), k(1.18, { ln: -8, hx: -4.6, tw: -1, nod: -4, ax: 13, ay: 1, bx: -9, by: -9, bb: 5, op2: .2, f1x: 7, f1y: -4, f2x: -7 }), k(1.28, { ln: 11, hx: 5, hy: 2, tw: .9, hdx: 2, nod: 4, ax: 2, ay: 2, bx: 20, by: -4, bb: 1, op2: 1, f1x: 12, f2x: -6 }, stab), k(1.66, { ln: 9, hx: 4.4, hy: 1.8, tw: .8, hdx: 1.6, nod: 4, ax: 3, ay: 3, bx: 18, by: -2, bb: 2, op2: 1, f1x: 12, f2x: -6 }), k(2.3)];
  A.ruReel = [k(0), k(.08, { ln: -9, hx: -5, hy: -1, tw: -.8, hdx: -3, hdy: -1, nod: -20, jaw: .9, ax: 6, ay: -8, wa: -104, bx: 10, by: -14, bb: 4, op2: 1, f1x: 1, f1y: -4, f2x: -10 }, easeOut), k(.34, { ln: -6, hx: -6, hy: 2, tw: -.5, hdx: -2, nod: 8, jaw: .5, ax: 8, ay: 0, wa: -98, bx: 9, by: -5, bb: 5, op2: 1, f1x: 3, f2x: -10 }), k(.8, { ln: 8, hx: -4, hy: 5, tw: .2, hdx: 2, hdy: 2, nod: 22, jaw: .3, ax: 10, ay: 0, wa: -84, bx: 6, by: 12, bb: 4, op2: .6, f1x: 5, f2x: -8 }), k(1.3, { ln: 6, hx: -3, hy: 4, hdx: 1.6, hdy: 1.6, nod: 14, ax: 10, ay: 1.4, wa: -85, bx: 7, by: 11, bb: 4, op2: .6, f1x: 5, f2x: -7 }), k(1.7)];
  k = at('skull'); A.skIdle = [k(0), k(.7, { ay: 9.8, nod: 6, hdx: 1.2 }), k(1.4)];
  A.skCut = [k(0), k(.34, { ln: -4, hx: -2, hy: 1.4, tw: -.8, hdx: -1, nod: -8, ax: -8, ay: -9, ab: -4, wa: -168, bx: 10, by: 5, jaw: .7, f1x: 3, f1y: -2, f2x: -6 }, easeOut), k(.52, { ln: -5, hx: -2.4, hy: 1.8, tw: -.9, hdx: -1, nod: -10, ax: -9, ay: -9, ab: -4, wa: -174, bx: 11, by: 4, jaw: .9, f1x: 4, f1y: -3, f2x: -6 }), k(.62, { ln: 8, hx: 5, hy: 2, tw: .8, hdx: 1.6, nod: 8, ax: 16, ay: 8, ab: 2, wa: 40, bx: -7, by: 6, f1x: 12, f2x: -6 }, whip), k(.86, { ln: 8, hx: 5, hy: 2.2, tw: .8, hdx: 1.6, nod: 9, ax: 14, ay: 11, ab: 2, wa: 58, bx: -7, by: 7, f1x: 12, f2x: -6 }), k(1.3)];
  A.skRise = [k(0, { ln: 24, hy: 8, hdx: 3, hdy: 3, nod: 22, ax: 14, ay: -8, wa: -80, bx: 16, by: -4, op2: 1, f1x: 4, f2x: -4 }), k(.6, { ln: 16, hy: 6, hdx: 2, hdy: 2, nod: 14, ax: 15, ay: 0, wa: -60, bx: 16, by: 6, op2: 1 }), k(1, { ln: -4, hy: 0, hdx: -1, nod: -16, ax: 8, ay: 9, wa: -10, bx: -4, by: 10, jaw: .9 }, easeOut), k(1.3, { ln: -3, hy: 0, hdx: -1, nod: -12, ax: 8, ay: 9, wa: -14, bx: -4, by: 10, jaw: .5 }), k(1.7)];
  k = at('snorri'); A.snIdle = [k(0), k(1.5, { ln: 6, hy: 1.2, hdy: 1, nod: 5 }), k(3)];
  A.snTalk = [k(0), k(.3, { ln: 3, nod: -4, bx: 15, by: 2, bb: 3, op2: 1, jaw: .6 }, easeOut), k(.7, { ln: 6, nod: 3, bx: 16, by: 5, bb: 3, op2: 1, jaw: .1 }), k(1.1, { ln: 2, nod: -5, bx: 14, by: -3, bb: 4, op2: 1, jaw: .7 }), k(1.7, { ln: 4, nod: 2, bx: 15, by: 3, bb: 3, op2: 1, jaw: .2 }), k(2.2, { ln: 5, nod: 6, bx: 10, by: 9, jaw: .5 }), k(2.7)];
  A.snLaugh = [k(0), k(.16, { ln: -4, hx: -1, hy: -.4, hdx: -1, nod: -16, jaw: .9, bx: 5, by: 8, bb: 5, op2: .6 }, easeOut), k(.34, { ln: -2, hy: 1, hdx: -.4, hdy: .6, nod: -8, jaw: .6, bx: 5, by: 9, bb: 5, op2: .6 }), k(.52, { ln: -5, hx: -1, hy: -.4, hdx: -1, nod: -18, jaw: 1, bx: 5, by: 8, bb: 5, op2: .6 }), k(.7, { ln: -2, hy: 1, hdx: -.4, hdy: .6, nod: -9, jaw: .6, bx: 5, by: 9, bb: 5, op2: .6 }), k(.88, { ln: -5, hx: -1, hy: -.2, hdx: -1, nod: -17, jaw: 1, bx: 5, by: 8, bb: 5, op2: .6 }), k(1.2, { ln: 3, hy: 1.4, nod: 4, jaw: .4, bx: 7, by: 9 }), k(1.6)];
  Object.assign(ANIM, A);
}
