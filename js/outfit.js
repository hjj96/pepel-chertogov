'use strict';
/* Одежда в деле: что даёт каждая вещь, сколько весит и бережёт, где её взять.
   Сами вещи нарисованы и описаны в wardrobe.js, здесь — то, что уже есть в игре. */

const WEARS = { head: 'Шлем', body: 'Доспех', feet: 'Сапоги', cape: 'Плащ', shield: 'Щит' };
/* что можно найти сейчас; остальное ждёт своих земель */
const RACK = { head: ['wander', 'wolf', 'raven'], body: ['mail', 'scout', 'rune'], feet: ['road', 'scout', 'iron'], cape: ['wander', 'fur'], shield: ['round', 'buckler', 'spike'] };
const QUIVER = ['sword', 'spear', 'axe', 'brand', 'hatchet'];
/* где искать — это видно в сумке, пока вещи нет */
const HOWTO = {
  'head:wolf': 'Белый волк носит эту шкуру. Уна сошьёт.', 'head:raven': 'В Чёрном бору лучник свил гнездо на дереве.', 'body:scout': 'Сундук в Чёрном бору, за ручьём, выше троп.', 'body:rune': 'Прочти все рунные камни тракта и поговори с Эйнаром.', 'feet:scout': 'Сундук в Чёрном бору, на настиле лучника.', 'feet:iron': 'Орм скуёт у огня.',
  'cape:fur': 'Три шкуры варга — и Уна сошьёт.', 'shield:buckler': 'Сундук над логовом стаи.', 'shield:spike': 'Орм скуёт, но сперва сапоги.', hatchet: 'Кто-то спрятал их в дупле. Мимо тролля не пройти.', spear: 'Сундук у могилы на лугу.', axe: 'Носит хускарл.', brand: 'Не всякий сундук — сундук.',
};
/* свойства: эти числа ложатся поверх MOD, пока вещь надета */
const PERK = {
  'head:raven': { hush: 1, surprise: .5 }, 'head:wolf': { keen: 1 }, 'body:scout': { regen: .4 }, 'body:rune': { mend: 6, gust: 1 }, 'feet:scout': { run: .25, sight: -.3 }, 'feet:iron': { quake: 1 },
  'cape:fur': { hide: .34 }, 'shield:buckler': { parry: .08, guard: .5 }, 'shield:spike': { thorn: 10 },
};
/* def, wt — итог по одежде; hurt — доля раны, regen — как быстро возвращаются силы, glide — длина кувырка */
{ const more = { mend: 0, hurt: 1, regen: 1, glide: 1, run: 1, sight: 1, lock: 1, hush: 0, keen: 0, quake: 0, gust: 0, hide: 0, thorn: 0, def: 0, wt: 0 }; Object.assign(MOD, more); Object.assign(MOD0, more); }
const wears = id => { const [s, k] = id.split(':'); return BAG.on[s] === k; }, hasWear = id => { const [s, k] = id.split(':'); return !!(BAG.gear[s] && BAG.gear[s].includes(k)); };
/* начальный набор — точка отсчёта: защита 17, вес 11 */
const DEF0 = 17, WT0 = 11, HEFT = [[8, 'лёгкий'], [14, 'обычный'], [99, 'тяжёлый']], heft = () => HEFT.find(h => MOD.wt <= h[0])[1];
function suit() {
  if (G.fall) { Object.assign(MOD, MOD0); P.L = LOOK.dawn; return; }
  const A = arm(), held = !A.off && !A.sling && !A.back; let def = 0, wt = 0;
  for (const s in BARE) { const id = s + ':' + BAG.on[s], it = wearOf(id); def += it.def || 0; if (s !== 'shield' || !A.off) wt += it.wt; if (s !== 'shield' || held) for (const k in PERK[id]) MOD[k] += PERK[id][k]; }
  if (A.off) MOD.guard += .5; const d = wt - WT0; MOD.def = def; MOD.wt = wt; MOD.hurt = clamp(1 - (def - DEF0) * .012, .4, 1.3); MOD.roll += d * .03; MOD.rollInv -= d * .004; MOD.regen -= d * .015; MOD.glide = 1 - d * .012;
  P.L = dressed({ ...BAG.on, arm: BAG.arm }); courtHem(P.L); if (A.off) P.L.shield = null;
}
function putOn(id) { const [s, k] = id.split(':'); BAG.on[s] = k; refit(); P.hp = Math.min(P.hp, maxHp()); G.offer = null; }
/* переодеться на ходу: миг — и вещь на плечах */
function dress(id) { P.nextWear = id; pSet('swap'); G.offer = null; }
function donned(id) { P.nextWear = null; putOn(id); lamp(P.x, P.y - 24, 70, '#ffe2a8', .3); for (let i = 0; i < 16; i++) part(P.x + rnd(-11, 11), P.y - rnd(4, 44), rnd(-14, 14), rnd(-40, -10), rnd(.4, .9), pick(C.gold), { g: -14, glow: true, floor: false }); }

