G.taken.jump=G.taken.parry=G.taken['guide-ring']=G.taken['house-snorri']=1;G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("ring",99);G.god=false;P.hp=P.chip=maxHp();P.st=maxSt();P.flasks=flaskMax();
const A=COPPER,T=G.taken,s=northR(),a=s.cup;
G.roam=true;stride(A.horn);use("Трубить");clickText("Последний рог");
const b=s.battle;
let hits=0,rolls=0,heals=0,peak=0,num=0,gongs=0,wards=0;
function tap(q){I.press(q);I.release(q);}
const distance=f=>Math.abs(f.x-P.x);
const seen=new Set(),shot=k=>{if(!seen.has(k)){seen.add(k);stillShot("ring-duel-"+k);}};
for(let i=0;i<48000&&b.active&&P.hp>0;i++){
  const live=G.foes.filter(f=>!f.dead&&!f.gone),f=closest(live);
  const x=f?.x??A.centre,d=Math.sign(x-P.x)||1,dist=Math.abs(x-P.x);
  const m=P.state==='move'&&!P.air&&!P.drag;
  if((b.n>num||i%1500===0)){
    console.log(b.n,i,P.x|0,P.hp|0,P.st|0,P.flasks,P.state,'бойцов',live.map(q=>q.northKind+':'+(q.hp|0)+'.'+q.state).join(' '),'осталось',(b.set?.length||0)-b.count);
    num=b.n;
  }
  peak=Math.max(peak,live.length);
  const river=live.some(v=>{
    const z=v.atk;
    return v.state==='atk'&&z&&distance(v)<(z.reach||z.hi||66)+22&&v.t<z.to&&z.from-v.t<.15||
      v.state==='leap'&&distance(v)<55||v.state==='loose'&&distance(v)<68;
  });
  const drift=s.bolts.some(q=>!q.back&&Math.abs(q.x-P.x)<46&&q.vx*(P.x-q.x)>0)
    ||G.shots.some(q=>!q.back&&!q.stuck&&Math.abs(q.x-P.x)<47&&q.vx*(P.x-q.x)>0)
    ||s.marks.some(q=>Math.abs(q.x-P.x)<q.r+11&&q.delay-q.t<=.16&&q.t<q.delay);
  const foe=f&&!f.fake&&!f.stunned?.()&&f.northShield&&f.guarding()&&f.face===-d;
  const giant=live.find(q=>q.huge),a=giant?.atk;
  const danger=!!(giant&&giant.state==='atk'&&a&&giant.face*(P.x-giant.x)>0&&distance(giant)<a.reach+32&&giant.t<a.to);
  const blade=danger&&a.from-giant.t;
  const wind=danger&&blade<.49&&blade>0;
  const need=!!(P.flasks&&P.hp<maxHp()*.57);
  const retreat=need&&f&&dist<117&&live.every(q=>(q.x-P.x)*d>0)&&P.x-d*74>A.stops[0]+22&&P.x-d*74<A.stops[1]-22;
  const aim=retreat||P.state==='drink'&&f?-d:f?(dist>(f.huge?39:28)?d:0):Math.abs(P.x-A.centre)>16?d:0;
  I.kr=aim>0;I.kl=aim<0;
  if(m)P.face=d;
  if(m&&danger&&blade>0&&blade<.124&&a.parry!==false&&P.wardT>.51&&P.st>18&&!drift){
    tap('block');wards++;
  }else if(m&&P.st>7&&(river||drift)&&(!f||!f.stunned?.())){
    I.kl=d<0;I.kr=d>0;tap('roll');rolls++;
  }else if(m&&need&&(!f||dist>103&&!danger||giant&&giant.state==='getup'&&live.length===1)){
    tap("heal");heals++;
  }else if(!wind&&!retreat&&(m||/^atk/.test(P.state))&&f&&dist<(f.huge?65:51)&&P.st>(giant?29:13)&&i%5===0){
    tap(foe?'heavy':'light');hits++;
  }
  const last=b.gong;
  testStep();
  if(b.gong&&!last){gongs++;shot('gong');}
  if(i%71===0)drawFrame(.045);
  if(live.length>1&&dist<68&&num>0)shot(num);
  if(i%25===0&&b.n>=6&&f?.huge)shot('troll');
  if(b.rest&&b.n>0&&b.next<4.2&&b.next>3.9)shot('rest');
}
I.kl=I.kr=false;
console.log(b.n,b.slain,b.total,b.clear,peak,"врагов одновременно",hits,"нажатий атаки",rolls,"перекатов",wards,"подъёмов щита",heals,"попыток лечения",gongs,"раскатов",P.hp,P.flasks);
check('Круг без бессмертия',!G.god&&!b.active&&P.hp>0);
check('девять выходов',b.n===9&&T.ringRuns===1&&T.ringBest===9);
testStep(156);stillShot("ring-win");
