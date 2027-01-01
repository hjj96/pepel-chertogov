// Два плана проверяются до объединения с отражением и игроком.
G.roam=true;G.taken.jump=G.taken.parry=G.taken['guide-ford']=1;
G.fires.fill(true);await testPlace("ford",202);
const U=WORLD_UP,Y=x=>U-rn(heightAt(x));
const A=new Buf(LEVEL_W,U+100),B=new Buf(LEVEL_W,U+100);
fordTrunks(A,U+FARY);fordCamp(B,Y);fordBank(B,Y);
const a=testParts(A.canvas(),U),b=testParts(B.canvas(),U);
for(const [layer,parts] of [['отмель',a.all.filter(m=>m.y1<FARY-1)],['берег',b.all.filter(m=>!m.weighted)]]){
  const loose=parts.filter(m=>m.sz>=2);
  if(loose.length)throw Error(layer+' провисает '+JSON.stringify(loose.slice(0,6)));
  check('целые ветки, камыши и помосты · '+layer,!loose.length);
}
for(const x of [193,732,1208]){
  const i=a.id(x,FARY-2);
  check('корни у воды '+x,i&&a.id(x,FARY-1)===i);
}
for(const r of RAVENS){
  const x=r.x0,y=r.y0;
  check('ворон на перекладине или ветке '+x,b.id(x,y+1)>0&&!b.id(x,y));
}
for(const [x,y] of [[236,-71],[292,-71],[305,-99],[113,-119],[1299,-113],[1380,-58]]){
  const i=b.id(x,y),link=b.all[i-1];
  check('связь с грунтом '+x,link?.weighted>11);
}
for(const x of [245,254,263,272,281]){
  const join=b.id(x,-40);
  if(!join)throw Error('разрыв под балкой '+x);
  for(let i=0;i<8;i++){
    const c=x+i,n=rn(ground(c));
    for(let j=-40;j<n;j++)if(!B.get(c,U+j))throw Error('не хватает доски '+c+' '+j);
  }
}
// Дёрн закрывает бок кладки вразбежку, не меняя верх тропы.
const face=W.front.getContext('2d'),edges=[];
for(let x=750;x<779;x++){
  const p=face.getImageData(x,FRONT_UP+rn(ground(x))-1,1,64).data;
  if(p[3]||!p.every((v,i)=>i<4||i%4!==3||v===255))throw Error('щель у ворот '+x);
  // Цветной грунт выступает дальше всего между первым и третьим рядами.
  for(const [i,d] of [18,34,46].entries()){
    const k=4*(1+d);
    if(Math.abs(p[k]-p[k+2])>12)edges[i]=x;
  }
}
check('дёрн в шве между плитами',edges[1]>edges[0]&&edges[1]>edges[2]);
G.foes=[];G.taken.fordHeld=G.won.ford=G.bossDead=true;G.passK=0;
for(const x of [114,205,701,818,959,1148,1420]){hereAt(x);stillShot('ford-joints-'+x);}