/* ---------- свойства в бою ---------- */
const BEASTS = new Set(['warg', 'boar', 'corbie']);
/* сколько от удара дойдёт до тела */
const shelter = o => MOD.hurt * (MOD.hide && o.src && (BEASTS.has(o.src.type) || o.src.beast) ? 1 - MOD.hide : 1) * (o.hot ? lerp(1, MOD.fire, +o.hot) * (P.soak > 0 ? .4 : 1) : 1) * (o.it || o.dart ? MOD.dart : 1); /* hot — сколько в ударе огня */
/* шум: спящий слышит бег, перекат, прыжок и удар. Под капюшоном ворона шагов не слышно */
const noisy = () => P.sprint || P.state === 'roll' || P.state === 'land' && P.t < .05 || (!!ATK[P.state] || P.state === 'art') && P.t > .1;
const earshot = r => frozenStill() ? 12 : MOD.hush ? noisy() ? r * .6 : 15 : r;
/* волчье чутьё: ушёл в последний миг — следующий удар злее */
function scent() { if (!MOD.keen || P.keen > 0 || P.state !== 'roll' && P.state !== 'hop' || P.t > .34) return; P.keen = 2.6; snd('growl', P.x, .5); FX.text(P.x, P.y - 76, 'Чутьё', C.ember[3]); lamp(P.x, P.y - 30, 60, '#ffb060', .25); }
/* кованые сапоги: волна по земле валит тех, кто рядом */
function quake(x, g, hits) {
  FX.ring(x, g - 1, 74, '#e8e2c8', .34, .22); FX.ring(x, g - 1, 52, '#ffd98a', .26, .22); snd('rumble', x, .5); shake(4.4); for (const s of [-1, 1]) for (let i = 1; i < 6; i++) later(i * .028, () => { const u = x + s * i * 13; FX.dust(u, 4, 10, 46); if (i & 1) FX.stone(u, ground(u), 2, 90); });
  for (const f of G.foes) if (foeAlive(f) && !f.fly && !f.ledge && !hits.has(f) && Math.abs(f.x - x) < 70 + f.r && Math.abs(f.y - g) < 26) { hits.add(f); const dir = Math.sign(f.x - x) || P.face; f.hurt({ dmg: Math.round(13 * power()), poise: 34, dir, w: 1.3, fell: !f.boss && !f.heavyBody }); if (!f.boss) f.vx = dir * (f.heavyBody ? 60 : 130); }
}
/* рубаха мастера: отбитый удар расходится волной */
function gust(x, y, src) {
  FX.ring(P.x, y, 88, '#9fe4f2', .4, .8); FX.ring(P.x, y, 60, '#e6fbff', .24, .8); lamp(P.x, y, 120, '#8fd8ea', .3); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; part(P.x + Math.cos(a) * 14, y + Math.sin(a) * 12, Math.cos(a) * 190, Math.sin(a) * 120, rnd(.25, .5), pick([hex('#9fe4f2'), hex('#e6fbff'), hex('#5fb0c8')]), { drag: 3, glow: true, floor: false }); }
  for (const f of G.foes) if (f !== src && foeAlive(f) && !f.boss && Math.abs(f.x - P.x) < 86 + f.r && Math.abs(f.y - P.y) < 60) { const dir = Math.sign(f.x - P.x) || P.face; f.hurt({ dmg: 5, poise: 40, dir, w: 1.1 }); f.vx = dir * (f.heavyBody ? 90 : 210); f.jolt(dir, 1); }
}
/* шип в середине щита */
function thorn(f) { later(.03, () => { if (!foeAlive(f) || Math.abs(f.x - P.x) > 64 + f.r) return; const dir = Math.sign(f.x - P.x) || P.face, x = P.x + dir * 16, y = P.y - 25; f.hurt({ dmg: MOD.thorn, poise: 7, dir, w: .8, thrust: true, cut: 2 }); FX.gash(x + dir * 5, y, dir, 2, f.gore, 1.1); snd('stab', x, .6); }); }

