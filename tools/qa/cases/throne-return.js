// Притвор. Место каждого щита по отношению к дверям, цепь,
// действие мечом по висящему ободу и память двух поручений.
G.roam=true;G.fires.fill(true);G.lv={hp:7,st:5,str:4};
const T=G.taken,N=NIGHTWATCH,R=N.rail;
T.jump=T.parry=T['guide-throne']=1;
await testPlace("throne",R[2]);testStep(17);
const s=northR(),v=s.watch;
check("не отвлекает от поединка",!watchPledge(v));
G.foes=[];
function shot(name){stillShot('ward-'+name);}
const day=localStorage.getItem(KEY);
hereAt(R[2]-12);use("Пустой крюк");testStep(10);
check("пока под полом стучат",s.legend.includes('досок')&&!v.echo&&!T.watchEcho);
s.legendT=0;
shot('empty');
for(const i of [0,1,3,4]){
  const d=i%2?1:-1;
  hereAt(R[i]-33*d);P.face=d;P.st=maxSt();
  I.press('jump');testStep(12);I.release('jump');press('light');
  let peak=0,trial=0;
  for(let j=0;j<68;j++){
    testStep();peak=Math.min(peak,P.y);
    const q=watchShieldAt(v,i);
    if(Math.abs(q.a)>trial){trial=Math.abs(q.a);if(j<19&&trial>.26&&i===1)shot('sword');}
    if(Math.hypot(q.mx-q.x,q.my-q.y)<14.9)throw Error('уплыл шарнир');
  }
  console.log("щит",i,"подъём",rn(-peak),"угол",rn(trial*180/Math.PI));
  check("звякнул только свой щит "+i,trial>.2&&!v.echo&&!T.watchRest);
}
for(const i of N.order){
  hereAt(N.marks[i]-18,-LASTHALL.low);
  use(N.names[i]);testStep(32);
}
check("смена без старой клятвы",T.watchRest&&!T.watchEcho);
testStep(220);
hereAt(R[2]+7);use("Пустой крюк");
check("другая подсказка",s.legend.includes('шлем')&&!v.echo&&!T.watchEcho);
wield("dawn");hereAt(1707);use('Опустить меч');testStep(90);
check("вспомнил ночь",T['tale-throne']);
hereAt(R[2]-12);testStep(31);
shot('hook');
const before=[G.embers,northOre(),BAG.arms.length,northRelics()].join();
const notes=[],play=AU.play;
AU.play=function(n,v,p){if(['wardB','foil','markOff'].includes(n))notes.push(n);play.call(this,n,v,p);};
use("Вспомнить");
for(let i=0;i<165;i++){
  testStep();
  if([10,37,55,67,86,109,155].includes(i))shot(String(i));
  if(i<110&&G.prompt?.s.includes('караул'))throw Error("повторное действие");
}
check("сначала два края, потом два соседа, затем свой щит",notes.join()==="wardB,foil,markOff");
check("появился",T.watchEcho&&s.legend.includes('вмятина')&&!v.echo);
check("ответ на плане",watchPages().some(q=>q.label.includes("Пятый щит")&&watchChartTap(q.u,q.v).target?.x===R[2]));
const data=readSave(null,ROAM_KEY);
check("уцелел в памяти",data.taken?.watchEcho&&day===localStorage.getItem(KEY));
use("Позвать");testStep(142);
check("откликнулся другой раз",notes.length===6&&!v.echo);
spawnFoes();G.foes=[];hereAt(R[2]+10);
check("щит остаётся",G.prompt?.s.includes("Позвать")&&G.taken.watchEcho&&!northR().watch.echo);
check("без нового дара",[G.embers,northOre(),BAG.arms.length,northRelics()].join()===before);
shot('rested');hereAt(N.ka-24);use("Проститься");testStep(42);shot('kari');
check("Кари помнит",NPCS[0].bark.includes("Лейв велел"));
