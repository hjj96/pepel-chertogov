'use strict';
/* Стойка врага. Каждый удар расшатывает её, тяжёлый — сильнее, даже если пришёлся в щит. Сломалась — ноги заплетаются, глаза круглые, и это миг для добивания.
   А ещё — перекат в последний миг: ушёл от удара, когда клинок уже летел, и на долю секунды время принадлежит тебе. */

/* ---------- сколько выдержит ---------- */
/* мелкие падают раньше, чем пошатнутся, поэтому стойка есть только у крепких. У тролля и хозяев мест она своя */
const staMaxOf = f => f.staMax ?? (f.staMax = f.boss || f.fly || !(f instanceof Foe) || (f.hp0 ?? f.hpMax) < 70 || f.type === 'mosstroll' ? 0 : Math.round(10 + f.hpMax * .26));
/* доля расшатанного: 0 — стоит твёрдо, 1 — сломана */
const leanOf = f => f.type === 'mosstroll' ? f.state === 'stun' ? 1 : clamp(1 - f.poise / f.poiseMax, 0, 1) : staMaxOf(f) ? f.state === 'stun' ? 1 : clamp((f.sta || 0) / f.staMax, 0, 1) : 0;
/* удар расшатал. into — пришёлся в щит */
function pressStance(f, n, dir, into) {
  const M = staMaxOf(f); if (!M || !(n > 0) || f.dead || ['stun', 'down', 'impaled', 'sleep', 'chest'].includes(f.state)) return false;
  f.sta = (f.sta || 0) + n * (into ? .6 : 1); f.staT = 0; f.bar = Math.max(f.bar || 0, 2.4); if (f.sta < M) return false; breakStance(f, dir); return true;
}
function breakStance(f, dir) {
  f.sta = 0; f.plan = []; f.trip = f.flung = f.open = false; f.lift = 0; f.set('stun'); f.stunDur = 2.7; f.broke = dir || 1; f.brokeT = G.t; f.vx = dir * (f.heavyBody ? 70 : 120); f.poise = f.poiseMax;
  const x = f.x - dir * 4, y = f.y - (f.mid || 22) - 4, told = (G.seen.broke | 0) >= 3 || G.lesson || G.fall; if (told) shout(f, 'Стойка сломана', C.gold[3]); snd('stanceUp', f.x); buzz('big'); freeze(G.calm ? .04 : .08); shake(2.6); kick(dir * 4, -1); FX.ring(x, y, 34, '#ffd77a', .22); G.rings[G.rings.length - 1].thin = 1 + (G.t * 60 | 0) % 97; FX.sparks(x, y, dir, 10); FX.sparks(x, y, -dir, 5); lamp(x, y, 78, '#d89a3c', .18); FX.dust(f.x, 8, 14, 50);
  if (!told && !arm().ranged) { G.seen.broke = (G.seen.broke | 0) + 1; hint(V.touch ? 'Стойка сломана! Добей: «Удар»' : `Стойка сломана! Добей: ${I.pad ? 'RB' : 'J'}`, 'Пока ноги его не держат', 3.2); }
}
/* время лечит и стойку, но не под ядом */
function stepStance(dt) {
  for (const f of G.foes) { if (!(f.sta > 0) || f.dead) continue; f.staT = (f.staT || 0) + dt; if (f.staT > 1.7 && !(elOn(f, 'venom') > 0)) f.sta = Math.max(0, f.sta - f.staMax * .34 * dt); }
}

