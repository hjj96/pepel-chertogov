'use strict';
/* Две петли цепляют разные концы перекладины под башней. Крюки
   рисуются в слое за бойцами, кольца — в системе координат самой башни.
   Картинка и поверхность, по которой можно идти, имеют общий размер. */
const SIEGE_POST={dx:-14,h:66,ladder:-17,half:27,pinX:23,pinY:10};
const SIEGE_TUSK=86; // середина окованного носа при ударе о землю
function siegeCrew(f){
  const force=northR().force, has=force.has;
  const left=has('silkRagna')?'silkRagna':has('signe')?'signe':'una';
  const right=has('alvis')?'alvis':has('ferrier')?'ferrier':has('torir')?'torir':null;
  f.haul=[left,right].map((key,i)=>{
    const d=i?1:-1,x=d>0?ARENA.x1-6:ARENA.x0+6;
    const a=key?fordActor(key,x,0):new Actor(x,'vis',120,114,52,94);
    a.face=-d;a.state='folk';a.floor=()=>a.y;
    a.L={...a.L,weapon:null,cape:null,tails:null,fx:null};a.cape=a.tails=null;
    return {a,x,home:x,y:ground(x),d,key,cast:0,walk:0,v:0,j:i,lock:0};
  });
}
function siegeAdvance(f,dt){
  if(!f.haul)siegeCrew(f);
  for(const u of f.haul){
    const t=f.ropeT-u.j*.35;
    const q=smooth((t-5.74)/.94);
    if(u.cast<.01&&q>.01)snd('swing',u.x,.47);
    if(u.cast<1&&q>=1){
      snd('chain',f.x,.82);u.lock=.49;
      const n=G.parts.length;
      FX.sparks(f.x+(f.towerMount?.dx??-25*f.face)+u.d*SIEGE_POST.pinX*(f.towerMount?.k??1),
        f.y+(f.towerMount?.dy??-99)+SIEGE_POST.pinY,u.d,6);
      u.sparks=G.parts.slice(n);
    }
    u.lock=Math.max(0,u.lock-dt);u.cast=q;
    const leash=143+24*smooth((t-6.7)/3);
    let dest=clamp(f.x+u.d*leash,ARENA.x0+22,ARENA.x1-25);
    for(const p of G.props)if(p.s==='ok'&&p.x>FOGX&&!p.K.low&&Math.abs(dest-p.x)<p.w/2+13){
      const offset=p.w/2+17,away=p.x+u.d*offset;
      dest=away>ARENA.x0+12&&away<ARENA.x1-12?away:p.x-u.d*offset;
    }
    const v=f.kneeling?0:clamp((dest-u.x)*3.3,-79,79);
    u.v=v;u.x+=dt*v;u.y=ground(u.x);u.walk+=dt*Math.abs(v)*.185;
  }
}
function siegeRear(f,X,Y,w){
  if(!f.haul||f.dead)return;
  const t=G.ft;
  for(const u of f.haul){
    const d=u.d,face=-d,x=u.x,y=u.y;
    const ready=smooth((f.ropeT-1.6)/1.19)*smooth((f.ropeT-1)/2);
    const slack=1-smooth((f.ropeT-6.69)/3),release=f.kneeling?smooth((f.dur-f.t)/.6):1;
    const opacity=f.kneeling?release:ready;
    u.rope=null;
    if(opacity<.01)continue;
    const raise=Math.sin(u.cast*Math.PI),pull=u.cast*(.5+.5*Math.sin(t*7+u.j));
    const stretch=u.cast*(1-pull),a=u.a;
    const h=12+rn(3*stretch)-rn(6*pull),v=rn(-24-15*raise-2*stretch+3*pull);
    const p=pose({gk:1,g1x:h,g1y:v,g2x:h-6,g2y:v+3+pull,ab:4,bb:-2,ln:4-9*u.cast+2*stretch,
      hx:-2.3*u.cast,hy:1.6+pull*1.7,hdx:1.3,tw:-.5,nod:-8+14*pull,f1x:11,f2x:-8,
      f1y:-1,f2y:0,kn:.7,bare:true});
    if(Math.abs(u.v)>13&&u.cast<.82)gait(p,u.walk,u.v*face,1,{sa:0,sb:0});
    const cx=X(x),cy=Y(y);
    g.save();g.globalAlpha=opacity;
    const seen=cx>-57&&cx<w+57;
    if(seen){
      northPixel(cx-14,cy,30,2,'#191617');
      fordSupport(a,x,y,face,p,u.cast?'rope':'run',X,Y);
    }
    const l=cx+face*(seen?a.hand[0]-a.rx:h),r=cy+(seen?a.hand[1]-a.ry:v);
    if(u.cast>.01)u.rope={l,r,slack,pull,opacity};
    else if(cx>-35&&cx<w+35){
      for(let j=0;j<3;j++){
        ringAt(g,l-2+j*2,r+6+j,6,'#412f20',opacity,1);
        ringAt(g,l-2+j*2,r+6+j,5,'#c09861',opacity,1);
      }
    }
    g.restore();
  }
}
/* Нижний конец известен после позы бойца, верхний — только после
   движения плеча великана. Протягиваем канаты до отрисовки острога. */
