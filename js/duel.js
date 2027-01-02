'use strict';
/* Бои дальних владык. У каждого своя таблица приёмов: чем бьёт, с какого шага, чем продолжает.
   Бьют натиском в два-четыре приёма, потом выдыхают: плечи ходят, изо рта пар. Это черёд рыцаря.
   За рог карают, привычки помнят: кто прячется за щит, получит крюк, кто катается — придержанный замах.

   Запись приёма:
   wind — замах в секундах, act — удар, cool — возврат в стойку; near — с какого расстояния начинает;
   hits — касания: at — доля удара, lo и hi — откуда и докуда достаёт, side:-1 — за спину, round — вкруговую, top — до какой высоты;
   dash — рывки [с, по, клеток]; leap — прыжок [с, по, высота, где встать от рыцаря]; hang — замах зависает [доля, вероятность, от, до];
   next — продолжения [приём, вероятность, условие]; cut — с какой доли удара идёт продолжение; link — только как продолжение;
   warn — за сколько секунд до конца замаха блик; lock — до какой доли замаха ещё поворачивается */
const DUEL = {};
const DUEL_HIT = [{ at: .295 }];
const duelOf = f => DUEL[f.saga];
const duelMove = f => DUEL[f.saga]?.moves[f.action];
const duelHot = f => f.phase >= 2 ? 1 : 0;
const duelVal = (v, f) => typeof v === 'function' ? v(f) : v;
/* движения приёмов ложатся в рисунок владыки: клип, конец замаха, касание, задержка; q — как вести время клипа */
function duelClips(id, rows) { const d = sagaLordArt.lords[id].own ??= {}; for (const k in rows) { const [clip, pre, touch, hold, q = {}] = rows[k]; d[k] = Object.assign([clip, pre, touch, hold], { q }); } }

/* ---------- начало приёма ---------- */
function duelGo(f, key, wind) {
  const W = DUEL[f.saga], m = W.moves[key], hot = duelHot(f), k = habitK(f);
  f.action = key; f.beat++; if (!W.slow && !W.moored?.(f)) f.face = f.toP(); f.targetX = P.x; f.fromX = f.x; f.struck = 0; f.rang = -1; f.cutIn = false; f.puff = 0; f.landed = 'none';
  f.unblock = !!m.unblock; (f.used ??= {})[key] = f.duelT; f.lastMove = key;
  f.begin('wind', (wind ?? m.wind) * (hot ? W.quick ?? .9 : 1));
  f.wait = m.hang && Math.random() < m.hang[1] * (k === 'roll' || k === 'parry' ? 1.7 : 1) ? rnd(m.hang[2], m.hang[3]) : 0;
  f.glintU = clamp(1 - (m.warn ?? .3) / f.dur, .1, .92);
  m.start?.(f);
}
/* что годится с этого расстояния */
function duelPick(f, W, d) {
  const hot = duelHot(f), h = habitK(f), L = []; let sum = 0;
  for (const key in W.moves) {
    const m = W.moves[key]; if (m.link || m.hot && !hot || m.cold && hot || d < m.near[0] || d > m.near[1]) continue;
    if (m.cd && f.duelT - (f.used?.[key] ?? -99) < m.cd || m.when && !m.when(f, d)) continue;
    let w = typeof m.w === 'function' ? m.w(f, d, hot) : m.w ?? 1;
    if (!f.used?.[key] && f.duelT > 7) w *= 1.9; /* за бой рыцарь увидит всё, что владыка умеет */
    if (key === f.lastMove) w *= .22; if (h === 'block' && m.unblock) w *= 2.3; if (h === 'roll' && (m.hits?.length > 1 || m.hang || m.next)) w *= 1.6; if (h === 'parry' && (m.unblock || m.hang)) w *= 1.7;
    if (w > 0) { L.push([key, w]); sum += w; }
  }
  sum *= Math.random(); for (const q of L) if ((sum -= q[1]) <= 0) return q[0]; return L.length ? L[0][0] : null;
}
/* продолжение связки: первое, что выпало и достаёт */
function duelNext(f, W, m) {
  if (!m.next || P.state === 'die' || P.state === 'downed' && !m.cruel) return null; const d = f.dist(), dir = (P.x - f.x) * f.face;
  for (const [key, p, when, wind] of m.next) { const n = W.moves[key]; if (!n || n.hot && !duelHot(f) || when && !when(f, d)) continue; if (d > n.near[1] + 24 || dir < -24 && !n.round && n.hits?.[0]?.side !== -1) continue; if (Math.random() < p * (habitK(f) === 'roll' ? 1.25 : 1)) return [key, wind ?? n.quick]; }
  return null;
}

