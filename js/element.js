'use strict';
/* Пять стихий. Каждый удар добавляет каплю, капли копятся над врагом и у героя под рунами, а полная чаша срабатывает разом:
   огонь жжёт и гонит прочь, лёд сковывает, буря бьёт с неба и скачет по соседям, яд точит и лишает стойкости, кровь хлещет сразу. */

const ELC = {
  fire: ramp('#5a1a0a #a8371a #ec7a26 #ffc85a #fff3c4'), ice: ramp('#1d3a46 #3f7384 #7fb4c2 #c4e6e8 #f6ffff'), storm: ramp('#4a3c12 #8d7420 #d6b436 #f7e27a #fffbd8'),
  venom: ramp('#1c3210 #3d6118 #6f9a26 #a8cc4a #e6f4a8'), blood: ramp('#3a0a0c #74120f #b8231c #e8503a #ffb59a'),
};
const ELEMS = Object.keys(ELC), ELON = { fire: 3.2, ice: 5, storm: .7, venom: 10, blood: .5 }, ELWORD = { fire: 'Горит!', ice: 'Скован льдом', storm: 'Гром!', venom: 'Отравлен', blood: 'Кровь!' }, ELMINE = { fire: 'Горишь! Кувырок собьёт пламя', ice: 'Лёд сковал руки', storm: 'Гром выбил руну', venom: 'Яд! Его смоет рог', blood: 'Рана открылась' };
/* значок 9×9: форма у каждой своя, чтобы узнать и без цвета */
const ELART = {
  fire: ['....3....', '...33....', '...332...', '..3432.3.', '.334433..', '.3444432.', '.2445443.', '.2345532.', '..22332..'],
  ice: ['....4....', '.3..4..3.', '..3.4.3..', '...444...', '444454444', '...444...', '..3.4.3..', '.3..4..3.', '....4....'],
  storm: ['....454..', '...454...', '..454....', '.45554...', '...454...', '..454....', '.454.....', '.44......', '.3.......'],
  venom: ['....3....', '...343...', '...343...', '..34443..', '.3444443.', '.3454443.', '.3455443.', '..34443..', '...333...'],
  blood: ['......3..', '..3..343.', '.343.343.', '.343..3..', '34443....', '34543.3..', '34443343.', '.343.343.', '......3..'],
};
/* кого что берёт: ноль — не берёт совсем */
const EL_DEAD = { fire: 1.3, ice: .8, storm: 1, venom: 0, blood: 0 }, EL_LIVE = { fire: 1.15, ice: 1, storm: 1, venom: 1.1, blood: 1.25 }, EL_DVERG = { fire: .5, ice: 1, storm: 1, venom: 1.2, blood: 1.2 }, EL_ASH = { fire: 0, ice: 1.8, storm: .8, venom: 0, blood: 0 }, EL_WET = { fire: .35, ice: 1.2, storm: 1.7, venom: 0, blood: 0 }, EL_GHOST = { fire: .7, ice: 0, storm: 1.3, venom: 0, blood: 0 };
const RESIST = {
  warg: EL_LIVE, boar: EL_LIVE, corbie: EL_LIVE, berserk: EL_LIVE, levy: EL_DEAD, bog: EL_WET, cling: EL_WET, wail: EL_GHOST, wisp: EL_GHOST, ashen: EL_ASH, sootdog: EL_ASH, cinder: EL_ASH, miner: EL_DVERG, dvergr: EL_DVERG, sapper: EL_DVERG, warden: EL_DVERG, coat: EL_DVERG, thrall: EL_LIVE,
  copper: { fire: .3, ice: .8, storm: 1.9, venom: 0, blood: 0 }, mosstroll: { fire: .9, ice: .7, storm: .9, venom: .9, blood: .8 }, mimic: { fire: 1.6, ice: .5, storm: .8, venom: 0, blood: .8 }, dreambear: EL_ASH, denbear: EL_LIVE,
  /* владыки: берёт, но туго */
  jarl: { fire: .6, ice: .1, storm: .5, venom: 0, blood: 0 }, swine: { fire: .5, ice: .5, storm: .5, venom: .6, blood: .6 }, whitewolf: { fire: .7, ice: .3, storm: .6, venom: .7, blood: .8 }, brokk: { fire: .08, ice: .6, storm: .55, venom: .6, blood: .55 }, nokk: { fire: .3, ice: .55, storm: .8, venom: 0, blood: .3 }, bjarki: { fire: .4, ice: .6, storm: .5, venom: .6, blood: .6 }, king: { fire: .3, ice: .3, storm: .3, venom: 0, blood: .2 }, stone: { fire: .25, ice: .55, storm: .4, venom: 0, blood: 0 },
};
const elKey = f => f.id || (f.lord ? 'whitewolf' : f.type), resistOf = (f, k) => f === P ? 1 : (f.res || RESIST[elKey(f)] || (f.boss ? RESIST.stone : EL_DEAD))[k] ?? 1;
const elOf = (f, k) => f.el && f.el[k], elOn = (f, k) => { const q = f.el && f.el[k]; return q ? q.on : 0; };
/* мокрый: в воде, под дождём, только что из неё */
const wetNow = a => a === P ? P.soak > 0 || !!P.wet : a.type === 'bog' || a.type === 'cling' || a.id === 'nokk' || a.wetT > G.t || !a.fly && !a.ledge && !!LAND.slog && heightAt(a.x) < -6;

