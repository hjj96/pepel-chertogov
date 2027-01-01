// Проверяем положение ладони после расчёта суставов, в координатах самой лавки.
G.taken['house-ranveig']=1;
// Перебираем вещи из сумки. В ARMS есть и эскизы без кнопок сенсорного управления.
const x=NORTH_TALES.refuge[0],arms=QUIVER;
await testPlace('refuge',x+18);
P.face=-1;testStep(67);use('Погладить');
check('у лавки',waitFor(()=>P.state==='pet',70));
let j=0,lo=Infinity,hi=-Infinity;
for(let i=0;i<137;i++){
  testStep();
  if(P.t<.62||P.t>1.7){heroPose();continue;}
  const k=arms[j++%arms.length];
  if(!BAG.arms.includes(k))BAG.arms.push(k);
  BAG.arm=k;refit();heroPose();
  const dx=P.wx(P.hand[0])-x,dy=P.wy(P.hand[1])-ground(x);
  if(!P.lastP.bare||!P.lastP.noShield||P.tip||P.L.shield&&!P.lastP.slung)
    throw Error('оружие у лавки '+k);
  if(!(dx>=1&&dx<=9&&dy>=-23&&dy<=-17))throw Error('рука мимо ушей '+[k,dx,dy]);
  lo=Math.min(lo,dx);hi=Math.max(hi,dx);
  const old=g.drawImage;
  try{
    g.drawImage=()=>{throw Error('оружие у лица Ранвейг '+k);};
    drawStake(v=>v,v=>v);
  }finally{g.drawImage=old;}
  if(j<=arms.length&&['hatchet','sword','anchor','scythe'].includes(k))stillShot('stroke-'+k);
}
check('ладонь движется над ушами, проверено оружия '+arms.length,j>=arms.length&&hi-lo>2);
