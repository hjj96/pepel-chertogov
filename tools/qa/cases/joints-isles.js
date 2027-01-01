// Проверяем швы до наложения травы и неба. Даже полностью связная
// арка может держаться на одном пикселе в середине каждой стойки.
G.roam=true;await testPlace("isles",1635);G.foes=[];
const {id}=testParts(W.back);
function span(x,y,w,h){
  const n=id(x,y);
  for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++){
    if(!n||id(i,j)!==n)throw Error('разрыв кладки или обвязки '+[i,j]);
  }
}
const y=rn(ground(1570)),arch=id(1570,y-109);
for(const d of [-1,1]){
  const x=1570+44*d;
  span(x-7,y-59,15,60);
  check('пята и замок арки '+d,id(x,y)===arch&&id(1570,y-66)===arch);
}
span(AERIE.keeper-45,-AERIE.loft-2,91,5);
for(const [x,a] of [[AERIE.west,37],[AERIE.east,31]]){
  const cap=rn(ground(x))-98;
  for(const d of [-1,1]){
    const u=x+d*(a-10);
    span(u,cap+18,1,17);
    check('подвеска под раскосом '+u,id(u,cap+34)===id(x,cap+6)&&!id(u+d*4,cap+29));
  }
}
// Без реи виден обрыв ванты у борта. Если взять весь корабль,
// обе половины соединены мачтой даже при зазоре на корме.
const cut=Object.assign(document.createElement('canvas'),{width:23,height:24});
cut.getContext('2d').drawImage(W.back,-1935,53-WORLD_UP-rn(ground(2024)));
const stern=testParts(cut,0);
check('оттяжка пришла в борт',stern.all.length===1&&stern.id(10,17)&&stern.id(10,22)&&stern.id(19,0));
stillShot('joints-isles-arch');
hereAt(1979);stillShot('joints-isles-wreck');
