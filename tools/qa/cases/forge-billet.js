// У кузницы. Кромки кровли и досок под насестами,
// водоотвод за маленькими трубами и настоящая закладка клинка.
G.taken.jump=G.taken.parry=G.taken['guide-forge']=1;
G.roam=true;G.fires.fill(true);
await testPlace('forge',2880);
G.foes=G.foes.filter(f=>f.boss);
const {id}=testParts(W.back);
for(const {x0:x,y0:y} of RAVENS){
  const k=id(x,y)||id(x,y+1);
  check('под лапами достаточно места '+x,k&&id(x-1,y+1)===k&&id(x+1,y+1)===k&&!id(x,y-2));
}
const ring=id(KILN.x,-41);
check('отводы уходят в кирпичную стену',ring&&[2013,2055,2285,2311].every(x=>id(x,rn(ground(x))-16)===ring));
check('цепь не проходит поверх притолоки',FORE.every(([x,t])=>t!=='chain'||Math.abs(x-PASS.mid)>181));
const gy=V.gy;
for(const h of [112,141,175,209,gy]){
  V.gy=h;buildPassage();
  const {x,y}=W.jamb.billet,ink=gateNear.getContext('2d').getImageData(0,0,PASS.w,PASS.h).data;
  for(let i=-22;i<8;i++)for(let j=-25;j<=-20;j++){
    if(ink[4*((y+j)*PASS.w+x+i)+3]<250)throw Error('за пределом металла '+[h,i,j]);
  }
  for(let j=y-24;j<=rn(passY(1,.8))-PASS.oy;j++){
    if(ink[4*(j*PASS.w+x)+3]!==255)throw Error('оторвано от бойка '+[h,j]);
  }
  check('сталь и боёк '+h,y-27>0);
}
G.won.forge=false;G.bossDead=false;G.passK=1;
function sampleMetal(){
  const ink=g.getImageData(0,0,PASS.w,PASS.h),{x,y}=W.jamb.billet,calm=G.calm;
  G.calm=true;g.save();g.resetTransform();W.jamb.trim.paint(true,0,0);
  const c=g.getImageData(x-9,y-22,1,1).data;
  g.putImageData(ink,0,0);g.restore();G.calm=calm;
  return Array.from(c).join('/');
}
hereAt(2880);testStep(70);
const a=sampleMetal();
check('горячий слиток',a==='255/145/46/255'&&forgePages()[7].label.includes('закали'));
stillShot('forge-anvil-hot');
use('Взять «Зимний клык»');testStep(46);
check('остыл от клинка',sampleMetal()==='118/214/235/255'&&BAG.arm==='winter'&&forgePages()[7].label.includes('остыла'));
northR().legendT=0;G.prompt=null;
stillShot('forge-anvil-ice');
G.won.forge=G.bossDead=true;G.passK=0;
check('выгоревшая сталь',sampleMetal()==='115/102/106/255'&&forgePages()[7].label.includes('Чертог'));
stillShot('forge-anvil-done');
