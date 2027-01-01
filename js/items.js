'use strict';
/* Снаряжение, сундуки и находки.
   Оружие — набор приёмов для ATK, обереги меняют числа в MOD, припасы лежат в быстрой ячейке. */

/* ---------- оружие ---------- */
const SWORD = { ...ATK };
/* hold — как оружие несут: покой, бег, щит; sling — щит за спиной, обе руки на древке; pips — урон, длина, скорость для сумки */
const ARMS = {
  sword: { name: 'Меч странника', what: 'Ровный и быстрый. В серии есть вихрь, он бьёт и за спиной, и дальний укол.', look: 'sword', pips: [3, 3, 4], mv: SWORD },
  spear: {
    name: 'Копьё дозорного', what: 'Достаёт дальше меча. Колет и из-за поднятого щита.', look: 'spear', pips: [2, 5, 4], wind: 'pikeWind', rip: 'pikeRip', reach: 58,
    hold: { idle: { ax: 10, ay: 8, ab: 5, wa: -76 }, run: { ax: 5, ay: 11, ab: 5, wa: -13 }, block: { ax: -6, ay: 2, ab: 7, wa: -5 } },
    mv: {
      atk1: { anim: 'pike1', from: .13, to: .2, reach: 66, dmg: 15, poise: 10, st: 12, chain: .25, roll: .22, dash: [.07, .15, 140], next: 'atk2', cut: 3, gap: 37, thrust: true },
      atk2: { anim: 'pike2', from: .145, to: .22, reach: 70, dmg: 18, poise: 14, st: 13, chain: .28, roll: .25, dash: [.08, .17, 190], next: 'atk3', cut: -6, w: 1.2, gap: 40, thrust: true },
      atk3: { spin: 'spear', hits: [{ from: .22, to: .29, k: .6, cut: 4 }, { from: .31, to: .385, k: .8, side: -1, cut: 4 }, { from: .4, to: .485, k: 1, w: 1.5, cut: -6 }], from: .22, to: .485, reach: 57, dmg: 19, poise: 17, st: 19, chain: .54, roll: .5, dash: [.14, .42, 90], next: 'atk1', cut: 5, w: 1.2, gap: 30, big: true },
      poke: { from: .125, to: .2, reach: 60, dmg: 13, poise: 9, st: 13, chain: .25, roll: .22, dash: [.09, .14, 60], next: 'poke', cut: 2, gap: 33, thrust: true },
      lunge: { ...SWORD.lunge, reach: 72, dmg: 26, gap: 41 },
      rise: { anim: 'pike2', rate: 1.25, from: .11, to: .18, reach: 68, dmg: 19, poise: 16, st: 13, chain: .25, roll: .22, dash: [.02, .12, 190], next: 'atk1', cut: -8, w: 1.2, gap: 38, thrust: true },
      counter: { anim: 'pike2', rate: 1.1, from: .13, to: .21, reach: 70, dmg: 28, poise: 32, st: 16, chain: .36, roll: .32, dash: [.03, .16, 210], next: 'atk3', cut: -4, w: 1.6, gap: 39, thrust: true, shove: .04 },
      air: { ...SWORD.air, reach: 60, dmg: 22, gap: 32 },
      plunge: { ...SWORD.plunge, reach: 40, back: 30, dmg: 40 },
      smash: { anim: 'pikeRam', from: .045, to: .2, reach: 74, dmg: 35, poise: 36, st: 26, chain: .46, roll: .42, dash: [0, .16, 330], heavy: true, next: 'atk1', cut: 2, w: 2, gap: 42, land: 9, thrust: true },
    },
  },
  axe: {
    name: 'Секира хускарла', what: 'Две руки, щит за спиной. Медленная, но сбивает с ног и проламывает щиты.', look: 'axe', pips: [5, 3, 2], rip: 'axeRip', sling: true,
    hold: { idle: { ...A_IDLE }, run: { ax: 8, ay: 9, ab: 6, wa: -140, two: 1 }, block: { ...A_BLOCK } },
    mv: {
      atk1: { anim: 'axe1', from: .262, to: .34, reach: 48, dmg: 31, poise: 24, st: 22, chain: .5, roll: .45, dash: [.15, .29, 205], next: 'atk2', cut: 56, w: 1.7, gap: 30, breaks: true, big: true, smear: { t0: .205, t1: .36 } },
      atk2: { anim: 'axe2', from: .258, to: .335, reach: 49, dmg: 31, poise: 24, st: 22, chain: .48, roll: .44, dash: [.15, .29, 205], next: 'atk3', cut: -44, w: 1.7, breaks: true, big: true, smear: { t0: .205, t1: .38 } },
      atk3: { spin: 'axe', hits: [{ from: .27, to: .345, k: .5, cut: 6 }, { from: .37, to: .45, k: .9, side: -1, cut: 6 }, { from: .47, to: .57, k: 1, w: 2.1, cut: -8 }], from: .27, to: .57, reach: 48, dmg: 36, poise: 34, st: 28, chain: .68, roll: .62, dash: [.17, .5, 110], next: 'atk1', cut: 6, w: 1.7, breaks: true, big: true },
      lunge: { anim: 'axeRun', from: .232, to: .31, reach: 51, dmg: 40, poise: 40, st: 26, chain: .58, roll: .52, dash: [.03, .25, 285], next: 'atk2', cut: 58, w: 2, gap: 32, breaks: true, big: true, smear: { t0: .172, t1: .33 } },
      rise: { anim: 'axe2', rate: 1.35, from: .19, to: .25, reach: 48, dmg: 30, poise: 28, st: 20, chain: .38, roll: .34, dash: [.03, .2, 165], next: 'atk1', cut: -44, w: 1.7, breaks: true, big: true, smear: { t0: .15, t1: .285 } },
      counter: { anim: 'axe1', rate: 1.3, from: .2, to: .262, reach: 49, dmg: 42, poise: 48, st: 22, chain: .42, roll: .38, dash: [.02, .22, 150], next: 'atk2', cut: 56, w: 2, gap: 31, breaks: true, big: true, shove: .05, smear: { t0: .156, t1: .28 } },
      air: { ...SWORD.air, rate: .82, from: .16, to: .3, reach: 49, dmg: 36, poise: 34, st: 20, w: 1.9, gap: 27, breaks: true, big: true, smear: { t0: .085, t1: .27 } },
      plunge: { ...SWORD.plunge, reach: 50, back: 14, dmg: 56, poise: 60, st: 27, w: 2.5 },
      smash: { ...SWORD.smash, rate: .85, wind: .4, from: .095, to: .18, dmg: 54, poise: 52, st: 36, chain: .56, roll: .52, reach: 51, w: 2.3, land: .11, smear: { t0: .014, t1: .206 } },
    },
  },
  brand: {
    name: 'Угольный клинок', what: 'Поджигает врагов. Заряженный удар пускает по земле огонь.', look: 'brand', pips: [4, 3, 4], hot: true,
    mv: Object.fromEntries(Object.entries(SWORD).map(([k, a]) => [k, { ...a, dmg: a.dmg - 1, tint: 'fire', burns: 1.6, wave: k === 'smash' ? sendFlame : null }])),
  },
};

