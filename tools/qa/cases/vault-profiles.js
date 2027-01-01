// Проверки на прозрачном фоне. На готовой стене просвет в
// перекрытии может быть незаметен из-за кладки за спиной.
const b=new Buf(1760,Math.max(264,WORLD_UP+20));
function span(x,y,u,v){
  const n=Math.max(Math.abs(x-u),Math.abs(y-v));
  for(let i=0;i<=n;i++){
    const a=rn(lerp(x,u,i/n)),z=rn(lerp(y,v,i/n));
    if(!b.get(a,z))throw Error('разрыв в сечении '+[a,z]);
  }
}
shopRoof(b,140);
span(1545,36,1590,36);
for(const [a,d] of [[1498,1],[1635,-1]])span(a,66,a+d*49,36);
check('просвет у фонаря',!b.get(1510,90));
b.clear();
shopGallery(b,()=>WORLD_UP-2,{lanterns:[]});
const t=WORLD_UP-151;
for(const [x,d] of [[986,1],[1235,-1]]){
  span(x,t-42,x,WORLD_UP-6);
  span(x+d*5,t+47,x+d*65,t+1);
}
check('проём между консолями',!b.get(1098,t+47));
for(const style of ['bone','gaol','kitchen']){
  b.clear();
  vaultRibs(b,120,204,120,161,style);
  span(120,32,120,51);
  const k=60*.86;
  for(let i=0;i<=150;i++){
    const a=i/150*Math.PI;
    if(!b.get(120+66*Math.cos(a),43+k-(k+5)*Math.sin(a)))throw Error('разрыв дуги '+[style,i]);
  }
  for(const x of [57,183])span(x,94,x,203);
  check('над световым проёмом '+style,!b.get(120,72));
}
b.clear();larderHood(b,220,224,202);
for(const d of [-1,1]){
  span(220+d*39,24,220+d*39,149);
  span(220+d*72,151,220+d*72,222);
}
check('открытая топка',!b.get(220,192));
b.clear();pitCollar(b,120,47,37);
for(const d of [-1,1])span(120+d*37,47,120+d*37,87);
check('открытый проход',!b.get(120,85));
