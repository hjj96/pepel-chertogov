'use strict';
/* Нрав владык. Они помнят, чем ты от них спасаешься: катаешься, прячешься за щит или ловишь клинок на клинок, — и отвечают тем, от чего это не спасает.
   Рог при них просто так не пьют. Бьют натиском: два-три удара почти без пауз, а потом выдох. Выдох виден издалека: плечи ходят, изо рта пар.
   Это и есть твой черёд — бить или пить. Блик перед ударом честен всегда: обманный замах кончается до блика. */

/* sip — как часто карает за рог (в начале боя и после перелома), n — сколько приёмов в натиске, gap — пауза внутри натиска, puff — сколько длится выдох,
   back — как часто бьёт того, кто встал за спиной, say — что говорит, когда ты пьёшь */
const IRE = {
  giant: { sip: [.5, .65], n: [[1, 2], [2, 3]], gap: [.34, .2], puff: [1.25, 1.05], back: [.2, .35] },
  swine: { sip: [.6, .75], n: [[2, 2], [2, 3]], gap: [.3, .16], puff: [1.2, 1], back: [0, 0] },
  jarl: { sip: [.7, .82], n: [[2, 3], [2, 4]], gap: [.26, .14], puff: [1.15, .95], back: [.35, .55], say: ['Пир окончен.', 'Мёд — не для живых.', 'Пей. Напоследок.'], c: '#cfe6ff' },
  brokk: { sip: [.75, .85], n: [[2, 3], [2, 4]], gap: [.26, .14], puff: [1.2, 1], back: [.35, .5], say: ['В кузне не пьют!', 'А мне?!', 'Перерыв не объявляли!'], c: '#ffd9a0' },
  nokk: { sip: [.8, .9], n: [[2, 3], [3, 4]], gap: [.24, .12], puff: [1.1, .9], back: [.4, .6], say: ['Пей. Тут всем хватит.', 'У меня вода вкуснее.', 'Ещё глоток. На дне.'], c: '#c8ffd6' },
  bjarki: { sip: [.8, .9], n: [[2, 3], [3, 4]], gap: [.24, .12], puff: [1.15, .95], back: [.4, .55], say: ['И мне налей.', 'Без меня?', 'Потом допьёшь.'], c: '#ffd9a0' },
};
const ireOf = f => f.ire || (f.ire = { roll: 0, block: 0, parry: 0, key: null, was: '', left: 0, puff: 0, deep: 0, sip: -1, on: false, say: 0, sayT: -99, swap: null });
/* начало боя или вторая его половина */
const ireHalf = f => clamp((f.phase | 0) - (f.id === 'bjarki' ? 2 : 1), 0, 1);
const ireSet = f => f.boss && !f.dead ? f.ireOwn || (f.ireOwn = IRE[f.id || (f instanceof Boss ? 'giant' : '')] || null) : null;

/* ---------- память на привычки ---------- */
/* три одинаковых ответа подряд — уже привычка */
function habitOf(f) { const q = f.ire; if (!q) return ''; const L = [['roll', q.roll], ['block', q.block], ['parry', q.parry]].sort((a, b) => b[1] - a[1]); return L[0][1] > 2.2 && L[0][1] > L[1][1] * 1.5 ? L[0][0] : ''; }
function learnHabit(f, r) {
  if (!ireSet(f) || r === 'none') return; const q = ireOf(f), k = r === 'dodge' ? P.state === 'roll' || P.state === 'hop' ? 'roll' : '' : r === 'block' || r === 'broken' ? 'block' : r === 'parry' ? 'parry' : 'hit';
  if (!k || q.key === f.swept && q.was === k) return; q.key = f.swept; q.was = k; for (const n of ['roll', 'block', 'parry']) q[n] *= .8; if (k !== 'hit') q[k]++;
}
{ const strike2 = strikePlayer; strikePlayer = function (o) { const r = strike2(o); if (o.src && o.src.boss) learnHabit(o.src, r); return r; }; }
/* прячешься за щит — чаще бьёт то, что щитом не держат; катаешься — длинные связки и придержанный замах; ловишь клинок — и то и другое */
{ const draw0 = Champion.prototype.draw1; Champion.prototype.draw1 = function (L) {
  const h=ireSet(this)?habitOf(this):'';
  if(h)for(const q of L){
    const a=q[0];if(typeof a!=='object')continue;
    const many=a.hits&&a.hits.length>2;
    if(h==='block')q[1]*=a.unblock?2.3:many?1.5:a.stam>=46&&ireHalf(this)?1.65:1;
    else if(h==='roll')q[1]*=many?1.8:a.hang?1.5:1;
    else q[1]*=a.unblock?1.8:a.hang?1.4:1;
  }
  return draw0.call(this, L); }; }

