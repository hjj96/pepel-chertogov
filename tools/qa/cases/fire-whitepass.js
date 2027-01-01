// Подвес под снегом и посадка Белыша после обоих способов освобождения.
G.taken.jump=G.taken.parry=G.taken['guide-pass']=1;G.fires.fill(true);
await testPlace("pass",3550);
G.lastFire=northFires('pass')[3].i;
const initial=JSON.parse(JSON.stringify(snap()));
const draw=g.drawImage,art=passPaleBird;
let arm,seeking=false,feet=null,poses=0;
g.drawImage=function(){
  if(seeking)arm=g.getTransform();
  return draw.apply(this,arguments);
};
passPaleBird=function(s,x,y,t,f){
  feet={x,y};
  return art(s,x,y,t,f);
};
function bird(s,prior){
  feet=null;passTrap(s,rn,rn,7000,G.ft);
  if(!feet||prior&&Math.hypot(feet.x-prior.x,feet.y-prior.y)>6.5)
    throw Error('обрыв траектории · '+JSON.stringify([prior,feet]));
  poses++;
  return feet;
}
function perched(s){
  const p=bird(s),q=W.back.getContext('2d');
  for(const d of [-1,1]){
    const v=q.getImageData(p.x+d,WORLD_UP+p.y-1,1,2).data;
    if(v[3]||!v[7])throw Error('лапа над снегом · '+JSON.stringify(p));
  }
  return p;
}
async function load(data){
  await begin(data);waitFor(()=>P.state==='move');
  G.foes=[];return northR();
}
const s=northR(),y=ground(PASS_BELL);
G.foes=[];
passSmite(s,PASS_BELL-10,PASS_BELL+10,y-55,y,1,{});
const angles=[];
for(let i=0;i<78;i++){
  const cam=3580+Math.sin(.28*i)*27;
  g.save();g.resetTransform();seeking=true;
  passClapper(s,x=>x-cam,y=>130+y,G.ft);
  seeking=false;g.restore();
  if(Math.abs(arm.e-PASS_BELL-4+cam)>.01||Math.abs(arm.f-y-63)>.01)
    throw Error('ушла ось колокола');
  angles.push(arm.b);
  testStep();
}
check('качнулся в обе стороны',Math.min(...angles)<-.18&&Math.max(...angles)>.18&&angles.at(-1)===0);
for(const d of [-1,1]){
  const s=await load(JSON.parse(JSON.stringify(initial)));
  s.slideBuried=d>0;
  hereAt(PASS_WING-51*d);stride(PASS_WING-14*d);
  let p=bird(s);
  use(d>0?'Откопать':'Раскрыть');
  const released=readSave();
  for(let n=0;n<269;n++){p=bird(s,p);testStep();}
  const edge=perched(s);
  const a=await load(released);
  check('над левой серьгой после загрузки',!a.flight&&!a.hop&&perched(a).x===edge.x);
  hereAt(5172-54*d);stride(5172-12*d);
  const n=northRelics();
  use('кольцо');
  const received=readSave();
  for(let i=0;i<30;i++){p=bird(a,p);testStep();}
  const crest=perched(a);
  check('прыжок на конёк',crest.x>edge.x+40&&crest.y<edge.y-4&&northRelics()===n+1);
  const b=await load(received);
  check('после дара на коньке',!b.hop&&!b.flight&&perched(b).x===crest.x&&G.taken.snowGift);
  hereAt(5172);check('второго кольца нет',!passPrompt(b));
}
check('траектория · '+poses,poses>590);
