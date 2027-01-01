'use strict';
/* Дальние ярусы. Для проходимости камня, комнаты, светотени и листа
   путешественника берутся одни и те же линии потолка, двери и пролёты. */
function belowPlan(id,U,H,rows,stairs){
  const d=LANDS[id],L=d.nums.LEVEL_W,rooms=[],cuts=[],levels=[],props=[],lamps=[];
  const ladders=stairs.map(([x,h0,h1,k,locked],i)=>({id:id+'-shaft'+i,x,h0,h1,k,locked}));
  for(const [h,row] of rows){
    let a=36;
    levels.push(slab(id+'-way'+levels.length,a,row.at(-1)[1],h));
    for(const [name,z,t,air,settings={}] of row){
      const shape=settings.hi||flat2(t+h),r={name,id:id+'-r'+rooms.length,
        x0:a,x1:z,bot:h,top:h+t,lo:flat2(h),hi:shape,air,open:(a===36?'':'l')+(z===row.at(-1)[1]?'':'r'),...settings};
      if(settings.hi){
        r.pts=[];
        for(let x=a;x<z;x+=9)r.pts.push([x,shape(x)]);
        r.pts.push([z,shape(z)],[z,h],[a,h]);
      }
      rooms.push(r);
      if(z!==row.at(-1)[1])cuts.push([z,z+20,h,h+(r.door||74)]);
      a=z+20;
    }
  }
  for(const l of ladders){
    const r=rooms.find(q=>q.bot===l.h0&&l.x>q.x0&&l.x<q.x1);
    const low=Math.floor(Math.min(...[-13,0,13].map(x=>r.hi(l.x+x))))-1;
    cuts.push([l.x-13,l.x+13,low,l.h1]);
  }
  const header={x:0,rain:0,low:rooms[0].air.mul,...rooms[0].air};
  const tables={HPTS:[[0,0],[L,0]],AIR:[header,{...header,x:L}],ROOMS:rooms,PLACES:props,LEDGES:levels,
    LADDERS:ladders,WALLS:[],CHESTS:d.tables.CHESTS,FINDS:[],SECRETS:[],RATS:[],MISTS:[],PITS:[]};
  const p={id,L,U,H,rooms,cuts,ladders,tables,lamps,rows,levels};
  d.tables=tables;d.cuts=cuts;
  Object.assign(d.nums,{WORLD_UP:U,FRONT_UP:U,FRONT_H:H,FOGX:L+4,DEEP:true,surfaceAt:()=> 'stone'});
  Object.assign(d,{below:p,lo:46,hi:L-46,indoor:true,marks:[],wall:L+3,water:null,
    far:null,fore:drawNears,depths:drawDepths,vista:()=>{},after:null,sow:null,fall:NONE,
    front:sagaFront,back:sagaBehind,spawn:()=>belowSpawn(p),build:step=>belowBuild(p,step),
    upd:dt=>{updNears(dt);belowHatches(dt);sagaUpdate(dt);}});
  const s=Math.max(6.25,(L+312)/446),sy=Math.max(6.25,(U+110)/156);
  const m={w:Math.ceil((L+312)/s),top:U+29,h:Math.ceil((U+111)/sy),x0:-183,s,sy};
  CHLAND[id]={M:m,len:L,seed:d.seed,rooms,lists:tables,art:()=>belowMap(p)};
  return p;
}
function belowThings(p,h,str){
  for(const part of str.split(' ').filter(Boolean)){
    const [sum,list]=part.split(':'),kinds=sum.split('+');
    for(const x of list.split(',').map(Number)){
      const tag=p.id+'-'+h+'-'+x;
      for(const [i,k] of kinds.entries()){
        const o={on:h,seed:x+h+177*i};
        if(KIND[k].live)o.lit=1;
        if(kinds.length>1)o[i?'over':'tag']=tag;
        p.tables.PLACES.push([k,x,o]);
      }
    }
  }
}
function belowSpawn(p){
  const foes=sagaSpawn(p.id);
  for(const l of p.ladders){
    l.shut=!!l.locked&&!G.taken[l.id];l.lid=0;l.fallV=0;
  }
  p.init?.(northR(),foes);
  return foes;
}
function belowRock(p){
  const {L,U,H,rooms,cuts}=p,rock=new Uint8Array(L*H).fill(1),own=new Uint8Array(L*H);
  function open(x,a,z,i){
    for(let n=(U-rn(z))*L+x,e=(U-rn(a))*L+x;n<e;n+=L){rock[n]=0;own[n]=i;}
  }
  for(const [i,r] of rooms.entries())for(let x=r.x0;x<r.x1;x++)open(x,r.lo(x),r.hi(x),i+1);
  for(const [a,z,h,t] of cuts)for(let x=a;x<z;x++)open(x,h,t,0);
  return {H,rock,own,rooms};
}
async function belowBuild(p,step){
  const {L,U,H,rooms,cuts,lamps}=p;
  const m=belowRock(p),b=new Buf(L,H);
  await step(.11);
  const f=p.cut?p.cut(new Buf(L,H),m):cutaway(new Buf(L,H),m);
  lamps.length=0;await step(.36);
  for(const [i,r] of rooms.entries()){
    p.room(b,r,i);
    if(i%3===2)await step(.36+.36*(i+1)/rooms.length);
  }
  for(const [a,z,h,t] of cuts){
    const R=rng(a+h),r=p.trims||TOMB.stone;
    b.rect(a,U-t,z-a,t-h,r[0]);
    if(z-a===20){
      b.rect(a,U-h-4,z-a,4,r[3]);b.rect(a,U-h-4,z-a,1,r[5]);
      for(let x=a;x<z;x+=5)b.rect(x,U-t,4,R.int(5,9),r[R.int(2,3)]);
    }else{
      for(let y=U-t;y<U-h;y+=R.int(9,12))for(const x of [a,z-4])b.rect(x,y,4,8,r[2]);
    }
  }
  for(const [x,h,cold] of lamps)belowSconce(b,x,U-h,cold);
  p.detail?.(b,f,m);await step(.81);
  const art={rock:m.rock,rockH:H,back:b.canvas(),front:f.canvas(),holes:holesOf(b,f),fog:mistArt(),flames:lamps.slice()};
  for(const k of ['sky','skyDusk','far','near','hill','mid','dark','dark2'])art[k]=paper(2,2);
  p.views?.(art);
  // Границы открытого вида часто намного уже свода. Измеряем просвет
  // по обоим слоям кладки, один раз при сборке, с точностью до строки.
  for(const r of rooms){
    const floor=U-r.bot;
    function open(y){
      for(let i=y*L+r.x0,z=y*L+r.x1;i<z;i++)if(!((b.d[i]|f.d[i])>>>24))return true;
      return false;
    }
    let top=U-r.top,foot=floor-1;
    while(top<=foot&&!open(top))top++;
    while(foot>top&&!open(foot))foot--;
    r.windowTop=floor-top;
    r.windowFoot=floor-foot;
  }
  await step(.92);return art;
}

