'use strict';
/* Дальняя охота и последний круг Скади. Пять личин на тропе
   не восстанавливаются у костра. Узлы на рогах говорят, сколько
   осталось. Чем больше знаков сбито, тем меньше у охотницы свита. */
const SKADI_ALTAR=6558;
const SKADI_DEN=[6416,6734];
function passBindings(){return PASS_RIDGE.watch.filter((q,i)=>!G.taken['mask'+i]).length;}
function passPack(n=passBindings()){return n>3?3:n>1?2:n;}

/* Используем объёмную анатомию вожака. Толщина ошейника, шаг,
   след, кость хвоста и мишень зависят от размера одного и того же зверя. */
for(const [name,k,eye,mane,chain] of [
  ['drift',1.22,'#ffb441','#667684 #9dadb4 #edf3ee','#48221f #99351e #cb6441'],
  ['hail',1.34,'#c7fcff','#455566 #7a98a5 #cbdddd','#192c42 #405982 #93c9e6'],
  ['hoar',1.41,'#fedb6c','#83919b #adb8ba #f5f4e3','#4f321c #a07636 #edbc63']
]){
  const fur=ramp(mane),band=ramp(chain);
  // Объёмный гребень, ошейник и глаза получают те же краски, что и плоская шкура.
  const shades=([a,b,c])=>[mix(a,INK,.63),mix(a,INK,.32),a,mix(a,b,.5),b,mix(b,c,.5),c];
  WARG[name]={...WARG.white,k,mane:fur,chain:band,eyeHex:hex(eye),
    tuft:vmat(Object.assign(shades(fur),{thin:true})),leash:vmat(shades(band))};
  pelt(name,eye);
}
function alpineWolf(x,pack){
  const look=pack?['hail','drift','hoar'][pack-1]:hash2(x,5,21)<.71?'drift':'hail',k=WARG[look].k;
  return {look,k,r:rn(k*12),mid:rn(k*15),bite:rn(34*k),gape:rn(26*k),
    title:pack?['Иней','Пороша','Седой'][pack-1]:'Белый волк'};
}
function huntWake(f){
  f.litter=passPack();f.hounds=0;f.callIn=.93;
  if(f.litter)snd('howl',SKADI_DEN[0],.73);
  else northTell('С перевала никто не ответил на зов. На льду вы вдвоём.',4.2);
}
function huntCall(f,dt){
  if(!f.litter||f.hounds===f.litter)return;
  f.callIn-=dt;
  if(f.callIn>0||f.state==='kneel'||f.state==='hurt')return;
  const last=f.hounds+1===f.litter;
  if(last&&f.phase===1)return;
  if(G.foes.some(a=>a.minion&&!a.dead))return;
  const side=SKADI_DEN.map((x,i)=>({i,score:Math.abs(x-P.x)<83?0:Math.min(Math.abs(x-f.x),Math.abs(x-P.x))})).sort((a,b)=>b.score-a.score)[0].i;
  const x=SKADI_DEN[side],d=side?-1:1;
  const k=last?3:f.hounds+1;
  const a=f.summon('white',x-f.x,{...alpineWolf(x,k),hpMax:last?51:41});
  a.x0=x;a.x1=x+d*(last?112:81);a.face=d;a.set('over');
  a.cool=1.4;a.callT=0;
  snd('bark',x,.68);passPowder(northR(),x,ground(x)-16,8);
  f.hounds++;f.callIn=5.1;
}
function huntMove(f,key,d){
  if(key==='cast')return key;
  if(d<71){
    if(f.action==='swing'&&f.beat%3!==0){
      const room=f.toP()>0?f.x-ARENA.x0:ARENA.x1-f.x;
      if(room>104)return 'shot';
    }
    return f.action==='swing'?'leap':'swing';
  }
  if(key==='rush'&&d>205||key==='swing'&&d>156)return 'shot';
  if(key==='swing')return 'rush';
  return key;
}
function huntNock(f){
  f.offX=f.x;f.slideTo=f.x;
  if(f.action!=='shot')return;
  const retreat=f.dist()<97||f.phase===2&&f.beat%2===1&&f.dist()<171;
  if(retreat){
    f.slideTo=northArenaX(f.x-101*f.face,29);
    if(Math.abs(f.slideTo-f.x)<36)f.slideTo=f.x;
    else{passPowder(northR(),f.x,f.y-2,7);snd('stepSnow',f.x);}
  }
  snd('glint',f.x,.68);
  f.aim=0;
  huntAim(f);
}
function huntAim(f){
  if(f.action!=='shot')return;
  const v=smooth(f.anim/.64);
  if(f.slideTo!==f.offX){
    f.x=lerp(f.offX,f.slideTo,v);
    f.lift=-Math.sin(Math.PI*v)*17;
    f.y=ground(f.x)+f.lift;
    if(v===1){passPowder(northR(),f.x,f.y-2,9);f.offX=f.x;}
  }
  // Остановиться и прицелиться. После третьей четверти натяжения
  // можно сменить направление или прыгнуть, стрела за целью не повернёт.
  if(f.anim>.74)return;
  f.face=f.toP();
  f.targetX=P.x+clamp(P.vx*(f.phase===2?.18:.08),-18,18);
  const x=Math.abs(f.targetX-f.x),y=P.y-22-(ground(f.x)-35);
  f.aim=clamp(Math.atan2(y,x),-1.32,1.32);
}
function huntTip(e,a=e.aim){
  return [e.x+e.face*28*Math.cos(a),e.y-35+28*Math.sin(a)];
}
/* Кристаллы на луке и боевые стрелы берутся из одного залпа. */
function huntCount(f,rain){
  if(rain)return f.phase===2?4:3;
  return f.phase===2&&f.beat%2===1&&Math.abs(f.targetX-f.x)>112?2:1;
}
function huntArrow(f){
  const [x,y]=huntTip(f);
  const hot=f.phase===2;
  const speed=hot?342:303;
  const double=huntCount(f,false)===2;
  for(const a of double?[0,-.209]:[0]){
    const angle=f.aim+a;
    northBolt(f,'ice',x,y,f.face*speed*Math.cos(angle),speed*Math.sin(angle),a?15:20,{hunt:true});
  }
  snd('passBow',x,.88);
}
function huntRain(f){
  const a=-1.08,[x,y]=huntTip(f,a);
  const hot=f.phase===2,n=huntCount(f,true);
  const center=northArenaX(f.targetX,(n-1)*25+17);
  snd('passBow',x,.96);
  for(let i=0;i<n;i++){
    const k=hot&&f.beat%2===1?n-i-1:i;
    const u=center+f.face*(k-(n-1)*.5)*50;
    const z=a+(i-(n-1)*.5)*.084;
    const delay=.86+i*.163;
    const m=northOmen('ice',u,delay,18,{dmg:19,low:true,src:f,hail:true});
    // Утяжелённая стрела второй фазы разбивает синий лёд.
    // Только прямое попадание древка, соседний знак не заденет льдину.
    if(hot)m.floe=northR().ice.find(q=>!q.t&&Math.abs(q.x-u)<25);
    m.rx=x;m.ry=y;m.vx=f.face*380*Math.cos(z);m.vy=380*Math.sin(z);
  }
}
function huntHail(m,X,Y){
  const t=m.t,h=m.delay-t;
  if(h<-.26)return;
  const crack=m.floe&&(!m.floe.t||m.done&&m.floe.hail);
  if(!m.done){
    /* Иней на белом насте: под кромками видна тёмная трещина. */
    const x=X(m.x),y=Y(m.y),r=m.r;
    northPixel(x-r,y-2,2*r,3,'#233c55');
    for(const d of [-1,1]){
      const u=x+d*r;
      northLine(u+3*d,y-3,u,y-1,'#193554');
      northPixel(u-2,y-5,4,6,'#1c3551');
      northPixel(u-1,y-7,2,2,'#234765');
      northPixel(u-1,y-7,1,1,'#defaff');
      northLine(x+d*5,y,x+d*9,y+2,'#34627a');
      northPixel(x+d*6,y,2,1,'#c7eff4');
    }
    if(crack){
      // Красное оперение и такая же зарубка прямо над трещиной.
      const v=y-14-rn(2*Math.cos(t*14));
      for(const d of [-1,1]){
        northLine(x-1,v-1,x+d*6-1,v-6,'#261e30',3);
        northLine(x,v,x+d*6,v-5,'#ff8159',2);
      }
      northPixel(x,v,2,2,'#fff6bc');
    }
  }
  /* У верхнего края короткого экрана оба конца траектории скрыты.
     На высоком видно весь свод. Ведём одну стрелу по касательной
     от выстрела до вертикального участка над отметкой удара. */
  const rise=.2,drop=.25,span=m.delay-rise-drop,u=clamp((t-rise)/span,0,1);
  const k=smooth(u),dk=6*u*(1-u)/span;
  const x=m.rx+m.vx*t,y=m.ry+m.vy*t;
  const down=462,drift=Math.sign(m.vx)*.09*down;
  const a=m.x-drift*Math.max(0,h),b=m.y-down*Math.max(0,h);
  // В отвесной дуге стрела на миг повёрнута к нам торцом.
  // Укоротим проекцию древка, иначе оперение перескочит за один кадр.
  const vx=lerp(m.vx,drift,k)+(a-x)*dk,vy=lerp(m.vy,down,k)+(b-y)*dk;
  const length=Math.max(225,Math.hypot(vx,vy));
  g.save();
  if(h<0)g.globalAlpha=Math.max(0,1+h/.26);
  passArrow(X,Y,{x:lerp(x,a,k),y:lerp(y,b,k),vx:vx/length,vy:vy/length,crack});
  g.restore();
}

