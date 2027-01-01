// Сопоставляем дым с кромкой трубы в кадре при дробном движении камеры.
// Запечённая постройка сама по себе не доказывает, что средний план виден.
await testPlace("harvest",144);
G.foes=[];G.calm=false;
const draw=g.drawImage,pixel=northPixel,put=fireSm.put;
const seen=new Map(),smoke=[],fire=[],s=northR();
let handle,windlass;
g.drawImage=function(c,x,y,w,h){
  const q=W.rear.find(q=>q.cv===c);
  if(q){
    const t=g.getTransform();
    seen.set(q,{X:u=>t.e+(x+u*w/c.width)*t.a,Y:v=>t.f+(y+v*h/c.height)*t.d});
  }
  return draw.apply(this,arguments);
};
northPixel=function(x,y,w,h,c){
  if(c==='#ae9983'){
    const t=g.getTransform();
    smoke.push({x:t.e+(x+w/2)*t.a,y:t.f+(y+h)*t.d});
  }
  if(c==='#b6945c')handle=y;
  if(c==='#3e2e1f')windlass=y+h;
  return pixel(x,y,w,h,c);
};
fireSm.put=function(u,v,o,k){
  fire.push({x:u+Math.floor(PX(V.ex)+1e-6),y:v-Math.ceil(PX(V.eh)-1e-6)-V.gy,cv:this.at(o)});
  return put.call(this,u,v,o,k);
};
function view(x,i,dx=0){
  G.cam.x=camAt(x+dx+.333);G.cam.h=18.67;
  G.tip=G.banner=G.hint=null;G.cards=[];
  smoke.length=fire.length=0;seen.clear();
  testShot('fire-rye-'+x+'-'+i);
}
check('шесть построек',W.rear.length===6);
for(const q of W.rear){
  const a=q.live.find(p=>p.kind==='smoke'),b=q.cv.getContext('2d');
  if(a){
    const solid=v=>b.getImageData(a.x,v,1,1).data[3];
    check('устье и кладка · '+q.at,!solid(a.y)&&Array.from({length:24},(_,j)=>j+1).every(j=>solid(a.y+j)));
  }
  hereAt(q.at-104);
  for(const [i,dx] of [-151,0,151].entries()){
    testStep(17);view(q.at,i,dx);
    const p=seen.get(q);
    if(!p)throw Error('пропала постройка · '+q.at);
    if(a){
      const x=p.X(a.x+.5),y=p.Y(a.y+1);
      if(!smoke.length||smoke.some(v=>v.y>y+.01)||!smoke.some(v=>Math.abs(v.y-y)<.01&&Math.abs(v.x-x)<4*V.q))
        throw Error('дым на крыше · '+q.at+' · '+i);
    }
    if(q.kind==='kiln'){
      const watch=G.props.find(p=>p.k==='watchman'&&p.x<q.at&&p.x>q.at-300);
      check('просвет у чучела · '+dx,p.X(86)/V.q>watch.x+32-V.ex);
    }
  }
}
const live=W.north.live,flags=live.filter(q=>q.kind==='cloth'),ash=live.filter(q=>q.straw);
check('ленты на перекладинах',flags.length===5&&flags.every(q=>W.back.getContext('2d').getImageData(q.x,WORLD_UP+q.y,1,1).data[3]));
check('дым над углями',ash.length===11&&ash.every(q=>RYE_FIRES.some(x=>Math.abs(q.x-x)<=5)));
for(const x of [4420,4820,5190]){
  hereAt(x-144);view(x,'field');
  const flames=RYE_FIRES.filter(u=>Math.abs(x-u)<200).map(u=>fire.find(f=>f.x===u&&f.y===rn(ground(u))-2)?.cv);
  check('независимые языки · '+x,!flames.includes(undefined)&&new Set(flames).size===flames.length);
}
hereAt(RYE_WELL);use('ведро');hereAt(RYE_WELL-58);
let prev=28;
for(let i=0;i<8;i++){
  testStep(13);view(RYE_WELL,i);
  const gap=handle-windlass;
  if(!(gap>=-2&&gap<=prev))throw Error('подъём ведра · '+gap);
  prev=gap;
}
check('дужка у ворота',s.bucket&&prev<=0);
hereAt(RYE_WELL);use('зачерпнуть');testStep(7);view(RYE_WELL,8);
check('плавное погружение',handle>windlass&&handle-windlass<5);
testStep(15);view(RYE_WELL,9);
check('на верхнем упоре',s.bucket&&handle-windlass===prev);