/* ---------- полоска под жизнью ---------- */
/* янтарная, растёт от середины к краям. Почти полная — дрожит, сломалась — разлетается в стороны */
const STAL = ['#6d3711', '#d67c22', '#ffd77a', '#fff6d2'];
function leanRow(f, x, y, bw) {
  if (!staMaxOf(f) && f.type !== 'mosstroll') return; const k = leanOf(f), w = Math.round(bw * .72) >> 1 << 1, u = G.t - (f.brokeT ?? -9), out = u < .5; f.leanP = lerp(f.leanP || 0, k, .3); if (f.leanP < .015 && !out) return;
  g.fillStyle = '#0b0c08'; g.fillRect(x - w / 2 - 1, y, w + 2, 3); g.fillRect(x - w / 2, y + 3, w, 1);
  if (f.state === 'stun') { /* пока стоит раскрытый, полоска тает: столько осталось времени */ const left = f.stunDur ? clamp(1 - f.t / f.stunDur, 0, 1) : 1, n = Math.round(w / 2 * left); g.fillStyle = u < .1 ? STAL[3] : Math.sin(G.t * 16) > 0 ? STAL[2] : STAL[1]; g.fillRect(x - n, y + 1, n * 2, 2); }
  else { const n = Math.max(1, Math.round(w / 2 * f.leanP)), hot = f.leanP > .74 && Math.sin(G.t * 22) > 0; g.fillStyle = hot ? STAL[2] : STAL[1]; g.fillRect(x - n, y + 1, n * 2, 1); g.fillStyle = hot ? STAL[1] : STAL[0]; g.fillRect(x - n, y + 2, n * 2, 1); g.fillStyle = STAL[2]; g.fillRect(x - n, y + 1, 1, 1); g.fillRect(x + n - 1, y + 1, 1, 1); }
  if (out) { const e = easeOut(u / .5), a = 1 - u / .5; g.globalAlpha = a; g.fillStyle = STAL[3]; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const q = w / 2 + 2 + e * (10 + i * 5); g.fillRect(Math.round(x + s * q), Math.round(y + 1 + (i % 2 ? 1 : -1) * e * (2 + i)), i < 2 ? 3 : 2, 1); } g.globalAlpha = 1; }
}

/* ---------- ноги не держат ---------- */
/* Тело кружит, голову ведёт следом, ноги догоняют падающее туловище, и каждый раз в последний миг. К концу встряхивается */
const reelA = f => f.t * 4.7 + ((f.home || 0) % 6), reelK = f => smooth((f.t - .24) / .3) * (1 - smooth((f.t - f.stunDur + .5) / .3));
function reelPose(f) {
  const own = f.own ? f.own() : '', p = sample(own + 'dStun', f.t), k = reelK(f), a = reelA(f), S = Math.sin, sh = clamp((f.t - f.stunDur + .42) / .1, 0, 1) * clamp((f.stunDur - f.t) / .12, 0, 1);
  /* сперва отлетает, как от отбитого удара, потом почти выпрямляется: руки висят, оружие волочится остриём */
  p.ln = lerp(p.ln, 0, k); p.hx = lerp(p.hx, 0, k); p.hy = lerp(p.hy, 1, k); p.hdy = lerp(p.hdy, .6, k); p.nod = lerp(p.nod, 4, k); p.ax = lerp(p.ax, -2, k); p.ay = lerp(p.ay, 12.5, k); p.bx = lerp(p.bx, own === 'h' ? -8 : 1, k); p.by = lerp(p.by, own === 'h' ? 8.5 : 12.5, k);
  p.ln += S(a) * 10 * k; p.hx += S(a) * 2.8 * k; p.hy += (1.2 + Math.cos(a * 2) * 1.1) * k; p.hdx += S(a - .7) * 2.8 * k; p.hdy += Math.cos(a - .7) * .9 * k; p.nod += S(a - 1) * 18 * k; p.tw += S(a - .4) * .5 * k;
  p.ax += S(a - 1.2) * 4.6 * k; p.ay += Math.cos(a - 1.2) * 1.8 * k; p.bx += S(a - 1.5) * 5.4 * k; p.by += Math.cos(a - 1.5) * 1.8 * k; p.wa += S(a - 1.3) * 15 * k; p.jaw = Math.max(p.jaw || 0, .3 + .3 * k);
  if (Math.abs(f.vx) > 5 && f.t > .16) { gait(p, f.ph, f.vx, 1, { sa: 0, sb: 0, lift: 6 }); p.f1x = p.f1x * 1.25 + S(a * .5) * 2 * k; p.f2x = p.f2x * 1.25 - S(a * .5) * 2 * k; }
  if (sh) { p.hdx += S(f.t * 44) * 1.8 * sh; p.nod += S(f.t * 44 + 1) * 11 * sh; } return p;
}
{ const pose0 = Foe.prototype.limpPose, limp0 = Foe.prototype.limp, set0 = Foe.prototype.set;
  Foe.prototype.limpPose = function () { return this.state === 'stun' && this.broke && !this.dead ? reelPose(this) : pose0.call(this); };
  /* шатается туда-сюда: куда клонит, туда и шаг; к провалу сам не пойдёт */
  Foe.prototype.limp = function (dt) {
    const r = limp0.call(this, dt); if (this.state !== 'stun' || !this.broke || this.dead || this.t < .3 || (this.alt || 0) > 0 || this.type === 'mosstroll') return r;
    let v = this.face * Math.sin(reelA(this) - .4) * (this.heavyBody ? 40 : 52) * reelK(this); if (this.x + v * .3 < this.lo || this.x + v * .3 > this.hi) v = 0; this.vx = lerp(this.vx, v, 1 - Math.exp(-9 * dt)); return r;
  };
  Foe.prototype.set = function (s) { this.broke = 0; set0.call(this, s); }; }

