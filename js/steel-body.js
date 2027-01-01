'use strict';
/* Что действительно встретило клинок. Обход щита, удар в спину и пролом
   возвращают hit. Шлем, наплечники и тяжёлое тело сами по себе не латы. */
function steelSurface(f, result) {
  if (result === 'guard') return 'shield';
  if (f.gore === C.stone || f.state === 'statue' || f.stoneK > .5 || f.saga === 'surt' || f.type === 'cinder') return 'stone';
  if (result === 'parry') return 'armor';
  if (f.mail || f.L?.torso?.tex === 'mail' || f.id === 'jarl' ||
      ['jailer', 'siege', 'thunder', 'sol'].includes(f.saga)) return 'armor';
  if (result === 'immune') return 'stone';
  if (f.type === 'bones' || f.heap || f.saga === 'ferryman' || f.school === 'clerk') return 'bone';
  return 'flesh';
}

/* Северные владыки носят оружие на отдельной кукле. */
const steelActor = f => f.saga && sagaLordArt.actor(f) || f;
function steelPoint(f, material, dir, x, y) {
  const a = steelActor(f), p = a.lastP, L = a.L, k = L?.k || 1, bones = a.steelRig;
  const X = u => a.wx(p.flip ? 2 * a.ox - u : u);
  if (material === 'shield') {
    // Щит короля соткан из рун. В стойке выставлен клинок, в отбиве — печать.
    if (f.id === 'king') {
      const ward = f.state === 'atk' && f.atk === KRA.ward;
      return { x: f.x - dir * (ward ? 25 : f.state === 'fend' ? 18 : 12), y: f.y - (f.state === 'fend' ? 46 : 40) };
    }
    const r = (L?.shield?.r || 9) * k;
    if (!bones?.arm2) return { x: f.x - dir * (12 * k + r * .42), y };
    // В двуручном хвате ремни держат круг ближе к локтю, при развороте
    // видимый обод сужается. Точка встречи лежит на ближней половине.
    const [E, H] = bones.arm2, t = smooth(p.two || 0);
    const at = i => lerp(H[i] + (L.solid ? 0 : .5), lerp(E[i], H[i], .4), t);
    const sf = clamp(lerp(p.sf ?? .7, .4, t), .3, 1), cy = a.wy(at(1));
    const u = clamp((y - cy) / r, -.65, .65), rim = r * sf * Math.sqrt(1 - u * u);
    const offset = L.solid ? 1.6 * k * Math.sqrt(1 - sf * sf) : 0;
    return { x: X(at(0)) - dir * (offset + rim * .77), y: cy + r * u };
  }
  // Наездник и Мертвовод сдвинуты от точки удара по дракону и борту.
  if (f.saga === 'ferryman' || f.saga === 'thunder' && f.phase === 1) return { x, y };
  if (!bones?.body) return { x, y: f.mid === 0 ? f.y : y };
  const [chest, hip] = bones.body, top = a.wy(chest[1]), bottom = a.wy(hip[1]);
  // Корпус уже мог наклониться или лечь. Берём поперечник на высоте удара.
  const t = Math.abs(bottom - top) > 2 ? clamp((y - top) / (bottom - top), 0, 1) : .5;
  const cx = X(lerp(chest[0], hip[0], t)), cy = lerp(top, bottom, t);
  const w = (L.w || 6.4) * k;
  return { x: cx - dir * clamp((cx - x) * dir, w * .34, w * .76), y: cy + clamp(y - cy, -k, 2 * k) };
}

/* Импульс живёт на самой кукле в игровом времени. Во время остановки
   часы стоят. После смены земли, гибели или падения отдачу не доигрываем. */
