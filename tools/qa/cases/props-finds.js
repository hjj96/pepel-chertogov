// Из tools/qa запустить FRAMES=1 AREAS=wild,pass,holm2 node run.cjs props-finds
// Все земли с рудой, дарами и обломками — без AREAS.
// Два контрастных цвета на том же силуэте помогают отличить затемнение
// от настила, бочки или обломка, закрывшего предмет целиком.
const areas=__areas.length?__areas:Object.keys(NORTH).filter(id=>NORTH[id].prizes?.length);
G.taken.jump=G.taken.parry=1;
const loot=o=>!['prisoner','captive','key'].includes(o.k);
const bad=[];
function visible(o){
  const art=northCacheArt,pic=art(o.k),w=pic.width,h=pic.height;
  const mask=pic.getContext('2d').getImageData(0,0,w,h).data;
  function paint(c){
    const b=new Buf(w,h);
    for(let i=0;i<w*h;i++)if(mask[4*i+3]>169)b.d[i]=hex(c);
    const proxy=b.canvas();
    northCacheArt=k=>k===o.k?proxy:art(k);
    try{
      drawFrame(0);
      const u=rn((o.x-16-V.ex)*V.q),v=rn((V.gy+rn(yOf(o))-43+V.eh)*V.q);
      return g.getImageData(u,v,w*V.q,h*V.q).data;
    }finally{northCacheArt=art;}
  }
  const a=paint('#f21011'),b=paint('#0beaff');
  let shown=0,total=0;
  for(let i=0;i<w*h;i++)if(mask[4*i+3]>169){
    const j=4*(i%w+Math.floor(i/w)*w*V.q)*V.q;
    if(a[j]-b[j]>7&&b[j+1]-a[j+1]>7)shown++;
    total++;
  }
  return rn(shown*100/total);
}
function shot(o,tag){
  const name=[LAND.id,o.x,tag].join('-');
  const d=o.x+97>LEVEL_W?-1:1;
  P.x=o.x+49*d;P.face=d;
  P.y=floorY(P.x,yOf(o)-17);
  G.cam.x=rn(camAt(o.x)-V.w/2)+V.w/2;G.cam.h=rn(-yOf(o))+18;
  G.banner=G.tip=G.lesson=G.prompt=null;G.shake=G.kx=G.ky=G.redness=0;G.cards=[];
  northR().legendT=0;
  G.mode='load';testShot('props-finds-'+name,0);
  // В полёте предмет могут на миг закрыть летящие доски.
  const seen=tag==='b'?null:visible(o);
  G.mode='play';
  if(seen==null)return;
  console.log(name,seen);
  if(seen<85)bad.push([name,seen]);
}
for(const id of areas){
  if(!NORTH[id]?.prizes?.length)continue;
  G.taken['guide-'+id]=1;
  await testPlace(id,90);
  G.foes=[];
  if(DEEP)for(const r of ROOMS)G.taken['r.'+r.id]=1;
  for(const o of northPrizes(id).filter(loot)){
    hereAt(o.x,o.h);
    check('подсказка '+id+' '+o.x,G.prompt?.x===o.x&&G.prompt.s===NORTH_LOOT[o.k]);
    if(DEEP){air=roomAir(6);updRooms(.45);}
    const l=LEDGES.find(a=>a.breakable&&o.x>a.x0&&o.x<a.x1&&a.h===o.h);
    shot(o,'a');
    if(!l)continue;
    const floor=G.props.find(p=>p.id===l.id);
    hereAt(l.x0-25);
    smash(floor,1,1.3);
    testStep(22);shot(o,'b');
    testStep(164);shot(o,'c');
    hereAt(o.x);
    check('упала находка '+id+' '+o.x,!o.h&&G.prompt?.x===o.x&&G.prompt?.s===NORTH_LOOT[o.k]);
    use(NORTH_LOOT[o.k]);testStep(4);
    check('взяли находку',G.taken[o.key]);
  }
}
console.log('видимость',JSON.stringify(bad));
check('находки видны',!bad.length);
