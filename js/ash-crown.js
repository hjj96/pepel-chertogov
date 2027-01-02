'use strict';
/* Искра — литой жеребёнок из формы Дисы. Живой скелет нашего коня, тёмная бронза, крылья из серебряных перьев,
   вместо гривы и хвоста холодный огонь. Ни одного готового кадра: ноги, крылья и пламя считаются каждый раз.
   В литейной он мал и катается над крышей. К Сурту прилетает в рост коня: на переломе боя сбивает хозяина с ног
   и гасит ему клинок. */
const foalArt = (() => {
  const BR = ramp('#0d090b #1a1111 #2f1d19 #4a2e1e #6b4425 #916431 #bf8f4b #edc684'), SV = ramp('#0d1218 #18222c #2a3946 #435868 #66808f #97b0bc #d6e8ee'), CF = ramp('#0c2a3d #1a5775 #3a92b4 #86d0e6 #e4f9ff'), EDG = rgb(12, 9, 12, 215), { sin, cos } = Math;
  const kits = {}, kit = k => kits[k] ??= (() => { const w = rn(244 * k), h = rn(186 * k), cv = document.createElement('canvas'); cv.width = w; cv.height = h; return { b: new Buf(w, h), body: new Buf(w, h), cv, ox: rn(126 * k), oy: rn(158 * k), k }; })();
  /* языки холодного огня: сперва все тёмные края, потом тело, потом жилы — так пряди не режут друг друга */
  function flames(b, L, t) {
    const P = L.map(([x, y, a, len, r, s]) => { const q = [[x, y]]; for (let i = 1; i < 6; i++) { const u = i / 5, w = (sin(t * 11 - i * 1.25 + s * 2.1) * 1.1 + sin(t * 6.3 - i * .8 + s) * .8) * u * r; q.push([x - cos(a) * len * u + sin(a) * w, y - sin(a) * len * u - cos(a) * w]); } return q; });
    for (const [f, c, e] of [[1, CF[1], 1], [.7, CF[2], .86], [.36, CF[3], .58], [.15, CF[4], .3]]) P.forEach((q, n) => { const r = L[n][4] * f, R = u => Math.max(.25, r * (1 - Math.pow(Math.min(1, u / e), 1.5))); for (let i = 0; i < 5 && i / 5 < e; i++) b.capsule(...q[i], R(i / 5), ...q[i + 1], R((i + 1) / 5), c); });
  }
  /* перо: узкое у стержня, широкое к середине, с тёмной щелью и светлой передней кромкой */
  function plume(b, x, y, a, len, w, R) {
    const dx = -cos(a), dy = -sin(a), mx = x + dx * len * .56, my = y + dy * len * .56, ex = x + dx * len, ey = y + dy * len, nx = -dy, ny = dx;
    b.capsule(x, y, w * .5 + .8, mx, my, w + .8, R[0]); b.capsule(mx, my, w + .8, ex, ey, .9, R[0]); b.capsule(x, y, w * .5, mx, my, w, R[3]); b.capsule(mx, my, w, ex, ey, .5, R[3]);
    b.capsule(x + nx * w * .5, y + ny * w * .5, .5, mx + nx * w * .6, my + ny * w * .6, .7, R[5]); b.capsule(mx + nx * w * .6, my + ny * w * .6, .7, ex, ey, .4, R[4]); b.capsule(x, y, .5, lerp(mx, ex, .5), lerp(my, ey, .5), .4, R[2]);
  }
  /* крыло: плечо, предплечье, кисть. При взмахе вниз раскрыто, вверх идёт сложенным */
  function wing(b, x, y, beat, fold, k, near, raw) {
    const u = .5 + .5 * sin(beat), open = (.78 - .22 * cos(beat)) * (1 - fold), M = raw ? BR : SV, R = near ? M : M.map((c, i) => M[Math.max(0, i - 2)]), B = near ? BR : BR.map((c, i) => BR[Math.max(0, i - 2)]);
    const a1 = lerp(lerp(-24, 74, u), 22, fold) * RAD, a2 = a1 + lerp(lerp(-22, 30, u), -44, fold) * RAD, ex = x - cos(a1) * 15 * k, ey = y - sin(a1) * 15 * k, wx = ex - cos(a2) * 17 * k, wy = ey - sin(a2) * 17 * k, fan = (7 + 8 * open) * RAD, lead = a2 + (26 - 20 * fold) * RAD;
    for (let j = 4; j >= 0; j--) { const v = j / 4.6; plume(b, lerp(wx, ex, v), lerp(wy, ey, v), lead - 7 * fan * .8 - j * 4 * RAD, (27 - j * 1.6) * k, 3.1 * k, R); }
    for (let i = 6; i >= 0; i--) if (!raw || i !== 1) plume(b, lerp(wx, ex, i * .07), lerp(wy, ey, i * .07), lead - i * fan, (47 - i * 3.2) * k * lerp(.66, 1, open), (3.3 - i * .1) * k, R);
    /* перья у плеча, потом кость, потом мелкий пух поверх неё: голой палки не видно */
    for (let j = 3; j >= 0; j--) { const v = (j + .4) / 4; plume(b, lerp(ex, x, v), lerp(ey, y, v), lead - 7 * fan * .8 - (20 + j * 5) * RAD, (21 - j * 2.4) * k, 3 * k, R); }
    for (const [d, r, c] of [[0, 1, B[0]], [0, .66, B[3]], [-.8, .3, B[5]]]) { b.capsule(x, y + d * k, 3.2 * k * r, ex, ey + d * k, 2.6 * k * r, c); b.capsule(ex, ey + d * k, 2.6 * k * r, wx, wy + d * k, 1.9 * k * r, c); }
    for (let j = 8; j >= 0; j--) { const v = j / 8, h = v < .5, w = h ? v * 2 : v * 2 - 1, X = h ? lerp(wx, ex, w) : lerp(ex, x, w * .8), Y = h ? lerp(wy, ey, w) : lerp(ey, y, w * .8); plume(b, X, Y + .6 * k, lead - (30 + 34 * v) * RAD, (15 - 3 * v) * k, 2.5 * k, R); }
    b.ellipse(x, y, 5.2 * k, 5.2 * k, B[0]); b.ellipse(x, y, 4.1 * k, 4.1 * k, B[3]); b.ellipse(x - .5 * k, y - .8 * k, 2.6 * k, 2.4 * k, B[4]); b.ellipse(x, y, 1.7 * k, 1.7 * k, near ? CF[2] : CF[0]); if (near) b.set(x, y, CF[4]);
  }
  /* o: {k, t, ph — шаг, v — скорость, beat — взмах, fold — крылья сложены, wings, raw — ещё форма: бронзовые перья, одного нет, fire, pose(p) — поправка позы} */
  return o => {
    const q = kit(o.k), { b, body, ox, oy, k } = q, p = wpose({ ...H_STAND, hd: o.v ? 24 : 46, ear: o.v ? .7 : .3, lid: 1 }), t = o.t; b.clear(); body.clear(); if (o.v) steedGait(p, o.ph, o.v); else { p.cy += sin(t * 1.5) * .5; p.na += sin(t * 1.5) * 1.6; p.hd += sin(t * 1.1) * 4; } o.pose?.(p);
    const m = drawSteed(body, ox, oy, p, null, { k, plain: true }), [hx, hy] = m.hip, [cx, cy] = m.chest, [gx, gy] = m.head, stream = o.v ? .2 : 1.05, fire = o.fire ?? 1;
    /* шкура: свет и тень от скелета остаются, цвет берётся у старой бронзы; сверху ложится холодный отсвет гривы */
    body.map((c, x, y) => BR[clamp(rn(((c & 255) * .26 + (c >> 8 & 255) * .57 + (c >> 16 & 255) * .17) / 255 * 8.6 - 2.7), 0, 7)]); if (fire > .1) body.rim(CF[3], .34 * fire);
    /* литые швы: ошейник, две дуги по бокам, заклёпки */
    const seam = (x0, y0, mx, my, x1, y1) => { const on = (c, d) => (x, y, was) => was ? c : 0; body.noodle(x0, y0, mx, my, x1, y1, .9 * k + .2, .9 * k + .2, on(BR[1])); body.noodle(x0 - 1, y0, mx - 1, my, x1 - 1, y1, .5, .5, on(BR[6])); };
    seam(cx - 1 * k, cy - 11 * k, cx + 7 * k, cy - 2 * k, cx + 3 * k, cy + 11 * k); for (const u of [.3, .62]) { const x = lerp(cx, hx, u), y = lerp(cy, hy, u); seam(x, y - 9 * k, x + 4 * k, y, x - 1 * k, y + 11 * k); }
    if (k > .6) { for (const [x, y] of [[cx + 3.6 * k, cy - 6 * k], [cx + 4.6 * k, cy], [cx + 3.6 * k, cy + 6 * k]]) { body.set(x, y, CF[3]); body.set(x + 1, y, BR[0]); } const sx = rn(hx - 1 * k), sy = rn(hy - 3 * k); for (const [c, d] of [[BR[0], 1], [fire > .1 ? CF[3] : BR[6], 0]]) body.path([sx + 2 + d, sy - 4 + d, sx - 2 + d, sy - 1 + d, sx + 2 + d, sy + 1 + d, sx - 2 + d, sy + 5 + d], c); }
    if (o.wings) wing(b, cx - 5 * k, cy - 7 * k, o.beat + .35, o.fold || 0, k, false, o.raw);
    if (fire > .05) { const [rx, ry] = m.root; flames(b, [0, 1, 2, 3].map(i => [rx + 2 * k, ry, (o.v ? .1 : -.62) + (i - 1.5) * .2, (44 - Math.abs(i - 1.5) * 8) * k * (o.v ? 1 : .74) * fire, 4.4 * k, i * 3.1]), t); }
    b.blit(body, 0, 0);
    if (fire > .05) {
      const C = m.crest, L = []; for (let i = 0; i < 9; i++) { const v = i / 8 * (C.length - 1), j = Math.min(C.length - 2, v | 0), w = v - j, x = lerp(C[j][0], C[j + 1][0], w), y = lerp(C[j][1], C[j + 1][1], w); L.push([x + 1 * k, y + 1 * k, stream + sin(i * 2.3) * .16, (19 + 5 * sin(i * 1.9)) * k * fire, (3.4 - Math.abs(i - 4) * .22) * k, i * 1.7]); } flames(b, L, t);
      if (k > .6 && o.v) flames(b, m.feet.map(([x, y], i) => [x - 1 * k, y - 2 * k, .5, 9 * k * fire, 2 * k, i * 2.2 + 5]), t);
    }
    if (o.wings) wing(b, cx - 6 * k, cy - 6 * k, o.beat, o.fold || 0, k, true, o.raw);
    /* глаз и ноздря */
    const a = p.hd * RAD, ca = cos(a), sa = sin(a), eye = [gx + (1.4 * ca + 2.4 * sa) * k, gy + (1.4 * sa - 2.4 * ca) * k]; if (k > .6) { b.rect(eye[0] - 2, eye[1] - 2, 4, 4, BR[0]); b.rect(eye[0] - 1, eye[1] - 1, 3, 2, CF[3]); b.set(eye[0] + 1, eye[1] - 1, CF[4]); } else { b.set(eye[0], eye[1], CF[4]); b.set(eye[0] - 1, eye[1], BR[0]); }
    b.outline(EDG).canvas(q.cv); q.m = m; return q;
  };
})();
/* путь в бою: пикирует из-под свода, бьёт передними копытами и свечой уходит вверх */
function foalFlight(a) {
  const k = clamp((a.t - .5) / 1.33, 0, 1), p = clamp((a.t - 1.83) / 1.02, 0, 1), hit = smooth(clamp((a.t - 1.42) / .3, 0, 1)) * (1 - smooth(clamp((a.t - 1.9) / .3, 0, 1)));
  const x = a.x + a.d * (p ? p * 190 + p * p * 190 : -350 * (1 - Math.pow(k, 1.3))), h = p ? 14 + 112 * Math.pow(p, 1.45) : 14 + 116 * Math.pow(1 - k, 1.5);
  return { x, h, hit, tilt: p ? -smooth(p / .3) : .9 * smooth((1 - k) / .55) * (1 - hit), y: ground(x) - h };
}
/* рисуется поверх Сурта, но позади рыцаря: вызывается из рисунка владыки, где ноль холста — его ступни */
function foalFront(e) {
  const a = LAND.runtime?.runFoal; if (!a || a.f !== e || a.t < .5 || !G.inBoss) return; const q = foalFlight(a), t = a.t;
  const A = foalArt({ k: .94, t: G.ft, ph: t * 2.9 * TAU, v: 157, beat: t * 2.5 * TAU - 1.9, wings: true, pose(p) { const h = q.hit, c = q.tilt; p.cy += c * 8 - h * 7; p.py += -c * 6 + h * 3; p.na -= c * 6 + h * 8; for (const [n, x, y, f] of [['f1', 17, -25, .1], ['f2', 12, -18, .35], ['h1', -12, -4, .7], ['h2', -7, -8, .9]]) { p[n + 'x'] = lerp(p[n + 'x'], x, h); p[n + 'y'] = lerp(p[n + 'y'], y, h); p[n + 'p'] = lerp(p[n + 'p'], f, h); } } });
  g.save(); g.scale(e.face < 0 ? -1 : 1, 1); g.translate(rn(q.x - e.x), rn(q.y - e.y)); g.scale(a.d, 1); g.drawImage(A.cv, -A.ox, -A.oy); g.restore(); addLight(q.x, q.y - 42, 124, '#8fd8f0', .8, .26);
}
/* искры остаются в воздухе там, где он пролетел */
function foalTrail(a, dt) {
  if (a.t < .5 || a.t > 2.86) return; const q = foalFlight(a), d = a.d, n = Math.floor(a.t * 2.5); if (a.flap !== n) { a.flap = n; snd('capeSnap', q.x, .7); }
  if (Math.random() < dt * (G.calm ? 16 : 74)) part(q.x - d * rnd(18, 52), q.y - rnd(18, 48), -d * rnd(10, 60), rnd(-16, 18), rnd(.35, .95), hex(pick(['#86d0e6', '#e4f9ff', '#3a92b4', '#ffc76a'])), { g: 26, drag: 1.5, floor: false, glow: true });
}
