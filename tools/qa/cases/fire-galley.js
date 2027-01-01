// Проверяем слои механизма по фактическим вызовам отрисовки.
// Петля за героем, блоки на внешней стороне свода, створка за ним.
const {A,B,C:low}=LARDER;
await testPlace("burrow",96,"move",-A);
G.foes=[];
const s=northR(),q=s.cheese;
const ctx=W.back.getContext('2d');
const pixel=(x,h)=>new Uint32Array(ctx.getImageData(x,WORLD_UP-h,1,1).data.buffer)[0];
for(const [x,h] of LARDER.fume.slice(0,3)){
  // В пекарне на кирпич ложится полутень от полки.
  const dark=pixel(x,h);
  check('три отверстия дымника · '+x,dark>>>24===255&&[-6,6].every(d=>pixel(x+d,h)===dark)&&
    [-3,3].every(d=>(pixel(x+d,h)&255)>(dark&255)+15));
}
for(const x of [2306,2414])
  check('цепь подъёмника на обоих этажах · '+x,[A+24,B+99].every(h=>GAOL_BAR.includes(pixel(x,h))));
const draw=g.drawImage,line=northLine,discs=[0,1,2].map(n=>larderPlate(n).cv);
let front,gate,rind,face,kettle;
const wheels=[],links=[],dishes=[],hooks=[],turns=[];
g.drawImage=function(c,x,y){
  if(c===W.front)front=true;
  if(c===WORKS['larder-slide'])gate={front,lift:y};
  if(c===WORKS['larder-pulley'])wheels.push({front,m:g.getTransform()});
  if(c===q.cv)rind={x,y};
  if(c===q.face)face=g.getTransform();
  if(c===kettleDraw.cv?.all)kettle={x:x+88,y:y+80};
  if(discs.includes(c))dishes.push([x+16,y+16]);
  return draw.apply(this,arguments);
};
northLine=function(x,y,u,v,c,w){
  if(c==='#0e0e10'&&w===3)links.push([x+1,y+1,u+1,v+1]);
  if(c==='#160f0c'&&w===3)hooks.push([u+1,v+13]);
  if(c==='#ac804e'&&w===2)turns.push([x+1,y]);
  line.apply(this,arguments);
};
function shot(x,h,i,name){
  G.cam.x=camAt(x)+(i%2?.33:-.67);G.cam.h=h+32+(i%3)/3;
  front=false;gate=rind=face=kettle=null;
  turns.length=wheels.length=links.length=hooks.length=dishes.length=0;
  G.tip=G.banner=G.hint=null;G.cards=[];s.legendT=0;
  testShot('fire-galley-'+name+'-'+i);
}
function axis(m,x,h){
  return Math.abs(m.e/V.q-(x-PX(V.ex)))<.01&&Math.abs(m.f/V.q-(V.gy+PX(V.eh)-h))<.01;
}
hereAt(1390,A);
const plates=new Set();
for(let i=0;i<6;i++){
  testStep(6);shot(i%2?1840:1580,A+60,i,'plates');
  for(const [x,y] of dishes){
    if(!hooks.some(([u,v])=>x===u&&y===v))throw Error('цепочка не дошла до тарелки');
    plates.add(y-Math.ceil(PX(V.eh)-1e-6)-V.gy);
  }
}
check('все шесть подвесов',plates.size===6);
hereAt(2456,B);
let lift=0;
const phase=new Set();
for(let i=0;i<10;i++){
  if(i===1){
    press('light');check('разрублена красная петля',waitFor(()=>G.taken.openPantry,40));
  }
  if(i>1)testStep(5);
  shot(2495,B,i,'lock');
  if(wheels.length!==2||wheels.some(({front,m},j)=>!front||!axis(m,[2486.5,2509.5][j],B+87.5)))
    throw Error('скрытый или смещённый блок · '+i);
  if(gate?.front||(!gate&&s.lock<.94)||(gate&&gate.lift<lift))throw Error('полотно ворот · '+i);
  phase.add(wheels[0].m.b);
  lift=gate?.lift??80;
  const x=2478-Math.floor(PX(V.ex)+1e-6),y=V.gy+Math.ceil(PX(V.eh)-1e-6)-B;
  const pull=y-35-turns[0][1];
  if(Math.abs(lift-2*pull)>1||turns.some(([u,v],j)=>u!==x||v!==y-35-pull-j*4))
    throw Error('ход тяги и створки · '+i);
  for(const [j,{m}] of wheels.entries()){
    const angle=pull/8+j*.31;
    if(Math.hypot(m.a/V.q-Math.cos(angle),m.b/V.q-Math.sin(angle))>.063)
      throw Error('проскальзывание петли · '+i);
  }
}
check('поворот шкивов и открытый проход',phase.size>6&&lift===80&&wallBy('dry-room').off);
hereAt(541,low);press('light');
check('сыр покатился после удара',waitFor(()=>q.v>0,48));
const angles=new Set();
for(let i=0;i<8;i++){
  testStep(6);shot(q.x,low,i,'wheel');
  const x=rn(q.x)-Math.floor(PX(V.ex)+1e-6),y=V.gy+Math.ceil(PX(V.eh)-1e-6)-low;
  if(!rind||rind.x!==x-37||rind.y!==y-67||!face||!axis(face,rn(q.x)-1.5,low+29.5))
    throw Error('срез смещён относительно края · '+i);
  angles.add(face.b);
}
check('постоянная высота и вращение среза',angles.size===8);
// Пирог ставят вровень с маховиком вертела, с зазором между краями.
const spit=new Buf(274,110);
larderSpit(spit,100,106);
for(const u of [42,172])check('ось в подшипнике · '+(2602+u),[40,47,54].every(y=>spit.get(u-5,y)===KITCH.iron[1]));
hereAt(2686,low);
G.taken.plumSupper=1;shot(2740,low,0,'spit');
const tray=WORKS['larder-offer1'];
const {data}=tray.getContext('2d').getImageData(0,0,tray.width,tray.height);
for(let i=0;i<tray.width*tray.height;i++){
  if(data[4*i+3]!==255)continue;
  const x=2821-33-2602+i%tray.width,y=106-60+Math.floor(i/tray.width);
  if(spit.get(x,y)||spit.get(x-1,y)||spit.get(x,y-1))throw Error('стол с пирогом задевает вертел');
}
check('зазор у маховика и ножек',true);
hereAt(3310,low);
for(let i=0;i<7;i++){
  s.sway=1;s.time=(i-3)*Math.PI/20;shot(KETTLE_X,low+46,i,'pot');
  if(!kettle||links.length!==2)throw Error('подвеска котла');
  for(const [j,[x,y,u,v]] of links.entries()){
    const d=j*2-1;
    if(x+Math.floor(PX(V.ex)+1e-6)!==KETTLE_X+d*91||
       y-Math.ceil(PX(V.eh)-1e-6)!==V.gy-low-127||
       u!==kettle.x+d*74||v!==kettle.y-70)throw Error('точки крепления · '+[i,d]);
  }
}
check('обе ручки подвижны, обе опоры неподвижны',true);
