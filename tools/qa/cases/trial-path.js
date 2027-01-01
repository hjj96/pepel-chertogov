// Один и тот же дорожный меч. Потом проверяем настоящие удары
// владык и снятые очки здоровья у свежего вольного путника.
const ascent=ids=>ids.every((id,i)=>!i||HARSH[ids[i-1]][0]<HARSH[id][0]);
check('Старые земли',ascent(['road','forest','tomb','mine','bog','holm','holm2']));
check('Пути к броду',ascent(['road','harvest','barrows','forest','wild','web','tomb','bone','prison','ford']));
check('От кузни к престолу',ascent(['mine','mine2','burrow','ford','pass','twins','storm','forge','throne']));
check('Прежняя ночь и первый урок',HARSH.fall.every(n=>n===1)&&HARSH.road.join(',')==='1.2,1.36,1.1,1');
const road=['harvest','barrows','web','prison','burrow','ford','pass','twins','storm','forge'];
check('Вес одинакового удара до Горнила',road.every((id,i)=>!i||HARSH[id][1]>HARSH[road[i-1]][1]));
check('Меч Короля и молот Сурта',KRA.cutA.dmg*HARSH.throne[1]>25*HARSH.forge[1]);
check('Тяжёлая секира Бьярки',BJK.chop.dmg*HARSH.holm[1]>JA.chop.dmg*HARSH.tomb[1]);
const story=JSON.stringify({...snap(),roam:false,embers:1806,lv:{hp:9,st:12,str:14}});
localStorage.setItem(KEY,story);
roamStart('forge','1');await travelTo('forge');
const guard=G.foes.find(f=>f.northKind==='enchanted'),lord=G.foes.find(f=>f.saga==='surt');
check('Свободное путешествие',G.roam&&G.fires.every(Boolean)&&G.lv.hp===7);
check('Без прибавки к живучести',guard.hpMax===rn(guard.hp0*(1+5*.143))&&lord.hpMax===NORTH_DUELS.surt[0]);
G.god=false;G.mercy=0;
function woundBy(f,dmg){
  P.inv=0;P.st=maxSt();P.hp=P.chip=maxHp();P.air=false;pSet('move');P.face=-1;
  const hp=P.hp;
  const result=strikePlayer({x:P.x-20,dmg,src:f,stam:22});
  if(result!=='hit')throw Error('Промах '+f.type);
  return hp-P.hp;
}
const a=woundBy(guard,DR.slash.dmg),b=woundBy(lord,25);
check('Два веса удара',a>40&&a<51&&b>64&&b<71);
check('Полного здоровья хватает на тяжёлый удар Короля',KRA.slam.dmg*HARSH.throne[1]<maxHp()*.65);
const trap=weigh({}),power=weigh({src:guard});
console.log('Горнило · клинок и молот',a,b);
Object.assign(G.lv,{hp:42,str:73,st:33});
check('Ступени героя не подсчитываются',Math.abs(woundBy(guard,DR.slash.dmg)-a)<1e-8&&Math.abs(woundBy(lord,25)-b)<1e-8);
G.taken.cycle=1;
check('Круг усиливает бойцов, но не ловушки',weigh({src:guard})>power&&weigh({})===trap&&weigh({src:{green:true}})===1.1);
check('Путь и свободный слот раздельны',localStorage.getItem(KEY)===story);