/* ---------- обереги, припасы и прочее ---------- */
const CHARMS = {
  raven: { name: 'Око ворона', what: 'Враги оставляют в полтора раза больше углей.', mod: { embers: .5 } },
  fang: { name: 'Волчий клык', what: 'Удар в ответ возвращает почти вдвое больше здоровья.', mod: { rally: .25 } },
  lynx: { name: 'Рысья лапа', what: 'Кувырок и бег отнимают на треть меньше сил.', mod: { roll: -.34, rollInv: .04 } },
  feather: { name: 'Соколиное перо', what: 'Прыжок почти не отнимает сил, а удар в падении бьёт на треть сильнее.', mod: { leap: -.7, fall: .35 } },
  flint: { name: 'Кремень', what: 'Горшки и бочки рвутся в полтора раза сильнее, а тебя взрыв не ранит.', mod: { blast: .5 } },
  shard: { name: 'Осколок щита', what: 'Щит почти вдвое легче держит удар. Парировать проще.', mod: { guard: -.42, parry: .06 } },
};
const GOODS = {
  pot: { name: 'Смоляной горшок', what: 'Взрывается огнём и проламывает щиты.', verb: 'бросить' },
  oil: { name: 'Горючая смола', what: 'Оружие горит 40 секунд и бьёт сильнее.', verb: 'намазать' },
  cake: { name: 'Медовая лепёшка', what: 'Силы сразу полны и 45 секунд возвращаются быстрее.', verb: 'съесть' },
};
const REST = { horn: { name: 'Рог Уны', what: 'Теперь у очага наполняется на один рог больше.' }, heart: { name: 'Янтарное сердце', what: 'Здоровья стало больше навсегда.' } };
const wearOf = id => { const [s, k] = String(id).split(':'); return k ? WEAR[s] && WEAR[s][k] : undefined; }, thing = id => ARMS[id] || CHARMS[id] || GOODS[id] || REST[id] || wearOf(id);

