// Три двери одного зала. Проверяем сопряжение старых проёмов с
// новым уровнем, включая узкую полосу слева вне буфера пелены.
G.roam=true;G.fires.fill(true);G.taken.jump=G.taken.parry=G.taken['guide-throne']=1;
G.won.throne=true;
await testPlace("throne",2215);
G.foes=[];G.bossDead=true;G.passK=0;
const A=LASTHALL,H=W.hall,M=W.mistFrame,{ox,oy}=PASS;
const sample=(img,x0,y0)=>{
  const w=img.width,d=img.getContext('2d').getImageData(0,0,w,img.height).data;
  return (x,y)=>d[4*((y-y0)*w+x-x0)+3];
};
const wall=sample(W.back,0,-WORLD_UP),stone=sample(gateFar,ox,oy),near=sample(gateNear,ox,oy);
for(let x=PASS.ox-4;x<PASS.ox;x++){
  for(let y=-189;y<-34;y++)if(!wall(x,y))throw Error('пропуск на краю стены '+[x,y]);
}
for(let x=M.left+11;x<M.right-2;x++){
  const t=M.top[x-ox],f=M.floor[x-ox];
  if(!near(x,t-1)||near(x,t)||!stone(x,f)||!stone(x,f+1))throw Error('щель '+[x,t,f]);
}
check('порог непрерывен и идёт в перспективу',M.floor[2270-ox]<M.floor[2289-ox]);
for(const [x,p] of [[FPOS.gate,H.gate],[A.old,H.door],[A.veil,H.last]]){
  const west=sample(p.far,x-FGW.ox,-FGW.oy);
  for(let u=-27;u<30;u++)if(!west(x+u,hallSill(u)))throw Error('разрыв порога '+[x,u]);
  hereAt(x+35);testStep(56);northR().legendT=0;
  stillShot('throne-sill-'+x);
  const c=x===A.veil?sample(W.glimpse,ox,oy):sample(p.glimpse,x-FGW.ox,-FGW.oy);
  check('шлем виден сквозь косяк '+x,c(x+35,-30)<61&&c(x+35,-30)>35);
  check('целые фаски, подножие и накладка '+x,
    c(x+23,-29)>105&&c(x+46,-28)>105&&c(x+35,5)===255&&c(x+35,-106)===255);
  if(V.h>=225)check('весь щит в кадре '+x,V.gy+V.eh-168>18&&V.h-V.gy-V.eh>=26);
}
G.won.throne=G.bossDead=false;
hereAt(A.veil-84);testStep(76);G.passK=1;
for(let j=0;j<20;j++){
  G.t=j*.212;drawFrame(.04);
  const fog=sample(mistCv,ox,oy);
  for(let x=M.left+14;x<M.right-5;x++){
    const t=M.top[x-ox],f=M.floor[x-ox];
    if(fog(x,t-1)||fog(x,f))throw Error('туман прошёл сквозь доски');
    if(![0,1,2,3,4,5].some(i=>fog(x,t+i)))throw Error('полоса не закрыта '+[j,x,t]);
  }
}
check("пелена по притолоке и порогу",M.right-M.left>34);
