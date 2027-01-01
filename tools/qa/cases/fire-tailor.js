// Ткацкий станок Двора. Снимаем красную пряжу прямо с челнока
// и сопоставляем её с ладонью в решённой позе, на полном цикле и на подходе.
await testPlace("refuge",484);G.embers=1600;
const {x,name}=REFUGE_FOLK.una,y=ground(x),loom=W.refuge.plots.find(q=>q.id==='una');
const rail=loom.cv.getContext("2d").getImageData(loom.u-37,loom.v-33,31,2).data;
check('полка под всей дорожкой',rail.every((c,i)=>i%4!==3||c===255));
const actor=Actor.prototype.paint,fill=g.fillRect;
let a,marker,frames=0,held=0,maxErr=0,top=0,low=0,clear=99;
Actor.prototype.paint=function(...args){
  if(this.L===LOOK.una)a=this;
  return actor.apply(this,args);
};
g.fillRect=function(u,v,w,h){
  if(w===5&&h===3&&this.fillStyle==='#a64226')marker=[u+2,v];
  return fill.apply(this,arguments);
};
function observe(){
  testStep();
  V.ex=G.cam.x-V.w/2+(frames%7-3)/7;V.eh=G.cam.h+(frames%9-4)/9;
  const cx=Math.floor(PX(V.ex)+1e-6),ch=Math.ceil(PX(V.eh)-1e-6);
  V.fx=PX(V.ex)-cx;V.fy=ch-PX(V.eh);
  lights.length=0;marker=null;
  refugeScene(false);refugeFolk('una',x,y,P.x>x?1:-1);
  if(!marker)throw Error('пропал челнок');
  const dx=x-(marker[0]+cx),dy=marker[1]-V.gy-ch-rn(y);
  if(dx<15||dx>28||dy!==-36)throw Error('сход с полки '+dx+' '+dy);
  const close=Math.abs(P.x-x)<42;
  if((close||G.ft%animLen('uIdle')>5)&&dx!==15)throw Error('челнок уехал без руки');
  if(dx!==15){
    const err=Math.hypot(a.wx(a.hand2[0])-x+dx-5,a.wy(a.hand2[1])-y+33);
    if(a.face!==-1||a.t!==G.ft||err>1)throw Error('захват '+frames+' '+dx+' '+err);
    maxErr=Math.max(maxErr,err);held++;
  }
  if(close){
    if(a.face!==Math.sign(P.x-x)&&P.x!==x)throw Error('не видит гостя');
    if(Math.abs(P.x-x)>22)clear=Math.min(clear,Math.abs(P.x-a.wx(a.tip[0])));
  }
  if(a.L.weapon!=='mug')throw Error('Уна не узнаёт кружку');
  top=Math.max(top,dx);low=Math.min(low,a.wy(a.hand[1])-y);frames++;
}
function run(n){for(let i=0;i<n;i++)observe();}
try{
  hereAt(x-96);
  run(604);
  check('вся основа и глоток',held>115&&top===28&&low<-25);
  for(const d of [1,-1]){
    hereAt(x-96*d);
    G.ft=animLen('uIdle')*Math.ceil(G.ft/animLen('uIdle'))+1.29;
    I.kr=d>0;I.kl=d<0;
    for(let i=0;i<130&&d*(P.x-x)<-29;i++)observe();
    I.kr=I.kl=false;run(16);
    use(name);
    if(d===1)clickText('перешить');
    sagaClose();
    run(161);stillShot("fire-tailor-"+d);
  }
  console.log('челнок',frames,'ведёт',held,'захват',maxErr.toFixed(2),'кружка',clear.toFixed(2));
  check('плащ и встреча с обеих сторон',P.L.sewnScarlet&&clear>=8);
}finally{Actor.prototype.paint=actor;g.fillRect=fill;}