/* ---------- сумка ---------- */
/* одежда зовётся 'место:вещь', например 'feet:scout'. gear — что есть, on — что надето, stuff — шкуры для мастеров */
const BARE = { head: 'wander', body: 'mail', feet: 'road', cape: 'wander', shield: 'round' };
const newBag = () => ({ arms: ['sword'], arm: 'sword', charms: [], worn: [], goods: Object.fromEntries(Object.keys(GOODS).map(k => [k, 0])), quick: '', gear: Object.fromEntries(Object.entries(BARE).map(([s, k]) => [s, [k]])), on: { ...BARE }, stuff: { hide: 0, white: 0, copper: 0 } });
let BAG = newBag(); const MOD0 = { ...MOD }, WORN = 2;
const arm = () => G.fall ? DAYBREAK : ARMS[BAG.arm]; /* в прологе у героя «Рассвет», а сумка не тронута */
/* пересчёт после любой смены снаряжения */
function refit() {
  Object.assign(MOD, MOD0); for (const c of BAG.worn) for (const k in CHARMS[c].mod) MOD[k] += CHARMS[c].mod[k];
  for (const k in ATK) delete ATK[k]; Object.assign(ATK, arm().mv); LOOK.hero.weapon = arm().look; suit();
  if (!G.fall && typeof northForge==='function') {
    courtThread()?.sew();
    MOD.dmg *= 1 + .08*northForge();
    if (G.taken.inCell && LAND.id==='prison') northTakeSteel();
  }
}
function loadBag(d) {
  const b = newBag(), known = (a, T) => [...new Set(Array.isArray(a) ? a : [])].filter(k => Object.hasOwn(T, k));
  if (d) { b.arms = [...new Set(['sword', ...known(d.arms, ARMS)])]; if (b.arms.includes(d.arm)) b.arm = d.arm; b.charms = known(d.charms, CHARMS); b.worn = known(d.worn, CHARMS).filter(c => b.charms.includes(c)).slice(0, WORN); for (const k in GOODS) b.goods[k] = clamp(d.goods?.[k] | 0, 0, 99); if (Object.hasOwn(GOODS, d.quick || '')) b.quick = d.quick;
    for (const s in BARE) { b.gear[s] = [...new Set([BARE[s], ...known(d.gear?.[s], WEAR[s])])]; if (b.gear[s].includes(d.on?.[s])) b.on[s] = d.on[s]; } for (const k in b.stuff) b.stuff[k] = clamp(d.stuff?.[k] | 0, 0, 9); }
  BAG = b; refit();
}
function nextGood() { const have = Object.keys(GOODS).filter(k => BAG.goods[k] > 0); if (!have.length) return; BAG.quick = have[(have.indexOf(BAG.quick) + 1) % have.length]; G.pickT = G.t; snd('ui'); }
function spend(id) { if (--BAG.goods[id] <= 0) { BAG.goods[id] = 0; const n = Object.keys(GOODS).find(k => BAG.goods[k] > 0); if (n) BAG.quick = n; } }
/* сколько всего нашёл герой — для итога */
const LOOTIDS = [], PRIZES = ['axe', 'brand', 'fang', 'needle', 'tusk', 'head:wolf', 'cape:fur', 'feet:iron', 'shield:spike', 'body:rune'], owns = id => ARMS[id] ? BAG.arms.includes(id) : CHARMS[id] ? BAG.charms.includes(id) : hasWear(id), lootAll = () => LOOTIDS.length + PRIZES.length, lootCount = () => LOOTIDS.filter(id => G.taken[id]).length + PRIZES.filter(owns).length;
/* взять оружие из сумки, пока игра стоит */
function wield(id) { BAG.arm = id; refit(); G.offer = null; if (P.hits || ['charge', 'riposte', 'swap'].includes(P.state)) pSet('move'); }
/* находка: сразу полезна, без похода в сумку. wait — сколько секунд табличке ждать своей очереди: трофей уже в сумке, а на экране ещё падает владыка */
function gain(id, n = 1, wait = 0) {
  if (id === 'embers') { spill(P.x + P.face * 14, P.y - 4, n); return; }
  if (ARMS[id]) { if (!BAG.arms.includes(id)) BAG.arms.push(id); G.offer = { id, t: 9 + wait, from: 9 }; }
  else if (CHARMS[id]) { if (!BAG.charms.includes(id)) BAG.charms.push(id); if (BAG.worn.length < WORN && !BAG.worn.includes(id)) { BAG.worn.push(id); refit(); } }
  else if (GOODS[id]) { BAG.goods[id] = Math.min(99, (BAG.goods[id] | 0) + n); if (!BAG.quick || !BAG.goods[BAG.quick]) BAG.quick = id; }
  else if (wearOf(id)) { const [s, k] = id.split(':'); if (!BAG.gear[s].includes(k)) BAG.gear[s].push(k); G.offer = { id, t: 9 + wait, from: 9 }; }
  else if (id in BAG.stuff) BAG.stuff[id] += n;
  else if (REST[id] && REST[id].horn) growHorn();
  else if (id === 'heart') { P.hp += 24; P.chip = P.hp; }
  if (!GOODS[id] && thing(id) && !REST[id]) fresh.add(id);
  G.cards.push({ id, n: id === 'hide' ? BAG.stuff.hide : n, t: -wait }); const ring = () => snd(GOODS[id] || id in BAG.stuff ? 'pick' : 'got'); if (wait) later(wait, ring); else ring(); saveGame();
}

