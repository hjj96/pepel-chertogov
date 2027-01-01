'use strict';
/* Ум врага. Ждёт, когда герой потянется к рогу. Держит замах, пока тот не дёрнется. Замахивается понарошку. Пугается огня и гибели вожака, бежит и спотыкается.
   Щитоносец встаёт перед лучником и приседает, чтобы тот стрелял поверх. Одно остаётся честным всегда: от блика на клинке до касания времени столько же, сколько раньше. */

/* ---------- кто на что способен ---------- */
/* hold — придержать замах, feint — обмануть, greed — броситься на пьющего, nerve — как легко напугать. Без nerve — не боится ничего */
const GUILE = {
  draugr: { hold: .1, feint: .05, greed: .75, nerve: .04 }, archer: { greed: .9, nerve: .04 }, warg: { greed: .95, nerve: .4 }, huscarl: { hold: .24, feint: .06, greed: .9 }, levy: { hold: .16, feint: .12, greed: .7, nerve: .3 },
  bog: { hold: .12, greed: .5 }, torcher: { hold: .08, greed: .9, nerve: .7 }, berserk: { hold: .1, feint: .06, greed: 1 }, boar: { greed: .9, nerve: .2 }, ashen: { hold: .16, feint: .05, greed: .6 },
  miner: { hold: .14, feint: .05, greed: .6, nerve: .5 }, dvergr: { hold: .2, feint: .07, greed: .7, nerve: .12 }, sapper: { greed: .9, nerve: .8 }, warden: { hold: .22, feint: .05, greed: .8 }, copper: { hold: .16, greed: .6 }, coat: { hold: .3, feint: .16, greed: .8 },
};
/* первая земля учит, дальняя уже ничего не прощает */
const CUNNING = { road: .6, forest: .85, tomb: 1, mine: 1, bog: 1.1, holm: 1.25, fall: 0 }, cunning = () => CUNNING[LAND.id] ?? clamp(.65+((HARSH[LAND.id]?.[0]??2)-1.2)*.48,.65,1.4);
const guileOf = f => f.guile || (f.guile = (() => { const c = { hold: 0, feint: 0, greed: 0, nerve: 0, ...(f.green || f.boss ? null : GUILE[f.type]) }, s = soulOf(f); if (f.helm) { c.hold = .24; c.feint = .1; } if (s === 'wary') c.hold *= 1.4; if (s === 'bold') { c.feint *= .5; c.greed *= 1.15; } if (c.nerve) c.nerve = clamp(c.nerve + { bold: -.25, wary: .05, coward: .36, cold: -.1 }[s], 0, .95); return c; })());