/* ---------- память на привычки ---------- */
function duelLearn(f, r) {
  if (!DUEL[f.saga] || r === 'none') return; const q = f.knows ??= { roll: 0, block: 0, parry: 0, beat: -1 }; if (q.beat === f.beat) return;
  const k = r === 'dodge' ? P.state === 'roll' || P.state === 'hop' ? 'roll' : '' : r === 'block' || r === 'broken' ? 'block' : r === 'parry' ? 'parry' : 'hit'; if (!k) return;
  q.beat = f.beat; for (const n of ['roll', 'block', 'parry']) q[n] *= .8; if (k !== 'hit') q[k]++;
}
function habitK(f) { const q = f.knows; if (!q) return ''; const L = [['roll', q.roll], ['block', q.block], ['parry', q.parry]].sort((a, b) => b[1] - a[1]); return L[0][1] > 2.2 && L[0][1] > L[1][1] * 1.5 ? L[0][0] : ''; }

/* ---------- касание ---------- */
function duelTouch(f, m, h) {
  const dx = (P.x - f.x) * f.face * (h.side || 1), q = h.round || m.round ? Math.abs(dx) : dx, lo = duelVal(h.lo ?? m.lo ?? -10, f), hi = duelVal(h.hi ?? m.hi ?? f.reach, f), hot = duelHot(f);
  if (q < lo || q > hi + 7 || f.y - (f.sole || 0) - P.y > (h.top ?? m.top ?? f.tall + 18) || P.y - f.y > 26) return 'none';
  const unblock = h.unblock ?? m.unblock ?? false, r = northDamage(h.kind ?? m.kind ?? DUEL[f.saga].kind ?? 'steel', { src: f, x: h.from ? f.x + f.face * h.from : f.x, dmg: rn((h.dmg ?? m.dmg) * (DUEL[f.saga].power ?? 1) * (hot ? DUEL[f.saga].sting ?? 1.1 : 1)), stam: h.stam ?? m.stam ?? 32, push: h.push ?? m.push ?? 120, unblock, parry: !unblock && (h.parry ?? m.parry ?? true), low: h.low ?? m.low, fell: h.fell ?? m.fell, cut: h.cut ?? m.cut ?? -18 });
  duelLearn(f, r); return r;
}

