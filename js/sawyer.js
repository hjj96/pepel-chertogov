'use strict';
/* Бильд, безумный Пильщик. Мастер лесопилки, который пилил семь дней без сна и так и не остановился: теперь всё на свете
   кажется ему кривым. Ростом с героя, та же кукла и тот же скелет: широкая шляпа, платок от опилок, борода спилена
   по линейке, вместо ближней голени — точёная деревяшка. В руках та же складная пила, что достанется герою */

/* ---------- краски ---------- */
const SY = {
  hat: ramp('#0d0907 #1c130d #32241a #4d3828 #735640'), red: ramp('#1f0b09 #46170f #75281a #a4452b #cc7350'), coat: ramp('#0f1413 #1d2625 #303d3a #4a5a54 #6f8074'),
  beard: ramp('#37332c #625d51 #918a78 #bdb5a0 #e6dfca'), glove: ramp('#1c110b #3a2416 #5e3d26 #87603d'), wood: ramp('#24140b #4a2c17 #775030 #a57848 #d0a870 #ecd3a0'), eye: hex('#ffb347'),
};
const SYPAL = { ...DVPAL, l: SY.hat[0], L: SY.hat[1], M: SY.hat[2], N: SY.hat[3], O: SY.hat[4], v: SY.red[0], V: SY.red[1], u: SY.red[2], U: SY.red[3], W: SY.red[4], b: SY.beard[0], B: SY.beard[1], n: SY.beard[2], m: SY.beard[3], w: SY.beard[4], y: SY.wood[4], Y: SY.wood[3], a: DV.skin[0], S: DV.skin[1], s: DV.skin[2] };

/* ---------- голова ---------- */
/* шляпа с широкими полями, под ними темно, и из темноты горят глаза; ниже платок треугольником */
headArt('sawyer', [
  '........lLLMMM.......',
  '......lLLMMMMMNN.....',
  '.....lLLLMMMMMMNN.y..',
  '.....lLLLLMMMMMMNY...',
  '.....lvVVVuuuuuUY....',
  '.....lvVVVVuuuuyUU...',
  '..lLLLLLMMMMMMMMNNN..',
  'lLLLLLLLLMMMMMMMMMNNO',
  '.lllLLLLLLLLLMMMMMMN.',
  '..bBllkkkkkkkkkkkkl..',
  '..bBnakkkkaSkkkk.....',
  '.bbBnakookSskook.....',
  '.bBBnakookSskook.....',
  '..bBvVVVuuuuUuuuU....',
  '.bbvVVVuuuuUUUuuu....',
  '..bvVVVVuuuuuuuuu....',
  '..bBvVVVVuuuuuuV.....',
  '...bBvVVVVuuuVm......',
  '....bBvVVVuuVnm......',
  '.....bBBvVuVnn.......',
  '......bBBVnnn........',
], SYPAL, [15, 4, 16, 2, (x, y, q, n) => SY.red[x < 5 ? 1 : 2]]);

/* ---------- борода: косматая, живая, а низ срезан ровно ---------- */
/* рисуется последней, поверх руки, но из-под платка: красное она не закрывает */
const SYRED = new Set(SY.red), syBeard = (b, q, t, k) => {
  const n = q.length - 1, r = SY.beard, W = i => lerp(4.5, 4.9, i / n) * k, L = [], R = [];
  for (let i = 0; i <= n; i++) { const a = q[Math.max(0, i - 1)], d = q[Math.min(n, i + 1)], m = Math.hypot(d.x - a.x, d.y - a.y) || 1, X = -(d.y - a.y) / m, Y = (d.x - a.x) / m; L.push([q[i].x - X * (W(i) + 1), q[i].y - Y * (W(i) + 1)]); R.push([q[i].x + X * (W(i) + 1), q[i].y + Y * (W(i) + 1)]); }
  const e = q[n], d = q[n - 1], m = Math.hypot(e.x - d.x, e.y - d.y) || 1, ux = (e.x - d.x) / m, uy = (e.y - d.y) / m, w = W(n);
  /* u — поперёк бороды, z — вверх от среза: пряди идут волной, бока лохматые, срез светлый и прямой */
  b.poly([...L.flat(), ...R.reverse().flat()], (x, y, c) => { if (SYRED.has(c)) return c; const u = (x + .5 - e.x) * uy - (y + .5 - e.y) * ux, z = (e.x - x - .5) * ux + (e.y - y - .5) * uy, zi = rn(z), lim = w - (z < 1 ? 0 : hash2(zi, u > 0 ? 3 : 8, 5) * 1.7); if (Math.abs(u) > lim) return c; if (z < 1) return r[Math.abs(u) > w - 1 ? 3 : 4]; const g = u + Math.sin(z * .55 + u * .3) * .9, h = ((rn(g) % 3) + 3) % 3; return r[clamp((g > w * .3 ? 3 : g > -w * .45 ? 2 : 1) - (h === 0 ? 1 : 0) + (h === 1 && hash2(rn(g), zi >> 1, 4) > .6 ? 1 : 0) - (z < 2 ? 1 : 0), 0, 3)]; });
};

