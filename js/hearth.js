'use strict';
/* Белый кот у костра. Трижды поглаженный в Хольме, он сам находит дорогу к стоянке: сидит на бочке у телеги,
   смотрит на героя и медленно двигает кружку к краю. Разобьют бочку — спрыгнет и поглядит так, что станет стыдно. */
Object.assign(SFX, {
  mew: (v, p, a) => { a.o({ w: 'sawtooth', f: 470, f2: 790, ft: .13, d: .17, a: .04, v: .1 * v, lp: 1500, pan: p }); a.o({ w: 'sawtooth', f: 790, f2: 430, ft: .3, d: .36, a: .02, v: .12 * v, lp: 1300, dl: .13, pan: p }); a.o({ w: 'triangle', f: 940, f2: 860, d: .3, a: .06, v: .03 * v, dl: .1, pan: p }); },
  mugTap: (v, p, a) => { a.o({ w: 'triangle', f: 1240, f2: 1180, d: .07, v: .1 * v, pan: p }); a.n({ type: 'bandpass', f: 2600, q: 5, d: .03, v: .16 * v, pan: p }); },
  mugFall: (v, p, a) => { for (const [dl, f, k] of [[0, 1900, 1], [.03, 2700, .7], [.07, 1500, .6], [.12, 3300, .4]]) a.o({ w: 'triangle', f, f2: f * .94, d: .12, v: .1 * v * k, dl, pan: p }); a.n({ type: 'highpass', f: 2400, d: .16, v: .22 * v, pan: p }); a.n({ type: 'lowpass', f: 700, f2: 240, d: .2, v: .2 * v, dl: .02, pan: p }); }
});
const PURRX = 407, PURRB = 413, HCAT = { h: 0, v: 0, dx: 0, t: 0, s: 'sit', wait: 2, paw: 0, dip: 0, look: 1, lk: 1, purr: 0, own: '', mug: null, buf: new Buf(52, 58), cv: document.createElement('canvas') };
const catHome = () => G.taken.cat > 2 && !!G.taken.catgone, catPerch = () => G.props?.find(p => p.k === 'barrel' && p.x === PURRB && p.s === 'ok');
/* рука на щеке у кота: стоя, на уровне глаз */
ANIM.heroPat = [[0, P_IDLE], K(.34, { ln: 4, hx: 1, hy: 0, hdx: 1, hdy: 0, nod: -11, ax: -6, ay: 11, ab: 4, wa: -150, bx: 14, by: -14, bb: 3, op2: 1, f1x: 6, f2x: -5 }, easeOut), K(1.9, { ln: 5, hx: 1.4, hy: .4, hdx: 1, hdy: 0, nod: -9, ax: -6, ay: 11, ab: 4, wa: -150, bx: 14.4, by: -13, bb: 3, op2: 1, f1x: 6, f2x: -5 }), [2.3, P_IDLE]]; ANIM.heroPat.free = true;
ANIM.heroPat.live = (p, t) => { const k = smooth((t - .34) / .16) * smooth((1.96 - t) / .2), w = Math.sin((t - .3) * 10); p.bx += w * 1.1 * k; p.by += w * 1.9 * k; p.op2 = t > .2 && t < 2.1 ? 1 : p.op2; };
function resetHearth() { const q = HCAT; if (G.taken.cat > 2) G.taken.catgone = 1; Object.assign(q, { h: 31, v: 0, dx: 0, t: 0, s: 'sit', wait: 2.4, paw: 0, dip: 0, purr: 0, mug: { x: 13, y: 0, vx: 0, vy: 0, a: 0, on: true } }); }
const MUGSAY = [[2, 'Это была моя кружка.'], [1, 'Он проверяет, работает ли земля.'], [0, 'Работает.'], [2, 'Кружек больше нет. Есть кот.'], [1, 'Не смотри на него. Ему только того и надо.']];
/* кружка поехала: дальше решает земля */
function mugOff(vx) { const m = HCAT.mug; if (!m?.on) return; m.on = false; m.vx = vx; m.vy = -26; }
function mugLands(m, x) {
  m.gone = true; snd('mugFall', x, 1); shatter(WEAPON.mug.b, 5, 12, x, ground(x), 'clay', 6, Math.sign(m.vx) || 1, .5); for (let i = 0; i < 16; i++) part(x + rnd(-3, 3), ground(x) - 3, rnd(-70, 70), rnd(-110, -20), rnd(.3, .6), pick([hex('#dfa53c'), hex('#b87a22'), hex('#f4f0de')]), { g: 420, wet: true });
  later(.35, () => { snd('woof', HOUND.x, .5); HOUND.joy = Math.max(HOUND.joy, .7); }); const n = G.taken.mugs = (G.taken.mugs | 0) + 1, q = MUGSAY[(n - 1) % MUGSAY.length]; later(1.2, () => bark(q[0], q[1]));
}
function updHearth(dt) {
  const q = HCAT; if (!catHome() || P.x > 900) return; const x = PURRX + q.dx, d = P.x - x, near = G.mode === 'play' && Math.abs(d) < 150 && level(ground(x), 60), m = q.mug, up = catPerch(); q.t += dt; q.wait -= dt;
  /* бочку вышибли из-под лап */
  if (!up && q.h > 0) { if (!q.off) { q.off = 1; q.v = 150; snd('mew', x, 1.2); q.s = 'sit'; q.paw = 0; mugOff(30); later(1.1, () => { if (Math.abs(P.x - PURRX) < 160) FX.text(PURRX + 9, ground(PURRX) - 34, '…', C.dust[C.dust.length - 1]); }); } q.v -= 620 * dt; q.h = Math.max(0, q.h + q.v * dt); q.dx = lerp(q.dx, 11, dt * 5); if (!q.h) { q.v = 0; snd('puff', x, .4); FX.dust(x, 4, 8, 24); } }
  if (up) { q.off = 0; q.h = 31; }
  if (m && !m.on && !m.gone) { m.vy += 640 * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.a += dt * 7 * Math.sign(m.vx || 1); if (m.y > 31) mugLands(m, PURRX + m.x); }
  if (q.purr > 0) { const was = q.purr; q.purr -= dt; if (Math.floor(was * 1.6) !== Math.floor(q.purr * 1.6)) snd('purr', x, .7); q.s = 'sit'; q.wait = 5; }
  q.lk = near && Math.abs(d) > 10 ? Math.sign(d) : q.t % 11 > 7.5 ? 1 : -1; let paw = 0, dip = 0;
  if (near && !G.seen.hcat && Math.abs(d) < 90 && !G.foes.some(f => f.aware && !f.dead)) { G.seen.hcat = 1; snd('mew', x, .8); later(.5, () => bark(1, 'Пришёл вчера. Сел. Теперь это его бочка.')); q.wait = Math.max(q.wait, 5.4); }
  /* смотрит в глаза, трогает кружку, ждёт, трогает ещё раз — и до свидания */
  if (q.s === 'sit') { if (near && m?.on && up && q.wait <= 0 && Math.abs(d) < 120 && !P.air) { q.s = 'push'; q.st = 0; q.k = 0; } }
  else if (q.s === 'push') {
    const t = q.st += dt, bump = (a, b) => smooth((t - a) / .16) * smooth((b - t) / .16), hit = (at, fn) => { if (t >= at && q.k === at) return; if (t >= at && q.k < at) { q.k = at; fn(); } };
    paw = Math.max(bump(.5, .98) * .8, bump(1.7, 2.16) * .9, bump(2.9, 3.6)); hit(.66, () => { m.x += .8; snd('mugTap', x, .7); }); hit(1.86, () => { m.x += 1.2; snd('mugTap', x, .9); }); hit(3.06, () => { m.x += 1; snd('mugTap', x, 1.1); mugOff(34); }); dip = smooth((t - 3.3) / .2) * smooth((4.5 - t) / .3); if (dip > .4) q.lk = 1; if (t > 4.8 || !up) { q.s = 'sit'; q.wait = 9; } if (Math.abs(d) > 200) { q.s = 'sit'; q.wait = 2; }
  }
  q.paw = lerp(q.paw, paw, 1 - Math.exp(-22 * dt)); q.dip = lerp(q.dip, dip, 1 - Math.exp(-10 * dt)); q.look = lerp(q.look, q.lk, 1 - Math.exp(-8 * dt));
}
function drawPurrer(X, Y, w) {
  if (!catHome() || X(PURRX) < -50 || X(PURRX) > w + 50) return; const q = HCAT, T = G.t, pet = q.purr > 0, x = PURRX + q.dx, G0 = ground(PURRX), m = q.mug, b = q.buf.clear();
  if (m && !m.gone && m.on) g.drawImage(mugCv(), X(PURRX + m.x) - 5, Y(G0 - q.h) - 12); catArt(b, 24, 40, { t: T, k: 1, look: q.look, pet, blink: T % 3.9 < .16 || !pet && q.s !== 'push' && T % 17 > 14, paw: q.paw, dip: q.dip, hang: q.h > 20 ? 1 : 0, air: q.off && q.h > 0 }); b.outline(rgb(40, 28, 24, 220)); b.canvas(q.cv); g.drawImage(q.cv, X(x) - 24, Y(G0 - q.h) - 40);
  if (m && !m.gone && !m.on) { g.save(); g.translate(X(PURRX + m.x), Y(G0 - 31 + m.y) - 6); g.rotate(m.a); g.drawImage(mugCv(), -5, -6); g.restore(); }
}
let _mugCv = null; const mugCv = () => _mugCv || (_mugCv = WEAPON.mug.b.canvas());
function hearthPrompt() { const q = HCAT, x = PURRX + q.dx; if (!catHome() || q.purr > 0 || P.air || q.off && q.h > 0 || Math.abs(P.x - x) > 32 || !level(ground(x), 12)) return null; return { s: 'Погладить кота', x, up: 34 + q.h, run: patCat }; }
function patCat() {
  const q = HCAT, x = PURRX + q.dx, s = Math.sign(P.x - x) || 1, high = q.h > 20; strollTo(x + s * (high ? 21 : 25), () => {
    P.face = -s; const saved = q.s === 'push' && q.mug?.on; if (high) { pSet('cast'); P.act = 'heroPat'; later(2.3, () => { if (P.state === 'cast' && P.act === 'heroPat') pSet('move'); }); } else pSet('pet');
    q.purr = 2.4; q.s = 'sit'; for (let i = 0; i < 2; i++) later(.7 + i * .6, () => G.floats.push({ x: x + rnd(-7, 7), y: ground(x) - q.h - 30, s: '♥', c: hex('#e0604a'), t: 0 })); if (saved) later(.5, () => { FX.text(PURRX + 10, ground(PURRX) - q.h - 40, 'Кружка спасена', C.gold[2]); later(1.6, () => bark(2, 'Кружка жива! Наливай.')); });
  });
}
/* где кот сидел в Хольме, стена осталась чистой: ровно по его ушам */
let _catMark = null; const catMark = () => _catMark || (_catMark = (() => { const b = new Buf(44, 36); catArt(b, 22, 33, { t: 0, k: 1, look: 1, pet: true, blink: true }); return b.map((c, x, y) => c ? rgb(196, 180, 150, 26 + (hash2(x >> 1, y >> 1, 77) * 26 | 0)) : c).canvas(); })());
{
  const R = LANDS.road, upd = R.upd, prompt = R.prompt, spawn = R.spawn; Object.assign(R, { spawn: () => { resetHearth(); return spawn(); }, upd: dt => { upd?.(dt); updHearth(dt); }, prompt: () => prompt?.() || hearthPrompt() });
  R.hearth = drawPurrer;
}
