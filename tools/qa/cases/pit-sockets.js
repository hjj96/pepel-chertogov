// Карнизы и железо должны держаться без цвета фоновой стены.
const {A,C:low,rooms}=LOWER_PIT;
await testPlace("mine2",540,"move",-A);
const spans=[[1,[500,988]],[4,[2586,2659,2836,2912]],[8,[48,456]],[9,[500,730,1012]]];
for(const [i,xs] of spans){
  const r=rooms[i],b=new Buf(r.x1+20,221),t=12,y=t+r.top-r.bot;
  pitMasonry.hall(b,r,y,t,i);
  for(const x of xs){
    for(let d=-7;d<=7;d++)for(let v=t+13;v<=y-4;v++){
      if(!b.get(x+d,v))throw Error('просвет у колонны '+[x+d,v]);
    }
  }
  check('карниз и колонны · '+r.name,true);
}
// Считаем размер зубьев и форму фонаря по спрайтам, включая обводку.
function outline(cv){
  const {width:w,height:h}=cv,a=cv.getContext('2d').getImageData(0,0,w,h).data,pts=[];
  for(let i=0;i<w*h;i++)if(a[4*i+3]>90)pts.push([i%w+.5-w/2,(i/w|0)+.5]);
  return pts;
}
const glass=outline(pitLamp(0));
function radius(cv){return Math.max(...outline(cv).map(([x,y])=>Math.hypot(x,y-cv.height/2)));}
const wheels=[[545,A+78,radius(cogWheel(12,9,1))],[929,A+116,radius(rackGear())]];
const row=[517,968,2709,2783,232,403,338];
const lampAt=(x,h)=>LOWER_PIT.hooks.find(l=>l[0]===x&&-l[1]>h&&-l[1]<h+155);
let gap=Infinity;
for(const [j,x] of row.entries()){
  const bed=j<4?A:low;
  const [u,y,len,,,,limit]=lampAt(x,bed);
  if(!limit)throw Error('свободная дужка у стойки '+x);
  for(let i=0;i<=24;i++){
    const a=lerp(-limit,limit,i/24),c=Math.cos(a),s=Math.sin(a);
    for(const [px,py] of glass){
      const X=u+.5+c*px-s*(py+len-2),H=-y-s*px-c*(py+len-2);
      if(j<2){
        const [cx,h,r]=wheels[j];
        gap=Math.min(gap,Math.hypot(X-cx,H-h)-r);
      }else if(j<4){
        if(Math.abs(X-2746)>48||H-bed<49)throw Error('подвес у входа '+x);
      }else if(j<6&&(Math.abs(X-x-.5)>=9||H-bed<58))throw Error('край ниши '+x);
      else if(j===6&&(X<327||X>350))throw Error('касание полки '+X);
    }
  }
}
check('просвет до вращающихся зубьев · '+gap.toFixed(2),gap>1);
G.foes=[];
for(const [x,h] of [[542,A],[923,A],[2746,A],[289,low],[697,low]]){
  hereAt(x,h);
  stillShot('pit-sockets-'+x);
}
