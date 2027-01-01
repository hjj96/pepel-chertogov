// Сверяем основание, подошву огня и источник света каждого костра.
// Два листа на партию — до розжига и с горящими поленьями.
const lands=__areas.length?__areas:Object.keys(NORTH_PINS);
const at=Fire.prototype.at,draw=g.drawImage,flames=new WeakMap(),logs=[],flashes=[];
Fire.prototype.at=function(...args){
  const c=at.apply(this,args);flames.set(c,this);return c;
};
g.drawImage=function(c,...args){
  if(args.length===2){
    const x=args[0]+Math.floor(PX(V.ex)+1e-6),y=args[1]-V.gy-Math.ceil(PX(V.eh)-1e-6);
    if(c===SPR.camp)logs.push({x:x+23,y:y+17});
    if(flames.has(c))flashes.push({f:flames.get(c),c,x:x+(c.width>>1),y:y+c.height});
  }
  draw.call(this,c,...args);
};
const count=lands.reduce((n,id)=>n+northFires(id).length,0),seen=new Set(),cols=5,rows=5,batch=cols*rows;
const cw=218,ch=165,book=[0,1].map(()=>document.createElement('canvas'));
for(const id of lands){
  await testPlace(id,142);
  G.foes=[];
  if(id==='fall'){G.fall=1;for(const f of BLAZES)f.step(.08);}
  for(const f of northFires(id)){
    const i=seen.size%batch,page=Math.floor(seen.size/batch)+1,x=f.x,y=yOf(f);
    const expect=(v,msg)=>{if(!v)throw Error([id,x,f.name,msg].join(' / '));};
    expect(!seen.has(f.i),'повтор');seen.add(f.i);
    P.x=clamp(x+(x>LEVEL_W-90?-67:67),24,LEVEL_W-24);P.y=y;P.air=false;
    if(DEEP){roomAir(6);updRooms(.45);}
    let shape;
    for(const [phase,d] of [0,63.33,-51.67].entries()){
      G.fires[f.i]=phase>0;
      G.cam.x=camAt(x+d);G.cam.h=-y+d*.057;
      G.banner=G.tip=G.prompt=G.hint=null;G.cards=[];
      G.t+=.17;G.ft+=.17;stepFires(.17);
      logs.length=flashes.length=0;drawFrame(.016);
      expect(logs.filter(l=>l.x===rn(x)&&l.y===rn(y)).length===1,'кольцо');
      const list=flashes.filter(l=>l.f===fireMid&&l.x===rn(x)&&l.y===rn(y)-6);
      const glow=lights.filter(l=>l.x===x&&l.y===y-16&&l.color==='#ff9d4c');
      expect(list.length===Number(phase>0)&&glow.length===list.length,'язык и свет');
      if(phase){
        const c=list[0].c,p=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
        expect(p[4*((c.height-1)*c.width+(c.width>>1))+3]>0,'касание');
        expect(!shape||p.some((v,j)=>v!==shape[j]),'мерцание');shape=p;
      }
      if(phase===1){
        const extra=flashes.filter(l=>l.f!==fireMid&&Math.abs(l.x-x)<24&&Math.abs(l.y-y)<21);
        expect(!extra.length,'посторонний огонь на поленьях');
      }
      if(phase!==1){
        const b=book[phase?1:0];
        if(!i){b.width=cw*Math.min(cols,count-seen.size+1);b.height=ch*Math.min(rows,Math.ceil((count-seen.size+1)/cols));}
        const a=b.getContext('2d'),u=i%cols*cw,v=Math.floor(i/cols)*ch,q=V.q;
        a.fillStyle='#151c25';a.fillRect(u,v,cw,ch);a.imageSmoothingEnabled=false;
        a.drawImage(cv,rn(q*(rn(x)-V.ex-54)),rn(q*(V.gy+rn(y)+V.eh-57)),108*q,73*q,u,v,cw-2,ch-19);
        a.fillStyle='#faf0dd';a.font='13px sans-serif';a.fillText([id,x,-rn(y)].join('  ·  '),u+6,v+ch-5);
        if(i===batch-1||seen.size===count)__save(b,'fire-camps-'+page+(phase?'-lit':'-cold'));
      }
    }
  }
  console.log(id,seen.size);
}
check('проверено костров · '+count,seen.size===count&&(__areas.length||seen.size===FIRES.length));
