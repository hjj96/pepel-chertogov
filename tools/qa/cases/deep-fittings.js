// Проверяем рисунок без фона. Иначе все просветы вокруг осей
// и под стойками заполняет камень стены или темнота проёма.
const y=245;
function full(b,x1,x2,lo,hi){
 for(let x=x1;x<=x2;x++)for(let h=lo;h<=hi;h++)
  if(!b.get(x,y-h))throw Error('Разрыв опоры '+[x,h]);
 return true;
}
function connected(b,x,a,z,r=1){
 for(let h=a;h<=z;h++){
  let ok=false;
  for(let i=x-r;i<=x+r;i++)if(b.get(i,y-h))ok=true;
  if(!ok)throw Error('Прерван подвес '+[x,h]);
 }
 return true;
}
const pit=new Buf(2000,250);
inTone(MINE.stone,()=>{
 pitGlassHangers(pit,y,false);pitGlassHangers(pit,y,true);
 pitCrownedHearth(pit,PIT_FIGURE,y);
});
for(const [x,k] of PIT_GLASS)if(!k){
 for(const d of [-1,1]){
  const u=x+d*26;
  check('подвес на двух ярусах '+u,connected(pit,u,54,213)&&full(pit,u-1,u+1,60,122));
 }
 for(let h=46;h<=211;h++)for(let u=x-6;u<=x+6;u++)
  if(pit.get(u,y-h))throw Error('Тяга в шлице луча '+[u,h]);
}
check('пята площадки на шлеме',full(pit,PIT_FIGURE-20,PIT_FIGURE+20,101,110));
const bone=new Buf(180,250);
inTone(TOMB.warm,()=>naveWindlass(bone,84,y));
for(const d of [-1,1])check('цепь до крышки '+d,connected(bone,84+8*d,1,118));
const jail=new Buf(200,250);
inTone(TOMB.warm,()=>{
 gaolStove(jail,96,y,189);
 gaolProp(jail,12,y,116);
});
check('защита от просвета у дымника',full(jail,76,116,105,161));
check('стойка до подножия',full(jail,10,14,0,116));
for(const spare of [true,false]){
 const b=new Buf(200,250);
 kitchenMill(b,100,y,spare);
 check('камень на опоре '+spare,full(b,90,110,5,21));
 if(spare){
  check('цепь до скобы',connected(b,100,134,208,2));
  check('отверстие для вала свободно',b.get(100,y-61)===KITCH.iron[0]);
 }else{
  check('вал в ступице',full(b,95,105,66,76));
  for(const d of [-1,1])check('рама до ларя '+d,connected(b,100+59*d,5,145));
 }
}