/* ---------- мастера стоянки ---------- */
REST.hide = { name: 'Шкура варга', what: 'Из трёх таких Уна сошьёт меховой плащ.' }; REST.white = { name: 'Белая шкура', what: 'Отнеси Уне на стоянку: выйдет волчья голова.' }; REST.copper = { name: 'Двергская медь', what: 'Лист с груди медного стража. Отнеси Орму на стоянку: выйдут латы.' };
const HIDES = 3, FORGE = [['feet:iron', 150], ['shield:spike', 240]], STONES = 4;
const npc = who => NPCS.find(n => n.who === who), readAll = () => { let n = 0; for (let i = 0; i < STONES; i++) n += G.taken['road' + i] ? 1 : 0; return n; };
/* кто из мастеров готов помочь прямо сейчас */
function craftOf(who) {
  if (who === 'una') return BAG.stuff.white && !hasWear('head:wolf') ? { id: 'head:wolf', s: 'Отдать белую шкуру', pay: () => { BAG.stuff.white = 0; } } : BAG.stuff.hide >= HIDES && !hasWear('cape:fur') ? { id: 'cape:fur', s: 'Отдать три шкуры', pay: () => { BAG.stuff.hide = 0; } } : null;
  if (who === 'orm') { if (BAG.stuff.copper && !hasWear('body:plate')) return { id: 'body:plate', s: 'Отдать двергскую медь', pay: () => { BAG.stuff.copper = 0; } }; const q = FORGE.find(([id]) => !hasWear(id)); return q ? { id: q[0], cost: q[1], s: `${wearOf(q[0]).name}: ${q[1]} углей`, pay: () => { G.embers -= q[1]; } } : null; }
  return readAll() >= STONES && !hasWear('body:rune') ? { id: 'body:rune', s: 'Взять рубаху мастера', pay() { } } : null;
}
/* пока работа не сделана, мастер сам о ней заговорит: [строка, сказать первой] */
const ASK = {
  una: () => { const n = BAG.stuff.hide | 0; return BAG.stuff.white && !hasWear('head:wolf') ? ['Белый волк? Давай шкуру, выйдет славный капюшон.', 1] : hasWear('cape:fur') ? null : n >= HIDES ? ['Вижу, шкуры собрал. Давай сюда.', 1] : n ? [n === 1 ? 'Ещё две шкуры варга, и плащ твой.' : 'Ещё одна шкура варга, и плащ твой.', 1] : ['Принеси три шкуры варга, сошью плащ. Волку его не прокусить.', 0]; },
  orm: () => { const q = FORGE.find(([id]) => !hasWear(id)); return BAG.stuff.copper && !hasWear('body:plate') ? ['Двергская медь! Дай сюда. Выйдут латы, каких у людей нет.', 1] : !q ? null : [q[0] === 'feet:iron' ? 'Неси углей, скую сапоги. Спрыгнешь — земля дрогнет.' : 'Ещё углей, и будет тебе щит с шипом.', G.embers >= q[1] ? 1 : 0]; },
  einar: () => { const n = readAll(); return hasWear('body:rune') ? null : n >= STONES ? ['Все камни прочёл? Тогда рубаха мастера твоя.', 1] : n ? [`Читаешь руны? ${['', 'Остался один камень.', 'Осталось два камня.', 'Осталось три камня.'][STONES - n]}`, 1] : ['У тракта стоят четыре рунных камня. Прочти все и вернись.', 0]; },
};
/* молва: о чём говорят у костра, пока герой сам этого не нашёл */
const TALES = [];
const linesOf = n => { const home = LAND.id === 'road', T = !G.bossDead ? TALES.filter(q => (q.land || 'road') === LAND.id && q.who === n.who && q.on()).map(q => q.s) : [], K = G.bossDead ? n.win : n.say, k = T.length ? [K[0], ...T, ...K.slice(1)] : K, a = ASK[n.who] && home && ASK[n.who](); return !a ? k : a[1] ? [a[0], ...k] : [k[0], a[0], ...k.slice(1)]; };
const THANKS = { una: 'Держи. Шов двойной, зубам не по силам.', orm: 'Готово. Жарко вышло, зато на века.', einar: 'Все камни прочёл? Тогда рубаха твоя.' };
/* отдал — мастер отвернулся к делу — вещь в руках */
function craft(who, q) {
  const n = npc(who); if (q.cost && G.embers < q.cost) { snd('no'); FX.text(P.x, P.y - 60, 'Углей мало', C.ember[2]); return; }
  const s = who === 'orm' ? -1 : Math.sign(P.x - n.x) || 1, x = n.x + s * (who === 'orm' ? 21 : 24); /* справа от Орма огонь */ strollTo(x, () => {
    P.face = -s; P.inv = 9; pSet('cast'); q.pay(); const hot = who === 'orm';
    for (let i = 0; i < 9; i++) later(.3 + i * .05, () => part(P.x - s * 12, P.y - 22, -s * rnd(20, 50), rnd(-50, -10), rnd(.4, .7), pick(hot ? C.ember : C.gold), { g: 60, glow: true, floor: false }));
    for (let i = 0; i < 3; i++) later(.55 + i * .3, () => { snd(hot ? 'clang' : who === 'una' ? 'page' : 'rally', n.x, hot ? .5 : .7); if (hot) FX.sparks(n.x + 14, n.y - 14, 1, 9); else FX.ring(n.x + 10, n.y - 22, 12, '#ffe2a8', .2); });
    later(1.5, () => { gain(q.id); n.bark = THANKS[who]; n.talk = 5.2; n.cd = 8; lamp(P.x, P.y - 26, 110, '#ffe2a8', .5); if (P.state === 'cast') pSet('move'); P.inv = .3; saveGame(); });
  });
}
function campPrompt() {
  if (P.x > 340 || G.trans || G.offer) return null; for (const who of ['orm', 'una', 'einar']) { const n = npc(who); if (n && Math.abs(P.x - n.x) < 26 && level(n.y, 30)) { const q = craftOf(who); if (q) return { s: q.s, x: n.x, run: () => craft(who, q) }; } } return null;
}