// Пока лист перекрывает все окна, ход камеры свободный. В последних
// восьми клетках слой плавно догоняет этаж и дальше следует за ним.
function belowViewShift(q,r,dh){
  const base=q.base+(q.up||0),travel=dh*(1-q.v);
  const margin=travel<0?base-r.windowTop:q.cv.height-base+r.windowFoot;
  const limit=Math.max(0,margin-2),ease=Math.min(8,limit);
  if(!limit)return dh;
  if(Math.abs(travel)<=limit-ease)return dh*q.v;
  const t=clamp((limit+ease-Math.abs(travel))/(2*ease),0,1);
  return dh-Math.sign(travel)*(limit-ease*t*t);
}

// Координата факела — середина обугленной головки. Лапу заделываем
// в шов кладки слева. Фитиль, огонь и свет привязаны к одной точке.
function belowSconce(b,x,y,cold){
  const m=HUE.iron,w=HUE.wood,r=cold?FROST:Fire.pal;
  b.rect(x-12,y+13,8,11,m[0]);
  b.rect(x-11,y+13,6,10,m[2]);b.rect(x-11,y+13,6,1,m[4]);
  b.rect(x-6,y+14,1,8,m[3]);
  for(const a of [15,21])b.set(x-9,y+a,m[5]);
  b.path([x-8,y+18,x-3,y+16,x-2,y+9],m[0],3);
  b.path([x-8,y+17,x-4,y+15],m[4]);
  b.line(x-4,y+20,x,y+3,w[1],3);b.line(x-3,y+20,x+1,y+3,w[5]);
  b.rect(x-5,y+11,7,3,m[0]);b.rect(x-5,y+11,7,1,m[4]);
  b.set(x,y+12,m[3]);
  b.poly([x-5,y,x+6,y,x+3,y+8,x-3,y+8],hex('#1b1410'));
  b.rect(x-4,y,9,2,r[0]);b.rect(x-3,y+1,6,1,r[1]);
  b.set(x-3,y+2,r[2]);b.set(x+2,y+2,r[3]);
  b.rect(x-4,y+5,8,2,m[1]);b.rect(x-4,y+5,8,1,m[3]);b.rect(x+1,y+5,2,1,m[5]);
}
// Общий подсвечник с латунным ободом. Каждая свеча стоит в воске,
// фитиль находится над её светлой гранью. В середине ряда один ореол.
function belowWax(b,x,y,n){
  const m=YARD_WAX,r=ramp('#867352 #b9a372 #d8c493 #eee2bd'),R=rng(x+37);
  const a=x-2*n,z=x+2*n+1;
  b.rect(a,y-3,z-a,3,m[0]);b.rect(a+1,y-2,z-a-2,1,m[3]);
  b.rect(a,y-4,z-a,1,m[4]);
  for(let u=a+2;u<z-2;u++){
    const h=R.int(1,3);
    b.rect(u,y-4-h,1,h,r[1]);b.set(u,y-4-h,r[2]);
    if(R()<.17)b.rect(u,y-5,1,R.int(2,4),r[2]);
  }
  for(let i=0;i<n;i++){
    const u=a+2+4*i,v=y-6-R.int(3,9);
    b.rect(u,v,2,y-5-v,r[1]);b.rect(u,v,1,y-6-v,r[3]);
    b.set(u+1,v,r[2]);b.set(u-1,y-6,r[2]);
    b.set(u,v-1,hex('#593720'));
    CANDLES.push([u+1,v-1-WORLD_UP,i===(n>>1)?24+n*4:0]);
  }
}
function belowTorches(X,Y,w,lamps){
  for(const [x,y,r] of CANDLES)if(r&&X(x)>-r&&X(x)<w+r&&Y(y)>-r&&Y(y)<V.h+r)
    addLight(x-1,y-1,r,'#ffb35a',.42+.04*Math.sin(G.t*9+x),.11);
  for(const [x,h,cold] of lamps){
    const u=X(x),v=Y(-h);
    if(u< -120||u>w+120||v< -90||v>V.h+107)continue;
    const phase=x*.83+h*.17,t=G.ft;
    (cold?fireCold:fireSm).put(u,v+1,phase,cold?.76:.87);
    addLight(x,-h-6,cold?91:112,cold?'#65cbdf':WARM,.84+.06*Math.sin(t*7+x)+.033*Math.sin(t*13+h),.25);
  }
}
/* На севере шахту перекрывает либо деревянная крышка на шарнире,
   либо кованая решётка, уходящая в правый паз. Лестницы к открытым
   настилам и пролом на месте колокола обходятся без крышки. */
