G.won.throne=true;
G.lastFire=northFires('throne')[1].i;G.fires[G.lastFire]=true;
G.taken.jump=G.taken.parry=G.taken.lastKing=1;
await testPlace("throne",LASTHALL.seat);
hereAt(LASTHALL.seat);G.god=false;

Object.assign(G.taken,{'oath-spear':'fire','edge-spear':4,'rune-spear':1,night:1,crown:1,stew:1,c6:1,bc1:1,extraHorn:1,
  'house-alvis':1,'tale-inn':1,'been-twins':1,routeMark:{id:'throne'},parry:1,ringBest:6,ironOre:4,scarlet:true,seam:1});
G.horn=4;G.lv={hp:7,st:5,str:4};G.embers=108;G.orbs=[{n:77,x:1800,y:0,t:0}];G.walk.throne=[0,3030];
G.stain={land:'mine',x:140,h:0,n:100};G.won.road=true;G.fires.fill(true);G.deaths=2;
BAG.goods.amber=3;BAG.arms.push('spear');wield('spear');const hp=maxHp(),dmg=MOD.dmg;
localStorage.setItem(ROAM_KEY,"чужой круг");
northEnding();clickText("Разомкнуть");clickText("Новый круг");
check("два шага",G.mode==='saga'&&SAGA_SHEET.kind==='north-cycle'&&readSave().won.throne);
sagaClose();check("отмена",G.mode==='end'&&G.won.throne&&!northCircle());
clickText("Новый круг");clickText('Начать новый круг');await travelTo("road");
check("слот",localStorage.getItem(ROAM_KEY)==="чужой круг"&&readSave().taken.cycle===1&&!G.roam);
check("оружие",BAG.arm==='spear'&&northPretty().includes('+4')&&northMaster()&&northBless()==='fire'&&MOD.dmg===dmg&&BAG.arms.includes('kingsword')&&BAG.goods.amber===3);
check("герой",maxHp()===hp&&lvTotal()===16&&flaskMax()===7&&G.taken.crown&&G.taken.ringBest===6&&G.embers===185&&northOre()===4);
check("новый путь",G.fires.filter(Boolean).length===1&&!G.ended&&!G.taken.ending&&!G.won.throne&&!G.won.road&&!northKnown('twins')&&!northPin()&&!G.taken['house-alvis']&&!G.deaths&&!G.stain);
check("память",G.taken.lastEnding==='dawn'&&G.taken.night&&G.taken.scarlet);
const chief=G.foes.find(f=>f.boss),guard=G.foes.find(f=>f.type==='draugr'&&!f.green);
check("прежняя стража крепче",chief.hp>1440&&chief.hpMax===chief.barHp&&guard.hp>guard.hp0&&harsh()[0]>HARSH.road[0]);
testStep(62);testShot("throne-cycle");
await begin(readSave());testStep(84);wield("kingsword");check("клинок",arm()===ARMS.kingsword);stillShot("throne-kingsword");
await testPlace('throne',2070);const king=G.foes.find(f=>f.boss);
check("король",king.hp===rn(NORTH_DUELS.lordking[0]*1.23)&&!G.won.throne);
check('один клинок',circleRecord().bag.arms.filter(k=>k==='kingsword').length===1);