/* ---------- каждый миг ---------- */
/* вернёт true, если сам довёл этот миг до конца */
function duelStep(f, dt) {
  const W = DUEL[f.saga]; if (!W) return false; const s = f.state; W.tick?.(f, dt); if (f.state !== s) return true;
  if (s === 'move') { f.poise = Math.min(f.poiseMax, f.poise + dt * (W.regen ?? 9)); duelRoam(f, W, dt); return true; }
  if (W.states?.[s]) { W.states[s](f, dt); return true; }
  if (s === 'turn') { if (!f.turned && f.anim >= .5) { f.turned = true; f.face = -f.face; W.swung?.(f); } if (f.anim >= 1) { f.begin('move', 1); f.cd = Math.min(f.cd, .12); } f.y = ground(f.x); return true; }
  const m = W.moves[f.action]; if (!m) return false;
  if (s === 'wind') { duelWind(f, W, m, dt); return true; }
  if (s === 'attack') { duelSwing(f, W, m, dt); return true; }
  if (s === 'recover') { m.cooling?.(f, f.anim, dt); if (f.state === 'recover' && f.anim >= 1) duelRest(f, W); return true; }
  return false;
}
function duelWind(f, W, m, dt) {
  if (f.wait > 0 && f.anim >= m.hang[0]) { f.wait -= dt; f.t = m.hang[0] * f.dur; f.anim = m.hang[0]; }
  if (f.anim < (m.lock ?? .62) && !m.fixed) { if (!W.slow) f.face = f.toP(); f.targetX = P.x; }
  if (m.step && f.anim < .8) { const d = f.dist(), v = m.step * clamp((d - (m.stop ?? f.reach * .55)) / 30, 0, 1); f.x = northArenaX(f.x + f.face * duelMate(f, v * dt), lordMargin(f.saga, f.r + 4)); }
  m.winding?.(f, f.anim, dt); if (f.state !== 'wind') return;
  f.y = ground(f.x) + f.lift;
  if (!f.g1 && !(f.wait > 0) && f.anim >= f.glintU) { f.g1 = true; if (!m.dim) { snd(f.unblock ? 'glintRed' : 'glint', f.x); if (!W.ownGlint) { const q = m.spark?.(f) || W.spark?.(f) || [f.x + f.face * 16, f.y - f.mid]; FX.glint(q[0], q[1], f.unblock); f.warning = G.glints.at(-1); } } }
  if (f.anim >= 1) {
    const lead = m.leap ? clamp(P.vx * .16, -26, 26) : 0; f.aimX = northArenaX((f.anim < 1.2 ? f.targetX : P.x) + lead - f.face * (m.leap?.[3] ?? f.r + 18), f.r + 8); f.fromX = f.x; f.rammed = false;
    f.begin('attack', typeof m.act === 'function' ? m.act(f) : m.act ?? .5); f.struck = 0; f.rang = -1; if (!m.mute) snd(f.unblock ? 'swing2' : 'swing', f.x); m.go?.(f);
  }
}
/* близнец на пути — стена: ни шаг, ни рывок не проходят сквозь него */
function duelMate(f, px) { const o = px > 0 && f.dual ? twinsOther(f) : null, e = o && !o.fly ? (o.x - f.x) * f.face : 0; return e > 0 ? Math.min(px, Math.max(0, e - 32)) : px; }
/* рывок не проходит сквозь рыцаря, если не сказано иначе */
function duelSlide(f, px, m) {
  const d = (P.x - f.x) * f.face, room = d - f.r - (m.gap ?? 15); if (px > 0 && d > 0 && !m.through && Math.abs(P.y - f.y) < f.tall) px = Math.min(px, Math.max(0, room));
  if (!m.through) px = duelMate(f, px);
  f.x = northArenaX(f.x + f.face * px, lordMargin(f.saga, f.r + 4));
}
function duelSwing(f, W, m, dt) {
  const u = f.anim, u0 = clamp((f.t - dt) / f.dur, 0, 1);
  if (m.leap) { const [a, b, h] = m.leap, k = clamp((u - a) / (b - a), 0, 1); f.x = northArenaX(lerp(f.fromX, f.aimX, smooth(k)), lordMargin(f.saga, f.r + 6)); f.lift = -Math.sin(k * Math.PI) * h; }
  for (const [a, b, px] of m.dash || []) if (u > a && u0 < b) duelSlide(f, (smooth(clamp((u - a) / (b - a), 0, 1)) - smooth(clamp((u0 - a) / (b - a), 0, 1))) * px, m);
  m.move?.(f, u, dt); if (f.state !== 'attack') return; f.y = ground(f.x) + f.lift;
  const H = m.hits || DUEL_HIT;
  for (let n = 0; n < 6; n++) {
    const i = f.struck, h = H[i]; if (!h) break; const at = h.at ?? .295; if (u < at) break;
    if (f.rang !== i) { f.rang = i; if (i && !m.mute) snd(f.unblock ? 'swing2' : 'swing', f.x, .9); m.on?.(f, i, h); if (f.state !== 'attack') return; if (m.heavy || h.heavy) { const a = f.x + f.face * 4, b = f.x + f.face * (h.hi ?? m.hi ?? f.reach); smite(Math.min(a, b), Math.max(a, b), f.y - 64, f.y + 4, f.face, 2.2, null, { from: f.x }); } }
    const r = h.free ? 'none' : duelTouch(f, m, h); if (f.state !== 'attack') return;
    if (r === 'none' && !h.free && u < at + (h.win ?? .07) / f.dur) break;
    f.landed = r; f.hit = true; if (r === 'none' && !h.free && i === H.length - 1) f.reactTo('miss'); f.struck++; m.after?.(f, i, r); if (f.state !== 'attack') return;
  }
  if (!f.cutIn && u >= (m.cut ?? .97) && f.struck >= H.length) { f.cutIn = true; const n = duelNext(f, W, m); if (n) { f.lift = 0; f.y = ground(f.x); duelGo(f, n[0], n[1]); return; } }
  if (u >= 1) { f.lift = 0; f.y = ground(f.x); f.begin('recover', (typeof m.cool === 'function' ? m.cool(f) : m.cool ?? .42) * (duelHot(f) ? .92 : 1)); m.done?.(f); }
}
/* конец приёма: дальше бьёт или переводит дух */
function duelRest(f, W) {
  const hot = duelHot(f); if (!(f.surge > 0)) f.surge = Math.round(rnd(W.surge[hot][0] - .49, W.surge[hot][1] + .49));
  f.surge--; if (f.surge > 0) { f.cd = rnd(.03, W.gap[hot]); f.puff = 0; } else { f.puffT = f.puff = f.cd = W.puff[hot] * rnd(.9, 1.15); f.puffs = 0; }
  f.begin('move', 1); f.y = ground(f.x);
}
/* сбит с приёма. После каждого падения на колено стойка крепче прежней */
const duelBreak = (f, s) => { f.surge = 0; f.puff = 0; f.wait = 0; f.sip = -1; f.haze = 0; if (s === 'kneel') { f.stand0 ??= f.poiseMax; f.poiseMax = Math.min(f.stand0 * 1.6, f.poiseMax * 1.14); f.poise = f.poiseMax; } };

