'use strict';
/* Рудник: поющие камни грота, глаз Фафнира, горн кузни и жёлоб с металлом. */

/* ---------- поющие камни ---------- */
/* Пять кристаллов в медных гнёздах. Капли со свода выбивают на них напев: 3-1-4-2-5.
   Повтори его ударами — треснет каменное яйцо в нише быка */
const SONGX = [1568, 1614, 1660, 1706, 1752], SONGL = [26, 31, 36, 43, 50], SONGN = [5, 4, 3, 2, 0], SONGO = [2, 0, 3, 1, 4], SONGG = [GEMT, GEMA, GEMV, GEMT, GEMA], SONGLIT = ['#6fd8cc', '#ffc870', '#b49cf0', '#6fd8cc', '#ffc870'];
const SONG = { ring: [0, 0, 0, 0, 0], at: 0, idle: 2.4, quiet: 0, bad: 0, drops: [], open: 0, go: 0 }, GEODEX = 1659, GEODEH = 57;
const songArt = (i, hi) => forged('song' + i + (hi ? 'h' : ''), () => {
  const L = SONGL[i], b = new Buf(30, L + 18), x = 14, f = L + 16, r = SONGG[i], w = 9 + i * .9, st = HUE.carve, c = MINE.copper; shardAt(b, x, f - 6, -90, L, w, r, { k: hi ? 2 : 0 }); shardAt(b, x + 4, f - 6, -68, L * .42, w * .5, r, { k: hi ? 2 : 1 }); shardAt(b, x - 4, f - 6, -114, L * .34, w * .46, r, { k: hi ? 2 : -1 }); if (hi) return b.canvas();
  b.rect(x - 11, f - 7, 22, 7, (px, y) => st[clamp((px < x - 7 ? 2 : px > x + 6 ? 5 : 4) + (y === f - 7 ? 2 : 0), 0, 7)]); for (let n = 0; n <= i; n++) b.rect(x - i * 1.5 + n * 3, f - 4, 1, 3, st[0]);
  /* медные лапы держат корень */
  for (const s of [-1, 1]) { b.path([x + s * 10, f - 7, x + s * 9, f - 12, x + s * 5, f - 14], c[s > 0 ? 3 : 1], 2); b.path([x + s * 10, f - 8, x + s * 9, f - 13, x + s * 5, f - 15], c[s > 0 ? 5 : 3]); } b.rect(x - 12, f - 9, 24, 2, c[2]); b.rect(x - 12, f - 9, 24, 1, c[4]); return b.outline(EDGE).canvas();
});
function strikeSong(i) {
  const q = SONG, x = SONGX[i], top = -M2 - SONGL[i]; q.ring[i] = 1.25; q.quiet = 5; q.drops.length = 0; snd('gem' + SONGN[i], x, 1.1); lamp(x, top + 14, 64, SONGLIT[i], .5); for (let n = 0; n < 7; n++) part(x + rnd(-4, 4), top + rnd(2, 20), rnd(-40, 40), rnd(-60, -14), rnd(.4, .8), SONGG[i][pick([4, 5, 6])], { g: 40, drag: 2, glow: true, floor: false }); if (G.taken.song) return;
  if (SONGO[q.at] === i) { q.at++; if (q.at < 5) return; G.taken.song = 1; q.go = .001; saveGame(); return; }
  const was = q.at; q.at = SONGO[0] === i ? 1 : 0; if (was) { q.bad = .5; snd('foil', x, .3); FX.text(x, top - 18, pick(['Мимо ноты', 'Фальшь!', 'Не туда']), C.ember[3]); }
}
const songLoot = () => ({ id: 'songc', x: 1684, h: M2 + GEODEH, loot: 'chime', n: 1, t: 0 });
/* один взмах будит один камень — тот, что ближе */
function smiteSong(x0, x1, y1, w, o, y0, dir, seen) { if (y0 > -M2 || y1 < -M2 - 60 || x1 < SONGX[0] - 9 || x0 > SONGX[4] + 9 || seen && seen.has(SONG)) return 0; const hit = SONGX.map((x, i) => i).filter(i => SONGX[i] + 7 > x0 && SONGX[i] - 7 < x1 && y1 > -M2 - SONGL[i] - 6).sort((a, b) => Math.abs(SONGX[a] - P.x) - Math.abs(SONGX[b] - P.x)); if (!hit.length) return 0; seen && seen.add(SONG); strikeSong(hit[0]); return 0; }
ANIM.heroTouch = [[0, P_IDLE], K(.17, { ln: 6, hx: 2, hdx: 1, ax: -3, ay: 11, ab: 4, wa: -150, bx: 17, by: 0, bb: 2, sf: .3, f1x: 8, f2x: -6 }, easeOut), K(.27, { ln: 6, hx: 2, hdx: 1, ax: -3, ay: 11, ab: 4, wa: -150, bx: 17, by: 0, bb: 2, sf: .3, f1x: 8, f2x: -6 }), K(.44, P_IDLE)];
function songPrompt() {
  if (Math.abs(-P.y - M2) > 6 || P.air || P.x < SONGX[0] - 26 || P.x > SONGX[4] + 26) return null; const i = SONGX.map((x, n) => n).sort((a, b) => Math.abs(SONGX[a] - P.x - P.face * 8) - Math.abs(SONGX[b] - P.x - P.face * 8))[0], x = SONGX[i]; if (Math.abs(x - P.x) > 24) return null;
  return { s: 'Тронуть камень', x, up: 46, run: () => { P.face = Math.sign(x - P.x) || P.face; pSet('cast'); P.act = 'heroTouch'; later(.16, () => strikeSong(i)); later(.42, () => { if (P.state === 'cast' && P.act === 'heroTouch') pSet('move'); }); } };
}
function updSong(dt) {
  const q = SONG, d = near2(1660, M2 + 30, 300); q.ring = q.ring.map((v, i) => Math.max(!G.taken.song && SONGO.indexOf(i) < q.at ? .34 : 0, v - dt * .95)); q.bad = Math.max(0, q.bad - dt); if (q.quiet > 0 && (q.quiet -= dt) <= 0) { q.at = 0; q.idle = 1.4; }
  for (const p of q.drops) { p.h -= 270 * dt; if (p.h < M2 + SONGL[p.i] + 2) { p.gone = 1; q.ring[p.i] = 1; snd('gem' + SONGN[p.i], SONGX[p.i], .55 * d); for (let n = 0; n < 4; n++) part(SONGX[p.i], -M2 - SONGL[p.i] - 3, rnd(-44, 44), rnd(-70, -30), .4, pick(C.water), { g: 420, floor: false }); } } if (q.drops.some(p => p.gone)) q.drops = q.drops.filter(p => !p.gone);
  if (!G.taken.song) { q.open = 0; if (d > .12 && q.quiet <= 0 && !q.drops.length && (q.idle -= dt) < 0) { q.idle = 5; SONGO.forEach((i, n) => q.drops.push({ i, h: M2 + 214 + n * 152 })); if (!G.seen.song && d > .4) { G.seen.song = 1; later(3.4, () => FX.text(P.x, P.y - 64, 'Капли что-то наигрывают', C.gold[2])); } } return; }
  if (!q.go) { q.open = 1; if (d > .12 && (q.idle -= dt) < 0) { q.idle = rnd(9, 15); const i = rnd(5) | 0; q.drops.push({ i, h: M2 + 214 }); } return; }
  const was = q.go; q.go += dt; const at = s => was < s && q.go >= s; for (let n = 0; n < 5; n++) if (at(.55 + n * .12)) { q.ring[SONGO[n]] = 1.3; snd('gem' + [0, 2, 3, 4, 7][n], SONGX[n], .9); } if (at(1.25)) { snd('stone', GEODEX); snd('crunch', GEODEX, .7); shake(1.6); lamp(GEODEX, -M2 - GEODEH - 10, 96, '#b49cf0', .8); FX.stone(GEODEX, -M2 - GEODEH - 10, 6, 70); } q.open = smooth((q.go - 1.25) / .4);
  if (at(1.7)) { snd('win'); FX.text(GEODEX, -M2 - GEODEH - 44, 'Камни спелись', C.gold[3]); G.loot.push(songLoot()); for (let n = 0; n < 16; n++) part(GEODEX + n * 1.6, -M2 - GEODEH - 8 + n, rnd(-10, 26), rnd(-40, 10), rnd(.4, .9), pick(GEMV.slice(4)), { g: 60, glow: true, floor: false }); } if (q.go > 2.4) q.go = 0;
}
/* каменное яйцо: целое, а расколотое — две чаши с фиолетовой щёткой внутри */
const geodeArt = k => forged('geode' + k, () => {
  const b = new Buf(26, 28), r = MINE.rock, v = GEMV; for (let y = 0; y < 23; y++) for (let x = 0; x < 20; x++) { const dx = (x + .5 - 10) / 9.4, dy = (y + .5 - 12) / (y < 12 ? 11.6 : 10.4), d = dx * dx + dy * dy; if (d > 1) continue; const edge = 10 + Math.sin(y * 1.1) * 2 + (hash2(y, 3, 5) - .5) * 2, s = x < edge ? -1 : 1; if (k && s !== k) continue; const n = facet(x + 40, y + 9, 8, 7, 71); let c = r[clamp((dx - dy > .55 ? 5 : dx - dy > -.3 ? 4 : 2) + (n.id > .7 ? 1 : 0) - (n.e < .1 ? 1 : 0), 0, 6)]; if (k && Math.abs(x - edge) < 5.4 - Math.abs(dy) * 3) { const q = Math.abs(x - edge); c = q > 4 ? r[1] : v[clamp((hash2(x >> 1, y >> 1, 9) * 4 | 0) + 2, 0, 6)]; } b.set(x + 3, y + 3, c); }
  return b.outline(EDGE).canvas();
});
function drawSong(X, Y, SX, SY, w) {
  const f = Y(-M2); if (X(SONGX[4]) < -30 || X(SONGX[0]) > w + 30 || f < -10 || f - 260 > V.h) return; const q = SONG;
  /* яйцо в нише: пока поют верно, по скорлупе бегут светлые трещины */
  { const x = X(GEODEX), y = f - GEODEH - 25, o = q.open; if (o <= 0) { g.drawImage(geodeArt(0), x - 13, y); const n = G.taken.song ? 5 : q.at; if (n) { g.fillStyle = css(GEMV[5]); for (let j = 0; j < n * 4.6; j++) g.fillRect(x - 13 + 13 + Math.round(Math.sin(j * 1.1 + 3) * 2), y + 24 - j, 1, 1); addLight(GEODEX, -M2 - GEODEH - 12, 22 + n * 4, '#b49cf0', .2 + n * .12, .06 + n * .02); } }
    else { for (const s of [-1, 1]) { g.save(); g.translate(x + s * Math.round(5 * o), y + 25); g.rotate(s * .34 * o); g.drawImage(geodeArt(s), -13, -25); g.restore(); } addLight(GEODEX, -M2 - GEODEH - 12, 46, '#b49cf0', .7 * o, .16 * o); } }
  SONGX.forEach((sx, i) => { const x = X(sx), a = songArt(i), h = a.height; if (!onScreen(x, w, 40)) return; const sh = q.bad > 0 ? Math.round(Math.sin(G.t * 60 + i)) : 0; g.drawImage(a, x - 14 + sh, f - h + 2); const k = Math.min(1, q.ring[i]); if (k > .02) { g.globalAlpha = Math.round(k * 6) / 6; g.drawImage(songArt(i, 1), x - 14 + sh, f - h + 2); g.globalAlpha = 1; addLight(sx, -M2 - SONGL[i] * .6, 30 + 34 * k, SONGLIT[i], .85 * k, .24 * k); if (q.ring[i] > .8) { const u = (1.25 - q.ring[i]) / .45, R = 5 + u * 13; g.globalAlpha = (1 - u) * .7; g.strokeStyle = SONGLIT[i]; g.lineWidth = 1; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + .5, f - SONGL[i] * .75, R, s > 0 ? -.7 : Math.PI - .7, s > 0 ? .7 : Math.PI + .7); g.stroke(); } g.globalAlpha = 1; } } else addLight(sx, -M2 - SONGL[i] * .6, 24, SONGLIT[i], .3, .05); });
  g.fillStyle = '#cfeee8'; for (const p of q.drops) { const y = SY(-p.h); if (y > -8) { g.globalAlpha = .9; g.fillRect(X(SONGX[p.i]), y, 1, 3); g.globalAlpha = .4; g.fillRect(X(SONGX[p.i]), y - 4, 1, 4); g.globalAlpha = 1; } }
}
Object.assign(CHARMS, { chime: { name: 'Поющий осколок', what: 'Звенит за миг до чужого удара. Отбивать клинком и щитом заметно проще.', mod: { parry: .09 } } });
PITICON.chime = b => { shardAt(b, 11, 19, -80, 18, 7, GEMV, { k: 0 }); shardAt(b, 8, 19, -112, 11, 5, GEMV, { k: -1 }); shardAt(b, 14, 19, -52, 9, 4, GEMV, { k: 1 }); b.rect(5, 17, 12, 4, MINE.copper[2]); b.rect(5, 17, 12, 1, MINE.copper[5]); for (const [x, y] of [[4, 5], [19, 8], [17, 2]]) b.set(x, y, GEMV[6]); };

