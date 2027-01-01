// Первичный привод и три ведомых пресса. Ось шестерни остаётся
// на опоре при прокрутке, торможении, остановке и возобновлении хода.
G.roam=true;await testPlace("mine2",532,"move",-LOWER_PIT.A);G.foes=[];
const s=northR(),A=LOWER_PIT.A,draw=g.drawImage,link=layChain,angles=[],belts=[];
const back=W.back.getContext('2d').getImageData(0,0,W.back.width,W.back.height).data;
for(const x of [545,583,...s.stamps.map(q=>q.x+RACKX)]){
 const h=x===545?78:116;
 for(let j=0;j<7;j++)for(let d=-3;d<4;d++){
   if(!back[((WORLD_UP-A-h+d)*W.back.width+x-j)*4+3])throw Error('ось без опоры '+[x,j,d]);
 }
}
// Измеряем по фактической границе чугунного бойка. Направляющая
// должна обхватывать только шток и ни разу не закрывать клеймо.
const hammer=stampArt(),strap=strapArt(),heads=[],pins=[];
const width=hammer.width,ink=hammer.getContext('2d').getImageData(0,0,width,hammer.height).data;
let shoulder=0,minGap=Infinity;
while(shoulder<hammer.height){
 let count=0;
 for(let x=0;x<width;x++)if(ink[(shoulder*width+x)*4+3]>160)count++;
 if(count>=20)break;
 shoulder++;
}
check('граница бойка',shoulder>=hammer.height-30&&shoulder<hammer.height-21);
g.drawImage=function(cv,...args){
 if(cv===hammer)heads.push([args[4]+cv.width/2,args[5]-args[1]+shoulder]);
 if(cv===strap)pins.push([args[0]+cv.width/2,args[1]+cv.height]);
 const t=g.getTransform();
 angles.push([cv,t.e,t.f,t.a,t.b]);
 return draw.apply(this,arguments);
};
layChain=(x,z,y,p)=>{belts.push([x,z,y,p]);link(x,z,y,p);};
let paused=0,n=0;
function sample(){
 const X=x=>x-513+n%3,Y=y=>y+A+149+n%2;
 g.save();g.resetTransform();g.imageSmoothingEnabled=false;
 angles.length=belts.length=heads.length=pins.length=0;lights.length=0;
 LAND.back(X,Y,600,.016,x=>X(x)+.67,y=>Y(y)+.33);
 g.restore();
 const {clock,stamps}=s;
 if(heads.length!==3||pins.length!==6)throw Error('пропал боёк или обойма');
 for(const [x,y] of heads){
   const stops=pins.filter(([u])=>Math.abs(u-x)<2);
   if(stops.length!==2)throw Error('смещение обоймы');
   for(const [,v] of stops)minGap=Math.min(minGap,y-v);
 }
 for(const [x,h,img,a] of [[545,78,cogWheel(12,9,1),clock.s/11],[583,116,cogWheel(12,9,1),clock.s/11],
   ...stamps.map(q=>[q.x+RACKX,116,cogWheel(8,9),q.p*TAU])]){
   if(!angles.some(([cv,u,v,c,t])=>u===X(x)&&v===Y(-A-h)&&cv===img&&Math.abs(c-Math.cos(a))+Math.abs(t-Math.sin(a))<1e-5))throw Error('ось '+[x,n]);
 }
 if(belts.length!==4||belts.some(([x,z,y,p],i)=>p!==(i%2?1:-1)*clock.s||
   i<2&&(x!==X(583)||z!==X(929))||i>=2&&Math.abs(z-Math.hypot(38,38))>.001))throw Error('цепи '+JSON.stringify(belts));
 const last=clock.s,v=clock.speed;
 n++;testStep();
 if(!v&&!clock.speed){if(clock.s!==last)throw Error('проскальзывание');paused++;}
 if(Math.abs(clock.s-last-TAU*11*clock.speed/60/STAMPT)>.001)throw Error('привод '+n);
}
hereAt(532,A);for(let i=0;i<174;i++)sample();
use('тормоз');for(let i=0;i<95;i++)sample();
testStep(457);for(let i=0;i<86;i++)sample();
g.drawImage=draw;layChain=link;
check('просвет над чугуном · '+minGap,minGap>=1);
check('совместный ход · '+n,paused>=48&&s.clock.speed===1&&s.brake===0);
