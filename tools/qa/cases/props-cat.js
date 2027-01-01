// FRAMES=1 node run.cjs props-cat fire-lid larder-cat
G.taken.jump=G.taken.parry=G.taken['guide-refuge']=1;
const x=NORTH_TALES.refuge[0],T=G.taken;
await testPlace('refuge',x+130);
const s=northR(),bed=rn(ground(x))-CAT_BED;
const back=W.back.getContext('2d').getImageData(x-10,WORLD_UP+bed,28,1).data;
check('подстилка перед ясенем',back.every((n,i)=>i%4!==3||n===255)&&!BUSHES.some(b=>Math.abs(b.x-x)<b.w/2+15));
function body(label,air=0){
  const b=MURLYK.b,D=b.d,w=b.w;
  let top=b.h,bottom=0,paws=0,all=0,start;
  for(let i=0;i<D.length;i++)if((D[i]>>>24)===255){
    const j=i/w|0;
    if(i%w>=16)top=Math.min(top,j); // Хвост может подняться выше ушей.
    bottom=Math.max(bottom,j);
    if(j===b.h-3)paws++;
    all++;start=i;
  }
  if(bottom>b.h-3||!air&&(paws<3||bottom!==b.h-3)||top<2)throw Error(label+' лапы '+paws+', контур '+top+'…'+bottom);
  const stack=[start],seen=new Set(stack);
  while(stack.length){
    const k=stack.pop();
    for(let d of [-w,0,w])for(let n of [-1,0,1]){
      const i=k+d+n;
      if(!seen.has(i)&&(D[i]>>>24)===255){seen.add(i);stack.push(i);}
    }
  }
  if(seen.size!==all)throw Error(label+' оторвалось '+(all-seen.size)+' пикс.');
  return bottom-top+1;
}
let high=0,low=100;
for(let i=0;i<18*60;i++){
  const t=i/60;
  northPet(90,86,false,'refuge',{time:t});
  const h=body('сон '+i);
  high=Math.max(h,high);low=Math.min(h,low);
}
check('сон и потягивание '+low+'…'+high,low>=9&&low<=11&&high>low&&high<=19);
s.time=6.1;testStep(21);check('в одиночестве дремлет',!s.catUp);
T['house-ranveig']=1;testStep(20);check('заметил Ранвейг',s.catUp>.92&&s.catLook>.92);
const gifts=northRelics();
hereAt(x-16);use('Погладить');
testStep(5);pSet('move');P.vx=0;testStep(90);
check('отмена до первого касания',P.state==='move'&&P.x<x&&!s.purr&&!northTaleDone('refuge')&&northRelics()===gifts);
for(const d of [-1,1]){
  hereAt(d<0?x-18:x+28);P.face=-d;testStep(27);
  check('взгляд на гостя '+d,d*s.catLook>.9);
  stillShot('cat-visit-'+d);
  use('Погладить');
  check('опустился у края '+d,waitFor(()=>P.state==='pet',70)&&P.face===-1&&P.x===x+25&&s.purr>2);
  if(d<0)check('подарок ждёт касания',!northTaleDone('refuge'));
  for(let i=0;i<147;i++){
    testStep();
    northPet(80,90,false,'refuge',s);body('погладить '+i);
    if(i===46)stillShot('cat-stroke-'+d);
  }
  check('пряжку подарили один раз',northRelics()===gifts+1);
  check('награда сохранилась',readSave(null,G.roam?ROAM_KEY:KEY)?.taken['tale-refuge']);
  check('можно погладить снова '+d,P.state==='move'&&northTaleDone('refuge')&&northStoryPrompt(s)?.s==='Погладить кота');
  T.goldenTail=1;
}
hereAt(CANDLE_SEAT-18);check('Ранвейг свободна',G.prompt?.s==='Ранвейг');

for(let i=0;i<=60;i++){
  const k=i/60,air=i<60?Math.sin(k*Math.PI):0;
  northPet(80,90,false,'burrow',{time:k,mews:0},1,0,air);body('прыжок '+i,air);
  northPet(80,90,false,'burrow',{time:k,mews:0,purr:2.6-k},1,rn(4*k));body('ужин '+i);
}
