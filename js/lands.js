'use strict';
/* Земли. У каждой свой рельеф, свой рисунок, свои звери и двери. Весь остальной код видит только ту, где сейчас герой:
   при переходе общие таблицы наполняются заново на том же самом месте, а прежние ждут в запасе. */

/* ---------- из чего состоит земля ---------- */
const TABLES = { HPTS, WALLS, LADDERS, ROOMS, LEDGES, LEDGES0, PITS, TREES, BUSHES, RUNES, CANDLES, TUFTS, RAVENS, FORE, MISTS, GLOWS, AIR, PUDDLES, DRIPS, FLIES, WISPS, SHAFTS, CRYPT, CHESTS, FINDS, SECRETS, PLACES, PROPART, RATS, BEACONS, SIGNS, NPCS };
/* то, что бывает только в одном месте. В чужой земле оно стоит далеко за краем карты */
const AWAY = -9e4, THINGS = { STAIRS: [STAIRS, ['x0', 'x1', 'h0', 'h1', 'n', 'w']], BRIDGE: [BRIDGE, ['x0', 'x1']], ARENA: [ARENA, ['x0', 'x1']], GATE: [GATE, ['x']], DRAIN: [DRAIN, ['x']], BELT: [BELT, ['x0', 'x1']], HOUND: [HOUND, ['x']], STAG: [STAG, ['x0', 'max']], PASS: [PASS, ['x0', 'x1', 'eye', 'ox', 'oy', 'mid']] };
const NUMS = {
  LEVEL_W: v => v === undefined ? LEVEL_W : LEVEL_W = v, SILL: v => v === undefined ? SILL : SILL = v, FOGX: v => v === undefined ? FOGX : FOGX = v, MIMICX: v => v === undefined ? MIMICX : MIMICX = v,
  WORLD_UP: v => v === undefined ? WORLD_UP : WORLD_UP = v, FRONT_UP: v => v === undefined ? FRONT_UP : FRONT_UP = v, FRONT_H: v => v === undefined ? FRONT_H : FRONT_H = v,
  DEEP: v => v === undefined ? DEEP : DEEP = v, surfaceAt: v => v === undefined ? surfaceAt : surfaceAt = v, gateFar: v => v === undefined ? gateFar : gateFar = v, gateNear: v => v === undefined ? gateNear : gateNear = v,
};
const refill = (a, l) => { a.length = 0; for (const q of l) a.push(q); };

/* ---------- старый тракт: каким был, таким и остался ---------- */
const WOODFALL = [hex('#6a5a24'), hex('#7a6a30'), hex('#4d6a26')], ASHFALL = [hex('#8a8478')], NONE = () => false;
/* доля хода камеры и сдвиг вниз для четырёх далей: горы, холмы, лес */
const LAYS = [[.06, 20], [.12, 15], [.3, 10], [.6, 6]];
const LANDS = {
  road: {
    lays: LAYS,
    id: 'road', name: 'Старый тракт', title: 'СТАРЫЙ ТРАКТ', music: 'calm', spawn: roadFoes, water: [1430, 1790], hush: x => x > 2480 ? .5 : 1,
    dusk: x => smooth((x - 1650) / 850), rays: [300, 720, 1120, 1560], dark: x => smooth((x - 1120) / 120), sun: [.78, 1900],
    fall: x => x < 1100 && x > 40 ? WOODFALL : x > 2300 ? ASHFALL : null, gold: x => x > 150 && x < 640 || x > 960 && x < 1190, dust: x => x > 1840 && x < 2480,
    marks: [{ x: 1800, k: 'col', s: 'КОЛОННАДА', but: 1 }], tip: x => x > 690 && x < 800, exits: [],
  },
};
let LAND = LANDS.road;
for (const l of [CHESTS, FINDS, SECRETS]) for (const q of l) LOOTIDS.push(q.id);
/* новая земля: def.tables — таблицы, def.things — единственные в своём роде вещи, def.nums — числа, def.build рисует слои */
function addLand(def) {
  LANDS[def.id] = { lays: LAYS, water: null, hush: () => 1, dusk: () => 0, rays: [], dark: () => 0, sun: [.78, 1900], fall: () => null, gold: NONE, dust: NONE, marks: [], tip: NONE, exits: [], spawn: () => [], music: 'calm', ...def };
  for (const k of ['CHESTS', 'FINDS', 'SECRETS']) for (const q of def.tables[k] || []) LOOTIDS.push(q.id); for (const f of def.fires || []) FIRES.push({ ...f, land: def.id });
}