/* капля стихии */
function soakEl(f, k, n, o = {}) {
  if (!f || f.dead || !(n > 0) || f !== P && !foeAlive(f)) return; const R = resistOf(f, k); if (!(R > 0)) { elShrug(f, k); return; }
  const E = f.el || (f.el = {}), q = E[k] || (E[k] = { n: 0, t: 0, on: 0, at: 0 }); if (q.on > 0 && ELON[k] > 1) { q.n = Math.min(.9, q.n + n * R * .3); q.t = 0; return; }
  q.n += n * R * (k === 'storm' && wetNow(f) ? 1.5 : k === 'fire' && wetNow(f) ? .4 : 1); q.t = 0; q.at = G.t; if (f !== P) f.bar = Math.max(f.bar || 0, 2.4); if (q.n >= 1) { q.n = 0; burstEl(f, k, o); }
}
const EL_NO = new Set();
function elShrug(f, k) { const key = elKey(f) + k; if (EL_NO.has(key) || f === P) return; EL_NO.add(key); shout(f, k === 'blood' ? 'Крови в нём нет' : k === 'venom' ? 'Яд его не берёт' : k === 'ice' ? 'Холод ему нипочём' : 'Огонь ему нипочём', C.dust[2]); }
/* урон самой стихии: щит и стойка от него не спасают */
function elHurt(f, n, o = {}) {
  if ((f.northGuard&&!f.northGuard.dead) || f.saga==='surt') return;
  n = Math.max(1, Math.round(n)); if (f === P) { wound(n); G.redness = Math.max(G.redness || 0, .2 + n * .008); if (P.hp <= 0 && !(typeof scaleSaves === 'function' && scaleSaves())) killPlayer(o.dir || P.face); return; }
  if (f.dead || !foeAlive(f) || ['roar', 'cast', 'sleep', 'wait', 'wake', 'yield'].includes(f.state)) return; f.hp -= n; f.bar = 4; f.lastDmg = (G.t - (f.dmgT ?? -9) < 1.3 ? f.lastDmg || 0 : 0) + n; f.dmgT = G.t; if (!o.soft) f.flash = FLASH;
  if (f.hp <= 0) { f.hp = 0; if (f.boss && f.fall) f.fall({ dir: P.face, w: 1.2 }); else f.die({ dir: o.dir || Math.sign(f.x - P.x) || 1, w: o.w || 1 }); }
}
const elMid = f => f.boss ? Math.min(60, (f.tall || 80) * .5) : f === P ? 24 : f.mid || 22;
/* чаша полна */
function burstEl(f, k, o = {}) {
  const me = f === P, x = f.x, y = f.y - elMid(f), E = f.el[k], big = me ? maxHp() : f.hpMax, dir = me ? -P.face : Math.sign(f.x - P.x) || 1; E.on = ELON[k]; E.tick = 0; E.born = G.t; G.elSaid = G.elSaid || {}; const n = G.elSaid[k + me] = (G.elSaid[k + me] | 0) + 1, deep = f.boss && !me;
  if (me) { if (n < 4) FX.text(P.x, P.y - 78, ELMINE[k], ELC[k][3]); } else if(f.boss&&LORD_WORDS[f.saga]&&G.inBoss){
    // Над высокими владыками всплывающая надпись попадала на лицо.
    // Капля остаётся на камне и в тот миг, когда вместо слова есть реплика.
    if(n<5)f.condition={word:ELWORD[k],ink:ELC[k][3],at:G.time};
    if(f.saga==='surt'&&k==='ice')lordSpeak(f,'frost');
  } else if (n < 5) shout(f, ELWORD[k], ELC[k][3]);
  buzz(me ? 'hurt' : 'hard'); if (!me) { might(.04); G.elBursts = (G.elBursts | 0) + 1; }
  /* огонь топит лёд, лёд гасит огонь */
  if (k === 'fire' && elOn(f, 'ice') > 0) { healEl(f, 'ice'); steamAt(x, y); snd('sizzle', x, .8); } if (k === 'ice' && elOn(f, 'fire') > 0) { healEl(f, 'fire'); steamAt(x, y); snd('sizzle', x, .8); }
  if (k === 'fire') {
    snd('elFire', x); lamp(x, y, 96, '#e8742c', .3); FX.embers(x, y, 20, 110); G.fx && putFx({ d: .42, front(q, u, SX, SY) { const w = 1 - u; g.globalAlpha = w; for (let i = -1; i < 2; i++) fireMid.put(SX(f.x + i * 10), SY(f.y) + 2, i * 3 + G.t, .5 + u * .5 - Math.abs(i) * .16); g.globalAlpha = 1; } });
    if (me) { feels('pain', .6, 4); return; } ignite(f, ELON.fire); elHurt(f, Math.min(deep ? 34 : 60, 8 + big * .05), { dir }); f.scare?.(1.2, 'fire');
  } else if (k === 'ice') {
    snd('elIce', x); lamp(x, y, 90, '#9ad8e8', .3); iceBurst(x, f.y, me ? 14 : 20, 80); FX.ring(x, f.y - 4, 34, '#c4e6e8', .3, .3); if (me) { feels('pain', .5, 4); return; } elHurt(f, Math.min(deep ? 20 : 30, 6 + big * .03), { dir }); f.vx *= .3;
  } else if (k === 'storm') {
    skyBolt(f, 1); if (me) { P.might = Math.max(0, (P.might || 0) - .25); elHurt(P, big * .1); if (P.state !== 'die' && P.state !== 'downed') { pSet('hurt'); P.inv = .5; P.vx = 0; } return; }
    elHurt(f, Math.min(deep ? 42 : 80, 18 + big * .06) * (wetNow(f) ? 1.4 : 1), { dir, w: 1.4 }); jam(f, .75); pressStance(f, 16, dir); leapBolt(f, o.hop || 0);
  } else if (k === 'venom') {
    snd('elVenom', x); lamp(x, y, 70, '#a8cc4a', .3); for (let i = 0; i < 18; i++) part(x + rnd(-10, 10), y + rnd(-14, 14), rnd(-26, 26), rnd(-60, -8), rnd(.4, 1), pick(ELC.venom.slice(2)), { g: 60, s: Math.random() < .4 ? 2 : 1, glow: Math.random() < .3 });
  } else {
    snd('elBlood', x); const c = me ? -28 : -64; FX.gash(x, y, dir, c, me ? C.blood : f.gore || C.blood, 3.4); FX.gash(x - dir * 3, y + 6, -dir, 34, me ? C.blood : f.gore || C.blood, 2.2); FX.spray?.(x, y, dir, c, 2.6); slashAt(x, y, c * RAD, 22, 2.2, 'gore', { d: .3, f: me ? undefined : f }); gush(f, x, y, dir);
    if (me) { P.st = Math.max(0, P.st - 25); elHurt(P, big * .15); if (P.state !== 'die') { P.jolt(dir, 1.4); shake(4); } return; } elHurt(f, Math.min(deep ? 90 : 150, 24 + big * .12), { dir, w: 1.7 }); freeze(.06); shake(2.6); jam(f, .4);
  }
}
/* кровь бьёт толчками: сноп капель, тяжёлые сгустки и мелкая пыль */
function gush(f, x, y, dir) { const T = f === P ? C.blood : f.gore || C.blood; for (let i = 0; i < 26; i++) part(x + rnd(-4, 4), y + rnd(-8, 8), dir * rnd(20, 170) + rnd(-20, 20), rnd(-190, 10), rnd(.4, .9), pick(T), { g: 480, s: Math.random() < .45 ? 2 : 1, wet: true }); for (let i = 0; i < 12; i++) part(x + rnd(-7, 7), y + rnd(-10, 10), rnd(-30, 30), rnd(-40, 4), rnd(.4, .8), T[0], { g: 30, floor: false }); later(.13, () => { if (f.gone) return; for (let i = 0; i < 12; i++) part(f.x + rnd(-3, 3), f.y - elMid(f) + rnd(-4, 4), dir * rnd(10, 110), rnd(-130, -10), rnd(.35, .7), pick(T), { g: 480, s: Math.random() < .4 ? 2 : 1, wet: true }); }); }
/* короткая судорога: тело не слушается, но это ещё не сломанная стойка */
function jam(f, t) { if (f.dead || f.boss || !f.set || ['down', 'stun', 'impaled', 'sleep'].includes(f.state) || (f.alt || 0) > 0) return; f.plan = []; f.lift = 0; f.set('hurt'); f.re = 'dHurt'; f.hurtDur = t; f.vx *= .2; f.aware = true; }
function healEl(f, k) { const q = elOf(f, k); if (q) { q.on = 0; q.n = 0; if (k === 'fire') { f.burnT = 0; f.burning = false; } } }
function clearEl(f) { if (f.el) for (const k of ELEMS) healEl(f, k); }
/* во сколько раз тело сейчас медленнее */
const elPace = f => elOn(f, 'ice') > 0 ? f.boss ? .8 : .55 : 1;
/* тяжёлый удар раскалывает лёд */
function elBreak(f, a) { if (a.hoardIce && !(a.heavy && P.charge >= a.hoardIce)) return 1; if (!(elOn(f, 'ice') > 0) || !(a.heavy || a.breaks || a.blunt || a.big)) return 1; f.el.ice.crack = 1; return f.boss ? 1.3 : 1.6; }
function elCracked(f, hx, hy) { const q = elOf(f, 'ice'); if (!q || !q.crack) return; q.crack = 0; q.on = 0; q.n = 0; iceBurst(f.x, f.y, 34, 190); FX.ring(hx, hy, 40, '#e8fbff', .26); FX.ring(hx, hy, 22, '#ffffff', .14); lamp(hx, hy, 110, '#b8ecf6', .26); snd('iceBrk', f.x, 1.2); shout(f, 'Лёд расколот', ELC.ice[3]); shake(3); freeze(.05); pressStance(f, 18, Math.sign(f.x - P.x) || 1); }
/* что несёт клинок: своя стихия, масло, огонь */
function bladeEl(f, a, h, w) {
  if (!G.fall) {
    const seal=northBless();
    if (seal) soakEl(f,seal,a.heavy?.28:.18);
  }
  const el = h.el || a.el || !a.art && arm().el, k = (h.k || 1) * (a.heavy ? 1.7 + P.charge * .5 : clamp(w, .8, 1.5)); if (arm().edge) arm().edge(f, a, h, w); else if (el) soakEl(f, el[0], el[1] * (a.art ? h.elk || 1 : k)); if (a.art && !el) return; const c = P.coat; if (P.burn > 0) soakEl(f, 'fire', .16 * (a.art ? .5 : k)); if (c && c.t > 0) soakEl(f, c.k, .22 * (a.art ? .5 : k));
}

