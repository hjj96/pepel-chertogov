'use strict';
/* Тропы между землями. Герой не пропадает у стрелки: по гати он сходит вниз, навстречу зрителю, а с моста спускается
   по верёвочной лестнице. Обратно — тем же путём: снизу вверх. */

/* ---------- гать вниз по ручью: Чёрный бор — Топь ---------- */
const GATX = 1590, GATD = 48, WAY = { s: '', t: 0, d: 0, n: 0 };
const gatMid = d => GATX - 2 + d * .48 + Math.sin(d / 22) * 3.1, gatHalf = d => 14 + d * .24, gatTilt = d => lerp(-.135, .025, clamp(d / 54, 0, 1));
const GATC = ramp('#17140f #282219 #40372a #5c5040 #7a6c54 #9a8a6c #b9a985 #d3c5a0');
/* брёвна лежат поперёк тропы вплотную, к зрителю толще. Между ними земля, на них мох */
function brookGat(f, FY) {
  const y0 = FY(GATX), top = d => y0 + d, at = (x, d) => Math.round(top(d) + (x - gatMid(d)) * gatTilt(d)), S = HUE.soil;
  for (let d = 0; top(d) < f.h; d++) { const m = gatMid(d), h = gatHalf(d) + 4 + vnoise(d / 5, 1, 1201) * 4, h2 = gatHalf(d) + 4 + vnoise(d / 6, 2, 1202) * 5; for (let x = Math.round(m - h); x <= m + h2; x++) { const y = at(x, d); if (f.get(x, y) || d > 3) f.set(x, y, sink(S[clamp(1 + (vnoise(x / 6, d / 2.4, 1203) > .6 ? 1 : 0), 0, S.length - 1)], d, 34, 80)); } }
  let d = 2, i = 0; const L = []; while (top(d) < f.h) { const th = 3.4 + d * .05; L.push([d, th, i++]); d += th + .5 + hash2(i, 3, 1204) * .7; }
  for (const [d, th, i] of L) {
    const R = rng(1210 + i * 7), m = gatMid(d), h = gatHalf(d), a = Math.round(m - h - R.range(0, 4)), z = Math.round(m + h + R.range(0, 4)), T = Math.round(th), tone = R.int(-1, 1), moss = R() < .42 ? R.range(a, z) : null, crack = R() < .5;
    for (let x = a; x <= z; x++) { const y = at(x, d), end = x - a < 2 || z - x < 2; for (let j = 0; j < T; j++) { const v = j / Math.max(1, T - 1), n = vnoise(x / 7, j / 1.6, 1220 + i); let c = GATC[clamp(Math.round(5.4 - v * 4) + tone + (n > .7 ? 1 : n < .25 ? -1 : 0) + (end ? 1 : 0), 0, 7)]; if (moss !== null && Math.abs(x - moss) < 5 + n * 5 && j < T * .7) c = WOODS.moss[clamp(4 - Math.round(v * 3), 0, 6)]; f.set(x, y + j, sink(c, d + j, 34, 80)); } f.set(x, y + T, sink(GATC[0], d, 34, 80)); }
    if (crack) { const x = Math.round(lerp(a, z, R.range(.2, .7))); for (let q = 0; q < 7; q++) f.set(x + q, at(x + q, d) + (T >> 1), sink(GATC[1], d, 34, 80)); }
  }
  /* дёрн по краям наползает на брёвна */
  for (let d = 0; top(d) < f.h; d += 2) for (const s of [-1, 1]) { const m = gatMid(d) + s * (gatHalf(d) + 3), n = vnoise(d / 7, s, 1230); if (n < .42) continue; for (let q = 0; q < 5; q++) { const x = Math.round(m + (hash2(d, q, 1231 + s) - .5) * 7), l = 2 + hash2(d, q, 1232) * 4; for (let j = 0; j < l; j++) f.set(x, at(x, d) - j + 2, sink(WOODS.moss[clamp(2 + j, 0, 5)], d, 34, 80)); } }
  brookRail(f,y0,-1);brookRail(f,y0,1);
}
/* Оба края гати в одной сетке с торцами брёвен. Высокие стойки
   оказываются за путником и стрелкой, башмаки и канат перед ними. */
