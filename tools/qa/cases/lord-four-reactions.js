/* Сравниваем два рисунка в одну и ту же долю боя. Движение головы,
   глаз и плеча не должно сдвинуть ни кисти, ни боевой конец оружия. */
const view={...V},paint=Actor.prototype.paint;
let actor;
Actor.prototype.paint=function(...args){
  const z=paint.apply(this,args);if(this.boss)actor=this;return z;
};
const rows=[
  ['jailer','parried','hurt',.58,[.1,.29,.45]],
  ['cook','hit','attack',.51,[.13,.25,.35]],
  ['cook','block','attack',.51,[.11,.22,.33]],
  ['skadi','miss','attack',.51,[.09,.24,.34]],
  ['noon','wound','hurt',.67,[.085,.14,.26]],
  ['noon','break','kneel',1.56,[.16,.5,.75]]
];
const sheet=document.createElement('canvas'),w=214,h=128;
sheet.width=6*w;sheet.height=rows.length*h;
const grid=sheet.getContext('2d');
const portraits=document.createElement('canvas'),side=168;
portraits.width=side*6;portraits.height=side*rows.length;
const faces=portraits.getContext('2d');
faces.imageSmoothingEnabled=false;
const x=665,y=ground(x);
Object.assign(V,{w,ex:x-76,gy:114-y,eh:0,fx:0,fy:0,q:1});
g.save();g.resetTransform();g.imageSmoothingEnabled=false;
for(const [row,[saga,feeling,state,dur,ages]] of rows.entries()){
  if(__areas.length&&!__areas.includes(saga))continue;
  const make=(key,age,stance=state)=>({
    x,y,face:1,saga,state:stance,action:'swing',phase:row%2+1,eyes:[],ox:0,oy:0,fade:1,
    dur,anim:stance==='wind'?.86:(stance==='attack'?.3:0)+age/dur,duelT:3+age,feltAt:3,feeling:key
  });
  const render=(f,col)=>{
    actor=null;
    g.fillStyle=col%2?'#505867':'#474c5a';g.fillRect(0,0,w,h);
    sagaLordArt(f);
    if(!actor)throw Error('Пропал рисунок '+saga);
    const a=actor,p=a.lastP;
    const local=([u,v])=>[u-a.rx,v-a.ry];
    if(col!=null){
      grid.drawImage(cv,0,0,w,h,w*col,row*h,w,h);
      const [u,v]=local(a.head),d=saga==='noon'?28:saga==='cook'?56:42;
      faces.drawImage(cv,rn(x-V.ex+u-d/2),rn(y+V.gy+v-d/2),d,d,col*side,row*side,side,side);
    }
    const tip=a.buf.sgClaw||a.buf.sgCluster||local(a.tip);
    return {grip:[...local(a.hand),...local(a.hand2),...tip,a.wa],nod:p.nod,face:p.face};
  };
  let motion=0,gap=0,changed=false;
  for(const [j,age] of ages.entries()){
    G.ft+=.05;G.t+=.05;
    const base=render(make(null,age),j*2);
    const event=render(make(feeling,age),j*2+1);
    motion=Math.max(motion,Math.abs(event.nod-base.nod));
    if(base.face!==event.face)changed=true;
    gap=Math.max(gap,...base.grip.map((v,i)=>Math.abs(event.grip[i]-v)));
  }
  const who=saga+' · '+feeling;
  check('Мимика и жест в ответ на событие · '+who,changed&&motion>7);
  // У Полудницы суставы округляются по четвертям клетки.
  check('Хват не сдвинулся · '+who,gap<(saga==='noon'?.26:.01));
  for(const [age,stance] of [[.28,'wind'],[1.6,'move'],[.12,'die'],[.26,'change']]){
    const a=render(make(null,age,stance)),b=render(make(feeling,age,stance));
    if(a.nod!==b.nod||a.face!==b.face)throw Error('Жест задержался · '+who+' / '+stance);
  }
  if(saga==='noon'){
    const a=render({...make(null,.13),mirage:true}),b=render({...make(feeling,.13),mirage:true});
    check('У миража нет боли · '+feeling,a.nod===b.nod&&a.face===b.face);
  }
}
__save(sheet,'lord-four-reactions');
__save(portraits,'lord-four-faces');
g.restore();Actor.prototype.paint=paint;Object.assign(V,view);
