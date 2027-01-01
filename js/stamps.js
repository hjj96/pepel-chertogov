'use strict';
/* Рудник: толчея, шлюз, насос и затопленный забой — всё, что приводит в ход водяное колесо. */

/* ---------- показать издали ---------- */
/* камера уходит посмотреть, что изменилось, и возвращается. Точки: [когда, x, высота, насколько] */
const PEEK = { pts: null, t: 0, x: 0, k: 0 };
function peekAt(pts) { PEEK.pts = pts; PEEK.t = 0; }
function updPeek(dt) {
  const q = PEEK, p = q.pts; if (!p) return; q.t += dt; const i = p.findIndex(a => a[0] > q.t); if (i < 0) { q.pts = null; q.k = 0; G.camAt = null; return; }
  const b = p[i], a = p[i - 1] || [0, b[1], b[2], 0], u = smooth((q.t - a[0]) / Math.max(.01, b[0] - a[0])); q.x = lerp(a[1], b[1], u); q.k = lerp(a[3], b[3], u); G.camAt = { h: lerp(a[2], b[2], u), k: q.k };
}
const mineEye = tx => { tx = cartEye(tx); return PEEK.pts ? lerp(tx, PEEK.x, PEEK.k) : tx; };

/* ---------- толчея ---------- */
/* Вдоль зала бежит цепь, у каждого песта своя шестерня. Зубья у неё только на части обода: они тянут пест вверх за рейку,
   гладкий обод держит, срез отпускает — и полтонны чугуна летят вниз. Волна идёт слева направо чуть быстрее шага. */
