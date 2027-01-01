'use strict';
/* Двенадцать клинков второй половины пути. Рукоять из альбома автора,
   инерция, выносливость и пробитие — те же, что у походного оружия. */
const NORTH_TOOLS={
  dawn:['Рассвет','dawn','sword',[4,4,4],1.12,9,'Пока жизнь полна, каждый взмах пускает волну света.','Собери три обломка в осадном лагере, у мельницы и на Белом перевале.'],
  winter:['Зимний клык','winterfang','axe',[5,5,2],.97,13,'Копит мороз. Заряженный удар раскалывает лёд и на время сковывает лаву.','На кромке Горнила, до первого разлива.',['ice',.39]],
  scythe:['Коса Полудницы','noonscythe','sword',[3,5,4],1.06,22,'Медленный широкий замах переходит в два коротких взмаха серпом.','Спроси у той, кто бродит в чёрный полдень.',['blood',.17]],
  spine:['Хребет змея','spinewhip','sword',[3,5,3],.95,6,'При сильном ударе и выпаде позвонки расходятся. Хлыст достаёт второй ряд.','Девять волн в круге или милость Лейва.'],
  moon:['Лунный меч Мани','moonblade','sword',[4,4,4],1.18,7,'Сильный удар пускает по полу волну льда. Дольше держи замах, чтобы пустить её дальше.','Северный край солнечных часов.',['ice',.21]],
  sun:['Солнечный меч Соль','sunblade','sword',[4,4,3],1.17,8,'Сильный удар ставит столп огня. Вонзи меч с высоты, чтобы поджечь землю.','Дождись заката во дворе близнецов.',['fire',.23]],
  roses:['Кровавая роса','twinsax','hatchet',[3,3,5],1.05,9,'Два сакса. Отдаёшь немного жизни за вихрь чужой крови.','За полем мечей у корчмы.',['blood',.28]],
  bell:['Колокол Мертвовода','bell','sword',[2,3,3],.81,5,'Сильный удар зовёт к тебе скелета, если он уже встал на звон.','У сухой пристани Погоста.'],
  fangs:['Жвала Пряхи','fangs','hatchet',[3,3,5],.99,10,'Пять близких попаданий подряд отравляют врага. Жала остаются опасны и в защите.','В сердце Паучьего лога.',['venom',.20]],
  ladle:['Черпак Поварихи','ladle','sword',[1,4,4],.33,17,'Лёгкий, звонкий, беспощадный к супу. Гул действует даже на тех, кто за спиной.','Хозяйка нор никому его не даёт.'],
  staff:['Посох рунника','runestaff','spear',[2,5,3],.78,-3,'Сильный удар чертит по очереди огонь, лёд и копьё. Приём связывает все три руны.','Ищи над крыльями старой мельницы.'],
  kingsword:['Меч Рунного короля','runeblade','sword',[5,5,4],1.27,11,'На втором ударе блеснёт копьё бури, на третьем опустится огненный молот.','Твой в следующем круге.']
};
WEAPON.bareHand={b:new Buf(1,1),px:0,py:0,len:0,hw:0};GRIP.bareHand=GRIP.sword;TRAIL.bareHand=TRAIL.sword;
function northMoves(base,scale,extra,el){
  const mv={};
  for(const [k,m] of Object.entries(ARMS[base].mv)){
    const a=mv[k]={...m,dmg:Math.max(1,rn(m.dmg*scale)),poise:Math.max(2,rn(m.poise*clamp(scale,.7,1.3))),
      reach:m.reach+extra,gap:Math.max(18,(m.gap??GAP)+Math.min(8,extra*.35))};
    if(m.hits)a.hits=m.hits.map(h=>h.reach?{...h,reach:h.reach+extra}:{...h});
    delete a.wave;
    if(el)a.el=el;
  }
  return mv;
}
for(const [id,[name,look,base,pips,scale,extra,what,hint,el]] of Object.entries(NORTH_TOOLS)){
  const a=ARMS[id]={...ARMS[base],name,what,look,pips,el,northSteel:true,mv:northMoves(base,scale,extra,el)};
  if(base==='hatchet')a.off=look;
  if(!TRAIL[look])TRAIL[look]=TRAIL.sword;
  if(!GRIP[look])GRIP[look]=GRIP.sword;
  HOWTO[id]=hint;
  QUIVER.push(id);if(!PRIZES.includes(id))PRIZES.push(id);
}
/* Оборванная песня в дельте. */
function northAid(f,dmg,type,amount,poise=28){
  const r=northWound(f,dmg*power(),{poise,heavy:poise>46,w:1.4,cut:type==='ice'?-32:20});
  if(r==='hit'||r==='kill'){
    if(type&&r==='hit')soakEl(f,type,amount);
    FX.sparks(f.x,f.y-(f.mid||20),P.face,6);shout(f,''+rn(dmg*power()),ELC[type]?.[3]||C.gold[2]);
    lamp(f.x,f.y-24,64,NORTH_COL[type]||'#ffcb84',.22);
  }
  return r;
}
/* Слетевшие с клинка чары помнят заточку, печать и руку, из которой вышли.
   В соседней земле им делать нечего. Щит, чужая неуязвимость и стойка
   работают как при обычном ударе. Второй раз руну силы чары не тратят. */