/* ---------- замах, который ждёт ---------- */
/* Решает в начале удара. Только один удар с ясным замахом: вертушки и быстрые тычки не придержать */
{ const start0 = Foe.prototype.start, tick0 = Foe.prototype.attackTick, base0 = Foe.prototype.base, limp0 = Foe.prototype.limp, die0 = Foe.prototype.die, paint0 = Foe.prototype.paint, set0 = Foe.prototype.set;
  Foe.prototype.start = function (a) {
    const from = this.state, answer = rememberedBlow(this), sly = this.sly || answer; a = answer || crushing(this, a) || a; start0.call(this, a); this.trick = null; this.sly = 0; if (from === 'foil' || sly || a.spin || a.through || !(a.glint >= .16) || G.lesson) return;
    const c = guileOf(this), k = cunning() * (from === 'atk' ? .6 : 1), r = Math.random(), at = a.glint - .02; if (r < c.hold * k) this.trick = { k: 'hold', at, t: rnd(.24, .62) }; else if (r < (c.hold + c.feint) * k && from !== 'atk' && this.dist() <= a.reach + 16) this.trick = { k: 'feint', at };
  };
  Foe.prototype.base = function (dt) {
    this.dt0 = dt; const run = this.eager > 0 && this.state === 'chase' && this.vx * this.toP() > 0 && this.dist() > 44; if (this.eager > 0) this.eager -= dt; if (run) this.vx *= 1.75; base0.call(this, dt); if (run) this.vx /= 1.75;
    if (this.greed > 0 && (this.greed -= dt) <= 0) rushIn(this);
  };
  Foe.prototype.attackTick = function (a) {
    const q = this.trick; if (q && !this.g1 && this.t >= q.at) { if (q.k === 'feint') { feintOf(this, a); return; } if (q.t > 0) { holdSwing(this, q, a); return; } q.on = false; }
    return tick0.call(this, a);
  };
  Foe.prototype.limp = function (dt) { return this.reflection && reflectStep(this,dt) || limp0.call(this, dt) || witted(this, dt); };
  Foe.prototype.set = function (s) {
    const from=this.state;
    if(s!=='atk')this.trick=null;
    if(s!=='chase')this.reflection=null;
    if(s!=='atk'&&s!=='chase'){this.heldOff=null;this.crushUntil=0;}
    set0.call(this,s);
    if(from==='atk'&&s==='chase')shieldAnswer(this);
  };
  Foe.prototype.paint = function (p, key) { const q = p && !this.dead && witPose(this, p); return paint0.call(this, q || p, q && q !== p ? this.state : key); };
  /* гибель рядом: вожак пал — остальные думают о себе */
  Foe.prototype.die = function (o) { const led = LEADERS.has(this.type) || this.lord; die0.call(this, o); if (LAND.id === 'fall') return; for (const f of G.foes) if (f !== this && !f.dead && !f.boss && f.aware && Math.abs(f.x - this.x) < (led ? 190 : 120) && seesFallen(f,this)) { const n = guileOf(f).nerve; if (n && Math.random() < n * (led ? 1.7 : o.crit || o.heavy ? .8 : .42)) later(rnd(.05, .3), () => f.scare(rnd(1.5, 2.6), led ? 'led' : 'mate')); } };
}
const LEADERS = new Set(['huscarl', 'berserk', 'warden']);
/* Щит держат не вечно: кто простоял за ним дольше секунды, получает самый тяжёлый удар из тех, что достают */
const CRUSH = { draugr: () => DR.chop, huscarl: () => HU.chop, bog: () => BG.maul, miner: () => MN.over, dvergr: () => DG.bash, berserk: () => BZ.cross, warden: () => WDA.over, coat: () => SV.toss };
function crushing(f, a) {
  if (f.green || f.boss || P.state !== 'block' || P.t < 1.05 || G.lesson || LAND.id === 'fall') return null; const c = CRUSH[f.type]; if (!c || f.state === 'foil' || f.dist() > (c().near || 30) + 14 || Math.random() > .75) return null;
  if (!G.seen.crush) { G.seen.crush = 1; later(1.3, () => { if (P.state !== 'die') hint('За щитом не отсидишься', 'Тяжёлый удар отбей в миг касания или уйди кувырком', 4.6); }); } return c();
}
/* Клинок занесён и дрожит. Ждёт, пока герой не сорвётся: кувырок кончился — бьёт; сам герой бьёт — бьёт раньше */
function holdSwing(f, q, a) {
  const dt = f.dt0 || 1 / 60, d = f.dist(); if (!q.on) { q.on = true; q.u = 0; snd('tense', f.x); } q.u += dt; q.t -= dt; f.t = q.at; f.face = f.toP(); f.vx = lerp(f.vx, d > (a.near || 30) + 14 ? f.face * 15 : 0, .16);
  if (P.state === 'roll' && d < 130) q.t = Math.max(q.t, .5 - P.t); else if (P.state === 'drink') q.t = Math.min(q.t, .02); else if (ATK[P.state] && d < a.reach + 12) q.t = Math.min(q.t, .1); if (q.u > 1.5) q.t = 0;
}
/* Дёрнулся, топнул — и настоящий удар следом, с полным бликом */
function feintOf(f, a) { f.sham2 = a; f.set('bluff'); f.vx = f.face * 46; snd('feint', f.x); FX.dust(f.x + f.face * 12, 4, 6, 40); if (!G.seen.feint) { G.seen.feint = 1; later(.9, () => hint('Он обманул тебя замахом', 'Верь только блику на клинке', 4)); } }