const STAMPT = 2.8, STAMPLAG = .72, STAMPB = 4, RACKR = 22.7, RACKX = 32, STAMPCLK = { t: 0, s: 0 };
const STAMPS = STAMPX.map((x, i) => ({ x, i, y: 0, p: 0, jar: 0, cd: 0 }));
const stampRise = p => p < .42 ? p / .42 : p < .66 ? 1 : p < .72 ? 1 - ((p - .66) / .06) ** 2 : 0, stampPhase = i => ((STAMPCLK.t - i * STAMPLAG) / STAMPT % 1 + 1) % 1;
const inStamps = o => Math.abs(o.y + M3) < 90 && o.x > 1500 && o.x < 2200;
function updStamps(dt) {
  const k = MILL.k; STAMPCLK.t += dt * k; STAMPCLK.s += dt * k * 34; const live = near2(clamp(P.x, STAMPX[0], STAMPX[6]), M3 + 20, 330) > 0;
  for (const q of STAMPS) {
    const was = q.y; q.p = stampPhase(q.i); q.y = STAMPUP * stampRise(q.p) * Math.min(1, k * 1.25); q.jar = Math.max(0, q.jar - dt * 7); q.cd = Math.max(0, q.cd - dt); const free = q.y + STAMPB, w = wallBy('st' + q.i); if (w) w.off = free > 41; if (!live || k < .02) continue;
    const d = near2(q.x, M3 + 20, 330), down = q.y < was - .2; if (Math.floor(was / 7.5) !== Math.floor(q.y / 7.5) && !down && d > .1) snd('chainTick', q.x, .13 * d);
    if (q.p > .57 && q.p < .66 && Math.random() < dt * 26) part(q.x + rnd(-13, 13), -M3 - free, 0, 16, .5, pick(C.dust), { g: 320, floor: false });
    pressOn(P, q, free, down, 42); for (const f of G.foes) if (!f.dead && !f.fly && Math.abs(f.y + M3) < 12) pressOn(f, q, free, down, f.big ? 56 : 40);
    if (was > 3 && q.y < .6) {
      q.jar = 1; snd('slam', q.x, .55 * d); snd('clang', q.x, .34 * d); shake(1.7 * d * d); if (d > .6) buzz('hit'); if (d > .1) { for (const s of [-1, 1]) FX.dust(q.x + s * 17, 4, 9, 46, -M3); for (let i = 0; i < 7; i++) part(q.x + rnd(-15, 15), -M3 - 5, rnd(-90, 90), rnd(-120, -30), rnd(.3, .7), pick(MINE.copper.slice(2)), { g: 420 }); } if (!q.i) nutStruck();
    }
  }
}
/* пест опускается на того, кто под ним; низкий пест просто не пускает */
function pressOn(o, q, free, down, tall, floor = M3) {
  const hero = o === P, dx = o.x - q.x, R = 13 + (hero ? 7 : Math.min(o.r || 8, 14)), up = -o.y - floor; if (Math.abs(dx) >= R || up < -8) return; if (hero && ['roll', 'downed', 'die', 'plunge'].includes(P.state)) tall = 20; if (up + tall < free || up > free) return;
  const side = Math.sign(dx) || -Math.sign(o.vx || o.face || 1), out = q.x + side * (R + 1);
  if (hero && P.air && P.vy < 0 && !down) { P.vy = 40; return; } if (!hero && !down) { o.x = out; return; } if (hero && !down && free > 41) return; o.x = out; if (!down || q.cd) return; q.cd = .3;
  if (hero) { const r = strikePlayer({ dmg: 32, stam: 90, x: q.x, push: 200, unblock: true, fell: true, cut: -80 }); if (r === 'hit') { snd('crunch', q.x, .8); FX.text(q.x + side * 30, P.y - 62, pick(['Бум!', 'Плющит!', 'Под пест попал']), C.ember[3]); } }
  else { const r = o.hurt({ dmg: 78, poise: 200, dir: side, w: 2.6, cut: 80, heavy: true, fell: true }); snd('crunch', q.x); if (r === 'kill') shout(o, pick(['Под пест!', 'В крошку!', 'Толчёный цверг']), C.gold[2]); }
}
/* шестерня-улитка: зубья на 150 градусов, дальше гладкий обод, дальше срез */
const rackGear = () => forged('rackgear', () => {
  const S = 60, c = S / 2, b = new Buf(S, S), m = HUE.iron, cu = MINE.copper, R = RACKR; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = x + .5 - c, dy = y + .5 - c, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), tooth = a > .42, hold = a > -1.02 && a <= .42, r = tooth ? R + (Math.cos(a * 28) > .1 ? 2.2 : -1.6) : hold ? R + 1.4 : R - 7 + 3 * smooth((a + 1.5) / .4); if (d > r) continue;
    let k; if (d > R - 5.5) k = d > r - 1.2 ? 5 : d > R - 3 ? 3 : 2; else if (d > R - 7.6 && a < -1.02) k = 4; else if (d < 7.6) { b.set(x, y, cu[d < 2.2 ? 0 : d < 3.4 ? 4 : d > 6.6 ? 1 : dx - dy > 0 ? 3 : 2]); continue; } else { const s = Math.abs(((a / TAU * 5 + 5.3) % 1) - .5) / 5 * TAU * d; if (s > 2.6) continue; k = s < .9 ? 4 : 2; } b.set(x, y, m[clamp(k, 0, 5)]);
  } return b.outline(EDGE).canvas();
});
const strapArt = () => forged('strap', () => { const b = new Buf(24, 8), m = HUE.iron; b.rect(1, 1, 22, 6, m[2]); b.rect(1, 1, 22, 1, m[4]); b.rect(1, 6, 22, 1, m[0]); for (const x of [3, 19]) { b.rect(x, 3, 2, 2, m[5]); } return b.outline(EDGE).canvas(); });
/* цепь лежит горизонтально: готовая вертикальная, повёрнутая ровно на прямой угол */
function layChain(x0, x1, y, off) { const c = pitChain(); g.save(); g.translate(Math.round(x0), Math.round(y)); g.rotate(-Math.PI / 2); const L = x1 - x0; for (let x = -((off % 6 + 6) % 6); x < L; x += 414) { const a = Math.max(0, -x), n = Math.min(414, L - x) - a; if (n > 0) g.drawImage(c, 0, a, 5, n, -2, x + a, 5, n); } g.restore(); }
function drawStamps(X, Y, SX, SY, w, floor = M3, stamps = STAMPS, clock = STAMPCLK, guides = [74, 100]) {
  const a = SX(stamps[0].x - 76), z = SX(stamps.at(-1).x + RACKX), cy = Y(-floor - 116), top = Y(-(floor + 137)), f = Y(-floor); if (z < -70 || a > w + 70 || f < -20 || top > V.h) return;
  layChain(Math.max(a, -20), Math.min(z, w + 20), cy - 11, Math.max(0, -20 - a) - clock.s); layChain(Math.max(a, -20), Math.min(z, w + 20), cy + 11, Math.max(0, -20 - a) + clock.s);
  const c = stampArt(), gr = rackGear(), st = strapArt(); for (const q of stamps) {
    const x = X(q.x); if (!onScreen(x, w, 80)) continue; const shy = q.p > .6 && q.p < .66 && q.y > 5 ? Math.round(Math.sin(G.t * 70)) : 0, y = Y(-floor - STAMPB - q.y) - c.height + 1 + Math.round(q.jar * q.jar * -2), s = Math.max(0, top - y);
    whirl(gr, x + RACKX, cy, q.p * TAU);
    const hub = cogWheel(8, 9);
    if (stamps === STAMPS) g.drawImage(hub, x + RACKX - hub.width / 2, cy - hub.height / 2);
    else whirl(hub, x + RACKX, cy, q.p * TAU);
    g.drawImage(c, 0, s, c.width, c.height - s, x - c.width / 2 + shy, y + s, c.width, c.height - s); for (const h of guides) g.drawImage(st, x - 12, f - h - 4);
    if (q.jar > .2) addLight(q.x, -floor - 6, 40, '#ffb060', q.jar * .5, .3);
  }
}

