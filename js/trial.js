'use strict';
/* Испытание. Сколько весит чужой удар и сколько держится враг в каждой земле: герой в пути крепнет, и бор, курганы, рудник обязаны за ним поспевать.
   Рогов сначала три глотка, остальные пять надо найти. Поблажка после смертей есть, но включает её сам игрок. */

/* ---------- вес удара ---------- */
/* Рядовые, владыки, ловушки и огонь, живучесть рядовых.
   Сравниваем сами удары: у Бьярки 51 за секиру, у Торгрима 28.
   У короля меч первой ночи (50), у Сурта тяжёлый молот (25). */
const HARSH = {
  fall: [1, 1, 1, 1], road: [1.2, 1.36, 1.1, 1], forest: [1.7, 1.7, 1.25, 1.1],
  tomb: [1.9, 2.5, 1.35, 1.25], mine: [1.98, 2.12, 1.4, 1.15],
  bog: [2.1, 2.54, 1.5, 1.25], holm: [2.17, 1.49, 1.4, 1.35],
};
/* Дальние земли одного яруса идут одна за другой. Удар усиливается
   и в свободном путешествии. Уровень героя, открытые огни и порядок
   обхода земель не меняют силы уже встреченного противника. */
const NORTH_BLOWS = {
  harvest: [1.35, 1.58],
  barrows: [1.58, 1.66], wild: [1.73, 1.7], delta: [1.76, 1.74], web: [1.83, 1.95],
  bone: [1.94, 1.98], mine2: [2.04, 2.06], prison: [2.12, 2.26], holm2: [2.2, 2.1],
  burrow: [2.21, 2.27], ford: [2.25, 2.31], pass: [2.34, 2.52], twins: [2.42, 2.59],
  isles: [1.92, 1.99], storm: [2.53, 2.65], forge: [2.65, 2.77], throne: [2.78, 1.69]
};
function northTrial(id,tier){
  const [guard,lord]=NORTH_BLOWS[id]||[1.1+tier*.245,1.18+tier*.22];
  return [guard,lord,1.06+tier*.13,1+tier*.143];
}
/* В следующем круге крепнут и защитники тракта, к которым возвращаешься
   с уже закалённым клинком. Обвалы, ловушки и первая ночь остаются прежними. */
function circleWeight(){
  return G.fall||LAND.id==='fall'?0:Math.min(7,G.taken?.cycle||0);
}
function harsh(){
  const q=HARSH[LAND.id]||[2.4,2,1.6,1.5],n=circleWeight();
  if(!n)return q;
  const early=LAND.id==='road'?.54:LAND.id==='forest'||LAND.id==='inn'?.26:0;
  return [q[0]*(1+.14*n+early*.5),q[1]*(1+.12*n+early*.36),q[2],q[3]*(1+.23*n+early)];
}
function circleGuard(foes){
  const n=circleWeight();
  if(!n)return;
  for(const f of foes){
    if(f.souls>0)f.souls=rn(f.souls*(1+.25*n));
    if((f.boss||f.mate)&&!f.saga){
      const k=1+.23*n+(LAND.id==='road'?.54:LAND.id==='forest'?.26:0);
      f.hp=f.barHp=f.hpMax=rn(f.hpMax*k);
    }
  }
}
/* чей это удар: у первого встречного рука легче, он учит */
function weigh(o) { const k = harsh(), s = o.src || o.it && o.it.src; return s ? s.boss || s.mate ? k[1] : s.green ? Math.min(k[0], 1.1) : k[0] : G.inBoss ? k[1] : k[2]; }
{ const strike1 = strikePlayer; strikePlayer = function (o) { const k = weigh(o); return strike1(k === 1 ? o : { ...o, dmg: o.dmg * k, k, ks: 1 + (k - 1) * .35 }); }; }
/* живучесть: зовётся, когда враг встаёт на своё место. hp0 — сколько было бы на тракте */
function hardy(f) { const k = f.boss || f.green || f.huge ? 1 : harsh()[3]; f.hp0 = f.hpMax; if (k !== 1) f.hpMax = Math.round(f.hpMax * k); }

