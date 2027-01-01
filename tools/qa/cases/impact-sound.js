// В jsdom нет звуковой карты. Записываем параметры штатных генераторов.
const ids = [...Object.keys(ARMS), 'bare', 'crossbow'];
const materials = ['flesh', 'armor', 'shield', 'bone', 'stone'];
const layers = [], outputs = [];
const ctx = { currentTime: 0, state: 'running', createWaveShaper: () => ({ connect() {} }) };
const old = { ctx: AU.ctx, on: AU.on, n: AU.n, o: AU.o, out: AU.out, steel: AU.steel };
const random = Math.random;
try {
  function record(type, layer) {
    const { f, f2, v, d, dl, offset } = layer;
    if (![f, f2, d, v].every(n => Number.isFinite(n) && n > 0) || !Number.isFinite(dl) ||
        type === 'noise' && !(offset >= 0 && offset < 1)) throw Error('Неверные параметры ' + type);
    layers.push([type, f, f2, v, d, dl]);
  }
  AU.ctx = ctx;
  AU.out = ({ pan }) => { const gain = { value: 0 }; outputs.push({ pan, gain }); return { gain }; };
  AU.o = q => record('tone', q);
  AU.n = q => record('noise', q);
  Math.random = () => { throw Error('Звук изменил ход боя'); };
  AU.on = false; steelSound();
  AU.on = true; ctx.state = 'suspended'; steelSound();
  ctx.state = 'running'; steelSound({ volume: 0 }); steelSound({ x: G.cam.x + 900 });
  check('беззвучные события не создают слоёв', !outputs.length && !layers.length);
  check('голоса всего арсенала', ids.every(id => STEEL_TIMBRES[id]));
  const sounds = new Set();
  for (const id of ids) for (const material of materials) {
    ctx.currentTime += 1;
    AU.steel = null; // одинаковая начальная высота, различие задают оружие и цель
    layers.length = 0;
    steelSound({ id, material });
    if (layers.length < 4 || layers.length > 30) throw Error(id + ' ' + material);
    sounds.add(JSON.stringify(layers));
  }
  check('разные звуки оружия и целей', sounds.size === ids.length * materials.length);
  function hit(params) {
    ctx.currentTime++;
    AU.steel = null; layers.length = 0;
    steelSound({ id: 'sword', material: 'armor', ...params });
    const [, frequency, , , duration] = layers.find(layer => layer[0] === 'tone');
    return { frequency, duration, gain: outputs.at(-1).gain.value };
  }
  const light = hit({ force: .4 }), heavy = hit({ force: 3, heavy: true });
  check('тяжёлый удар ниже и дольше', heavy.frequency < light.frequency && heavy.duration > light.duration);
  const normal = hit({});
  check('в точной серии короче хвост', hit({ linked: true }).duration < normal.duration);
  check('приём с собственным звуком тише', hit({ own: true }).gain < normal.gain);
  for (const x of [-210, 210]) {
    ctx.currentTime++;
    steelSound({ x: G.cam.x + x, id: 'saw', open: x > 0 });
    if (outputs.at(-1).pan * x <= 0) throw Error('Панорама');
  }
  ctx.currentTime++;
  outputs.length = 0;
  for (let i = 0; i < 50; i++) steelSound({ id: 'anchor', force: 3, heavy: true, material: materials[i % 5] });
  check('ограничение громкости толпы', outputs.length === 3 && outputs[0].gain.value > outputs[1].gain.value &&
    outputs[1].gain.value > outputs[2].gain.value);
  ctx.currentTime += .078;
  steelSound({ id: 'spear', thrust: true, linked: true });
  check('слышен следующий укол серии', outputs.length === 4);
} finally {
  Math.random = random;
  Object.assign(AU, old);
}