function brookPier(d, side) {
  const x = rn(gatMid(d) + side * (gatHalf(d) + 1));
  return {x, y:rn(d + (x-gatMid(d))*gatTilt(d)), hook:x+side*14, top:-70+side*2};
}
function brookHead(b, Y) {
  const base=Y(GATX), w=HUE.wood, m=HUE.iron;
  for (const side of [-1,1]) {
    const {x,y,hook,top}=brookPier(1,side), v=base+top;
    b.rect(x-3,v-4,6,y-top+5,w[0]);
    b.rect(x-2,v-3,4,y-top+4,w[3]);b.rect(x-2,v-3,1,y-top+3,w[5]);
    b.line(x,v+12,x+side*9,v-2,w[0],4);b.line(x,v+11,x+side*9,v-2,w[4],2);
    b.line(x-side*3,v-2,hook+side*2,v-2,w[1],5);
    b.line(x-side*3,v-3,hook+side*2,v-3,w[4],2);
    b.line(x-side*3,v-4,hook+side*2,v-4,w[6]);
    for (const u of [x,hook]) {
      b.rect(u-2,v-5,5,6,m[1]);b.rect(u-1,v-5,3,5,m[3]);
      b.rect(u-1,v-4,2,2,m[1]);b.rect(u-1,v-4,2,1,m[5]);
    }
    b.rect(x-3,v+8,6,3,m[1]);b.rect(x-3,v+8,6,1,m[4]);
  }
}
function brookLamps(X,Y,w) {
  if(!onScreen(X(GATX),w,100))return;
  const base=-rn(heightAt(GATX));
  for (const side of [-1,1]) {
    const {hook,top}=brookPier(1,side), y=base+top;
    const a=G.calm?0:.065*Math.sin(G.t*1.6+side)+.018*Math.sin(G.t*2.7-side);
    g.save();g.translate(X(hook)+.5,Y(y)+.5);g.rotate(a);
    g.drawImage(lanternArt(),-7.5,-.5);g.restore();
    addLight(hook-12*Math.sin(a),y+12*Math.cos(a),58,'#ffb155',.8+.08*Math.sin(G.t*6+side),.35);
  }
}
function brookRail(b,base,side) {
  let prev;
  for (const d of [1,26,57,94,124]) {
    const p=brookPier(d,side),x=p.x,y=base+p.y,z=y-18-rn(d*.16);
    const shade=(d+z-base)*.5, c=k=>sink(GATC[k],shade,34,80), m=k=>sink(HUE.iron[k],d,34,80);
    if(prev){
      const n=2*Math.max(z-prev.z,Math.abs(x-prev.x));
      for(let j=0;j<=n;j++){
        const t=j/n,u=rn(lerp(prev.x,x,t)),v=rn(lerp(prev.z,z,t)+Math.sin(t*Math.PI)*(5+d*.024));
        const depth=lerp(prev.shade,shade,t);
        b.rect(u-1,v,3,3,sink(GATC[0],depth,34,80));
        b.rect(u-1,v,2,1,sink(GATC[5],depth,34,80));
      }
    }
    b.rect(x-3,z-3,6,y-z+5,c(0));b.rect(x-2,z-2,4,y-z+3,c(3));
    b.rect(x-2,z-2,1,y-z+2,c(6));b.rect(x+1,z-1,2,y-z+2,c(2));
    for (const j of [-2,1,3]) b.line(x-3,z+j,x+3,z+j-1,c(j<0?7:5));
    b.rect(x-4,y-5,8,7,m(0));b.rect(x-3,y-4,6,5,m(2));
    b.rect(x-3,y-4,6,1,m(4));b.rect(x-2,y-2,4,2,m(1));b.rect(x-1,y-2,2,1,m(5));
    prev={x,z,shade};
  }
}
/* морда лягушки: два глаза на макушке и рот до ушей */
const FROG = Buf.art(['..###.....###..', '.#ooo#...#ooo#.', '.#o#o#####o#o#.', '.#ooo#ooo#ooo#.', '#o###ooooo###o#', '#ooo#ooooo#ooo#', '#ooooooooooooo#', '#o#ooooooooo#o#', '.#o#########o#.', '..##ooooooo##..', '....#######....'], { '#': hex('#23170c'), o: hex('#5a3f22') });
/* указатель: кривой столбик, доска стрелой смотрит вниз по тропе, на ней выжжена лягушка */
function frogPost(b, x, base) {
  const w = HUE.wood, H = 48, lean = y => Math.round((base - y) * .07), top = base - H; for (let y = top; y <= base + 1; y++) for (let i = 0; i < 4; i++) b.set(x - 2 + i + lean(y), y, w[clamp((i < 1 ? 2 : i > 2 ? 3 : 5) - (y < top + 1 ? -2 : 0) - (vnoise(i, y / 5, 1241) > .68 ? 1 : 0), 0, 7)]);
  const X = x + lean(top + 14), Y = top + 13, dy = u => Math.round(u * .24), edge = u => u < -13 ? (Math.abs(u + 17) < 3 ? 6 : 8) : u > 13 ? 9 - (u - 13) : 9, put = (u, v, c) => b.set(X + u, Y + dy(u) + v, c);
  for (let u = -17; u <= 22; u++) { const e = Math.round(edge(u)); for (let v = -e; v <= e; v++) put(u, v, w[clamp(4 + (vnoise(u / 9, v / 2.2, 1242) > .56 ? 1 : 0) + (v < 2 - e ? 2 : 0) - (v > e - 2 ? 2 : 0) - (u === -17 ? 1 : 0), 0, 7)]); }
  for (let v = 0; v < FROG.h; v++) for (let u = 0; u < FROG.w; u++) { const c = FROG.get(u, v); if (c) put(u - 9, v - 5, c); } for (const v of [-7, 6]) { put(-13, v, HUE.iron[4]); put(-12, v, HUE.iron[2]); put(10, v, HUE.iron[4]); put(11, v, HUE.iron[2]); }
  for (let i = -6; i < 7; i++) { const h = Math.round(vnoise((x + i) / 3, 4, 1243) * 5) - Math.abs(i) * .5; for (let j = 0; j < h; j++) b.set(x + i, base - j, WOODS.moss[clamp(3 + j, 0, 6)]); }
}
/* dir 1 — вниз, навстречу зрителю; −1 — снизу вверх, на тропу */
function gatGo(dir) { WAY.s = dir > 0 ? 'down' : 'up'; WAY.t = 0; P.vx = 0; P.inv = 2; P.face = dir; P.x = gatMid(dir > 0 ? 0 : GATD); pSet('ride'); }
function gatRide(dt) {
  WAY.t += dt; const u = clamp(WAY.t / 1.15, 0, 1), dn = WAY.s === 'down', d = (dn ? u : 1 - u) * GATD, x = gatMid(d), sp = Math.abs(x - P.x); P.vx = u < 1 ? (dn ? 42 : -42) : 0; if (u < 1) P.ph += (sp * 1.5 + dt * 12) * TAU / cycOf(42); P.x = x; P.y = ground(x); P.lag = d + ground(GATX) - ground(x); if ((WAY.n -= dt) < 0) { WAY.n = .3; snd('tapWood', P.x, .3); }
  if (dn && u>=1 && WAY.arrive) { const go=WAY.arrive; WAY.arrive=null; go(); }
  if (u >= 1 && !dn) { P.lag = 0; P.vx = 0; WAY.s = ''; P.safe = P.x; pSet('move'); }
}
function gatPose() { const p = pose({ ln: 1, ax: 8, ay: 10, ab: 5, wa: -40, bx: 8, by: 9, sf: .55 }), H = arm().hold; if (H) Object.assign(p, H.run); return gait(p, P.ph, 42, 1, H ? { sa: 1.6, sb: 3, wa: 2 } : { sa: 2, sb: 3, wa: 5 }) || p; }
/* на тропе и на лестнице герой ближе к нам, чем кромка земли: его рисуют ещё раз, поверх неё */
function overWay(X, Y, show) { if (P.state !== 'ride' || !WAY.s) return; if (WAY.s !== 'rope') { g.globalAlpha = .34; g.fillStyle = '#0a0b07'; const x = X(P.x), y = Y(P.y) + Math.round(P.lag); g.fillRect(x - 10, y - 1, 20, 2); g.fillRect(x - 7, y + 1, 14, 1); g.globalAlpha = 1; } show(P); }

