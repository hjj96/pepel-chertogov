// Сначала без прыжка, затем по всей шкале от позднего до слишком
// раннего прыжка. Для каждого направления сохраняем окно успеха и урон,
// проверяем опору обеих осей, положение кузова, фонаря и седока.
await testPlace("mine2",2526,"move",-LOWER_PIT.B);
const s=northR(),{rail,gaps}=LOWER_PIT,q=s.cart;
G.foes=[];G.taken.rayWound=1;s.snags=[];
const draw=g.drawImage,glass=cartLamp();
let wick,n=0,poses=0;
g.drawImage=function(c,...args){
  if(c===glass){
    const t=g.getTransform(),u=args[0]+4,v=args[1]+7;
    wick={x:t.e+t.a*u+t.c*v,y:t.f+t.b*u+t.d*v};
  }
  return draw.call(this,c,...args);
};
g.save();g.resetTransform();
for(const [i,d,first,last] of [[0,1,2,96],[0,-1,0,82],[1,1,0,104],[1,-1,0,74]]){
  const [a,z]=gaps[i],from=d>0?a:z,far=d>0?z:a,x=from-d*225.33;
  for(let jump=-2;jump<200;jump+=2){
    Object.assign(q,{s:'go',x,h:rail.at(x),v:d*219,ph:0,turn:d,look:d,air:false,dip:0,dv:0,a:0,duck:0,
      duckT:1,cutT:1,to:d>0?1:0,vy:0,fall:null,seen:new Set(),mistakes:0,note:0,prev:0});
    P.hp=maxHp();
    let used=false,t=0;
    while(t++<230&&d*(q.x-far)<120){
      if(jump>=0&&!used&&d*(from-q.x)<jump){used=true;I.press('jump');I.release('jump');}
      const h=pitCartBase(q);
      pitDrive(q,s,1/60);
      const next=pitCartBase(q),c=Math.cos(q.a),sn=Math.sin(q.a);
      if(next-h>4||h-next>6||!Number.isFinite(next))throw Error('скачок '+[a,d,jump,t,next-h]);
      if(q.air){
        for(const v of PIT_AXLES){
          const u=q.x+c*v-6*sn;
          if(inGap(gaps,u))continue;
          if(next+q.dip*.4+v*sn+6*c<rail.at(u)+6-.001)throw Error('колесо под рельсом '+[a,d,jump,t]);
        }
        if(Math.abs(P.y+next+c*(CARTFLOOR+q.dip*.5))>.001)throw Error('седок');
        if(next>q.h+.001){
          wick=null;lights.length=0;
          pitDrawCart(q,u=>u-q.x+57,v=>v+next+71,112,true);
          const l=lights.find(b=>b.color===MINE.lamp);
          if(!wick||!l||Math.hypot(wick.x-l.x+q.x-57,wick.y-l.y-next-71)>.01)throw Error('фонарь '+t);
          poses++;
        }
      }
    }
    const hit=Number(jump<first||jump>last);
    if(t>=230||q.air||q.mistakes!==hit||P.hp!==maxHp()-hit*12)throw Error('исход '+[a,d,jump,t,q.mistakes]);
    n++;
  }
}
g.restore();g.drawImage=draw;
check('обрывы · '+n+' проездов · '+poses+' подхватов',n===404&&poses>250);
