// Горячий мост. Идём по нему в обе стороны, прыгаем с берега
// и остаёмся на треснувшем пролёте вплоть до падения в металл.
G.taken.jump=G.taken.parry=G.taken['guide-forge']=1;
G.fires.fill(true);G.roam=true;G.lv={hp:7,st:5,str:4};
await testPlace("forge",483);G.foes=[];G.god=false;
function move(d,sprint=false,guard=false){
  I.kl=d<0;I.kr=d>0;I.down.roll=sprint;I.down.block=guard;
}
let top=0,broken=0,touch=0,jolt=0;
function measure(p){
  const w=p.x1-p.x0,z=rim(p),m=rn(P.x)-p.x0;
  g.save();g.resetTransform();g.clearRect(0,0,w,37);
  slagRail(p,0,w,1);
  const a=g.getImageData(0,0,w,37).data;
  g.restore();
  function cap(x){
    for(let i=0;i<37;i++)if(a[(i*w+x)*4+3])return i-1;
    return Infinity;
  }
  if(p.grate){
    for(let x=0;x<w;x++){
      if(cap(x)!==0||rn(ground(p.x0+x))!==z)throw Error('разрыв пути '+[p.index,x,p.hot]);
      top++;
    }
    if(!P.air&&m>=0&&m<w){
      if(Math.abs(P.y-z)>.1)throw Error('ступенька '+[P.x,P.y,z]);
      touch++;
    }
  }else if(P.air&&m>=0&&m<w){
    if(cap(m)<rn(P.y-z))throw Error('провал через целый настил '+[P.x,P.y,z,cap(m)]);
    broken++;
  }
}
function snap(id){
  if(!__details)return;
  G.banner=G.tip=G.prompt=null;G.cards=[];northR().legendT=0;
  testShot('rail-'+id);
}
for(const index of [1,3]){
  for(const mode of ['walk','sprint','jump','slow']){
    G.slow=0;spawnFoes();G.foes=[];P.st=maxSt();P.hp=P.chip=maxHp();
    const p=PITS[index],jump=mode==='jump'||mode==='slow',slow=mode==='slow';
    const d=mode==='walk'||mode==='jump'?1:-1,start=d>0?p.x0:p.x1;
    const id=index+'-'+mode;
    hereAt(start-d*(jump?72:5));testStep(17);
    const x=(p.x0+p.x1)/2;
    check('начало · '+id,p.grate&&!p.tempered&&P.state==='move'&&!P.air);
    let leap=false,land=0,ran=0,walked=0,last=p.lip,air=0;
    const startAt=jump?5.18:mode==='walk'?2.58:4.6;
    for(let i=0;i<330&&p.clock<startAt;i++){testStep();measure(p);last=p.lip;}
    check('прогрев · '+id,p.clock>=startAt);
    move(d,mode!=='walk',mode==='walk');
    for(let i=0;i<305&&P.hp===maxHp();i++){
      if(jump&&!leap&&(P.x-start)*d>=-47){
        leap=true;I.press('jump');I.release('jump');
      }
      if(mode==='sprint'&&(P.x-x)*d>7||mode==='walk'&&(P.x-x)*d>=0||jump&&leap&&(P.x-x)*d>-8)move(0);
      if(slow&&p.clock>5.85)G.slow=.15;
      const prev=p.grate;
      testStep();measure(p);
      jolt=Math.max(jolt,Math.abs(p.lip-last));last=p.lip;
      if(P.air&&p.grate)air++;
      if(jump&&!land&&air&&!P.air&&p.grate){
        land=P.x;snap(id+'-land');
      }
      if(P.sprint&&Math.abs(P.x-start)<10)ran++;
      if(P.state==='block'&&Math.abs(P.vx)>34&&Math.abs(P.x-x)<40)walked++;
      if(Math.abs(P.x-start)<2||prev!==p.grate||!p.grate&&i%3===0)snap(id+'-'+i);
    }
    move(0);
    check('ход · '+id,jump?air>29&&Math.abs(land-x)<19:mode==='walk'?walked>11:ran>0);
    check('обрушение · '+id,!p.grate&&p.fall>0&&p.clock>6.04&&p.clock<6.06&&voidAt(x));
    check('возврат · '+id,P.hp===maxHp()-rn(maxHp()*.41)&&!P.air&&(d>0?P.x<p.x0:P.x>p.x1));
  }
}
check('ровная кромка во всех колонках · '+top,top>250000);
check('шаги и посадки · '+touch,touch>150);
check('разлом под ногами · '+broken,broken>55);
check('перепад уровня лавы за один такт · '+jolt,jolt<=2);
