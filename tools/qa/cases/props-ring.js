// Видимый просвет за кромкой люка и молоток Хальва на всём взмахе.
// FRAMES=1 node run.cjs props-ring ring-cellar ring-flame
await testPlace("ring",99);
G.foes=[];
const c=COPPER,u=c.hatch;
const frame=(canvas,x,y,w,h)=>{
  const data=canvas.getContext('2d').getImageData(x,y,w,h).data;
  return (a,v,i)=>data[((v-y)*w+(a-x))*4+i];
};
const front=frame(W.front,0,FRONT_UP-8,LEVEL_W,c.depth+34);
// Между стойками спуск непрерывен, резьба не задевает верхнюю рейку.
for(let x=246;x<=294;x++){
  const y=FRONT_UP+rn(ground(x));
  if(front(x,y+6,0)!==(c.wood[4]&255))throw Error('разрыв рейки '+x);
}
const back=frame(W.back,u-12,WORLD_UP,25,c.depth);
for(let y=0;y<34;y++){
  for(let dx=-14;dx<=14;dx++)if(front(u+dx,FRONT_UP+y,3))throw Error('маска закрывает лаз '+[dx,y]);
  for(const d of [-1,1])if(!front(u+d*17,FRONT_UP+y,3))throw Error('нет обвязки '+[d,y]);
}
let low=255;
for(let y=0;y<c.depth;y++){
  for(const d of [-1,1]){
    const x=u+d*8,light=Math.max(...[-1,0,1].map(k=>back(x+k,WORLD_UP+y,1)));
    low=Math.min(low,light);
    if(light<20)throw Error('обрыв цепи '+[x,y,light]);
  }
}
console.log('минимальный оттенок',low);
const top=c.depth-4;
for(let y=top;y>=0;y-=RUNG){
  for(const k of [-8,0,8])if(back(u+k,WORLD_UP+y,1)<45)throw Error('перекладина '+[y,k]);
}
check('ступени и непрерывные цепи видны сквозь настил',top%RUNG===0);
for(const x of c.walls){
  if(front(x,FRONT_UP+22,0)<80||front(x,FRONT_UP+c.depth+9,0)<80)throw Error('пятка или оголовок '+x);
}
check('оковки над столбами и у ног',c.walls.length===5);
let min=99,open=0;
const X=x=>rn(x-c.elder)+45,Y=y=>rn(y-c.depth)+84;
{
  hereAt(c.elder-62,-c.depth);
  const x=90,y=90,q=V.q,sheet=paper(x*q*4,y*q*2),a=sheet.getContext('2d');
  for(let i=0;i<408;i++){
    P.x=c.elder+[-62,62,132,-132][i/102|0];
    G.ft=i/60;
    g.save();g.setTransform(q,0,0,q,0,0);g.fillStyle='#353241';g.fillRect(0,0,x,y);
    cupJudge(northR(),X,Y,x);g.restore();
    const f=northR().cup.elder;
    // Считаем расстояние до нарисованной стали, включая край повёрнутого бойка.
    const {w,d}=f.buf,metal=hex('#ac8c68'),edge=hex('#ffda90');
    let gap=Infinity;
    for(let j=0;j<d.length;j++)if(d[j]===metal||d[j]===edge){
      gap=Math.min(gap,Math.hypot(j%w-f.head[0],(j/w|0)-f.head[1]));
    }
    if(!Number.isFinite(gap))throw Error('пропал молоток');
    if(f.eyes.length===2)open++;
    min=Math.min(min,gap);
    if(gap<7)throw Error('лицо закрыто молотком '+[i,gap]);
    if(i%102===4||i%102===44)a.drawImage(cv,0,0,x*q,y*q,(i/102|0)*x*q,i%102===4?0:y*q,x*q,y*q);
  }
  __save(sheet,'props-ring-judge');
}
check('краткое моргание Хальва',open>380&&open<408);
check('молоток по обе руки, просвет '+min.toFixed(1),min>=7);
