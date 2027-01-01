// Центр светящегося стекла движется с ладонью и подвесом.
await testPlace("prison",480,"move",-GAOL.A);
const s=northR(),guards=s.guards,draw=g.drawImage,cvLamp=lanternArt(),lamps=[];
const sheet=document.createElement('canvas'),cw=188,ch=176;
sheet.width=4*cw;sheet.height=guards.length*ch;
g.drawImage=function(c,...args){
  if(c===cvLamp){
    const t=g.getTransform();
    lamps.push([t.e/V.q+args[0]+6,t.f/V.q+args[1]+10]);
  }
  draw.call(this,c,...args);
};
for(const [row,f] of guards.entries()){
  G.foes=s.guards=[f];P.x=f.x-76;P.y=f.y;roomAir(6);updRooms(.45);
  const offsets=[];
  for(const [i,d] of [-1,1,-1,1].entries()){
    f.face=d;f.vx=(i<2?24:71)*d;f.ph=i*1.1;f.t=.2;f.x+=d*2.67;
    for(let k=0;k<2;k++){
      G.cam.x=camAt(f.x)+i*17.331;G.cam.h=-f.y+i*.333;
      G.ft+=.24;G.t+=.24;stepFires(.24);G.banner=G.tip=G.prompt=G.hint=null;G.cards=[];
      lamps.length=0;drawFrame(.016);
      const halo=lights.filter(l=>l.color==='#ffc257');
      const [x,y]=gaolHand(f),X=x=>PX(x-V.ex),Y=y=>PX(V.gy+V.eh+y);
      if(halo.length!==1||lamps.length!==1)throw Error('пропал фонарь '+f.home);
      const [u,v]=lamps[0],[l]=halo;
      if(Math.abs(X(l.x)-u)>.1||Math.abs(Y(l.y)-v)>.1)throw Error('ореол '+f.home);
      if(Math.abs(X(x)-u)>4.1||Math.abs(Y(y)-v+12)>.1)throw Error('ладонь '+f.home);
      offsets.push(rn(X(x)-u));
    }
    const q=V.q;
    sheet.getContext('2d').drawImage(cv,rn(q*(f.x-V.ex-47)),rn(q*(V.gy+f.y+V.eh-71)),94*q,88*q,i*cw,row*ch,cw,ch);
  }
  check('подвес дозорного '+f.home,Math.max(...offsets)-Math.min(...offsets)>1);
  f.patrol.broken=true;lamps.length=0;drawFrame(.016);
  check('разбитый фонарь погас',!lamps.length&&!lights.some(l=>l.color==='#ffc257'));
}
__save(sheet,'fire-watch');
const stove=northFires('prison')[1];
G.foes=s.guards=[];
hereAt(stove.x-66,GAOL.B);roomAir(6);updRooms(.45);
for(const lit of [false,true]){
  G.fires[stove.i]=lit;
  testShot(lit?'gaol-stove-hot':'gaol-stove-cold');
  const pool=lights.filter(l=>Math.abs(l.x-stove.x)<34&&Math.abs(l.y+GAOL.B)<26);
  check('свет печи '+lit,pool.length===1&&pool[0].x===stove.x&&pool[0].color===(lit?'#ff9d4c':'#ef8233'));
}
