// Проверяем готовый слой. За сетями и колесом виден дальний ярус,
// но ни одна нить или лопасть не должна оказаться в воздухе сама по себе.
await testPlace('undercroft',1227,'move',-UNDER.A);
const {U,A,B}=UNDER,parts=testParts(W.back);
for(const [a,z,h,top,post] of [
  [151,304,A,118,139],[580,759,A,141,569],[923,1061,A,141,1074],
  [1204,1340,A,161,1195],[1180,1292,B,120,1150]
]){
  const frame=parts.id(post,-h-3);
  let glass=0,paint=0;
  for(let x=a;x<z;x++)for(let v=33;v<top;v++){
    const id=parts.id(x,-h-v);
    if(!id)glass++;
    else if(id===frame)paint++;
    else throw Error('Без крепления · '+[x,h+v,id,frame]);
  }
  check('сквозной проём и крепления · '+a,glass>800&&paint>500);
}
const doors=UNDER.cuts.filter(([a,z])=>z-a===22);
for(const [a,z,h,t] of doors){
  const front=W.front.getContext('2d').getImageData(a,U-t-11,z-a,t-h+11).data;
  for(let i=3;i<front.length;i+=4)if(!!front[i]!== (i<11*22*4))throw Error('Кромка двери · '+[a,i]);
}
check('пороги остаются свободными',doors.length===7);

// Проверка звонницы и креплений без стены под ними. Сравниваем
// связность рисунка опор с точкой подвеса каждой подвижной чаши.
const b=new Buf(1630,160);
graveBellFrame(b,b.h);
const bell=testParts(b.canvas(),b.h),foot=bell.id(1260,-2);
check('оба столба под балкой',foot&&bell.id(1595,-2)===foot);
for(const [x,h] of GRAVE_BELLS)check('шарнир на цепи · '+x,bell.id(x,-h)===foot);
for(let i=0;i<GRAVES.stones.length;i++){
  const q=new Buf(116,137);
  inTone(TOMB.stone,()=>graveShrine(q,58,q.h,i));
  const rack=testParts(q.canvas(),q.h),pier=rack.id(21,-2);
  check('щит, плита, чаша и пяты · '+i,pier&&rack.id(95,-2)===pier&&rack.id(58,-71)===pier&&
    rack.id(58,-ROW_CUP)===pier&&rack.id(58,-116)===pier);
}
