G.taken.jump=G.taken.parry=G.taken['guide-pass']=1;G.fires.fill(true);
await testPlace("pass",155);
const s=northR(),T=G.taken;
G.foes=G.foes.filter(f=>f.boss);
function strip(){
 hereAt(1437);s.time=2.69;s.wind=0;s.chill=.72;
 s.pushed=false;s.gustT=0;P.face=1;P.inv=0;P.st=maxSt();
 for(const a of s.watch)a.reload=120;
}
strip();testStep(49);stillShot('pass-gust');
check("мороз",s.wind>.43&&P.st<maxSt()*.8);
check("повалило",waitFor(()=>P.state==='downed',84));stillShot("pass-knock");
check("встал",waitFor(()=>P.state==='move'&&!P.air,250));
strip();I.press('block');testStep(114);stillShot("pass-brace");I.release('block');
check("выстоял",s.pushed&&Math.abs(P.x-1437)<10&&!P.air);
testStep(40);hereAt(1986);s.chill=.75;P.st=16;use('Согреть');
check('согрелся',s.steam>2&&s.chill<.08&&P.st>maxSt()-5);
testStep(40);stillShot("pass-spring");
const q=s.ice[1];hereAt(q.x-34);P.face=1;P.st=maxSt();
press('light');testStep(65);check("обычный удар не расколет наст",!q.t);
hereAt(q.x-34);press("heavy");
check("трещина от удара",waitFor(()=>q.t>0,100));
const a=sagaCall("enchanted",q.x,{aware:true,poiseMax:58});
const hp=a.hp;a.update=()=>{};
I.kl=true;testStep(21);stillShot("pass-crack");testStep(17);stillShot('pass-shatter');
I.kl=false;testStep(21);
check("раскол задел рыцаря",a.hp<hp&&q.t>.63);
testStep(520);check("зарастает",!q.t);