/* ---------- фартук: низ отрезан по линейке, в кармане складной метр, на коже опилки и старые подпалины ---------- */
const syApron = (b, q) => {
  const { cx, cy, hx, hy, w, k } = q, r = DV.apron, A = [cx + w * .16, cy + 2.4 * k], low = hy + 5.6 * k, sw = (q.p.sway || 0) * .6, x0 = hx - w * .46, x1 = hx + w * 1.04;
  /* лёжа тот же фартук повёрнут вместе с телом */
  const M = q.J ? a => { const o = []; for (let i = 0; i < a.length; i += 2) o.push(...q.J([a[i], a[i + 1]])); return o; } : a => a, I = q.inv ? f => (x, y) => f(...q.inv(x, y).map(rn)) : f => f, box = (x, y, W, H, c) => q.J ? b.poly(M([x, y, x + W, y, x + W, y + H, x, y + H]), c) : b.rect(x, y, W, H, c);
  b.path(M([cx - w * .5, cy - .6, A[0] - w * .3, A[1] + 1]), r[0], 2); b.path(M([cx + w * .62, cy - .6, A[0] + w * .52, A[1] + 1]), r[1]);
  b.poly(M([A[0] - w * .52, A[1], A[0] + w * .66, A[1], hx + w * 1.0, hy, x1 + sw, low, x0 - w * .06 + sw, low, hx - w * .42, hy]), I((x, y) => { const u = (x + .5 - lerp(cx, hx, clamp((y - cy) / (hy - cy), 0, 1.4))) / w, X = x - rn(hx), Y = y - rn(hy), n = vnoise(X / 3.2, Y / 3.4, 21); if (y > low - 1.6) return r[u > .5 ? 4 : 3]; if (y < A[1] + 1.4) return r[4]; if (hash2(X, Y, 5) > .955) return SY.wood[4]; return r[clamp((u > .74 ? 4 : u > .12 ? 3 : 2) - (n > .7 ? 1 : 0), 0, 4)]; }));
  box(hx - w * .9, hy - 1, rn(w * 1.86), 2, r[0]); box(hx + w * .2, hy - 1, 3, 2, DV.brass[4]);
  { const x = rn(hx + w * .5 + sw * .5), y = rn(hy + 2); box(x - 1, y, 4, 1, r[1]); box(x - 1, y + 1, 4, 2, r[2]); box(x, y - 2, 1, 2, SY.wood[5]); box(x + 1, y - 2, 1, 2, SY.wood[3]); }
};

/* ---------- фонарь на поясе: живой, качается на ремешке ---------- */
const syLamp = { at: 'hip', x: -5.8, y: 1.2, len: 1.2, c: [SY.glove[0], SY.glove[1], SY.glove[2]], w: [.5, .5], rest: [6, 3], k: [.2, .16], lo: -.9, hi: 1.2, drop: 7.4, z: 'cloth', end: (b, e) => {
  const i = DV.iron, x = rn(e.x), y = rn(e.y), f = Math.sin(G.t * 13) * .5 + Math.sin(G.t * 7.3) * .5; b.rect(x, y, 1, 1, i[3]); b.rect(x - 1, y + 1, 3, 1, i[3]); b.rect(x - 2, y + 2, 5, 1, i[2]); b.rect(x - 1, y + 3, 3, 4, GLOW[2]); b.rect(x, y + (f > .2 ? 3 : 4), 1, f > .2 ? 4 : 3, hex('#fff0c0')); b.rect(x - 2, y + 3, 1, 4, i[1]); b.rect(x + 2, y + 3, 1, 4, i[2]); b.rect(x - 2, y + 7, 5, 1, i[2]); b.set(x + 1, y + 7, i[4]);
} };
/* полы плаща: два рваных языка позади */
const syFlap = (x, len, w, c, seed) => ({ at: 'hip', x, y: -1, len, c, w, rest: [12, 9, 6], k: [.2, .15, .12], lo: -.4, hi: 1.2, z: 'back', flag: true, rag: 1.5, seed });