function belowHatches(dt){
  for(const l of LADDERS){
    if(l.off||l.hatch===false)continue;
    const chain=l.k==='chain',was=l.lid||0;
    const riding=P.state==='ladder'&&P.y+l.h1<66;
    const rising=P.state==='climb'&&P.pull?.l.h===l.h1&&Math.abs(P.x-l.x)<16;
    if(P.lad?.l===l&&(riding||rising)){
      if(!was)snd(chain?'chainTick':'creak',l.x,.8);
      l.lid=Math.min(1,was+dt*5.5);l.fallV=0;
    }else if(was){
      l.fallV=chain?4.5:(l.fallV||0)+dt*14;
      l.lid=Math.max(0,was-l.fallV*dt);
      if(!l.lid){
        snd(chain?'clang':'thunk',l.x,chain?.39:.8);
        snd('stone',l.x,.25);FX.dust(l.x,5,12,26,-l.h1);
      }
    }
  }
}
function belowSlide(){
  return made('below-slide',()=>{
    const b=new Buf(26,7),r=HUE.iron;
    b.rect(0,0,26,7,r[0]);b.rect(0,0,26,1,r[5]);b.rect(1,1,24,1,r[3]);
    b.rect(1,5,24,1,r[2]);
    for(let i=2;i<26;i+=5){
      b.rect(i-1,1,3,5,r[2]);b.rect(i-1,1,1,4,r[4]);b.set(i,3,r[5]);
    }
    return b.canvas();
  });
}
function belowFoot(chain,deck){
  return made('below-foot-'+chain+'-'+deck,()=>{
    const b=new Buf(37,12),r=HUE.iron;
    for(const d of [-1,1]){
      const x=18+d*(deck?9:14);
      if(chain){
        b.line(18+d*8,3,x,4,r[0],4);b.line(18+d*8,2,x,3,r[3],2);
        b.set(18+d*8,2,r[5]);
      }
      if(d<0&&!chain&&!deck){
        b.ellipse(x,7,3,3,r[0]);b.ellipse(x,7,2,2,r[3]);b.set(x,7,r[5]);
      }else{
        b.rect(x-2,3,5,6,r[0]);b.rect(x-2,3,5,1,r[4]);
        b.rect(x-1,4,3,4,r[2]);b.set(x,5,r[5]);
      }
    }
    return b.canvas();
  });
}
function belowLock(l){
  if(!l.shut||l.lid>=.45)return;
  const lock=made('below-lock',()=>{
    const b=new Buf(7,11),r=HUE.iron;
    b.rect(1,6,5,5,r[0]);b.rect(2,7,3,3,r[3]);b.rect(2,1,3,2,r[4]);
    return b.blit(CHSIGN.lock,0,0).canvas();
  });
  g.save();g.globalAlpha*=1-smooth(l.lid/.45);
  g.drawImage(lock,-3,-10);
  g.restore();
}
function belowStairs(X,Y,w){
  drawLadders(X,Y,w,V.h);
  for(const l of LADDERS){
    const x=X(l.x),y=Y(-l.h1);
    if(l.off||x< -38||x>w+38||y< -12||y>V.h+36)continue;
    const deck=l.hatch===false,chain=l.k==='chain';
    g.save();g.translate(x,y);
    if(!deck){
      // Верхняя ступень остаётся под сапогами и при поднятой крышке.
      northPixel(-14,0,28,3,'#181a19');northPixel(-13,0,26,1,'#686d68');
      const k=smooth(l.lid||0);
      g.save();
      if(chain){
        const n=rn(26*k);
        g.translate(n,0);
        if(n<26)g.drawImage(belowSlide(),0,0,26-n,7,-13,0,26-n,7);
      }else{
        g.translate(-14,3);g.rotate(-k*1.65);g.translate(14,-3);
        g.drawImage(lidArt(),-14,-1);
      }
      belowLock(l);
      g.restore();
    }
    g.drawImage(belowFoot(chain,deck),-18,-4);
    g.restore();
  }
}
function belowLamps(X,Y,w){
  belowStairs(X,Y,w);
  belowTorches(X,Y,w,W.flames);
}
/* Тот же рисунок тушью, что на листе верхних этажей. Отводы и проходы
   растут по мере разведки. Неразведанный конец отмечен на месте стыка. */