/* ---------- добивание: знак на кнопке «Удар» ---------- */
/* раскрытый враг в пределах досягаемости; с какой он стороны — герой повернётся сам */
const openFoe = side => G.foes.find(f => !f.dead && f.stunned && f.stunned() && Math.abs(f.x - P.x) < (arm().reach || 46) + 14 + f.r && level(f.y, 30) && (side === undefined || Math.sign(f.x - P.x || 1) === side));
const killNow = () => !arm().ranged && G.mode === 'play' && P.state !== 'riposte' && P.state !== 'die' && !P.air && !!openFoe();
/* клинок входит в расколотое кольцо */
ASMASK.kill = b => {
  for (let y = 0; y < ASN; y++) for (let x = 0; x < ASN; x++) { const dx = x + .5 - 13, dy = y + .5 - 14.4, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx) / TAU * 9 + 9, gap = Math.abs(a % 1 - .5) > .4, j = (Math.floor(a) % 2 ? .9 : 0); if (r > 8.4 + j && r < 11.2 + j && !gap) b.set(x, y, r > 10.2 + j ? 1 : 2); }
  b.rect(8, 6, 10, 15, 0); b.poly([10.4, 6.6, 15.6, 6.6, 15, 18, 13, 25.6, 11, 18], 1); b.path([13, 8, 13, 21], 2); b.rect(7, 4, 12, 3, 1); b.rect(11, 0, 4, 4, 1); b.rect(12, 1, 2, 2, 2);
};
/* то же крупно, во всю кнопку: клинок раскалывает обруч, осколки разошлись */
function killKey() {
  const n = 62, q = 42, M = medal(n, { metal: 'bronze', face: 'red' }), T = RUNELIT.str, m = new Buf(q, q), c = q / 2, k = new Buf(n, n + 2);
  for (let y = 0; y < q; y++) for (let x = 0; x < q; x++) { const dx = x + .5 - c, dy = y + .5 - c - 1, a = Math.atan2(dy, dx) / TAU * 7 + 7.1, i = Math.floor(a), f = a - i, o = [0, 1.6, .5, 2.2, 0, 1.2, 1.8][i % 7], r = Math.hypot(dx, dy) - o; if (r > 11.6 && r < 16.6 && f > .07 + (r - 11) * .008 && f < .93) m.set(x, y, r > 15 ? 1 : r > 12.8 ? 3 : 2); }
  m.rect(14, 9, 14, 24, 0); m.poly([c - 4, 11, c + 4, 11, c + 3.2, 29, c, 41, c - 3.2, 29], 1); m.path([c, 13, c, 34], 2, 1); m.poly([10, 8.6, 32, 8.6, 34, 6, 31, 12, 11, 12, 8, 6], 1); m.rect(19, 1, 4, 8, 1); m.rect(20, 2, 2, 6, 2); m.ellipse(c, 1.6, 3, 2, 1);
  for (let y = 5; y < n - 5; y++) for (let x = 5; x < n - 5; x++) { const r = Math.hypot(x - 30.5, y - 30.5); if (r > 26) continue; const v = M.d[y * n + x]; if (v) M.d[y * n + x] = mix(v, T[2], .5 * (1 - r / 29)); }
  const at = (x, y) => x < 0 || y < 0 || x >= q || y >= q ? 0 : m.d[y * q + x]; for (let y = 0; y < q; y++) for (let x = 0; x < q; x++) { const v = at(x, y); if (!v) continue; const top = !at(x, y - 1) || !at(x - 1, y), low = !at(x, y + 1) || !at(x + 1, y); k.set(x + 10, y + 9, T[v === 2 ? 2 : v === 3 ? 4 : top ? 7 : low ? 4 : 6]); } M.blit(k.outline(INK), 0, 0); return M;
}

