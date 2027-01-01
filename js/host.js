'use strict';
/* Войско на том берегу. Триста теней под красным солнцем: пять рядов, десять сотен-кулаков.
   С каждым рогом один кулак уходит к воротам, остальные подтягиваются, и берег пустеет на глазах.
   Каждый воин качается сам, копья поднимаются над строем волной. */
const HORDE = { rows: 6, file: 4, step: 10.7, slot: 43, x0: 292, base: -29, rise: 4.6, away: 840,
  /* дальний ряд растворён в дымке, ближний почти чёрный: головы читаются силуэтом на том, кто позади */
  rows6: ['#463a37', '#3d3230', '#342a2a', '#2b2325', '#221b1f', '#181318'].map(c => { const k = hex(c); return [mix(k, hex('#0c0a0d'), .42), k, mix(k, hex('#8a6048'), .17), mix(k, hex('#a8714e'), .42)]; }),
  red: ['#4a2f2a', '#4a2b27', '#472522', '#44211f', '#3f1d1c', '#3a1919'].map(hex), eye: hex('#8fd6cc'), dim: hex('#5c8a85'), tip: hex('#9c7d60') };
const HOSTMEN = new Map();
/* фигура: большая голова, как у героя, щит закрывает грудь, глаза видны над щитом.
   kind — шлем: 0 круглый с наносником, 1 острый, 2 с бармицей, 3 рогатый череп. mark — щит, 3 — без щита */
