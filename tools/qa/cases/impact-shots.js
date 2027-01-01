// Проверяем настоящие снаряды от вылета до контакта. Герой успевает
// сменить оружие. Отложенный удар должен помнить свой вес и стихию.
G.taken.jump = G.taken.parry = G.taken.art = 1;
await testPlace('road', 835);
G.props = G.props.filter(p => p.x < 818 || p.x > 1090);
const impacts = [], applyImpact = steelImpact;
steelImpact = function (f, result, o) {
  const hit = applyImpact(f, result, o);
  impacts.push({ ...o, result, hit, f });
  return hit;
};
function setup(id, kind = 'flesh', range = 136) {
  G.stop = G.slow = 0;
  G.foes = []; G.fx = []; G.flames = []; DAWNS.length = XB.fly.length = timers.length = 0;
  I.clear(); hereAt(835); wield(id); P.st = maxSt(); P.might = P.charge = 0; P.hits = [new Set()];
  const Target = { flesh: Berserk, armor: Draugr, shield: Huscarl }[kind];
  const f = new Target(P.x + range, { helm: kind === 'armor', hpMax: 1400, poiseMax: 900, staMax: 900 });
  f.update = () => {}; f.under = false; f.aware = true; f.face = -1; f.set('idle');
  G.foes.push(f); impacts.length = 0;
  return f;
}
function verify(f, id, material, element, result = material === 'shield' ? 'guard' : 'hit') {
  const q = impacts[0];
  check(id + ' · ' + material + ' · ' + result, impacts.length === 1 && q.f === f && q.id === id &&
    q.result === result && q.hit?.material === material && q.shot && (!element || q.element === element) &&
    Number.isFinite(q.x + q.y + q.cut + q.hit.force) && q.w > 0 && q.dir === 1);
  check('здоровье цели', material === 'shield' ? f.hp === f.hpMax : f.hp < f.hpMax);
  return q;
}
function advance(tick, n = 64) { for (let i = 0; i < n; i++) tick(1 / 60); }
for (const kind of ['flesh', 'armor', 'shield']) {
  for (const id of [...ELEMENT_STAVES, 'staff']) {
    const f = setup(id, kind);
    P.state = 'atk1'; P.t = ATK.atk1.from; ATK.atk1.wave();
    check('при вылете нет удара', !impacts.length);
    wield('sword'); advance(stepFx);
    const q = verify(f, id, kind, id === 'staff' ? 'storm' : ARMS[id].school);
    if (kind === 'shield') check('щит задержал чары', !f.el && !P.might);
    if (id === 'windstaff') check('ветер толкает', q.blunt && !q.thrust);
    if (id === 'icestaff') check('осколок колет', q.thrust && !q.blunt);
  }
  const f = setup('sword', kind);
  XB.n = XBN; xbLoose(); advance(stepXbolts);
  const dart = verify(f, 'crossbow', kind, 'venom');
  check('один болт', dart.thrust && !XB.fly.length && XB.n === XBN - 1);
}
for (const [id, element, tick, range] of [
  ['winter', 'ice', stepFx, 130], ['moon', 'ice', stepFx, 130],
  ['sun', 'fire', stepFx, 57], ['brand', 'fire', updFire, 130], ['dawn', 'light', stepDawns, 130]
]) {
  const f = setup(id, 'armor', range);
  P.charge = 1; ATK.smash.wave(); wield('sword'); advance(tick);
  verify(f, id, 'armor', element);
}
{
  const f = setup('anchor', 'armor', 107);
  ankClod(); advance(stepFx);
  check('одна глыба на цель', verify(f, 'anchor', 'armor', 'ice').blunt);
}
{
  const f = setup('maul', 'armor');
  earthRun(1); wield('sword'); testStep(50);
  const q = verify(f, 'maul', 'armor');
  check('плита ударила снизу', q.blunt && q.cut < -60 && q.y > f.y - 12);
}
{
  const first = setup('stormstaff');
  const second = new Draugr(first.x + 45, { helm: true });
  second.under = false; second.face = -1; second.aware = true; G.foes.push(second);
  P.state = 'smash'; P.t = ATK.smash.from; P.charge = 1; ATK.smash.wave();
  wield('sword'); advance(stepFx);
  check('цепная молния и один возврат', impacts.length === 3 && impacts[0].f === first &&
    impacts[1].f === second && impacts[2].f === first && impacts[1].hit.material === 'armor' &&
    impacts.every(o => o.id === 'stormstaff' && o.element === 'storm') && impacts[0].w > impacts[2].w);
}
{
  const f = setup('anchor', 'shield', 108);
  iceRing(P.x + 52, P.y, 88, .52); testStep(40);
  check('глыбы поднимаются снизу', verify(f, 'anchor', 'shield', 'ice').cut < -70);
}
{
  const f = setup('maul', 'flesh', 91);
  ARTS.maul.ring({}, 1, P.x + 63, P.y);
  const ring = verify(f, 'maul', 'flesh');
  impacts.length = 0;
  ARTS.maul.quake(P.x + 54, P.y, true); testStep(42);
  check('плиты тяжелее звона', verify(f, 'maul', 'flesh').w > ring.w);
}
{
  const f = setup('harpoon', 'armor', 107);
  f.heavyBody = true; P.state = 'haul';
  Object.assign(HOOK, { s: 'bite', f, F: 1, dx: -3, dy: -20, t: .1, tug: 1, a: 0 });
  stepHook(1 / 60);
  check('гарпун тянет к тяжёлой цели', HOOK.s === 'zip' && !impacts.length);
  HOOK.t = HOOK.z.T; updHaul(1 / 60);
  const q = impacts[0];
  check('пинок по броне и отскок', impacts.length === 1 && q.f === f && q.id === 'harpoon' &&
    !q.shot && q.blunt && q.hit.material === 'armor' && f.hp < f.hpMax && P.vx < 0);
  hookOff();
}
for (const result of ['none', 'immune', 'parry', 'kill']) {
  const f = setup('sword');
  if (result === 'kill') f.hp = 1;
  else f.hurt = () => result;
  const b = { F: 1, y: f.y - 21, a: -.15 };
  xbStruck(f, b);
  check('самострел · ' + result, result === 'none' ? !impacts.length && !b.gone :
    impacts.length === 1 && impacts[0].result === result && b.gone && !f.el);
}
steelImpact = applyImpact;

// У приёма поле a.shot занято функцией отрисовки. Признак дальнего
// попадания передаётся с конкретным ударом, в том числе на обратном пути.
const melee = land;
for (const id of ['hatchet', 'great', 'harpoon', 'brand', 'bolt']) {
  const f = setup(id, 'armor', 108), contacts = [];
  land = (v, a, h = a) => {
    if (v === f) contacts.push(a.shot === true || h.shot === true);
    return melee(v, a, h);
  };
  P.might = 1; startArt(ARTS[id], 1);
  for (let i = 0; i < 130; i++) { testStep(); trailShot(1 / 60); }
  land = melee;
  check('дальние попадания · ' + ARTS[id].name, contacts.length > 0 && contacts.every(Boolean) && f.hp < f.hpMax);
}