/* ---------- что где лежит ---------- */
const CHESTS = [{ id: 'c1', x: 60, loot: 'raven' }, { id: 'c2', x: 987, h: 32, loot: 'spear' }, { id: 'c3', x: 1404, loot: 'horn' }, { id: 'c4', x: 2250, loot: 'shard' }, { id: 'c5', x: 368, h: 122, loot: 'feather' }, { id: 'c6', x: 1862, h: 184, loot: 'heart' }];
const FINDS = [{ id: 'f1', x: 326, loot: 'cake', n: 2 }, { id: 'f2', x: 910, loot: 'pot', n: 3 }, { id: 'f3', x: 1322, h: 118, loot: 'lynx' }, { id: 'f4', x: 1546, loot: 'oil', n: 2 }, { id: 'f5', x: 2086, h: 112, loot: 'embers', n: 120 }, { id: 'f6', x: 1801, loot: 'amber', n: 2 }];
/* лежит за треснувшей стеной и показывается, когда её проломят */
const SECRETS = [{ id: 's1', x: 1356, loot: 'flint' }];
let MIMICX = 2446;
function stockWorld() {
  G.chests = CHESTS.map(c => ({ ...c, open: !!G.taken[c.id], k: G.taken[c.id] ? 1 : 0 })); G.loot = FINDS.filter(f => !G.taken[f.id]).map(f => ({ ...f, t: 9 }));
  setProps(); resetLife(); G.bombs = []; G.patches = []; G.flames = []; G.hurls = []; G.fallen = []; G.graves = []; G.brands = []; G.offer = null; P.burn = P.fed = P.singe = 0; P.coat = null; clearEl(P); P.gulp = P.got = false;
}
/* первая добыча с врага — наверняка, дальше как повезёт */
function dropLoot(f) {
  if(f.noLoot)return;
  if (G.fall) return; /* в ночь падения подбирать нечего */
  const add = (id, n = 1, key) => { const x = f.ledge ? f.x : brink(f.x, 12); G.loot.push({ x, h: f.ledge ? hOf(f.ledge, clamp(f.x, f.ledge.x0 + 1, f.ledge.x1 - 1)) : 0, loot: id, n, t: 0, id: key }); }, r = Math.random(), t = f.type; feast(f); if (f.gift && !owns(f.gift) && !G.loot.some(l => l.loot === f.gift)) return add(f.gift);
  if (t === 'mimic') { if (!BAG.arms.includes('brand')) add('brand'); return; }
  if (t === 'huscarl' && !BAG.arms.includes('axe')) return add('axe');
  if (t === 'warg') {
    /* шкуры падают, пока Уне есть что из них шить */
    if (f.lord) { if (!hasWear('head:wolf') && !BAG.stuff.white && !G.loot.some(l => l.loot === 'white')) add('white'); return; }
    if (!BAG.charms.includes('fang') && !G.foes.some(q => q !== f && q.type === t && !q.dead) && !G.loot.some(l => l.loot === 'fang')) return add('fang'); if (!hasWear('cape:fur') && BAG.stuff.hide + G.loot.filter(l => l.loot === 'hide').length < HIDES) add('hide'); return;
  }
  if (t === 'draugr' && !G.taken.d1) { G.taken.d1 = 1; return add('pot', 2); }
  if (t === 'huscarl') return add(r < .5 ? 'pot' : 'oil', 2);
  if (t === 'corbie' || t === 'wisp') return; if (t === 'torcher') return r < .45 ? add('pot') : 0; if (t === 'boar') return r < .4 ? add('cake') : 0; if (t === 'berserk') return add(r < .5 ? 'oil' : 'cake', 1); if (t === 'mosstroll') { add('cake', 2); return add('pot', 3); }
  if (t === 'cinder' || t === 'coat') return; if (t === 'warden') { if (!G.taken.crank && !G.loot.some(l => l.loot === 'crank')) add('crank', 1, 'crank'); return ARMS.flail && !BAG.arms.includes('flail') && !G.loot.some(l => l.loot === 'flail') ? add('flail') : add('cake', 2); } if (t === 'copper') { if (!hasWear('body:plate') && !BAG.stuff.copper && !G.loot.some(l => l.loot === 'copper')) return add('copper'); add('oil', 2); return add('cake'); }
  /* второй щитоносец отдаёт щит, четвёртый — личину */
  if (t === 'dvergr') { const n = G.taken.dvn = Math.min(9, (G.taken.dvn | 0) + 1), free = id => !hasWear(id) && !G.loot.some(l => l.loot === id); if (n >= 2 && free('shield:tower')) return add('shield:tower'); if (n >= 4 && free('head:mask')) return add('head:mask'); return r < .3 ? add('cake') : 0; } if (t === 'sapper') return r < .5 ? add('pot', r < .16 ? 2 : 1) : 0;
  if (t === 'bog') return r < .26 ? add('bile') : r < .36 ? add('cake') : 0; if (t === 'wail') return r < .6 ? add('rime') : 0; if (LAND.id === 'tomb' && r > .86) return add('rime');
  if (r < .13) add(t === 'archer' ? 'oil' : 'pot'); else if (r < .22) add('oil'); else if (r < .28) add('cake');
}
function updLoot(dt) {
  if (G.offer && (G.offer.t -= dt) <= 0) G.offer = null;
  for (const c of G.chests) if (c.open && c.k < 1) c.k = Math.min(1, c.k + dt / .34);
  for (const l of G.loot) { l.t += dt; if (l.sink) { l.sv = (l.sv || 0) + 700 * dt; l.h -= l.sv * dt; if (l.h <= heightAt(l.x)) { l.h = 0; l.sink = 0; snd('thunk', l.x, .5); } } if (Math.random() < dt * 4) part(l.x + rnd(-5, 5), yOf(l) - 8, rnd(-4, 4), rnd(-26, -10), rnd(.4, .9), pick(C.gold), { g: -6, glow: true, floor: false }); if (l.t > .55 && Math.abs(P.x - l.x) < 13 && level(yOf(l), 30) && !['die', 'enter', 'open'].includes(P.state)) { l.gone = true; if (l.id) G.taken[l.id] = 1; FX.embers(l.x, yOf(l) - 10, 8, 30); gain(l.loot, l.n); } }
  G.loot = G.loot.filter(l => !l.gone);
}
/* что можно сделать с тем, что рядом */
function lootPrompt() {
  const c = G.chests.find(c => !c.open && Math.abs(P.x - c.x) < 26 && level(yOf(c))) || G.foes.find(f => f.state === 'chest' && Math.abs(P.x - f.x) < 28 && level(f.y)); if (c) return { s: 'Открыть сундук', x: c.x, run: () => openChest(c) };
  const o = G.offer; if (!o || o.t > (o.from ?? 99) || LAND.north && LADDERS.length && ladderPrompt()) return null; if (ARMS[o.id]) return o.id === BAG.arm ? null : { s: 'Взять в руку', x: P.x, run: () => drawArm(o.id) }; return wears(o.id) ? null : { s: 'Надеть', x: P.x, run: () => dress(o.id) };
}
function openChest(c) { P.face = Math.sign(c.x - P.x) || P.face; P.chest = c; pSet('open'); if (!c.hurt) P.inv = 1.5; }
function actOpen(dt) {
  const c = P.chest, x = c.x - P.face * (c.hurt ? 20 : 17); P.vx = P.t < .24 ? clamp((x - P.x) * 14, -120, 120) : 0;
  if (c.hurt) { if (P.t >= .4) c.bite(); return; }
  if (!P.did && P.t >= .44) { P.did = true; c.open = true; G.taken[c.id] = 1; snd('chest', c.x); if (!c.h) FX.dust(c.x, 6, 14); }
  if (!P.got && P.t >= .8) { P.got = true; const g = yOf(c); lamp(c.x, g - 20, 96, '#ffd36a', .7); for (let i = 0; i < 22; i++) part(c.x + rnd(-11, 11), g - 15, rnd(-16, 16), rnd(-90, -24), rnd(.5, 1.1), pick(C.gold), { g: -10, drag: 1.2, glow: true, floor: false }); gain(c.loot, c.n); }
  if (P.t >= 1.3) { P.got = false; pSet('move'); }
}

