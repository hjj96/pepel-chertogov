await testPlace('undercroft',1080,'move',-10);
const f=G.foes.find(v=>v.title==='Старый ключник');testStep(90);stillShot('uc-keeper');
for(let i=0;i<1480&&!f.dead;i++){
 const d=Math.sign(f.x-P.x),dist=Math.abs(P.x-f.x);P.face=d||1;
 I.kl=dist>32&&d<0;I.kr=dist>32&&d>0;
 if(dist<50&&i%19===0&&P.st>20){I.press('light');I.release('light');}
 testStep();if(i%25===0)drawFrame(.035);
}
check('победа над ключником',G.taken.oldKeeper&&f.dead&&northOre()===1);
I.kl=I.kr=false;
hereAt(532,10);P.face=1;press('light');testStep(45);check('звон клинком',northR().melody===1);underBell(0);testStep(31);underBell(2);testStep(100);
hereAt(1444,10);testStep(66);stillShot('uc-ranveig');stride(1481);use('Свечница');clickText('проводить');
check('приглашена',refugeHere('ranveig'));sagaClose();saveGame();
