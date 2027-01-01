// Решётка в конце строя. При спринте вплотную к зубцам, в том числе
// в замедлении, проверяем видимую высоту и физический проход на каждом шаге.
G.roam=true;G.taken.jump=G.taken.parry=1;
function grille(s){
  g.save();g.resetTransform();g.imageSmoothingEnabled=false;
  g.clearRect(0,0,44,90);naveGate(s,x=>x-1458+22,y=>y+NAVE.C+84);
  const a=g.getImageData(9,10,26,74).data;
  g.restore();return new Uint32Array(a.buffer,a.byteOffset,26*74);
}
let steps=0;
for(const peace of [false,true]){
  delete G.taken.shieldMarch;
  await testPlace("bone",1440,"move",-NAVE.C);
  const s=northR(),wall=wallBy('ranks');
  G.foes=[];hereAt(1440,NAVE.C);
  const whole=grille(s);
  check('три зубца у пола',whole.slice(-26).filter(Boolean).length===3&&!wall.off&&s.steel.length);
  if(peace){
    naveSalute(s);check('последняя смена',waitFor(()=>s.salute<.04,205));
  }else{
    for(const f of s.steel)f.dead=true;
    G.slow=2.5;
  }
  I.kr=true;I.down.roll=true;
  let gap=0,stopped=false;
  for(let n=0;n<182&&gap<74;n++){
    testStep();
    const a=grille(s);
    const h=Math.ceil((a.findLastIndex(Boolean)+1)/26);
    if(74-h<gap||74-h>gap+3)throw Error('скачок полотна '+n);
    gap=74-h;
    for(let i=0;i<26*h;i++)if(a[i]!==whole[gap*26+i])throw Error('потерян фрагмент '+[n,gap,i]);
    if(wall.off!==(gap>=56)||(!wall.off&&P.x>=wall.x0))throw Error('проход '+[n,gap,P.x]);
    stopped||=!wall.off&&n>8&&P.x>1441;
    steps++;
  }
  check('прошёл под решёткой',stopped&&gap===74&&waitFor(()=>P.x>1482,120));
  I.kr=I.down.roll=false;stride(1420);
  check('исход '+peace,G.taken.shieldMarch===(peace?2:1));
}
await testPlace("bone",1434,"move",-NAVE.C);
check('решётка осталась открыта после загрузки · '+steps,wallBy('ranks').off&&!grille(northR()).some(Boolean));
