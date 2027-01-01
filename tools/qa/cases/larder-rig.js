// Механика очага. Проверяем точку привязки в кладке, длину
// ветвей вокруг блока и фактическую проекцию обоих грузов.
await testPlace('burrow',KETTLE_X,'move',-LARDER.C);
const s=northR(),{C:floor}=LARDER;
G.foes=[];G.taken.jump=G.taken.parry=1;G.bossDead=true;G.inBoss=false;
const data=new Uint32Array(W.back.getContext('2d').getImageData(KETTLE_X-200,WORLD_UP-floor-220,401,221).data.buffer);
const read=(x,z)=>data[(220-z)*401+x+200-KETTLE_X];
for(const d of [-1,1]){
  const frame=kettleFrame(d),{axle,anchor,outer,radius,post,cap}=frame;
  check('колонна и ось '+d,axle===anchor+radius*d&&outer===axle+d*radius&&
    KITCH.iron.includes(read(axle,cap))&&KITCH.iron.includes(read(axle,185)));
  for(let h=3;h<=205;h++)if(!read(axle,h))throw Error('прерванная капитель '+h);
  for(let i=0;i<70;i++){
    const u=i/69,x=rn(lerp(post,axle,u)),h=rn(lerp(165,96,u));
    if(!read(x,h)||!read(x-1,h)||!read(x+1,h))throw Error('воздух под раскосом '+x);
  }
  check('два шипа '+d,KITCH.iron.includes(read(axle,95))&&KITCH.iron.includes(read(post,166)));
}
hereAt(3274,floor);testStep(90);roomAir(6);updRooms(.45);
check('у ног видно пол и поддон',V.h-V.gy-G.cam.h+floor>=32);
if(V.h>=230)check('обе оси в кадре',V.gy+G.cam.h-floor>179);
let maxDrift=0,steps=0;
const shifts=new Set();
for(let i=0;i<241;i++){
  s.time=i/60;s.sway=i<121?1:(240-i)/120;
  const [dx,dy]=kettleSwivel(s);
  for(const d of [-1,1]){
    const rig=kettleTackle(d,dx,dy),{axle,cap,eye,weight,anchor,travel}=rig;
    const top=cap-eye,len=Math.hypot(anchor-(KETTLE_X+dx+d*74),eye-81+dy);
    const total=len+top+cap-weight;
    maxDrift=Math.max(maxDrift,Math.abs(total-(Math.hypot(17,46)+29+69)));
    const cv=kettleWheel(d,travel),data=cv.getContext('2d');
    for(const x of [5,25,45])if(!data.getImageData(x,25,1,1).data[3])throw Error('цепь вне обода');
    shifts.add(travel);steps++;
  }
}
check(steps+' проекций · отклонение '+maxDrift.toFixed(2),steps===482&&maxDrift<=.5&&shifts.size>=6);
const draw=g.drawImage,weights=[],rollers=[];
const wheels=new Set([...shifts].flatMap(k=>[-1,1].map(d=>kettleWheel(d,k))));
g.drawImage=function(c,...args){
  if(c===kettleWeight())weights.push(args);
  if(wheels.has(c))rollers.push(args);
  return draw.call(this,c,...args);
};
for(const i of [0,1,3]){
  s.sway=1;s.time=i*Math.PI/20;
  const [dx,dy]=kettleSwivel(s);
  G.cam.x=KETTLE_X+.33;s.legendT=0;G.banner=G.tip=G.prompt=null;
  weights.length=rollers.length=0;
  testShot('kitchen-swing-'+i);
  if(weights.length!==2||rollers.length!==2)throw Error('не хватает блоков');
  for(const [j,d] of [-1,1].entries()){
    const X=x=>x-Math.floor(PX(V.ex)+1e-6),y=V.gy+Math.ceil(PX(V.eh)-1e-6)-floor;
    const {axle,cap,outer,weight}=kettleTackle(d,dx,dy);
    const [u,v]=weights[j],[a,b]=rollers[j];
    if(u+8!==X(outer)||v+3!==y-weight||a+25!==X(axle)||b+25!==y-cap)
      throw Error('груз ушёл от отвеса '+i+' '+d+' '+[u,v,a,b]);
  }
}
g.drawImage=draw;
check('крайние положения обоих грузов',true);