/* ---------- деревянная нога: кожаная чашка на ремне, светлая точёная ножка, железный наконечник ---------- */
const syLeg = (b, A, M, E, an, far, k) => {
  if (far) return false; const r = LOOK.sawyer.legs, w = SY.wood, i = DV.iron, c = Math.cos(an * RAD), s = Math.sin(an * RAD), Z = [E[0] + .6 * k - s * 2.4 * k, E[1] + c * 2.4 * k], at = u => [lerp(M[0], Z[0], u), lerp(M[1], Z[1], u)], dx = Z[0] - M[0], dy = Z[1] - M[1], l = Math.hypot(dx, dy) || 1, X = -dy / l, Y = dx / l, Q = at(.24), ring = (u, h, c, t = 1) => { const q = at(u); b.path([q[0] - X * h * k, q[1] - Y * h * k, q[0] + X * h * k, q[1] + Y * h * k], c, t); };
  b.capsule(A[0], A[1], 3.9 * k, M[0], M[1], 3.2 * k, overShade); b.capsule(A[0], A[1], 3.2 * k, M[0], M[1], 2.5 * k, r[1]); b.capsule(A[0] - .3, A[1] - .7, 2 * k, M[0] - .3, M[1] - .7, 1.4 * k, r[2]);
  b.capsule(Q[0], Q[1], 1.75 * k, Z[0], Z[1], 1.15 * k, w[1]); b.capsule(Q[0] + .3, Q[1], 1.1 * k, Z[0] + .3, Z[1], .55 * k, w[3]); b.path([Q[0] + .8, Q[1], Z[0] + .5, Z[1] - 1], w[4]); ring(.56, 1.7, w[2]);
  b.capsule(M[0], M[1], 2.6 * k, Q[0], Q[1], 2.1 * k, SY.glove[1]); b.capsule(M[0] - .2, M[1] - .5, 1.7 * k, Q[0] - .2, Q[1] - .5, 1.2 * k, SY.glove[2]); ring(.3, 2.1, i[3]); b.rect(rn(Z[0]) - 1, rn(Z[1]) - 1, 3, 2, i[2]); b.rect(rn(Z[0]) - 1, rn(Z[1]) - 1, 3, 1, i[3]); return true;
};

/* ---------- облик ---------- */
/* короткая пелерина в опилках */
const syCape = (c, k, q) => (x, y) => { const [t, s] = alongCape(c, x, y); if (t > .82 && hash2(x >> 1, 4, 9) > .52) return 0; if (hash2(x, y, 8) > .95 && t < .7) return SY.wood[3]; return q[Math.abs(rn(s)) % 5 === 0 ? 0 : t < .28 ? 2 : 1]; };
LOOK.sawyer = {
  eye: '255,179,71', k: 1.14, w: 7.4, arm: 2.7, thigh: 3.2, head: 'sawyer', headX: 1, headY: 6, neckY: 5, torso: { r: SY.coat, weave: WEAVE.leather }, sleeve: SY.coat.slice(1, 4), cuff: SY.glove.slice(1, 4), legs: ramp('#2a231d #473a2e #695844'), boots: ramp('#1f150d #3a281a #5c4230'), bootTop: .1, belt: [DV.leather[0], DV.brass[4]], skin: SY.glove,
  weapon: 'saw', saw: { k: 0, to: 0, v: 0, spin: 0, a: 0, wet: 0 }, hem: 4.4, cape: SY.hat.slice(1), capeW: 7.4, hang: { rest: [34, 22, 12], k: [.2, .15, .12] }, fx: { tool: sawTool, leg: syLeg, chest: syApron, lay: syApron, cape: syCape },
  tails: [{ at: 'head', x: .8, y: 6.4, len: 2.5, c: SY.beard, w: [4, 4], rest: [2, 0, 0], k: [.3, .24, .18], lo: -.5, hi: .9, z: 'over', chin: 1, paint: syBeard }, tress(-7.4, 1, 3, SY.beard.slice(0, 3), { w: [1.9, .7], rest: [30, 14, 4] }), tress(-6.6, 3.4, 2.7, SY.beard.slice(0, 3), { w: [1.6, .6], rest: [18, 8, 0] }), syFlap(-4.6, 2.9, [2.6, 2], SY.coat.slice(0, 3)), syFlap(-1.6, 2.6, [2.6, 2.2], SY.coat.slice(0, 3)), syLamp], seed: 88,
};
