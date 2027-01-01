'use strict';
/* Жизнь Топи: вода под ногами, отражения, круги и плеск, а дальше — все, кто здесь живёт, ждёт и шутит. */

/* ---------- вода ---------- */
/* тёмное зеркало лежит полосами, каждая дышит по-своему; у самого уреза оно прозрачно — видны ноги */
const lapX = j => { const u = Math.min(1, j / 120), T = G.t; return Math.round(Math.sin(T * 1.25 + j * .31) * (.5 + u * 1.7) + Math.sin(T * .7 - j * .11) * (.3 + u * 1.9)); };
function drawMire(X, Y, w) {
  const c = W.water, cx = -X(0), y0 = Y(0), H = Math.min(c.height, V.h + 2 - y0); for (let j = 0; j < H;) { const s = j < 60 ? 2 : 4; g.globalAlpha = j < 14 ? .3 + j * .045 : 1; g.drawImage(c, cx + lapX(j), j, w, s, 0, y0 + j, w, s); j += s; } g.globalAlpha = 1;
}
/* кто стоит у воды, тот стоит в ней и вниз головой */
function mirrorOf(a, SX, SY, y0, k = .5) {
  const cv = a.cv; if (!cv || a.gone || a.spiked || (a.fade ?? 1) < .3) return; const F = a.face < 0 ? -1 : 1, top = Math.round(SY(a.y + (a.lag || 0) + (a.sink || 0) - a.ry)), n = cv.height; g.save(); g.translate(SX(a.x - a.rx * F), 0); g.scale(F, 1); for (let j = 1; j < 66; j += 2) { const r = y0 - j - 1 - top; if (r < 0) break; if (r + 2 > n) continue; g.globalAlpha = k * (1 - j / 70); g.drawImage(cv, 0, r, cv.width, 2, lapX(j * 1.6) * F, y0 + j, cv.width, 2); } g.restore(); g.globalAlpha = 1;
}
let wadeN = 0, dripT = 1;
const wetHere = (x, y = 0) => wetAt(clamp(x | 0, 0, LEVEL_W - 1)) && y > -4;
function plashAt(x, k = 1) { ripple(x, k); for (let i = 0; i < 5 * k; i++) part(x + rnd(-6, 6), -1, rnd(-44, 44), rnd(-96, -26) * Math.sqrt(k), rnd(.25, .55), pick(WETC), { g: 400, wet: true }); }
function updMire(dt, walks = WALKS) {
  const inn = !P.air && wetHere(P.x, P.y) && P.state !== 'gone'; if (inn && !P.wasWet && P.fallV > 60) { snd('splash', P.x, .8); plashAt(P.x, 2.4); } P.wasWet = inn; if (inn) { if (Math.abs(P.vx) > 14) { wadeN += Math.abs(P.vx) * dt; if (wadeN > 19) { wadeN = 0; snd('plash', P.x, .5); plashAt(P.x, clamp(Math.abs(P.vx) / 80, .7, 1.7)); } } } else wadeN = 9;
  for (const f of G.foes) if (!f.dead && Math.abs(f.x - P.x) < 330 && Math.abs(f.vx || 0) > 10 && wetHere(f.x, f.y)) { f.wadeN = (f.wadeN || 0) + Math.abs(f.vx) * dt; if (f.wadeN > 26) { f.wadeN = 0; plashAt(f.x, f.huge ? 1.8 : .9); snd('plash', f.x, .24); } }
  if ((dripT -= dt) < 0) { dripT = rnd(.25, .9); const x = V.ex + Math.random() * V.w; if (wetHere(x)) ripple(x, rnd(.4, .8), -rnd(0, 26)); }
  updWalks(dt, walks);
}

