// В Костнице сам факел должен следовать за плечом даже в нижней
// точке переката. Считываем трансформацию холста в момент отрисовки.
await testPlace('bone',261,'move',-NAVE.A);
const s=northR();
G.foes=[];G.props=[];G.calm=false;
const draw=g.drawImage,carry=LAND.heroBack;
let inHand=false,anchor,flames=[];
LAND.heroBack=(...args)=>{
  inHand=true;carry(...args);inHand=false;
};
g.drawImage=function(c,...args){
  if(inHand){
    const t=g.getTransform();
    anchor={x:t.e/V.q,y:t.f/V.q};
    flames.push({x:anchor.x+args[0]+(c.width>>1),y:anchor.y+args[1]+c.height});
  }
  draw.call(this,c,...args);
};
const poses=[
  ['move',.2],['move',.36,95],['move',.42,150],['block',.23],['jump',.34,61],
  ['drink',.43],['ladder',.66],['rest',.8],['downed',.15],
  ...Array.from({length:10},(_,i)=>['roll',.032*i+.034,167]),['die',.75]
];
const sheet=document.createElement('canvas'),wide=5,cw=188,ch=182;
sheet.width=wide*cw;sheet.height=ch*Math.ceil(poses.length*2/wide);
let n=0;
for(const f of [1,-1])for(const [state,t,v=0] of poses){
  Object.assign(P,{state,t,face:f,pf:f,x:1024+.33*f,y:-NAVE.A-(state==='jump'?34:0),
    vx:v*f,ph:t*7,lag:v?1.67:0,lad:{l:LADDERS[0],c:131,d:1},did:state==='downed',t1:0});
  s.lit=state==='block'?2:26;
  for(let i=0;i<2;i++){
    flames.length=0;
    G.cam.x=P.x+i*23.67;G.cam.h=-P.y-i*.33;
    G.ft+=.31;G.t+=.31;stepFires(.31);G.banner=G.tip=G.prompt=G.hint=null;G.cards=[];
    drawFrame(.016);
    const expect=(v,msg)=>{if(!v)throw Error([state,t,f,i,msg].join(' / '));};
    const halo=lights.filter(l=>l.color==='#ffa754');
    expect(flames.length===Number(state!=='die')&&halo.length===flames.length,'пламя и свет');
    if(!flames.length)continue;
    const a=anchor,p=flames[0],l=halo[0];
    const X=x=>PX(x-V.ex),Y=y=>PX(V.gy+V.eh+y);
    expect(Math.abs(a.x-X(P.wx(P.neck[0])))<.1&&Math.abs(a.y-Y(P.wy(P.neck[1])+P.lag+1))<.1,'плечо');
    expect((a.x-p.x)*f>12&&Math.abs(Math.hypot(p.x-a.x,p.y-a.y)-23)<2,'рукоять');
    expect(Math.abs(p.x-X(l.x))<.1&&Math.abs(p.y-Y(l.y)-7)<.1,'свет у головки');
  }
  const q=V.q;
  sheet.getContext('2d').drawImage(cv,rn(q*(P.x-V.ex-47)),rn(q*(V.gy+P.y+V.eh-80)),
    q*94,q*91,n%wide*cw,Math.floor(n/wide)*ch,cw,ch);
  n++;
}
__save(sheet,'fire-carry');
check('заплечный факел · '+n+' позы в двух положениях камеры',n===poses.length*2);

g.drawImage=draw;LAND.heroBack=carry;
const at=Fire.prototype.put,shots=[];
Fire.prototype.put=function(x,y,...a){
  if(this===fireSm||this===fireCold)shots.push({x:x+Math.floor(PX(V.ex)+1e-6),y:y-V.gy-Math.ceil(PX(V.eh)-1e-6),f:this});
  at.call(this,x,y,...a);
};
s.lit=0;
for(const [x,h] of [...NAVE.braziers,[514,NAVE.B]]){
  hereAt(x,h);
  shots.length=0;drawFrame(.016);
  const hits=shots.filter(v=>v.x===x&&v.y===-h-25);
  check('жаровня '+x+' / '+h,hits.length===1&&hits[0].f===(x===514&&G.taken.dryNave?fireCold:fireSm)
    &&lights.some(l=>l.x===x&&l.y===-h-37));
  if(x===514)G.taken.dryNave=true;
}