/* ---------- ход стихий ---------- */
function stepEl(dt) {
  const L = P.state === 'die' ? G.foes : [...G.foes, P]; for (const f of L) {
    const E = f.el; if (!E || f.dead) continue; for (const k in E) {
      const q = E[k]; q.t += dt; if (q.t > 3 && q.n > 0) q.n = Math.max(0, q.n - dt * .22); if (!(q.on > 0)) continue; q.on -= dt; q.tick += dt; const me = f === P, x = f.x, y = f.y - elMid(f), w = me ? 8 : f.r || 9;
      if (k === 'fire') { if (!me && q.on < 2.6 && q.on + dt >= 2.6) burnWebs(x - 14, x + 14, f.y); if (Math.random() < dt * 22) part(x + rnd(-w, w), y + rnd(-14, 16), rnd(-10, 10), rnd(-60, -20), rnd(.3, .7), pick(C.ember), { g: -26, glow: true, floor: false, s: Math.random() < .3 ? 2 : 1 }); if (me) { if (wetNow(P)) { healEl(P, 'fire'); snd('sizzle', x, .7); steamAt(x, y); } else if (q.tick > .4) { q.tick -= .4; elHurt(P, maxHp() * .013, { soft: 1 }); } } }
      else if (k === 'ice') { if (Math.random() < dt * 9) part(x + rnd(-w, w), y + rnd(-10, 14), rnd(-5, 5), rnd(4, 16), rnd(.6, 1.2), pick(ELC.ice.slice(2)), { g: 6, glow: Math.random() < .3, floor: false }); if (q.on <= 0 && !me) { iceBurst(x, f.y, 10, 60); snd('iceBrk', x, .4); } }
      else if (k === 'venom') { if (Math.random() < dt * 8) part(x + rnd(-w, w), y + rnd(-8, 12), rnd(-4, 4), rnd(-16, -4), rnd(.5, 1), pick(ELC.venom.slice(1, 4)), { g: -8, floor: false, s: Math.random() < .3 ? 2 : 1 }); if (q.tick > .5) { q.tick -= .5; elHurt(f, me ? maxHp() * .009 : Math.max(1, Math.min(f.boss ? 3 : 6, f.hpMax * .013)), { soft: 1 }); } }
    }
  }
  stepWebs(dt); stepRicks(dt); const c = P.coat; if (c && (c.t -= dt) <= 0) P.coat = null; if (elOn(P, 'fire') > 0 && P.state === 'roll' && P.t > .12) { healEl(P, 'fire'); snd('sizzle', P.x, .6); FX.dust(P.x, 8, 14, 50); if ((G.seen.doused | 0) < 1) { G.seen.doused = 1; FX.text(P.x, P.y - 70, 'Сбил пламя', C.gold[2]); } }
  for (const q of FLOES) floeStep(q, dt); if (FLOES.some(q => q.gone)) FLOES.splice(0, FLOES.length, ...FLOES.filter(q => !q.gone));
}
const steamAt = (x, y) => { for (let i = 0; i < 14; i++) part(x + rnd(-10, 10), y + rnd(-10, 16), rnd(-12, 12), rnd(-44, -16), rnd(.5, 1.1), pick(C.ash), { g: -14, floor: false, s: 2 }); };
/* удар врага пачкает героя его стихией */
const TAINT = { torcher: ['fire', .34], cinder: ['fire', .4], ashen: ['fire', .34], sootdog: ['fire', .3], bog: ['venom', .36], cling: ['ice', .3], wail: ['ice', .4], warg: ['blood', .3], berserk: ['blood', .3], boar: ['blood', .26], jarl: ['ice', .34], brokk: ['fire', .3], whitewolf: ['blood', .32], bjarki: ['blood', .3], nokk: ['ice', .3] };
{ const strike0 = strikePlayer; strikePlayer = function (o) {
  if (o.src && elOn(o.src, 'venom') > 0) o = { ...o, dmg: o.dmg * .75 }; const r = strike0(o); if (r !== 'hit' && r !== 'block' && r !== 'broken' || P.state === 'die' || G.fall) return r;
  const s = o.src, T = o.el || o.hot && ['fire', .36] || s && TAINT[elKey(s)]; if (T) soakEl(P, T[0], T[1] * (r === 'block' ? .4 : 1)); return r; }; }