/* ---------- вещь отдельно от героя: ячейка в сумке и подпись о находке ---------- */
headArt('none', ['..', '..'], {});
const DUMMY = { front: pose({ bare: true, noShield: true, ax: -8, ay: 10, ab: -3, bx: 9, by: 10, bb: 3, f1x: -5, f2x: 6 }), legs: pose({ bare: true, noShield: true, ax: -3, ay: -14, ab: -4, bx: 6, by: -14, bb: -4, f1x: -5.6, f2x: 6.4 }), back: pose({ bare: true, noShield: true, rear: true, ax: -9, ay: 10, ab: -3, bx: 9, by: 10, bb: 3, f1x: -4, f2x: 5 }) };
/* фигура на ровном месте: одежда успевает лечь */
function mannequin(on, p, o = {}) {
  const A = new Actor(0, 'hero', 190, 160, 80, 130); A.floor = () => 0; A.x = -9e3; A.y = 0; A.L = { ...dressed({ ...BARE, ...on }), ...o.L }; if (!A.L.cape) A.cape = null; else if (o.hang) A.cape = new Chain(4.6, { ...CAPE, rest: [3, 2, 1, 1, 0] }); A.state = 'x'; const t = G.t, f = G.ft; G.t = 3; for (let i = 0; i < 14; i++) { G.t += 1 / 60; G.ft += 1 / 60; A.simCloth(1 / 60); A.paint({ ...p }, 'x'); } G.t = t; G.ft = f; return A;
}
const CUTOUT = { head: [68, 82], body: [68, 101], feet: [69, 109], cape: [68, 102] };
function wearIcon(id) {
  const [s, k] = id.split(':'), b = new Buf(24, 24);
  if (s === 'shield') { const L = dressed({ ...BARE, shield: k }); drawShield(b, 12, 12, (L.shield.r || 8.5) * 1.08, 1, L); b.outline(INK); return b; }
  const A = mannequin({ [s]: k }, s === 'cape' ? DUMMY.back : s === 'feet' ? DUMMY.legs : DUMMY.front, s === 'head' ? {} : { hang: true, L: { head: 'none', plume: null, ...(s === 'cape' ? { capeW: 9.4 } : { cape: null }) } }), [x0, y0] = CUTOUT[s]; for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) b.d[y * 24 + x] = A.buf.get(x0 + x, y0 + y); return b;
}
