/* Сетка крупных поз дополняется непрерывным взмахом. Снимаем и момент
   до попадания, и следующий тик, включая поворот на другую сторону. */
const actors={
  noon:'swing rush leap cast',ferryman:'swing rush shot cast',spinner:'swing rush leap shot cast',
  jailer:'swing rush leap shot cast',siege:'swing rush leap shot cast',cook:'swing rush leap shot cast',
  skadi:'swing rush leap shot cast',sol:'swing rush leap cast',mani:'swing rush leap shot cast',
  thunder:'swing rush leap shot cast',surt:'swing rush leap shot cast'
};
/* у владык с новым боем список приёмов берём из самого боя */
for(const id in DUEL)actors[id]=Object.keys(DUEL[id].moves).join(' ');
const paint=Actor.prototype.paint;
let body,frames=0;
Actor.prototype.paint=function(...args){
  const z=paint.apply(this,args);
  if(this.boss&&args[1]!=='tower')body=this;
  return z;
};
const ticks=[
  ['move',0],...Array.from({length:10},(_,i)=>['wind',i*.11]),
  ...[0,.05,.1,.15,.2,.26,.295,.33,.41,.5,.61,.72,.83,.94,1].map(t=>['attack',t]),
  ...Array.from({length:9},(_,i)=>['recover',i/8]),['move',0]
];
g.save();g.resetTransform();g.imageSmoothingEnabled=false;
const x=665,y=ground(x),save={...V};
Object.assign(V,{ex:x-211,gy:180-y,eh:0,fx:0,fy:0,q:1});G.calm=false;
try{
  for(const [saga,actions] of Object.entries(actors)){
    if(__areas.length&&!__areas.includes(saga))continue;
    for(const k of DUEL[saga]?[]:NORTH_ORDER[saga]||[])if(!actions.split(' ').includes(k))throw Error('Нет приёма '+saga+' '+k);
    const start=frames;
    for(const action of actions.split(' '))for(const face of [-1,1])for(const phase of saga==='thunder'?[DUEL.thunder.moves[action].cold?1:2]:[face===1?1:2]){
      const f={x,y,face,saga,t:0,action,phase,eyes:[],ox:0,oy:0,fade:1,lift:0,hung:0,aimD:100,sweepX:104,jetD:120,duelT:1,hull:0,aim:face*.27,dual:['sol','mani'].includes(saga)};
      /* в седле он там, где седло: даём змея, который стоит на месте */
      if(saga==='thunder'&&phase===1)f.serpent={on:true,seat:[x,0,0],dir:face,x,h:0};
      for(const [state,u] of ticks){
        f.t=state==='wind'?u*.8:state==='attack'?u*.51:u*.35;
        f.state=state;f.anim=u;f.warning=state==='wind'?{t:.12}:null;
        G.ft+=.044;G.t+=.044;body=null;
        g.clearRect(0,0,436,270);
        if(!sagaLordArt(f)||!body)throw Error('Нет куклы '+saga+' '+action);
        for(const key of ['hand','hand2','head','tip']){
          const v=body[key];
          if(!v&&key==='tip')continue;
          if(!v||!v.every(Number.isFinite)||v[0]<0||v[0]>=body.buf.w||v[1]<0||v[1]>=body.buf.h)
            throw Error([saga,action,state,u,face,phase,key,v,body.buf.w,body.buf.h].join(' '));
          if(key!=='hand'&&key!=='hand2')continue;
          const a=rn(v[0]),b=rn(v[1]);
          let ink=false;
          for(let j=b-3;j<=b+3&&!ink;j++)for(let i=a-3;i<=a+3;i++)if(body.buf.get(i,j)){ink=true;break;}
          if(!ink)throw Error([saga,action,state,u,face,phase,key,'нет кисти',v].join(' '));
        }
        frames++;
      }
    }
    check('Непрерывное движение '+saga+' · '+(frames-start),frames>start);
  }
}finally{Actor.prototype.paint=paint;Object.assign(V,save);g.restore();}
console.log(frames,'поз');