function hostMan(row, kind, mark, blind) {
  const id = row + '|' + kind + '|' + mark + '|' + blind; let q = HOSTMEN.get(id); if (q) return q;
  const h = 17 + row * 1.5 | 0, b = new Buf(h + 8, h + 10), x = (h + 8) >> 1, y = h + 7, r = HORDE.rows6[row], k = h / 21, n = v => rn(v * k);
  const top = y - h, hw = n(3.9), cy = top + n(5), sh = cy + n(5);
  for (const d of [-1, 1]) b.rect(x + d * n(2.2) - n(1.3), y - n(4), n(2.8), n(4), r[0]);
  b.poly([x - n(4.6), y - n(3), x - n(4.8), sh, x + n(4.8), sh, x + n(4.8), y - n(3)], r[1]);
  if (kind === 3) b.poly([x - n(6.4), sh + n(4), x - n(4), sh - n(1.5), x + n(4), sh - n(1.5), x + n(6.4), sh + n(4)], r[1]);
  b.ellipse(x, cy, hw + 1, n(4.6), r[0]); b.ellipse(x, cy, hw, n(4.1), r[1]); b.rect(x - hw, cy + 1, hw * 2, n(1.8), r[0]);
  const dome = (ry, lift) => { b.ellipse(x, cy - n(lift), hw + 1, n(ry), r[1]); b.rect(x - hw - 1, cy, hw * 2 + 3, 1, r[2]); b.line(x + n(1.6), cy - n(lift + ry - .9), x + hw, cy - n(lift + 1), r[3]); };
  if (kind === 1) { b.poly([x - hw - 1, cy + 1, x, top - n(3), x + hw + 1, cy + 1], r[1]); b.line(x + 1, top, x + hw - 1, cy - 2, r[3]); b.rect(x - hw - 1, cy, hw * 2 + 3, 1, r[2]); }
  else if (kind === 2) { dome(3.7, 1); for (const d of [-1, 1]) b.poly([x + d * (hw + 1), cy, x + d * (hw + 1), cy + n(5), x + d * n(2), cy + n(3)], r[1]); }
  else if (kind === 3) { dome(3.1, 1.4); for (const d of [-1, 1]) { b.line(x + d * hw, cy - n(1.6), x + d * (hw + n(3)), cy - n(4), r[1], 2); b.line(x + d * (hw + n(3)), cy - n(4), x + d * (hw + n(2.2)), cy - n(7), r[d > 0 ? 3 : 1]); } }
  else dome(3.4, 1.2);
  if (!blind) { const e = row < 3 ? HORDE.dim : HORDE.eye; b.set(x - n(1.7), cy + 1, e); b.set(x + n(1.9), cy + 1, e); }
  if (mark < 3) { /* щит: тёмное поле, приглушённый узор, свет только на верхней кромке */
    const sx = x - n(1.6), sy = y - n(6.4), sr = n(4.6); b.ellipse(sx, sy, sr + 1, sr + 1, r[0]);
    b.ellipse(sx, sy, sr, sr, (u, v) => { const a = u - sx, c = v - sy, bar = mark === 0 ? a * c > 0 : mark === 1 ? Math.abs(a) < 1.1 || Math.abs(c) < 1.1 : Math.hypot(a, c) < sr * .62; return bar ? HORDE.red[row] : r[1]; });
    for (let i = 0; i < 6; i++) { const t = -1.6 + i * .25; b.set(sx + rn(Math.cos(t) * sr), sy + rn(Math.sin(t) * sr), r[i > 1 ? 3 : 2]); } b.set(sx, sy, r[2]);
  }
  q = b.canvas(); HOSTMEN.set(id, q); q.ax = x; q.ay = y; return q;
}
/* древко с жалом, у каждого пятого — секира на длинной рукояти */
function hostPole(row, kind) {
  const id = 'p' + row + kind; let q = HOSTMEN.get(id); if (q) return q;
  const h = 27 + row * 2, b = new Buf(13, h + 3), r = HORDE.rows6[row], x = 6; b.line(x + (kind === 1 ? 1 : 0), 4, x, h + 1, r[1]); b.line(x + (kind === 1 ? 1 : 0), 4, x, rn(h * .3), r[2]);
  if (kind === 2) { b.poly([x - 1, 3, x - 5, 2, x - 6, 7, x - 4, 10, x - 1, 8], r[1]); b.line(x - 6, 3, x - 6, 8, r[3]); }
  else { b.poly([x - 1, 6, x + kind, 1, x + 2, 6], r[2]); b.set(x + kind, 1, HORDE.tip); b.set(x + kind, 2, r[3]); }
  q = b.canvas(); HOSTMEN.set(id, q); q.ay = h; return q;
}
const hostFire = new Fire(7, 12, 23);
/* строй собирается один раз на приход в землю: кто где стоит, чем вооружён */
function hostMuster(s) {
  const R = rng(4101), men = [], done = s.battle ? s.battle.n : 0, last = HORDE.rows - 1;
  for (let r = 0; r <= last; r++) for (let i = 0; i < HORDE.file * 10; i++) {
    const fist = i / HORDE.file | 0, d = (i % HORDE.file) * HORDE.step + (r % 2) * 5.3 + R.range(-1.7, 1.7);
    /* край войска рваный: крайние стоят врозь */
    const loose = fist === 0 && R() < .62 - (i % HORDE.file) * .17; if (loose) { R(); R(); R(); continue; }
    men.push({ fist, d, y: (r - last) * HORDE.rise + R.range(-1.1, 1.1), p: R() * TAU, v: R.range(.85, 1.2), man: hostMan(r, [0, 1, 2, 0, 1, 3][R.int(0, 5)], r === last ? [0, 1, 2, 3, 3][R.int(0, 4)] : R.int(0, 3), R() < (r < 3 ? .7 : .3)), pole: R() < .36 ? hostPole(r, R() < .2 ? 2 : R.int(0, 1)) : null, px: R.int(3, 6), row: r });
  }
  s.host = { men, fists: Array.from({ length: 10 }, (_, i) => ({ x: HORDE.x0 + i * HORDE.slot, to: HORDE.x0 + i * HORDE.slot, go: 0 })), cheer: 0, awe: 0, called: done };
}
/* правый кулак уходит первым: кулак 9 — первый натиск */
function hostCall(s, n) {
  const h = s.host; if (!h) return; h.cheer = 1; h.called = n;
  h.fists.forEach((f, i) => { if (i === 10 - n) { f.to = HORDE.away; f.go = .01; } else if (i < 10 - n) { f.to = HORDE.x0 + (i + n) * HORDE.slot; f.go = Math.max(f.go, .01); } });
}
/* битва продолжается с отмеченного натиска: ушедших кулаков на берегу уже нет */
function hostSkip(s, n) { const h = s.host; h.fists.forEach((f, i) => { f.go = 0; f.x = f.to = i > 9 - n ? HORDE.away : HORDE.x0 + (i + n) * HORDE.slot; }); h.called = n; }
function hostStep(s, dt) {
  const h = s.host; if (!h) return; h.cheer = Math.max(0, h.cheer - dt * .34); h.awe = Math.max(0, h.awe - dt * .6);
  for (const f of h.fists) { const d = f.to - f.x; if (Math.abs(d) < .5) { f.x = f.to; f.go = Math.max(0, f.go - dt * 2); continue; } f.go = Math.min(1, f.go + dt * 2.4); f.x += Math.sign(d) * Math.min(Math.abs(d), (f.to === HORDE.away ? 37 : 23) * f.go * dt); }
}
/* войско рисуется между дальним берегом и ближними камышами, его низ прячет дымка над водой */
function hostDraw(s, ex, eh, w, gy) {
  const h = s?.host; if (!h || G.taken.fordHeld && !s.battle?.active) return; const [rate] = LAND.lays[3], u0 = -ex * rate, base = gy + HORDE.base + eh * rate, t = G.calm ? 0 : G.t, left = h.fists.filter(f => f.x < HORDE.away - 1); if (!left.length) return;
  for (const m of h.men) {
    const f = h.fists[m.fist], x = u0 + f.x + m.d; if (f.x >= HORDE.away - 1 || x < -16 || x > w + 16) continue;
    const walk = f.go, sway = Math.sin(t * 1.3 * m.v - f.x * .05 - m.d * .11 + m.p * .25), step = Math.abs(Math.sin(t * 6.2 * m.v + m.p)), y = base + m.y - step * 1.7 * walk + (1 - walk) * sway * .55 + h.awe * 2.2, px = x + sway * .6 * (1 - walk) + h.awe * 3;
    if (m.pole) { const lift = h.cheer * 4.6 * Math.max(0, Math.sin(t * 7.4 + m.d * .13 + m.row)) + walk * step * 1.1; g.drawImage(m.pole, farX(px + m.px - 6), farY(y - m.pole.ay - 3 - lift)); }
    g.drawImage(m.man, farX(px - m.man.ax), farY(y - m.man.ay));
  }
  /* знамя и факел у каждого кулака: по ним видно, сколько ещё стоит */
  for (const [i, f] of h.fists.entries()) {
    if (f.x >= HORDE.away - 1) continue; const x = u0 + f.x + 21, y = base - (i % 2) * 7; if (x < -40 || x > w + 40) continue; const top = y - 66 - (i % 3) * 5 - h.cheer * 3 * Math.max(0, Math.sin(t * 5 + i));
    g.fillStyle = '#171318'; g.fillRect(farX(x), farY(top), 1, y - top - 12); g.fillStyle = '#3a2a25'; g.fillRect(farX(x + 1), farY(top + 2), 1, y - top - 24);
    for (let k = 0; k < 17; k++) { const q = k / 17, z = Math.sin(t * 3.1 - q * 5.4 + i) * 2.6 * q, hh = 11 - q * 7; g.fillStyle = Math.cos(t * 3.1 - q * 5.4 + i) > .15 ? '#6a2b23' : '#461d1c'; g.fillRect(farX(x - 1 - k), farY(top + 2 + z + q * 3), 1, hh); if (k > 4 && k < 8) { g.fillStyle = '#8d6442'; g.fillRect(farX(x - 1 - k), farY(top + 6 + z + q * 3), 1, 2); } }
    if (i % 2 === 0) { const fx = x + 13, fy = y - 27; g.fillStyle = '#1d1715'; g.fillRect(farX(fx), farY(fy), 1, 14); hostFire.put(farX(fx) + 1, farY(fy) + 2, i * 1.7, .9); glowAt(g, farX(fx), farY(fy - 4), 26, '255,126,48', .3 + .07 * Math.sin(t * 9 + i * 2)); }
  }
}

