// Рисуем ключевые кадры на общем настиле. Исход определяем
// в самой игре, а позы после события снимаем в заданные моменты.
await testPlace('web',520);
G.foes=[];G.taken.jump=G.taken.parry=1;
P.x=768;P.y=0;P.face=-1;
function sheet(name,f,start,times,large=false){
  const z=large?2:3,w=large?256:144,h=large?154:92;
  const c=document.createElement('canvas');c.width=w*z*times.length;c.height=h*z;
  const b=c.getContext('2d');b.imageSmoothingEnabled=false;
  f.aware=true;f.face=1;f.y=0;f.vx=0;f.ph=.84;f.floor=()=>0;
  G.foes=[f];G.t=G.ft=50;
  start(f);
  for(const [i,t] of times.entries()){
    G.ft=G.t=50+t;
    f.t=t;
    if(f.flash)f.flash=Math.max(0,FLASH-t);
    if(f.type==='wisp'||f.type==='corbie'){
      f.beat=2+t*18;
      f.update(1/60);
      f.y=0;
    }
    f.simCloth(1/60);f.draw();
    const B=f.buf,dx=i*w*z;
    let clip=false;
    for(let j=0;j<B.d.length;j++)if(B.d[j]){
      const x=j%B.w,y=j/B.w|0;
      if(!x||!y||x===B.w-1||y===B.h-1)clip=true;
    }
    if(clip)throw Error(name+' · край кадра '+t);
    b.save();b.beginPath();b.rect(dx,0,w*z,h*z);b.clip();
    b.fillStyle=i%2?'#454e58':'#505962';b.fillRect(dx,0,w*z,h*z);
    const gy=h-(f.type==='wisp'||f.type==='corbie'?32:13);
    b.fillStyle='#24282b';b.fillRect(dx,(gy+1)*z,w*z,h*z);
    b.drawImage(f.cv,dx+((large?95:w/2)-rn(f.rx))*z,(gy-rn(f.ry)+rn(f.y))*z,B.w*z,B.h*z);
    b.restore();
  }
  __save(c,'instinct-'+name);
  check(name+' · фигура в кадре',f.buf.d.some(x=>x));
}
for(const [name,kind,o] of [
  ['spider','spider'],['hatch','spider',{hatch:true}],['longlegs','longlegs'],
  ['widow','longlegs',{pitQueen:true,shell:PIT_SHELL,dims:[188,158,92,111]}]
]){
  const f=sagaFoe(kind,520,o);
  sheet(name,f,v=>{
    v.start(DR.low);if(v.pitQueen)v.atk.reach=54;
    v.t=.73;v.attackTick(v.atk);
  },[.36,.56,.73,.85]);
  check(name+' · промах',!f.done);
  if(name==='hatch'||name==='spider')check(name+' · отпрыгнул',f.vx<0);
  else check(name+' · остался на месте',!f.vx);
  if(name==='widow')check('звякнул панцирь',f.rattle);
}
const spit=sagaFoe('spitter',520);
sheet('spitter',spit,f=>{f.set('chant');f.t=.46;northWound(f,5);},[.04,.14,.23,.36]);
check('оборваны нити',spit.tornAt===50&&spit.state!=='chant'&&!northR().bolts.length);
for(const [name,kind,o] of [
  ['grey','wolf',{look:'grey'}],['brown','wolf',{look:'brown'}],['rye','wolf',{rye:true}],
  ['sleet','white'],['hail','white',alpineWolf(520,1)],['drift','white',alpineWolf(520,2)],
  ['hoar','white',alpineWolf(520,3)],['shield','white']
]){
  const f=sagaFoe(kind,520,o);
  sheet(name,f,v=>{
    v.set('leap');v.t=.45;v.lv=name==='shield'?-60:240;v.done=name==='shield';v.update(1/60);
  },[.1,.22,.33,.51]);
  check(name+' · исход прыжка',f.state==='land'&&f.turnBack===(name==='shield'?'shield':'miss'));
  f.set('over');f.set('land');
  check('переход через овраг без промаха',!f.turnBack);
}
sheet('boar',sagaFoe('boar',520),f=>{f.hit=false;f.set('skid');},[.09,.21,.32,.49]);
sheet('ashDog',sagaFoe('ashDog',520),f=>{
  northR().drops=[];f.set('chase');spillBrine(520);
},[.05,.16,.34,.64]);
sheet('ashen',sagaFoe('ashen',520),f=>{
  P.soak=5;P.x=577;f.set('chase');f.cool=2;
  for(let i=0;i<16;i++)f.update(1/60);
  P.soak=0;P.x=768;
},[.05,.22,.38,.55]);
sheet('mud',sagaFoe('mud',520,{hide:false}),f=>f.start(BG.grab),[.82,.94,1.08,1.32]);
sheet('shade',sagaFoe('shade',520),f=>f.set('scream'),[1.46,1.68,1.78,1.98]);
sheet('corbie',new MossRaven(520,{high:69}),f=>{
  f.set('chase');f.bag=17;f.beat=2;f.vy=-70;
},[.01,.07,.17,.3]);
sheet('wisp',new MossWisp(520),f=>{
  f.set('dart');f.set('chase');f.vy=0;f.cool=2;f.y=0;
},[.03,.11,.25,.68]);
sheet('bones',sagaFoe('bones',520),f=>f.parried('hi'),[.04,.17,.29,.43]);
sheet('troll',sagaFoe('troll',520),f=>{
  f.set('chase');f.cool=1;G.hurls=[{src:f,back:true}];f.update(1/60);G.hurls=[];
},[.05,.2,.39,.5],true);
sheet('heap',sagaFoe('heap',520),f=>{
  f.start(MT.smash);f.t=1.28;f.update(1/60);
},[1.37,1.53,1.7,1.89],true);
for(let n=0;n<5;n++){
  const f=new Potboy(520,0,n,'idle',1,[240,822]);
  sheet('potboy'+n,f,v=>{
    if(!n){v.set('sleep');v.ear=.82;}
    if(n===1||n===2){v.set('chase');v.returnedDish();}
    if(n===3){v.set('chase');v.lost=.62;}
    if(n===4)v.start(MT.smash);
  },n===4?[1.32,1.46,1.62,1.82]:[.04,.17,.31,.56],true);
}
// Отличаем развилку поведения от отличий в рисунке.
for(const [kind,look,hit,wet,again] of [
  ['wolf','grey',false,false,false],['wolf','grey',true,false,true],
  ['wolf','brown',false,false,true],['ashDog','ash',true,true,false]
]){
  const f=sagaFoe(kind,520,{look});
  f.start(f.nip);f.t=f.atk.to+.02;f.done=hit;f.again=true;
  if(wet)f.wetT=G.t+5;
  f.attackTick(f.atk);
  check(look+' · повтор после '+(hit?'укуса':'промаха'),f.again===again);
}
const husk=sagaFoe('bones',520);
husk.start(DR.slash);husk.plan=[DR.back];husk.t=.78;husk.attackTick(husk.atk);
check('после промаха кости не бьют наотмашь',!husk.plan.length);
const mill=new Potboy(520,0,4,'idle',1,[240,822]);
P.state='block';mill.begin(MT.sweep,MT.smash);
check('один замах сверху против щита',mill.atk.anim==='mSmash'&&!mill.plan.length);