/* ---------- припасы в деле ---------- */
function startItem() { const q = BAG.quick; if (!q || !BAG.goods[q]) { snd('no'); return false; } P.item = q; pSet(q === 'pot' ? 'throw' : 'oil'); return true; }
function actItem(s, dt, dir) {
  if (s === 'throw') { P.vx *= Math.exp(-14 * dt); if (!P.did && P.t >= .3) { P.did = true; spend('pot'); hurl(); } if (P.t >= .64 || P.did && P.t > .44 && (I.has('roll') || I.has('light'))) pSet('move'); return; }
  const cake = P.item === 'cake'; P.vx = Math.abs(dir) > .3 ? Math.sign(dir) * 26 : 0;
  if (!cake && P.t > .3 && P.t < .66 && P.tip) { const u = (P.t - .3) / .36; part(lerp(P.wx(P.hand[0]), P.wx(P.tip[0]), u), lerp(P.wy(P.hand[1]), P.wy(P.tip[1]), u), rnd(-12, 12), rnd(-50, -10), rnd(.3, .6), pick(smearRamp()), { g: -20, glow: true, floor: false }); }
  if (!P.gulp && P.t > (cake ? .16 : .28)) { P.gulp = true; snd(cake ? 'eat' : 'coat'); }
  if (!P.did && P.t >= (cake ? .52 : .66)) { P.did = true; spend(P.item); const g = ground(P.x); if (cake) { P.fed = 45; P.st = maxSt(); P.stLock = 0; lamp(P.x, g - 24, 72, '#b6d25a', .4); for (let i = 0; i < 14; i++) part(P.x + rnd(-10, 10), g - rnd(36), rnd(-8, 8), rnd(-46, -12), rnd(.4, .9), pick(C.sap), { g: -20, glow: true }); snd('heal'); } else if (COATS[P.item]) coatOn(P.item); else { P.burn = 40; P.coat = null; lamp(P.x + P.face * 14, g - 30, 90, '#ff9a4a', .4); FX.embers(P.x + P.face * 16, g - 30, 18, 60); snd('flame'); } }
  if (P.t >= (cake ? .8 : .94) || P.did && I.has('roll')) { P.gulp = false; pSet('move'); }
}
function itemPose(s, t) {
  if (s === 'throw') { const p = sample('toss', t); p.item = t < .3 ? 'pot' : 'none'; return p; }
  if (P.item === 'cake') { const p = sample('drink', t * 1.3); p.item = t < .6 ? 'cake' : 'none'; return p; }
  const p = sample('coat', t); p.item = t > .1 && t < .72 ? P.item || 'oil' : null; return p;
}
/* бросок навесом: в ближайшего врага впереди, иначе просто вперёд */
function hurl() {
  const x = P.x + P.face * 15, y = P.y - 36, f = G.foes.filter(f => foeAlive(f) && (f.x - x) * P.face > -4 && Math.abs(f.x - x) < 240).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
  const d = f ? Math.max(12, Math.abs(f.x + f.vx * .3 - x)) : 130, tx = x + P.face * d, T = clamp(d / 250, .3, .72), h = (f ? f.y - (f.mid || 22) * .6 : ground(tx)) - y;
  G.bombs.push({ x, y, vx: P.face * d / T, vy: h / T - 250 * T, t: 0 }); snd('swing', undefined, 1.1);
}
const ignite = (f, s) => { f.burnT = Math.max(f.burnT || 0, s); };
function blast(x, g = bed(x)) {
  snd('boom', x); shake(3.2); kick(0, 5); freeze(.05); lamp(x, g - 14, 136, '#ff9a4a', .42); lamp(x, g - 12, 72, '#fff0b8', .16);
  G.bursts.push({ x, y: g - 12, dir: 1, a: -90 * RAD, k: 1.5, n: 0, max: 20, seed: Math.random() * 99 | 0, c: HOT }); FX.embers(x, g - 10, 36, 150); FX.stone(x, g, 6, 100); FX.dust(x, 10, 16, 70, DEEP ? g : undefined); G.patches.push({ x, t: 0, a: 0, h: DEEP ? -g : undefined }); ruffle(x, 90, 16);
  for (const f of G.foes) if (foeAlive(f) && Math.abs(f.x - x) < 30 + f.r && Math.abs(f.y - g) < 62) { f.hurt({ dmg: Math.round(36 * MOD.blast), poise: 34, dir: Math.sign(f.x - x) || P.face, heavy: true, w: 1.9 }); ignite(f, 2.4); }
  smite(x - 48, x + 48, g - 74, g + 6, 1, 2.6, null, { from: x, blast: true }); trim(x - 40, x + 40, g - 30, g + 4, 1);
}
/* «Угольный клинок»: полный замах гонит огонь по земле */
function sendFlame() { if (P.charge > .6) { G.flames.push({ x: P.x + P.face * 40, dir: P.face, t: 0, hits: new Set() }); snd('flame'); } }
function updFire(dt) {
  for (const b of G.bombs) { b.t += dt; b.vy += 500 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (Math.random() < .8) part(b.x, b.y - 5, rnd(-12, 12), rnd(-30, 0), rnd(.15, .4), pick(C.ember), { glow: true, g: -30, floor: false }); const f = G.foes.find(f => foeAlive(f) && Math.abs(f.x - b.x) < f.r + 3 && b.y > f.y - (f.mid || 22) * 2); if (f || b.y >= (DEEP ? under(b.x, b.y - 12) : bed(b.x)) - 2 || DEEP && rockAt(b.x, 4 - b.y)) { b.gone = true; blast(b.x, DEEP ? Math.min(under(b.x, b.y - 24), b.y + 30) : undefined); } }
  G.bombs = G.bombs.filter(b => !b.gone);
  for (const q of G.patches) { q.t += dt; q.a += dt; if (Math.random() < .5) part(q.x + rnd(-17, 17), (q.h ? -q.h : bed(q.x)) - 3, rnd(-6, 6), rnd(-60, -20), rnd(.3, .7), pick(C.ember), { g: -20, glow: true, floor: false }); if (q.a > .25) { q.a = 0; for (const f of G.foes) if (foeAlive(f) && !(q.foul && f.boss) && Math.abs(f.x - q.x) < 20 + f.r && Math.abs(f.y + (q.h || -ground(q.x))) < 40) ignite(f, .7); } }
  G.patches = G.patches.filter(q => q.t < 2.6);
  for (const w of G.flames) {
    const px = w.x; w.t += dt; w.x += w.dir * 250 * dt; const g = ground(w.x); if (inPit(w.x)) { w.t = 9; continue; } if (Math.floor(px / 9) !== Math.floor(w.x / 9)) { for (let i = 0; i < 6; i++) part(w.x + rnd(-5, 5), g, rnd(-14, 14), rnd(-170, -50), rnd(.22, .5), pick(C.ember), { g: 90, glow: true, s: Math.random() < .5 ? 2 : 1 }); FX.dust(w.x, 1, 5, 26); }
    for (const f of G.foes) if (foeAlive(f) && !w.hits.has(f) && Math.abs(f.x - w.x) < 9 + f.r) {
      w.hits.add(f);
      const r = f.hurt({ dmg: Math.round(22 * power()), poise: 22, dir: w.dir, w: 1.4 });
      if (r === 'none') continue;
      steelImpact(f, r, { id: 'brand', x: f.x - w.dir * 4, y: f.y - 16, dir: w.dir, cut: -40, w: 1.4,
        shot: true, element: 'fire', volume: .9, own: false });
      if (r === 'guard') { w.t = 9; break; }
      if (r === 'hit' || r === 'kill') ignite(f, 1.6);
    }
  }
  G.flames = G.flames.filter(w => w.t < .62);
  /* горящие враги */
  for (const f of G.foes) if (f.burnT > 0) { f.burnT -= dt; f.burnA = (f.burnA || 0) + dt; if (Math.random() < .45) FX.embers(f.x, f.y - (f.mid || 22), 1, 22); if (f.burnA > .3) { f.burnA = 0; if (!f.dead && foeAlive(f) && f.state !== 'roar') { f.hp -= 2; f.bar = Math.max(f.bar || 0, 2); f.lastDmg = (G.t - f.dmgT < 1.3 ? f.lastDmg : 0) + 2; f.dmgT = G.t; if (f.hp <= 0) { f.hp = 0; f.die({ dir: P.face, w: 1 }); } } } }
}