/* ---------- запас и смена ---------- */
const STORE = {}; let visits = 0;
function stash() {
  STORE[LAND.id] = { n: ++visits, W, t: Object.fromEntries(Object.entries(TABLES).map(([k, a]) => [k, a.slice()])), o: Object.fromEntries(Object.entries(THINGS).map(([k, [o, f]]) => [k, f.map(q => o[q])])), v: Object.fromEntries(Object.entries(NUMS).map(([k, f]) => [k, f()])),
    live: { rests: G.rests, foes: G.foes, props: G.props, chests: G.chests, loot: G.loot, traps: G.traps, posts: G.posts, bits: G.bits.filter(q => q.still), patches: [], ledges: LEDGES.slice(), cradle: { ...CRADLE } } };
}
function unstash(s) {
  for (const k in TABLES) refill(TABLES[k], s.t[k]); for (const k in THINGS) { const [o, f] = THINGS[k]; f.forEach((q, i) => { o[q] = s.o[k][i]; }); } for (const k in NUMS) NUMS[k](s.v[k]); W = s.W;
}
/* рисует землю с нуля. tick(доля) зовётся между слоями, чтобы экран не замирал */
async function bakeLand(D, tick) {
  for (const k in TABLES) refill(TABLES[k], []); for (const k in THINGS) { const [o, f] = THINGS[k]; for (const q of f) o[q] = AWAY; } refill(TUFTS, [[], []]);
  Object.assign(NUMSET, { LEVEL_W: 3000, SILL: AWAY, FOGX: 9e4, MIMICX: AWAY, WORLD_UP: 540, FRONT_UP: 70, FRONT_H: 330, DEEP: false, surfaceAt: () => 'grass', gateFar: null, gateNear: null }, D.nums); for (const k in NUMS) NUMS[k](NUMSET[k]);
  const T = typeof D.tables === 'function' ? D.tables() : D.tables; for (const k in T) refill(TABLES[k], T[k]); refill(LEDGES0, LEDGES); for (const k in D.things || {}) Object.assign(THINGS[k][0], D.things[k]);
  for (const k of AIR) if (typeof k.mul === 'string') for (const q of ['mul', 'low', 'sun']) k[q] = hex(k[q]);
  RAVENS.forEach((r, i) => { if (Array.isArray(r)) RAVENS[i] = { x0: r[0], h: r[1], i, x: r[0], y: 0, y0: 0, s: 'sit', t: i, face: i & 1 ? 1 : -1 }; }); RATS.forEach((x, i) => { if (typeof x === 'number') RATS[i] = newRat(x, i); else if (Array.isArray(x)) RATS[i] = Object.assign(newRat(x[0], i), { on: x[1] }); }); for (const n of NPCS) n.y = gOf(n);
  await tick(.03); W = await D.build(tick); W.solid = null; buildTrees(); await tick(.94); if (D.sow) sow(D.sow, D.seed || 77); buildRavens(); buildProps(); if (D.after) D.after(); await tick(1);
}
const NUMSET = {};
/* переход: чужое убирается в запас, нужное достаётся или рисуется. fresh — враги и вещи заново */
async function enterLand(id, fresh) {
  if (LAND.id !== id) {
    stash(); const D = LANDS[id], have = STORE[id]; G.travel = { id, k: 0, t: 0 };
    try {
      LAND = D; $('acts').classList.toggle('north',!!LAND.north); if (have) unstash(have); else await bakeLand(D, async k => { G.travel.k = k; await new Promise(r => setTimeout(r, 0)); });
    } finally { G.travel = null; }
    /* в памяти — не больше трёх земель: остальные нарисуются снова */
    const old = Object.keys(STORE).filter(k => k !== id && k !== 'road').sort((a, b) => STORE[b].n - STORE[a].n); for (const k of old.slice(2)) delete STORE[k];
    clearScene(); air = DEEP ? roomAir(9) : airAt(G.cam.x); _title = null; LBASE.key = ''; G.passK = G.bossDead ? 0 : 1; if (G.stain && G.stain.land === id) G.stain = footing(G.stain);
    const L = have && have.live; if (!fresh && !LAND.north && L && L.rests === G.rests && L.foes.length + L.props.length) { Object.assign(G, { foes: L.foes, props: L.props, chests: L.chests, loot: L.loot, bits: L.bits, traps: L.traps || [], posts: L.posts || [] }); refill(LEDGES, L.ledges); Object.assign(CRADLE, L.cradle); resetLife(); } else { const n = G.rests; spawnFoes(); G.rests = n; }
  } else if (fresh) spawnFoes();
}
function clearScene() { if(G.orbs.length){ G.embers+=G.orbs.reduce((n,q)=>n+q.n,0);G.shown=G.embers; } DAWNS.length = 0; for (const q of FLOES) q.p.ice = false; FLOES.length = 0; WEBF.length = 0; for (const q of RICKS) q.t = 0; clearEl(P); Object.assign(G, { signs: [], parts: [], orbs: [], waves: [], bits: [], spots: [], shots: [], rocks: [], floats: [], glints: [], bursts: [], rings: [], cuts: [], lamps: [], bombs: [], patches: [], flames: [], hurls: [], graves: [], brands: [], read: null, lesson: null, tip: null, inBoss: false, heart: null }); P.burn = P.burn || 0; P.held = null; G.traps = []; G.posts = []; }

