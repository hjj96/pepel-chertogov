'use strict';
/* Добыча Хольма: что где лежит и что эти вещи умеют. Пластинчатый доспех, парус Нагльфара, плащ пепла, рогатый шлем,
   медвежья шкура и деревянный медведь из подпола. */

const HOLMLOOT = {
  CHESTS: [{ id: 'hc1', x: 1164, h: LOOK0.h, loot: 'body:lamel' }, { id: 'hc2', x: BURN.chest, h: BURN.loft[2] + 5, loot: 'cape:ash' }, { id: 'hc3', x: 300, h: 0, loot: 'heart' }],
  FINDS: [{ id: 'hf1', x: 742, h: 14, loot: 'cape:sail' }, { id: 'hf2', x: 392, h: 0, loot: 'cub' }, { id: 'hf4', x: 2096, h: 117, loot: 'horn4' }],
};
for (const k in HOLMLOOT) for (const q of HOLMLOOT[k]) LOOTIDS.push(q.id);

/* ram — разбег сбивает с ног, plates — чешуя гасит удар, sail — парус ловит ветер, sear — кувырок поджигает землю, wrath — медвежья ярость, doll — замер и пропал из виду */
{ const more = { ram: 0, plates: 0, sail: 0, sear: 0, wrath: 0, doll: 0 }; Object.assign(MOD, more); Object.assign(MOD0, more); }
Object.assign(PERK, { 'head:horn': { ram: 1 }, 'body:lamel': { plates: 1 }, 'cape:sail': { sail: 1, wade: 1 }, 'cape:ash': { sear: 1 }, 'body:bear': { wrath: 1 } });
RACK.head.push('horn'); RACK.body.push('lamel', 'bear'); RACK.cape.push('sail', 'ash'); PRIZES.push('body:bear');
Object.assign(HOWTO, {
  'head:horn': 'В Хольме стоит соломенный козёл. Говорят, он очень боится огня.', 'body:lamel': 'Сундук на сторожевой вышке Хольма.', 'cape:sail': 'Висит на перилах пристани Хольма.', 'cape:ash': 'Сундук на чердаке, под которым горит дом.', 'body:bear': 'У защитника Хольма. Он спит.',
  cub: 'Детская игрушка. Лежит там, где в Хольме прятались дети.',
});
Object.assign(WEAR.body.lamel, { what: 'Раз в полминуты чешуя гасит один удар целиком.' }); Object.assign(WEAR.cape.sail, { what: 'Парус ловит ветер: с разбега прыгаешь дальше. Вода и встречный ветер не замедляют.' }); Object.assign(WEAR.body.bear, { what: 'Когда здоровья меньше трети, удары в полтора раза сильнее и тебя не сбить с ног.' });

/* деревянный медведь: одна лапа отломана, зато улыбается */
CHARMS.cub = { name: 'Деревянный медведь', what: 'Замри на месте — и враги, что тебя ещё не видели, так и не увидят.', mod: { doll: 1 } };
PITICON.cub = b => {
  const r = ramp('#1c100a #3a2214 #5f3a20 #87572f #b07c46 #d9a866'); b.poly([4, 19, 5, 11, 8, 8, 14, 8, 17, 11, 18, 19], r[3]); b.poly([14, 9, 17, 11, 18, 19, 14, 19], r[2]); b.rect(4, 17, 4, 3, r[2]); b.rect(9, 18, 4, 2, r[1]); b.rect(14, 17, 4, 3, r[1]);
  b.ellipse(11, 6.5, 5.6, 4.8, r[4]); b.ellipse(6.4, 2.8, 1.9, 1.9, r[3]); b.ellipse(15.6, 2.8, 1.9, 1.9, r[2]); b.set(6, 3, r[1]); b.set(16, 3, r[1]); b.rect(8, 5, 2, 2, r[0]); b.rect(12, 5, 2, 2, r[0]); b.set(8, 5, r[5]); b.set(12, 5, r[5]); b.ellipse(11, 8.6, 2.5, 1.7, r[5]); b.rect(10, 7, 2, 1, r[0]); b.rect(9, 9, 1, 1, r[1]); b.rect(10, 10, 2, 1, r[1]); b.rect(12, 9, 1, 1, r[1]);
  b.path([6, 12, 8, 14, 7, 16], r[1]); b.path([10, 12, 12, 14, 11, 16], r[2]); b.rect(18, 12, 2, 2, r[1]); b.set(19, 13, r[5]);
};