/* ---------- между ударами ---------- */
function duelRoam(f, W, dt) {
  const hot = duelHot(f), d = f.dist(), led = W.moored?.(f); f.cd -= dt; /* led — его несёт зверь: сам не шагает и не вертится */
  /* тяжёлый не вертится за рыцарем: бьёт назад или разворачивается всем телом */
  if (led) ; else if (!W.slow) f.face = f.toP(); else if (f.toP() !== f.face && d > 14) { f.backT = (f.backT || 0) + dt; if (f.backT > (f.puff > .1 ? .7 : hot ? .1 : .22)) { f.backT = 0; f.puff = 0; const k = W.rear?.(f, d); if (k) duelGo(f, k); else { f.turned = false; snd('creak', f.x, .8); f.begin('turn', W.slow); } return; } } else f.backT = 0; if (!W.floats) f.lift = 0;
  if (f.puff > 0) { f.puff -= dt; duelPuff(f); } else if (P.st < 12 && hot && f.cd > 0) f.cd -= dt * .7; /* рука рыцаря опустилась */
  duelThirst(f, W, d, dt); if (f.state !== 'move') return;
  if (f.cd <= 0 && !W.hush?.(f)) { const key = duelPick(f, W, d) || (f.cd < -1.1 || d > 210 ? W.far?.(f, d) : null); if (key) { duelGo(f, key); return; } }
  if (led) return; const [a, b] = duelVal(W.keep[hot], f), v = f.speed * (hot ? W.haste ?? 1.12 : 1); let want;
  if (f.puff > .2) want = d < a + 10 ? -.34 : 0;
  else { want = d > b ? clamp((d - b) / 14, .2, 1) : d < a ? -clamp((a - d) / 12, .2, .7) : .34 * Math.sin(f.duelT * 1.9 + f.beat); if (f.cd < 0 && d > a) want = Math.max(want, .8); }
  f.vx = lerp(f.vx || 0, v * f.face * want, 1 - Math.exp(-11 * dt)); f.x = northArenaX(f.x + f.vx * dt, lordMargin(f.saga, f.r + 4)); f.y = ground(f.x) + f.lift;
}
/* рог при владыке просто так не пьют */
function duelThirst(f, W, d, dt) {
  const on = P.state === 'drink'; if (on && !f.sipOn) { f.sipOn = true; f.sip = P.t < .2 && !(f.puff > .45) && Math.random() < (W.sip?.[duelHot(f)] ?? .6) * (d > 230 ? .5 : 1) ? rnd(.13, .24) : -1; } else if (!on) f.sipOn = false;
  if (!(f.sip > 0)) return; f.sip -= dt; if (f.sip > 0) return; f.sip = -1; if (!on && P.t > .3) return; const q = W.thirst?.(f, d); if (!q) return;
  lordSpeak(f, 'sip'); duelGo(f, ...(Array.isArray(q) ? q : [q]));
}
/* выдох: клуб пара изо рта на каждый вздох */
function duelPuff(f) {
  const n = Math.floor((f.puffT - f.puff) / .56); if (n < (f.puffs || 0) || f.puff < .16) return; f.puffs = n + 1; snd('puffLord', f.x, .8); const r = sagaLordArt.rig(f), h = r?.head; if (!h || DUEL[f.saga].mute) return;
  const x = f.x + f.face * (h[0] + 6), y = f.y + h[1] + 3; putFx({ x, y, F: f.face, s: Math.random() * 6, d: 1.15, front: drawPuff }); const c = DUEL[f.saga].breath || ['#7b827c', '#a2a89f', '#c8cabd'];
  for (let i = 0; i < (G.calm ? 3 : 9); i++) part(x + rnd(-2, 2), y + rnd(-2, 2), f.face * (20 + 9 * i) + rnd(-8, 8), rnd(-16, 12), .4 + rnd(.1, .6), hex(pick(c)), { g: -30, drag: 2.4, floor: false });
}
/* плечи ходят, голова опущена, оружие тянет руку вниз */
function duelBreathe(f, p, dt) {
  f.deep = clamp((f.deep || 0) + ((f.puff > .12 ? 1 : 0) - (f.deep || 0) > 0 ? 5.5 : -5) * (dt || 0), 0, 1); const k = smooth(f.deep); if (k < .01) return; const w = Math.sin(((f.puffT || 1) - (f.puff || 0)) / .56 * TAU - 1.2);
  p.ln += (3.2 + w * 2.4) * k; p.hy += (1 - w * .3) * k; p.sy += w * .9 * k; p.hdy += (1.2 + w * .5) * k; p.nod += (9 - w * 6) * k; p.jaw = Math.max(p.jaw || 0, (.34 + .26 * w) * k); p.ay += (1.5 + w) * k; p.by += (1.5 + w * .9) * k;
}