/* ---------- перекат в последний миг ---------- */
/* Уходить можно по-разному, но тот, кто ушёл, когда клинок уже летел, получает миг: мир вязнет, а он в полном ходу */
const NICK = { roll: .17, hop: .15, rest: 1.1, slow: .3, hold: .78, keen: 1.7, might: .12 };
function nick(o) {
  if (!(P.t <= (NICK[P.state] || 0)) || G.t - (P.nickT ?? -9) < NICK.rest || !(o.src || o.it) || G.lesson) return; P.nickT = G.t; const y = P.y - 22;
  lull(NICK.hold, NICK.slow); duskIt(NICK.hold, .34); P.keen = Math.max(P.keen || 0, NICK.keen); P.inv = Math.max(P.inv, .34); P.st = Math.min(maxSt(), P.st + 12); might(NICK.might); snapGhost('steel', .62, .85); trail3(.42, 'steel', 2, .3, .5);
  snd('nick', P.x); AU.muffle?.(.4); buzz('parry'); FX.ring(P.x, y, 44, '#cfe0e8', .34); G.rings[G.rings.length - 1].thin = 1 + (G.t * 60 | 0) % 97; feels('keen', .7, 5); if (o.src && o.src.atk && o.src.state === 'atk') o.src.done = true; /* этот замах уже прошёл мимо */ G.nicks = (G.nicks | 0) + 1; if (o.src && !o.src.boss) pressStance(o.src, 8, P.face);
  if ((G.seen.nick | 0) < 4) { G.seen.nick = (G.seen.nick | 0) + 1; FX.text(P.x, P.y - 74, 'В последний миг!', C.gold[3]); if (G.seen.nick === 1 && !G.tip?.s) later(1.2, () => hint('Ушёл в последний миг', 'Мир вязнет, а твой следующий удар сильнее', 4)); }
}

Object.assign(SFX, {
  /* треск, глухой удар в грудь и протяжный звон */
  stanceUp: (v, p, a) => { a.n({ type: 'lowpass', f: 1500, f2: 260, d: .16, v: .8 * v, pan: p }); a.o({ f: 150, f2: 52, d: .3, v: .8 * v, pan: p }); a.n({ f: 2600, f2: 900, d: .07, v: .5 * v, q: 1.4, dl: .02, pan: p }); for (const [f, d, k] of [[392, .7, .16], [587, .5, .1], [784, .42, .06]]) a.o({ w: 'triangle', f, f2: f * .94, d, v: k * v, dl: .03, pan: p, echo: .4 }); },
  /* воздух втягивается, сердце один раз бьёт, тонкий звон издалека */
  nick: (v, p, a) => { a.n({ f: 420, f2: 2600, d: .2, a: .12, v: .34 * v, q: .8, pan: p }); a.o({ f: 78, f2: 44, d: .34, a: .01, v: .8 * v, dl: .1, pan: p }); a.o({ f: 62, f2: 40, d: .24, v: .5 * v, dl: .36, pan: p }); a.o({ f: 1318, d: .8, a: .03, v: .07 * v, dl: .06, pan: p, echo: .6 }); a.o({ f: 1976, d: .6, a: .03, v: .035 * v, dl: .1, pan: p, echo: .6 }); },
});
VARY.stanceUp = .06; VARY.nick = .03; LOUD.stanceUp = 1.7; LOUD.nick = 1.8;
