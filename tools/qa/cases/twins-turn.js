G.taken.jump=G.taken.parry=G.taken['guide-twins']=1;G.fires.fill(true);
await testPlace("twins",486);
const s=northR(),T=G.taken,S=G.foes.find(v=>v.saga==="sol"),M=G.foes.find(v=>v.saga==="mani");
use('туман');check('близнецы',waitFor(()=>G.inBoss&&S.state==='move'&&M.state==='move',415));
hereAt(889);testStep(16);stillShot("twins-hall");
check("два камня",BS.b&&s.slabs.sol.b===S&&s.slabs.mani.b===M);
check("день",S.x<LAND.axis&&M.x>LAND.axis&&twinHours(s)===0);
let busy=false,turns=0;
const seen=new Set(),cross=new Set();
for(let i=0;i<1450;i++){
  testStep();
  if(Math.abs(S.x-M.x)<43&&Math.abs(S.y-M.y)<48)throw Error('наложение бойцов '+S.state+'/'+M.state+' '+S.x+' '+M.x+' '+S.y+' '+M.y);
  for(const f of [S,M]){
    if(f.state==='wind'&&f.anim>.65&&!seen.has(f.saga)){stillShot('twins-wind-'+f.saga);seen.add(f.saga);}
  }
  for(const q of s.skyfire)if(q.age>.17&&!seen.has(q.kind)){stillShot('twins-'+q.kind);seen.add(q.kind);}
  if(s.cue&&!busy&&!turns&&s.day>8.6){stillShot('twins-edge');busy=true;}
  if(s.turnT){
    const c=rn(S.anim*8);
    if(!turns&&!cross.has(c)){cross.add(c);stillShot('twins-swap-'+c);}
    if(!(S.state==='cross'&&M.state==='cross'&&S.immune()&&M.immune()&&!s.skyfire.length))
       throw Error('атака в полёте');
  }
  if(s.turn!==turns){
    turns=s.turn;stillShot('twins-end-'+turns);
    check('размен '+turns,S.fly===false&&M.fly===false&&S.y===0&&M.y===0&&
      (S.x<M.x)===(turns===2)&&twinHours(s)===turns);
    if(turns===2)break;
  }
}
check('обе стихии',seen.has('ice')&&seen.has('fire'));
check('оба размена',turns===2);