/* ---------- бросок на пьющего ---------- */
const HASTE = ['lungeT', 'leapT', 'rushT', 'tossT', 'throwT', 'braceT', 'chargeT'];
function rushIn(f) {
  if (f.dead || f.state !== 'chase' || f.far() || P.state !== 'drink' && P.state !== 'move') return; f.cool = 0; f.eager = .9; f.stalkT = 0; f.cover = null; f.sly = 1; for (const k of HASTE) if (f[k] > 0) f[k] = 0; foeFeels(f, 'glad', .34, 6); if (f.type === 'archer') { f.quick = true; f.set('draw'); snd('draw', f.x); } else snd(f.voice || 'groan', f.x, .7);
  if (!G.seen.sip && LAND.id !== 'fall') { G.seen.sip = 1; later(1.5, () => hint('Враги ждут, когда ты пьёшь', 'Отойди подальше или сперва сбей их', 4.4)); }
}

/* ---------- страх ---------- */
/* Бежит от героя, руки над головой; может споткнуться о собственные ноги. Бежать некуда — вжимается в угол */
const CRIES = { fire: ['Горю!', 'Горячо!', 'А-а-а!'], led: ['Вожак пал!', 'Без него — никак!', 'Бежим!'], mate: ['Следующий — я?', 'Только не меня!', 'Назад!'], dwarf: ['Я на такое не нанимался!', 'Мама-гора!', 'Смена кончилась!', 'Я просто копаю!'] };
Foe.prototype.scare = function (T, why) {
  if (this.dead || this.boss || !this.aware || LAND.id === 'fall' || G.t - (this.fledT ?? -99) < 9 || !guileOf(this).nerve || why === 'fire' && guileOf(this).nerve < .1 || !['chase', 'alert', 'atk', 'hurt', 'toss', 'draw', 'loose', 'brace', 'crouch', 'land'].includes(this.state)) return false;
  this.fledT = G.t; this.plan = []; this.lift = 0; this.alt = 0; this.cover = null; this.eager = 0; this.set('flee'); this.fleeT = T; this.fleeD = -this.toP(); this.slipT = this.L && Math.random() < .5 ? rnd(.45, T * .7) : 99; foeFeels(this, 'fear', T + .4, 5); snd(this.voice || 'groan', this.x, .8);
  if (this.L && Math.random() < .6) shout(this, pick(this.say && why !== 'fire' ? CRIES.dwarf : CRIES[why] || CRIES.mate), C.dust[2]); return true;
};
function witted(f, dt) {
  const s = f.state;
  if (s === 'bluff') { f.vx *= .84; if (f.t > .16) f.face = f.toP(); if (f.t > .34) { const a = f.sham2; f.sly = 1; f.start(a); f.t = Math.max(0, a.glint - .17); } return true; }
  if (s === 'flee') {
    const k = f.fleeD, room = k > 0 ? f.hi - f.x : f.x - f.lo, wall = DEEP && walled(f.x, f.x + k * 26, f.y); if (room < 14 || wall) { f.set('cringe'); f.face = f.toP(); return true; }
    f.face = k; f.vx = lerp(f.vx, k * Math.max(88, f.speed * (f.L ? 1.9 : 1.2)), 1 - Math.exp(-8 * dt)); if (f.L && Math.random() < dt * 9) part(f.x + rnd(-3, 3), f.y - 42, -k * rnd(10, 50), rnd(-70, -20), .5, C.water[1], { g: 380, floor: false });
    /* через упавшего перепрыгивает */
    if (!(f.skipT > 0) && f.L && G.foes.some(o => o !== f && (o.state === 'stun' || o.state === 'down') && (o.x - f.x) * k > 2 && (o.x - f.x) * k < 22 && Math.abs(o.y - f.y) < 24)) f.skipT = .44; if (f.skipT > 0) { f.skipT -= dt; f.lift = f.skipT > 0 ? -Math.sin((1 - f.skipT / .44) * Math.PI) * 18 : 0; if (f.skipT > 0) return true; }
    if (f.t > f.slipT) { f.set('stun'); f.stunDur = 1.3; f.trip = true; f.flung = false; f.vx = k * 96; snd('fall', f.x, .7); FX.dust(f.x + k * 10, 8, 14, 50); return true; } if (f.t > f.fleeT) { f.cool = rnd(.2, .7); f.set('chase'); f.face = f.toP(); } return true;
  }
  if (s === 'cringe') { f.vx *= .8; f.face = f.toP(); if (f.t > 1.2 || f.dist() < 34 && f.t > .5) { f.cool = rnd(0, .25); f.set('chase'); } return true; }
  if (s !== 'chase' || f.eager > 0 || f.boss || f.far()) return false; const d = f.dist(); if (d > 330) return false;
  /* щит перед лучником */
  if (f.cover) { const o = f.cover, k = Math.sign(P.x - o.x) || 1; if (o.dead || !o.aware || Math.abs(o.x - f.x) > 190 || (f.x - o.x) * k < -4 || d < 66 || f.bareArm || f.raged) f.cover = null; else { const gx = clamp(o.x + k * 34, f.lo, f.hi), e = gx - f.x; f.face = f.toP(); f.vx = lerp(f.vx, Math.abs(e) < 4 ? 0 : clamp(e * 3, -f.speed * 1.3, f.speed * 1.3), .14); f.cool = Math.max(f.cool, .05); f.stoop = lerp(f.stoop || 0, o.state === 'draw' || o.state === 'toss' ? 1 : .35, 1 - Math.exp(-9 * dt)); return !(f.type === 'levy' && f.braceT <= 0 && P.vx * -f.face > 100); } }
  if (f.stoop) f.stoop = f.stoop < .03 ? 0 : f.stoop * Math.exp(-9 * dt);
  /* герой ранен, а рог полон: осторожный кружит поодаль и ждёт, когда тот потянется к рогу */
  if (f.stalkT > 0) { f.stalkT -= dt; if (P.hp > maxHp() * .5 || !P.flasks || d < 46) { f.stalkT = 0; return false; } const u = Math.sin(G.t * 1.5 + f.home) * 9; f.face = f.toP(); f.vx = lerp(f.vx, d > 104 + u ? f.face * f.speed : d < 82 + u ? -f.face * f.speed * .7 : 0, .1); return true; } return false;
}

