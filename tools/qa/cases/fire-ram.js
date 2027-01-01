// Весь склон и обе кромки воды. Замеряем центры деталей после
// реального поворота рамы, в том числе на коротком толчке от меча.
G.roam=true;await testPlace("ford",245);hereAt(258);use("трубить");
const b=northR().battle;
b.wedge=false;
const draw=g.drawImage,light=glowAt,pixel=northPixel;
const wheel=fordWheel(),frame=fordFrame(),log=fordLog();
const mask=new Uint32Array(log.getContext('2d').getImageData(0,0,log.width,log.height).data.buffer);
const pupil=mask.indexOf(FORD.rim[7]);
check('глаз внутри прорези',pupil===23+log.width*21&&mask[pupil+1]===RAM_IRON[0]);
let eye,glint,crack,axles=[],chain=[],chassis,beam,ox,oy;
function point(x,y){
  const m=g.getTransform();
  return [m.e-ox+x*m.a+y*m.c,m.f-oy+x*m.b+y*m.d];
}
const dist=([a,b],[x,y])=>Math.hypot(x-a,y-b);
g.drawImage=function(c,x,y){
  if(c===frame)chassis=[point(x+38,y+9),point(x+102,y+9)];
  if(c===log){
    eye=point(x+pupil%log.width+.5,y+Math.floor(pupil/log.width)+.5);
    beam=[point(x+55,y+12),point(x+119,y+12)];
  }
  if(c===wheel)axles.push(point(x+16.5,y+16.5));
  return draw.apply(this,arguments);
};
northPixel=function(x,y,w,h,c){
  if(c==='#201e20')chain.push(point(x+2,y));
  if(c==='#ffb355')crack=point(x+w/2,y+h/2);
  return pixel.apply(this,arguments);
};
glowAt=function(ctx,x,y,r,c){
  if(c==='248,119,47')glint=point(x,y);
  return light.apply(this,arguments);
};
let runs=0,threshold=0,maxDelta=0,checks=0;
for(const hit of [0,1]){
  hereAt(256);fordRam(b);const r=b.ram;
  for(let n=0;n<550&&b.ram;n++){
    fordSiegeStep(b,1/60,[]);
    if(!b.ram)break;
    if(hit&&!r.smash&&r.x<658-checks*138){
      const x=r.x+32,y=ground(x);
      checks+=fordBreak(x-15,x+19,y-5,1,{},y-47,1,new Set());
    }
    axles.length=chain.length=0;eye=glint=crack=null;
    const cam=rn(r.x)-120;
    ox=(n%3)/3-cam;oy=110+(n%4)/4;
    g.save();g.resetTransform();g.translate(ox+cam,oy);
    fordRamDraw(r,x=>rn(x)-cam,y=>rn(y),700);g.restore();
    if(axles.length!==2||chain.length!==12)throw Error('ходовая · '+n);
    for(let i=0;i<2;i++){
      if(dist(chassis[i],chain[6*i])>.01||dist(beam[i],chain[6*i+5])>.01||
         Math.abs(dist(chassis[i],beam[i])-20)>.6)throw Error('подвес · '+n);
    }
    if(!r.smash){
      for(const [x,y] of axles){
        const d=Math.abs(ground(x)-y-15);
        maxDelta=Math.max(maxDelta,d);
        if(d>1.2)throw Error('обод над склоном · '+[x,d]);
      }
      if(!glint||dist(eye,glint)>.72||r.hp===1&&(!crack||dist(crack,axles[0])>.01))throw Error('искры у оси · '+n);
      runs++;
    }else if(r.smashT>0&&glint)throw Error('огонь после слома · '+n);
    if(!r.smash&&r.limp>.1)threshold++;
  }
}
check('три удара',checks===3&&threshold>25&&b.cracked===1);
check('наклон и подвес · '+runs+' фаз, зазор ≤ '+maxDelta.toFixed(2),runs>520);
