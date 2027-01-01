// Сначала без дальних елей и неба. Прозрачный просвет между веткой,
// крюком и опорой останется виден в этом слое даже за огнём.
G.roam=true;G.fires.fill(true);G.taken.jump=G.taken.parry=G.taken['guide-twins']=1;
await testPlace("twins",122);G.foes=[];
const s=northR(),a=MERIDIAN,U=WORLD_UP,Y=LAND.fires[0].x;
const q=testParts(W.back);
const loose=q.all.filter(i=>i.sz>3&&i.weighted===0);
if(loose.length)console.log(loose.slice(0,8));
check('все хвойные лапы и стойки на месте',loose.length===0);
function supported(title,x,y){
  const n=q.id(x,y);
  check(title+' '+x+','+y,n&&q.all[n-1].weighted>0);
}
for(const x of a.lamps)supported('нижний край серьги',x,-89);
for(let x=159;x<=303;x++){
  if(!q.id(x,-1))throw Error('щель под нижним венцом '+x);
}
for(const x of [154,231,308]){
  for(let y=-95;y<0;y++)if(!q.id(x,y))throw Error('разрыв под крышей '+[x,y]);
}
for(const d of [-1,1]){
  const x=a.bell+d*275;
  for(const z of [-86,-46])supported('ось печати',x,z);
  for(const [u,v] of meridianEyes(d,0))supported('петля ограды',u,v);
}
supported("втулка часов",a.bell,-105);
const composite=Object.assign(document.createElement('canvas'),{width:LEVEL_W,height:U+58});
const f=composite.getContext('2d');
for(const c of [gateFar,gateNear])f.drawImage(c,PASS.ox,U+PASS.oy);
const gate=testParts(composite),all=gate.all.filter(z=>z.sz>6);
console.log('ворота',all);
check('единое перекрытие поставлено на обе опоры',all.length===1&&all[0].weighted&&
  gate.id(PASS.x0+5,-1)===all[0].m&&gate.id(PASS.x1+5,0)===all[0].m);
const alpha=(pic,x,y)=>pic.getContext('2d').getImageData(x-PASS.ox,y-PASS.oy,1,1).data[3];
const here=PASS.x1+5;
for(let i=0;i<5;i++){
  const x=[486,514,here,552,619][i];
  G.bossDead=i>1;G.passK=i===1?.83:0;hereAt(x);
  if(i>=2&&P.x!==x)throw Error('преграда после поединка '+P.x);
  G.cam.x=camAt(x)+.33;G.cam.h=.667;stillShot('meridian-post-'+i);
  const c=nearPassage(z=>z,z=>z,PASS.ox,PASS.oy);
  if(i===2){
    check('за ближним косяком видна броня',alpha(c,x,-23)<58&&alpha(gateNear,x,-23)===255);
    check('перемычка над героем непрозрачна',alpha(c,x,rn(passY(1,.9)))===255);
  }
  if(i===4)check('возвращается исходная кладка',c===gateNear&&alpha(c,here,-23)===255);
}
G.bossDead=false;
for(let i=0;i<=40;i++){
  const phase=s.track=i/20;
  G.won.twins=false;
  for(let j=0;j<2;j++){
    const face=twinMedallion(j,phase),note=twinsChartNotes().find(q=>q[0]===a.posts[j])[2];
    if(!note.includes(face.night?'Мани':'Соль'))throw Error('несовпадение печати и плана '+[j,i,note]);
    if(i%20===10&&face.r!==1||i%20===0&&face.r!==18)throw Error('разворот '+i);
  }
  if(i%5===0){G.bossDead=true;hereAt(i>20?1130:682);s.track=phase;stillShot('meridian-face-'+i);}
}
check('обе печати совпадают с картой в течение двух поворотов',s.track===2);
const pile=G.props.find(p=>p.k==='hourLogs'),bowl=G.props.find(p=>p.k==='bowl');
check('жаровня стоит снаружи, дрова на полке',bowl.x+15<130&&pile.x-pile.w/2>=165&&pile.x+pile.w/2<Y-21);
hereAt(140);testStep(10);stillShot('meridian-watch');
press('light');testStep(42);
check('поленница разбита',pile.s==='gone'&&G.broke>0);
const before=localStorage.getItem(KEY);
for(const j of [0,1]){
  const d=j?-1:1;
  hereAt(a.lamps[j]-31*d);P.face=d;P.st=maxSt();
  I.press('jump');testStep(10);I.release('jump');press('light');
  let swing=0,lit=false;
  for(let i=0;i<84;i++){
    testStep();
    const h=meridianSwing(s,j);
    if(Math.abs(Math.hypot(h.u-h.x,h.v-10-h.h)-13)>.72)throw Error('длина подвеса '+[i,h.u,h.v]);
    const v=Math.abs(h.u-h.x);
    if(v>swing){
      swing=v;stillShot('meridian-hood-'+j);
      if(!lights.some(l=>l.x===h.u&&l.y===h.v&&l.r===52))throw Error('огонь оторвался от светильника');
      lit=true;
    }
  }
  check('раскачал фонарь '+j,swing>=4&&lit);
  check('память открывается после второго звона '+j,!!G.taken.twoHeights===!!j);
}
check('зарубки на плане',twinsChartNotes()[0][2].includes('зарубки'));
check('ночлег в свободном пути',readSave(null,ROAM_KEY).taken.twoHeights&&before===localStorage.getItem(KEY));
hereAt(251);stillShot('meridian-marks');
spawnFoes();hereAt(145);testStep(2);
check('после отдыха',G.taken.twoHeights&&G.props.some(p=>p.k==='hourLogs'&&p.s==='ok'));