/* ---------- глаз Фафнира ---------- */
/* череп лежит здесь тысячу лет. Глаз всё-таки открывается, когда мимо гремит вагонетка */
const FEYEX = FAFX + 166, FEYEH = 1110 - (FAFY + 191), FEYE = { k: 0, look: 0, buf: new Buf(48, 30), cv: document.createElement('canvas') };
function updFeye(dt) { const q = FEYE, to = fafStir(), was = q.k; q.k += clamp(to - q.k, -dt * 4, dt * 1.5); q.look += (clamp((P.x - FEYEX) / 150, -1, 1) - q.look) * Math.min(1, dt * 5); if (was < .1 && q.k >= .1) snd('growlB', FEYEX, .9); if (was > .5 && q.k <= .5 && riding()) later(.25, () => FX.text(P.x, P.y - 58, pick(['Он же мёртвый?!', 'Показалось. Показалось…']), CREAM)); }
function drawFeye(X, Y, w) {
  const q = FEYE, x = X(FEYEX), y = Y(-FEYEH); if (q.k < .03 || !onScreen(x, w, 40)) return; const b = q.buf.clear(), h = 9.5 * smooth(q.k), c = ramp('#2a1204 #6a3608 #b8701a #f0b038 #ffe48a #fffbe0'), px = 24 + q.look * 6; for (let j = 0; j < 30; j++) for (let i = 0; i < 48; i++) { const u = (i + .5 - 24) / 19, lid = h * (1 - u * u) , v = j + .5 - 15 + u * 2.4; if (Math.abs(u) > 1 || Math.abs(v) > lid) continue; const dx = i + .5 - px, d = Math.hypot(dx / 11.5, v / 10), edge = lid - Math.abs(v); if (Math.abs(dx) < 2.1 * Math.sqrt(Math.max(0, 1 - (v / 9.6) ** 2))) { b.d[j * 48 + i] = hex('#0c0502'); continue; } b.d[j * 48 + i] = c[clamp((d > 1 ? 1 : d > .82 ? 2 : d > .5 ? 3 : 4) + (Math.sin(Math.atan2(v, dx) * 17) > .62 ? 1 : 0) - (edge < 1.4 ? 1 : 0), 0, 5)]; } g.drawImage(b.canvas(q.cv), x - 24, y - 15); addLight(FEYEX, -FEYEH, 74, '#ffb83a', .9 * q.k, .34 * q.k);
}

