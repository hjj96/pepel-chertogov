// Гребцы возвращают огонь на щиты ладьи. Удар в полёте должен
// зажигать его на настоящем месте черепа, даже на высоте прыжка.
await testPlace('shipcrypt',142);
const s=northR(),put=Fire.prototype.put,flames=[];
G.foes=[];
Fire.prototype.put=function(u,v,o,k){
  if(this===fireCold)flames.push({
    x:u+Math.floor(PX(V.ex)+1e-6),y:v-V.gy-Math.ceil(PX(V.eh)-1e-6),slot:this.at(o,k)
  });
  return put.call(this,u,v,o,k);
};
function view(x,h,i,name,w=166,z=160){
  G.cam.x=camAt(x)+(i%2?.33:-.667);G.cam.h=h-38+(i%2?.67:-.333);
  air=roomAir(6);updRooms(.45);
  G.cards=[];G.tip=G.banner=G.hint=null;
  G.ft+=.31;G.t+=.31;stepFires(.31);
  flames.length=0;drawFrame(.016);
  const c=document.createElement('canvas'),s=V.q;c.width=s*w;c.height=s*z;
  const u=c.getContext('2d');
  u.drawImage(cv,rn(s*(x-V.ex-w/2)),rn(s*(V.gy+V.eh-h-z/2)),w*s,z*s,0,0,w*s,z*s);
  __save(c,'fire-deck-'+name+'-'+i);
}

const slots=new Set();
for(const q of GRAVES.stones.slice(0,6)){
  const from=q.x+(q.i%2?-1:1)*56;
  hereAt(q.x-88,q.h);testStep(12);
  const h={x:from,y:-q.h,sx:from,sy:-q.h-29,t:q.i%2?.16:1,drop:.34,crewName:q.i+1};
  const [x,y]=skullFlight(h);s.bones.push(h);
  view(q.x,q.h+44,0,'stone-'+q.i,218,162);
  sagaSmite(x-8,x+8,y+3,29,{},y-18,1,new Set());
  s.bones.length=0;
  const a=s.lit.at(-1);
  check('вылет · '+q.name,!!a&&a.q===q&&G.taken[q.key]);
  for(const [i,t] of [0,.24,.52,.76,.999,1.1].entries()){
    a.t=t;view(q.x,q.h+44,i+1,'stone-'+q.i,218,162);
    const glow=lights.filter(l=>l.color==='#8efbed');
    if(t>=1){
      check('огонь принят · '+q.name,!glow.length);continue;
    }
    const l=glow[0],fire=l&&flames.filter(f=>f.x===rn(l.x)&&f.y===rn(l.y+5));
    if(glow.length!==1||fire.length!==1)throw Error([q.name,t,'ореол',glow.length].join(' / '));
    if(t===0)check('в самом черепе · '+q.name,fire[0].x===rn(x)&&fire[0].y===rn(y-8));
    if(t>.98)check('в чаше · '+q.name,fire[0].x===q.x&&fire[0].y===-q.h-ROW_CUP);
    slots.add(fire[0].slot);
  }
}
check('у каждого гребца свой огонь',slots.size===6);
G.taken.rower6=1;
const {shipX,B}=GRAVES;
hereAt(shipX,B);testStep(13);
for(let i=0;i<4;i++){
  s.song=5.1-1.6*i;view(shipX,B+52,i,'crypt-ship',392,228);
  const deck=new Set();
  for(const {rim:[x,y]} of GRAVES.stones){
    const v=y-GRAVES.U,fire=flames.filter(f=>f.x===x&&f.y===v-14);
    if(fire.length!==1||!lights.some(l=>l.x===x&&l.y===v-19))throw Error('щит ладьи · '+x);
    deck.add(fire[0].slot);
  }
  check('семь независимых огней на борту',deck.size===7);
}
