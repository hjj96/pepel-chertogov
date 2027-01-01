await testPlace('inn',1490);
G.foes=[];
const x=1490;
const prep=(f,face=-1)=>{
  f.x=x;f.y=0;f.face=face;f.floor=()=>0;f.vx=0;
  f.state='idle';f.aware=true;f.t=.4;f.cool=2;
  for(let i=0;i<5;i++){G.ft+=1/60;f.simCloth?.(1/60);f.draw();}
  return f;
};
const spot=(f,m,d)=>steelPoint(f,m,d,f.x-d*f.r*.5,f.y-(f.boss?34:f.mid||22));
const hit=(f,m,d,o={})=>steelReact(f,{id:'sword',material:m,dir:d,force:1.35,cut:20,...spot(f,m,d),...o});
const types={
  flesh:[new Draugr(x),new Levy(x),new Berserk(x),new Miner(x),new Brokk(x),new Thrall(x,{look:'mk2'})],
  armor:[new Draugr(x,{helm:true}),new Huscarl(x),new Warden(x),new Copper(x),new Dvergr(x),
    new Torgrim(x),new ThrallPike(x),new Thrall(x,{look:'mk0'}),sagaFoe('drowned',x)],
  bone:['bones','heap','clerk'].map(kind=>sagaFoe(kind,x)),
  stone:[new Boss(),new Cinder(x)]
};
for(const [m,foes] of Object.entries(types))
  check('Материал корпуса · '+m,foes.every(f=>steelSurface(f,'hit')===m&&steelSurface(f,'kill')===m));
check('Магия и парирование не кровоточат',steelSurface(new RuneKing(x),'immune')==='stone'&&steelSurface(new Levy(x),'parry')==='armor');

// Щит должен принимать и слева, и справа. После удара в спину он не участвует.
for(const face of [-1,1])for(const f of [new Huscarl(x),new Dvergr(x),new Levy(x),sagaFoe('guard',x),new Torgrim(x)]){
  prep(f,face);
  if(!f.guarding()){f.set('alert');f.draw();}
  const strike=dir=>f.hurt({dir,dmg:2,poise:0,w:1,cut:15,blade:true});
  const m=steelSurface(f,strike(-face)),pt=spot(f,m,-face);
  const [u,v]=f.hand2,r=f.L.shield.r*(f.L.k||1);
  check('Обод · '+f.L.head+' '+face,m==='shield'&&Math.hypot(pt.x-f.wx(u),pt.y-f.wy(v))<r*1.1&&
    (pt.x-f.x)*face>f.r*.5&&f.buf.get(rn(f.rx+(pt.x-x)*face),rn(f.ry+pt.y)));
  const hp=f.hp;
  hit(f,m,-face); f.draw();
  check('Согнут локоть, урон не повторён',f.lastP.bx<f.shown.bx&&f.hp===hp&&!f.jk);
  check('Спина открыта',steelSurface(f,strike(face))!=='shield'&&f.hp<hp);
}
const off=(act,armor=false,calm=false)=>{
  const f=prep(new Draugr(x,{helm:armor}),1);
  G.calm=calm;
  hit(f,steelSurface(f,'hit'),act.dir||-1,act);
  G.ft+=.046;f.draw();G.calm=false;
  const p=f.lastP,base=f.shown;
  return {x:p.hx-base.hx,y:p.hy-base.hy,lean:p.ln-base.ln,nod:p.nod};
};
const side=off({cut:0}),up=off({cut:-54}),down=off({cut:54});
check('Движение в сторону удара',side.x<0&&off({dir:1}).x>0&&up.y<0&&down.y>0&&up.nod<down.nod);
check('Наклон от укола и рубящего удара',side.lean<0&&off({thrust:true}).lean>0);
check('Сила, доспехи, спокойный режим',off({force:3}).x<side.x&&off({},true).x>side.x&&off({},false,true).x>side.x);

