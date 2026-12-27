'use strict';
/* Земля «Топь»: рельеф, кто где стоит, что где лежит и куда отсюда идут. Всё остальное о ней — в bog.js, feast.js, fen.js, lure.js, helga.js и nokk.js. */

/* ---------- земля ---------- */
const BOGWALKS = [{ id: 'g1', x0: 292, x1: 452, h: 12 }, { id: 'g2', x0: 492, x1: 646, h: 13 }, { id: 'rA', x0: 2050, x1: 2138, h: 11, h1: 44 }, { id: 'hut', x0: 2132, x1: 2450, h: 44 }, { id: 'rB', x0: 2446, x1: 2516, h: 44, h1: 13 }, { id: 'g3', x0: 2512, x1: 2614, h: 12 }, { id: 'g4', x0: 2738, x1: 2852, h: 12 }];
Bog.prototype.swims = true;
const BOGSIGNS = [
  { x: 268, h: 40, s: 'Дальше Топь. Держись воды, она по щиколотку. А где зелено и сухо — там дна нет.' },
  { x: 896, h: 34, cold: 1, s: 'Три бога смотрят в омут. Накорми их огнём, и покажут, куда смотрят.' },
  { x: 2604, h: 40, s: 'Настоящий огонь трещит. Ложный — молчит.' },
];
const BOGLOOT = {
  CHESTS: [{ id: 'bc1', x: 1118, h: 132, loot: 'heart' }, { id: 'bc2', x: 1636, h: FEAST.loft[2], loot: 'head:spect' }],
  FINDS: [{ id: 'bf1', x: 640, h: 13, loot: 'bile', n: 2 }, { id: 'bf2', x: 1268, h: 152, loot: 'cape:raven' }, { id: 'bf3', x: 1800, h: 0, loot: 'embers', n: 140 }, { id: 'bf4', x: 2850, h: 12, loot: 'cake', n: 2 }],
};
/* кто здесь ждёт. У избушки и на гатях перед ней — никого */
function bogFoes() {
  resetOmut(); return [...((G.taken.ang | 0) > 2 && !BAG.arms.includes('harpoon') ? [speared(484)] : []), new Bog(560), new Draugr(706), new Wail(872), new Corbie(962, { high: 92 }), new Bog(1846), new Wisp(1900), new Bog(2560), new Wail(2800), new Draugr(2908, { helm: 1 }), new Levy(2950), new Archer(2984), ...(G.bossDead ? [] : [new Nokk(SEATX, { prize: [['shield:moon', 1], ['wick', 1]] })])];
}
addLand({
  id: 'bog', name: 'Топь', title: 'ТОПЬ', music: 'calm', lays: [[.08, -30], [.17, -28], [.33, -26], [.6, -22]], water: [330, 3600], hush: () => .5,
  dusk: x => smooth((x - 2560) / 460), rays: [160, 700, 1240, 1900], dark: () => 0, sun: [.7, 3000], fall: x => x < 300 ? WOODFALL : null, gold: NONE, dust: NONE, tip: NONE,
  marks: [{ x: 786, k: 'gods', s: 'ТРИ БОГА' }, { x: 1570, k: 'hall', s: 'УТОНУВШИЙ ЧЕРТОГ', short: ['УТОНУВШИЙ', 'ЧЕРТОГ'] }, { x: 2620, k: 'firs', s: 'ГУЛКИЕ ЕЛИ' }],
  back: (X, Y, w, dt, SX, SY) => { bogBack(X, Y, w, dt, SX, SY); drawOmutBack(X, Y, w, SX, SY); }, mid: (X, Y, w, dt, SX, SY) => { bogMid(X, Y, w, dt, SX, SY); drawOmut(X, Y, w, dt, SX, SY); }, front: bogFront, upd: dt => { bogUpd(dt); updOmut(dt); }, lid: bogLid, ...MIREHOOKS,
  exits: [], spawn: bogFoes, prompt: () => nokkPrompt() || berryPrompt() || helgaPrompt() || wakePrompt() || namePrompt() || steedPrompt() || lurePrompt(), voices: wakeVoices, smite: (...a) => lureSmite(...a) + steedSmite(...a) + omutSmite(...a), ride: steedRide, ridePose: steedPose, over: steedOver, eyeX: tx => GODS.cam > 0 ? lerp(tx, 1005, smooth(GODS.cam) * (V.w < 340 ? .92 : .6)) : tx,
  fires: [{ x: 232, name: 'Край бора', banner: 'КРАЙ БОРА' }, { x: 2186, h: DECK, name: 'Избушка Хельги', banner: 'ИЗБУШКА ХЕЛЬГИ' }],
  nums: { LEVEL_W: BOGEND, FOGX: 3043, surfaceAt: () => 'grass' }, things: { ARENA: { x0: 3102, x1: 3592 }, PASS: { x0: 2996, x1: 3055, eye: -58, ox: 2966, oy: -184, mid: 3026 } },
  tables: {
    HPTS: [[0, 16], [230, 16], [322, -9], [624, -9], [676, 16], [910, 16], [962, -9], [990, -9], [1016, 3], [1290, 3], [1322, -9], [1836, -9], [1880, 10], [2050, 10], [2086, -9], [2628, -9], [2654, 8], [2724, 8], [2752, -9], [2940, -9], [2976, 6], [3060, 6], [3092, -4], [3592, -4], [3640, 16], [3740, 16]],
    PITS: [{ id: 'mA', x0: 1036, x1: 1080, deep: 60, mire: true }, { id: 'mB', x0: 1136, x1: 1232, deep: 60, mire: true }],
    LEDGES: [...setWalks(BOGWALKS), ...PADS.map(q => q.l), TOAD.l, { id: 'stumpB', x0: 1092, x1: 1136, h: 132, wood: true }, { id: 'nestB', x0: 1236, x1: 1300, h: 152, wood: true }, { id: 'roof', x0: 1330, x1: 1556, h: 130, wood: true, solid: true, at: feastRidge }, { id: 'roof2', x0: 1612, x1: 1812, h: 126, wood: true, solid: true, at: feastRidge }, { id: 'loft', x0: FEAST.loft[0], x1: FEAST.loft[1], h: FEAST.loft[2], wood: true }],
    AIR: [{ x: 40, mul: '#c6c6b2', low: '#8e9682', sun: '#20221a', rain: 0, dark: .42 }, { x: 320, mul: '#c0cbbf', low: '#86988f', sun: '#1a2019', rain: 0, dark: .5 }, { x: 800, mul: '#b5c3ba', low: '#798e86', sun: '#141b16', rain: 0, dark: .62 }, { x: 1100, mul: '#b9c7b3', low: '#7f927e', sun: '#171e14', rain: 0, dark: .56 }, { x: 1560, mul: '#b1c0ba', low: '#768884', sun: '#131a19', rain: 0, dark: .64 }, { x: 1960, mul: '#c0c8be', low: '#8a998e', sun: '#20261e', rain: 0, dark: .46 }, { x: 2300, mul: '#c3c2b1', low: '#8b907e', sun: '#1f1e15', rain: 0, dark: .58 }, { x: 2700, mul: '#98a9aa', low: '#65787c', sun: '#0c1314', rain: 0, dark: .88 }, { x: 2950, mul: '#b4a19a', low: '#786d6d', sun: '#1e1412', rain: 0, dark: .7 }, { x: 3140, mul: '#ccae95', low: '#8f776b', sun: '#2c1a10', rain: 0, dark: .58 }, { x: 3500, mul: '#d0b398', low: '#937d6f', sun: '#301d12', rain: 0, dark: .56 }],
    MISTS: [[240, 900, 2, 40, .5, -6, 90], [980, 1340, 2, 34, .5, 7, 60], [1800, 2140, 0, 44, .5, -7, 90], [2480, 3000, 4, 50, .56, 6, 90], [3090, 3600, 0, 40, .4, -5, 90]],
    SHAFTS: [[180, .7, 16, 'glade'], [700, .7, 16, 'glade'], [1240, .6, 4, 'glade'], [1600, .9, 10, 'glade'], [1960, .8, 10, 'glade'], [3180, .8, 0, 'dawn'], [3420, 1, 0, 'dawn'], [3580, .8, 0, 'dawn']],
    FORE: [[120, 'fern', 0], [548, 'reed', 0], [960, 'reed', 1], [1330, 'reed', 0], [1846, 'reed', 1], [2110, 'reed', 0], [2570, 'reed', 1], [2930, 'reed', 0], [3580, 'reed', 0]],
    RAVENS: [[884, 26], [1268, 162], [1990, 25], [2612, 72]],
    GLOWS: [], NPCS: [ANGLER, HELGA], SIGNS: BOGSIGNS, CHESTS: BOGLOOT.CHESTS, FINDS: BOGLOOT.FINDS, FLIES: Array.from({ length: 26 }, (_, i) => ({ x: i < 16 ? 2500 + hash2(i, 1, 35) * 520 : 420 + hash2(i, 1, 35) * 500, h: 8 + hash2(i, 2, 35) * 56, a: .4 + hash2(i, 3, 35) * .5, b: 1 + hash2(i, 4, 35), p: hash2(i, 5, 35) * 9, dx: 0, dy: 0 })),
  },
  sow(R, put, free) { for (let x = 6; x < LEVEL_W; x += R.range(5, 12)) if (free(x) && heightAt(x) > 1) put(0, x, x < 300 ? (R() < .3 ? 6 : R.int(0, 1)) : R() < .5 ? 5 : R() < .5 ? 7 : 10); for (let x = 9; x < LEVEL_W; x += R.range(14, 34)) if (free(x) && heightAt(x) > 1) put(1, x, R() < .2 && x < 300 ? 6 : 10); },
  build: buildBog,
});
