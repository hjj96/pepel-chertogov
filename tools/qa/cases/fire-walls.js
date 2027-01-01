// На стене должны остаться головка факела и заклёпка его крепления.
// Обратным ходом из экранных пикселей возвращаем фактический огонь в мир.
const areas=__areas.length?__areas:['undercroft','shipcrypt','bone','burrow','prison'];
const at=Fire.prototype.at,draw=g.drawImage,types=new WeakMap(),shots=[];
Fire.prototype.at=function(o,k){
  const c=at.call(this,o,k);types.set(c,this);return c;
};
g.drawImage=function(s,...a){
  if(types.has(s)&&a.length===2){
    const x=a[0]+(s.width>>1)+Math.floor(PX(V.ex)+1e-6);
    const y=a[1]+s.height-V.gy-Math.ceil(PX(V.eh)-1e-6);
    shots.push({x,y,f:types.get(s),s});
  }
  draw.call(this,s,...a);
};
for(const id of areas){
  await testPlace(id,142);
  G.foes=[];
  const lamps=W.flames||W.braziers,back=W.back.getContext('2d');
  const pixel=(x,y)=>new Uint32Array(back.getImageData(x,WORLD_UP+y,1,1).data.buffer)[0];
  const expect=(x,y,v,s)=>{if(!v)throw Error([id,x,y,s].join(' / '));};
  function shot(x,y,d,name){
    const r=ROOMS.find(r=>r.x0<=x&&x<=r.x1&&r.lo(x)>=-y-162&&r.lo(x)<=-y);
    P.x=x;P.y=-r.lo(x);P.air=false;P.vx=P.vy=0;
    testStep(11);roomAir(6);updRooms(.45);
    G.banner=G.tip=G.prompt=G.hint=null;G.cards=[];
    G.cam.x=camAt(x+d);G.cam.h=-(y+62)+d*.091;
    shots.length=0;drawFrame(.016);
    if(__details)__save(cv,'wall-'+id+'-'+x+'-'+(-y)+'-'+name);
  }
  const fire=(x,y,f)=>shots.filter(s=>s.x===x&&s.y===y&&s.f===f);
  for(const [x,h,cold] of lamps){
    const y=-h,type=cold?fireCold:fireSm;
    expect(x,y,pixel(x,y)===type.pal[0],'головка');
    expect(x,y,pixel(x-9,y+15)===HUE.iron[5],'заклёпка');
    let shape;
    for(const d of [0,61.33]){
      const n=type.n;
      shot(x,y,d,d?'side':'face');
      const list=fire(x,y+1,type),halo=lights.filter(l=>l.x===x&&l.y===y-6);
      expect(x,y,list.length===1&&halo.length===1,'одно пламя и один свет');
      const p=list[0].s.getContext('2d').getImageData(0,0,type.w,type.h).data;
      expect(x,y,p[4*((type.h-1)*type.w+(type.w>>1))+3]>0,'касание головки');
      expect(x,y,n<type.n&&(!shape||p.some((v,i)=>v!==shape[i])),'мерцание');
      shape=p;
    }
  }
  check('настенные факелы · '+id+' · '+lamps.length,lamps.length>0);
  if(id!=='shipcrypt')continue;
  for(const q of GRAVES.stones){
    const {x,h,key,rim}=q,y=-h;
    for(const d of [-1,1])expect(x,y,pixel(x+d*ROW_LAMP,y-ROW_WICK)===YARD_WAX[4],'подсвечники');
    expect(x,y,pixel(x,y-ROW_CUP)===YARD_WAX[3],'чаша');
    for(const lit of [false,true]){
      G.taken[key]=lit;
      shot(x,y-ROW_CUP,0,lit?'pair':'cup');
      expect(x,y,fire(x,y-ROW_CUP,fireCold).length===Number(!lit&&q.i!==6),'огонь в чаше');
      for(const d of [-1,1])expect(x,y,fire(x+d*ROW_LAMP,y-ROW_WICK,fireSm).length===Number(lit),'светильник');
    }
    const [u,v]=rim;
    shot(u,v-GRAVES.U,0,'rim');
    expect(x,y,fire(u,v-GRAVES.U-14,fireCold).length===1,'огонь на щите ладьи');
  }
  check('огни семи имён',rowerCount()===7);
}
