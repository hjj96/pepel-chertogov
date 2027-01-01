'use strict';
/* Очаг. Положение переднего борта совпадает с краем, за которым
   скрываются ноги героя. Одна и та же цепь держит котёл и качается. */
const KETTLE_X=3420;
const KETTLE_KICK=.29;
/* Ось над колонной, две касательные к ободу. По внутренней
   опускается цепь к ручке, снаружи ходит противовес. */
function kettleFrame(d){
  const anchor=KETTLE_X+d*91,radius=20,axle=anchor+d*radius;
  return {axle,anchor,radius,outer:axle+d*radius,post:KETTLE_X+d*162,cap:156,eye:127};
}
function kettleTackle(d,dx,dy){
  const frame=kettleFrame(d),{eye,anchor}=frame;
  const off=KETTLE_X+dx+d*74-anchor,drop=eye-81+dy;
  const length=Math.hypot(off,drop);
  const travel=rn(length-Math.hypot(17,eye-81));
  return {...frame,travel,weight:87+travel,length};
}
function kettleWheel(d,travel){
  return made('hearth-wheel-'+d+'-'+travel,()=>{
    const b=new Buf(51,51),r=KITCH.iron,g=KITCH.bronze;
    const c=25,{radius}=kettleFrame(d),phase=-d*travel/radius;
    larderPulley(b,c,c,radius+1,7+d+phase);
    for(let j=0;j<14;j++){
      const a=j*Math.PI/13,x=rn(c+radius*Math.cos(a)),y=rn(c-radius*Math.sin(a));
      b.ellipse(x,y,2.7,2.7,r[0]);b.ellipse(x,y,1.9,1.9,r[3]);
      b.rect(x-1,y-2,2,1,r[6]);if(j%2)b.set(x,y,r[0]);
    }
    b.ellipse(c,c,5,5,r[1]);b.ellipse(c,c,4,4,g[3]);
    b.rect(c-3,c-3,5,2,g[5]);b.rect(c-1,c-1,3,3,r[1]);b.set(c+2,c-2,g[7]);
    return b.outline(EDGE).canvas();
  });
}
function kettleWeight(){
  return made('hearth-weight',()=>{
    const b=new Buf(17,27),r=KITCH.iron,z=KITCH.bronze;
    b.ellipse(8,4,4,4,r[0]);b.ellipse(8,4,3,3,r[4]);b.ellipse(8,4,2,2,r[1]);
    b.poly([5,6,11,6,15,12,15,24,2,24,2,12],r[0]);
    b.poly([6,7,10,7,14,12,14,23,3,23,3,12],r[2]);
    b.poly([6,8,7,8,6,22,4,22,4,12],r[4]);
    b.rect(7,11,3,12,r[3]);b.rect(11,11,2,12,r[1]);
    for(const y of [12,21]){
      b.rect(2,y,13,3,z[1]);b.rect(3,y,11,2,z[3]);
      b.rect(3,y,6,1,z[5]);b.set(4,y,z[7]);b.set(11,y+1,z[2]);
    }
    return b.outline(EDGE).canvas();
  });
}
function kettleBlock(t,d,X,Y){
  const {axle,outer,anchor,cap,eye,weight,travel}=t;
  const h=Y(-LARDER.C),y=h-cap;
  // Нижние серьги движутся на разную высоту. Сумма длин
  // свободных ветвей остаётся постоянной до округления в пиксель.
  for(const [x,z,f] of [[X(outer),h-weight,-1],[X(anchor),h-eye,1]]){
    northPixel(x-1,y,3,z-y+1,'#141111');
    const off=(travel*f%6+6)%6;
    for(let k=y+off;k<=z;k+=6){
      const n=Math.min(6,z-k+1);
      northPixel(x-2,k,5,n,'#1a1819');northPixel(x-2,k,1,Math.min(3,n),'#87684e');
      northPixel(x-1,k,3,1,'#b09977');northPixel(x+1,k,1,n,'#53463a');
      if(n>4)northPixel(x-1,k+3,2,2,'#766251');
    }
  }
  g.drawImage(kettleWheel(d,travel),X(axle)-25,y-25);
  g.drawImage(kettleWeight(),X(outer)-8,h-weight-3);
  const x=X(anchor),v=h-eye;
  northPixel(x-5,v-9,11,11,'#181516');northPixel(x-4,v-8,9,7,'#4c403b');
  northPixel(x-4,v-8,9,1,'#a08767');northPixel(x-3,v-6,7,6,'#1d1715');
  for(const u of [x-3,x+2])northPixel(u,v-5,2,3,'#937450');
}
function kettleShell(){
  const shell=new Buf(176,87),lip=new Buf(176,87),x=88,y=20;
  const col=ramp('#0d0d0f #1e1514 #30201c #4a2d22 #643b27 #8b4f2c #ac6939 #c88955 #e1ae6e #ffdc92');
  const pat=ramp('#101113 #151619 #192021 #242d2b #383d35 #515649 #736c51 #9b8666 #c7b594 #e3cda9');
  const brass=KITCH.bronze;
  const handle=(u,v,d)=>{
    shell.noodle(u,v+5,u+27*d,v-28,u+13*d,v+9,4.6,4.6,pat[0]);
    shell.noodle(u,v+4,u+27*d,v-27,u+13*d,v+8,3.8,3.7,pat[4]);
    shell.noodle(u,v+3,u+27*d,v-27,u+13*d,v+6,1.5,1.5,col[7]);
    shell.line(u+d*13,v+8,u+d*4,v+17,pat[1],6);
    shell.line(u+d*13,v+7,u+d*4,v+14,col[5],4);
  };
  handle(x-59,y,-1);handle(x+59,y,1);
  shell.ellipse(x,y-2,66,13,col[0]);shell.ellipse(x,y-2,65,11,col[7]);
  shell.ellipse(x,y,62,11,pat[2]);shell.ellipse(x,y+1,60,8,KITCH.coal[3]);
  shell.ellipse(x,y+3,59,8,KITCH.bronze[4]);
  for(let i=0;i<178;i++){
    const u=hash2(i,39,771)*2-1,w=Math.sqrt(1-u*u),h=hash2(i,28,2)*2-1;
    shell.rect(x+u*57,y+2+w*h*7,i%3+1,1,brass[i%3+4]);
  }
  for(let j=49;j>=0;j--){
    const r=rn(58+6*Math.sin(j/15)-39*(j/51)**5);
    for(let i=-r;i<=r;i++){
      const u=i/r,a=Math.asin(u),mid=Math.cos(a),seed=hash2(i,j,171),q=col;
      const dip=rn(mid*9.5),v=y+j+dip;
      const ring=j===1||j===5||j===7||j===25||j===22;
      const arc=j>10&&j<21&&Math.abs(4+Math.sin(a*19)*4-(j-11))<1.12;
      const strap=Math.abs(Math.abs(u)-.77)*r<4||j<6||j>21&&j<26;
      const c=strap?pat:q;
      let l=3.9+seed*.8-2.7*(u+.19)**2+Math.cos(j*.099)*1.2+vnoise(i/6,j/5,51)*1.1;
      if(j>=34)l-=1.4;
      if(u<-.38&&u>-.51||u>.67&&u<.72)l+=1.55;
      if(u<-.47&&u>-.52||u>.87&&u<.94)l+=1.3;
      if(ring||arc&&!strap)l+=1.66;
      if(j===0||j===6||j===21||j===26)l-=1.92;
      if(j>43&&Math.abs(u)<.74)l+=clamp((j-42)*.88,0,4)*(1.08-Math.abs(u));
      lip.set(x+i,v,c[clamp(rn(l),1,9)]);
    }
  }
  for(let j=0;j<4;j++)for(let i=-66;i<=66;i++){
    const v=y+j+rn(9*Math.sqrt(1-(i/66)**2));
    lip.set(x+i,v,col[[8,5,4,2][j]-(i>9?1:0)]);
  }
  for(const d of [-1,1]){
    for(const j of [9,20,30]){
      const u=x+d*(j===9?48:49),v=y+j+4;
      lip.ellipse(u,v,2,2,pat[1]);lip.ellipse(u-1,v-1,1.7,1.7,col[6]);lip.set(u-1,v-2,col[9]);
    }
    lip.rect(x+d*48-3,y+1,7,4,pat[2]);lip.rect(x+d*48-2,y+2,5,1,col[5]);
  }
  const both=new Buf(176,87);both.d.set(shell.d);
  for(let i=0;i<lip.d.length;i++)if(lip.d[i])both.d[i]=lip.d[i];
  return {all:both.outline(EDGE).canvas(),lip:lip.canvas(),raw:both};
}
function kettleSwivel(s){
  const u=G.calm?0:Math.sin(s.time*1.41)*1.25;
  return [rn(u+(s.sway||0)*8*Math.sin(s.time*10)),rn(Math.abs(s.sway||0)*2)];
}
/* Удар черпаком кладёт котёл набок: замер, льёт и качается обратно. */
function kettleTip(s,dt){
  const q=s.tip,t=q.t+=dt;
  const k=t<.3?easeOut(t/.3):t<.9?1-.05*Math.sin((t-.3)*21):Math.exp(-(t-.9)*1.8)*Math.cos((t-.9)*6.4);
  s.tilt=q.d*.31*k;if(t>3.4){s.tip=null;s.tilt=0;}
}
/* Ось качания проходит через середину котла. Куда ушла ручка. */
function kettleEar(d,a){
  const c=Math.cos(a),z=Math.sin(a);
  return [d*74*c+37*z,-33-37*c+d*74*z];
}
function kettleLean(art,n){
  return made('hearth-lean-'+n,()=>{
    const b=new Buf(220,150);b.blitRot(art.raw,110,75,88,47,n/50);
    return b.canvas();
  });
}
function kettleDraw(s,X,Y,w,front=false){
  if(Math.abs(P.y+LARDER.C)>238||X(KETTLE_X)<-146||X(KETTLE_X)>w+146)return;
  const [dx,dy]=kettleSwivel(s),u=X(KETTLE_X)+dx,v=Y(-LARDER.C)-11+dy;
  const art=kettleDraw.cv||(kettleDraw.cv=kettleShell());
  if(front){
    if(s.dunk&&s.dunk.t>.7){
      g.drawImage(art.lip,u-88,v-80);
      northPixel(u-16,v-55,32,1,'#ffb452');
      for(let j=0;j<8;j++){
        const d=rn(12*Math.cos(j+G.ft*2));
        northPixel(u+d,v-57-rn(Math.abs(d)*.23),3,2,'#de7f33');
      }
    }
    return;
  }
  const lean=rn((s.tilt||0)*50),heat=s.heat||0;
  if(lean)g.drawImage(kettleLean(art,lean),u-110,v-108);
  else g.drawImage(art.all,u-88,v-80);
  // Первое звено выходит из неподвижной серьги под блоком,
  // последнее охватывает ручку даже в крайних точках качания.
  for(const d of [-1,1]){
    const [ex,ey]=kettleEar(d,lean/50);
    const rig=kettleTackle(d,dx+rn(ex)-d*74,dy+rn(ey)+70);kettleBlock(rig,d,X,Y);
    const x=X(rig.anchor),y=Y(-LARDER.C)-rig.eye;
    const a=u+rn(ex),b=v+rn(ey);
    northLine(x-1,y-1,a-1,b-1,'#0e0e10',3);
    for(let i=0;i<=9;i++){
      const j=rn(lerp(x,a,i/9)),k=rn(lerp(y,b,i/9)),r=1+i%2;
      northPixel(j-r,k-3,2*r+1,7,'#151315');northPixel(j-r,k-2,1,4,'#937450');
      northPixel(j-r,k-3,r+1,1,'#6a5441');northPixel(j+r-1,k-2,1,3,'#49362e');
    }
    northPixel(a-3,b+1,7,3,'#1b1513');northPixel(a-2,b+1,5,1,'#9b7955');
  }
  // При раскачке движется котёл, а не жар в поддоне под ним.
  for(const d of [-1,1])fireSm.put(X(KETTLE_X)+d*29,Y(-LARDER.C)-8,73.2+d*.11,.48+.34*heat);
  if(heat)for(const [o,k] of [[-44,.5],[-15,.86],[12,.92],[43,.56]])fireMid.put(X(KETTLE_X)+o,Y(-LARDER.C)-7,o*.13+9,k*heat);
  const t=G.ft;
  for(let j=0;j<41;j++){
    const a=j*7,tick=t*(1.9+(j%7)*.21),c=hash2(j,11,4);
    if(lean)break;
    const x=u+rn((c-.5)*99+Math.cos(tick*.35)*2);
    const y=v-59+rn(Math.sin(j*5+a)*3+Math.sin(tick));
    if(j%6===0){
      const spice=j%4?'#b7b344':'#e26f32';
      northPixel(x-4,y,8,3,'#614323');northPixel(x-3,y-1,6,2,spice);northPixel(x-1,y-2,3,1,'#eab963');
    }else if(Math.sin(tick+a)>.68)northPixel(x,y,3,1,'#f1c96b');
    else if(j%5===1)northPixel(x,y,3,1,'#7f3415');
  }
  for(const i of [-32,4,29])smokeAt(X,Y,KETTLE_X+i+dx,-LARDER.C-64,9,68-i*.24,.45);
  addLight(KETTLE_X+dx,-LARDER.C-62,89,'#ffae43',.25+.05*Math.sin(t*7),.26);
}