/* ---------- пять рогов ---------- */
Object.assign(REST, {
  horn: { ...REST.horn, horn: 1 },
  horn2: { name: 'Рог Ульфа', what: 'За зверя в капкане. У очага наполняется на один рог больше.', horn: 1 },
  horn3: { name: 'Рог утонувших', what: 'Мокрый, зато целый. У очага наполняется на один рог больше.', horn: 1 },
  horn4: { name: 'Рог с конька', what: 'Висел на крыше от грома. У очага наполняется на один рог больше.', horn: 1 },
});
{ const horn = (tone, more) => b => { const q = new Buf(22, 22); q.blitRot(WEAPON.horn, 11, 11.5, 5.5, 3.5, 0, 1.75, 1.75); b.blit(tone ? q.map((c, x, y) => mix(c, hex(tone[0]), tone[1])) : q, 0, 0); more(b); };
  Object.assign(PITICON, {
    /* обмотан шкурой, на ремешке волчий клык */
    horn2: horn(null, b => { const f = ramp('#3a2c20 #5e4833 #86694a #b0916a'); for (let i = 0; i < 6; i++) { b.rect(8 + i, 9 + (i >> 1), 1, 5 - (i >> 2), f[1 + (i * 7 % 3)]); b.set(8 + i, 8 + (i >> 1), f[3]); } b.path([10, 14, 11, 17], f[0]); b.poly([10, 17, 13, 17, 11.4, 21], hex('#efe6cc')); b.set(12, 18, hex('#b9ab88')); }),
    /* тина и ракушка */
    horn3: horn(['#2f5a50', .34], b => { const m = MIRE.moss; for (const [x, y, l] of [[6, 13, 4], [9, 14, 6], [12, 13, 3], [15, 11, 5]]) { b.path([x, y, x + .6, y + l], m[3]); b.set(x, y, m[5]); } b.ellipse(13.4, 9.4, 1.9, 1.7, hex('#d9cfb4')); b.set(13, 9, hex('#8a7a5c')); b.set(14, 10, hex('#fff6dc')); }),
    /* закопчён, перевязан красной нитью */
    horn4: horn(['#2a211d', .4], b => { const r = ramp('#5e1a14 #a5302a #d8604a'); for (const x of [8, 9, 13]) { b.rect(x, 8 + (x > 10 ? 1 : 0), 1, 6, r[1]); b.set(x, 9, r[2]); } b.path([9, 14, 7, 18], r[1]); b.path([9, 14, 10, 19], r[2]); }),
  });
}
/* Ульф угощает того, кто поймал зверя его капканом */
function ulfPrompt() {
  if (G.taken.snare !== 1 || P.air || Math.abs(P.x - YULF.x) > 40 || !level(ground(YULF.x))) return null;
  return { s: 'Рассказать об улове', x: YULF.x, up: 70, run: () => strollTo(YULF.x + (P.x < YULF.x ? -24 : 24), () => { P.face = Math.sign(YULF.x - P.x); pSet('cast'); P.act = 'heroOffer'; P.inv = 2; G.taken.snare = 2; YULF.bark = 'Попался, говоришь? Держи рог. Полный я бы не отдал.'; YULF.talk = 5; YULF.cd = 7; later(1.1, () => { snd('win', undefined, .8); gain('horn2'); lamp(YULF.x, ground(YULF.x) - 30, 70, '#ffb14a', .5); if (P.state === 'cast') pSet('move'); }); }) };
}
/* рог под чашей: стоит на столе утонувших, пока его не возьмут */
const hornAtWake = () => G.taken.bowl && !G.taken.horn3 && (WAKE.s === 'rest' && WAKE.t > 1.5 || WAKE.s === 'empty');
function takeHorn3() { P.face = Math.sign(CUPW - P.x) || 1; pSet('cast'); P.inv = 1.2; later(.4, () => { G.taken.horn3 = 1; gain('horn3'); if (WAKE.s === 'rest') wakeSay(2, 'И рог бери. Нам и так налито. По пояс.', 4.6); else FX.text(P.x, P.y - 60, 'Уже налит. Болотом', C.life[2]); }); later(.8, () => { if (P.state === 'cast') pSet('move'); }); }

/* ---------- поблажка ---------- */
/* Гибнешь раз за разом — раны легче, пока не зажжён новый огонь или не пал владыка. По умолчанию выключена */
const EASE = { on: false };
const spare = () => EASE.on ? 1 - .07 * clamp((G.mercy | 0) - 1, 0, 5) : 1;
function showEase() { $('b-ease').textContent = EASE.on ? 'Поблажка: включена' : 'Поблажка: выключена'; $('ease-say').textContent = EASE.on ? (G.mercy > 1 ? `Сейчас раны легче на ${Math.round((1 - spare()) * 100)}%.` : 'Погибнешь дважды подряд — раны станут легче.') : 'Поможет, если гибнешь раз за разом.'; }
function setEase(v, mute) { EASE.on = v; if (!mute) { snd('ui'); try { localStorage.setItem('chertog-ease', v ? '1' : '0'); } catch (e) {} } showEase(); }
/* после четвёртой смерти подряд игра один раз скажет, что поблажка есть */
function easeWord() { if (EASE.on) { if (G.mercy > 1) { FX.text(P.x, P.y - 62, 'Очаг бережёт тебя: раны легче', C.gold[2]); snd('rally'); } } else if (G.mercy > 3 && !G.taken.easeTip) { G.taken.easeTip = 1; hint('Тяжело?', 'Открой паузу и включи «Поблажку»', 6); } }