/* где стоять камере, когда герой только что появился */
const camAt = x => clamp(LAND.eyeX ? LAND.eyeX(x) : x, V.w / 2, LEVEL_W - V.w / 2);
/* ---------- путь ---------- */
/* герой уходит в темноту и выходит из неё уже в другом месте */
function travel(id, land, fresh) {
  if (G.trans) return; P.inv = 99; P.vx = 0; AU.music(null);
  trans(async () => { await enterLand(id, fresh); P.air = false; P.vy = P.lag = 0; P.skip = null; P.spiked = null; P.brink = 0; land(); P.inv = 1; P.safe = P.x; if (P.cape) P.cape.on = P.plume.on = false; G.cam.x = camAt(P.x); G.cam.h = P.camH = DEEP ? -P.y : heightAt(P.x); AU.music(LAND.music); saveGame(); }, null, .55);
}
/* go — куда герой уходит за край кадра, пока темнеет; walk — сколько шагов делает, выйдя на новом месте */
function takeExit(e) {
  if (e.when && !e.when()) { snd('no'); FX.text(P.x, P.y - 60, e.shut, C.ember[3]); return; }
  const go = () => travel(e.to, () => {
    // Обратный ход по нижнему ярусу может привести к живому владыке.
    // Высаживаем у последнего огня снаружи, пока стоит завеса.
    const porch=e.north&&LAND.north&&!G.bossDead&&NORTH[LAND.id]?.lord&&e.at>FOGX-30
      ?northFires(LAND.id).filter(f=>f.x<FOGX-52).at(-1):null;
    // Как после привала, останавливаемся со свободной стороны очага.
    // Сам огонь, запас фляг и точку возрождения при этом не меняем.
    const walk=porch?8:e.walk||24;
    P.x=porch?porch.x+SEAT-(e.face||1)*walk:e.at;
    const up=porch?porch.h:e.up;
    P.y=up!==undefined?-up:ground(Math.max(0,P.x)); P.face = e.face || 1; G.banner = { s: LAND.title, short: LAND.short, c: 'area', t: 0, dur: 3 }; e.then?.(); strollTo(P.x + P.face * walk, () => pSet('move')); });
  if (e.go !== undefined) { strollTo(e.go, () => { }); go(); } else strollTo(e.x, () => { P.face = e.back || P.face; if (e.depart) e.depart(go); else { e.step?.(); go(); } });
}
const exitAt = () => LAND.exits.find(e => Math.abs(P.x - e.x) < (e.r || 24) && level(e.h ? -e.h : ground(e.x)) && (e.shut || !(e.when && !e.when())));
/* от очага к очагу */
function warp(i) { G.lastFire = i; setMode('play'); travel(FIRES[i].land, () => { atFire(i); pSet('wake'); G.banner = { s: FIRES[i].banner || LAND.title, c: 'area', t: 0, dur: 3 }; }, true); }

/* ---------- экран, пока земля рисуется ---------- */
function drawTravel(dt) {
  const q = G.travel, D = LANDS[q.id]; q.t += dt; g.setTransform(V.q, 0, 0, V.q, 0, 0); g.fillStyle = '#050604'; g.fillRect(0, 0, V.w, V.h); if (q.t < .12) return; const k = smooth((q.t - .12) * 3); g.globalAlpha = k;
  const c = runeFit(D.title, V.w - 40, V.land ? 4 : 3, 'title'), x = Math.round((V.w - c.width) / 2), y = Math.round(V.h * .42 - c.height / 2); g.drawImage(c, x, y); if (D.sub) drawText(g, D.sub, V.w >> 1, y + c.height + 12, '#9a9b86', .5);
  const w = Math.min(150, V.w - 80), bx = (V.w - w) >> 1, by = Math.round(V.h * .42) + (c.height >> 1) + 34; g.fillStyle = '#23241c'; g.fillRect(bx, by, w, 2); q.s = (q.s || 0) + (q.k - (q.s || 0)) * .2; g.fillStyle = '#c98a3a'; g.fillRect(bx, by, Math.round(w * q.s), 2); g.globalAlpha = 1;
}