/* ---------- замах: придержать или подменить ---------- */
/* SHAMS: удар → [миг подмены, вероятность, на что меняет]. Миг всегда раньше блика */
const SHAMS = new Map();
{ const start0 = Champion.prototype.start; Champion.prototype.start = function (a) {
  start0.call(this, a); if (!ireSet(this)) return; const q = ireOf(this), h = habitOf(this), wise = h === 'roll' || h === 'parry'; q.swap = null; if (a.hang && !a.swat && !(this.wait > 0) && Math.random() < (wise ? .34 : .1)) this.wait = rnd(a.hang[2], a.hang[3] * 1.15);
  const s = SHAMS.get(a); if (s && q.noSham !== a && Math.random() < s[1] * (wise ? 1.7 : 1)) q.swap = s; q.noSham = null;
}; }
{ const strike0 = Champion.prototype.strike; Champion.prototype.strike = function (dt, d) {
  const q = this.ire; if (q && q.swap && this.t >= q.swap[0]) { const s = q.swap; q.swap = null; if (!this.g1) { const n = s[2](this, d); if (n) { q.noSham = n; const p = this.plan; this.start(n); this.plan = p; } } }
  return strike0.call(this, dt, d); }; }

/* ---------- натиск и выдох ---------- */
function surgeOn(f) {
  const I = ireSet(f), q = ireOf(f), k = ireHalf(f); if (!I || f.state !== 'idle' || P.state === 'die') return; if (!(q.left > 0)) q.left = Math.round(rnd(I.n[k][0] - .49, I.n[k][1] + .49));
  if (--q.left > 0) { f.cool = rnd(.03, I.gap[k]); return; }
  q.study=G.ft-(q.studied??-9)>=8?habitOf(f):'';
  if(q.study)q.studied=G.ft;
  q.puff = q.puffT = I.puff[k] * rnd(.9, 1.15); f.cool = q.puff + rnd(.05, .3); q.puffs = 0; if (!G.seen.puff && f.t0fight > 14) { G.seen.puff = 1; hint('Он переводит дух', 'твой черёд: бей или пей', 5); }
}
/* сбили, отбили, оглушили — натиск сорван */
const surgeOff = f => { const q = f.ire; if (q) { q.left = 0; q.puff = 0; } };
{ const after0 = Champion.prototype.after; Champion.prototype.after = function (a) { after0.call(this, a); if (ireSet(this)) { if (this.state === 'idle') { if (!behindMe(this)) surgeOn(this); } else surgeOff(this); } }; }
{ const fight0 = Boss.prototype.attack; Boss.prototype.attack = function (dt, d) { fight0.call(this, dt, d); if (this.state === 'idle') { if (!behindMe(this)) surgeOn(this); } }; }
/* герой прокатился за спину и бьёт: BACKS — чем отвечает не оборачиваясь или с разворота */
const BACKS = {};
function behindMe(f) { const I = ireSet(f), b = I && BACKS[f.id || 'giant'], d = (f.x - P.x) * f.face; if (!b || d < 6 || d > 84 || f.ire && f.ire.turned > G.t - 4 || P.state === 'die' || Math.random() > I.back[ireHalf(f)]) return false; ireOf(f).turned = G.t; f.cool = 0; b(f); return true; }