function steelReact(f, q) {
  const a = steelActor(f);
  a.steelHit = null;
  if (q.kill || f.dead || f.gone || f.apart || f.sunk || f.state === 'down' || f.state === 'impaled') return;
  const k = a.L?.k || a.k || 1, force = clamp(q.force, .4, 3);
  const mass = f.boss || f.huge ? .52 : f.heavyBody ? .78 : 1;
  const give = q.material === 'stone' ? .5 : q.material === 'armor' ? .73 : q.material === 'bone' ? .84 : 1;
  const power = (.29 + .67 * force) * mass * give / Math.sqrt(k) * (G.calm ? .48 : 1);
  // Сундук и птица оставляют родную пружину.
  if (!a.L && !['warg', 'boar', 'dreambear', 'denbear'].includes(f.type) && f.id !== 'swine') {
    if (a.jk) a.jolt(q.dir, power, q.cut);
    return;
  }
  // Не складываем два рывка. Срыв стойки уже дал собственную крупную позу.
  a.jk = 0;
  const stagger = ['hurt', 'stun', 'kneel', 'recoil'].includes(f.state);
  const guard = q.material === 'shield', thrust = q.thrust || q.shot;
  const duration = (.146 + .054 * force + (q.heavy ? .036 : 0) + (q.blunt ? .024 : 0)) *
    (guard ? .91 : thrust ? .86 : give < 1 ? .81 : 1);
  a.steelHit = {
    owner: f === a ? null : f, land: LAND, start: G.ft, duration, dir: q.dir, power: power * (stagger ? .59 : 1),
    material: q.material, v: clamp((q.cut || 0) / 55, -1, 1), guard, thrust, blunt: q.blunt, linked: q.linked
  };
}

function steelPulse(a) {
  const h = a.steelHit, f = h.owner || a, t = (G.ft - h.start) / h.duration;
  if (t < 0 || t >= 1 || h.land !== LAND || f.dead || f.gone || f.sunk ||
      f.state === 'down' || f.state === 'impaled') { a.steelHit = null; return; }
  // Сначала уступает точка касания, затем плечо и только потом голова.
  // На возврате щит чуть проходит положение покоя.
  const pulse = (peak, start) => h.power * (t < peak ? lerp(start, 1, smooth(t / peak)) : 1 - smooth((t - peak) / (1 - peak)));
  return { d: h.dir * a.face, v: h.v, t, body: pulse(h.guard ? .32 : .21, h.guard ? .12 : .52), head: pulse(.36, .05) };
}

function steelPose(a, p) {
  const h = a.steelHit, q = steelPulse(a);
  if (!q || p.rot) return;
  const { t, v, head, body } = q, d = p.flip ? -q.d : q.d;
  if (!a.L) {
    p.px += d * 1.5 * body; p.cx += d * 3.8 * body;
    p.cy += v * 3 * body; p.py += (1 + v) * body;
    p.na += (v * 8 - d * 5) * head; p.hd += (d * 14 + v * 10) * head;
    p.jaw = Math.max(p.jaw, head * .56); return;
  }
  if (h.guard) {
    // У северного круглого щита уже есть ход локтя от удара об обод.
    if (a.L.shield && !(a.northShield && a.rimT === h.start) && !p.noShield && !p.slung && !p.two) {
      const arm = (1 - t) ** 2 * Math.cos(7.5 * t) * h.power;
      p.bx += d * 4.7 * arm; p.by += (2.1 * v - .65) * arm;
      p.sf = clamp(p.sf + .24 * arm, .32, 1);
    }
    p.tw -= d * .28 * body; p.ln += d * 1.7 * body;
    p.hx += d * .85 * body; p.hy += .92 * body; p.nod += (8 + 5 * v) * head;
    return;
  }
  const fold = h.thrust && !h.blunt, dip = Math.max(0, v);
  // При уколе таз уходит из-под груди, при ударе плашмя сдвигаются вместе.
  // Руки остаются в системе плеч. Второй хват по-прежнему решает rigOf.
  p.hx += d * (fold ? 3.9 : h.blunt ? 3.4 : 1.8) * body;
  p.hy += (fold ? 1.55 : .8 + 2.4 * v) * body;
  p.ln += d * (fold ? -2.35 : h.blunt ? 2.6 : 4.5 - 4.6 * dip) * body;
  p.tw += d * (fold ? .08 : h.linked ? .44 : .28) * body;
  p.hdx += d * (fold ? -.8 : 1.55) * head;
  p.hdy += (fold ? 1.5 : 1.5 * v) * head;
  p.nod += (fold ? 16 : 9 * d + 19 * v) * head;
  p.lid = Math.min(p.lid ?? 1, clamp(1.2 - 1.8 * body, 0, 1));
}