/* ---------- орех ---------- */
/* на табурете у входа миска с орехом, которого никто не смог расколоть */
const NUTX = 1529, NUT = { s: 'bowl', t: 0, x: NUTX, h: M3 + 21, vx: 0, vh: 0, a: 0, wait: false };
const nutN = () => G.taken.nut | 0, nutArt = () => forged('nut', () => { const b = new Buf(11, 11), r = ramp('#3a2410 #6e4718 #a8742a #d8a848 #f6da84'); for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const dx = (x - 4) / 4.3, dy = (y - 4) / 3.9; if (dx * dx + dy * dy > 1) continue; b.set(x + 1, y + 1, r[clamp((Math.abs(dx) < .14 ? 1 : 2.4 + dx - dy + (Math.sin(y * 1.9 + Math.abs(dx) * 5) > .55 ? -1 : 0)) | 0, 0, 4)]); } return b.outline(EDGE).canvas(); });
const nutStool = k => forged('nutstool' + k, () => { const b = new Buf(34, 32), w = TIMB, cu = MINE.copper, x = 17, f = 31; for (const s of [-1, 1]) b.poly([x + s * 8, f - 15, x + s * 8 + 3, f - 15, x + s * 11 + 3, f, x + s * 11, f], (px) => w[px < x ? 2 : 4]); b.rect(x - 9, f - 7, 19, 2, w[3]); b.rect(x - 13, f - 18, 27, 4, (px, y) => w[y === f - 18 ? 6 : y === f - 15 ? 1 : 4]); b.poly([x - 8, f - 23, x + 9, f - 23, x + 6, f - 18, x - 5, f - 18], (px) => cu[px < x - 3 ? 2 : px > x + 4 ? 4 : 3]); b.rect(x - 9, f - 24, 19, 1, cu[4]); if (k) for (const [u, v] of [[-5, 0], [-1, 1], [3, 0], [0, 2]]) { b.rect(x + u, f - 25 - v, 4, 2, hex('#d8a848')); b.set(x + u, f - 25 - v, hex('#fff0a0')); } return b.outline(EDGE).canvas(); });
function nutPrompt() {
  const q = NUT; if (q.s !== 'bowl' || q.wait || nutN() > 2 || !standsAt(NUTX + 6, M3, 20) || MILL.k < .9) return null;
  return { s: 'Положить орех под пест', x: NUTX, up: 34, run: () => strollTo(NUTX + 21, () => { P.face = 1; pSet('cast'); P.act = 'heroOffer'; q.wait = true; q.t = 0; }) };
}
function nutStruck() {
  const q = NUT; if (q.s !== 'on') return; const n = G.taken.nut = nutN() + 1; saveGame(); q.t = 0; snd('clang', q.x, 1.2); FX.sparks(q.x, -M3 - 6, -1, 12); FX.sparks(q.x, -M3 - 6, 1, 12); shake(3);
  if (n < 3) { q.s = 'fly'; q.vx = n === 1 ? (NUTX - q.x) / 1.15 : -330; q.vh = n === 1 ? 300 : 96; later(.35, () => FX.text(STAMPX[0], -M3 - 84, n === 1 ? 'Орех цел. Плита треснула.' : 'Крепкий орешек', C.gold[2])); return; }
  q.s = 'gone'; for (let i = 0; i < 22; i++) part(q.x, -M3 - 6, rnd(-130, 130), rnd(-210, -50), rnd(.5, 1.2), pick(['#d8a848', '#f6da84', '#8a5c1e'].map(hex)), { g: 420, s: 2 }); lamp(q.x, -M3 - 12, 90, '#5fe0a0', .7); snd('gem7', q.x); snd('got'); later(.3, () => { FX.text(STAMPX[0], -M3 - 84, 'Ядро — чистый изумруд! +150', C.gold[3]); spill(q.x, -M3 - 10, 150); });
}
function updNut(dt) {
  const q = NUT; q.t += dt; if (nutN() > 2) { q.s = 'gone'; return; } if (q.wait) { if (P.state !== 'cast') { q.wait = false; return; } const p = stampPhase(0); if (q.t > .35 && p > .34 && p < .4) { q.wait = false; q.s = 'toss'; q.t = 0; q.x = P.x + 15; q.h = M3 + 30; snd('swing', q.x, .3); later(.3, () => { if (P.state === 'cast') pSet('move'); }); } return; }
  if (q.s === 'toss') { const u = Math.min(1, q.t / .42); q.x = lerp(NUTX + 36, STAMPX[0], u); q.h = lerp(M3 + 30, M3 + STAMPB + 4, u) + Math.sin(u * Math.PI) * 20; q.a += dt * 11; if (u >= 1) { q.s = 'on'; snd('knock', q.x, .5); } }
  else if (q.s === 'fly') { q.vh -= 520 * dt; q.x += q.vx * dt; q.h += q.vh * dt; q.a -= dt * 17; if (!q.hit && q.vx < -200 && q.x < P.x + 7 && Math.abs(-P.y + 38 - q.h) < 22 && Math.abs(P.x - q.x) < 16) { q.hit = true; q.vx = (NUTX - q.x) / .7; q.vh = 180; P.flash = FLASH; P.jolt?.(-1, .8); snd('clang', q.x, .8); FX.sparks(q.x, -q.h, 1, 8); FX.text(P.x, P.y - 64, HELMED() ? 'Дзынь!' : 'Ай!', CREAM); }
    if (q.vh < 0 && q.h < M3 + 21) { if (Math.abs(q.x - NUTX) < 9 || q.t > 1.1) { Object.assign(q, { s: 'bowl', x: NUTX, h: M3 + 21, a: 0, hit: false }); snd('knock', NUTX, .6); snd('gem1', NUTX, .3); } else if (q.h < M3 + 4) { q.h = M3 + 4; q.vh = 130; q.vx = (NUTX - q.x) / .5; snd('knock', q.x, .4); } } }
}
function drawNut(X, Y, SX, SY, w, near) {
  const x = X(NUTX), q = NUT, held = q.wait && q.t > .3; if (!onScreen(x, w, 90)) return; if (!near) { g.drawImage(nutStool(nutN() > 2 ? 1 : 0), x - 17, Y(-M3) - 33); if (q.s === 'bowl' && !held) g.drawImage(nutArt(), x - 5, Y(-M3) - 33); return; }
  if (held) g.drawImage(nutArt(), SX(P.x + 12), SY(P.y - 40)); else if (q.s !== 'bowl' && q.s !== 'gone') whirl(nutArt(), SX(q.x), SY(-q.h), Math.round(q.a * 2.6) / 2.6);
}
ANIM.heroOffer = [[0, P_IDLE], K(.3, { ln: 8, hx: 1, hy: 1, hdx: 1, nod: 5, bx: 14, by: -5, bb: 3, ax: -4, ay: 11, ab: 4, wa: -150, f1x: 7, f2x: -6 }, easeOut), K(9, { ln: 9, hx: 1, hy: 1.4, hdx: 1, nod: 6, bx: 15, by: -5, bb: 3, ax: -4, ay: 11, ab: 4, wa: -150, f1x: 7, f2x: -6 })];

