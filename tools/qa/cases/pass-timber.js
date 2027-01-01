G.taken.jump=G.taken.parry=G.taken['guide-pass']=1;G.fires.fill(true);
await testPlace("pass",155);
const s=northR(),T=G.taken;
G.foes=[];
testStep(18);
function breakDeck(i){
 const l=LEDGES0[i];hereAt(l.x0-25);
 for(let j=0;j<7&&!l.off;j++){
   // На последней вышке порыв может сбить героя между ударами.
   if(s.wind>.4||P.state==='downed'){
     check('переждал порыв',waitFor(()=>s.wind<.4&&!P.air&&P.state==='move',240));
   }
   stride(l.x0-25);P.face=1;press("light");testStep(65);
 }
 testStep(87);
 check("рухнул "+i,l.off&&LADDERS[i].off&&!LEDGES.includes(l));
 const q=i===1?s.prizes.find(q=>q.k==='shard3'):G.chests[i===2?1:0];
 check("вещь на дороге",!q.h&&Math.abs(yOf(q)-ground(q.x))<1);
 stride(q.x);
 if(i===1){use("Обломок");testStep(99);check("обломок сохранён",T.shard3);}
 else{use('Открыть сундук');testStep(137);check("открыт",q.open);}
 stillShot('pass-timber'+i);
 // Проверяем фактический оттиск каждой осевшей щепки отдельно,
 // чтобы соседние доски и камни не могли замаскировать просвет.
 const draw=g.drawImage;
 let seen=0;
 try{
   g.drawImage=(cv,x,y)=>{
     for(const a of testParts(cv,-y,x).all){
       if(!a.weighted&&a.sz>2)throw Error('щепка над настом '+[x+a.x0,a.y1]);
       seen++;
     }
   };
   for(const bit of G.bits){
     if(bit.still&&bit.prop==='wood'&&bit.x>l.x0-150&&bit.x<l.x1+150){
       drawScrap(bit,rn(bit.x),rn(bit.y));
     }
   }
 }finally{g.drawImage=draw;}
 check('обломки касаются наста '+i,seen>0);
}
for(let i=0;i<3;i++)breakDeck(i);
