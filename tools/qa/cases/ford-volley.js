/* Оба лучника выпускают стрелу с тетивы. Проверяем разворот за спину
   во время замаха, промежуток между стрелами и попадание в рыцаря. */
G.roam = true; G.taken.jump = G.taken.parry = G.taken['guide-ford'] = 1;
await testPlace('ford', 1065);
const f = G.foes.find(v => v.saga === 'siege'), s = northR();
G.foes = [f]; G.god = false; G.inBoss = true; G.bossDead = false;
f.rouse(); testStep(96);
const paint = Actor.prototype.paint, tips = [];
// Проверяем золочёное остриё флагштока на башне при обоих разворотах.
const rect=g.fillRect;
let finial;
g.fillRect=function(x,y,w,h){
  if(w===1&&h===3&&this.fillStyle.toLowerCase()==='#ffe197'){
    const m=this.getTransform();
    finial=(m.b*x+m.d*y+m.f)/V.q;
  }
  return rect.apply(this,arguments);
};
Actor.prototype.paint = function (p, state) {
  const z = paint.apply(this, arguments);
  if (state === 'tower') tips.push([
    rn(this.x) + this.face * (this.hand[0] - this.rx + 17 * Math.cos(this.wa)) * .75,
    rn(this.y) + (this.hand[1] - this.ry + 17 * Math.sin(this.wa)) * .75, p.draw
  ]);
  return z;
};
for (const [face, gap, phase] of [[-1, 162, 1], [1, 86, 2], [1, -127, 1]]) {
  I.clear(); duelClear(); hereAt(1100 + face * Math.abs(gap)); P.face = -face; P.st = maxSt(); P.hp = P.chip = maxHp(); P.inv = 0;
  Object.assign(f, { x: 1100, face, beat: 0, y: ground(1100), lift: 0, ropeT: 1, cd: 9, surge: 9, bowT: 9, bows: null, phase, lashes: 0, crewGone: false, hp: f.hpMax });
  f.begin('move', 1); duelGo(f, 'shot'); f.surge = 9; f.wait = f.wait0 = 0; s.bolts = [];
  testStep(27);
  if (gap < 0) hereAt(1100 + face * gap);
  const shots = [];
  for (let i = 0; i < 64 && shots.length < 2; i++) {
    if (f.state === 'attack' && (f.anim > .2 && f.anim < .3 || f.salvo > 0 && f.salvo < .07)) drawFrame(1 / 60);
    const level = f.y + (f.towerMount?.level ?? -99) - 18;
    testStep();
    const b = s.bolts.find(v => v.src === f && v.kind === 'arrow' && v.towerShot === shots.length + 1);
    if (!b) continue;
    tips.length = 0; finial=undefined; drawFrame(1 / 60);
    const [u, v, draw] = tips[shots.length], q = siegeArrowAt(b);
    if (gap > 0 && V.h >= 160 && V.land) {
      const floor = V.gy + V.eh + f.y;
      check('остриё флагштока в кадре',finial>2&&finial<floor+v);
      if(face<0&&V.h===160&&V.w===360){
        const edge=V.w-5-V.padR;
        check('счёт углей открывает стрелков',LAND.purseAlpha(edge-20,edge,8)<.2);
        check('в стороне от башни счёт виден',LAND.purseAlpha(0,20,8)===1);
      }
      check('видны тетива и настил', floor + v > 4 && floor < V.h - 37);
    }
    check('высота траектории не зависит от окна', Math.abs(b.y - b.vy * b.age - level) < .1);
    const dx = (q.x - b.vx * b.age - f.x) * f.face - u, dy = q.y - b.vy * b.age - f.y - v;
    check('тетива свободна, стрела у лука · ' + gap + '/' + b.towerShot, !draw && Math.hypot(dx, dy) < 2.6);
    check('сила и скорость стрелы', b.dmg === rn(13 * DUEL.siege.power) && rn(Math.hypot(b.vx, b.vy)) === (phase === 2 ? 254 : 217));
    shots.push(i); __save(cv, 'ford-volley-' + gap + '-' + b.towerShot);
  }
  testStep(76);
  check('две стрелы с задержкой и попадание · ' + gap,
    Math.abs(shots[1] - shots[0] - 13.2) < 1.3 && P.hp < maxHp());
}
g.fillRect=rect;Actor.prototype.paint=paint;