/* ---------- решётка в плавильню ---------- */
const SHUTX = 2208, SHUTLEV = 2240, SHUT = { k: 0, v: 0, lev: 0 };
const shutArt = () => forged('shut', () => { const b = new Buf(18, 92), m = HUE.iron, c = MINE.copper; for (const x of [2, 8, 14]) { b.rect(x - 1, 0, 3, 86, m[2]); b.rect(x + 1, 0, 1, 86, m[4]); b.poly([x - 1, 86, x + 2, 86, x + .5, 91], m[3]); } for (let y = 5; y < 86; y += 15) { b.rect(0, y, 17, 4, c[2]); b.rect(0, y, 17, 1, c[4]); b.rect(0, y + 3, 17, 1, c[0]); for (const x of [2, 8, 14]) b.set(x, y + 1, c[5]); } return b.outline(EDGE).canvas(); });
function updShut(dt) { const q = SHUT, on = !!G.taken.shut, w = wallBy('shut'); q.lev += clamp((on ? 1 : 0) - q.lev, -dt * 6, dt * 6); if (w) w.off = q.k > .55; if (on && q.k < 1) { const was = q.k; q.k = Math.min(1, q.k + dt * .9); if (Math.floor(was * 9) !== Math.floor(q.k * 9)) snd('chainTick', SHUTX, .7); if (q.k === 1) { snd('clang', SHUTX, .7); shake(1.2); } } }
function shutPrompt() {
  if (G.taken.shut) return null; if (standsAt(SHUTX - 18, M3, 18)) return { s: 'Осмотреть решётку', x: SHUTX - 6, up: 50, run: () => { snd('no'); FX.text(P.x, P.y - 62, 'Рычаг с той стороны', C.ember[3]); } };
  return standsAt(SHUTLEV, M3, 15) ? { s: 'Дёрнуть рычаг', x: SHUTLEV, up: 34, run: () => { P.face = Math.sign(SHUTLEV - P.x) || 1; pSet('cast'); later(.34, () => { G.taken.shut = 1; snd('knock', SHUTLEV); snd('chain', SHUTX); shake(1); FX.text(P.x, P.y - 62, 'Путь к раскопу открыт', C.gold[2]); saveGame(); }); later(.7, () => { if (P.state === 'cast') pSet('move'); }); } } : null;
}
function drawShut(X, Y, w) {
  const q = SHUT, x = X(SHUTX), n = Math.round(84 * smooth(q.k)), f = Y(-M3); if (onScreen(x, w, 30)) g.drawImage(shutArt(), 0, n, 18, 92 - n, x - 9, f - 90, 18, 92 - n);
  const lx = X(SHUTLEV); if (!onScreen(lx, w, 30)) return; g.fillStyle = css(EDGE); g.fillRect(lx - 7, f - 31, 14, 22); g.fillStyle = css(HUE.iron[2]); g.fillRect(lx - 6, f - 30, 12, 20); g.fillStyle = css(HUE.iron[4]); g.fillRect(lx - 6, f - 30, 12, 1); g.fillStyle = css(HUE.iron[0]); g.fillRect(lx - 2, f - 28, 4, 16); g.save(); g.translate(lx, f - 20); g.rotate(lerp(-.8, .8, smooth(q.lev))); g.drawImage(switchArt(), -5, -27); g.restore();
}