/* ---------- молния ---------- */
/* ломаная: середина уходит вбок, половины повторяют то же */
function jagged(x0, y0, x1, y1, amp, r, out = []) { const go = (a, b, c, d, m) => { if (Math.hypot(c - a, d - b) < 7) { out.push([c, d]); return; } const L = Math.hypot(c - a, d - b), nx = -(d - b) / L, ny = (c - a) / L, o = (r() - .5) * m, X = (a + c) / 2 + nx * o, Y = (b + d) / 2 + ny * o; go(a, b, X, Y, m * .56); go(X, Y, c, d, m * .56); }; out.push([x0, y0]); go(x0, y0, x1, y1, Math.min(amp, Math.hypot(x1 - x0, y1 - y0) * .42)); return out; } /* короткий разряд не петляет */
function strokeBolt(L, SX, SY, w, c) { g.fillStyle = c; for (let i = 0; i + 1 < L.length; i++) { const x0 = SX(L[i][0]), y0 = SY(L[i][1]), x1 = SX(L[i + 1][0]), y1 = SY(L[i + 1][1]), n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let j = 0; j < n; j++) g.fillRect(Math.round(x0 + (x1 - x0) * j / n) - (w >> 1), Math.round(y0 + (y1 - y0) * j / n) - (w >> 1), w, w); } }
const EL_CORE = '#fffdf0', EL_EDGE = '#f0d056', EL_HALO = '#8d9686';
/* столб с неба: два повторных разряда, ветви, гаснет сверху вниз */
function skyBolt(f, k = 1) {
  const x = f.x, y = f.y, seed = Math.random() * 1e6 | 0, H = DEEP ? 120 : Math.max(240, V.gy + 8), make = n => { const r = rng(seed + n * 77), top = x + (r() - .5) * 60, M = jagged(top, y - H, x + (r() - .5) * 6, y - 4, 54, r), B = []; for (let i = 0; i < 3; i++) { const p = M[2 + (r() * (M.length - 4) | 0)], s = r() < .5 ? -1 : 1, l = 18 + r() * 40; B.push(jagged(p[0], p[1], p[0] + s * l, p[1] + l * (.5 + r() * .8), 18, r)); } return [M, B]; }, S = [make(0), make(1), make(2)];
  putFx({ d: G.calm ? .2 : .36, glow(q, u, SX, SY) { const i = u < .3 ? 0 : u < .62 ? 1 : 2, [M, B] = S[i], v = i === 0 ? 1 : i === 1 ? .8 : (1 - u) / .38; if (u > .24 && u < .3 || u > .56 && u < .62) return; g.globalAlpha = v * .5; strokeBolt(M, SX, SY, 7, EL_HALO); g.globalAlpha = v; strokeBolt(M, SX, SY, 3, EL_EDGE); for (const b of B) strokeBolt(b, SX, SY, 1, EL_EDGE); strokeBolt(M, SX, SY, i === 2 ? 1 : 2, EL_CORE); g.globalAlpha = 1; } });
  snd('elStorm', x, k); lamp(x, y - 26, 150, '#f4e29a', .16); lamp(x, y - 26, 80, '#fffbe0', .1); FX.ring(x, y - 2, 40, '#f7e27a', .24, .3); FX.sparks(x, y - 20, 1, 9); FX.sparks(x, y - 20, -1, 9); shake(3.4 * k); if (!G.calm) duskIt?.(.3, .34, '#2a2c34'); for (let i = 0; i < 10; i++) part(x + rnd(-6, 6), y - 3, rnd(-90, 90), rnd(-90, -20), rnd(.2, .5), pick(ELC.storm.slice(2)), { g: 260, glow: true });
}
/* разряд между телами */
function arcBolt(a, b) { const m = f => [f.x, f.y - elMid(f)], seed = Math.random() * 1e6 | 0; putFx({ d: .26, glow(q, u, SX, SY) { const r = rng(seed + (u * 5 | 0)), A = m(a), B = m(b), L = jagged(A[0], A[1], B[0], B[1], 34, r); g.globalAlpha = (1 - u) * .45; strokeBolt(L, SX, SY, 5, EL_HALO); g.globalAlpha = 1 - u * .7; strokeBolt(L, SX, SY, 2, EL_EDGE); strokeBolt(L, SX, SY, 1, EL_CORE); g.globalAlpha = 1; } }); }
/* молния перескакивает на двух соседей, а по воде — на всех, кто в ней стоит */
function leapBolt(f, hop) {
  if (hop > 0) return; const wet = wetNow(f), L = G.foes.filter(o => o !== f && foeAlive(o) && Math.abs(o.x - f.x) < (wet && wetNow(o) ? 190 : 112) && Math.abs(o.y - f.y) < 90).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x)).slice(0, wet ? 9 : 2);
  L.forEach((o, i) => { arcBolt(f, o); later(.05 + i * .05, () => { if (o.dead) return; elHurt(o, Math.min(o.boss ? 20 : 40, 12 + o.hpMax * .03), { dir: Math.sign(o.x - f.x) || 1 }); jam(o, .45); FX.sparks(o.x, o.y - elMid(o), 1, 6); lamp(o.x, o.y - 22, 60, '#f4e29a', .12); soakEl(o, 'storm', .3, { hop: 1 }); }); });
}

