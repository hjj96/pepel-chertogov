// Механическая птица. Две поездки, две связи между картами.
// Летим от реальной балки. Мачты, вымпел и верхушка ели за маршрутом.
G.roam=true;G.fires.fill(true);
const T=G.taken;
T.jump=T.parry=T['guide-isles']=T['guide-storm']=1;
const off=(b,x,y)=>b.data[4*(x+y*b.width)+3]>24;
function pixels(cv){return cv.getContext('2d').getImageData(0,0,cv.width,cv.height);}
function draw(name){
  G.tip=G.banner=G.hint=null;G.cards=[];northR().legendT=0;
  stillShot('brass-'+name);
}
function perchOn(id,reply=false){
  const q=BRASS_POST[id],a=brassFlight(northR()),b=pixels(W.back),x=q.x,y=WORLD_UP-q.h;
  check('птица у гнезда '+id,a&&!a.fly&&a.x===q.x&&a.y===-q.h&&a.reply===reply);
  check('обе опоры на брусе '+id,[x-2,x+2].every(u=>off(b,u,y)&&off(b,u,y+1)));
}
function flight(id){
  const s=northR(),b=pixels(W.back);
  const pts=frame=>{
    const d=pixels(frame.cv),out=[];
    for(let i=0;i<d.width;i++)for(let j=0;j<d.height;j++)if(off(d,i,j))out.push([i-frame.x,j-frame.y]);
    return out;
  };
  const sprites=new Map();
  let active=0,contacts=0,first=0,last=0,clear=55,highest=0;
  const touches=new Set();
  for(let i=0;i<211;i++){
    testStep();
    const a=brassFlight(s);
    if([5,38,53,71,81,101,132,165].includes(i))draw(id+'-'+i);
    if(a?.fly){
      const f=a.frame;
      if(!sprites.has(f))sprites.set(f,pts(f));
      if(a.x<=BRASS_POST[id].x+3)continue;
      active++;
      for(const [u,v] of sprites.get(f)){
        const x=a.x+u,y=WORLD_UP+a.y+v;
        if(off(b,x,y)){contacts++;if(!first)first=i;last=i;touches.add(x);}
      }
      const x=a.x-G.cam.x+V.w/2,y=V.gy+G.cam.h+a.y;
      if(x>24&&x<V.w-24&&i<109)clear=Math.min(clear,y-20);
      highest=Math.max(highest,-a.y);
    }
  }
  console.log(id,'кадры',active,'помехи',contacts,first,last,'x',[...touches].slice(0,35).join(','),'верх',rn(clear),'высота',highest);
  check('прошёл над кровлей и ветками',!contacts);
  if(V.h>=188)check('взлёт целиком виден',clear>=0);
  check("улетел с опоры",active>140&&sprites.size>=11&&!brassFlight(s)&&s.copper==null);
}
await testPlace("storm",STORM.perch-14,"move",-STORM.loft);
G.foes=[];
const s=northR();
hereAt(STORM.perch-14,STORM.loft);testStep(56);
check("Торхильд уступила порог",G.prompt?.s==='Торхильд'&&STORM.perch+s.keeper.offset-P.x>=28);
draw("sleep");perchOn("storm");
check('птица спит',!brassFlight(s).lit);
stride(STORM.bell);use("Повернуть");testStep(60);
check('от четырёх мачт',!T.stormVoice&&!s.copper);
T['tale-storm']=T.wire0=T.wire2=T.wire3=1;
testStep(5);check("глаз загорелся",brassFlight(s).lit);
draw("wake");use("Повернуть");flight("storm");
check('одно письмо',T.stormVoice&&!T.skyReply);
await testPlace("isles",AERIE.keeper+19,"move",-AERIE.loft);
G.foes=[];hereAt(AERIE.keeper+19,AERIE.loft);testStep(77);perchOn("isles");
draw("arrived");use('Вигдис');clickText("Передать весточку");clickText("Проститься");
check("дочка ответила",T.skyReply);flight("isles");
await testPlace("storm",STORM.perch+17,"move",-STORM.loft);
G.foes=[];hereAt(STORM.perch+17,STORM.loft);testStep(45);perchOn("storm",true);draw("home");
check("Торхильд справа",G.prompt?.s==='Торхильд'&&P.x-STORM.perch-northR().keeper.offset>=28);
use("Торхильд");check("узнала ленту",document.body.textContent.includes('Узнаю ленту'));
clickText("Проститься");
await testPlace("isles",AERIE.keeper,"move",-AERIE.loft);
check("второй птицы нет",!brassFlight(northR()));