function kettleCatch(f){
  const s=northR();
  if(s.dunk||P.hp<=0||P.state==='die')return;
  /* На низком экране подхват или полёт к котлу проходят за шкалой
     здоровья. Заранее измеряем, сколько места потребуется над головой. */
  const follow=clamp((156-V.gy)/44,0,1);
  s.dunk={t:0,x:P.x,y:P.y,face:f.face,f,follow};
  f.scooped={at:f.duelT,x:P.x,y:P.y};
  pSet('jump');P.air=true;P.sprint=P.hopped=P.slashed=false;
  P.vx=P.vy=P.coyote=0;P.skip=P.left=null;P.leapV=184;P.inv=.18;
  snd('swing2',f.x);snd('tapIron',P.x,.66);
}
// Подъём идёт за черпаком. Когда герой отпущен, обычная физика
// продолжает прыжок с текущей высоты, даже если повариха уже пала.
function kettleCarry(s,dt,dir){
  const a=s.dunk,t=a.t+=dt,f=a.f;
  if(P.state==='die'||!G.inBoss||f.dead){s.dunk=null;return false;}
  const lift=clamp(t/.16,0,1),v=clamp((t-.16)/.62,0,1),pot=KETTLE_X+kettleSwivel(s)[0];
  const ax=northArenaX(f.x+a.face*94,16),ay=-LARDER.C-91;
  const x=lift<1?lerp(a.x,ax,smooth(lift)):lerp(ax,pot,v);
  const y=lift<1?lerp(a.y,ay,lift):lerp(ay,-LARDER.C-48,v)-Math.sin(v*Math.PI)*34;
  P.vx=clamp((x-P.x)/dt,-305,305);P.vy=clamp((y-P.y)/dt,-324,327);
  P.x=x;P.y=y;P.inv=.17;
  if(a.follow&&t<.26){
    const speed=7*a.follow*(1-smooth((t-.13)/.13));
    P.camH=Math.max(P.camH,Math.min(-y,LARDER.C+72*a.follow));
    G.cam.h+=Math.max(0,-y+(ROOM?.cam||0)-G.cam.h)*(1-Math.exp(-speed*dt));
  }
  const d=Math.abs(dir)>.3?Math.sign(dir):Math.sign(x-f.x)||a.face;
  if(t>.11&&(I.take('jump')||I.take('roll'))){
    // Успел оттолкнуться от самой чаши — опрокинул суп на хозяйку.
    f.escapeAt=f.duelT;f.splashed=t<KETTLE_KICK&&f.state==='attack';
    if(f.splashed){
      lordSpeak(f,'escape');
      f.spillX=(x-f.x)*a.face;f.spillY=y-f.y;
      snd('plash',x,.7);
    }
    s.dunk=null;P.face=d;P.vx=d*193;P.vy=t<.69?-147:-235;
    P.inv=.35;snd('jump');snd('tapIron',x,.55);
    FX.sparks(x,y,d,6);return true;
  }
  if(v>=1){
    if(!a.splash){
      a.splash=true;snd('sizzle',x,.8);snd('plash',x,.6);s.sway=.96;shake(2.4);
      for(let j=0;j<21;j++)part(x+rnd(-14,14),-LARDER.C-69,rnd(-90,96),rnd(-151,-33),.47,
        KITCH.bronze[j%4+4],{g:379,s:j%2+1});
    }
    if(t>1.17){
      s.dunk=null;P.inv=0;
      northDamage('fire',{x:P.x-14*d,unblock:true,dmg:22,stam:22,push:88});
      if(P.state!=='die'){
        P.vx=d*157;P.vy=-176;P.inv=.67;P.air=true;
        if(P.state!=='jump')pSet('jump');
      }
    }
  }
  return true;
}
function kettleBlind(f){
  const age=f.duelT-f.escapeAt;
  return f.splashed&&age>=.16&&age<1.38&&f.action==='cast'&&(f.state==='attack'||f.state==='recover');
}
function kettleSignal(s,X,Y,w){
  if(!s.dunk)return;
  const words=V.touch?'Вверх!':I.pad?'Прыжок · A':'Прыжок · W',k=textWidth(words)+19;
  const px=X(P.x),py=Y(P.y);
  const x=clamp(w/2-k/2,4,w-k-4),y=py<72&&Math.abs(px-w/2)<k/2+24?clamp(py+22,39,V.h-48):8;
  plaque(x,y,k,17,'bronze');drawText(g,words,x+rn(k*.5),y+4,hex('#fff1bd'),.5);
  const bar=t=>rn((k-6)*clamp(1-t/1.17,0,1)),t=s.dunk.t;
  northPixel(x+3,y+15,bar(t),1,t>.81?'#e76a33':'#ffce64');
  if(t<KETTLE_KICK)northPixel(x+3+bar(KETTLE_KICK),y+14,bar(t)-bar(KETTLE_KICK),2,'#fff9ce');
}
/* У стены для третьей тарелки нет места. В ладони и в полёте
   одна и та же стопка, снизу вверх. */