function siegeRopes(f,mx,ay){
  for(const u of f.haul){
    if(!u.rope)continue;
    const {l,r,slack,pull,opacity}=u.rope,d=u.d,K=f.towerMount.k??1,ax=mx+d*SIEGE_POST.pinX*K;
    // Великан мог повернуться в том же такте, в котором зацепился крюк.
    if(u.sparks){
      const x=f.x+f.towerMount.dx+d*SIEGE_POST.pinX*K,y=f.y+f.towerMount.dy+SIEGE_POST.pinY;
      for(const p of u.sparks)if(p.t<.09){
        p.x+=x-p.x0;p.y+=y-p.y0;p.x0=x;p.y0=y;
      }
      u.sparks=null;
    }
    g.save();g.globalAlpha*=opacity;
    const flight=u.cast,ex=rn(lerp(l,ax,flight)),ey=rn(lerp(r,ay,flight)-Math.sin(flight*Math.PI)*39);
    const n=Math.max(5,Math.ceil(Math.abs(l-ex)/8));
    for(let j=0;j<n;j++){
      const point=i=>{
        const k=i/n;
        const sag=Math.sin(Math.PI*k)*(1+(1-flight)*15+8*slack+1.5*pull);
        return [rn(lerp(l,ex,k)),rn(lerp(r,ey,k)+sag)];
      };
      const [p,q]=point(j),[U,V]=point(j+1);
      northLine(p-1,q-1,U-1,V-1,'#291c13',3);
      northLine(p,q,U,V,j%2?'#b18c5a':'#d6b574',1);
      if(!slack&&j%3===0)northPixel(p+1,q-1,2,1,'#f8dda0');
    }
    northLine(ex-4*d,ey-6,ex,ey,'#271e19',3);
    northLine(ex-4*d,ey-6,ex,ey,'#bdac8a');
    northLine(ex-5*d,ey-6,ex-6*d,ey-3,'#696156',2);
    if(u.lock>0)glowAt(g,ex,ey,12,'255,224,142',u.lock);
    g.restore();
  }
}
function siegeCut(f){
  if(f.towerCut)return;
  f.towerCut=true;
  if(f.lashes>=2)return;
  f.lashes=(f.lashes||0)+1;f.splinter=.56;lordSpeak(f,'brace');
  // Первой отлетает передняя скоба, второй — у основания флага.
  const d=f.face*(f.lashes===1?1:-1),q=SIEGE_POST;
  const x=f.x+f.face*q.dx+d*q.pinX,y=f.y-q.h+q.pinY;
  snd('crack',x);snd('chain',x,.6);
  FX.sparks(x,y,d,9);shake(2.4);
  for(let i=0;i<17;i++)part(x+rnd(-6,6),y-rnd(-2,8),rnd(-53,46),rnd(-84,-4),rnd(.36,.92),pick(HOLM.char),{g:319,s:2});
  if(f.lashes<=2)FX.text(f.x,f.y-115,f.lashes===1?'Сбита скоба':'Луки смолкли',C.gold[2]);
}
/* Сколько стражи осталось наверху. Первой сбитая скоба лишает места переднего лучника. */
const siegeBowman=(f,i)=>!f.crewGone&&(f.lashes||0)<=1-i;
/* Лучник тянет тетиву dur секунд и отпускает сам, чем бы ни был занят великан. */
function siegeAim(f,i,dur){
  if(!siegeBowman(f,i)||f.kneeling||f.towerFall>0||f.dead)return false;
  (f.bows??=[null,null])[i]={t:0,dur,shot:false};return true;
}
function siegeBows(f,dt){
  if(!f.bows)return;
  if(f.kneeling||f.towerFall>0||f.dead||f.state==='change'){f.bows=null;return;}
  f.bows.forEach((q,i)=>{
    if(!q)return;
    if(!siegeBowman(f,i)){f.bows[i]=null;return;}
    q.t+=dt;
    if(!q.shot&&q.t>=q.dur){
      // Пока таран у самого рыцаря, стрелу придерживают: два удара в один миг нечестны.
      const ram=f.state==='wind'&&f.anim>.74&&!['shot','pitch'].includes(f.action)||f.state==='attack'&&f.struck<1&&f.action!=='shot';
      if(ram&&q.t<q.dur+.6){q.dur+=dt;return;}
      q.shot=true;siegeString(f,i);
    }
    if(q.shot&&q.t>q.dur+.46)f.bows[i]=null;
  });
}
/* Канаты берут тем быстрее, чем чаще рыцарь бьёт по ногам. */
function siegeTug(f,v){
  if(f.kneeling||f.dead||f.towerFall>0||f.ropeT>=10)return;
  f.ropeT=Math.min(10,f.ropeT+v*(f.ropeT>6.7?1:.6));f.tugAt=f.duelT;
}
function siegeTick(f,dt){
  if(f.splinter>0)f.splinter=Math.max(0,f.splinter-dt);
  siegeBows(f,dt);
  siegeAdvance(f,dt);
  DUEL.siege.around(f,dt);
  if(f.kneeling){
    if(f.t>=f.dur-.87&&!f.warned){f.warned=true;snd('creak',f.x);shake(1.7);}
    if(f.t>=f.dur){
      f.unseatTower();f.ropeT=0;f.poise=f.poiseMax;
      f.haul=null;f.action='rise';f.begin('recover',1);
    }
    return true;
  }
  const a=northR().force;
  const power=1+Math.min(.46,.036*a.list.length)+(a.has('silkRagna')?.125:0);
  if(f.state!=='change'&&f.state!=='wake')f.ropeT+=dt*power;
  // Полоса стойки показывает, сколько ещё тянуть.
  f.poise=f.poiseMax*(1-clamp(f.ropeT/10,0,1));
  if(f.ropeT<10||f.state==='change'){f.towerFall=Math.max(0,f.towerFall-1.3*dt);return false;}
  if(f.towerFall<=0){snd('creak',f.x);f.begin('hurt',1.08);f.bows=null;}
  f.towerFall=Math.min(1,f.towerFall+dt*1.1);
  if(f.towerFall>=1)f.setTower();return true;
}
function siegeString(f,i){
  const x=f.x+f.face*((f.towerMount?.localX??-25)+(i?13:-12)+12);
  const y=f.y+(f.towerMount?.level??-99)-18;
  northAtP(f,'arrow',f.phase===2?254:217,rn(13*DUEL.siege.power),0,{x,y,towerShot:i+1});snd('bow',x,.8);
}
/* До выхода за борт видимый наконечник переходит от лука к трассе
   northAtP. Её начало и проверку попадания не сдвигаем. */
