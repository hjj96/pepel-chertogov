// Сочленения трёх ярусов глубокого рудника и состав в движении.
await testPlace("mine2",182,"move",-LOWER_PIT.A);
const s=northR(),{A,B,C:low,rail}=LOWER_PIT,q=s.cart;
G.foes=[];G.taken.jump=G.taken.parry=G.taken['guide-mine2']=1;
const shot=(name,x,h)=>{
  G.cam.x=x;G.cam.h=h;G.banner=G.tip=G.hint=null;G.cards=[];s.legendT=0;
  testShot('joints-mine-'+name);
};
const back=W.back.getContext('2d').getImageData(0,0,W.back.width,W.back.height).data;
function span(x,h,u,k){
  const n=Math.max(Math.abs(x-u),Math.abs(h-k));
  for(let i=0;i<=n;i++)if(!back[((WORLD_UP-rn(lerp(h,k,i/n)))*W.back.width+rn(lerp(x,u,i/n)))*4+3])return false;
  return true;
}
for(const x of [1123,1162])check('стойка у колеи '+x,span(x,B+80,x,B));
check('раскосы клети',span(1073,A+94,1090,A+126)&&span(1161,A+94,1116,A+126));
for(const [x,h,d] of [[1118,58,1],[1233,58,-1],[1233,116,1],[1461,116,-1],[1461,58,1],[1580,58,-1]]){
  check('подпорка '+x+' на высоте '+h,span(x,low+h-34,x+d*29,low+h-12));
}
hereAt(532,A);shot('drive',576,A);
use('тормоз');testStep(49);shot('brake',576,A);
hereAt(1219,A+65);shot('room1128',1128,A+95);
for(const [x,h,k] of [[1268,low,31],[1462,low,41],[2651,low,9]]){
  hereAt(x-54,h);shot('room'+x,x,h+k);
}
G.taken.rayWound=1;
hereAt(322,B);shot('west',322,B);use('вызвать');hereAt(1590,rail.at(1590));
check('состав с востока на уклоне',waitFor(()=>q.x<1670,300)&&q.s==='summon'&&q.a<-.1);
shot('slope',q.x,q.h+21);
const old=q.x,ph=q.ph;testStep();
check('качение без скольжения',Math.abs((q.x-old)-(q.ph-ph)*6)<.01);
hereAt(1300,rail.at(1300));
check('подъём',waitFor(()=>q.x<1382,100)&&q.a>.1);shot('return',q.x,q.h+21);
check('прибытие',waitFor(()=>q.s==='rest',250)&&q.end===0&&q.a===0);
hereAt(2526,B);shot('east',2526,B);hereAt(322,B);use('сесть');
const a=s.snags.find(v=>v.x===1070);
check('зацепил балку',waitFor(()=>q.seen.has(a.x),390));
const lines=[],line=northLine;
northLine=(x,y,u,v,c,w)=>{
  if(c==='#b79469')lines.push([x,y,u,v]);
  line(x,y,u,v,c,w);
};
for(const i of [0,6,12,18]){
  if(i)testStep(6);
  shot('bar'+i,a.x,B+19);
}
northLine=line;
check('скобы остаются на потолке, канаты идут параллельно',lines.length===8&&lines.every(([x,y,u,v],i)=>{
  // Проушины на ±23. У каждого конца 6 пикселей скрыты в скобе.
  const [l,h,p,b]=lines[i-i%2],dx=46*(i%2);
  return rn(x-l)===dx&&y===h&&rn(u-p)===dx&&b===v&&Math.abs(Math.hypot(u-x,v-y+12)-83)<1.9;
}));
check('удар уводит брус по ходу движения',lines[6][2]-lines[6][0]>26);