function kettleVolley(f){
  const x=northArenaX(f.targetX??f.x,12),plates=[[x,0]];
  if(f.phase===2)for(const d of [-1,1]){
    const a=northArenaX(x+d*63,12);
    if(Math.abs(x-a)>=29)plates.push([a,d<0?.65:1.55]);
  }
  return plates;
}
function kettleRound(f){
  const s=northR();
  for(const [i,[x,k]] of kettleVolley(f).entries())larderFlight(s,f,x,null,k,i*f.face);
  s.sway=.42;
}
function kettleFeast(f){
  if(!G.taken.plumSupper||f.tasted||f.state!=='move'||f.phase!==2||northR().dunk)return;
  f.tasted=true;f.vx=0;f.begin('taste',2.92);f.cd=.69;
  snd('snoreIn',f.x,.42);
  FX.text(f.x,f.y-f.tall-4,'Сливовый… Как у мамы.',C.gold[2]);
}
function kettleStep(s,dt){
  if(s.sway>0)s.sway=Math.max(0,s.sway-dt*.72);
  if(G.bossDead){s.dishes.length=0;s.dunk=null;return;}
  if(s.dunk&&s.dunk.t>.76&&Math.random()<dt*29){
    part(P.x+rnd(-17,17),-LARDER.C-65,rnd(-56,56),rnd(-88,-18),.48,KITCH.milk[6],{g:82,s:2});
  }
}
