'use strict';
/* Живые глаза. Сцены сами ставят герою P.mood; всё остальное время за лицо отвечает этот файл: смотрит, что происходит, и выбирает самое сильное чувство.
   Одни приходят событием — рана, отбитый клинок, находка, павший враг — и гаснут сами. Другие держатся, пока есть причина: враг рядом, силы кончились, замах тяжёлый */
const FEEL = { m: null, t: 9, d: 0, p: 0, g: null, hp: 0, par: 0, card: null, low: 0, out: false, grp: 0, last: null, idle: 0, look: [0, 0], lookT: 0, place: null, boss: null, win: 0, said: null, joke: 16, land: null, spied: new WeakSet() };
const feels = (m, d, p = 3, g = null) => { if (FEEL.t < FEEL.d && FEEL.p > p) return false; Object.assign(FEEL, { m, d, p, g, t: 0 }); return true; };
/* куда повёрнут взгляд, если смотреть в эту точку: вперёд или назад, выше или ниже */
const sees = (x, y) => { const dx = x - P.x, dy = y - (P.y - 38); return [Math.abs(dx) < 9 ? 0 : Math.sign(dx) * P.face, Math.abs(dy) < Math.max(15, Math.abs(dx) * .36) ? 0 : Math.sign(dy)]; };
const eyeOf = f => f.y - (f.tall ? f.tall * .86 : f.lowly ? 14 : 36 * ((f.L && f.L.k) || 1));
/* чужие слова: глаза слышат, как они сказаны */
const HEARS = [[/\?/, 'doubt'], [/мёртв|мертв|умер|могил|сгорел|погиб|пал\b|похорон|один остал/i, 'sad'], [/ха[ -]?ха|шут|пиво|мёд|пир|козёл|кот\b/i, 'glad'], [/!/, 'wow'], [/…/, 'sad']];