/* ---------- раз в миг: кто кого прикрывает, не пьёт ли герой ---------- */
const COVERS = new Set(['levy', 'huscarl', 'dvergr']), SHOOTERS = new Set(['archer', 'torcher', 'sapper']), STALKERS = new Set(['draugr', 'levy', 'ashen', 'dvergr', 'miner', 'coat']);
const WITS = { sip: false, t: 0 };
function stepWits(dt) {
  if (G.mode !== 'play' || LAND.id === 'fall') return; const on = P.state === 'drink';
  if (on && !WITS.sip) for (const f of G.foes) if (!f.dead && !f.boss && f.aware && f.state === 'chase' && f.dist() < 200 && !f.far() && Math.random() < guileOf(f).greed * (LAND.id === 'road' && !G.taken.parry ? .5 : 1)) f.greed = rnd(.05, .2); WITS.sip = on;
  if ((WITS.t -= dt) > 0) return; WITS.t = .3; const weak = P.hp < maxHp() * .42 && P.flasks > 0;
  for (const f of G.foes) {
    if (f.dead || f.boss || !f.aware || f.state !== 'chase' || f.green) continue; const s = soulOf(f);
    if (weak && STALKERS.has(f.type) && (s === 'wary' || s === 'cold') && !(f.stalkT > 0) && G.t - (f.stalk0 ?? -99) > 9 && f.dist() > 60) { f.stalk0 = G.t; f.stalkT = rnd(1.5, 2.8); }
    if (f.cover || !COVERS.has(f.type) || f.raged || f.bareArm || f.dist() < 74) continue; let bd = 175;
    for (const o of G.foes) { if (o === f || o.dead || !o.aware || o.ledge && !DEEP || !SHOOTERS.has(o.type) || Math.abs(o.y - f.y) > 30 || G.foes.some(q => q !== f && q.cover === o)) continue; const k = Math.sign(P.x - o.x), e = Math.abs(o.x - f.x); if ((f.x - o.x) * k > -4 && e < bd) { bd = e; f.cover = o; } }
  }
}