/* ---------- рог ---------- */
/* THIRST: чем достаёт того, кто пьёт. Нечем — вернёт пустое, и пей спокойно */
const THIRST = {};
function lordSay(f, s, c) { if (f.say) f.say(s, c && hex(c)); else { FX.text(f.x + f.face * 6, f.y - (f.tall || 96) - 14 + Math.min(60, f.sink || 0), s, hex(c || '#e8d9b0')); longer(.5); } }
function watchHorn(f, dt, I, q) {
  const on = P.state === 'drink'; if (on && !q.on) { q.on = true; q.sip = -1; const k = ireHalf(f), d = Math.abs(P.x - f.x); if (P.t < .2 && !(q.puff > .3) && Math.random() < I.sip[k] * (d > 250 ? .5 : 1)) q.sip = rnd(.15, .27); } else if (!on) q.on = false;
  if (q.sip < 0) return; q.sip -= dt; if (q.sip > 0) return; if (!on && P.t > .3 || P.state === 'die') { q.sip = -1; return; } q.sip = 0; if (f.state !== 'idle') { if (f.state !== 'atk') q.sip = -1; return; }
  q.sip = -1; const go = THIRST[f.id || 'giant'], d = Math.abs(P.x - f.x); f.face = Math.sign(P.x - f.x) || f.face; if (!go || !go(f, d)) return; q.puff = 0; foeFeels(f, 'glad', .3, 6); if (!G.seen.sipBoss) { G.seen.sipBoss = 1; hint('При нём не пьют', 'жди, когда он переведёт дух', 5); }
  if (I.say && G.t - q.sayT > 13) { q.sayT = G.t; lordSay(f, I.say[q.say++ % I.say.length], I.c); }
}

/* ---------- каждый миг ---------- */
function ireStep(f, dt) {
  const I = ireSet(f); if (!I) return; const q = ireOf(f), s = f.state; f.t0fight = (f.t0fight || 0) + dt; if (s === 'kneel' || s === 'reel' || s === 'recoil' || s === 'cast' || s === 'roar') surgeOff(f); watchHorn(f, dt, I, q);
  if (q.puff > 0) { q.puff -= dt; if (s !== 'idle') q.puff = 0; } q.deep += clamp((q.puff > .12 ? 1 : 0) - q.deep, -dt * 5, dt * 6);
  /* рука героя опустилась — выдох короче, натиск злее */
  if (s === 'idle' && f.cool > 0 && !(q.puff > 0) && P.st < 12 && ireHalf(f)) f.cool -= dt * .8;
  if (q.puff > 0) breathOut(f, q);
}
/* вдох — выдох: пар изо рта, у раскалённых — искры */
const PUFFW = ramp('#7b827c #a2a89f #c8cabd'), PUFFC = ramp('#5f8088 #8fb0b6 #cfe4e4');
/* где рот: у вепря — рыло, у остальных — под глазами, в бороде */
function mouthAt(f) { if (f.id === 'swine') return f.tip && [f.wx(f.tip[0]) + f.face * 3, f.wy(f.tip[1]) + 5]; const E = f.eyes; if (!E || E.length < 2) return null; let x = 0, y = 0; for (let i = 0; i < E.length; i += 2) { x += E[i]; y += E[i + 1]; } const n = E.length / 2, k = f.L && f.L.k || 2.8; return [f.wx(x / n) + f.face * k, f.wy(y / n) + k * 7.6]; }
function breathOut(f, q) {
  const n = Math.floor((q.puffT - q.puff) / .56); if (n < q.puffs || q.puff < .16) return; q.puffs = n + 1; snd('puffLord', f.x, 1); const h = mouthAt(f); if (!h) return; const cold = f.id === 'jarl' || f.id === 'nokk', hot = f.phase > 1 && !cold, c = cold ? PUFFC : PUFFW;
  putFx({ x: h[0], y: h[1], F: f.face, s: Math.random() * 6, d: 1.15, front: drawPuff });
  for (let i = 0; i < 10; i++) { const u = i / 10; part(h[0] + f.face * 6 + rnd(-2, 2), h[1] + rnd(-2, 2), f.face * (30 + 90 * u) + rnd(-8, 8), rnd(-16, 12), .4 + u * rnd(.3, .7), hot && i % 3 === 0 ? pick(C.ember) : pick(c), { g: -30, drag: 2.4, floor: false, s: Math.random() < .5 ? 2 : 1, glow: hot && i % 3 === 0 }); }
}
/* облако выдоха: клубы вылетают вперёд, разбухают и тают */
function drawPuff(q, u, SX, SY, X, Y) {
  const S0 = puffs(); for (let i = 0; i < 7; i++) { const w = (q.t - i * .045) / (.62 + i * .05); if (w <= 0 || w >= 1) continue; const c = S0[Math.min(4, w * 5 + (i & 1) | 0)], x = q.x + q.F * (5 + (20 + i * 6) * easeOut(w)), y = q.y + Math.sin(q.s + i * 2.1) * 5 * w - 15 * w * w; g.globalAlpha = .84 * Math.min(1, w * 9) * (1 - w * w); g.drawImage(c, X(x) - (c.width >> 1), Y(y) - (c.height >> 1)); }
}
SFX.puffLord = (v, p, a) => { a.n({ type: 'bandpass', f: 300 * p, f2: 620 * p, d: .2, a: .1, v: .16 * v, q: .9 }); a.n({ type: 'bandpass', f: 560 * p, f2: 210 * p, d: .5, a: .06, v: .3 * v, q: .8, dl: .22 }); };
{ const up0 = Champion.prototype.update; Champion.prototype.update = function (dt) { ireStep(this, dt); up0.call(this, dt); if (this.ire && this.ire.puff > 0 && this.state === 'idle') this.vx *= Math.exp(-9 * dt); }; }
{ const up1 = Boss.prototype.update; Boss.prototype.update = function (dt) { ireStep(this, dt); up1.call(this, dt); if (this.ire && this.ire.puff > 0 && this.state === 'idle') this.vx *= Math.exp(-9 * dt); }; }
/* На исходе выдоха выдаёт, что успел заметить. Трижды поставили
   щит — мерит взглядом край. После перекатов провожает глазами шаг.
   Когда рыцарь отбивает удары, смотрит на кисть. */
