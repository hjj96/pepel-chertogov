// Лестница мхов. Сваи под досками, крепления на деревьях и ход гати.
await testPlace("delta",297);
const s=northR();
G.foes=[];G.taken.jump=G.taken.parry=G.taken['guide-delta']=1;
const shot=(name,x,h)=>{
  G.cam.x=camAt(x);G.cam.h=h;G.banner=G.tip=G.hint=null;G.cards=[];s.legendT=0;
  testShot('joints-moss-'+name);
};
const back=W.back.getContext('2d').getImageData(0,0,W.back.width,W.back.height).data;
function span(x,h,n){
  for(let i=0;i<n;i++)if(!back[((WORLD_UP-h+i)*W.back.width+x)*4+3])return false;
  return true;
}
const b=new Buf(LEVEL_W,WORLD_UP+48);
for(const q of MOSS_WALKS)mossPiles(b,q,WORLD_UP,false,58);
check('у обрыва есть крайняя свая',b.get(2371,WORLD_UP-9)&&b.get(2371,WORLD_UP+9));
check('колья не пробивают лодку',![3430,3469].some(x=>b.get(x,WORLD_UP)));
check('торцы брёвен у самой воды',Array.from({length:12},(_,i)=>1589+14*i)
  .every(x=>span(x,24,25)));
check('перекладина сушилки лежит на обеих стойках',[1557,1585].every(x=>span(x,100,77)));
check('каждая связка трав подвешена к балке',[1562,1571,1580].every(x=>span(x,99,10)));
// На прозрачном слое без елей и трубы коньки не могут держаться
// на фоне. Кромки кровли остаются ниже отведённого камерой места.
for(const [reed,half,rise] of [[true,47,37],[false,53,52]]){
  const house=new Buf(160,134),x=80,f=129;
  raftGable(house,x,f,half,rise,311,reed);
  const p=testParts(house.canvas(),0),wall=p.id(x,f-1);
  check('замок конька врублен в сруб '+half,wall&&[-1,1].every(d=>
    p.id(x+18*d,f-56-rise-(reed?4:2))===wall&&p.id(x+d*(half+13),f-49)===wall));
  check('кровля в пределах камеры '+half,p.all.every(q=>q.y0>=f-56-rise-8));
  if(!reed){
    const sill=new Buf(160,134);
    raftWindow(sill,x+22,f-23,26,16);
    check('травы не касаются очелья окна',Array.from(sill.d).every((c,j)=>!c||house.d[j]===c));
  }
}
const fish=new Buf(55,56);
KIND.hangFish.art(fish,27,51);
for(const x of [15,27,39]){
  // Точка крепления на провисшей верёвке между двумя шестами.
  const t=(x-7)/40,y=rn(14-4*t+5*Math.sin(Math.PI*t));
  check('подвес рыбы · '+x,fish.get(x,y)===RAFT_NET[3]&&
    Array.from({length:10},(_,i)=>fish.get(x,y+i)).every(Boolean));
}
for(const q of s.reeds)check('обвязка на ветви '+q.name,[-4,3].every(d=>span(q.x+d,q.hook+4,5)));
for(const [x,h,p,k] of [[450,62,490,83],[1244,55,1266,76],[1668,24,1651,24],[1933,22,1873,14],
    [2368,32,2314,12],[3453,15,3404,14]]){
  hereAt(p,k);testStep(17);shot('walk'+x,x,h);
}
const line=northLine,cords=[];
northLine=(x,y,u,z,c,w)=>{
  if(c==='#ab8b54')cords.push([u-x,z-y]);
  line(x,y,u,z,c,w);
};
for(const [i,d] of s.reeds.entries()){
  hereAt(d.x+(i===2?-27:26),d.base);P.face=i===2?1:-1;press('light');
  check('удар по щиту '+d.name,waitFor(()=>s.hang===i+1,36));
  for(let t=0;t<3;t++){shot('shield'+i+'-'+t,d.x,d.base+24);testStep(4);}
}
northLine=line;
check('подвесы качаются без растяжения',cords.some(([x])=>Math.abs(x)>3)&&cords.every(([x,y])=>{
  const l=Math.hypot(x,y);
  return Math.min(Math.abs(l-11),Math.abs(l-18))<.55;
}));
for(const t of [.28,.5,.75,1]){
  check('подъём гати '+t,waitFor(()=>s.span>=t,52));shot('span'+rn(t*100),2841,13);
}
hereAt(2645);stride(2840);testStep(8);shot('weight',2841,15);
check('держит вес рыцаря',P.y< -5&&!P.mud&&REED_SPAN.every(q=>!ledge(q.id).off));