/* Сначала оглянулся, потом решил. Жест живёт по времени боя, в паузе
   не стареет. Не прерываем удара, натяжения лука и прикрытия товарища. */
const WATCHFUL = new Set(['draugr','huscarl','levy','berserk','archer','torcher','miner','dvergr','sapper','warden','ashen']);
function canReflect(f){
  return f.state==='chase'&&f.aware&&!f.boss&&!f.dead&&!f.green&&f.L&&WATCHFUL.has(f.type)&&
    !f.school&&!f.sham&&!f.fake&&!f.alt&&!f.cover&&!(f.stoop>.02)&&!(f.eager>0)&&!f.flash&&
    P.state!=='die'&&!G.lesson&&!G.fall&&LAND.id!=='fall'&&G.ft>=(f.reflectAfter??0)&&
    f.dist()<185&&!f.far()&&!(DEEP&&walled(f.x,P.x,f.y,P.y));
}
function reflectOn(f,why,x){
  const soul=soulOf(f),loss=why==='loss';
  f.reflection={at:G.ft,soul,why,x,d:loss?.79:.61};
  f.reflectAfter=G.ft+6.6;
  // Не меняем направление шага посреди взмаха. Трус отступит
  // подальше, храбрец после первого потрясения заступит место павшего.
  f.stalkT=0;
}
function reflectStep(f,dt){
  const q=f.reflection,t=G.ft-q.at,loss=q.why==='loss';
  if(f.state!=='chase'||f.dead||!f.aware||f.flash||f.cover||f.eager>0||
      f.toP()!==f.face||P.state==='die'||G.lesson||f.far()||f.dist()>195){
    f.reflection=null;return false;
  }
  if(t>=q.d){
    f.reflection=null;
    // Только в дальних землях запоминает встретивший его щит.
    if(!loss&&q.soul!=='coward'&&cunning()>=.95)f.crushUntil=G.ft+1.35;
    return false;
  }
  let v=0;
  if(q.soul==='coward')v=-f.face*f.speed*(loss?1.31:.82);
  else if(q.soul==='wary'&&f.dist()<59)v=-f.face*f.speed*.64;
  else if(q.soul==='bold'&&t>.25&&f.dist()>43)v=f.face*f.speed*1.35;
  const x=f.x+Math.sign(v)*16;
  const edge=f.ledge?x<f.ledge.x0||x>f.ledge.x1:inPit(x);
  if(edge||x<f.lo||x>f.hi||DEEP&&walled(f.x,x,f.y))v=0;
  f.vx=lerp(f.vx,v,1-Math.exp(-14*dt));
  return true;
}

/* Число отдельных замахов, от которых спас щит. Одна вертушка —
   одна встреча. Доспехи, уклонение и оглушение здесь не считаются. */
Foe.prototype.metShield=function(r){
  if(r==='hit'||r==='broken'||r==='parry'){this.heldOff=null;return;}
  if(r!=='block'||this.green||this.dead||this.boss||G.fall||G.lesson||!WATCHFUL.has(this.type)||
     !['block','ward','poke','counter','parry'].includes(P.state)||!this.swept||this.heldOff?.swing===this.swept)return;
  const last=this.heldOff;
  const times=last&&G.ft-last.at<4.8?last.times+1:1;
  this.heldOff={swing:this.swept,at:G.ft,times};
};
function shieldAnswer(f){
  const h=f.heldOff;
  if(!h||h.times<2||G.ft-h.at>2||!canReflect(f)||f.dist()>108)return;
  f.heldOff=null;
  reflectOn(f,'shield',P.x);
}
function rememberedBlow(f){
  const until=f.crushUntil;
  f.crushUntil=0;
  if(!(until>G.ft)||f.state!=='chase'||f.sly||f.green||G.lesson||P.state==='downed')return;
  const a=f.type==='huscarl'&&f.raged?HU.hew:f.type==='levy'?LV.jab:
    f.type==='dvergr'?DG.chop:CRUSH[f.type]?.();
  if(!a||f.dist()>a.reach+3)return;
  // Упрямый взмах легко навязать и отбить. Нет обмана, подвисания
  // перед бликом, продолжения старой серии или лишнего ускорения.
  f.plan=[];
  return a;
}