/* ---------- тело под стихией ---------- */
const elLum = c => ((c & 255) * .3 + (c >> 8 & 255) * .55 + (c >> 16 & 255) * .15) / 255;
function elTone(f, b) {
  const ice = elOn(f, 'ice'), ven = elOn(f, 'venom'); if (!(ice > 0) && !(ven > 0)) return; const w = b.w, d = b.d;
  if (ice > 0) { const T = ELC.ice, k = clamp(Math.min((ELON.ice - ice) * 5, ice * 2.4), 0, 1), n = d.length; for (let i = w; i < n; i++) { const c = d[i]; if (!c) continue; const l = elLum(c), t = T[clamp(l * 4.4 + (hash2(i % w >> 1, i / w >> 1, 9) - .5) * .9, 0, 3.99) | 0]; d[i] = mix(c, !d[i - w] ? T[4] : t, (!d[i - w] ? .85 : .58) * k); } }
  if (ven > 0) { const T = ELC.venom, k = clamp(ven * 2, 0, 1) * (.3 + Math.sin(G.t * 5 + (f.home || 0)) * .1); for (let i = 0; i < d.length; i++) { const c = d[i]; if (c) d[i] = mix(c, T[clamp(elLum(c) * 5, 0, 4) | 0], k); } }
}
{ const tone0 = Actor.prototype.tone; Actor.prototype.tone = function (b) { if (this.el) elTone(this, b); tone0.call(this, b); }; }
/* лёд у ступней: горсть кристаллов, вросших в землю */
const EL_FEET = (() => { const b = new Buf(40, 17), r = rng(91), T = ELC.ice; for (const [x, h, w, s] of [[7, 7, 3, -2], [13, 12, 3.6, -1.4], [27, 13, 3.8, 1.6], [34, 8, 3, 2.4], [20, 8, 4, .4], [3, 4, 2, -1.4], [38, 4, 2, 1]]) { b.poly([x - w, 17, x + s, 17 - h, x + w, 17], T[1]); b.poly([x - w, 17, x + s, 17 - h, x + s * .4 - .4, 17], T[2]); b.poly([x + w * .4, 17, x + s, 17 - h, x + w, 17], T[0]); b.set(Math.round(x + s), 17 - h, T[4]); if (r() < .7) b.path([x + s * .8, 18 - h, x + s * .2, 15], T[3]); } return b.outline(hex('#0e1d24')); })();
/* пламя растёт прямо с тела: по верхнему краю фигуры из каждого столбца тянется свой язык */
const ELFLAME = [6, 5, 4, 3, 2, 1].map(i => css(ramp('#4a140a #8f2a10 #c9481a #ec7c24 #fbb044 #ffdc82')[i - 1]));
function mantle(f, SX, SY, k, pal = ELFLAME) {
  const b = f.buf; if (!b || !k) return; const F = f.face < 0 ? -1 : 1, w = b.w, h = b.h, d = b.d, X0 = SX(f.x - f.rx * F), Y0 = SY(f.y + (f.lag || 0) + (f.sink || 0) - f.ry), t = G.t, sd = (f.home || 0) % 97, big = f.boss ? 1.7 : f.huge ? 1.5 : 1, put = (x, y, n, c) => { if (n < 1) return; g.fillStyle = pal[c]; g.fillRect(F > 0 ? X0 + x : X0 - x - 1, Y0 + y, 1, n); };
  const R = Math.round(clamp((f === P ? 8 : f.r || 9) * 1.55 + 3, 13, 46)); let prev = -1; for (let x = Math.max(0, f.rx - R | 0), e = Math.min(w, f.rx + R); x < e; x++) {
    let y = -1; for (let j = 0, i = x; j < h; j++, i += w) if (d[i]) { y = j; break; } if (y < 0) { prev = -1; continue; } if (prev >= 0 && y < prev - 9) y = prev - 5; prev = y; if (f.ry - y < 9) continue;
    const n = vnoise(x / 4.3 + sd, t * 5.2, 17), m = vnoise(x / 1.9 - sd, t * 9, 23), H = Math.pow(clamp(n * 1.5 + m * .24 - .56, 0, 1), 1.15) * 19 * big * k * (1 - .45 * Math.abs(x - f.rx) / R), low = 2 + m * 3; if (H < 1.4) continue; const c0 = H < 6 ? 2 : H < 11 ? 1 : 0; const at = v => Math.round(y + low - v * (H + low)), S = [0, .2, .42, .62, .8, .93, 1.02];
    for (let c = 0; c < 6; c++) { const a = at(S[c + 1]), z = at(S[c]); put(x, a, z - a, Math.max(c, c0)); }
  }
}
function drawElems(SX, SY, vis, dt) {
  const L = P.el && P.state !== 'die' ? [...vis, P] : vis; for (const f of L) {
    const E = f.el; if (!E || f.dead || f.apart) continue; const m = elMid(f), r = f === P ? 8 : Math.min(26, f.r || 9), big = f.boss ? 1.5 : f.huge ? 1.4 : 1;
    const fire = elOn(f, 'fire'); if (fire > 0) { const a = clamp(Math.min(fire * 2.4, (G.t - E.fire.born) * 5), 0, 1); mantle(f, SX, SY, a); addLight(f.x, f.y - m * 1.2, 74 * big, '#ff8a3a', (.8 + Math.sin(G.t * 23) * .08) * a, .24); }
    const ice = elOn(f, 'ice'); if (ice > 0) { const a = clamp(Math.min((ELON.ice - ice) * 6, ice * 3), 0, 1), cv = EL_FEET._cv || (EL_FEET._cv = EL_FEET.canvas()), k = f === P ? .8 : clamp(r / 10, .8, 2) , w = Math.round(40 * k), h = Math.round(17 * a); if (!(f.lift < -4)) { g.globalAlpha = .94; g.drawImage(cv, 0, 0, 40, h, Math.round(SX(f.x)) - (w >> 1), Math.round(SY(f.floor ? f.floor(f.x) : f === P ? P.y : ground(f.x))) + 2 - h, w, h); g.globalAlpha = 1; } addLight(f.x, f.y - m * .6, 46, '#8fd0dc', .5 * a, .16); }
    if (elOn(f, 'venom') > 0) addLight(f.x, f.y - m, 40, '#8fb63a', .4, .12);
    const z = elOn(f, 'storm'); if (z > 0) { const s = rng(G.t * 24 | 0), a = z / ELON.storm; for (let i = 0; i < 3; i++) { const x = f.x + (s() - .5) * r * 2.2, y = f.y - m * (.2 + s() * 1.5), L2 = jagged(x, y, x + (s() - .5) * 26, y + (s() - .5) * 26, 14, s); g.globalAlpha = a; strokeBolt(L2, SX, SY, 1, s() < .5 ? EL_CORE : EL_EDGE); } g.globalAlpha = 1; addLight(f.x, f.y - m, 60, '#f4e29a', a * .8, .3); }
  }
  /* масло на клинке: у каждого свой след */
  const c = P.coat; if (c && P.tip && P.hand) { const u = Math.random(), x = lerp(P.wx(P.hand[0]), P.wx(P.tip[0]), .3 + u * .7), y = lerp(P.wy(P.hand[1]), P.wy(P.tip[1]), .3 + u * .7), T = ELC[c.k], a = clamp(c.t / 3, .3, 1); addLight(P.wx(P.tip[0]) - P.face * 6, P.wy(P.tip[1]), 46, css(T[3]), a * .8, .24); if (Math.random() < dt * 26 * a) part(x, y, rnd(-5, 5) + P.vx * .2, c.k === 'venom' ? rnd(0, 14) : c.k === 'ice' ? rnd(2, 16) : rnd(-30, 30), rnd(.25, .6), pick(T.slice(2)), { g: c.k === 'venom' ? 190 : c.k === 'ice' ? 14 : 0, glow: c.k !== 'venom', floor: false }); if (c.k === 'storm' && Math.random() < dt * 9) { const s = rng(Math.random() * 1e5 | 0), L3 = jagged(x, y, x + rnd(-16, 16), y + rnd(-14, 14), 10, s); putFx({ d: .08, glow(q, v, X, Y) { strokeBolt(L3, X, Y, 1, EL_CORE); } }); } }
  drawWebs(SX, SY);
}