for(const f of [new Warg(x),new Boar(x),new Seahrimnir(x),new AshBear({},x,{form:1,apart:false}),sagaFoe('spider',x),sagaFoe('spitter',x)]){
  prep(f);const head=f.lastP?.cx??f.head[0];hit(f,'flesh',1);
  G.ft+=.05;f.draw();
  check('Отдача · '+(f.school||f.id||f.type),Number.isFinite(f.head[0])&&(f.lastP?.cx??f.head[0])<head);
}
const both=prep(new Huscarl(x,{raged:true,bareArm:true}));
hit(both,'armor',1,{heavy:true,force:2.7});
G.ft+=.05;both.draw();
const [A,B]=[both.hand,both.hand2];
check('Обе руки на древке',both.lastP.two===1&&Math.abs((A[0]-B[0])*Math.sin(both.wa)-(A[1]-B[1])*Math.cos(both.wa))<1);
G.ft+=.6;both.draw();check('Отдача погасла',!both.steelHit);
hit(both,'armor',1);both.draw();
const still=both.lastP.hx;
G.stop=.05;both.draw();G.stop=0;
check('На паузе поза не накапливает смещение',both.lastP.hx===still);
both.dead=true;both.draw();check('Падение без повторного рывка',!both.steelHit);

// У владык Севера рисунок принадлежит отдельному актёру.
const save={...V};
g.save();g.resetTransform();
for(const saga of Object.keys(NORTH_DUELS)){
  const f=new SagaLord(saga,x);
  Object.assign(f,{state:'move',anim:.2,phase:2,face:1});
  Object.assign(V,{w:278,ex:f.x-132,gy:210-f.y,eh:0,fx:0,fy:0,q:1});
  G.ft+=.1;sagaLordArt(f);
  const a=steelActor(f),m=steelSurface(f,'hit'),pt=spot(f,m,-1);
  hit(f,m,-1);G.ft+=.05;sagaLordArt(f);
  check('Владыка · '+saga,a!==f&&a.steelHit&&Number.isFinite(a.lastP.tw+a.lastP.nod+pt.x+pt.y));
}
Object.assign(V,save);g.restore();
// От первого касания до полного возвращения в стойку.
const frames=[
  [new Draugr(x),'flesh',{cut:56}],[new Draugr(x),'flesh',{cut:-56}],
  [new Draugr(x),'flesh',{thrust:true,cut:0}],[new Draugr(x,{helm:true}),'armor',{cut:56}],
  [new Huscarl(x),'shield',{cut:0}],[new Levy(x),'shield',{cut:18}],
  [sagaFoe('guard',x),'shield',{cut:50}],[new Dvergr(x),'shield',{cut:0}],[new Warg(x),'flesh',{cut:-48}]
];
const sheet=document.createElement('canvas'),moments=[-1,0,1,3,5,8,12,16];
sheet.width=90*2*moments.length;sheet.height=52*2*frames.length;
const grid=sheet.getContext('2d');grid.imageSmoothingEnabled=false;grid.scale(2,2);
for(const [i,[f,m,o]] of frames.entries()){
  prep(f,1);
  for(const [j,t] of moments.entries()){
    if(!t){f.jolt(-1,.9);hit(f,m,-1,o);}
    if(t>0){for(let u=moments[j-1];u<t;u++){G.ft+=1/60;f.simCloth?.(1/60);f.draw();}}else f.draw();
    grid.fillStyle=(j+i)%2?'#505867':'#474c5a';grid.fillRect(j*90,i*52,90,52);
    grid.drawImage(f.cv,j*90+39-rn(f.rx),i*52+48-rn(f.ry));
  }
}
__save(sheet,'steel-poses');

// Блок в мире игры, уже после смены земли.
await testPlace('road',640);
const guard=new Huscarl(682);
G.foes=[guard];
guard.aware=true;guard.cool=3;
stillShot('steel-before');
const attack={dmg:3,poise:0,dir:1,cut:22,blade:true,w:1};
const m=steelSurface(guard,guard.hurt(attack));
check('Удар у дороги принят щитом',m==='shield');
const point=spot(guard,m,1);
hit(guard,m,1,{cut:attack.cut});
FX.sparks(point.x,point.y,-1,8);
testStep(2);stillShot('steel-guard');
