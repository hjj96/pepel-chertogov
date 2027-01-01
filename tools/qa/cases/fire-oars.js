// Все детали ладьи, включая мачту и тонкие канаты, связаны с килем.
// Щиты в пробном рисунке не должны менять положение боевых огней.
const {A,B,U,shipX,stones}=GRAVES;
await testPlace("shipcrypt",121,'move',-A);
G.foes=[];
// У четырёх плит с боковым факелом вся ширина огня свободна
// от резной перемычки (проём в 77 пикселей и два выноса по 10).
for(const {x,h,name} of stones.slice(3)){
  const lamp=W.flames.find(([u,v])=>v===h+80&&u<x&&u>x-100);
  check('огонь у плиты · '+name,lamp&&lamp[0]+(fireSm.w>>1)<x-48);
}
const s=northR(),rims=stones.map(o=>o.rim),b=new Buf(444,242);
graveShip(b,222,230);stones.forEach((q,i)=>q.rim=rims[i]);
const ship=b.canvas();__save(ship,'fire-oars-ship');
const queue=[40*444+222],mask=new Uint8Array(b.w*b.h);
let prow=0;
for(let j=0;j<mask.length;j++)if(b.d[j]>>>24){
  mask[j]=1;prow=Math.max(prow,j%b.w-222);
}
mask[queue[0]]=0;
for(const j of queue){
  for(const d of [-b.w,0,b.w])for(const x of [-1,0,1]){
    const i=j+d+x;
    if(mask[i]&&Math.abs(i%b.w-j%b.w)<=1){mask[i]=0;queue.push(i);}
  }
}
check('от навершия до подпятников',queue.length>30000&&mask.every(t=>!t));
const ladder=LADDERS.find(l=>l.x>shipX);
check('пасть свободна от лестницы',shipX+prow<ladder.x-16);
for(const x of [shipX,1595]){
  hereAt(x,B);
  check('можно подойти к килю · '+x,gravePrompt()?.x===shipX);
}
for(const l of LADDERS){
  hereAt(l.x,B);use('подняться');
  check('край люка · '+l.x,waitFor(()=>P.state==='move')&&rn(-P.y)===A);
}
// Проверяем проекцию оси каждого колокола в разные моменты звона.
const draw=g.drawImage,hinges=[],angles=[new Set(),new Set()];
g.drawImage=function(c){
  for(const i of [0,1])if(c===graveBellArt(i))hinges[i]=g.getTransform();
  return draw.apply(this,arguments);
};
const q=stones[2];
hereAt(q.x,A);roomAir(6);updRooms(.45);
graveRemember({crewName:q.i+1},q.x,-A-21);
check('звон при возвращении имени',waitFor(()=>s.toll>0,80));
for(let j=0;j<14;j++){
  testStep(5);
  G.cam.x=1424+(j%2?34.33:-35.67);G.cam.h=A+48+(j%3)/3;
  G.tip=G.banner=G.hint=null;G.cards=[];s.legendT=0;
  hinges.length=0;testShot('fire-oars-bells-'+j);
  for(const [i,[x,h]] of GRAVE_BELLS.entries()){
    const m=hinges[i];
    if(!m||Math.abs(m.e/V.q-(x-PX(V.ex)))>.01||
       Math.abs(m.f/V.q-(V.gy+PX(V.eh)-A-h))>.01)throw Error('ось · '+[x,j]);
    angles[i].add(m.b);
  }
  if(j===0)check('вторая чаша вступает позже',hinges[0].b!==0&&hinges[1].b===0);
}
check('две разные фазы звона',angles.every(a=>a.size>4));
g.drawImage=draw;
// Сверяем подъём с исходной решёткой. Каждая оставшаяся строка
// должна совпадать, в том числе если под свод ушла только часть замка.
function bars(){
  g.save();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,56,110);
  graveDraw(x=>x-2021,y=>y+A+98,56);
  const a=g.getImageData(17,16,22,82).data;
  g.restore();return a;
}
hereAt(2024,A);G.taken.heapKey=1;
const ref=bars(),pitch=22*4;
let h=82;
use('ключ');
for(let i=0;i<80&&h;i++){
  testStep();
  const a=bars(),last=h;h=0;
  while(h<82&&a[h*pitch+11*4+3])h++;
  if(h>last||last-h>3||(!h)!==wallBy('seventh').off)throw Error('решётка · '+[i,h,last]);
  for(let j=0;j<a.length;j++)if(a[j]!== (ref[j+(82-h)*pitch]||0))throw Error('разрыв решётки · '+[i,h,j]);
}
check('проём открыт',!h&&wallBy('seventh').off);