/* Голова оборачивается первой, плечи догоняют. Руки двигаются только
   в свободной стойке. Когда зазвенит сталь, её путь уже не меняем. */
function resolvePose(f,p){
  if(f.state!=='chase'||p.rot||!f.L||!f.aware||f.flash||f.cover)return;
  const q=f.reflection;
  if(!q){
    // Держишь тяжёлый клинок на весу. Из-за спины угрозы не видно.
    if(P.state!=='charge'||P.charge<=.23||f.green||f.dist()>=84||
       !WATCHFUL.has(f.type)||f.school||!seesCharge(f))return;
    const k=smooth((P.charge-.23)/.42),s=soulOf(f);
    if(s==='bold'){
      p.nod-=12*k;p.hdx+=1.2*k;p.ln+=3*k;p.bx+=2*k;
      p.face='scorn';
    }else if(s==='coward'){
      p.nod-=15*k;p.hx-=2*k;p.hy+=2*k;p.ln-=5*k;p.by-=4*k;
      p.face='fear';
    }else{
      p.nod-=8*k;p.hy+=2*k;p.by-=2.5*k;p.hdx-=k;
      p.face='keen,0,-1';
    }
    return;
  }
  const t=G.ft-q.at;
  if(t<0||t>=q.d)return;
  const loss=q.why==='loss',turn=loss?.31:.21;
  const a=smooth(t/.11)*(1-smooth((t-turn+.06)/.21));
  const b=smooth((t-turn+.04)/.21)*(1-smooth((t-q.d+.17)/.17));
  const side=Math.sign(q.x-f.x)*f.face;
  p.lid=1-smooth((t-turn+.04)/.06)*(1-smooth((t-turn-.02)/.06));
  p.nod+=(loss?22:14)*a;p.hdx+=(loss?side*1.9:-1)*a;
  p.hdy+=1.35*a;p.tw-=.4*a;
  p.face=loss?'grief':'doubt,0,1';
  if(q.soul==='bold'){
    p.ln+=6*b-3*a;p.nod-=15*b;p.hy+=1.8*b;p.bx+=3*b;p.by-=3*b;
    p.jaw=Math.max(p.jaw||0,(loss?.86:.33)*b);
    if(t>turn)p.face=loss?'fury':'scorn';
  }else if(q.soul==='coward'){
    p.ln-=7*b;p.hx-=3*b;p.nod-=17*b;p.hy+=2*b;p.hdx-=b;
    p.bx=lerp(p.bx,9,b);p.by=lerp(p.by,-7,b);
    p.jaw=Math.max(p.jaw||0,.79*b);
    if(t>turn)p.face='fear';
  }else if(q.soul==='wary'){
    p.hy+=3*b;p.ln+=4*b;p.nod-=9*b;p.bx+=2*b;p.by-=4*b;p.ax-=2*b;
    if(t>turn)p.face='grim';
  }else{
    p.nod-=11*b;p.hdx-=2*b;p.tw-=.36*b;p.ay-=2*b;
    if(t>turn)p.face='keen,1,0';
  }
}

