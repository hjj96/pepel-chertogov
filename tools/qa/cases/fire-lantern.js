// Ручной фонарь Лита, заплечная лампа и скоба вагонетки.
// Замер центра стекла в экранных пикселях с учётом наклона и хода пружин.
await testPlace('mine2',151,'move',-LOWER_PIT.A);
const s=northR(),{A,B,C}=LOWER_PIT;
G.foes=[];G.calm=false;
const draw=g.drawImage,lamps=[],glass=cartLamp();
g.drawImage=function(c,...args){
 if(c===glass){
   const t=g.getTransform(),u=args[0]+4,v=args[1]+7;
   lamps.push({x:(t.e+t.a*u+t.c*v)/V.q+PX(V.ex),y:(t.f+t.b*u+t.d*v)/V.q-V.gy-PX(V.eh)});
 }
 draw.call(this,c,...args);
};
function view(x,h,i){
 G.cam.x=camAt(x)+(i%2?29.33:-18.667);G.cam.h=h+(i%2?.33:-.667);
 G.banner=G.tip=G.prompt=G.hint=null;G.cards=[];
 G.t+=.29;G.ft+=.29;stepFires(.29);air=roomAir(6);updRooms(.45);
 lamps.length=0;drawFrame(.016);
}
function checkLight(name,color,n=1,tol=.5){
 const lit=lights.filter(q=>q.color===color&&(color!==MINE.lamp||q.r===76));
 if(lamps.length!==n||lit.length!==n||lamps.some(p=>!lit.some(l=>Math.hypot(l.x-p.x,l.y-p.y)<tol)))
   throw Error([name,JSON.stringify(lamps),JSON.stringify(lit)].join(' / '));
}
function sheet(name,count,w=190,h=155,m=5){
 const a=document.createElement('canvas'),ctx=a.getContext('2d');
 a.width=w*m;a.height=h*Math.ceil(count/m);ctx.imageSmoothingEnabled=false;
 const q=V.q;let i=0;
 return (x,y)=>{
   ctx.drawImage(cv,rn(q*(x-V.ex-50)),rn(q*(V.gy+y+V.eh-59)),q*100,q*82,i%m*w,Math.floor(i/m)*h,w,h);
   if(++i===count)__save(a,name);
 };
}
const lit=sheet('lamp-lift',10);
for(let i=0;i<6;i++){
 s.lifted=i/10;P.x=PIT_LAMP+68;P.y=-A-128;
 view(PIT_LAMP,A+130,i);
 checkLight('ламповщик в клети '+i,'#ffb945');
 lit(PIT_LAMP,-A-130);
}
s.lifted=.96;view(PIT_LAMP,A+130,0);
check('свет ушёл за край шахты',!lights.some(q=>q.color==='#ffb945'));
G.taken.lampLift=1;s.lifted=1;
for(let i=0;i<4;i++){
 P.x=PIT_LIT+(i%2?-66:66);P.y=-C;
 view(PIT_LIT,C,i);
 checkLight('Лит '+i,'#ffb945');
 const a=s.lighter,u=rn(a.hand[0])-rn(a.rx),v=rn(a.hand[1])-rn(a.ry);
 if(Math.abs(lamps[0].x-PIT_LIT-u*a.face)>2.01||Math.abs(lamps[0].y+C-v-10)>.1)
   throw Error('дужка в руке');
 lit(PIT_LIT,-C);
}
check('ламповщик в клети и у дома',s.lifted===1);
const cart=sheet('lamp-cart',10);
const q=s.cart;q.x=2526;q.h=B;P.x=q.x-76;P.y=-B;
for(const a of [-.27,-.11,0,.1,.26])for(const d of [4,-5]){
 q.a=a;q.dip=d;
 view(q.x,B,d);
 checkLight('колёса '+a+' '+d,MINE.lamp,1,.6);
 cart(q.x,-B);
}
check('скоба лампы над передним колесом',true);
const poses=[
 ['move',.2],['move',.36,95],['move',.42,150],['block',.23],['jump',.34,61],
 ['drink',.43],['atk1',.19],['rest',.8],['downed',.15],
 ...Array.from({length:10},(_,i)=>['roll',.032*i+.034,167]),['die',.75]
];
const hero=sheet('lamp-player',poses.length*2);
for(const f of [1,-1])for(const [state,t,v=0] of poses){
  Object.assign(P,{state,t,face:f,pf:f,x:720+.33*f,y:-C-(state==='jump'?34:0),
    vx:v*f,ph:t*7,lag:v?1.67:0,did:state==='downed',t1:0});
  s.wick=state==='block'?2:26;
  for(let i=0;i<2;i++){
    view(P.x,-P.y,i);
    checkLight([f,state,t,i].join(' '),'#ffb25b',Number(state!=='die'),.6);
    if(!lamps.length)continue;
    const {x,y}=lamps[0],u=P.wx(P.neck[0]),v=P.wy(P.neck[1])+P.lag;
    if((u-x)*f<14.5||(u-x)*f>17.5||y>P.y-6.5||y-v>11.5)throw Error('лампа сошла с крюка '+[state,t,f,x,y,u,v]);
  }
  hero(P.x,P.y);
}
s.wick=0;P.state='move';
view(P.x,-P.y,0);
checkLight('потухший фитиль','#ffb25b',0);
check('лампа на плече · '+poses.length*2,true);
