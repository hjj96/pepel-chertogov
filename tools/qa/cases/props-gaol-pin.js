// В Казематах открыть оба затвора по очереди. Проверить обе стороны
// и запись без стороны крепления. FRAMES=1 node run.cjs props-gaol-pin
G.taken.jump=G.taken.parry=G.taken['guide-prison']=1;
G.taken['find-prison-3']=G.taken.freed=1;
await testPlace("prison",110,"move",-GAOL.A);
const {B,C:low}=GAOL,fire=northFires('prison')[1];
G.lastFire=fire.i;G.fires[fire.i]=true;
for(const r of ROOMS)G.taken['r.'+r.id]=1;
saveGame();
const start=readSave();
async function reload(save){
  await begin(JSON.parse(JSON.stringify(save)));G.god=true;
  G.foes=[];northR().guards=[];northR().legendT=0;testStep(42);
  check('из записи у печи',P.y===-B);
}
function visit(h){
  if(-P.y===h)return;
  stride(148);use(h===B?'Подняться':'Спуститься');
  check('смена яруса',waitFor(()=>P.state==='move'&&P.y===-h,340));
}
// Сравниваем только ручки и клин, волна и блики остаются подвижны.
function valve(q,x){
  g.save();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,68,72);
  gaolValves({basins:[q]},u=>34+u-x,y=>66+y+q.h,68);
  const a=g.getImageData(0,0,68,72).data;
  g.restore();return new Uint32Array(a.buffer);
}
const at=(q,x)=>valve(q,x).some(c=>c===hex('#ffe5a7'));
const same=(a,b)=>a.every((c,i)=>b[i]===c);
function inspect(q,x){
  for(const z of [q.l,q.r]){
    const pin=z===x;
    const mark=GAOL.places().find(([u,h])=>u===z&&h===q.h);
    check('один клин '+z,at(q,z)===pin&&mark[2].includes('клин')===pin);
    stride(z);use(pin?'Осмотреть клин':'Осмотреть затвор');
    check('оба ворота держат',q.level===2&&q.turn===0&&gaolPinAt(q)===x);
  }
}
for(const [i,h] of [B,low].entries())for(const side of ['l','r']){
  await reload(start);visit(h);
  const q=northR().basins[i],x=q[side],other=side==='l'?q.r:q.l;
  stride(x);testStep(6*60);
  check('вода прибывает',q.level>20&&!at(q,x)&&!at(q,other));
  use('Спустить');testStep(side==='l'?2:21);
  check('начал вращаться',q.turn>0&&q.level>2);
  use('Забить');const save=readSave();
  const a=valve(q,x),b=valve(q,other);
  for(let n=0;n<137;n++){
    testStep();
    if(!same(a,valve(q,x))||!same(b,valve(q,other)))throw Error('проскальзывание '+[x,n]);
  }
  check('спуск воды не прервался',q.level===2);
  stride(x+(side==='l'?42:-42));stillShot('props-gaol-pin-'+x);
  inspect(q,x);
  const next=h===B?low:B;
  visit(next);const free=northR().basins[1-i];
  stride(free.l);use('Спустить');testStep(21);use('Подтянуть ворот');
  check('соседний ярус без клина',!gaolPinAt(free)&&!at(free,free.l)&&free.turn>0);
  visit(h);stride(x);use('Осмотреть клин');
  await reload(save);visit(h);
  const back=northR().basins[i];
  check('положение сохранилось',same(a,valve(back,x))&&same(b,valve(back,other)));
  inspect(back,x);
  if(side==='r'){
    delete save.taken.sluiceWheel;
    await reload(save);visit(h);inspect(northR().basins[i],q.l);
  }
}
