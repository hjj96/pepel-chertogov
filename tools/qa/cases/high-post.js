// Письмо и канатная дорога на одном плане. Даже на узком экране
// и при дробном сдвиге камеры ролик должен попасть на нить.
G.roam=true;G.fires.fill(true);
G.taken.jump=G.taken.skyNest=G.taken.skyChick=G.taken['guide-isles']=1;
await testPlace("isles",AERIE.keeper+13,"move",-AERIE.loft);
G.cam.h=AERIE.loft;testStep(25);
const s=northR(),a=W.north.aerie,p=POST_RANGE;
// На почте оба столба и две тумбы причалов продолжаются ниже настила.
const loftY=WORLD_UP-AERIE.loft,home=AERIE.keeper;
const wood=W.back.getContext("2d").getImageData(home-140,loftY-66,284,105);
const colour=(x,j)=>new Uint32Array(wood.data.buffer)[wood.width*(j+66)+x-home+140];
for(const d of [-1,1]){
  const pier=AERIE.docks[d===1?1:0]+d*13,corner=home+d*45;
  for(const [x,h] of [[pier,21],[corner,30]]){
    check("нагель под стойкой "+x,[6,h].every(j=>colour(x,j)===AERIE.bronze[4]));
  }
  const lamp=corner+d*14;
  for(let i=0;i<14;i++)if(!colour(corner+d*i,-60))throw Error("разрыв кронштейна");
  check("фонарь сбоку от гнёзд "+lamp,W.north.live.some(k=>
    k.kind==="skylamp"&&k.x===lamp&&k.y===-AERIE.loft-43));
}
const b=a.relay.getContext("2d").getImageData(0,0,a.relay.width,a.relay.height),k=b.width;
function rolling(){
  const u=swiftCourier(G.taken.skyInk,s.mail);
  const x=rn(lerp(p.l,p.r,u)),y=p.base+swiftCordY((x-p.l)/(p.r-p.l));
  return {x,y,u,on:b.data[4*(x+y*k)+3]===255};
}
check('у двери',P.x-AERIE.keeper-s.keeper.offset>=28&&s.keeper.face===1);
const cases=G.props.filter(q=>Math.abs(q.y+AERIE.loft)<2);
check("запас на оба шага у порога",cases.length>=2&&cases.every(q=>Math.abs(q.x-AERIE.keeper)>55));
check("остался свободен край схода",cases.every(q=>AERIE.docks.every(x=>Math.abs(q.x-x)>=24)));
const roller=rolling();
check("короб под западным колесом",roller.u<.06&&roller.on);
G.tip=G.banner=null;
stillShot("post-before");
use('Вигдис');clickText("Отправить");clickText("Проститься");
let prev=roller.x,samples=0,broken=false;
for(let n=0;n<245;n++){
  testStep();
  const c=rolling();
  broken||=!c.on||c.x<prev;prev=c.x;
  samples++;
  if(n===51||n===122||n===170||n===241){
    G.cam.x=camAt(AERIE.keeper+20+n*.33);
    G.tip=G.banner=null;
    stillShot("post-sent-"+n);
  }
}
check("колесо идёт по тросу",samples===245&&!broken);
check("посылка прибыла",rolling().u>.94&&s.mail===0&&G.taken.skyInk);
G.taken.skyAnswer=1;G.cam.x=camAt(AERIE.keeper+137);stillShot("post-home");
for(const dx of [-17,0,14]){
  hereAt(AERIE.keeper+dx,AERIE.loft);testStep(48);P.face=dx>0?-1:1;
  const delta=P.x-AERIE.keeper-s.keeper.offset;
  check('место для разговора '+dx,Math.abs(delta)>=27&&Math.sign(delta)===s.keeper.face&&G.prompt?.s==='Вигдис');
  stillShot('post-talk-'+dx);
}
hereAt(1753,AERIE.loft);testStep(38);
check('порог и путь к сундуку',!s.keeper.offset&&G.prompt?.s==='Открыть сундук');
use('Открыть сундук');testStep(162);
const box=cases.find(q=>q.k==='crate');
check("сундук и ящик раздельны",G.chests[2].open&&box.s==='ok');
P.face=1;press('light');testStep(17);stillShot("post-crate");testStep(54);
check("расколол ящик у пристани",box.s!=='ok'&&G.chests[2].open);
stride(AERIE.docks[1]);prompts();
check("можно сойти с почты",G.prompt?.s==='К Висячему колоколу');
for(const cv of [a.low,a.below]){
  if(!cv)continue;
  const row=j=>cv.getContext("2d").getImageData(0,j,cv.width,1).data;
  const rowData=row(cv.height-1).slice(0,4);
  check("без разрыва нижней кромки "+cv.height,row(cv.height-1).every((v,i)=>v===rowData[i%4]));
}