function feelEvents(dt, near, n) {
  const F = FEEL, s = P.state, top = maxHp(), u = P.hp / top;
  if (F.land !== LAND || G.trans) { Object.assign(F, { land: LAND, done: F.land !== LAND ? null : F.done, hp: P.hp, par: G.parries | 0, grp: 0, last: null, boss: null, win: 0, low: u < .3 ? 1 : 0 }); if (G.trans) return; }
  /* рана. А когда жизни осталось на донышке, после боли приходит страх */
  const lost = F.hp - P.hp; F.hp = P.hp; if (lost > .9 && s !== 'die') { feels('pain', clamp(.24 + lost / top * 1.5, .3, .85), 8); if (u < .28 && !F.low) F.low = .01; } if (u > .44) F.low = 0; if (F.low && F.low < 1 && (F.low += dt) > .55) { F.low = 1; feels('fear', 1.1, 6); }
  if ((G.parries | 0) > F.par) feels('mad', .55, 5); F.par = G.parries | 0;
  /* находка: чем ценнее, тем дольше сияют глаза */
  const c = G.cards.find(q => q.t >= 0); if (c && c !== F.card) { const small = !!GOODS[c.id] && G.seen[c.id]; feels(small ? 'glad' : 'star', small ? .8 : 1.8, 4, small ? null : [0, 1]); } F.card = c;
  if (P.st < 6) F.out = true; else if (P.st > maxSt() * .42) F.out = false;
  /* хозяин места: сперва изумление, а когда он пал — не сразу верится */
  const B = G.inBoss && G.foes.find(f => f.boss && !f.dead); if (B && F.boss !== B) { F.boss = B; F.win = 0; feels('wow', 1.05, 5, sees(B.x, eyeOf(B))); } if (F.boss && F.boss.dead && !F.win) F.win = .01; if (F.win > 0 && F.win < 9) { const w = F.win; F.win += dt; if (w < .1) feels('wow', .9, 7, sees(F.boss.x, eyeOf(F.boss))); if (w < 1.1 && F.win >= 1.1) { feels(u < .25 ? 'tired' : 'glad', 2.8, 6); F.win = 9; } }
  /* последний из стаи упал: выдох или улыбка */
  if (n) { F.grp = Math.max(F.grp, n); F.last = near; } else if (F.last) { if (F.last.dead && !G.inBoss) { if (u < .3) feels('tired', 1.9, 3); else if (F.grp > 1 || F.last.huge || F.last.champ) feels('glad', 1.3, 3); } F.last = null; F.grp = 0; }
  /* новое место: взгляд вверх */
  touched(n); const area = G.banner && G.banner.c === 'area' ? G.banner : null; if (area && area !== F.place) { F.place = area; if (!n) feels('wow', 1.2, 2, [0, -1]); }
}
/* места, которые нельзя пройти с пустым лицом: [откуда, докуда, чувство, взгляд, этаж] — один раз за приход в землю */
const TOUCH = {
  holm: [[1310, 1420, 'sad', [0, -1]], [2530, 2640, 'sad', [1, 0]]], bog: [[1650, 1730, 'sad', [1, 0]]], tomb: [[150, 260, 'sad', [0, -1], -F3], [560, 640, 'sad', [0, -1], -F3]],
};
function touched(n) { const F = FEEL, L = TOUCH[LAND.id]; if (!L || n) return; F.done ??= new Set(); for (const q of L) if (P.x > q[0] && P.x < q[1] && !F.done.has(q) && (q[4] === undefined || level(q[4], 40))) { F.done.add(q); feels(q[2], 1.9, 2, q[3]); } }
/* на что глянуть мимоходом: сундук, вещь на земле, пёс */
function spy() {
  for (const c of G.chests) if (!c.open && Math.abs(c.x - P.x) < 84 && level(yOf(c), 40)) return [c, c.x, yOf(c) - 8, 'star']; for (const l of G.loot) if (Math.abs(l.x - P.x) < 72) return [l, l.x, (l.y ?? ground(l.x)) - 4, 'star']; return null;
}
function stepFeel(dt) {
  const F = FEEL, s = P.state, a = ATK[s], u = P.hp / maxHp(); F.t += dt; let near = null, nd = 1e9, n = 0, blow = false;
  for (const f of G.foes) { if (f.dead || f.apart || f.fade < .4 || !(f.aware || f.boss && G.inBoss) || ['statue', 'chest', 'sleep', 'yield', 'bow', 'wait'].includes(f.state)) continue; const d = Math.hypot(f.x - P.x, (f.y - P.y) * 1.3); if (d > (f.boss ? 400 : 200)) continue; n++; if (f.state === 'atk' && d < 120) blow = true; if (d < nd) { nd = d; near = f; } }
  feelEvents(dt, near, n); const live = F.t < F.d, rage = raging(); let m = null, g = null, k = 0;
  if (s === 'die') m = P.t < .5 ? 'pain' : 'dim';
  else if (s === 'broken') m = 'dizzy';
  else if (s === 'downed' && (P.air || !P.did)) m = 'pain'; else if (s === 'downed' && P.t - P.t1 < .5) m = 'dizzy';
  else if (live && F.p > 3) { m = F.m; g = F.g; }
  else if (s === 'charge') m = P.charge > .86 || rage ? 'fury' : 'mad';
  else if (s === 'riposte') m = rage ? 'fury' : 'mad';
  else if (s === 'art') m = P.art?.mood || (rage ? 'fury' : P.art?.a.mood || 'mad');
  else if (a) m = rage || a.heavy && P.charge > .6 ? 'fury' : a.heavy || a.spin || s === 'atk4' || s === 'atk3' || s === 'plunge' || s === 'counter' ? 'mad' : 'keen';
  else if (['block', 'ward', 'parry', 'rebuff', 'poke'].includes(s)) m = P.st < maxSt() * .17 ? 'pain' : 'keen';
  else if (s === 'roll' || s === 'throw' || s === 'oil' || s === 'enter') m = 'keen';
  else if (s === 'jump') { if (P.vy > 130 && pitAt(P.x)) m = 'fear'; else if (P.vy > 330) m = 'wow'; }
  else if (s === 'drink') m = P.t * (MOD.sip ? 1.9 : 1) < .94 ? 'shut' : 'glad';
  else if (s === 'open') { m = P.t < .34 ? 'doubt' : 'star'; g = [0, 1]; }
  else if (s === 'pet') m = 'glad'; else if (s === 'rest') m = G.ft % 7.4 < 4.4 ? 'shut' : 'calm'; else if (s === 'wake') m = P.t < .26 ? 'shut' : 'tired';
  else if (s === 'ladder' || s === 'climb' || s === 'haul') { m = 'keen'; g = [0, -1]; }
  const free = s === 'move'; if (free) k = Math.abs(P.vx) < 30 ? 1 : .4;
  if (!m && P.brink > .25) { m = 'wow'; g = [0, 1]; k = 0; }
  if (!m && free && P.singe > 0) m = 'fear';
  if (!m && free && F.out) { m = 'tired'; k *= near ? .5 : 1; }
  /* красный замах видно и по лицу героя */
  if (!m && near && nd < 190 && near.state === 'atk' && near.g1 && near.atk && near.atk.unblock && near.t < (near.atk.from || .9)) { m = 'wow'; g = sees(near.x, eyeOf(near)); k *= .5; }
  if (!m && near && (free || s === 'land')) { m = u < .28 && blow ? 'fear' : rage ? 'fury' : 'keen'; g = sees(near.x, eyeOf(near)); if (m === 'fear') g = null; }
  if (!m && live) { m = F.m; g = F.g; }
  /* разговор: смотрит на того, кто говорит */
  if (!m && free) { const q = NPCS.find(q => q.talk > .3 && q.bark && !q.gone && Math.abs(q.x - P.x) < 120 && level(q.foot ?? q.y, 50)); if (q) { if (q.bark !== F.said) { F.said = q.bark; const h = HEARS.find(h => h[0].test(q.bark)); F.tone = h ? h[1] : 'calm'; F.toneT = 0; } F.toneT += dt; m = F.toneT > .5 && F.toneT < 2.3 ? F.tone : 'calm'; g = sees(q.x, q.y - (q.sits ? 26 : 36)); k *= .7; } }
  if (!m && free && u < .3) { m = 'tired'; k *= .35; }
  /* тишина: глаза гуляют сами */
  F.idle = free && !m && Math.abs(P.vx) < 6 ? F.idle + dt : 0; F.joke -= dt;
  if (!m && free) { const q = spy(); if (q) { g = sees(q[1], q[2]); m = 'calm'; if (!F.spied.has(q[0])) { F.spied.add(q[0]); feels(q[3], .7, 2, g); } } else if (F.idle > 1.5) { if ((F.lookT -= dt) <= 0) { F.lookT = rnd(.8, 2.4); const wet = airAt(P.x).rain > .3; F.look = pick(wet ? [[0, -1], [1, -1], [0, 0]] : [[0, 0], [0, 0], [1, 0], [-1, 0], [0, -1], [1, 1]]); } m = 'calm'; g = F.look; if (F.idle > 8 && F.joke <= 0) { F.joke = rnd(26, 44); feels(pick(['wink', 'doubt', 'tired', 'wink']), .9, 2); } } }
  P.felt = m; P.look = g; P.feltK = k;
}