/* ---------- в деле ---------- */
Object.assign(P, { plate: 0, seared: 0, stood: 0 });
const lungeRam = f => MOD.ram > 0 && P.state === 'lunge' && !(f && f.boss);
function ramHit(f, x, y, dir) { FX.ring(x, y, 24, '#ffe2a8', .2); FX.dust(x, 8, 8, 70, f.y); snd('hitBig', x, .7); kick(dir * 4); if (!G.seen.ram || Math.random() < .12) { G.seen.ram = 1; FX.text(P.x, P.y - 74, 'Бе-е-е!', C.gold[2]); } }
/* чешуя: удар рассыпался о неё искрами */
function plated(o, from) {
  if (!(MOD.plates > 0) || P.plate > 0 || o.mute) return false; P.plate = 30; const x = P.x + from * 6, y = P.y - 25; P.inv = .55; P.vx = -from * 62; P.jolt(-from, .9); snd('hitMail', P.x, 1.2); snd('parry', P.x, .45); buzz('block'); freeze(.07); shake(1.8); kick(-from * 4);
  FX.sparks(x, y, from, 16); FX.ring(x, y, 20, '#dfe8e4', .2); lamp(x, y, 70, '#cfe0dc', .16); for (let i = 0; i < 9; i++) part(x, y + rnd(-9, 9), from * rnd(20, 120), rnd(-150, -20), rnd(.5, .9), pick(CLOTH.iron.slice(2)), { g: 420, s: Math.random() < .4 ? 2 : 1 }); if (!G.seen.plates) { G.seen.plates = 1; FX.text(P.x, P.y - 62, 'Чешуя держит!', C.gold[2]); } return true;
}
/* ярость: здоровья меньше трети */
const raging = () => MOD.wrath > 0 && P.hp > 0 && P.hp < maxHp() / 3, wrathK = () => raging() ? 1.5 : 1;
/* замер: ни шага, ни замаха */
const frozenStill = () => MOD.doll > 0 && P.stood > .35;
function updHoard(dt) {
  P.stood = (P.state === 'move' || P.state === 'rest' || P.state === 'block') && Math.abs(P.vx) < 5 && !P.air ? P.stood + dt : 0;
  if (P.plate > 0 && MOD.plates > 0 && (P.plate -= dt) <= 0) { P.plate = 0; snd('glintCold', P.x, .5); lamp(P.x, P.y - 24, 60, '#dfe8e4', .3); for (let i = 0; i < 10; i++) part(P.x + rnd(-7, 7), P.y - rnd(10, 36), rnd(-6, 6), rnd(-26, -6), rnd(.3, .7), pick([hex('#f4f5e4'), hex('#cfd8d4'), hex('#ffe2a8')]), { g: -8, glow: true, floor: false }); }
  /* плащ пепла: каждые две ладони пути — язык огня */
  if (MOD.sear > 0 && P.state === 'roll' && !P.air && !P.skim) { P.seared += Math.abs(P.vx) * dt; if (P.seared > 17) { P.seared = 0; if (!nearPit(P.x)) G.patches.push({ x: P.x - P.face * 8, t: 1.25, a: 0, slim: 1, dim: 1, h: DEEP || P.y < ground(P.x) - 3 ? -P.y : undefined }); if (Math.random() < .4) snd('flame', P.x, .3); } } else P.seared = 14;
  if (raging()) { if (!P.wroth) { P.wroth = true; snd('growl', P.x, .9); FX.ring(P.x, P.y - 24, 40, '#ff8a4a', .4); FX.text(P.x, P.y - 74, 'Ярость медведя', C.ember[3]); } if (Math.random() < dt * 9) part(P.x + rnd(-8, 8), P.y - rnd(8, 40), rnd(-6, 6), rnd(-40, -14), rnd(.4, .8), pick(C.ember), { g: -20, glow: true, floor: false }); } else P.wroth = false;
}