/* ---------- трясина ---------- */
/* стоишь — уходишь вниз; шагом из неё не выйти, только рывком вверх, и чем глубже, тем короче рывок. Пузыри на зелёной лужайке — единственная честная вывеска */
const MUD = { rate: 14, grip: 7, max: 36, bub: [], next: 1 }, mireOf = x => PITS.find(p => p.mire && !p.ice && x > p.x0 && x < p.x1), onEarth = (x, y) => y > ground(x) - 3;
function bubble(x, d = 2, r = 2.4) { if (MUD.bub.length < 26) MUD.bub.push({ x, d, r: r * rnd(.7, 1.15), t: 0, T: rnd(.35, .8) }); }
const MIREHOOKS = {
  /* сколько от своей скорости герой сохраняет: вброд — три четверти, в трясине — почти ничего */
  slog: x => !onEarth(x, P.y) ? 1 : mireOf(x) ? lerp(.6, .2, clamp((P.mud || 0) / 28, 0, 1)) : heightAt(x) < -6 ? lerp(.74, 1, clamp(MOD.wade || 0, 0, 1)) : 1,
  soft(x, y, dt) {
    const p = y > ground(x) - 2 && mireOf(x); if (!p) { if (dt && P.mud) P.mud = P.mud > .4 ? P.mud * Math.exp(-14 * dt) : 0; return y + (dt ? P.mud || 0 : 0); }
    if (!dt) return y + clamp((P.mud || 0) - 8, 2.5, 60); if (P.y - y > (P.mud || 0) - 12) P.mud = clamp(P.y - y, 0, 60); P.mud = (P.mud || 0) + MUD.rate * dt * (P.state === 'move' && Math.abs(P.vx) > 20 ? 1.15 : .85); if (Math.random() < dt * (2 + P.mud * .3)) bubble(P.x + rnd(-13, 13), rnd(1, 6));
    if (P.mud > MUD.max && !P.spiked) swallow(p); return y + P.mud;
  },
  hold(x) { if (LAND.id === 'bog' && TOAD.fly > 0) return toadHold(x); const p = mireOf(P.x); if (!p || !P.mud || P.y < ground(P.x) + MUD.grip) return x; return clamp(x, p.x0 + 5, p.x1 - 5); },
  heave: () => { if (!(P.mud > 5)) return 1; snd('gurgle', P.x, .5); for (let i = 0; i < 5; i++) { bubble(P.x + rnd(-12, 12), rnd(1, 7)); part(P.x + rnd(-8, 8), ground(P.x), rnd(-30, 30), rnd(-90, -30), rnd(.3, .6), pick(C.sap), { g: 420, wet: true, s: Math.random() < .4 ? 2 : 1 }); } return 1 - clamp(P.mud / 36, 0, 1) * .56; },
};
function swallow(p) { P.spiked = p; P.vx = P.vy = 0; if (P.state !== 'die') killPlayer(P.face); P.dieAnim = 'mired'; P.t = 0; snd('gurgle', P.x, 1.4); buzz('fall'); }
/* последнее, что видно, — рука */
ANIM.mired = [K(0, { ln: -4, hx: 0, hy: 2, hdx: -2, hdy: -2, nod: -16, ax: 6, ay: -19, ab: -3, wa: -84, bx: 9, by: -20, bb: 3, op2: 1, f1x: 5, f2x: -5 }), K(.4, { ln: 3, hx: 1, hy: 2, hdx: -1, hdy: -3, nod: -22, ax: 9, ay: -20, ab: -3, wa: -66, bx: 6, by: -23, bb: 2, op2: 1, f1x: 4, f2x: -5 }), K(.85, { ln: -3, hx: -1, hy: 2, hdx: -2, hdy: -3, nod: -24, ax: 4, ay: -21, ab: -3, wa: -98, bx: 9, by: -24, bb: 1, op2: 1, f1x: 5, f2x: -4 }), K(1.4, { ln: 1, hx: 0, hy: 2, hdx: -2, hdy: -3, nod: -26, ax: 6, ay: -22, ab: -3, wa: -88, bx: 7, by: -26, bb: 1, op2: .9, f1x: 5, f2x: -4 }), K(2.3, { ln: 0, hx: 0, hy: 2, hdx: -2, hdy: -3, nod: -26, ax: 5, ay: -22, ab: -3, wa: -90, bx: 7, by: -27, bb: 1, op2: .1, f1x: 5, f2x: -4 })];
function updMud(dt) {
  if (P.spiked && P.spiked.mire) { P.y += (P.t < 1.1 ? 13 : 9) * dt; if (P.y < 92 && Math.random() < dt * 9) bubble(P.x + rnd(-9, 9), rnd(1, 6)); P.inv = 1; }
  if ((MUD.next -= dt) < 0) { MUD.next = rnd(.3, 1.1); for (const p of PITS) if (p.mire && !p.ice && Math.abs(p.x0 - P.x) < 420) bubble(rnd(p.x0 + 6, p.x1 - 6), rnd(1, 11), rnd(1.4, 2.8)); }
  for (const b of MUD.bub) { b.t += dt; if (b.t > b.T && !b.pop) { b.pop = true; if (Math.abs(b.x - P.x) < 200 && Math.random() < .5) snd('drip', b.x, .35); } } MUD.bub = MUD.bub.filter(b => b.t < b.T + .22);
}
/* пузырь надувается, блестит и лопается кружком */
function drawMud(X, Y, w) { for (const b of MUD.bub) { const x = X(b.x), y = Y(ground(b.x)) + Math.round(b.d); if (x < -8 || x > w + 8) continue; if (b.pop) { const u = (b.t - b.T) / .22, r = Math.round(b.r * (1 + u)); g.globalAlpha = 1 - u; g.fillStyle = '#c8d86a'; g.fillRect(x - r, y, 1, 1); g.fillRect(x + r, y, 1, 1); g.fillRect(x - r + 1, y - 1, 1, 1); g.fillRect(x + r - 1, y - 1, 1, 1); g.globalAlpha = 1; continue; } const r = Math.max(1, Math.round(b.r * smooth(b.t / b.T))); g.fillStyle = '#365716'; g.fillRect(x - r, y - r + 1, r * 2 + 1, r); g.fillRect(x - r + 1, y - r, r * 2 - 1, 1); g.fillStyle = '#77992c'; g.fillRect(x - r + 1, y - r + 1, r * 2 - 1, Math.max(1, r - 1)); g.fillStyle = '#e6f0b0'; g.fillRect(x - r + 1, y - r + 1, 1, 1); } }

