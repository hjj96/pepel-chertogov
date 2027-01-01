await testPlace('holm2',82);
const s=northR(),T=G.taken;
T.jump=T.parry=1;
G.foes=[];
for(const f of northFires('holm2'))G.fires[f.i]=true;
hereAt(431);stride(442);use('подняться');
check('галерея над Гуннарами',waitFor(()=>P.state==='move'&&rn(P.y)===-98));
stride(616);s.legendT=0;stillShot('salt-gallery');
function cross(x,h,d=1){
  const u=P.x;
  I.kr=d>0;I.kl=d<0;I.press('jump');testStep(2);I.release('jump');
  waitFor(()=>!P.air&&(P.state==='land'||P.state==='move'),101);
  I.kr=I.kl=false;testStep(9);
  console.log('прыжок',u,'->',P.x,P.y);
  check('прыжок от '+rn(u)+' к '+x,Math.abs(P.x-x)<71&&Math.abs(P.y+h)<3);
}
cross(718,104);
stride(721);s.legendT=0;stillShot('salt-loot');
stride(767);cross(856,116);
stride(869);use('руду');testStep(15);
check('руда взята',T.ironOre===1);
stride(907);cross(990,99);stride(1034);cross(1120,82);
testStep(165);check('все три кровли рухнули',LEDGES.length===3&&LADDERS.length===3);
check('сундук на земле',!G.chests[0].h);
// Верх каждого раскоса соединён с землёй и без рухнувшей кровли.
for(const x of [738,1001]){
  const p=W.back.getContext('2d').getImageData(x,WORLD_UP+ground(x)-57,1,57).data;
  check('опора раскоса '+x,p.every((v,i)=>i%4!==3||v===255));
}
hereAt(721);s.legendT=0;stillShot('salt-after');
use('сундук');testStep(115);check('сундук открывается в золе',G.chests[0].open);
hereAt(1154);use('подняться');check('последняя лестница цела',waitFor(()=>P.state==='move'&&rn(P.y)===-82));
await enterLand('holm2',true);G.foes=[];hereAt(946);
for(let i=0;i<4;i++){hereAt(939);P.face=1;press('light');testStep(55);}
check('подрубили стойку',!ledge('holm2-deck3'));
hereAt(839,116);testStep(166);
check('руда после падения на земле',northPrizes('holm2')[0].h===0);
