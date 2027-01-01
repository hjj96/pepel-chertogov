'use strict';
/* Две заставы над облаками. Перед вылетом стрижа медь разогревается
   по одной заклёпке на каждую замкнутую мачту. Синяя лента на хвосте —
   ответ из дома. Приход определяется по сохранённому письму. */
const BRASS_POST={
  storm:{x:1358,h:167,origin:1332},
  isles:{x:1776,h:369,origin:1727}
};
function postKeeper(){
  return {offset:0,face:1,phase:0,stride:0};
}
// Смотрительница уступает порог. Под ним может проходить другая
// дорога. Шаги оттуда не должны увлекать за собой хозяйку.
function postWelcome(s,dt,x,h){
  const v=s.keeper,dx=P.x-x;
  const near=!s.skiff&&Math.abs(P.y+h)<34;
  if(near&&(Math.abs(dx)>6||!v.side))v.side=Math.sign(dx)||1;
  const side=v.side||1,dist=Math.abs(dx);
  const target=near?-side*28*smooth((56-dist)/46):0;
  const d=clamp(target-v.offset,-dt*98,dt*98);
  v.offset+=d;
  v.phase+=d*TAU/24;
  v.stride=lerp(v.stride,Math.min(1,Math.abs(d)/(dt*56+.001)),1-Math.exp(-19*dt));
  if(near&&Math.abs(dx-v.offset)>3)v.face=Math.sign(dx-v.offset);
}
// Оба кронштейна держатся за боковой брус. Тяга уходит в стену.
// Старый настил оставляет под крыльями просвет до колеса и до фонаря.
function brassSeat(b,id){
  const {x,h,origin:a}=BRASS_POST[id],y=WORLD_UP-h;
  const r=AERIE.rail,c=AERIE.bronze;
  brace(b,a,y+17,x,y+1,4,311,{r});
  joist(b,a,x+10,y,4,312,{r});
  b.rect(x-7,y,14,2,c[3]);b.rect(x-6,y,12,1,c[6]);
  b.rect(x+6,y-2,3,7,r[0]);b.set(x+7,y-1,c[7]);
  swiftRivet(b,x,y+3);
}
function brassSprite(phase,fly,sleep,lit,reply){
  const b=new Buf(52,52),x=29,y=28;
  const r=AERIE.bronze,c=AERIE.blue,steel=ramp('#111620 #243442 #455666 #76918f #99b4ab #cce2c2');
  const angle=Math.sin(phase*TAU/12),z=rn(sleep?2:fly?.7*angle:0);
  // Суставы видны с обеих сторон тела. Начиная с локтя, каждое
  // из трёх лезвий следует за изгибом соседнего пера.
  function wing(far){
    const u=x+(far?1:-1),v=y-6+(far?-2:0);
    const k=fly?angle:.14;
    const ax=u+(far?4:-6),ay=v-rn(k*8);
    const bx=ax-(far?3:7),by=ay-rn(8*k+(fly?2:-2));
    const a=far?steel:r;
    b.line(u,v,ax,ay,a[0],4);b.line(u,v-1,ax,ay-1,a[4],2);
    for(let i=2;i>=0;i--){
      const X=bx-i,Y=by+i*2;
      b.poly([ax-i,ay+i-3,u+1,v+i,X,Y+1],a[1]);
      b.line(ax,ay-2+i,X,Y,a[far?3:5-i],2);
      b.set(X+1,Y,a[far?4:6]);
    }
    b.ellipse(ax,ay,1.8,1.8,a[2]);b.set(ax,ay,a[5]);
  }
  wing(true);
  for(const d of [-1,1]){
    if(!fly){
      const a=x+d*2;
      b.line(a,y-5,a-1,y-2,steel[2],2);
      b.line(a-1,y-1,a+2,y-1,r[4]);
    }
    b.line(x-6,y-5,x-16,y-4+d*3,r[1],3);
    b.line(x-6,y-6,x-16,y-5+d*3,r[d>0?4:6]);
  }
  if(reply){
    const tip=y+rn((fly?angle*3:1)),u=x-11;
    b.path([u,y-6,u-2,y-2,u-5,tip,u-9,tip-1],c[2],2);
    b.path([u,y-7,u-2,y-3,u-5,tip-1,u-9,tip-2],c[6]);
    b.set(u,y-7,c[7]);
  }
  b.ellipse(x,y-6,9,4,r[1]);b.ellipse(x+1,y-6,8,3,r[4]);
  b.line(x-2,y-4,x+5,y-4,r[6]);
  for(let i=0;i<4;i++){
    b.set(x+3+i,y-5,r[2]);b.set(x+3+i,y-4,r[5+i%2]);
  }
  const X=x+7,Y=y-10+z;
  b.ellipse(X,Y+1,4,4,r[1]);b.ellipse(X,Y,4,3,r[5]);
  b.line(X-2,Y-3,X+2,Y-3,r[7]);
  b.poly([X+2,Y,X+8,Y+1,X+3,Y+2],steel[4]);
  b.rect(X-1,Y-1,4,3,steel[0]);
  if(!sleep){b.rect(X,Y,2,1,lit?c[7]:r[5]);if(lit)b.set(X+1,Y-1,c[6]);}
  wing(false);
  b.ellipse(x,y-6,3,3,r[1]);b.ellipse(x,y-6,2,2,r[4]);
  b.set(x,y-7,r[7]);b.set(x,y-6,steel[1]);
  if(lit)b.set(x,y-6,c[7]);
  b.outline(INK);
  return {cv:b.canvas(),x,y};
}
const brassFrames=new Map();
function brassFlight(s){
  const q=BRASS_POST[s.id],T=G.taken;
  if(!q)return;
  const storm=s.id==='storm';
  const flying=s.copper!=null&&s.copper<3.32;
  const home=storm?(!T.stormVoice||T.skyReply):(T.stormVoice&&!T.skyReply);
  if(!home&&!flying)return;
  const progress=flying?s.copper:0,k=clamp((progress-.58)/2.74,0,1);
  const lit=flying||!storm||wireCount()===4||T.skyReply;
  const trill=!!(s.turn>0&&T.skyReply&&!flying);
  const fly=flying&&k>.062;
  let x=q.x,y=-q.h;
  if(k>0){
    // Сначала почти вертикально над флюгером. Набрав высоту,
    // уходит по ветру мимо троса, не пряча стража и колеса.
    const up=14*smooth(k/.063)+(storm?41:69)*smooth((k-.016)/.217);
    x+=rn(18*smooth(k*5)+470*k*k);
    const swoop=storm?0:32*smooth((k-.356)/.109);
    y-=rn(up-swoop+118*smooth((k-.57)/.43)+2.5*Math.sin(k*27));
  }else if(trill)y-=rn(6*Math.sin(Math.PI*smooth((5.1-s.turn)/.54)));
  const phase=fly?rn(k*9*12)%12:0;
  const shut=!lit||!fly&&(G.ft%4.66>4.44);
  const reply=!!T.skyReply;
  const key=[phase,+fly,+shut,+lit,+reply].join('/');
  let frame=brassFrames.get(key);
  if(!frame){frame=brassSprite(phase,fly,shut,lit,reply);brassFrames.set(key,frame);}
  return {x,y,frame,lit,reply,fly,face:flying||storm?1:-1};
}
function brassLive(s,X,Y,w){
  const q=BRASS_POST[s.id];
  if(!q||Y(-q.h)>V.h+260||X(q.x)>w+90||X(q.x)<-580)return;
  const t=G.calm?0:G.ft,at=brassFlight(s);
  const x=X(q.x),y=Y(-q.h);
  if(x>=-25&&x<w+30&&y>=-22&&y<=V.h+12){
    const count=s.id==='storm'?wireCount():G.taken.stormVoice?4:0;
    for(let i=0;i<4;i++){
      const u=x-6+3*i;
      northPixel(u,y+1,2,2,i<count?'#94ddcf':'#774b26');
      if(i<count)northPixel(u,y+1,1,1,'#ffecbc');
    }
  }
  if(!at)return;
  const u=X(at.x),v=Y(at.y);
  if(u<-36||u>w+36||v<-25||v>V.h+40)return;
  const c=at.frame;
  g.save();g.translate(u,v);g.scale(at.face,1);
  g.drawImage(c.cv,-c.x,-c.y);g.restore();
  if(at.lit)glowAt(g,u,v-6,17,'255,195,81',.24+.07*Math.sin(t*7));
}
// На узком экране берём в кадр и птицу, и настил под ногами.
// После пролёта над флюгером камера плавно возвращается.
function brassFocus(s,base){
  if(s?.copper==null)return base;
  const storm=s.id==='storm',q=BRASS_POST[s.id];
  if(!q||Math.abs(P.y+(storm?STORM.loft:AERIE.loft))>33)return base;
  const t=s.copper,u=smooth(t/.64)*smooth((3.3-t)/1.2);
  const target=Math.min(-P.y+V.h-6,q.h+(storm?55:83)+45)-heightAt(P.x)-V.gy;
  return lerp(base,Math.max(base,target),u);
}
function brassStep(s,dt){
  if(s.copper==null)return;
  if(s.copper<.57&&s.copper+dt>=.57)snd('swift',BRASS_POST[s.id].x,.72);
  s.copper+=dt;
  if(s.copper>=3.32)s.copper=null;
}
