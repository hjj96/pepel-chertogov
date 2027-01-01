'use strict';
/* Дорога на трёх дорожных листах. Мостки опираются на две разные точки
   рельефа. По ним же ставятся метки, когда сундук падает за обломками. */
function trackSurvey(id){
  const d=CHLAND[id],m=d.M,t=d.lists;
  const X=x=>rn(chX(m,x)),Y=h=>rn(m.y-h/m.k),foot=x=>Y(chLow(m,x));
  const open=l=>!(LAND.id===id&&l.off);
  const b=new Buf(m.w,m.h),c=CHPAL;
  const gap=x=>t.PITS.some(q=>x>=q.x0&&x<q.x1);
  const path=chGround(b,m,{gap}),base=x=>path[X(x)];
  for(const p of t.PITS){
    const a=X(p.x0),z=X(p.x1),v=Math.max(path[a],path[z]);
    for(const [x,s] of [[a-1,1],[z,-1]]){
      const y=path[x];
      b.rect(x,y,1,16,TUSH);b.rect(x-s,y+3,1,12,c.n);
      for(let j=3;j<=14;j+=4)b.rect(x-s,y+j,s===1?2:1,1,TUSH2);
    }
    for(let i=a;i<z;i++){
      const n=(i-a)%3;
      b.rect(i,v+14+n,1,6-n,TUSH);
      b.set(i,v+15+n,c.S);
    }
  }
  function decks(){
    for(const l of t.LEDGES.filter(open)){
      const a=X(l.x0),z=X(l.x1),y=Y(l.h),mid=(a+z)>>1;
      for(const [x,s] of [[a,1],[z,-1]]){
        const e=path[x];
        b.path([x,e-3,mid,y+2],c.n,2);
        b.line(x,e-3,mid,y+2,TUSH);
        b.rect(x-1,y,2,e-y+1,TUSH);
        b.rect(x,y+3,1,e-y-4,c.n);
        b.rect(x-2,e-2,4,3,TUSH);b.rect(x-1,e-1,2,1,c.S);
        b.path([x+s,y+8,x+s*4,y+2],TUSH2);
      }
      const r=t.LADDERS.find(o=>o.deck===l.id&&open(o));
      if(r){
        const u=X(r.x);
        b.rect(u-1,y+1,2,path[u]-y-1,VEL[5]);
        chLadder(b,u,y+1,path[u]+1);
      }
      b.rect(a-2,y,z-a+4,3,TUSH);b.rect(a-1,y+1,z-a+2,1,c.N);
      for(const u of [a,z])b.set(u,y+1,c.S);
    }
  }
  return {d,m,t,b,c,X,Y,path,base,foot,open,decks};
}
// Работает и на листе соседней земли, без создания её противников и предметов.
function trackPick(id,u,v){
  const d=CHLAND[id],m=d.M;
  const hit=(x,r,w,h,y=0)=>{
    const [a,z]=chSpot(id,x,y);
    return Math.abs(a-u)<=w&&Math.abs(z-r-v)<=h;
  };
  const pick=(x,label,h=0)=>chPlace(id,x,h)?.on?
    {on:true,s:label,target:{x,h,label}}:{on:false};
  const item=northChestPick(id,u,v);
  if(item)return {item};
  for(const o of northPrizes(id)){
    if(G.taken[o.key]||!hit(o.x,trackStar(id,o)+3,4,4,o.h))continue;
    const q=pick(o.x,o.k==='ore'?'Руда':o.k==='relic'?'Дар ворону':'Обломок Рассвета',o.h);
    if(q.on&&id==='wild')q.target.follow=o.key;
    return {item:q};
  }
  for(const [key,x,h] of refugeVisitors(id))if(hit(x,8,4,8,h)){
    const npc=REFUGE_FOLK[key];
    return {item:pick(x,npc.name+' · '+npc.role,h)};
  }
  const ladder=()=>{
    for(const l of d.lists.LADDERS){
      if(LAND.id===id&&l.off)continue;
      const x=chX(m,l.x),a=m.y-l.h1/m.k,z=m.y-l.h0/m.k;
      if(Math.abs(x-u)<=2.9&&v>a-2&&v<=z+2)return pick(l.x,'Лестница на настил',l.h1);
    }
  };
  return {hit,pick,ladder};
}
function trackStar(id,o){
  if(id==='web'&&o.k==='captive')return 17;
  if((id==='inn'&&o.x===4831)||(id==='harvest'&&o.x===2009))return 13;
  return 5;
}
function trackTrader(b,x,y){
  const c=CHPAL;
  b.rect(x-3,y-10,7,10,TUSH);
  b.rect(x-2,y-9,3,7,c.b);b.rect(x+1,y-7,1,6,c.n);
  b.rect(x-2,y-13,5,6,TUSH);b.rect(x-1,y-12,3,3,c.y);
  b.rect(x-3,y-14,6,3,TUSH);b.rect(x-1,y-14,3,2,c.R);
  b.path([x-3,y-8,x-5,y-7,x-5,y-2,x-3,y-1],TUSH,2);
  b.rect(x-5,y-6,2,3,c.N);b.line(x+3,y-10,x+4,y,TUSH);
  b.set(x+2,y-7,c.Y);
}
