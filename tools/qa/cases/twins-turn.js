/* Двор живёт по часам: полдень или полночь, потом близнецы меняются местами.
   Тела не накладываются, в полёте никто не бьёт, обе стихии звучат. */
G.taken.jump=G.taken.parry=G.taken['guide-twins']=1;G.fires.fill(true);
await testPlace("twins",486);
const s=northR(),T=G.taken,S=G.foes.find(v=>v.saga==="sol"),M=G.foes.find(v=>v.saga==="mani");
use('туман');check('близнецы',waitFor(()=>G.inBoss&&S.state==='move'&&M.state==='move',415));
hereAt(889);testStep(16);stillShot("twins-hall");
check("два камня",BS.b&&s.slabs.sol.b===S&&s.slabs.mani.b===M);
check("день",S.x<LAND.axis&&M.x>LAND.axis&&twinHours(s)===0);
let turns=0,order=true,main=0,near=0;
const seen=new Set(),cross=new Set(),hours=[];
for(let i=0;i<2700;i++){
  testStep();
  /* прыжок через рыцаря и обмен проходят высоко над вторым; на земле скользящий
     проносится мимо за мгновение, но двое не стоят друг в друге */
  near=!S.fly&&!M.fly&&Math.abs(S.x-M.x)<30&&Math.abs(S.y-M.y)<48?near+1:0;
  if(near>30)throw Error('наложение бойцов '+S.state+'/'+M.state+' '+S.x+' '+M.x+' '+S.y+' '+M.y);
  for(const f of [S,M]){
    if(f.state==='wind'&&f.anim>.65&&!seen.has(f.saga)){stillShot('twins-wind-'+f.saga);seen.add(f.saga);}
    if(['noon','night'].includes(f.action)&&f.state==='attack'&&main<=turns){main=turns+1;hours.push(f.action);stillShot('twins-'+f.action);}
  }
  for(const q of s.skyfire)if(q.age>.17&&!seen.has(q.kind)){stillShot('twins-'+q.kind);seen.add(q.kind);}
  if(s.turnT){
    const c=rn(S.anim*8);
    if(!cross.size)order=S.x<M.x;
    if(!cross.has(c)){cross.add(c);if(!turns)stillShot('twins-swap-'+c);}
    if(!(S.state==='cross'&&M.state==='cross'&&S.immune()&&M.immune()&&!s.skyfire.length))
       throw Error('атака в полёте');
  }
  if(s.turn!==turns){
    turns=s.turn;stillShot('twins-end-'+turns);cross.clear();
    check('размен '+turns,S.fly===false&&M.fly===false&&S.y===0&&M.y===0&&
      (S.x<M.x)!==order&&twinHours(s)===turns);
    if(turns===2)break;
  }
}
check('полдень, потом полночь',hours.join()==='noon,night');
check('оба размена',turns===2);
