// Все 32 сочетания. Считываем каждый подвес с того же слоя, который
// вырезает силуэт движущегося героя. Стреляют только уцелевшие личины.
G.taken.jump=G.taken.parry=G.taken['guide-pass']=1;G.fires.fill(true);
await testPlace("pass",6136);
const T=G.taken,x0=G.walk.pass;
const {x,u,v}=passBowPoint(),gate=()=>passChartTap(u,v-27),at=(p,a,b)=>p.getContext('2d').getImageData(a,b,1,1).data.join('.');
G.walk.pass=[60,2700];
check('нельзя подсматривать в тумане',!gate().on);
G.walk.pass=[6024,6364];
check('указатель не открывает неизведанное',gate().target.x===x);
G.roam=true;G.foes=[];
const unmasked=new Set();
for(const high of [V.gy,132,180]){
  V.gy=high;buildPassage();
  const {sockets}=W.jamb.tusks;
  for(let m=0;m<32;m++){
    const left=[];
    for(const [i,[z]] of PASS_RIDGE.watch.entries()){
      if(m&(1<<i))T['mask'+i]=1;
      else{delete T['mask'+i];left.push(z);}
    }
    const pic=nearPassage(a=>a,b=>b,PASS.ox,PASS.oy);
    const select=gate(),q=chPass();
    northChartTap('pass',x,0,select);
    if(CHART.selected?.x!==(left.at(-1)??x))throw Error('неверная подсказка '+m);
    if(passPack()!==[0,1,2,2,3,3][left.length])throw Error('стая '+m);
    for(const [i,[a,b]] of sockets.entries()){
      const up=!(m&1<<i),shown=at(pic,a,b+7)!==at(gateNear,a,b+7);
      const mark=q.get(u-6+3*i,v-20)===CHPAL.Y;
      if(shown!==up||mark!==up)throw Error('подвеска '+JSON.stringify([m,i,mark,shown,up]));
    }
    if(!m||m===11||m===31){
      if(pic!==W.jamb.trim.near(gateNear))throw Error('нет слоя без заслона '+m);
      unmasked.add(pic.toDataURL());stillShot('pass-bow-'+high+'-'+m);
    }
    if(m===31&&pic!==gateNear)throw Error('все клыки должны быть сняты');
  }
  check('32 рисунка на карте и воротах · '+high,true);
}
check('три состояния',unmasked.size>=3);
G.walk.pass=x0;
