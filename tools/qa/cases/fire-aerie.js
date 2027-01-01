// Снимаем силуэт каждого колокола без ореола. Ни чаше, ни
// кисти нельзя пересекать стойку, подкосы и подвески по сторонам.
G.taken.jump=G.taken.parry=G.taken['guide-isles']=1;G.fires.fill(true);
await testPlace("isles",AERIE.west-28);G.foes=[];
const s=northR(),draw=g.drawImage,light=glowAt,pixel=northPixel;
const mm=document.createElement('canvas'),w=92,h=80,xc=46,yc=6;
mm.width=w;mm.height=h;
const c=mm.getContext('2d');
const frames=[AERIE.west,AERIE.east].map(x=>W.back.getContext('2d').getImageData(x-xc,WORLD_UP+rn(ground(x))-89-yc,w,h).data);
let t=null,stars=0;
g.drawImage=function(q){if(q===W.north.chime)t=g.getTransform();return draw.apply(this,arguments);};
glowAt=function(ctx,x,y,r,col){if(col!=='255,197,75')return light.apply(this,arguments);};
northPixel=function(x,y,w,h,col){if(col==='#ffe691'&&w===5&&h===1)stars++;return pixel.apply(this,arguments);};
function sample(j,n){
  const u=j?AERIE.east:AERIE.west,x=xc,y=yc+89-rn(ground(u));
  t=null;g.save();g.resetTransform();g.imageSmoothingEnabled=false;
  g.clearRect(0,0,w,h);
  swiftBellDraw(a=>a-u+x,b=>rn(b)+y,w);
  g.restore();
  if(!t||Math.abs(t.e-x)+Math.abs(t.f-yc)>.01)throw Error('шарнир · '+[u,n]);
  c.clearRect(0,0,w,h);c.drawImage(cv,0,0,w,h,0,0,w,h);
  const a=c.getImageData(0,0,w,h).data,q=testParts(mm,0);
  if(q.all.length!==1||q.all[0].sz<450)throw Error('разрыв подвеса · '+[u,n]);
  for(let i=(yc+4)*w;i<w*h;i++)if(a[i*4+3]>16&&frames[j][4*i+3]){
    throw Error('столкновение с рамой · '+[u,n,i%w,Math.floor(i/w)]);
  }
  return t.b;
}
const drawHint=()=>northStoryDraw(x=>x-AERIE.west+46,y=>rn(y)+80,w);
drawHint();
check('отметка ветра до первого звона',stars===1);
stars=0;
for(const j of [0,1]){
 const u=j?AERIE.east:AERIE.west;
 if(j){hereAt(u);use('Ударить');}
 else{
   press('jump');testStep(9);press('light');
   check('звон в прыжке',waitFor(()=>G.taken['tale-isles'],60)&&owns('feather'));
 }
 let prev=0,max=0,tail=0,called=false;
 for(let n=0;n<314;n++){
   const k=sample(j,n);
   if(Math.abs(prev-k)>.08)throw Error('скачок · '+[u,n,k]);
   prev=k;max=Math.max(max,Math.abs(k));
   if(!j&&s.afterglow>0){
     drawHint();
     if(!s.westT){
       tail++;
       if(Math.abs(k)>.035)throw Error('ложное качание');
       if(!called){hereAt(u);called=true;}
       if(sagaPrompt()?.s!=='Позвать ладью')throw Error('ложная подсказка');
     }
   }
   testStep();
 }
 check('рабочий ход без обрывов · '+u,max>(j?.19:.32));
 if(!j)check('перо без второй отметки',!stars&&tail>70&&owns('feather'));
}
for(const x of [AERIE.east,AERIE.west]){
  hereAt(x);check('вызов ладьи · '+x,sagaPrompt()?.s==='К Стрижиной почте');
}
