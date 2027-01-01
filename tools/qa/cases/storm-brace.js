// Молниеотвод над обрывом. Асимметричные башмаки видны поверх
// облаков. Сверяем цвета металла с порогом и две ветви с медью.
G.roam=true;G.god=true;G.taken.jump=G.taken.parry=G.taken['guide-storm']=1;
G.fires.fill(true);
await testPlace("storm",2491);G.foes=[];
const l=W.north,s=northR(),gy=V.gy;
const paint=(cv)=>{
  const w=cv.width,d=cv.getContext('2d').getImageData(0,0,w,cv.height).data;
  return (x,y)=>d[4*(y*w+x)+3]||0;
};
const bk=paint(W.back),front=paint(W.front);
for(const r of RAVENS){
  const y=r.y0+WORLD_UP;
  check('под лапами '+r.x0,!bk(r.x0,y)&&!!bk(r.x0,y+1));
}
for(const side of [false,true]){
  const pic=squallBracket(side),m=testParts(pic,0),px=paint(pic);
  check('приклёпанный раскос '+side,m.all.length===1);
  const x=side?STORM.end+31:STORM.start-32,y=side?4:5,u=side?11:8,leg=side?22:32;
  for(let i=0;i<leg;i++){
    const a=side?x-u:x+u;
    if(px(u,i)<225||front(a,FRONT_UP+y+i)<225)throw Error('опора вне скалы '+[side,a,i]);
  }
}
for(let x=2247;x<=2567;x++){
  const [u,v]=squallFeedPoint(l,x);
  if(u!==x||!bk(u,v))throw Error('нет меди под искрой '+x);
}
check('ток идёт по линии',squallFeedPoint(l,2567)[1]===WORLD_UP-55);
const f=l.flags.find(r=>r[0]===2380);
const first=northPixel;let open=99;
northPixel=function(x,y){
  if(x>=2394)open=Math.min(open,y-(squallFeedPoint(l,x)[1]-WORLD_UP+2));
};
for(let i=0;i<1200;i++)squallTatter(...f,i*.083,.5+.5*Math.sin(i*.012));
northPixel=first;
check('зазор над флагом · '+open,open>=1&&open<10);
for(const n of [gy,112,132,147,168,181,300,gy]){
  V.gy=n;buildPassage();
  const far=paint(gateFar),near=paint(gateNear),{pin,turn}=W.jamb.charge;
  const [u,v]=squallFeedPoint(l,2567);
  check('заделка кабеля '+n,pin[0]+PASS.ox===u&&pin[1]+PASS.oy===v-WORLD_UP);
  for(const [a,b,close] of turn)if(!(close?near:far)(a,b))throw Error('нет клеммы '+[n,a,b,close]);
  const support=paint(squallBracket());
  for(let x=PASS.x1-15;x<=PASS.x1+PASS.cap+2;x++){
    const seat=rn(passY(Math.min(1,passT(x+.5)),0));
    if(!near(x-PASS.ox,seat-PASS.oy)||!support(x-STORM.start+32,seat-5))throw Error('стык с порогом '+x);
  }
  for(const t of [0,.16,.41,.62,.75,1,1.42]){
    G.taken.wire3=1;
    s.rods[3].hot=t;
    for(const a of [false,true])W.jamb.trim.paint(a,0,0);
  }
}
s.storm=120;
G.taken.stormVoice=1;G.embers=G.shown=789;
hereAt(2471);testStep(90);
check('навершие под счётчиком',V.gy+G.cam.h-W.jamb.crest>=Math.min(18,V.h+W.jamb.drop-202));
check('под ногами виден обрыв',V.h-V.gy-G.cam.h>=25.9);
stillShot('storm-brace');
G.calm=true;G.bossDead=G.won.storm=true;G.passK=0;
for(const x of [2615,2678,3243]){hereAt(x);testStep(42);stillShot('storm-cloud-'+x);}