/* Над озером охотники связали зимние рога. Вся резьба на поперечине
   находится выше головы бойца. На льду только тени и трещины. */
const antlerHooks=[[-47,83],[-26,76],[0,73],[26,76],[47,83]];
function passAltar(b,x,y){
  const u=114,v=196,q=new Buf(230,216);
  const c=ramp('#221d20 #372e29 #5b5146 #786c55 #9f937a #c6bda1 #e0dfc8 #f4f3df');
  const w=HUE.wood,r=HUE.iron;
  function branch(sign,chain){
    for(let pass=0;pass<3;pass++)for(let i=1;i<chain.length;i++){
      const [x0,y0,k0]=chain[i-1],[x1,y1,k1]=chain[i];
      const a=u+sign*x0,h=v-y0,d=u+sign*x1,e=v-y1;
      const n=rn(Math.hypot(d-a,e-h)*1.6)+1;
      for(let j=0;j<=n;j++){
        const t=j/n,X=rn(lerp(a,d,t)),Y=rn(lerp(h,e,t)),k=lerp(k0,k1,t);
        if(!pass){q.ellipse(X,Y+1,k+.7,k+.4,c[1]);continue;}
        if(pass===1){q.ellipse(X,Y,k,k,c[sign>0?4:3]);continue;}
        if(k>1.3)q.ellipse(X+1,Y-1,Math.max(1,k*.59),k*.58,c[sign>0?6:5]);
        q.set(X,Y-(k|0),c[6]);
      }
    }
  }
  // Под рогами колодки двух стоек связаны низким порогом.
  // Издали видна тёмная щель между порогом и стянутым венцом.
  const rock=FROSTSTONE;
  joist(q,u-26,u+27,v-22,7,817,{r:w,k:-1});
  for(const d of [-1,1]){
    const a=u+d*22;
    q.poly([a-6,v-8,a+6,v-8,a+5,v-46,a-5,v-46],w[0]);
    brace(q,a,v-37,u+d*9,v-19,5,953+d,{r:w});
    // Красное полотно заведено за рожки, шнур висит перед ним.
    const z=u+d*36;
    q.poly([z-7,v-92,z+7,v-92,z+7,v-52,z,v-46,z-7,v-52],HUE.red[1]);
    q.poly([z-6,v-89,z+6,v-89,z+6,v-53,z,v-48,z-6,v-53],HUE.red[3]);
    q.rect(z-5,v-88,3,33,HUE.red[2]);q.rect(z+4,v-88,1,33,HUE.red[4]);
    q.path([z-6,v-55,z,v-50,z+6,v-55],c[4]);
    runeStroke(q,z,v-62,5,5,c[5]);
  }
  // От обоих столбов подкосы сходятся за маской в одно гнездо.
  // Сплошная притолока несёт и череп, и загнутые концы бруса.
  for(const d of [1,-1])brace(q,u+22*d,v-40,u+4*d,v-93,7,48+d,{r:w});
  joist(q,u-25,u+26,v-98,11,45,{r:w});
  for(const d of [1,-1]){
    const a=u+22*d;
    pole(q,a-4,v-99,v+3,9);
    for(const i of [24,51,80,89])bind(q,a-5,v-i,11);
    for(let i=0;i<2;i++)rune9(q,a-1,v-54-i*8,i+3,c[4]);
    for(const [h,s] of [[11,10],[21,8],[28,6]]){
      q.rect(a-s,v-h,s*2+1,11,rock[1]);q.rect(a-s+1,v-h,s*2-1,9,rock[3]);
      q.rect(a-s,v-h,2*s+1,1,rock[6]);q.rect(a-s+1,v-h+1,4,8,rock[2]);
    }
    passDust(q,a,v-10,10,3,6,a);
    passDust(q,a,v-99,7,5,6);
    q.path([a,v-92,u+67*d,v-90,u+72*d,v-95],w[0],8);
    q.path([a,v-94,u+67*d,v-92,u+72*d,v-97],w[4],5);
    q.path([a,v-96,u+67*d,v-94,u+72*d,v-99],FIRN[6],3);
    q.path([a,v-39,u+59*d,v-90],w[1],5);
    q.path([a+d*2,v-39,u+61*d,v-90],w[4],2);
    for(const [X,Y] of [[a,v-92],[a,v-40],[u+59*d,v-90]]){
      q.rect(X-2,Y-2,5,5,r[1]);q.rect(X-1,Y-1,3,3,r[3]);q.set(X,Y-1,r[5]);
    }
    for(let k=0;k<4;k++){
      const X=u+d*(44+k*4);
      q.line(X,v-94,X-d*3,v-87,r[k%2?4:3],2);
    }
    const a0=d===1?0:4;
    branch(d,[[9,102,5],[23,107,5],[44,114,4.2],[58,126,3.8],[64,140,2.4],[65,153-a0,.5]]);
    branch(d,[[39,113,3],[46,123,3],[47,132,2],[43,143-a0,.6]]);
    branch(d,[[16,105,4],[25,117,3.2],[24,131,2.6],[18,139,1.3],[19,147,.4]]);
    branch(d,[[24,118,2.9],[31,125,1.8],[35,136,.5]]);
    branch(d,[[54,122,3.1],[70,126,3.1],[81,136,1.9],[85,144+a0,.4]]);
    branch(d,[[69,126,2.3],[76,137,1.6],[75,147+a0,.5]]);
    branch(d,[[43,114,3],[62,114,2.6],[72,117,1.3],[77,121,.4]]);
    branch(d,[[46,126,2.2],[51,132,1.6],[53,142+a0,.4]]);
    q.path([u+d*62,v-116,u+d*66,v-113,u+d*63,v-102],HUE.red[2],3);
    q.path([u+d*63,v-115,u+d*67,v-111,u+d*65,v-104,u+d*68,v-99],HUE.red[4],2);
    for(const [j,l,n] of [[48,111,12],[50,111,7],[56,112,5],[27,103,7],[67,124,11]]){
      if((j+l+d)%3!==0)passTip(q,u+j*d,v-l,n,d===1);
    }
    const A=(...p)=>p.map((a,i)=>i%2?v-a:u+a*d);
    q.poly(A(0,116,8,115,16,107,14,100,18,95,11,89,6,79,6,71,0,66),c[1]);
    q.poly(A(0,115,8,114,15,107,11,100,16,96,11,90,6,86,4,71,0,68),c[d<0?4:5]);
    q.poly(A(0,110,7,109,11,102,6,91,4,84,0,82),c[d<0?5:6]);
    q.poly(A(5,98,12,100,15,96,11,91,7,93),c[0]);
    q.path(A(3,98,8,101,14,100),c[7],2);
    q.poly(A(3,78,4,76,3,69,1,69),c[1]);
    q.line(u+5*d,v-90,u+1*d,v-77,c[d<0?3:7],2);
    for(const j of [7,11,14]){
      const X=u+d*(13+j*.33);
      q.line(X,v-104-j*.15,X+d*2,v-110-j*.17,r[4],2);
    }
  }
  q.path([u,v-110,u,v-100,u+2,v-94,u,v-90,u,v-79],c[3]);
  q.rect(u-1,v-106,3,6,HUE.gold[3]);q.set(u,v-104,FIRN[8]);
  passDust(q,u+1,v-114,12,6,7,98);
  for(let i=-54;i<=54;i++){
    const Y=v-73-rn(.00454*i*i);
    q.rect(u+i,Y-1,1,3,w[0]);q.set(u+i,Y-1,i%3?w[5]:w[3]);
  }
  for(const d of [-1,1]){
    const X=u+54*d;
    q.rect(X-1,v-94,3,10,r[1]);q.rect(X,v-93,1,7,r[5]);
  }
  for(const [i,z] of antlerHooks){
    q.rect(u+i-1,v-z-3,3,6,r[1]);q.rect(u+i,v-z-2,1,4,r[5]);
  }
  for(const [X,W,H] of [[-21,52,29],[25,43,22],[54,34,11],[4,43,14],[-51,27,17]]){
    passStone(q,u+X,v+5,W,H,692+X,FROSTSTONE,6);
  }
  // Цвет дальнего края льда. Тёмный контур остаётся только у живых фигур.
  b.blit(q,x-u,y-v,false,col=>mix(col,FIRN[3],.38));
}
function huntCharms(s,X,Y,w){
  const h=X(SKADI_ALTAR);
  if(h<-116||h>w+116)return;
  const v=Y(ground(SKADI_ALTAR));
  for(const [i,[a,d]] of antlerHooks.entries()){
    if(G.taken['mask'+i])continue;
    const t=G.ft+i*42.15,x=h+a,y=v-d,u=x+rn(Math.sin(t*2.7)*1.6);
    northLine(x,y,u,y+8,'#393235',2);
    northLine(u,y+4,u+2,y+7,'#994535',2);
    northLine(u+2,y+7,u-1,y+13,'#433535',3);
    northLine(u+2,y+7,u-1,y+13,G.bossDead?'#a6997f':'#e2cb8c',2);
    northPixel(u,y+8,2,2,G.bossDead?'#82837b':'#d0f1f1');
  }
}