/* ---------- враги ---------- */
/* У каждого свой нрав: храбрец злится, осторожный щурится, трус бледнеет, когда остался один */
const SOULS = ['bold', 'wary', 'coward', 'cold'], soulOf = f => f.soul || (f.soul = { huscarl: 'bold', berserk: 'bold', warden: 'bold', copper: 'cold', ashen: 'cold', torcher: 'coward', levy: 'wary', sapper: 'coward' }[f.type] || SOULS[Math.floor(hash2(f.home | 0, 7, 5) * 4)]);
const foeFeels = (f, m, d, p = 3) => { const q = f.felt || (f.felt = { m: null, t0: -9, d: 0, p: 0 }); if (G.ft - q.t0 < q.d && q.p > p) return; Object.assign(q, { m, t0: G.ft, d, p }); };
/* кто-то рядом увидел: друг упал, удар отбит, герой ранен */
const seesFallen = (f,o) => Math.abs(f.y-o.y)<55 && !(DEEP&&walled(f.x,o.x,f.y,o.y));
function foesSee(o,r,fn){
  for(const f of G.foes)if(f!==o&&!f.dead&&!f.apart&&f.aware&&Math.abs(f.x-o.x)<r&&seesFallen(f,o))fn(f);
}
const seesCharge = f => P.face!==f.face && f.toP()===f.face && !f.far() && !(DEEP&&walled(f.x,P.x,f.y,P.y));
function foeMind(f, s) {
  const u = f.hp / f.hpMax, soul = soulOf(f), q = f.felt || (f.felt = { m: null, t0: -9, d: 0, p: 0 }), live = G.ft - q.t0 < q.d;
  if (f.dead) return f.t < .22 ? 'pain' : f.t < .8 ? 'dim' : 'shut'; if (s === 'stun') return f.t < (f.broke ? .5 : .16) ? 'wow' : 'dizzy'; if (s === 'flee' || s === 'cringe') return 'fear'; if (s === 'bluff') return 'glad'; if (s === 'atk' && f.trick && f.trick.on) return 'keen'; if (f.stalkT > 0 && s === 'chase') return 'keen'; if (s === 'impaled') return 'pain'; if (s === 'down') return f.t < .4 ? 'pain' : 'dizzy'; if (s === 'hurt') return 'pain';
  if (f.flash > 0 && !(q.m === 'pain' && live)) { foeFeels(f, 'pain', .2, 6); return 'pain'; } if (s === 'atk') { const a = f.atk; if (live && q.p > 5) return q.m; return a.unblock || a.fell ? 'fury' : 'mad'; }
  if (live) return q.m; if (s === 'alert') return f.t < .28 ? 'wow' : soul === 'coward' ? 'fear' : 'mad'; if (s === 'fend' || s === 'crouch') return 'keen'; if (s === 'leap') return 'mad'; if (s === 'foil') return f.t < .22 ? 'mad' : 'glad'; if (s === 'rise') return f.t < .5 ? 'shut' : 'mad';
  if (!f.aware) { if (s === 'back') return 'doubt'; return null; }
  if (P.state === 'die') return 'glad'; const near = f.dist() < 84;
  if (soul === 'coward' && u < .45 && !G.foes.some(o => o !== f && o.aware && !o.dead && Math.abs(o.x - f.x) < 150)) return 'fear';
  if (near && P.state === 'charge' && P.charge > .5 && seesCharge(f)) return soul === 'bold' ? 'mad' : 'wow';
  if (s === 'pant') return 'tired'; return near ? { bold: 'mad', wary: 'keen', coward: null, cold: null }[soul] : null;
}
/* павший друг: одни цепенеют, другие звереют. Отбитый удар видят все вокруг */
{ const die = Foe.prototype.die, par = Foe.prototype.parried;
  Foe.prototype.die = function (o) {
    die.call(this,o);
    if(this.boss)return;
    let witness,near=120;
    foesSee(this,150,f=>{
      const s=soulOf(f),d=Math.abs(f.x-this.x);
      foeFeels(f,s==='coward'?'fear':s==='bold'?'fury':'wow',s==='coward'?1.5:.8,4);
      // Вздрогнуть могут все. Только ближайший, кто видел падение,
      // успеет опустить взгляд и сменить стойку.
      if(d<near&&(this.x-f.x)*f.face>=-18&&canReflect(f)){
        witness=f;near=d;
      }
    });
    if(witness)reflectOn(witness,'loss',this.x);
  };
  Foe.prototype.parried = function (line) {
    par.call(this,line);foesSee(this,130,f=>foeFeels(f,'wow',.6,3));
  };
}
/* ---------- люди ---------- */
/* говорит — и лицо под стать словам: вопрос, печаль, окрик, радость */
const SAYS = [[/^(Эй|Прочь|Руки|Попался|Изба)/, 'mad'], [/\?$/, 'doubt'], [/мертв|мёртв|умер|уснул|сгорел|погиб|могил|похорон|жаль|никого|привыкла|один остал|не проснул/i, 'sad'], [/тс-с|тише/i, 'keen'], [/!$/, 'glad'], [/…/, 'tired']];
Folk.prototype.paint = function (p, key) {
  if (p && !p.face && this.bark && (p.lid ?? 1) >= .3 && this.talk > .3) { if (this.said !== this.bark) { this.said = this.bark; this.saidT = G.ft; const q = SAYS.find(q => q[0].test(this.bark)); this.sayM = q ? q[1] : null; } const u = G.ft - this.saidT; if (this.sayM && u > .16 && u < 2.8) p.face = this.sayM; else if (this.sayM && u <= .16 && u > .05) p.face = 'shut'; }
  return Actor.prototype.paint.call(this, p, key);
};