/* ---------- предметы боя: то, что летит, горит и стоит на полу, пока жив хозяин ---------- */
/* {step(q, dt) → true, когда кончился; back(q, X, Y, w); front(q, X, Y, w); glow(q, SX, SY)} */
const duelThings = () => northR().things ??= [];
const duelPut = q => { q.t = 0; duelThings().push(q); return q; };
function duelWorld(dt) { const s = northR(); if (!s?.things) return; for (const q of s.things) { q.t += dt; if (!q.gone && q.step?.(q, dt)) q.gone = true; } s.things = s.things.filter(q => !q.gone); }
const duelDraw = (k, X, Y, w) => { for (const q of northR()?.things || []) if (!q.gone) q[k]?.(q, X, Y, w); };
const duelClear = () => { const s = northR(); if (s) s.things = []; };

/* клинок рыцаря задел предмет боя: box() → [x, полуширина, низ, верх], cut(q, o) → true, если поддался */
function duelCut(x0, x1, y0, y1, o, seen) { let n = 0; for (const q of northR().things || []) { if (q.gone || !q.cut || seen?.has(q)) continue; const [x, w, lo, hi] = q.box(q), y = ground(x); if (x + w < x0 || x - w > x1 || y - lo < y0 || y - hi > y1) continue; if (q.cut(q, o)) { n++; seen?.add(q); } } return n; }
/* урон от предмета боя: через него же владыка узнаёт, чем спасается рыцарь */
function duelBurn(f, kind, o) { const r = northDamage(kind, { src: f, parry: false, stam: 22, push: 70, ...o, dmg: rn(o.dmg * (DUEL[f.saga]?.power ?? 1)) }); duelLearn(f, r); return r; }
/* коснулся ли рыцарь полосы [x−w, x+w] на высотах lo…hi над землёй */
const duelIn = (x, w, lo = -4, hi = 30) => { const h = ground(P.x) - P.y; return Math.abs(P.x - x) < w + 5 && h < hi && h + 34 > lo; };
/* низкая волна по полу: гребень живого огня бежит вперёд, за ним остаётся тлеющая дорожка. Её перепрыгивают */
/* o: x, d — куда бежит, v — скорость, dmg, kind, far — докуда, big, glow — цвет света, put(x, y, фаза, k) — чем нарисован язык, trail(q, x) */
function duelWave(f, o) {
  const put = o.put || fireSm.put.bind(fireSm), n = o.n ?? 5, big = o.big ?? 1, x0 = o.x;
  return duelPut({ tag: 'wave', x: x0, d: o.d, v: o.v ?? 216, hit: false, seed: Math.random() * 9, marks: [], step_: 0,
    step(q, dt) {
      if (q.out === undefined) { q.x += q.d * q.v * dt; const dead = q.x < ARENA.x0 + 3 || q.x > ARENA.x1 - 5 || Math.abs(q.x - x0) > (o.far ?? 999); if (dead) q.out = 0; if (!o.bare && Math.abs(q.x - q.step_) > 11) { q.step_ = q.x; q.marks.push([q.x, 0, Math.random()]); o.trail?.(q, q.x); } if (Math.random() < dt * 34) part(q.x + rnd(-8, 8), ground(q.x) - rnd(2, 12), -q.d * rnd(6, 40), rnd(-60, -14), rnd(.25, .6), pick(o.sparks || C.ember), { g: -18, drag: 1.6 }); }
      else if ((q.out += dt) > .3 && !q.marks.length) return true;
      for (const m of q.marks) m[1] += dt; q.marks = q.marks.filter(m => m[1] < .62);
      if (!q.hit && q.out === undefined && duelIn(q.x, o.w ?? 9, -3, o.hi ?? 19)) { const r = duelBurn(f, o.kind || 'fire', { x: q.x - q.d * 14, dmg: o.dmg, stam: o.stam ?? 30, push: o.push ?? 86, low: true, unblock: o.unblock ?? true, parry: false }); if (r !== 'none') q.hit = true; }
      return false;
    },
    threat: q => q.out === undefined && !q.hit && (P.x - q.x) * q.d > -4 && (P.x - q.x) * q.d < q.v * .2 + 14 ? { key: 'w', how: 'jump' } : null,
    front(q, X, Y) {
      for (const [x, t, r] of q.marks) { const k = Math.sin(Math.min(1, t / .62 + .12) * Math.PI) * (.2 + .16 * r) * big; if (k > .05) put(X(x), Y(ground(x)) + 2, r * 9 + t, k); }
      if (q.out > .3) return; const a = q.out === undefined ? smooth(q.t / .12) : 1 - smooth(q.out / .3); for (let i = n - 1; i >= 0; i--) { const x = q.x - q.d * i * 6.5, k = [1, .86, .66, .46, .3, .2][i] * big * a * (.92 + .08 * Math.sin(G.ft * 21 + i * 2)); if (k > .05) put(X(x), Y(ground(x)) + 2, q.seed + i * .37, k); }
    },
    glow(q, SX, SY) { if (o.bare) return; const a = q.out === undefined ? 1 : Math.max(0, 1 - q.out / .3); glowAt(g, SX(q.x - q.d * 6), SY(ground(q.x) - 9), 34 * big, o.glow || '255,138,52', .42 * a); } });
}
/* пятно огня на полу: лижет ноги, пока не догорит */
function duelFlame(f, o) {
  const put = o.put || fireSm.put.bind(fireSm), life = o.life ?? 1.8, x = o.x, big = o.big ?? .8, k = q => { const a = q.t - q.T; return a < 0 ? 0 : smooth(a / .16) * (1 - smooth((a - life + .4) / .4)); };
  return duelPut({ tag: 'flame', x, T: o.wait ?? 0, life, lit: 0, hitT: 0, seed: Math.random(),
    step(q, dt) {
      if (f.dead) return true; if (q.t < q.T) return false; if (!q.lit) { q.lit = 1; snd('flame', x, .2); } const a = q.t - q.T; if (a > life) return true; q.hitT -= dt;
      if (Math.random() < dt * 5) part(x + rnd(-5, 5), ground(x) - rnd(3, 12), rnd(-6, 6), rnd(-40, -12), rnd(.3, .7), pick(o.sparks || C.ember), { g: -20, drag: 1.5 });
      if (a > .18 && a < life - .25 && q.hitT <= 0 && duelIn(x, o.w ?? 7, -2, 15)) { q.hitT = .6; duelBurn(f, o.kind || 'fire', { x: x - Math.sign(P.x - x || 1) * 2, dmg: o.dmg, stam: 14, push: 40, unblock: true, low: true }); } return false;
    },
    front(q, X, Y) { const v = k(q) * big; if (v > .04) put(X(x), Y(ground(x)) + 2, q.seed * 9, v * (.72 + .3 * q.seed)); },
    glow(q, SX, SY) { glowAt(g, SX(x), SY(ground(x) - 8), 26, o.glow || '255,138,52', .3 * k(q) * (.85 + .15 * Math.sin(G.ft * 17 + q.seed * 9))); } });
}
/* из-под земли: сперва трещина и крошка, потом вылетает остриё. art — картинка, основание у нижнего края */
function duelSpike(f, o) {
  const x = o.x, T = o.wait ?? .4, up = .09, stay = o.stay ?? .5, cv = o.art, H = cv.height;
  return duelPut({ tag: 'spike', x, hit: false, out: 0,
    step(q, dt) {
      if (q.t < T) { if (f.dead) return true; if (q.t > T - .36 && Math.random() < dt * 44) part(x + rnd(-7, 7), ground(x) - 1, rnd(-16, 16), rnd(-50, -12), rnd(.2, .5), pick(o.dust || C.dust), { g: 170 }); return false; }
      if (!q.out) { q.out = 1; snd(o.snd || 'crunch', x, .6); FX.stone(x, ground(x) - 2, 4, 60); shake(.7); }
      if (!q.hit && q.t < T + up + .12 && duelIn(x, o.w ?? 10, -2, H - 10)) { const r = duelBurn(f, o.kind || 'steel', { x: x - Math.sign(P.x - x || f.face) * 3, dmg: o.dmg, stam: o.stam ?? 28, push: o.push ?? 64, unblock: o.unblock ?? false, low: o.low, fell: o.fell }); if (r !== 'none') q.hit = true; }
      return q.t > T + up + stay + .28;
    },
    threat: q => q.t < T + .05 && T - q.t < .17 && Math.abs(P.x - x) < 22 ? { key: 's', how: 'roll', dir: Math.sign(P.x - f.x) || 1 } : null,
    back(q, X, Y) {
      const a = q.t - T, sx = X(x), sy = Y(ground(x)); if (a < 0) { const k = clamp(1 + a / .36, 0, 1); if (k > 0) { g.fillStyle = o.mark || '#0d0f0c'; for (let i = -1; i < 2; i++) { const l = rn(k * (5 - Math.abs(i))); g.fillRect(sx + i * 4 - (i < 0 ? l : 0), sy + (i ? 1 : 0), l + 1, 1); } } return; }
      const k = a < up ? easeOut(a / up) : a < up + stay ? 1 - .05 * Math.sin(Math.min(1, (a - up) / .12) * Math.PI) : 1 - smooth((a - up - stay) / .28), h = rn(H * k); if (h > 1) g.drawImage(cv, 0, 0, cv.width, h, rn(sx - cv.width / 2), sy + 3 - h, cv.width, h);
    } });
}
/* струя от пасти до земли: языки бегут вдоль неё. Координаты экранные, pal — от края к сердцевине */
const JETB = new Buf(260, 170); let jetCv = null;
function duelJet(x0, y0, cx, cy, x1, y1, pal, o = {}) {
  const X = Math.min(x0, cx, x1) - 18, Y = Math.min(y0, cy, y1) - 18, b = JETB.clear(), n = Math.ceil((Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy)) / 3), T = G.ft, L = o.len ?? 1;
  for (let c = 0; c < pal.length; c++) for (let i = 0; i <= n; i++) {
    const u = i / n; if (u > L) break; const v = 1 - u, px = v * v * x0 + 2 * u * v * cx + u * u * x1, py = v * v * y0 + 2 * u * v * cy + u * u * y1;
    const w = lerp(o.r0 ?? 2, o.r1 ?? 9, Math.pow(u, .7)) * (1 - c / pal.length * .86) * (.66 + .62 * vnoise(u * 9 - T * 13, c * 5.3, 7)); if (w < .5) continue;
    b.ellipse(px - X + (vnoise(u * 6 - T * 10, c * 3 + 1, 3) - .5) * 5 * u, py - Y + (vnoise(u * 7 - T * 12, c * 3 + 2, 5) - .5) * 7 * u, w, w * .84, pal[c]);
  }
  jetCv = b.canvas(jetCv); g.drawImage(jetCv, rn(X), rn(Y));
}