function belowMap(p){
  const m=CHLAND[p.id].M,{w,h}=m,b=new Buf(w,h),X=x=>rn(chX(m,x)),Y=h=>rn(chY(m,h));
  const mask=new Uint8Array(w*h),known=p.rooms.map(chSeen),links=[],ends=[];
  const set=(x,y,n=1)=>{if(x>0&&x<w&&y>0&&y<h)mask[x+y*w]=n;};
  for(const [i,r] of p.rooms.entries()){
    if(!known[i])continue;
    const a=X(r.x0),z=X(r.x1),v=Y(r.entryH??r.bot);
    for(let x=a;x<=z;x++){
      const u=clamp(x*m.s+m.x0,r.x0,r.x1-1);
      if(p.cover?.(u,r))continue;
      for(let y=Y(r.hi(u));y<Y(r.lo(u));y++)set(x,y,i+1);
    }
    for(const d of [-1,1]){
      if(!r.open.includes(d<0?'l':'r'))continue;
      const edge=d>0?z:a,room=p.rooms[i+d],end=X(d>0?room.x0:room.x1);
      for(let x=edge;d*(x-end)<=0;x+=d)for(let y=v-9;y<v;y++)set(x,y,i+1);
      if(!known[i+d])ends.push([end+d*4,v]);
    }
  }
  for(const l of p.ladders){
    if(l.hidden?.())continue;
    const found=h=>p.rooms.some(r=>r.bot<=h&&h<=r.top&&chSeen(r)&&r.x0<=l.x&&r.x1>=l.x);
    const top=found(l.h1),bottom=found(l.h0);if(!top&&!bottom)continue;
    const x=X(l.x),a=Y(l.h1),z=Y(l.h0),u=top?a:a+3,v=bottom?z:a+13;
    for(let y=u;y<v;y++)for(let d=-2;d<=1;d++)if(!mask[x+d+y*w])set(x+d,y);
    links.push([x,u,v,l]);if(!bottom)ends.push([x,v+9]);if(!top)ends.push([x,a+3]);
  }
  const D=chDist(mask,w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x,d=D[i];
    if(!d)b.d[i]=!mask[i-w]?VEL[5]:vnoise(x/7,y/5,47)>.72?VEL[6]:VEL[7];
    else if(d<1.2)b.d[i]=TUSH;
    else if(d<5+vnoise(x/4,y/5,48)*3&&chHatch(x,y))b.d[i]=d<3.7?TUSH2:VEL[3];
  }
  for(const [i,r] of p.rooms.entries())if(known[i])p.ink?.(b,X,Y,r,i);
  for(const [x,a,z,l] of links){
    chLadder(b,x,a,z);
    if(l.locked&&!G.taken[l.id])chAt(b,CHSIGN.lock,x,a+6);
  }
  for(const l of p.levels)if(!l.solid&&!l.track&&!l.secret?.()&&p.rooms.some(r=>chSeen(r)&&inRoom(r,l.x0,l.h))){
    b.rect(X(l.x0),Y(l.h),X(l.x1)-X(l.x0)+1,2,TUSH);
    b.rect(X(l.x0)+1,Y(l.h),X(l.x1)-X(l.x0)-1,1,VEL[4]);
  }
  for(const [x,y] of ends)chAt(b,CHSIGN.ask,x,y);
  p.legend?.(b,X,Y);
  return b;
}
function belowGate(b,x,y,seed,down=false){
  const r=HUE.carve;
  openArch(b,x,y,51,97,seed,{low:0});
  b.rect(x-25,y-58,51,58,r[0]);
  for(let i=0;i<8;i++){
    const j=down?7-i:i,v=y-i*4-4,w=25-j;
    b.rect(x-w,v,2*w,4,r[1+(i%2)]);
    b.rect(x-w,v,w*2,1,r[down?3:4]);
  }
  for(const d of [-1,1]){
    b.line(x+d*20,y-52,x+d*20,y-5,HUE.iron[1],3);
    b.line(x+d*20,y-52,x+d*20,y-5,HUE.iron[4],1);
  }
}
function belowPortal(id,to,x,h,at,up,face=1){
  const d=LANDS[id];
  let e=d.exits.find(o=>o.to===to);
  if(!e)e=northTrail(id,x,to,at,face,h,up);
  Object.assign(e,{x,h,at,up,face,r:19,arch:true});
  return e;
}