/* Хозяева мест: ярость перед ударом, который не отбить; прищур, когда удар придержан; на коленях всё плывёт; ранил героя — доволен */
const BOSSLOOK = { dizzy: 'dizzy', crash: 'dizzy', fallen: 'dizzy', stun: 'dizzy', stuck: 'wow', slap: 'mad', burn: 'pain', paw: 'mad', rush: 'fury', run: 'fury', trot: 'keen', skid: 'wow', rise: 'tired', fend: 'keen', write: 'keen', foil: 'glad', beaten: 'pain', soar: 'fury', turn: 'fury', flinch: 'wow', nudged: 'wow', last: 'fury', omen: 'fury', thrown: 'wow', sag: 'tired' };
const bossUp = f => ['idle', 'near', 'go', 'guard'].includes(f.state);
function bossMind(f, s) {
  const t = f.t, u = f.hp / f.hpMax, q = f.felt || (f.felt = { m: null, t0: -9, d: 0, p: 0 }), live = G.ft - q.t0 < q.d;
  if (f.dead || s === 'die') return t < .35 ? 'wow' : t < 1.1 ? 'pain' : 'dim'; if (s === 'kneel') return t < .32 ? 'pain' : t < (f.kneelT ? f.kneelT[1] : 2.8) ? 'dizzy' : 'tired'; if (s === 'reel') return 'pain'; if (s === 'recoil') return t < .5 ? 'wow' : 'mad'; if (s === 'roar' || s === 'cast') return 'fury';
  if (s === 'atk' && f.atk) { const a = f.atk; return live && q.p > 5 ? q.m : f.wait > 0 ? 'keen' : a.unblock || a.fell && a.heavy ? 'fury' : 'mad'; } if (live) return q.m; if (!bossUp(f)) return BOSSLOOK[s] || null;
  if (f.flash > 0) { foeFeels(f, 'pain', .16, 2); return 'pain'; } if (P.state === 'die') return 'glad'; if (u < .14) return 'tired'; if (P.state === 'drink') return 'mad'; const calm = f.L && (f.L.head === 'runeking' || f.L.head === 'nokkS'); /* эти двое спокойны до последнего */ return Math.abs(P.x - f.x) < 124 ? f.phase > (calm ? 2 : 1) ? 'mad' : calm ? null : 'keen' : null;
}
/* Глаза врага: строка для рисунка головы. Перемена, как у героя, идёт через миг закрытых век */
function feelOf(f, p) {
  if (p.face || f.sham) return; const boss = !!f.boss, s = f.state; if (s === 'sleep' || s === 'statue' || s === 'wait' || s === 'doze' || (p.lid ?? 1) < .3) { f.moodNow = null; return; }
  const want = (boss ? bossMind(f, s) : foeMind(f, s)) || 'calm'; if (want !== f.moodNow) { if (f.moodWas !== want) { f.moodWas = want; f.lidT = G.ft; } if (G.ft - f.lidT > .05 || !f.moodNow) f.moodNow = want; } const now = f.moodNow, M = MOODS[now] || MOODS.calm; let x = 0, y = 0;
  if (boss) { if (bossUp(f)) { const d = Math.abs(P.x - f.x), h = P.y - 34 - (f.y - (f.tall || 46) * .84); y = h > Math.max(14, d * .42) ? 1 : h < -Math.max(12, d * .3) ? -1 : 0; } }
  else if (f.aware && !f.dead) { const g = f.gaze || 0; y = g < -13 ? -1 : g > 12 ? 1 : 0; } else if (!f.dead && s === 'idle') { const c = Math.floor((G.t + f.home) / 1.9), h = hash2(c, f.home | 0, 11); x = h < .22 ? -1 : h > .82 ? 1 : 0; y = h > .4 && h < .5 ? -1 : 0; }
  if (M.shake && !G.calm) x = Math.sin(G.ft * 31 + (f.home || 0)) > 0 ? 1 : 0; if (now === 'shut') { p.lid = 0; return; } if (now !== 'calm' || x || y) p.face = now + (x || y ? ',' + x + ',' + y : ''); return now;
}
/* голова чуть подаётся вслед чувству, а тело не трогаем: удар должен идти туда же, куда идёт клинок */
Foe.prototype.paint = function (p, key) { if (p && this.L) { const now = feelOf(this, p); if (now && !this.L.solid) { const dt = clamp(G.ft - (this.moodT ?? G.ft), 0, .05); this.moodT = G.ft; moodBody(this, p, now, dt, 0); } } return Actor.prototype.paint.call(this, p, key); };
for (const C of [Champion, Boss]) C.prototype.paint = function (p, key) { if (p) feelOf(this, p); return Actor.prototype.paint.call(this, p, key); };
