// Смола на двух видах оружия, 48 поз и два положения камеры.
// Измеряем точку касания и положение света в мировой системе координат.
await testPlace('wild',2500);
const s=northR();
G.foes=[];G.calm=false;s.once.wolf=1;s.dark=.95;s.wolf=12;s.gleam=6;
const poses=[
 ['move',.2],['move',.37,90],['move',.4,159],['jump',.34,30],['block',.23],['drink',.43],
 ...[.04,.105,.15,.19,.28].map(t=>['atk1',t]),
 ...[.13,.19,.26,.35].map(t=>['atk3',t]),
 ...[.05,.11,.155,.20,.25,.30].map(t=>['roll',t,166]),
 ['downed',.15],['rest',.8],['die',.75]
];
const put=Fire.prototype.put,flames=[];
Fire.prototype.put=function(u,v,o,k){
 if(this===fireSm&&o===411){
   const t=g.getTransform();
   flames.push({x:(t.e+t.a*rn(u))/V.q,y:(t.f+t.d*rn(v))/V.q});
 }
 put.call(this,u,v,o,k);
};
const sheet=document.createElement('canvas'),wide=6,cw=183,ch=138;
let n=0;
sheet.width=wide*cw;sheet.height=ch*Math.ceil(poses.length*2/wide);
for(const [d,weapon] of [[1,'sword'],[-1,'spear']]){
 if(!BAG.arms.includes(weapon))BAG.arms.push(weapon);BAG.arm=weapon;refit();
 for(const [state,t,v=0] of poses){
  Object.assign(P,{state,t,face:d,pf:d,x:2500+.33*d,y:ground(2500)-(state==='jump'?34:0),
   vx:v*d,ph:t*7,lag:v?1.67:0,did:state==='downed',t1:0});
  G.cam.x=P.x+d*23.67;G.cam.h=-P.y-d*.33;
  for(let i=0;i<2;i++){
    flames.length=0;G.ft+=.31;G.t+=.31;stepFires(.31);G.banner=G.tip=G.prompt=G.hint=null;G.cards=[];
    G.cam.x+=i*30.67;
    drawFrame(.016);
    const expect=(ok,msg)=>{if(!ok)throw Error([weapon,state,t,i,msg].join(' / '));};
    const lit=state!=='die'&&!!P.tip,halo=lights.filter(q=>q.color==='#ffb855');
    expect(flames.length===Number(lit)&&halo.length===flames.length,'смола');
    if(lit){
      const x=P.wx(lerp(P.hand[0],P.tip[0],.78));
      const y=P.wy(lerp(P.hand[1],P.tip[1],.78))+(P.lag||0);
      expect(Math.abs(flames[0].x-PX(x-V.ex))<.1&&Math.abs(flames[0].y-PX(y+V.gy+V.eh)-1)<.1,'клинок');
      expect(Math.abs(halo[0].x-x)<.01&&Math.abs(halo[0].y-y+5)<.01,'свет');
    }
  }
  const q=V.q,ctx=sheet.getContext('2d');ctx.imageSmoothingEnabled=false;
  ctx.drawImage(cv,rn(q*(P.x-V.ex-60)),rn(q*(V.gy+P.y+V.eh-78)),q*120,q*91,n%wide*cw,Math.floor(n/wide)*ch,cw,ch);
  n++;
 }
}
__save(sheet,'fire-resin');
check('горящая смола · '+n,n===poses.length*2);
s.gleam=0;hereAt(2530);
drawFrame(.016);
check('смола выгорела',!lights.some(l=>l.color==='#ffb855'));
for(const id of ['wild','bone']){
  if(id==='bone')await testPlace(id,261,'move',-NAVE.A);
  G.foes=[];
  const r=northR();
  r.shadow=paper(V.w+1,V.h+1);r.dark=.95;
  const pools=[],t=r.shadow.getContext('2d'),create=t.createRadialGradient;
  t.createRadialGradient=function(u,v,...a){
    pools.push([u+Math.floor(PX(V.ex)+1e-6),v-V.gy-Math.ceil(PX(V.eh)-1e-6)]);
    return create.call(this,u,v,...a);
  };
  let n=0;
  for(const p of G.props.filter(p=>p.k==='lamp'||p.k==='candela')){
    P.x=p.x-68;P.y=p.y;G.cam.x=camAt(p.x)+.33;G.cam.h=-p.y+.667;
    p.sh=n%2?.02:.04;
    pools.length=0;drawFrame(.016);
    if(!p.propLight||!lights.includes(p.propLight)||!pools.some(([x,y])=>x===rn(p.propLight.x)&&y===rn(p.propLight.y)))
      throw Error([id,p.x,p.y,'свет и тень'].join(' / '));
    n++;
  }
  check('фонари и свечи в темноте · '+id+' · '+n,n>0);
}