function bladeCast() {
  return { arm: artId(), dir: P.face, scale: power(), seal: G.fall ? '' : northBless(), land: LAND, props: G.props };
}
function bladeHere(c) { return c.land === LAND && c.props === G.props && P.state !== 'die' && !G.taken.inCell; }
function bladeSpell(c, f, dmg, poise, k, n, { contact = {}, ...o } = {}) {
  if (!bladeHere(c) || f.saga === 'surt' && c.arm !== 'winter') return;
  const dir = o.dir || c.dir, w = o.w ?? clamp(poise / 24, .65, 2.3);
  const cut = o.cut ?? (k === 'ice' ? -34 : 24), heavy = poise > 37;
  const r = northWound(f, dmg * c.scale, { arm: c.arm, dir, w, poise, cut, heavy, ...o });
  if (r === 'none') return r;
  // След снаряда может пройти выше середины тела. Угол и высота
  // вспышки не меняют расчёт урона, пробития и отбрасывания.
  const x = f.x - dir * f.r * .4, y = contact.y ?? f.y - elMid(f);
  steelImpact(f, r, { id: c.arm, x, y, dir, w, cut: contact.cut ?? cut, heavy,
    blunt: !!o.blunt, thrust: !!o.thrust, shot: true, own: !!contact.own,
    element: c.k || k || '', volume: clamp(.4 + w * .28, .5, 1) });
  if (r === 'hit' || r === 'guard') pressStance(f, poise, dir, r === 'guard');
  if (r !== 'hit' && r !== 'kill') return r;
  if (r === 'hit') {
    if (k) soakEl(f, k, n);
    if (c.seal) soakEl(f, c.seal, .15);
  }
  lamp(x, y, 56, NORTH_COL[k] || '#ffdd88', .14);
  return r;
}
const bladeTrail = (c, life = .11) => ({ c, life, floor: P.oy + 1 });
/* Одноразовые метки анимации. Срабатывают и на редком кадре. */
function bladeCue(q, id, t, at) {
  if (t < at || q[id]) return false;
  q[id] = true; return true;
}

/* У стены срезаем и сам размах по утвари. Точку остановки ищем только
   если на пути действительно попалась дверь, решётка или порода. */
function bladeLimit(x, y, end) {
  if (!walled(x, end, y)) return end;
  let a = x, b = end;
  for (let n = 0; n < 7; n++) {
    const m = (a + b) * .5;
    if (walled(x, m, y)) b = m; else a = m;
  }
  return a;
}
