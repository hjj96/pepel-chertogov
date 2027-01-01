// Гнездо змея. У всего среднего плана есть путь до земли.
// Проверяем именно готовые пиксели с учётом перекрытий после сборки.
G.taken.jump=G.taken.parry=G.taken['guide-storm']=1;
G.roam=true;G.fires.fill(true);
await testPlace("storm",STORM.scale-30);
const {all,id}=testParts(W.back);
const loose=all.filter(a=>a.sz>=4&&!a.weighted);
if(loose.length)console.log(JSON.stringify(loose.slice(0,20)));
check("подвесы, стропила и ветви на месте",!loose.length);
const together=(s,pts)=>{
  const m=pts.map(([x,y])=>id(x,y));
  if(!m[0]||!m.every(k=>k===m[0]))console.log(pts,m);
  check(s,m[0]&&m.every(k=>k===m[0]));
};
together('скаты, флюгер, мачта и оба крепления',[[84,-42],[206,-150],[117,-74],[229,-75],[272,-119],[440,-58],[506,-45]]);
together('линия, перила, колодка счётчика, лестница и жердочка',[[1040,-46],[1138,-61],
  [1147,-119],[1169,-119],[1158,-96],[1269,-74],[1298,-79],[1358,-167],[1382,-116],
  [1423,-186],[1427,-142],[1427,-133],[1670,-90]]);
for(const x of [109,237])for(let y=-83;y<=-66;y++){
  if(id(x,y))throw Error('колпак упирается в раскос '+[x,y]);
}
// За светлой кромкой обеих жил идёт тёмная. Проверяем перед хвоей,
// где непрозрачный ствол сам по себе даёт ложную связность.
const wire=W.back.getContext('2d').getImageData(1446,WORLD_UP-146,135,90);
for(let x=0;x<wire.width;x++){
  let n=0;
  for(let y=0;y<wire.height;y++){
    const i=4*(wire.width*y+x),d=wire.data;
    const c=rgb(d[i],d[i+1],d[i+2],d[i+3]);
    if(c===STORM.bronze[3]||c===STORM.bronze[5])n++;
  }
  if(n!==2)throw Error('обрыв медной линии '+(1446+x));
}
// Без героя и движущихся предметов в пролёте должны быть видны облака.
const deck=-STORM.loft;
for(let x=1197;x<=1228;x++)for(let y=-29;y<0;y++){
  if(id(x,deck+y))throw Error("за крышкой ларя проходит поручень "+[x,y]);
}
for(let rung=rn(ground(1158))-9;rung>deck+10;rung-=10){
  for(let y=Math.max(deck+10,rung-7);y<rung;y++)for(let x=1154;x<=1162;x++){
    if(id(x,y))throw Error("укосина за лестницей "+[x,y]);
  }
}
together('гнездо укосин между сваями',[[1191,deck+27],[1211,deck+5],[1232,deck+27]]);
const a=W.north,s=northR(),T=G.taken;
together('семь подвесок и обе опоры',[[1987,-89],...a.tokens.map(q=>[q.x,q.y]),[2035,-122]]);
for(const [x,y,dir,_,chain] of a.guides)if(chain){
  check('серьга под блоком '+x,id(x,y)&&id(x,y)===id(x,y+6));
}
G.foes=[];s.storm=25;
const carried=[],play=AU.play;
AU.play=function(n,v,p){
  if(n.startsWith('nestTone')){
    const parts=[];
    SFX[n](v,p,{o:q=>parts.push(q),n:q=>parts.push(q)});
    carried.push([+n.slice(8),v,p,parts]);
  }
  play.call(this,n,v,p);
};
function song(){
  check('первые четыре и ответные три',carried.map(q=>q[0]).join()==='0,1,2,3,4,5,6');
  check('семь высот',carried.every(([i,v,p,t])=>v>0&&Number.isFinite(p)&&t.length===3&&
    t.every(f=>f.f>0&&f.v>0&&f.d>0)&&t[0].f===M(NEST_NOTES[i])));
  check('четвёртая тише',carried[3][1]<carried[2][1]&&carried[3][1]<carried[4][1]);
  carried.length=0;
}
const before=northRelics();
testStep(56);press('light');testStep(36);press('light');testStep(18);
check('разбил чешую',T.stormShed);
testStep(202);song();
check('пролёт',waitFor(()=>!s.distant&&!(s.shed>0),280));
hereAt(STORM.scale);check('песня незнакома',!wirePrompt(s));
T.stormVoice=1;
hereAt(STORM.scale);s.storm=18;use('Напеть');
for(let i=0;i<7;i++){
  testStep(32);stillShot('storm-knot-'+i);
  if(i===3)check('вторая тень',s.distant&&s.shed>0);
}
song();
check('зов без повторной награды',northRelics()===before+1);
check('время до молнии не сбросилось',s.storm<15&&s.storm>13);
check('нельзя наложить две тени',!wirePrompt(s));
AU.play=play;
