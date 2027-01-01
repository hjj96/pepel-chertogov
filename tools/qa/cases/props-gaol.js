// Настилы и оба затвора.
// FRAMES=1 AREAS=prison node run.cjs props-gaol gaol-route gaol-flood gaol-map
const {B}=GAOL;
G.taken.jump=G.taken.parry=G.taken['guide-prison']=1;
await testPlace("prison",650,"move",-B);
const s=northR();
G.foes=[];s.guards=[];
const d=W.back.getContext('2d').getImageData(0,0,W.back.width,W.back.height).data;
let supports=0;
for(const [a,z,h,n] of GAOL.steps)for(const x of [a+5,z-5]){
  for(let k=1;k<=n;k++){
    if(!d[4*((WORLD_UP-h-k)*W.back.width+x)+3])throw Error('разрыв под плитой '+[x,h+k]);
  }
  supports++;
}
check('консоли на кладке или на опоре до подоконника',supports===26);
let n=0;
for(const b of s.basins)for(const dir of [1,-1]){
  const x=dir>0?b.l:b.r,outlet=(dir>0?b.a:b.z)+13*dir;
  check('зазор от рукоятки до струи',Math.abs(x-outlet)>=25);
  check('ворот на карте',GAOL.places().some(([u,v,label])=>u===x&&v===b.h&&label.includes('Ворот')));
  b.time=0;b.level=35;b.turn=0;
  hereAt(x-dir*20,b.h);
  check('указатель '+x,G.prompt?.x===x);
  use('Спустить воду');
  testStep(22);
  check('ворот крутится',b.turn>0&&b.level<27&&b.time>20);
  stillShot('props-valve-'+ ++n);
}
hereAt(1335,B);testStep(37);
function leap(dir,h){
  I.kl=dir<0;I.kr=dir>0;I.press('jump');testStep(2);I.release('jump');
  waitFor(()=>!P.air&&(P.state==='move'||P.state==='land'),104);
  I.kl=I.kr=false;testStep(23);
  check('прыжок к затвору '+h,P.state==='move'&&!P.air&&rn(P.y)===-h);
}
leap(-1,B+32);stillShot('props-valve-step');
stride(1261);leap(-1,B+59);
stride(1181);leap(1,B+32);
stride(1261);leap(1,B);
stride(s.basins[0].r);prompts();check('назад к колесу',G.prompt?.x===s.basins[0].r);
