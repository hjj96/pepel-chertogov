// Все три печи, жаровня под вертелом и очаг Поварихи.
// Даже если котёл сорвался в сторону, огонь остаётся на решётке.
await testPlace('burrow',261,'move',-LARDER.A);
G.foes=[];
const put=Fire.prototype.put,shots=[],s=northR();
Fire.prototype.put=function(u,v,o,k){
  if(this===fireSm)shots.push({
    x:u+Math.floor(PX(V.ex)+1e-6),y:v-Math.ceil(PX(V.eh)-1e-6)-V.gy,
    sprite:this.at(o,k)
  });
  put.call(this,u,v,o,k);
};
check('пять очагов',LARDER.embers.length===5&&new Set(LARDER.embers.map(q=>q[0])).size===5);
for(const [x,h] of LARDER.embers){
  const r=ROOMS.find(r=>r.x0<=x&&x<=r.x1&&h>=r.bot&&h-r.bot<=32);
  const a=W.back.getContext('2d');
  const pixel=(u,v)=>new Uint32Array(a.getImageData(u,WORLD_UP+v,1,1).data.buffer)[0];
  const expect=(v,msg)=>{if(!v)throw Error([x,h,msg].join(' / '));};
  const slots=[-19,0,19].map(offset=>[x+offset,-h]);
  if(x===KETTLE_X)for(const d of [-1,1])slots.push([x+d*29,-r.bot-8]);
  for(const [u,v] of slots){
    expect(KITCH.coal.includes(pixel(u,v))||KITCH.iron.includes(pixel(u,v)),'угли и прутья');
    expect([1,2,3,4].some(d=>KITCH.iron.includes(pixel(u,v+d))),'поддон');
  }
  hereAt(x-76,r.bot);roomAir(6);updRooms(.45);
  let frame;
  for(const d of [-1,0,1]){
    s.sway=d?1:0;s.time=d*Math.PI/20;
    G.cam.x=camAt(x+d*48.67);G.cam.h=r.bot-d*.333;
    shots.length=0;stepFires(.19);G.t+=.19;G.ft+=.19;
    testShot('fire-cook-'+x+'-'+(d+1));
    expect(lights.some(l=>l.x===x&&l.y===-h-9),'ореол');
    const hits=slots.map(([u,v])=>{
      const list=shots.filter(q=>q.x===u&&q.y===v);
      expect(list.length===1,'огонь над углями');
      return list[0].sprite;
    });
    expect(new Set(hits.slice(0,3)).size===3,'разные языки');
    const c=hits[1],p=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    expect(!frame||p.some((v,i)=>v!==frame[i]),'мерцание');frame=p;
  }
  check('огонь под котлом, в печи или под вертелом · '+x,true);
}