/* ---------- мимик: сундук, который ждёт сам ---------- */
const MI = {
  chomp: { anim: 'chomp', from: .5, to: .61, glint: .18, reach: 31, dmg: 27, stam: 36, push: 140, dash: [.43, .58, 235], big: true, cut: 60 },
  lash: { anim: 'lash', from: .56, to: .67, glint: .24, reach: 86, dmg: 17, stam: 22, push: 90, cut: 0, thrust: true },
};
class Mimic extends Foe {
  constructor(x, o = {}) { super('mimic', x, null, { state: 'chest', hpMax: 130, souls: 210, poiseMax: 30, r: 13, mid: 13, heavyBody: true, gore: C.blood, voice: 'growl', deathVoice: 'crumble', dims: [150, 92, 46, 78], ...(DEEP ? {} : { lo: 2300, hi: FOGX - 26 }), lashT: 1, ...o }); }
  called() { }
  alarm() { }
  hurt(o) { const r = super.hurt(o); if (!this.dead && this.state === 'chest') this.spring(); return r; }
  spring() { this.aware = true; this.face = this.toP(); this.set('alert'); snd('growl', this.x, 1.3); FX.dust(this.x, 8, 14); }
  /* попался: пасть захлопывается на руке */
  bite() { this.aware = true; this.face = this.toP(); this.set('bite'); P.inv = 0; snd('chomp', this.x); strikePlayer({ dmg: 30, x: this.x, push: 200, unblock: true, fell: true, cut: 60, src: this }); if (P.state === 'open') pSet('move'); this.cool = .7; }
  update(dt) {
    this.base(dt); if (this.dead) { this.lift = 0; return; } const s = this.state, d = this.dist(); this.lashT -= dt;
    if (s === 'chest') { this.vx = 0; this.face = -1; }
    else if (s === 'bite') { this.vx *= .8; if (this.t > .6) this.set('chase'); }
    else if (s === 'alert') { this.vx *= .8; this.face = this.toP(); if (this.t > .45) this.set('chase'); }
    else if (s === 'chase') {
      this.vx *= .7; if (P.state === 'die' || d > 260) return; this.face = this.toP();
      if (this.cool <= 0 && token(this)) { if (d < 62) { this.start(MI.chomp); return; } if (d < 96 && this.lashT <= 0) { this.lashT = rnd(2.4, 4.5); this.start(MI.lash); return; } }
      if (this.t > .1 && (d > 46 || d < 26 && this.cool > .2)) { this.jump = d > 46 ? this.face * clamp((d - 34) * 2.6, 60, 165) : -this.face * 90; this.set('hop'); }
    } else if (s === 'hop') { const u = clamp((this.t - .1) / .32, 0, 1); this.vx = u > 0 && u < 1 ? this.jump : 0; this.lift = -Math.sin(u * Math.PI) * 17; if (u >= 1) { this.lift = 0; this.vx = 0; if (!this.q) { this.q = true; FX.dust(this.x, 6, 12); snd('thunk', this.x, .9); } if (this.t > .5) { this.q = false; this.set('chase'); } } }
    else if (s === 'atk') { const a = this.atk; this.attackTick(a); if (a === MI.lash && this.t > a.from - .04 && !this.q) { this.q = true; snd('chomp', this.x, .4); } if (a === MI.chomp && this.t > a.from && !this.q) { this.q = true; snd('chomp', this.x); } if (a === MI.chomp && this.t > .78 && !this.again && d < 58) { this.again = true; if (Math.random() < .45) { this.q = false; this.start(MI.chomp); this.t = .22; return; } } if (this.t > (a === MI.lash ? 1.05 : 1.12)) { this.q = this.again = false; this.cool = rnd(.35, .9); this.set('chase'); } }
    else if (s === 'hurt') { this.lift = 0; this.vx *= .86; this.q = this.again = false; if (this.t > this.hurtDur) this.set('chase'); }
    else if (s === 'stun') { this.lift = 0; this.vx *= .86; this.q = this.again = false; if (this.t > this.stunDur) this.set('chase'); }
    else if (s === 'impaled') { this.vx = 0; if (this.t > 1.2) this.set('chase'); }
  }
  /* пинок сдвигает его, но не роняет */
  fell(dir, v) { this.set('hurt'); this.hurtDur = .9; this.vx = dir * v * .9; FX.dust(this.x, 8, 14); }
  draw() {
    const s = this.state, t = this.t, b = this.buf.clear(), key = s + (this.atk && s === 'atk' ? this.atk.anim : ''); let p = { open: .16 + Math.sin(G.t * 3) * .05, sq: 0, ln: 0, tg: .1, tw: 0, hy: 0, eye: 1 };
    if (this.dead) p = { ...p, open: 1.5, ln: -8, tg: .3, tw: 10, eye: 0 };
    /* закрыт — но крышка изредка дышит */
    else if (s === 'chest') { const u = (G.t * .3 + .4) % 1; p = { ...p, open: u > .86 ? Math.sin((u - .86) / .14 * Math.PI) * .13 : 0, tg: 0, eye: 0 }; }
    else if (s === 'bite') p = { ...p, open: t < .07 ? 1.25 : .1 + Math.max(0, .3 - t) * Math.sin(t * 60) * .4, ln: 6 * Math.max(0, 1 - t * 3), tg: 0 };
    else if (s === 'alert') p = { ...p, open: smooth(t / .3) * .8, sq: Math.sin(t * 30) * .12, hy: 0, tg: .2 };
    else if (s === 'hop') p = { ...p, open: t > .1 && t < .42 ? .6 : .15, sq: t < .1 ? t * 3 : t < .42 ? -.18 : Math.max(0, .34 - (t - .42) * 3), ln: t < .42 && t > .1 ? -6 : 0 };
    else if (s === 'atk' && this.atk === MI.chomp) { const w = smooth(t / .36), h = clamp((t - .47) / .06, 0, 1); p = { ...p, open: t < .47 ? w * 1.25 : lerp(1.25, .02, h) + (t > .7 ? smooth((t - .7) / .3) * .16 : 0), ln: t < .43 ? -w * 12 : lerp(-12, 9, h) * (t > .7 ? 1 - smooth((t - .7) / .3) : 1), sq: t < .43 ? w * .2 : -.12 * (1 - smooth((t - .6) / .2)), tg: t < .4 ? .15 : 0 }; }
    else if (s === 'atk') { const w = smooth(t / .4), h = clamp((t - .53) / .06, 0, 1), k = 1 - smooth((t - .7) / .24); p = { ...p, open: .3 + w * .55 * k, ln: t < .53 ? -w * 9 : 5 * k, tg: t < .53 ? .1 : h * 1.35 * k, tw: 0, sq: t < .53 ? w * .15 : 0 }; }
    else if (s === 'hurt') p = { ...p, open: .5, ln: -13 * Math.max(0, 1 - t * 2.4), sq: .1, tg: .2, tw: 8 };
    else if (s === 'impaled') p = { ...p, open: .9 + Math.sin(t * 40) * .1 * Math.max(0, 1 - t * 2), ln: -9, tg: .5, tw: 30, sq: .16 };
    else if (s === 'stun') p = { ...p, open: 1.1, ln: -4 + Math.sin(G.t * 4) * 2, tg: .55, tw: 26, sq: .1 };
    p = this.flow(p, key, flowPose, s === 'atk' || s === 'chest' ? .05 : .08); const j = this.joltNow(); if (j) p = { ...p, ln: p.ln + j * 12, sq: p.sq + Math.abs(j) * .12, open: p.open + Math.abs(j) * .2 };
    const m = drawMimic(b, this.ox, this.oy, p); this.eyes = p.eye > .5 ? m.eyes : []; this.tip = m.tip; this.finish();
  }
}