function siegeArrowAt(b){
  if(b.friend||!b.nock)return b;
  const dy=b.nock.y-(b.y-b.vy*b.age);
  const reach=clamp(1.7*dy/Math.max(1,b.vy),.2,.42);
  if(b.age>=reach)return b;
  const t=b.age/reach;
  return {x:lerp(b.nock.x+b.vx*b.age,b.x,t),y:lerp(b.nock.y+b.vy*b.age,b.y,t)};
}
function siegeArrow(X,Y,b){
  const q=siegeArrowAt(b),angle=rn(Math.atan2(b.vy,b.vx)/TAU*48);
  const c=made('tower-arrow-'+angle,()=>{
    const a=angle*TAU/48,u=Math.cos(a),v=Math.sin(a),s=new Buf(34,34);
    drawArrow(s,17-u*13,17-v*13,u,v,13/17);
    s.line(17-u*3,17-v*3,17,17,hex('#ffd478'),2);
    s.set(17,17,hex('#fffce7'));
    s.outline(EDGE);
    return s.canvas();
  });
  g.drawImage(c,X(q.x)-17,Y(q.y)-17);
}
function siegeEdge(f,X,Y){
  // Пока камень выше экрана, метим место, где он придавит таран.
  const rock=f.ramStone;
  if(rock&&!rock.down&&rock.t<rock.T*.83){
    const x=X(rock.x),y=Y(ground(rock.x))-61+rn(27*rock.t/rock.T);
    for(const dy of [0,6])for(const d of [-1,1]){
      northLine(x-1,y+dy,x-1+5*d,y+dy-4,'#40281d',3);
      northLine(x,y+dy,x+5*d,y+dy-4,dy?'#ffda78':'#fff6b8');
    }
  }
  if(!f.kneeling||!f.stair)return;
  const x=X(f.stair.x),y=Y(f.y),u=1-(f.t/f.dur);
  if(P.state!=='ladder'&&P.y>=f.y-29){
    const h=rn(Math.sin(G.ft*8)*2);
    for(const j of [0,5]){
      const v=y-8-j+h;
      northLine(x-4,v,x,v-3,'#ffec93');northLine(x,v-3,x+4,v,'#ffec93');
    }
    addLight(f.stair.x,f.y-19,28,'#ffd64a',.43,.15);
  }
  // Сбоку от настила, вне пути рыцаря и шкал даже на низком экране.
  const m=clamp(X(f.x-f.face*67),20,V.w-20),v=Y(f.y-SIEGE_POST.h);
  if(G.banner)return;
  // Пять скоб показывают, как долго товарищи смогут удерживать петлю.
  for(let i=0;i<5;i++){
    const a=m-17+7*i;
    northPixel(a-1,v-1,7,5,'#231212');
    northPixel(a,v,5,3,i<u*5?u<.21?'#fa6d33':'#d5a554':'#493124');
    if(i<u*5)northPixel(a,v,4,1,'#f9d79c');
  }
}