function studyHabit(f,p,q){
  if(!q.study||f.state!=='idle'||f.flash||f.dead||q.puff<=0||q.puff>.65)return;
  const t=.65-q.puff,shield=q.study==='block',step=q.study==='roll';
  const low=smooth(t/.12)*(1-smooth((t-.18)/.21));
  const high=smooth((t-.2)/.19)*(1-smooth((t-.49)/.16));
  p.lid=1-smooth((t-.16)/.06)*(1-smooth((t-.23)/.055));
  p.face=t<.21?(shield?'doubt,0,1':step?'keen,-1,1':'keen,1,0'):
    f.id==='bjarki'?'scorn':f.id==='nokk'?'keen,1,0':'grim';
  if(f.id==='swine'){
    p.na+=4*low-8*high;p.hd+=6*low-14*high;
    p.jaw=Math.max(p.jaw||0,.79*high);
  }else{
    p.nod+=(shield?14:step?8:-6)*low-(f.id==='bjarki'?22:14)*high;
    p.hdx+=(step?-2:1.6)*low+(f.id==='jarl'?-1:1)*high;
    p.hdy+=1.3*low-.9*high;
    if(f.id==='brokk'||f.id==='bjarki')p.jaw=Math.max(p.jaw||0,.76*high);
  }
}
/* плечи ходят, голова опущена, оружие тянет руку вниз */
function deepBreath(f, p) {
  const q = f.ire, u = q && q.deep; if (!(u > .01)) return; const T = (q.puffT - q.puff) / .56 * TAU, w = Math.sin(T - 1.2), k = smooth(u);
  if(q.study)studyHabit(f,p,q);
  if (f.id === 'swine') { p.na += (9 + w * 6) * k; p.cy += (1 + w * 1.3) * k; p.hd += (8 - w * 4) * k; p.jaw = Math.max(p.jaw || 0, (.34 + .24 * w) * k); return; }
  p.ln += (3.4 + w * 2.6) * k; p.hy += (1 - w * .3) * k; p.sy += w * 1 * k; p.hdy += (1.2 + w * .5) * k; p.nod += (9 - w * 6) * k; p.jaw = Math.max(p.jaw || 0, (.36 + .26 * w) * k); p.ay += (1.6 + w * 1.1) * k; p.by += (1.6 + w * 1) * k;
}
/* вепрь рисуется мимо paint: его выдох — в кадре зверя */
{ const frame0 = hogFrame; hogFrame = function (f, p, key, dur) { if (f.ire && f.ire.deep > .01) deepBreath(f, p); return frame0(f, p, key, dur); }; }
for (const C1 of [Champion, Boss]) { const paint0 = C1.prototype.paint; C1.prototype.paint = function (p, key) { if (p && this.ire && this.ire.deep > .01) { deepBreath(this, p); if (this.ire.puff > .2) foeFeels(this, 'tired', .1, 2); } return paint0.call(this, p, key); }; }