/* ---------- рисунок сундука ---------- */
const BOX = {};
function buildChests() {
  const w = PAL.wood, br = ramp('#4a3216 #8a6528 #c79b48 #f2d488'), plank = (x, y) => w[clamp((y % 4 === 3 ? 1 : 3) + (hash2(x >> 2, y >> 2, 61) > .62 ? 1 : 0) - (x > 24 ? 1 : 0), 0, 6)];
  const band = (b, x, y0, y1) => { b.rect(x, y0, 3, y1 - y0, br[1]); b.rect(x, y0, 1, y1 - y0, br[2]); };
  const body = BOX.body = new Buf(30, 13); body.rect(0, 0, 30, 13, plank); band(body, 3, 0, 13); band(body, 24, 0, 13); body.rect(0, 0, 30, 2, br[1]); body.rect(0, 0, 30, 1, br[2]); body.rect(0, 12, 30, 1, w[1]); for (const x of [4, 25]) for (const y of [4, 9]) body.set(x, y, br[3]);
  body.rect(12, 0, 6, 7, br[2]); body.rect(12, 0, 6, 1, br[3]); body.rect(17, 1, 1, 6, br[0]); body.rect(14, 2, 2, 2, INK); body.rect(14, 4, 1, 2, INK);
  const lid = BOX.lid = new Buf(30, 9), cut = [5, 2, 1]; for (let y = 0; y < 9; y++) { const q = cut[y] || 0; lid.rect(q, y, 30 - q * 2, 1, (x, y) => y === 0 ? w[5] : plank(x, y)); } for (const x of [3, 24]) { band(lid, x, 1, 9); lid.set(x + 1, 0, br[2]); lid.set(x + 1, 3, br[3]); } lid.rect(0, 8, 30, 1, br[2]); lid.rect(0, 7, 30, 1, br[0]); lid.rect(12, 6, 6, 3, br[2]);
}
/* k — насколько поднята крышка, gold — внутри ещё светится находка */
function drawChest(b, X, Y, k, gold) {
  const u = Math.round(k * 8), h = Math.round(lerp(9, 6, k)), L = BOX.lid, x0 = X - 15, y0 = Y - 13;
  if (u) { b.rect(x0 + 1, y0 - u, 28, u + 1, hex('#0f0906')); if (gold) { b.rect(x0 + 3, y0 - Math.min(u, 3), 24, Math.min(u, 3), hex('#a8571f')); b.rect(x0 + 5, y0 - Math.min(u, 2), 20, Math.min(u, 2), hex('#ffc85a')); b.rect(x0 + 9, y0 - 1, 12, 1, hex('#fff3c4')); } }
  for (let j = 0; j < h; j++) for (let i = 0; i < 30; i++) { const c = L.d[(j * 9 / h | 0) * 30 + i]; if (c) b.set(x0 + i, y0 - u - h + j, u ? mix(c, INK, .34 * k) : c); }
  b.blit(BOX.body, x0, y0);
}
/* пасть: крышка на петле слева, зубы по обоим краям, язык */
function drawMimic(b, X, Y, p) {
  const a = p.ln * RAD, c = Math.cos(a), s = Math.sin(a), sy = 1 - p.sq * .5, sx = 1 + p.sq * .35, at = (u, v) => [X + (u * c * sx - v * s * sy), Y + (u * s * sx + v * c * sy)], o = Math.max(0, p.open), la = a - o * 52 * RAD, lc = Math.cos(la), ls = Math.sin(la);
  const H = at(-15, -13), lid = (u, v) => [H[0] + u * lc * sx - v * ls, H[1] + u * ls * sx + v * lc], tooth = hex('#e2dcc0'), eyes = [];
  if (o > .03) {
    const R = at(15, -13), T = lid(29, 0), M = at(-6, -12); b.poly([...H, ...T, ...R], hex('#2a0808')); b.poly([...M, ...lid(20, 1), ...at(11, -13)], hex('#5b1412'));
    if (p.eye > .5 && o > .1) for (const q of [6, 12]) { const e = lid(q, 2.2 + o * 1.5); b.rect(e[0], e[1], 2, 2, hex('#ffd35a')); eyes.push(e[0] + 1, e[1] + 1); }
    if (p.tg > .02) { const S = at(-2, -12), L = 14 + p.tg * 62, E = at(L - 2, -15 + p.tw * .9), K = at(L * .5, -19 - p.tg * 5 + p.tw * .2); b.noodle(S[0], S[1], K[0], K[1], E[0], E[1], 3.2, 2, hex('#7a1f22')); b.noodle(S[0], S[1], K[0], K[1], E[0], E[1], 2.2, 1.1, hex('#b8444a'), 0, -.6); }
    const k = Math.min(1, o * 2.4); for (let i = 0; i < 6; i++) { const u = 3 + i * 4.6, A = lid(u, 0), B = lid(u + 3.4, 0), D = lid(u + 1.7, 4.6 * k); b.poly([...A, ...B, ...D], tooth); const E = at(-13 + u, -13), F = at(-9.6 + u, -13), I2 = at(-11.3 + u, -13 - 4.4 * k); b.poly([...E, ...F, ...I2], tooth); }
  }
  b.blitRot(BOX.body, X, Y, 15, 13, a, sx, sy); b.blitRot(BOX.lid, H[0], H[1], 0, 9, la, sx, 1);
  const tip = p.tg > .5 ? at(14 + p.tg * 62, -16) : at(15, -18); return { eyes, tip };
}
