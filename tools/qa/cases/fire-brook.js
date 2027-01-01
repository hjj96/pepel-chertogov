// Гать вниз по ручью. Задние фонари остаются на скобах, канаты и
// башмаки переднего слоя сходятся в ту же пару столбов с двух сторон.
await testPlace("forest",GATX);
G.foes=[];G.taken['house-snorri']=1;hereAt(GATX);
const base=-rn(heightAt(GATX)), sides=[-1,1], b=new Buf(1730,135);
brookHead(b,x=>100-rn(heightAt(x)));
const head=testParts(calm(b).canvas(),0);
for(const side of sides){
  const u=brookPier(1,side),block=head.id(u.hook,100+base+u.top);
  check("крюк, стойка и пятка "+side,block&&block===head.id(u.x,100+base+u.y));
  const f=new Buf(1730,175);brookRail(f,31,side);
  const rail=testParts(calm(f).canvas(),0),post=rail.id(u.x,31+u.y);
  check("все пять башмаков соединены канатом "+side,post&&[1,26,57,94,124].every(d=>{
    const p=brookPier(d,side);return rail.id(p.x,31+p.y)===post;
  }));
}
// Проверяем маску выжженного рисунка на уже собранном фоне.
const frog=new Buf(1610,110),fy=90-rn(heightAt(1570))+1;
frogPost(frog,1570,fy);calm(frog);
const sign=W.back.getContext("2d").getImageData(1563,WORLD_UP-90+fy-44,15,20).data;
let marks=0;
for(let v=0;v<FROG.h;v++)for(let u=0;u<FROG.w;u++)if(FROG.get(u,v)){
  const y=4+rn((u-9)*.24)+v,i=(15*y+u)*4,c=frog.get(1563+u,fy-44+y);
  if(sign[i]!== (c&255)||sign[i+1]!==((c>>>8)&255)||sign[i+2]!==((c>>>16)&255))throw Error("знак "+u+"/"+v);
  marks++;
}
check("видны оба глаза и улыбка",marks>100);
const lantern=lanternArt(),pixels=lantern.getContext("2d").getImageData(0,0,15,20).data;
let hot=0,revs=0,swing=0,pulse=0;
for(let i=0;i<15*20;i++){
  const [r,h,k]=pixels.slice(i*4,i*4+3);
  if(r<205||h<116||r<k+53)continue;
  if(i<15*8||i>=15*16||i%15<4||i%15>10)throw Error('огонь вне стекла');
  hot++;
}
check("огонь внутри стекла под колпаком",hot>=32);
const image=g.drawImage,poses=[];
g.drawImage=function(c,dx,dy){if(c===lantern)poses.push({m:g.getTransform(),dx,dy});};
const t=G.t;
g.save();g.resetTransform();
try {
  for(let n=0;n<360;n++){
    G.t=t+n/50;G.calm=n>=300;
    const X=x=>rn(x)-GATX+123+n%3,Y=y=>rn(y)+125+n%4;
    lights.length=poses.length=0;brookLamps(X,Y,260);
    if(poses.length!==2||lights.length!==2)throw Error("пропали фонари");
    for(const [i,side] of sides.entries()){
      const {hook,top}=brookPier(1,side),y=base+top,{m,dx,dy}=poses[i],l=lights[i];
      if(dx!==-7.5||dy!==-.5||m.e!==X(hook)+.5||m.f!==Y(y)+.5||
        (G.calm&&m.b!==0)||y+20>=ground(1570)-48)throw Error("подвес "+n);
      if(Math.hypot(l.x-hook+12*m.b,l.y-y-12*m.a)>1e-4||l.color!=="#ffb155")throw Error("свет "+n);
      revs++;
    }
    swing=Math.max(swing,Math.abs(poses[0].m.b-poses[1].m.b));
    pulse=Math.max(pulse,Math.abs(lights[0].a-lights[1].a));
  }
} finally {g.drawImage=image;g.restore();G.t=t;G.calm=false;lights.length=0;}
check(revs+" креплений, разное качание и свет",swing>.07&&pulse>.09);
function cross(dir){
  let j=0,last,margin=Infinity;
  for(;j<95&&P.state==='ride'&&WAY.s===dir;j++){
    const d=P.y+P.lag-ground(GATX),step=last===undefined?0:d-last;
    // В первый миг спуска герой ещё стоит на краю склона (перепад < 1).
    const x=dir==="down"&&!WAY.t?gatMid(0):gatMid(d);
    if(Math.abs(P.x-x)>.11||d<-.05||d>GATD+.05||
      Math.abs(step)>.8||(dir==='up'?step>0:step<0))throw Error("сход со ступени "+dir+"/"+j+" "+d+" "+step+" "+P.x+" "+x+" "+WAY.t);
    margin=Math.min(margin,V.h-V.gy-G.cam.h-P.y-P.lag);
    last=d;
    if(j===0||j===32||j===64){drawFrame(.016);testShot("fire-brook-"+dir+"-"+j);}
    if(dir==="down"&&WAY.t>=1.15)break;
    testStep();
  }
  console.log(dir,j,"запас под ногами",margin.toFixed(2));
  check("прошёл по гати "+dir,j>=66&&j<73&&margin>=2);
}
hereAt(GATX-17);testStep(58);use('Топи');
check("от стрелки",waitFor(()=>P.state==='ride'&&WAY.s==='down',60));
cross("down");
await travelTo("delta");
check("доски",P.x===65&&P.y===-103&&!exitAt());
G.foes=[];hereAt(36);use('по ручью');
for(let i=0;i<590&&(LAND.id!=='forest'||WAY.s!=='up'||P.state!=='ride');i++){
  if(G.travel||G.trans?.wait){await new Promise(r=>setTimeout(r,3));i--;continue;}
  testStep();
}
check("на подъёме",P.state==='ride'&&WAY.s==='up');
cross("up");
testStep(24);check("вышел",Math.abs(P.x-GATX)<31&&P.y===ground(P.x)&&!P.lag);