/* ---------- знаки ---------- */
const _elIc = new Map();
/* значок с заливкой снизу вверх: n — сколько накоплено (0…1), полный — горит */
function elIcon(k, n) {
  const v = clamp(Math.round(n * 9), 0, 9), key = k + v; let c = _elIc.get(key); if (c) return c; const b = new Buf(11, 11), T = ELC[k], R = ELART[k]; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const q = R[y][x]; if (q === '.') continue; const on = 9 - y <= v; b.set(x + 1, y + 1, on ? T[Math.min(4, q - 1)] : mix(T[1], INK, .4)); } c = b.outline(INK).canvas(); _elIc.set(key, c); return c;
}
/* над полосой врага: капли, которые ещё копятся, и то, что уже действует */
function elRow(f, x, y) {
  const E = f.el; if (!E) return; const L = ELEMS.filter(k => E[k] && (E[k].on > 0 && ELON[k] > 1 || E[k].n > .04)); if (!L.length) return; let X = x - L.length * 6; for (const k of L) { const q = E[k], on = q.on > 0 && ELON[k] > 1; if (!(on && q.on < 1 && Math.sin(G.t * 16) < -.2)) g.drawImage(elIcon(k, on ? 1 : q.n), Math.round(X), y - 12 - (on ? 0 : G.t - q.at < .09 ? 1 : 0)); X += 12; }
}
/* круглая бляшка на полке под рунами героя */
function elBadge(x, y, k, q) {
  const id = 'el' + k; let c = TIMER3.get(id); if (!c) { const b = new Buf(15, 15), I2 = KEYMETAL.iron; for (let j = 0; j < 15; j++) for (let i = 0; i < 15; i++) { const dx = i - 7, dy = j - 7, d = Math.hypot(dx, dy); if (d < 7.6) b.set(i, j, d > 6.6 ? INK : d > 5.4 ? RUNEBED[0] : d > 4.6 ? I2[dx + dy < 0 ? 3 : 2] : hex('#1d1d17')); } const R = ELART[k], T = ELC[k]; for (let j = 1; j < 8; j++) for (let i = 1; i < 8; i++) { const v = R[j][i]; if (v !== '.') b.set(i + 3, j + 3, T[Math.min(4, v - 1)]); } c = b.canvas(); TIMER3.set(id, c); }
  const on = q.on > 0 && ELON[k] > 1, u = on ? q.on / ELON[k] : q.n, T = ELC[k], n = 36; g.globalAlpha = on ? 1 : .55 + q.n * .45; g.drawImage(c, x, y); g.globalAlpha = 1; g.fillStyle = css(T[on ? Math.sin(G.t * 9) > 0 ? 4 : 3 : 2]); for (let i = 0; i < n * u; i++) { const a = -Math.PI / 2 + (on ? -1 : 1) * i / n * TAU; g.fillRect(x + rn(7 + Math.cos(a) * 6), y + rn(7 + Math.sin(a) * 6), 1, 1); }
}
const elShelf = (x, y) => { if (P.coat) { elBadge(x, y, P.coat.k, { on: P.coat.t / 40 * ELON[P.coat.k] * (ELON[P.coat.k] > 1 ? 1 : 0), n: P.coat.t / 40 }); x += 17; } if (P.el) for (const k of ELEMS) { const q = P.el[k]; if (q && (q.n > .05 || q.on > 0 && ELON[k] > 1)) { elBadge(x, y, k, q); x += 17; } } return x; };
/* ---------- мир отвечает ---------- */
/* лёд на трясине: девять секунд по ней можно ходить, под конец она трещит. Плита повторяет изгиб берега */
const FLOES = [], FLOET = 9;
function floeArt(p) {
  const x0 = p.x0 - 6, w = p.x1 - p.x0 + 12, H = Array.from({ length: w }, (_, i) => Math.round(heightAt(x0 + i))), up = Math.max(...H), b = new Buf(w + 2, up - Math.min(...H) + 22), T = ELC.ice, r = rng(p.x0);
  for (let i = 0; i < w; i++) { const e = Math.min(i, w - 1 - i), y = 5 + up - H[i] - (vnoise((x0 + i) / 7, 1, 41) > .6 ? 1 : 0) + Math.max(0, 3 - e), d = Math.min(11, 2 + e * .8) + vnoise((x0 + i) / 5, 9, 42) * 4; for (let j = 0; j < d; j++) { const v = vnoise((x0 + i + j * .7) / 6, j / 3, 43); b.set(i + 1, y + j, j === 0 ? T[4] : j === 1 ? T[3] : j > d - 2 ? T[0] : v > .62 ? T[2] : T[1]); } }
  /* трещины вглубь и иней кочками */ for (let i = 0; i < w / 11; i++) { const x = 6 + r() * (w - 12) | 0, y = 6 + up - H[x]; b.path([x, y, x + (r() - .5) * 7, y + 4, x + (r() - .5) * 11, y + 8], T[3]); } for (let i = 0; i < w / 9; i++) { const x = 5 + r() * (w - 10) | 0, y = 5 + up - H[x], h = 2 + r() * 3 | 0; b.poly([x - 1.4, y + 1, x + (r() - .5) * 2, y - h, x + 1.8, y + 1], T[r() < .5 ? 3 : 2]); b.set(x, y - h + 1, T[4]); }
  return { cv: b.outline(rgb(12, 26, 32, 190)).canvas(), x: x0 - 1, y: -up - 5 };
}
function freezeMire(x) {
  const p = PITS.find(p => p.mire && x > p.x0 - 14 && x < p.x1 + 14); if (!p || p.ice) return false; const m = (p.x0 + p.x1) / 2, y = -heightAt(m); p.ice = true; FLOES.push({ p, t: 0, from: clamp(x, p.x0, p.x1), ...floeArt(p) }); snd('elIce', x, 1.2); snd('iceUp', x, .8); for (let i = p.x0; i < p.x1; i += 14) iceBurst(i, -heightAt(i), 5, 80); lamp(m, y - 8, 110, '#a8dcea', .4); FX.ring(x, y, 60, '#c4e6e8', .4, .2);
  if (!G.seen.floe) { G.seen.floe = 1; FX.text(m, y - 50, 'Топь замёрзла', ELC.ice[3]); } return true;
}
function floeStep(q, dt) { const was = q.t, m = rnd(q.p.x0 + 6, q.p.x1 - 6); q.t += dt; for (const k of [6.4, 7.6, 8.4]) if (was < k && q.t >= k) { snd('iceBrk', m, .5); iceBurst(m, -heightAt(m), 7, 60); } if (q.t >= FLOET) { q.gone = true; q.p.ice = false; snd('iceBrk', m, 1.2); for (let i = q.p.x0; i < q.p.x1; i += 10) iceBurst(i, -heightAt(i), 6, 120); if (P.x > q.p.x0 && P.x < q.p.x1 && !P.air) shake(2); } }
/* лёд растекается от места удара */
function drawFloes(SX, SY) { for (const q of FLOES) { const W2 = q.cv.width, r = (q.mended ? 1 : Math.min(1, q.t / .4)) * W2, a = clamp(q.from - q.x - r, 0, W2) | 0, z = clamp(q.from - q.x + r, 0, W2) | 0, sh = q.t > 6.4 ? Math.sin(G.t * 46) * (q.t - 6.4) * .35 : 0; if (z > a) g.drawImage(q.cv, a, 0, z - a, q.cv.height, Math.round(SX(q.x) + sh) + a, Math.round(SY(q.y)), z - a, q.cv.height); addLight((q.p.x0 + q.p.x1) / 2, q.y - 2, 64, '#8fc8d6', .45, .12); } }

