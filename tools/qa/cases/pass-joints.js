// Нижнюю грань берём до обводки, без падающей тени.
G.roam=true;G.taken.jump=G.taken.parry=G.taken['guide-pass']=1;G.fires.fill(true);
await testPlace("pass",200);
const back=testParts(W.back);
const loose=back.all.filter(a=>a.sz>=2&&!a.weighted);
if(loose.length)throw Error('оторванный рисунок '+JSON.stringify(loose.slice(0,4)));
check('еловый бор и наст',!loose.length);
// Нижний ряд льдин сливается с тенью, без светлой полосы над дном.
for(const p of PITS){
  const w=p.x1-p.x0+1,y=FRONT_UP-rn(heightAt(p.x0))+93;
  const px=W.front.getContext('2d').getImageData(p.x0,y,w,2).data;
  check('основание шипов '+p.x0,px.subarray(0,w*4).every((v,i)=>v===px[i+w*4]));
}
// У левого края льдины подъём ещё не закончился.
const line=northLine,starts=[];
northLine=(x,y,u,v,c)=>{if(c==='#7fcbd5')starts.push([x,y]);};
passCracks({ice:[{x:3230,t:.54}]},x=>x-3150,rn,160);
northLine=line;
check('осколки на склоне',starts.length===9&&starts.every(([x,y])=>y===rn(ground(3150+x))+1));
// Проверяем рисунки отдельно от елей и скал. Сквозная щель внутри
// сруба и оборванный подкос не обязаны давать отдельный островок.
{
  const hut=new Buf(160,150),rack=new Buf(230,216);
  passCabin(hut,80,140,27);
  for(let i=-46;i<=46;i++)for(let h=3;h<=94-Math.abs(i);h++){
    if(!hut.get(80+i,140-h))throw Error('щель в срубе '+[i,h]);
  }
  for(const d of [-1,1]){
    const tip=hut.get(80+14*d,140-68);
    check('рог на фронтоне '+d,tip===mix(IVORY[4],FIRN[2],.18));
  }
  passAltar(rack,114,196);
  for(const d of [-1,1]){
    for(let i=0;i<=53;i++){
      const u=114+d*rn(lerp(22,4,i/53));
      if(!rack.get(u,196-40-i))throw Error('подкос под черепом '+[d,i]);
    }
    for(let i=0;i<=60;i++)if(!rack.get(114+i*d,196-92))throw Error('паз притолоки '+[d,i]);
    for(let i=86;i<=92;i++)if(!rack.get(114+54*d,196-i))throw Error('конец шнура '+[d,i]);
  }
  check('подвесы под черепом',antlerHooks.every(([i,h])=>rack.get(114+i,196-h)));
  // Скалой можно скрыть обрыв цепи, поэтому проверяем и материал.
  const entrance=new Buf(240,180),u=120+PASS_RIDGE.lamp;
  passHaven(entrance,120,150,true);
  for(let i=16;i<=34;i++){
    if(!HUE.iron.includes(entrance.get(u,150-98+i)))throw Error('цепь у входа '+i);
  }
}
const decks=G.props.filter(p=>p.K.deck),trees=G.props.filter(p=>p.k==='driftFir');
for(const p of [...decks,...trees]){
  const off=p.x-p.ax,up=p.ay-rn(p.y),c=testParts(p.raw.canvas(),up,off),pieces=c.all.filter(a=>a.sz>=3);
  if(pieces.length!==1||!pieces[0].weighted)throw Error('нет опоры '+p.x+' '+JSON.stringify(pieces.slice(0,5)));
  if(!p.K.deck)continue;
  const e=ledge(p.id),r=p.rung;
  const pillars=[e.x0+3,e.x1-3];
  const own=!!deckPlan(p.o); // ладья на волоке и ледяной козырёк вместо лесов
  if(!own&&e.x1-e.x0>=240)pillars.push(p.x);
  const links=[...pillars,r-6,r+6],id=pieces[0].m;
  for(const x of links){
    for(let y=-e.h;y<=rn(ground(x));y++){
      if(c.id(x-off,y)!==id)throw Error('обрыв стойки '+p.id+' '+[x,y]);
    }
  }
  for(const x of pillars){
    for(let u=x-6;u<=x+6;u++){
      if(!c.id(u-off,rn(ground(u))))throw Error('щель под камнем '+u);
    }
  }
  let steps=0;
  for(let y=-e.h+12;y<rn(ground(r))-2;y++){
    const span=Array.from({length:9},(_,j)=>!!c.id(r-4+j-off,y)).filter(Boolean).length;
    if(span===9)steps++;
    else if(span&&!own)throw Error('посторонний предмет на лестнице '+[r,y,span]);
  }
  check('помост на опорах и целые перекладины '+e.id,steps>=12&&(own||steps%2===0));
}
check('три вышки и одиннадцать елей',decks.length===3&&trees.length===11);
const posts=new Buf(LEVEL_W,WORLD_UP+50);
passFence(posts,272,362,242);
check('от костра до свеса',PASS_RIDGE.window-66-northFires('pass')[0].x>=20);
for(const [a,z] of [[905,971],[5092,5150]])passFence(posts,a,z,a);
for(const [i,r] of RAVENS.entries()){
  const x=r.x0,y=r.y0,q=rn(ground(x));
  if([0,1,6].includes(i)){
    for(const d of [-1,0,1])if(posts.get(x+d,WORLD_UP+y)||!posts.get(x+d,WORLD_UP+y+1))throw Error('не на стойке '+x);
  }else if(x===PASS_BELL)check('поперечина над колоколом',y===q-72);
  else if(PASS_WAVES.includes(x))check('на оголовке, не на ленте',y===q-37);
  else if(r.perch)check('край кувшина',r.perch.k==='jar');
  else check('скала под птицей '+x,!back.id(x,y)&&!!back.id(x,y+1));
}
G.foes=[];
for(const x of [128,598,935,2068,2424,3456,4182,4700,4851,5650,6672]){hereAt(x);stillShot('pass-joints-'+x);}
const sled=testParts(WORKS.rimeTrap,50-rn(ground(PASS_WING)),PASS_WING-47);
for(const i of [25,67]){
  const y=rn(ground(PASS_WING+i-47));
  for(let h=1;h<=38;h++)if(!sled.id(i,y-h))throw Error('стойка саней '+[i,h]);
}
check('полоз и спинка саней',sled.all.length===1&&sled.all[0].weighted);