/* ---------- шлюз ---------- */
/* над каменной пастью — тумба с гнездом. Рукоять унёс надсмотрщик */
const CRANKX = 1392, CRK = { a: 0, up: 0, t: 0, on: false }, crankOn = () => !!(G.taken.sluice || CRK.on);
const crankBase = () => forged('crankbase', () => {
  const b = new Buf(44, 62), r = HUE.carve, c = MINE.copper, m = HUE.iron, x = 22, f = 60; b.poly([x - 17, f, x - 15, f - 5, x + 15, f - 5, x + 17, f], r[2]); b.rect(x - 15, f - 5, 30, 1, r[6]); b.rect(x - 13, f - 22, 26, 17, (px, y) => r[clamp((px < x - 9 ? 2 : px > x + 8 ? 5 : 4) + (vnoise(px / 6, y / 4, 31) > .66 ? 1 : 0), 0, 7)]); b.rect(x - 15, f - 25, 30, 4, (px, y) => r[y === f - 25 ? 7 : y === f - 22 ? 1 : 5]); hammerSign(b, x, f - 13, 1);
  b.rect(x - 11, f - 41, 22, 16, (px, y) => c[clamp((px < x - 7 ? 1 : px > x + 6 ? 4 : 2) + (y < f - 39 ? 1 : 0), 0, 5)]); b.rect(x - 12, f - 42, 24, 2, c[4]); b.rect(x - 12, f - 26, 24, 2, c[1]); for (const s of [-1, 1]) for (const y of [f - 38, f - 29]) b.set(x + s * 9, y, c[5]); b.ellipse(x, f - 33, 5.4, 5.4, m[1]); b.ellipse(x, f - 33, 4.2, 4.2, m[3]); b.rect(x - 2, f - 35, 4, 4, EDGE); return b.outline(EDGE).canvas();
});
const screwArt = () => forged('screw', () => { const b = new Buf(9, 40), m = HUE.iron; b.rect(3, 0, 4, 40, m[2]); for (let y = 0; y < 40; y += 4) { b.rect(1, y + 1, 7, 2, m[3]); b.rect(1, y + 1, 7, 1, m[5]); } return b.outline(EDGE).canvas(); });
const crankArt = () => forged('crank', () => { const b = new Buf(22, 9), m = HUE.iron, w = TIMB; b.rect(1, 2, 14, 4, m[3]); b.rect(1, 2, 14, 1, m[5]); b.rect(1, 1, 5, 6, m[2]); b.rect(1, 1, 5, 1, m[4]); b.rect(13, 1, 7, 6, w[4]); b.rect(13, 1, 7, 1, w[6]); b.rect(13, 6, 7, 1, w[2]); return b.outline(EDGE).canvas(); });
const CTURNS = 3, CTURNT = .62;
ANIM.heroCrank = [[0, P_IDLE], ...Array.from({ length: CTURNS * 8 + 1 }, (_, i) => { const a = i / 8 * TAU, x = 13 + Math.cos(a) * 9, y = -1 + Math.sin(a) * 9; return K(.5 + i / 8 * CTURNT, { ln: 10 + Math.cos(a) * 7, hx: Math.cos(a) * 1.4, hy: 2 + Math.sin(a) * 1.4, hdx: 2, nod: 5 + Math.sin(a) * 4, ax: x, ay: y, ab: 3, wa: 150, bx: x - 2, by: y + 1, bb: 3, f1x: 8, f2x: -9, f2p: -.2 }); }), K(.5 + CTURNS * CTURNT + .4, P_IDLE)];
function crankPrompt() {
  if (crankOn() || !standsAt(CRANKX - 8, M0, 17)) return null; const has = G.taken.crank;
  return { s: has ? 'Вставить рукоять' : 'Осмотреть шлюз', x: CRANKX, up: 52, run: () => {
    if (!has) { snd('no'); FX.text(P.x, P.y - 66, G.taken.askedcrank ? 'Без рукояти не повернуть' : 'Гнездо пустое: рукоять унесли', C.ember[3]); if (!G.taken.askedcrank) { G.taken.askedcrank = 1; later(1.5, () => FX.text(P.x, P.y - 66, 'Внизу, в казарме, гремят ключами', C.gold[2])); } return; }
    strollTo(CRANKX - 20, () => { P.face = 1; pSet('cast'); P.act = 'heroCrank'; P.inv = 9; CRK.on = true; CRK.t = 0; snd('clang', CRANKX, .5); });
  } };
}
function updCrank(dt) {
  const q = CRK; if (G.taken.sluice && !q.on) { q.up = 1; return; } if (!q.on) { q.up = 0; q.a = 0; return; } const was = q.a; q.t += dt; const u = clamp((q.t - .5) / CTURNT, 0, CTURNS); q.a = u * TAU; q.up = u / CTURNS; if (Math.floor(was / 1.05) !== Math.floor(q.a / 1.05)) { snd('chainTick', CRANKX, .8); if (Math.random() < .5) snd('creak', CRANKX, .4); }
  const T = .5 + CTURNS * CTURNT; if (q.t > T && !G.taken.sluice) { G.taken.sluice = 1; snd('slam', SPOUTX, .8); snd('rumble', SPOUTX, 1.1); snd('plash', SPOUTX, 1.2); shake(3.4); saveGame(); peekAt([[.7, 1300, 590, 1], [1.9, 1160, 470, 1], [4.3, 1130, 420, 1], [5.4, P.x, M0, 0]]); }
  if (q.t > T + .4 && P.state === 'cast' && P.act === 'heroCrank') { pSet('stroll'); P.stroll = null; P.vx = 0; pSet('cast'); P.act = 'heroWatch'; P.inv = 9; } if (q.t > T + 5.3) { q.on = false; if (P.state === 'cast') pSet('move'); P.inv = .3; FX.text(P.x, P.y - 66, 'Колесо пошло!', C.gold[3]); snd('win'); }
}
ANIM.heroWatch = [[0, P_IDLE], K(.4, { ln: 3, hdx: 1, nod: 9, ax: -3, ay: 12, ab: 5, wa: -154, bx: 6, by: 12, bb: 4 }, easeOut), K(9, { ln: 3, hdx: 1, nod: 9, ax: -3, ay: 12, ab: 5, wa: -154, bx: 6, by: 12, bb: 4 })];
function drawCrank(X, Y, w) { const x = X(CRANKX), f = Y(-M0); if (!onScreen(x, w, 40)) return; const q = CRK, n = Math.round(18 * q.up); g.drawImage(screwArt(), 0, 0, 9, 22 + n, x - 4, f - 60 - n, 9, 22 + n); g.drawImage(crankBase(), x - 22, f - 61); if (crankOn()) { g.save(); g.translate(x + .5, f - 34); g.rotate(q.a); g.drawImage(crankArt(), -4, -4.5); g.restore(); } }