/* ---------- тело выдаёт ---------- */
/* Обман и страх — поверх стойки каждого: свои плечи, своё оружие */
Object.assign(BLEND, { bluff: .035, flee: .07, cringe: .08 });
const FRIGHT = { hy: 8, ln: 13, hdx: 1, hdy: 4, ax: 7, ay: -7, bx: 6, by: -10, nod: 15, jaw: .7 };
function witPose(f, p) {
  const s = f.state, S = Math.sin;
  if(f.reflection||P.state==='charge')resolvePose(f,p);
  if (s === 'atk' && f.trick && f.trick.on) { const u = f.trick.u, k = smooth(u / .2), t = G.ft; p.hy = (p.hy || 0) + 1.7 * k; p.ln = (p.ln || 0) - 2.4 * k + S(t * 37) * .5 * k; p.hdx = (p.hdx || 0) + .8 * k; p.ax = (p.ax || 0) - 1.4 * k + S(t * 43) * .4 * k; p.ay = (p.ay || 0) - .8 * k + S(t * 51) * .4 * k; p.wa = (p.wa || 0) - 7 * k + S(t * 39) * 1.3 * k; if (Math.abs(f.vx) > 5) gait(p, f.ph, f.vx, 1, { sa: 0, sb: 0, lift: 2 }); return p; }
  if (s === 'bluff') { const a = f.sham2, w = a.anim ? sample(a.anim, a.glint - .02) : p, u = f.t, k = smooth(u / .09) * (1 - smooth((u - .17) / .14)); p = { ...w, noShield: p.noShield }; p.ln += 11 * k; p.hx = (p.hx || 0) + 6 * k; p.hy = (p.hy || 0) + 2.8 * k; p.ax += 11 * k; p.ay += 3 * k; p.wa += 82 * k; p.hdx = (p.hdx || 0) + 2 * k; p.nod = (p.nod || 0) - 6 * k; p.jaw = Math.max(p.jaw || 0, .9 * k); p.f1x = (p.f1x || 0) + 5 * smooth(u / .11); p.f1y = (p.f1y || 0) - 6 * S(clamp(u / .11, 0, 1) * Math.PI); return p; }
  if (s === 'flee' && f.L) { const a = f.t * 15 + f.home, back = S(f.t * 4.2 + f.home) > .55 ? 1 : 0, k = smooth(f.t / .14); f.peer = lerp(f.peer || 0, back, .2); p.ln = lerp(p.ln || 0, 13, k); p.jaw = Math.max(p.jaw || 0, .9); p.nod = lerp(p.nod || 0, -14, k); p.hdx = (p.hdx || 0) - 1.6 * f.peer; p.two = 0; p.bx = lerp(p.bx || 0, 8 + S(a) * 4, k); p.by = lerp(p.by || 0, -11 + Math.cos(a) * 4, k); p.bb = lerp(p.bb || 0, 4, k); p.ay = (p.ay || 0) + S(a + 2) * 2.4 * k; return p; }
  if (s === 'cringe' && f.L) { const k = smooth(f.t / .16) * (1 - smooth((f.t - 1) / .2)); for (const n in FRIGHT) p[n] = lerp(p[n] || 0, FRIGHT[n], k); p.two = 0; p.ln += S(G.ft * 47) * .8 * k; p.ax += S(G.ft * 53) * .8 * k; p.bx += S(G.ft * 59) * .8 * k; return p; }
  if (f.stoop > .02) { const k = f.stoop; p.hy = (p.hy || 0) + 8 * k; p.ln = (p.ln || 0) + 6 * k; p.f1x = (p.f1x || 0) + 4 * k; p.f2x = (p.f2x || 0) - 4 * k; p.by = (p.by || 0) - 1.5 * k; return p; } return null;
}

Object.assign(SFX, {
  /* кожа на рукояти скрипнула, вдох придержан */
  tense: (v, p, a) => { a.n({ f: 340, f2: 620, d: .26, a: .1, v: .26 * v, q: 7, pan: p }); a.o({ w: 'sawtooth', f: 74, f2: 92, d: .3, a: .12, v: .07 * v, lp: 380, trem: 31, pan: p }); },
  /* топнул и выдохнул */
  feint: (v, p, a) => { a.o({ f: 120, f2: 52, d: .14, v: .6 * v, pan: p }); a.n({ type: 'lowpass', f: 900, f2: 260, d: .1, v: .5 * v, pan: p }); a.n({ f: 900, f2: 520, d: .16, a: .02, v: .26 * v, q: 1.8, dl: .02, pan: p }); },
});
VARY.tense = .1; VARY.feint = .08; LOUD.tense = 1.4; LOUD.feint = 1.4;
