// Пояс кровли без просветов над обеими галереями. Проверяем не
// только отдалённый кадр, но и точки, к которым пристёгнут канат.
G.roam=true;G.taken.jump=G.taken['guide-throne']=1;
await testPlace('throne',82);
G.fires.fill(true);G.foes=[];
const e=ASH_EAVES,c=W.hall.loft,r=NIGHTWATCH,q=northR().watch.lamp;
const raw=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
function solid(x,h){return raw[4*((e.top-h)*c.width+x)+3]===255;}
for(const x of e.props){
  check('опора '+x,solid(x,475)&&solid(x,465)&&solid(x,455)&&solid(x,442));
}
for(let x=e.left;x<c.width;x++){
  if(!solid(x,FHUP))throw Error('разрыв перекрытия '+x);
  if(x>=e.ridge&&!solid(x,e.top))throw Error('разрыв над крышей '+x);
}
const fires=northFires('throne');
check('обе площадки',fires.length===2&&fires.every(f=>G.fires[f.i]));
const cord=ashLine,cords=[];
ashLine=function(x,y,u,v,p){
  cords.push({x:x+Math.floor(PX(V.ex)+1e-6),y:V.gy+Math.ceil(PX(V.eh)-1e-6)-y,
    u:u+Math.floor(PX(V.ex)+1e-6),v:V.gy+Math.ceil(PX(V.eh)-1e-6)-v});
  cord(x,y,u,v,p);
};
function view(x,i){
  G.cam.x=camAt(x)+(i%2?.33:.667);G.cam.h=-(i%3)*.33;
  G.shake=0;G.tip=null;G.banner=null;G.hint=null;G.cards=[];cords.length=0;
  testShot('loft-'+x+'-'+i);
}
for(const [i,x] of [86,498,1064,2036,2230].entries()){
  hereAt(x);view(x,i);
  if(i===1||i===2){
    const [u,h]=e.cleats[i-1];
    const a=cords.find(k=>k.x===u);
    check('люстра '+u,a&&a.y===e.under-6&&a.u===u&&a.v===h+56);
  }
}
hereAt(r.rope-42);testStep(16);
for(let i=0;i<64;i++){
  if(i===2)press('light');
  if(i===0||i===15||i===27||i===45||i===63)view(1478,i);
  else{
    G.cam.x=1478;G.cam.h=(i%2?0:.333);G.shake=0;
    cords.length=0;drawFrame(.016);
  }
  const a=cords.find(k=>k.x===r.rope),b=cords.find(k=>k.x===r.hook);
  const an=swingOf(q),turn=Math.abs(an)>.02?an:0;
  const dx=q.s==='hang'?rn((e.loft-q.h)*Math.sin(an)):rn((q.drift||0)*q.y/q.h);
  if(!a||!b||a.y!==e.loft||b.y!==e.loft)throw Error('отрыв от блока '+i);
  if(a.v!==24+rn(q.h-q.y)||b.u!==q.x+dx-rn(56*Math.sin(turn))||
    b.v!==rn(q.y)+rn(56*Math.cos(turn)))throw Error('длина '+i);
  const len=Math.hypot(a.x-a.u,a.y-a.v)+Math.hypot(b.x-b.u,b.y-b.v);
  if(Math.abs(len-(e.loft*2-24-q.h-56))>.5)throw Error('ход каната '+i+' '+len);
  testStep();
}
check('свободный конец следует за колесом',q.s==='down');
