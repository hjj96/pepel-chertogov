G.taken.jump=G.taken.parry=G.taken['guide-ring']=G.taken['house-snorri']=1;G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("ring",99);G.god=false;P.hp=P.chip=maxHp();P.st=maxSt();P.flasks=flaskMax();
const A=COPPER,T=G.taken,s=northR(),a=s.cup;

// Проверяем центр и основание каждой вспышки в реальном вызове
// заднего плана, когда камера ещё находится между клетками.
const draw=fireSm.put,calls=[],X=x=>rn(x-425.28),Y=y=>rn(y+141.35);
fireSm.put=function(u,v,p,k){calls.push([u,v,p,k]);draw.call(this,u,v,p,k);};
try{
  const c=A.depth;
  const anim=new Set();
  for(let i=0;i<32;i++){
    testStep(3);calls.length=0;cupCellarLife(s,X,Y,680);
    checkN('лампы',calls.length===3);
    for(const [j,l] of A.lamps.entries()){
      const [x,y,off,k]=calls[j];
      checkN('огонь по фитилю',x===X(l)&&y===Y(c-68));
      const cv=fireSm.at(off,k),d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
      const a=(x,y)=>d[4*(y*cv.width+x)+3],u=cv.width>>1;
      checkN('язык опирается на фитиль',a(u,cv.height-1)>0);
      if(!j)anim.add(d.join(','));
    }
    checkN("разные фазы",new Set(calls.map(q=>Math.abs(rn(q[2]*14))%7)).size===3);
  }
  check('пламя живое',anim.size>=23);
  for(const [j,x] of A.doors.entries()){
    const Z=u=>rn(u-x+213.06);
    a.open[j]=1;calls.length=0;cupMouth(s,j,Z,Y,440);
    check("оба факела у ворот "+j,calls.length===2&&calls.every(([u,v],k)=>u===Z(x)+20*(2*k-1)&&v===Y(-29)));
  }
}finally{fireSm.put=draw;}
function checkN(s,a){if(!a)throw Error(s);}
hereAt(A.horn+23);use("Трубить");clickText("Испытание");
check('к рогу',waitFor(()=>P.act==='copperHorn'&&P.t>.32));
stillShot('ring-mouth');
check('выход',waitFor(()=>s.battle.n>0,275));