/* ---------- туча стрел: идёт высоко, через всё небо, с того берега за дозорную вышку ---------- */
const HOSTBOLT = [];
function hostBolt(a) { const k = ((Math.round(a / (TAU / 32)) % 32) + 32) % 32; if (!HOSTBOLT[k]) { const b = new Buf(15, 15), c = Math.cos(k * TAU / 32), s = Math.sin(k * TAU / 32); b.line(rn(7 - c * 6), rn(7 - s * 6), rn(7 + c * 5), rn(7 + s * 5), hex('#191419')); b.line(rn(7 + c * 4), rn(7 + s * 4), rn(7 + c * 6), rn(7 + s * 6), hex('#9a7a58')); b.set(rn(7 - c * 6), rn(7 - s * 6), hex('#6b2f26')); HOSTBOLT[k] = b.canvas(); } return HOSTBOLT[k]; }
function hostVolley(s, hot) { s.cloud = { t: 0, hot, set: Array.from({ length: 46 }, (_, i) => ({ d: Math.random() * .62, x0: rnd(430, 690), x1: rnd(-90, 150), h: rnd(190, 268), l: rnd(1.55, 1.95), i })) }; snd('bow', P.x + 150, .7); later(.16, () => snd('bow', P.x + 190, .6)); later(.3, () => snd('thrust', P.x + 120, .7)); }
function hostCloud(s, ex, eh, w, gy, dt) {
  const q = s?.cloud; if (!q) return; q.t += dt; const [rate] = LAND.lays[3], u0 = -ex * rate, base = gy + HORDE.base + eh * rate; let live = 0;
  for (const a of q.set) { const u = (q.t - a.d) / a.l; if (u < 0) { live++; continue; } if (u > 1) continue; live++; const x = lerp(a.x0, a.x1, u), y = -24 - Math.sin(u * Math.PI) * a.h - u * 60, dx = a.x1 - a.x0, dy = -Math.cos(u * Math.PI) * Math.PI * a.h - 60, X = u0 + x, Y = base + y; if (X < -12 || X > w + 12 || Y < -14) continue; g.drawImage(hostBolt(Math.atan2(dy, dx)), farX(X - 7), farY(Y - 7)); if (q.hot && a.i % 3 === 0) { g.globalAlpha = .85; g.fillStyle = '#e0762f'; g.fillRect(farX(X - 1), farY(Y - 1), 2, 2); g.globalAlpha = 1; glowAt(g, farX(X), farY(Y), 9, '255,110,38', .4); } }
  if (!live) s.cloud = null;
}
