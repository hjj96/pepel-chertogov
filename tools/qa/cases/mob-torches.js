// Два одновременных броска с противоположных сторон склона.
G.taken.jump=G.taken.parry=G.taken['guide-wild']=1;
G.fires.fill(true);G.lv={hp:7,st:5,str:4};
await testPlace("wild",3318);
const pair=G.foes.filter(f=>f.type==='torcher'&&f.home!==3340);
check('Два факела по краям',pair.length===2);
G.foes=pair;G.god=false;G.hurls=[];G.waves=[];
P.hp=P.chip=maxHp();P.st=maxSt();P.inv=0;
hereAt(3318);G.cards=[];G.banner=G.tip=G.hint=null;
for(const f of pair){
  f.aware=true;f.face=f.toP();f.set('alert');f.vx=0;f.cool=2;
}
testStep(16);drawFrame(1/60);
for(const f of pair)f.set('toss');
let spark=0,light=0,jump=0,gap=0;
for(let i=1;i<=53;i++){
  testStep();
  if([26,36,43,47,48,53].includes(i))testShot('torches-'+i);
  else for(const f of pair)f.draw();
  for(const f of pair){
    const p=f.lastP,{H2:[x,y]}=rigOf(0,0,p,f.L),wx=f.x+x*f.face,wy=f.y+y;
    if(i===26)light=Math.max(light,Math.hypot(f.torchLight.x-wx,f.torchLight.y-(wy-11)));
    if(i>31&&i<44)spark=Math.max(spark,Math.min(...G.glints.map(g=>Math.hypot(g.x-wx,g.y-(wy-11)))));
    if(i>41&&i<49){
      if(f.lastOil)jump=Math.max(jump,Math.hypot(x-f.lastOil[0],y-f.lastOil[1]));
      f.lastOil=[x,y];
      if((p.item==='pot')!==(i<48))throw Error('Горшок исчез или задвоился');
    }
    if(i===48){
      const o=G.hurls.find(h=>h.src===f);
      gap=Math.max(gap,Math.hypot(wx-(o.x-o.vx*o.t),wy-4.5-(o.y-o.vy*o.t)));
    }
  }
}
console.log('поджиг, блик, шаг кисти, выпуск',light,spark,jump,gap);
check('Фитиль зажжён от огня',light<3);
check('Свой блик на каждом фитиле',spark<1.6);
check('Горшок сошёл с поднятой руки',gap<1.5&&jump<13);
testStep(48);check('Ранение от брошенного масла',P.hp<maxHp());
