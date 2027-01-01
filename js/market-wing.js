'use strict';
/* На поленнице рядом с лавкой Снорри сидит ворон из корчмы.
   Шагов под его капюшоном не слышно. Постоишь — примет за своего. */
const COURT_ROOK=855;
LANDS.refuge.birdTrust=r=>r.x0===COURT_ROOK&&wears('head:raven')&&P.state==='move'&&!P.air&&!P.sprint;
function courtBirdStep(s,dt){
  const q=s.guest;
  if(!q){
    const d=P.x-COURT_ROOK;
    if(Math.abs(d)>43||Math.abs(P.vx)>6||P.air||P.state!=='move'||!wears('head:raven')){
      s.befriend=0;return;
    }
    const r=RAVENS.find(r=>r.x0===COURT_ROOK);
    if(!r||r.s!=='sit'||r.gone)return;
    r.face=Math.sign(d)||r.face;
    if((s.befriend=(s.befriend||0)+dt)<.83)return;
    r.gone=true;
    if(s.saying?.k==='gudrun'||s.saying?.k==='snorri')s.saying=null;
    s.guest={r,t:0,x:r.x,y:r.y,face:r.face};s.befriend=0;
    snd('caw',r.x,.45);
    return;
  }
  const r=q.r;
  if(!r.gone){s.guest=null;return;}
  if(!LAND.birdTrust(r)||Math.abs(P.vx)>91||G.shake>2.5||q.t>5.85||Math.abs(P.x-COURT_ROOK)>171){
    s.guest=null;
    Object.assign(r,{s:'fly',x:q.x,y:q.y,t:0,face:q.face,vx:q.face*76,vy:-91,flap:1,ph:0,gone:false});
    snd('caw',r.x,.52);return;
  }
  q.t+=dt;
  courtBirdPosition(q);
  if(q.t>1.61&&!q.tap){
    q.tap=true;snd('knock',q.x,.19);
  }
  if(q.t>2.04&&!q.coins){
    q.coins=true;
    if(!G.taken.hoodGift){
      G.taken.hoodGift=1;G.taken.offerings=northRelics()+1;
      saveGame();snd('glint',P.x,.48);
      northTell('Ворон сунул за ворот медяк с тремя клювами. Теперь у тебя на один дар больше.',5);
      q.gleam=.62;
    }
  }
  if(q.gleam>0)q.gleam-=dt;
}
function courtBirdPosition(q){
  if(!P.head)return;
  const r=q.r,t=q.t,u=clamp(t/.83,0,1),k=smooth(u);
  // Считаем от клеток ткани. Капюшон дышит вместе с рыцарем, при
  // развороте его край на миг сдвигается чуть вбок.
  const a=rn(P.head[0])-1;
  let v=rn(P.head[1])-13;
  while(v<P.head[1]-3&&!P.buf.get(a,v))v++;
  const x=P.wx(a),y=P.wy(v)+(P.lag||0)+(P.sink||0);
  q.x=lerp(r.x0,x,k);
  q.y=lerp(r.y0,y,k)-Math.sin(u*Math.PI)*(19+Math.abs(x-r.x0)*.32);
  if(u===1)q.face=P.face;
}
function courtBirdDraw(s,X,Y,SX,SY){
  const q=s.guest;
  if(!q||!P.head||!q.r.gone||G.trans)return;
  // Передний план идёт уже после нового кадра рыцаря.
  courtBirdPosition(q);
  const {r,t}=q,u=clamp(t/.83,0,1);
  const p=ravenMood(r,t);
  const open=smooth(t/.12)*(1-smooth((t-.52)/.31));
  if(open>0)Object.assign(p,{open,up:Math.sin(t*31),tip:Math.cos(t*31)*46-10,tilt:lerp(-38,24,u),caw:0});
  p.bob=0;p.nod=smooth((t-1.42)/.19)*(1-smooth((t-1.65)/.3))*1.28;p.down=4.75;
  if(t>2&&t<2.35)p.caw=Math.sin((t-2)*Math.PI/.35);
  const b=r.buf.clear();
  const head=ravenArt(b,24,28,p);
  if(!G.taken.hoodGift&&t<1.91){
    const m=head[0]+4*p.look,n=head[1]+2;
    b.ellipse(m,n,1.8,1.7,hex('#ad5c2d'));b.rect(m-1,n-1,2,1,hex('#ffdd80'));
  }
  b.outline(EDGE);b.canvas(r.cv);
  g.save();g.translate(SX(q.x),SY(q.y));g.scale(q.face,1);g.drawImage(r.cv,-24,-28);g.restore();
  if(q.gleam>0){
    const j=rn(Math.sin(q.gleam/.62*Math.PI)*4),a=X(P.x)+P.face*5,h=Y(P.y)-24;
    northPixel(a-j,h,2*j+1,1,'#ffec9b');northPixel(a,h-j,1,2*j+1,'#fffbd9');
    addLight(P.x,P.y-23,24,'#ffe97b',q.gleam,.12);
  }
}
