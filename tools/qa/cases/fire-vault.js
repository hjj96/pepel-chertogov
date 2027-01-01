// Проверка наружного края свода на пустом холсте. Ближний план
// остаётся виден в стороне, сквозь него различим герой у лестниц.
const ids=__areas.length?__areas:['shipcrypt','undercroft','bone','prison','burrow','mine2'];
let visible,peak=0,nRooms=0,nRides=0,nViews=0;
function sample(dx,wide=false){
  const ex=camAt(P.x+dx)-V.w/2+.33,eh=-P.y-.67;
  const u=rn(P.x-ex),v=rn(V.gy+P.y+eh);
  g.save();g.setTransform(1,0,0,1,0,0);
  if(!wide){g.beginPath();g.rect(u-9,v-50,19,47);g.clip();}
  g.fillStyle='#fff';g.fillRect(0,0,V.w,V.h);
  drawNears(ex,eh,V.w+1,V.h+1,V.gy);
  function dark(x,y,w,h){
    const t=g.getImageData(x,y,w,h).data;let max=0;
    for(let i=0;i<t.length;i+=4)max=Math.max(max,255-t[i]);
    return max;
  }
  const shade=dark(u-8,v-49,17,45);
  if(wide)visible||=dark(0,0,V.w,V.h)>20;
  if(wide&&dx===0){
    const c=document.createElement('canvas');c.width=V.w;c.height=V.h;
    c.getContext('2d').drawImage(cv,0,0,V.w,V.h,0,0,V.w,V.h);
    __save(c,'fire-vault-still-'+wide);
  }
  g.restore();peak=Math.max(peak,shade);nViews++;
  return shade;
}
function shot(dx,tag){
  const w=148,h=123,{x:cx,h:ch}=G.cam;
  G.cam.x=camAt(P.x+dx)+.33;G.cam.h=-P.y-.67;
  G.cards=[];G.tip=G.banner=G.hint=null;northR().legendT=0;
  drawFrame(.016);
  const c=document.createElement('canvas'),s=V.q;c.width=s*w;c.height=s*h;
  c.getContext('2d').drawImage(cv,rn(s*(P.x-V.ex-w/2)),rn(s*(V.gy+V.eh+P.y-h/2-29)),s*w,s*h,0,0,s*w,s*h);
  __save(c,'fire-vault-'+tag);G.cam.x=cx;G.cam.h=ch;
}
for(const id of ids){
  await testPlace(id,210);G.foes=[];
  const near=ROOMS.filter(r=>NEARS[r.id]);
  let still=0;
  for(const r of near){
    hereAt(rn((r.x0+r.x1)/2),r.bot);roomAir(6);updRooms(.45);
    visible=false;
    for(const dx of [-115,0,115])still=Math.max(still,sample(dx,r.id));
    if(!visible)throw Error('пропал пролёт · '+r.id);
    nRooms++;
  }
  console.log(id,near.length,'сводов, у пола',still);
  for(const l of LADDERS){
    const r=near.find(r=>l.x>r.x0&&l.x<r.x1&&l.h0>=r.bot&&l.h0<r.top);
    if(!r||l.off)continue;
    hereAt(l.x,l.h0);roomAir(6);updRooms(.45);
    for(const down of [0,1]){
      use(down?'спуститься':'подняться');
      let k=0,worst=0;
      while(P.state!=='move'&&k++<46){
        testStep(7);
        for(const dx of [-79,0,79]){
          const q=sample(dx);worst=Math.max(worst,q);
          if(dx===0&&!down&&P.state==='ladder'&&Math.abs(P.y+r.top)<6)shot(dx,id+'-'+l.x+'-'+k);
        }
      }
      check(l.x+' · '+down+' · '+worst,P.state==='move'&&Math.abs(P.y+(down?l.h0:l.h1))<2);nRides++;
    }
  }
}
console.log({nRooms,nRides,nViews,peak});
check('шлем виден сквозь свод',nRooms>0&&peak<=60);
