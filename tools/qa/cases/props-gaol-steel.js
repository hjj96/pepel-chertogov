// Все виды оружия на стойке Казематов, включая смену формы клинков
// и возвращение из записи в кандалах. FRAMES=1 node run.cjs props-gaol-steel
G.taken.jump=G.taken.parry=G.taken['guide-prison']=1;
await testPlace("prison",1943,"move",-GAOL.D);
const hearth=northFires('prison')[2],{D}=GAOL;
G.lastFire=hearth.i;G.fires[hearth.i]=true;
BAG.arms=QUIVER.slice();
saveGame();const start=JSON.parse(JSON.stringify(readSave()));
const ids=QUIVER,wide=120,height=95,cols=4,s=V.q;
const collage=paper(cols*wide*s,Math.ceil(ids.length/cols)*height*s),a=collage.getContext('2d');
const leaked=[];
function inspect(k,stage){
  heroPose();
  const length=P.tip?Math.hypot(P.hand[0]-P.tip[0],P.hand[1]-P.tip[1]):0;
  if(P.tip||P.L.weapon!=='bareHand'||P.L.shield||P.L.off||hasCells()||!document.body.classList.contains('in-cell'))leaked.push([k,stage,Math.round(length)]);
}
for(const [i,id] of ids.entries()){
  if(['bolt','saw','scythe','spine','kingsword'].includes(id)){
    await begin(JSON.parse(JSON.stringify(start)));G.god=true;testStep(56);
    wield(id);hereAt(1943,D);use("туман");check('пришёл '+id,waitFor(()=>G.inBoss&&P.state==='move',360));testStep(98);
    G.god=false;P.hp=1;P.inv=0;
    const boss=G.foes.find(v=>v.saga==="jailer");strikePlayer({x:boss.x,src:boss,dmg:12,stam:14});
    check('взяли в плен '+id,G.taken.jailed&&G.trans&&waitFor(()=>!G.trans&&P.state==='move',360));
    testStep(25);inspect(id,'пленение');stillShot('props-confiscated-'+id);
  }
  const save=JSON.parse(JSON.stringify(start));
  save.bag.arm=id;Object.assign(save.taken,{coinWall:1,jailed:1,inCell:1,cellPin:1,cellOpen:1});
  await begin(save);G.god=true;testStep(35);
  check('из записи '+id,P.y===-D&&G.taken.inCell&&BAG.arm===id);
  if(i===0)for(const pad of [true,false]){
    I.pad=pad;const s=hintLines(182).join(' ');
    check('в плену без оружия · '+s,s.includes('действие')&&!/удар|стрел|тяжёлый|щит|оружие|снаряжение|припас/.test(s));
  }
  inspect(id,'загрузка');I.kr=true;testStep(22);inspect(id,'бег');press('jump');testStep(10);inspect(id,'прыжок');I.kr=false;
  hereAt(864,D);testStep(15);
  G.cam.x=camAt(887)+.33;G.cam.h=D+14.65;
  G.cards=[];G.hint=G.tip=G.banner=null;northR().legendT=0;
  air=roomAir(6);updRooms(.45);drawFrame(.035);
  a.drawImage(cv,rn((834-V.ex)*s),rn((V.gy+V.eh-D-height+7)*s),wide*s,height*s,i%cols*wide*s,Math.floor(i/cols)*height*s,wide*s,height*s);
  stride(887);use('оружие');testStep(30);
  heroPose();
  check('в руках '+id,!G.taken.inCell&&P.L.weapon===ARMS[id].look&&BAG.arm===id&&P.tip&&hasCells()&&!document.body.classList.contains('in-cell'));
}
__save(collage,'props-gaol-arms');
console.log('вещей',ids.length,'в руках у пленника',leaked);
check('оружие только на стойке',!leaked.length);
