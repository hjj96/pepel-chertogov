// Крепления в Костнице. Проверяем настоящие кадры клироса и водосброса.
await testPlace("bone",182,"move",-NAVE.A);
const s=northR(),{A,B,C:low}=NAVE;
G.foes=[];G.taken.jump=G.taken.parry=G.taken['guide-bone']=1;
const shot=(name,x,h)=>{
  G.cam.x=x;G.cam.h=h;G.banner=G.tip=G.hint=null;G.cards=[];s.legendT=0;
  testShot('joints-nave-'+name);
};
const back=W.back.getContext('2d').getImageData(0,0,W.back.width,W.back.height).data;
function solid(x,h,w=1,n=1){
  for(let i=0;i<w;i++)for(let j=0;j<n;j++)
    if(!back[((WORLD_UP-h+j)*W.back.width+x+i)*4+3])return false;
  return true;
}
check('от пят до капителей',[[A,160,[1367,1474,1581]],[B,179,[907,1041,1175,1309]],[low,166,[578,686,796,904]]]
  .every(([h,k,row])=>row.every(x=>solid(x,h+k,1,k))));
check('щитовые брусья в простенках',solid(1740,B+48,63)&&[525,958].every(x=>solid(x-42,low+73,85)));
check('стойки мостков на камне',[1297,1412,1614,1648].every(x=>solid(x,A+30,1,30)));
hereAt(1378,A+37);shot('rope',1472,A+37);
use('узел');
check('осмотр узла',s.legendT>0);
press('light');
check('перерублен шнур',waitFor(()=>s.bell>.1,32));
check('текст про узел ушёл до падения',s.legendT<=0);
const chain=chainTo,links=[];
chainTo=(x,y,u,v,a)=>{links.push([u-x,v-y]);chain(x,y,u,v,a);};
for(const t of [.22,.5,.68,.78,.9]){
  check('падение '+t,waitFor(()=>s.bell>=t,30));
  shot('bell'+rn(100*t),1472,A+37);
}
chainTo=chain;
check('цепь следует за проушиной',links.some(([dx,dy])=>dx<-7&&dy>22&&dy<46)&&links.some(([,dy])=>dy>58));
check('цепная лестница до нефа',waitFor(()=>G.taken.sunkenBell,12)&&!naveChain.off);
testStep(115);shot('stairs',1472,A);
hereAt(2130,B);use('факел');hereAt(NAVE_MILL-20,B);use('затвор');
const line=northLine,arms=[];
northLine=(x,y,u,v,c,w)=>{
  if(c==='#1d1913'&&w===6)arms.push([u-x,v-y]);
  line(x,y,u,v,c,w);
};
for(const t of [.02,.25,.5,.75,1]){
  check('открытие '+t,waitFor(()=>s.drain>=t,79));
  shot('mill'+rn(100*t),NAVE_MILL,B);
}
northLine=line;
check('рычаг поворачивается вокруг оси',arms.some(([dx])=>dx>14)&&arms.some(([dx])=>dx<-16)
  &&arms.every(([dx,dy])=>Math.abs(Math.hypot(dx,dy)-26)<.75));
use('запереть');hereAt(1255,B+44);
testStep(78);shot('return',1215,B);
hereAt(972,B+44);testStep(125);shot('falls',995,B);
for(const x of [541,741,957,1246,1458,1980]){hereAt(x-54,low);shot('vault'+x,x,low);}
