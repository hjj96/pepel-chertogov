G.taken.jump=G.taken.parry=G.taken['guide-storm']=1;G.fires.fill(true);
await testPlace("storm",STORM.scale-30);
const s=northR(),T=G.taken,start=northRelics();
G.foes=[];s.storm=25;
testStep(56);stillShot("storm-scale");
press('light');testStep(36);check('осталась трещина',G.props.some(p=>p.k==='shedPlate'&&p.hp===1));
press('light');testStep(18);
check('отклик',s.shed>0&&T.stormShed);
for(let i=0;i<18;i++){testStep(21);stillShot("storm-flight-"+i);}
check('пролёт завершён',waitFor(()=>!s.distant,66));
check('подарок',northRelics()===start+1);
spawnFoes();check("чешуя не возвращается",!G.props.some(p=>p.k==='shedPlate'));