/* ---------- горн и жёлоб кузни ---------- */
const HEARTH = { k: .5, to: .5, buf: new Buf(150, 96), cv: document.createElement('canvas') };
function drawHearth(X, Y, w) {
  const q = HEARTH, x = X(HEARTHX), f = Y(-M3); if (!onScreen(x, w, 200) || f < -10 || f - 140 > V.h) return; const b = q.buf.clear(), t = G.t, base = 94, k = q.k; flameBed(b, 10, 140, () => base, u => (1 - .5 * ((u - 75) / 66) ** 2) * (.4 + .6 * k), t, { pal: Fire.pal, step: 8.5, h: lerp(30, 82, k), r: lerp(8, 12.5, k), seed: 21, under: 4, sway: .06 });
  for (let i = 0; i < 20; i++) { const n = hash2(i, 5, 62), h = .5 + .5 * Math.sin(t * (1.2 + n * 2) + n * 9), px = 9 + i * 7, py = base - 1 + n * 2; b.ellipse(px, py, 5, 3.4 + n, HEATS[1 + (h * 1.3 + k * 1.6 | 0)]); b.ellipse(px + .6, py - 1.2, 3, 1.8, HEATS[clamp(3 + (h * 1.4 + k * 2.4 | 0), 0, 7)]); } g.drawImage(b.canvas(q.cv), x - 75, f - 122); addLight(HEARTHX, -M3 - 56, 150 + 90 * k, '#ff8a3a', .35 + .42 * k, .1 + .06 * k); if (Math.random() < .1 + .2 * k) part(HEARTHX + rnd(-56, 56), -M3 - rnd(40, 80), rnd(-9, 9), rnd(-52, -22), rnd(.6, 1.2), pick(C.ember), { g: -26, drag: .8, glow: true, floor: false });
}
/* металл в жёлобе: лента с бегущими корками, над решётками видна в щели */
const flowTile = () => forged('flow', () => { const w = 192, b = new Buf(w, 3); for (let x = 0; x < w; x++) for (let y = 0; y < 3; y++) { const n = lerp(vnoise(x / 9, y * .6, 31), vnoise((x - w) / 9, y * .6, 31), smooth(x / w)); b.set(x, y, HEATS[n > .74 ? 3 : n > .6 ? 4 : n > .4 ? 5 : n > .2 ? 6 : 7]); } return b.canvas(); }), grateTop = () => forged('grate', () => { const b = new Buf(38, 5), m = HUE.iron; for (let i = 3; i < 37; i += 5) { b.rect(i, 0, 2, 5, m[3]); b.rect(i, 0, 1, 5, m[4]); } return b.canvas(); });
function drawFlow(X, Y, w) { const a = X(3172), z = X(3712), f = Y(-M3); if (z < 0 || a > w || f < 0 || f - 10 > V.h) return; const c = flowTile(), o = G.t * 17 % 192; for (let x = a - o; x < z; x += 192) { const l = Math.max(x, a), r = Math.min(x + 192, z); if (r > 0 && l < w) g.drawImage(c, l - x, 0, r - l, 3, l, f - 6, r - l, 3); } for (const q of GRATES) if (onScreen(X(q), w, 30)) g.drawImage(grateTop(), X(q) - 19, f - 7); }