/* ---------- задник, вода, передний край ---------- */
function bogBack(X, Y, w, dt, SX, SY) { drawHut(X, Y, w, dt); drawWalks(X, Y, w); drawHelga(X, Y, w); drawBerries(X, Y, w, 0); lureBack(X, Y, w); drawBeck(X, Y, w, SX, SY); drawWake(X, Y, w, SX, SY); }
function bogMid(X, Y, w, dt, SX, SY) {
  drawHomes(X, Y, w); drawBerries(X, Y, w, 1); drawLine(X, Y, w); const y0 = Y(0); drawMire(X, Y, w); mirrorOf(P, SX, SY, y0); for (const f of G.foes) if (Math.abs(X(f.x) - w / 2) < w / 2 + 60 && !f.apart) mirrorOf(f, SX, SY, y0, .44); for (const n of NPCS) if (Math.abs(X(n.x) - w / 2) < w / 2 + 60) mirrorOf(n, SX, SY, y0, .4);
  FIRES.forEach((f, i) => { if (f.land === 'bog' && G.fires[i] && Math.abs(X(f.x) - w / 2) < w / 2 + 40) glowPath(X, Y, f.x, '#ffb45a', .9, { w: 9, n: 18 }); }); drawRipples(X, Y, w, dt); drawGlints(X, Y, w, x => wetAt(clamp(x | 0, 0, LEVEL_W - 1)), { L: 130 });
}
function bogFront(X, Y, w, dt, SX, SY) { drawBarbs(SX, SY); drawMud(X, Y, w); drawFloes(SX, SY); }
function bogUpd(dt) { updMire(dt); updMud(dt); updHut(dt); stepHomes(dt); lureUpd(dt); updWake(dt); updSteed(dt); updHelga(dt); }
/* под крышей чертога выше головы не прыгнешь: путь наверх один — через пролом */
const bogLid = (x, y0, y) => { if (x < FEAST.x0 + 4 || x > FEAST.x1 - 4 || holed(x, .6)) return false; const c = feastRidge(x) - 13; return y0 > -c + 40 && y - 46 < -c; };