/* ---------- звук ---------- */
Object.assign(SFX, {
  elFire: (v, p, a) => { a.n({ f: 260, f2: 1500, d: .5, a: .05, v: .55 * v, q: .5, pan: p }); a.n({ f: 900, f2: 260, d: .7, a: .1, v: .34 * v, q: .7, dl: .12, pan: p }); a.o({ w: 'sine', f: 92, f2: 48, d: .34, v: .4 * v, pan: p }); },
  elIce: (v, p, a) => { a.n({ f: 5200, f2: 2100, d: .26, a: .01, v: .26 * v, q: 3, pan: p }); for (let i = 0; i < 6; i++) a.o({ w: 'triangle', f: 1500 + Math.random() * 2600, f2: 900 + Math.random() * 1200, d: .07, v: .11 * v, dl: i * .035 + Math.random() * .02, pan: p }); a.o({ w: 'sine', f: 210, f2: 120, d: .4, v: .2 * v, pan: p }); },
  elStorm: (v, p, a) => { a.n({ f: 6400, f2: 900, d: .12, a: .002, v: .7 * v, q: .6, pan: p }); a.n({ f: 1400, f2: 90, d: .9, a: .01, v: .6 * v, q: .5, dl: .03, pan: p, echo: .3 }); a.o({ w: 'sawtooth', f: 120, f2: 38, d: .5, v: .3 * v, lp: 420, dl: .02, pan: p }); a.n({ f: 180, f2: 60, d: 1.3, a: .1, v: .4 * v, q: .6, dl: .16, pan: p }); },
  elVenom: (v, p, a) => { a.n({ f: 700, f2: 2600, d: .4, a: .06, v: .22 * v, q: 2.4, pan: p }); for (let i = 0; i < 5; i++) a.o({ w: 'sine', f: 180 + Math.random() * 160, f2: 420 + Math.random() * 200, d: .07, v: .2 * v, dl: .04 + i * .07, pan: p }); },
  elBlood: (v, p, a) => { a.n({ f: 900, f2: 220, d: .2, a: .004, v: .6 * v, q: .8, pan: p }); a.n({ f: 2600, f2: 700, d: .3, a: .03, v: .22 * v, q: 1.2, dl: .05, pan: p }); a.o({ w: 'sine', f: 130, f2: 52, d: .26, v: .5 * v, pan: p }); },
});
Object.assign(VARY, { elFire: .06, elIce: .05, elStorm: .06, elVenom: .08, elBlood: .06 });
for (const k of ['ice', 'venom', 'storm', 'blood']) TRAIL['el' + k] = [ELC[k][4], ELC[k][2]].map(c => [c & 255, c >> 8 & 255, c >> 16 & 255]);