/* ---------- верёвочная лестница под мостом: Старый тракт — Хольм ---------- */
/* на мосту она свисает с кромки, на острове — спускается вдоль быка из темноты. Пока Хольм не пройден, по ней сходят на берег, к омуту */
const ROPEX = 1700, ROPEH = 100, ropeOn = () => !!(G.won.bog || G.won.holm), ROPES = { road: { x: ROPEX, h: ROPEH, top: true }, holm: { x: 4062, h: 300 } };
const ropeLad = () => made('ropelad', () => {
  const b = new Buf(24, ROPEH + 6), r = ramp('#33291a #5a482c #8a7147 #b89c68 #dcc592'), w = PLANKC; for (const s of [5, 17]) for (let y = 0; y < ROPEH + 4; y++) { b.set(s, y, r[(y + s) % 4 < 2 ? 3 : 2]); b.set(s + 1, y, r[(y + s) % 4 < 2 ? 1 : 2]); }
  for (let y = ROPEH - RUNG, i = 0; y > 4; y -= RUNG, i++) { const o = i % 3 === 1 ? 1 : 0; b.rect(2 + o, y, 20 - o, 3, w[4]); b.rect(2 + o, y, 20 - o, 1, w[6]); b.rect(2 + o, y + 2, 20 - o, 1, w[2]); b.rect(1 + o, y, 1, 3, w[7]); for (const s of [4, 16]) b.rect(s, y - 1, 4, 5, r[2]), b.rect(s, y, 4, 1, r[4]), b.rect(s, y + 3, 4, 1, r[1]); } return b.outline(rgb(12, 10, 8, 170)).canvas();
});
const ropeSway = j => Math.sin(G.t * 1.15 - j * .012) * j * .02 + (WAY.s === 'rope' ? Math.sin(G.t * 6.2 - j * .03) * j * .008 : 0);
function drawBridgeRope(X, Y, w) {
  const x = X(ROPEX), y = Y(ground(ROPEX)); if (x < -30 || x > w + 30) return; const cv = ropeLad(); for (let j = 0; j < ROPEH + 6; j += 3) g.drawImage(cv, 0, j, 24, 3, x - 12 + Math.round(ropeSway(j)), y + j, 24, 3);
  /* две скобы в кладке, верёвка обмотана вокруг */ for (const s of [-6, 6]) { g.fillStyle = '#15171a'; g.fillRect(x + s - 3, y - 1, 7, 5); g.fillStyle = '#6d757a'; g.fillRect(x + s - 2, y, 5, 3); g.fillStyle = '#a9b2b4'; g.fillRect(x + s - 2, y, 5, 1); g.fillStyle = '#b89c68'; g.fillRect(x + s - 1, y + 1, 3, 4); g.fillStyle = '#5a482c'; g.fillRect(x + s - 1, y + 3, 3, 1); }
}
/* та же лестница, увиденная снизу: уходит вверх вдоль камня и теряется в темноте. Низ лежит на земле, поэтому качается слабее */
const pierSway = h => (Math.sin(G.t * 1.05 - h * .01) * .012 + (WAY.s === 'rope' ? Math.sin(G.t * 6.2 - h * .03) * .01 : 0)) * Math.min(h, 160);
function drawPierRope(X, Y, w) {
  const r = ROPES.holm, x = X(r.x), y0 = Y(ground(r.x)); if (x < -30 || x > w + 30) return; const cv = made('pierlad', () => { const s = ropeLad(), c = document.createElement('canvas'); c.width = s.width; c.height = s.height; const q = c.getContext('2d'); q.drawImage(s, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(26,16,13,.42)'; q.fillRect(0, 0, c.width, c.height); return c; }), P0 = RUNG * 6, top = ROPEH - P0; g.save();
  for (let h = 0; h < Math.min(y0 + 20, 460); h += 3) { g.globalAlpha = 1 - clamp((h - 90) / 260, 0, 1) * .72; const j = top + (P0 - 3 - h % P0); g.drawImage(cv, 0, j, 24, 3, x - 12 + Math.round(pierSway(h)), y0 - 3 - h, 24, 3); }
  g.restore(); /* лишний конец лежит кольцом на земле */ g.fillStyle = '#5a482c'; g.fillRect(x + 9, y0 - 2, 13, 3); g.fillStyle = '#b89c68'; g.fillRect(x + 10, y0 - 3, 11, 1); g.fillRect(x + 8, y0 - 2, 2, 1); g.fillStyle = '#33291a'; g.fillRect(x + 12, y0 - 1, 7, 1);
}
function ropeGo(dir) { const r = WAY.r = ROPES[LAND.id], h = heightAt(r.x), h0 = r.top ? h - r.h : h; P.lad = { l: { x: r.x, h0, h1: h0 + r.h, k: 'rope' }, d: dir, c: r.top ? dir < 0 ? r.h : 34 : dir < 0 ? 78 : 0, v: 0, x: r.x }; WAY.s = 'rope'; WAY.d = dir; P.vx = 0; P.inv = 3; P.face = 1; P.x = r.x; P.y = -(h0 + P.lad.c); pSet('ride'); snd('creak', r.x, .6); }
function ropeRide(dt) {
  const q = P.lad, r = WAY.r, c0 = q.c; q.c = clamp(q.c + WAY.d * 64 * dt, 0, r.h); if (Math.floor(c0 / RUNG) !== Math.floor(q.c / RUNG)) snd('tapWood', r.x, rnd(.35, .6)); P.vx = 0; P.x = r.x + (r.top ? ropeSway(r.h - q.c) : pierSway(q.c)); P.y = -(q.l.h0 + q.c);
  if (r.top ? WAY.d > 0 && q.c >= r.h : WAY.d < 0 && q.c <= 0) { P.x = r.x; P.y = ground(r.x); P.lad = null; WAY.s = ''; P.safe = P.x; pSet('move'); }
}

/* ---------- всё это — к землям ---------- */
{
  const F = LANDS.forest, R = LANDS.road, B = LANDS.bog, after = (L, k, fn) => { const was = L[k]; L[k] = (...a) => { was?.(...a); fn(...a); }; };
  after(F, 'back', brookLamps);
  after(F, 'front', (X, Y, w, dt, SX, SY, show) => overWay(X,Y,show)); F.ride = gatRide; F.ridePose = gatPose; { const was = F.sow; F.sow = (r, put, free) => was(r, put, x => free(x) && !(x > GATX - 18 && x < GATX + 34)); }
  F.exits.push({ x: GATX, r: 21, s: 'Спуститься к Топи', to: 'bog', at: -14, walk: 72, back: 1, face: 1, depart: go => { gatGo(1); WAY.arrive=go; } });
  F.tables.SIGNS.push({ x: GATX - 20, h: 66, s: 'Ниже по ручью — Топь. Увидишь фонарь — не ходи за ним.' });
  after(R, 'front', (X, Y, w, dt, SX, SY, show) => { if (ropeOn()) { drawBridgeRope(X, Y, w); overWay(X, Y, show); } }); R.ride = ropeRide; R.ridePose = ladderPose; R.abyss = x => WAY.s === 'rope' && P.state === 'ride' && Math.abs(x - ROPEX) < 60; /* под мостом плащу и гребню не во что упереться */
  const down = () => !!G.won.holm; R.exits.push({ x: ROPEX, r: 11, get s() { return down() ? 'Спуститься на Хольм' : 'Спуститься к реке'; }, get to() { return down() ? 'holm' : 'bog'; }, get at() { return down() ? ROPES.holm.x : 3702; }, get walk() { return down() ? .5 : 30; }, face: -1, when: ropeOn, step: () => ropeGo(-1), then: () => { if (LAND.id === 'holm') later(.02, () => ropeGo(-1)); } });
  B.hi = 3716; B.exits.push({ x: 42, r: 22, s: 'Вернуться в бор', to: 'forest', at: GATX, go: -26, walk: .5, face: -1, then: () => { roomy(GATX); later(.02, () => gatGo(-1)); } },
    { x: 3696, r: 24, s: 'Берегом на Хольм', to: 'holm', at: 664, go: 3796, walk: 40, face: 1, when: () => G.bossDead && !G.inBoss });
}
YULF.say.push('Ручей уходит в Топь. Кто пошёл туда на огонёк, тот ходит до сих пор.');
