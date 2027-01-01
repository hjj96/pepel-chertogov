// Подъём одиннадцати звеньев до заземления, разряд и неоднократный
// поворот колеса. Измеряем первые спицы, чтобы не спутать их при повороте.
G.taken.jump=G.taken.parry=G.taken['guide-storm']=1;
G.roam=true;G.fires.fill(true);
await testPlace("storm",STORM.rods[0]);
G.foes=[];
const s=northR(),pixel=northPixel,line=northLine;
const links=[],spokes=[];
northPixel=function(x,y,w,h,c){
 if(c==='#121b27')links.push([x+2,y+2]);
 return pixel.apply(this,arguments);
};
northLine=function(x,y,u,v,c){
 if(c==='#9d5736')spokes.push([x,y,u,v]);
 return line.apply(this,arguments);
};
const dist=([x,y],[u,v])=>Math.hypot(u-x,v-y);
let fits=0;
for(const r of s.rods){
 const x=r.x,h=rn(ground(x));
 hereAt(x);use('Заземлить');hereAt(x+38);
 let prev;
 for(let n=0;n<126;n++){
   const off=76+rn(17*Math.sin(n*.13));
   links.length=lights.length=0;
   wireDraw(s,u=>rn(u-x+off),v=>160+rn(v)-h,150);
   if(links.length!==11||dist(links[0],[off-11,156])!==0)throw Error('скоба · '+x);
   for(let j=1;j<11;j++)if(Math.abs(dist(links[j],links[j-1])-3.1)>1.21)throw Error('звено · '+[x,j,n]);
   const tip=[links[10][0]-off,links[10][1]-160];
   if(prev&&dist(prev,tip)>4)throw Error('рывок цепи · '+[x,n,prev,tip]);
   if(n>=17&&dist(tip,[-11,-35])>.01)throw Error('крюк · '+[x,n]);
   if(!lights.some(a=>a.x===x&&a.y===ground(x)-STORM.high[r.i]+2&&a.r===52))
     throw Error('огонь на шпиле · '+[x,n]);
   prev=tip;fits++;
   testStep();
 }
 check('контакт после вспышки · '+x,wireOn(r.i)&&!r.pending);
}
check('положения цепей · '+fits,fits===504);
hereAt(STORM.bell-11,STORM.loft);
let phase,peak=0;
const gifts=northRelics();
for(let n=0;n<590;n++){
 if([4,64,92,481].includes(n))use("Повернуть");
 const cam=1190+rn(28*Math.sin(n/18)),x=STORM.bell-cam,y=204-STORM.loft-43;
 spokes.length=lights.length=0;
 squallLiving(u=>rn(u)-cam,v=>204+rn(v),290);
 if(spokes.length!==5)throw Error('спицы · '+n);
 for(const [a,b,u,v] of spokes){
  if(x!==a||y!==b||Math.abs(Math.hypot(u-x,v-y)-14)>.01)throw Error('втулка · '+n);
 }
 const [a,b,u,v]=spokes[0],phi=Math.atan2(v-b,u-a);
 if(n){
   const delta=(phi-phase+TAU)%TAU;
   if(!(delta>0&&delta<.14))throw Error('скачок колеса · '+[n,delta]);
   peak=Math.max(peak,delta);
 }
 phase=phi;testStep();
}
check('вращается без рывков',peak>.06&&G.taken.stormVoice);
check('один дар',northRelics()===gifts+1);