/* ---------- затопленный забой ---------- */
/* пока колесо стоит, за дощатой заслонкой вода по грудь. Насос оживает вместе с колесом и откачивает её */
const DRYH = M4 + 7, DAM = { k: 0, wave: 9, tick: 0 }, SUMPW = { h: TIDEH, ph: 0, st: 0 }, DAMX = 581, LEAKS = [[M4 + 59, 0], [M4 + 40, 1.7], [M4 + 21, 3.1]];
function updSump(dt) {
  const q = SUMPW, near = near2(DAMX, M4, 300); q.ph += MILL.k * dt * 2.5; if (G.taken.dry) q.h = DRYH; else if (MILL.k > .5) { q.h = Math.max(DRYH, q.h - 4 * dt); if (q.h === DRYH) { G.taken.dry = 1; saveGame(); if (near > 0) FX.text(DAMX + 34, -M4 - 74, 'Течь иссякла', C.gold[2]); } } else q.h = TIDEH;
  const w = wallBy('dam'); if (w) w.off = DAM.k > .55; if (G.taken.dam && DAM.k < 1) { const was = DAM.k; DAM.k = Math.min(1, DAM.k + dt * .75); if (Math.floor(was * 8) !== Math.floor(DAM.k * 8)) { snd('creak', DAMX, .7); snd('chainTick', DAMX, .5); } if (was < .1 && DAM.k >= .1) { DAM.wave = 0; snd('splash', DAMX, 1.1); } } DAM.wave += dt;
  if (DAM.wave < 1.3) for (let i = 0; i < 2; i++) part(DAMX + 8 + DAM.wave * 60 * rnd(.3, 1.2), -M4 - rnd(1, 7), rnd(30, 130) * (1.3 - DAM.wave), rnd(-60, -10), rnd(.3, .6), pick(C.water), { g: 420 });
  if (near > .1 && q.h > LEAKS[2][0] + 3 && !G.taken.dam && (DAM.tick -= dt) < 0) { DAM.tick = rnd(.5, .9); snd('plash', DAMX + 30, .3 * near); } const m = near2(PUMP.x, M4 + 40, 260); if (MILL.k > .3 && m > .1 && Math.floor(q.ph / Math.PI) !== Math.floor((q.ph - MILL.k * dt * 2.5) / Math.PI)) { snd('creak', PUMP.x, .3 * m); snd('plash', PUMP.x, .26 * m); }
  if (P.x > 60 && P.x < 570 && Math.abs(P.y + M4) < 3 && !P.air && Math.abs(P.vx) > 24 && (q.st += Math.abs(P.vx) * dt) > 26) { q.st = 0; snd('splash', P.x, .26); for (let i = 0; i < 4; i++) part(P.x + rnd(-6, 6), -q.h, P.vx * .3 + rnd(-20, 20), rnd(-80, -30), .4, pick(C.water), { g: 420, floor: false }); }
}
function damPrompt() {
  if (G.taken.dam || !standsAt(DAMX + 24, M4, 18)) return null; return { s: G.taken.dry ? 'Поднять заслонку' : 'Осмотреть заслонку', x: DAMX + 8, up: 52, run: () => {
    if (!G.taken.dry) { snd('splash', DAMX, .4); FX.text(P.x, P.y - 64, millOn() ? 'Насос качает. Скоро сойдёт' : 'За досками вода по горло', C.ember[3]); return; }
    strollTo(DAMX + 25, () => { P.face = -1; pSet('cast'); P.act = 'heroHoist'; later(.62, () => { G.taken.dam = 1; snd('creak', DAMX, 1.1); snd('chain', DAMX); shake(1.4); saveGame(); }); later(1.5, () => { if (P.state === 'cast') pSet('move'); }); });
  } };
}
ANIM.heroHoist = [[0, P_IDLE], K(.42, { ln: 24, hx: -1, hy: 8, hdx: 3, hdy: 2, nod: 14, ax: 9, ay: 13, ab: 3, wa: 118, bx: 11, by: 12, bb: 3, f1x: 8, f2x: -8 }, easeOut), K(.62, { ln: 26, hx: -1, hy: 9, hdx: 3, hdy: 2, nod: 16, ax: 9, ay: 14, ab: 3, wa: 118, bx: 11, by: 13, bb: 3, f1x: 8, f2x: -8 }), K(1.05, { ln: -5, hx: -1, hy: 0, hdx: 0, nod: -8, ax: 12, ay: -9, ab: 3, wa: 100, bx: 13, by: -11, bb: 3, f1x: 7, f2x: -8 }, easeOut), K(1.5, P_IDLE)];
const damArt = () => forged('dam', () => { const b = new Buf(24, 84), r = TIMB, m = HUE.iron; for (let i = 0; i < 6; i++) { const y = 2 + i * 13; b.rect(3, y, 18, 13, (x, py) => { const v = py - y, n = vnoise(x / 5 + i * 9, py / 3, 60 + i); return py > 26 && vnoise(x / 4, py / 5, 71) > .6 ? hex(n > .5 ? '#3f5a48' : '#2c4238') : r[clamp((v < 1 ? 6 : v < 4 ? 5 : v < 9 ? 4 : v < 12 ? 2 : 0) + (n > .7 ? 1 : n < .26 ? -1 : 0), 0, 7)]; }); } for (const y of [8, 60]) { b.rect(1, y, 22, 5, m[2]); b.rect(1, y, 22, 1, m[4]); b.rect(1, y + 4, 22, 1, m[0]); for (const x of [4, 19]) b.rect(x, y + 2, 2, 1, m[5]); } b.rect(9, 0, 6, 9, m[1]); b.rect(10, 1, 4, 7, m[3]); return b.outline(EDGE).canvas(); });
function drawDam(X, Y, w) { const x = X(DAMX), f = Y(-M4); if (!onScreen(x, w, 40)) return; const n = Math.round(74 * smooth(DAM.k)); g.drawImage(damArt(), 0, n, 24, 84 - n, x - 12, f - 81, 24, 84 - n); }
/* струи из щелей: тем дальше, чем выше за досками вода */
function drawLeaks(X, Y, SX, SY, w) {
  const q = SUMPW, x0 = SX(DAMX + 11), f = SY(-M4); if (!onScreen(x0, w, 120) || f < -20 || f > V.h + 90 || DAM.k > .1) return; let wet = 0;
  for (const [h, s] of LEAKS) { const L = q.h - h; if (L < 2) continue; const v = Math.sqrt(L) * 11.5, H = h - M4, T = Math.sqrt(2 * H / 420); for (let t = 0; t < T; t += .012) { const z = Math.sin(t * 60 - G.t * 26 + s) + Math.sin(t * 23 - G.t * 17); g.fillStyle = z > .7 ? '#e4efe6' : z > -.5 ? '#9dbab3' : '#6a8b88'; g.fillRect(x0 + v * t + Math.sin(G.t * 9 + s) * t * 3, f - H + 210 * t * t, 2, 2 + (t > T * .6 ? 1 : 0)); } spume(x0 + v * T, f - 1, 5, 6, s); wet = Math.max(wet, v * T); }
  if (wet) { g.globalAlpha = .55; g.fillStyle = '#2c4847'; g.fillRect(x0 - 4, f - 4, wet + 22, 3); g.fillStyle = '#7fa39c'; for (let i = 0; i < 9; i++) g.fillRect(x0 + (i * 17 + G.t * 9) % (wet + 16), f - 4 + i % 3, 4, 1); g.globalAlpha = 1; }
}
/* мелкая вода в забое, поверх ног */
function drawSumpWater(X, Y, SX, SY, w) {
  const a = Math.max(0, SX(60) | 0), z = Math.min(w, SX(572)), f = SY(-M4), r = mineRoom('sump'); if (z <= 0 || a >= w || f < -20 || f > V.h + 130 || !((r.k ?? 0) > .03)) return; const E = G.cam.x - V.w / 2, q = SUMPW;
  for (let x = a; x < z; x++) { const wx = x + E, y = SY(-q.h) + Math.sin(wx / 17 + G.t * 1.2) * .8 + Math.sin(wx / 6.1 - G.t * 1.9) * .4, H = f + 1 - y; g.globalAlpha = .5; g.fillStyle = '#24413f'; g.fillRect(x, y, 1, H); g.globalAlpha = .8; g.fillStyle = Math.sin(wx * .19 + G.t * 2.1) > .3 ? '#9fc4ba' : '#527873'; g.fillRect(x, y, 1, 1); } g.globalAlpha = 1;
}
/* коромысло насоса качается, штоки ходят в цилиндрах */
const rockerArt = () => forged('rocker', () => { const b = new Buf(64, 15), r = TIMB, m = HUE.iron; b.poly([2, 5, 32, 3, 62, 5, 62, 10, 32, 12, 2, 10], (x, y) => r[clamp((y < 5 ? 6 : y < 8 ? 4 : 2) + (vnoise(x / 8, y / 2, 5) > .7 ? 1 : 0), 0, 7)]); for (const x of [4, 29, 55]) { b.rect(x, 2, 6, 11, m[2]); b.rect(x, 2, 6, 1, m[5]); } return b.outline(EDGE).canvas(); });
function drawPump(X, Y, w) { const x = X(PUMP.x + 14), y = Y(-M4 - 4) - 82, f = Y(-M4 - 4); if (!onScreen(x, w, 60) || f < -20 || y > V.h + 20) return; const a = Math.sin(SUMPW.ph) * .24, m = HUE.iron; for (const [d, top] of [[-20, 53], [20, 37]]) { const ry = y + Math.sin(a) * d, H = f - top - ry; g.fillStyle = css(EDGE); g.fillRect(x + d - 2, ry, 5, H + 2); g.fillStyle = css(m[4]); g.fillRect(x + d - 1, ry, 2, H + 2); g.fillStyle = css(m[2]); g.fillRect(x + d + 1, ry, 1, H + 2); } whirl(rockerArt(), x, y, a); }
for (const k of ['heroOffer', 'heroCrank', 'heroHoist']) ANIM[k].free = true; /* руки заняты: клинок в ножнах, щит за спиной */
