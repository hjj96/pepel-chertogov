// Проверяем рисунок до закраски переднего плана кувшинами.
const {A,B,U,L}=LARDER,loaf=kitchenLoaf,fish=larderFish,bread=[],drying=new Buf(L,180);
let hooks=0;
kitchenLoaf=function(b,x,y,s,w,h){
  if(b.w===L&&y===U-A-105)bread.push([x-rn(w/2),x+rn(w/2)]);
  loaf(b,x,y,s,w,h);
};
larderFish=function(b,x,y,s,n){
  if(x>525&&x<987&&b.w===L){
    fish(drying,x,y-(U-B)+180,s,n);hooks++;
  }
  fish(b,x,y,s,n);
};
await testPlace('burrow',96,'move',-A);
kitchenLoaf=loaf;larderFish=fish;
bread.sort((a,b)=>a[0]-b[0]);
check('четыре отдельные буханки по бокам дымника',bread.length===4&&
  bread.every(([a,z],i)=>a>=1074&&z<=1217&&(!i||a>bread[i-1][1]+1))&&bread[1][1]<1133&&bread[2][0]>1157);
for(const p of G.props.filter(p=>p.x>525&&p.x<987&&p.y<=-B&&p.y> -B-100)){
  for(let j=0;j<p.raw.h;j++)for(let i=0;i<p.raw.w;i++)
    if(p.raw.get(i,j)&&drying.get(p.x-p.ax+i,180+B+p.y-p.ay+j))
      throw Error('Рыба касается посуды · '+p.x);
}
check('шесть подвесов в Солильне',hooks===6);
