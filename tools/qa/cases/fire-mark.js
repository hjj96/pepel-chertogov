// В Чертоге для ног в твёрдой стойке повторно рисуется часть фигуры.
// Сверяем источник света с руной на холсте торса при каждом развороте.
G.roam=true;G.taken.jump=G.taken.parry=G.taken['guide-throne']=1;
await testPlace("throne",116);
const guards=G.foes.filter(f=>f.type==='thrall');
let feet=0,probes=0;
for(const f of guards){
  const x=f.home,art=f.L.fx,chest=art.chest;
  G.foes=[f];hereAt(x-76);
  if(f.state==='sleep'){
    f.draw();check('не светится во сне · '+x,!f.glim());f.set('idle');
  }
  let torso,base=probes;
  art.chest=function(buf,q){
    chest(buf,q);
    if(buf===f.buf)torso=[rn(q.cx+q.w*(.3-q.tw*.35)),rn(q.cy+1.4*q.k)+3];
    if(buf===f.low)feet++;
  };
  for(let i=0;i<36;i++){
    testStep();f.face=i%12<6?1:-1;torso=null;f.draw();
    const halo=f.glim();
    if(!torso){
      if(halo)throw Error('блик без руны '+[x,i]);
      continue;
    }
    const [u,v]=torso;
    const px=f.lastP.flip?2*f.ox-u:u;
    if(!halo||Math.abs(halo[0]-f.wx(px))>.01||Math.abs(halo[1]-f.wy(v))>.01)
      throw Error('блик над руной '+[x,i,halo?.[1],f.wy(v)]);
    probes++;
  }
  art.chest=chest;
  check('повороты и переходы · '+x,probes-base>18);
}
check('проверено рунических меток · '+probes,guards.length===10&&probes>275);
if(V.q>1)check('второй проход по опоре · '+feet,feet>80);
spawnFoes();G.foes=G.foes.filter(f=>f instanceof LastThane);
const [captain]=G.foes,q=northR().watch.lamp;
hereAt(NIGHTWATCH.rope-42);testStep(96);press('light');
check('срезали канат',waitFor(()=>q.s==='fall',55));
let lit=0,off=0;
for(let i=0;i<41;i++){
  testStep();drawFrame(.016);
  const a=lights.find(l=>l.color==='#9a63f0');
  if(i===14&&__details)__save(cv,'watch-mark');
  if(captain.dead||!captain.mark){
    if(a)throw Error('лишний огонь после удара '+i);
    off++;
  }else{
    if(!a||a.y<captain.y-46||a.y>captain.y)throw Error('оторвался от воеводы '+[i,a?.y]);
    lit++;
  }
}
check('руна гаснет при падении люстры',lit>17&&off>4&&q.s==='down');
