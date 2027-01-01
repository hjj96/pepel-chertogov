// Медяк Лейва и ручной колокольчик Туми. На расстоянии беседы
// смотрим до первого пикселя щита и до нижней кромки подписи.
G.taken['house-leiv']=G.taken['house-tumi']=1;
await testPlace('refuge',REFUGE_FOLK.leiv.x-22);
const tent=W.refuge.plots.find(q=>q.id==='leiv');
const {cv,u:tx,v:ty}=tent;
const canvas=new Uint32Array(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data.buffer);
const brass=new Set([hex('#c98239'),hex('#f4ba50')]);
const paint=Actor.prototype.paint,rect=g.fillRect;
let actor;
Actor.prototype.paint=function(...args){
  if(this.L===LOOK.courtLeiv||this.L===LOOK.courtTumi)actor=this;
  return paint.apply(this,args);
};
function inspect(id,x,name){
  const y=ground(x),coin=id==='leiv',parts=[];
  let frames=0,gap=99,label=99,head=99,high=0,low=99,held=0;
  function observe(){
    testStep();
    V.ex=G.cam.x-V.w/2+(frames%7-3)/7;V.eh=G.cam.h+(frames%9-4)/9;
    const ex=Math.floor(PX(V.ex)+1e-6),ey=V.gy+Math.ceil(PX(V.eh)-1e-6);
    V.fx=PX(V.ex)-ex;V.fy=ey-V.gy-PX(V.eh);
    let u,v;
    parts.length=0;
    g.fillRect=function(i,j,w,h){
      parts.push([i,j,w,h]);
      if(coin&&this.fillStyle==='#ffd558'){u=i+w-1;v=j+1;}
      if(!coin&&this.fillStyle==='#ac6426'){u=i+4;v=j;}
      return rect.apply(this,arguments);
    };
    try{refugeFolk(id,x,y,P.x>x?1:-1);}finally{g.fillRect=rect;}
    const a=actor,f=a.face;
    if(u===undefined||a.t!==G.ft)throw Error('пропал предмет '+id);
    const handX=a.wx(a.hand[0]),handY=a.wy(a.hand[1]),h=ey+rn(y)-v;
    high=Math.max(high,h);low=Math.min(low,h);
    if(coin){
      const lift=ey+handY-v;
      if(Math.abs((u+.5+ex-handX)*f-2)>.6||lift<3.4)throw Error('монета мимо ладони');
      if(lift<4.6)held++;
      // На вершине броска под монетой не должно быть латунных подвесок.
      if(h>=34){
        const cx=u+ex-tent.x+tx,cy=ty-h;
        for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
          if(brass.has(canvas[(cy+j)*cv.width+cx+i]))throw Error('медяк слился с подвеской');
        }
      }
    }else if(u+ex!==rn(handX)||v-ey!==rn(handY)+10)throw Error('звон без рукояти');
    frames++;
    if(P.face!==-f||Math.abs(P.vx)>1||Math.abs(P.x-x)<19)return;
    const hx=a.wx(a.head[0])-ex,hy=a.wy(a.head[1])+ey;
    heroPose();
    const xp=farX(P.x-P.rx*P.face-V.ex),yp=farY(V.gy+V.eh+P.y-P.ry);
    for(const [i,j,w,r] of parts){
      label=Math.min(label,j-ey-rn(y)+(coin?46:40));
      const side=f>0?i+w-.5:i+.5;
      for(let z=j;z<j+r;z++){
        head=Math.min(head,Math.hypot(Math.max(i-hx,hx-i-w,0),z+.5-hy));
        const col=Math.floor((side-xp)*P.face),row=Math.floor(z+.5-yp);
        for(let d=0;d<=32;d++)if(P.buf.get(col-d,row)){
          gap=Math.min(gap,d);break;
        }
      }
    }
  }
  for(const s of [-1,1]){
    hereAt(x+s*19);P.face=-s;testStep(56);
    use(name);sagaClose();
    for(let i=0;i<195;i++){
      observe();
      if(i===90)stillShot('court-hands-'+id+'-'+BAG.on.shield+'-'+s);
    }
    I.kr=s<0;I.kl=s>0;
    for(let i=0;i<120&&s*(P.x-x)>-65;i++)observe();
    I.kr=I.kl=false;testStep(10);
  }
  console.log(id,frames,'рыцарь',gap,'лицо',head,'имя',label,'высота',low,high,'в руке',held);
  check(name+' · у щита',gap>0&&gap<=32&&head>7&&label>=1);
  check(name+' · взмах',coin?high-low>=17&&held>=120:high-low>=4);
}
try{
  inspect('leiv',REFUGE_FOLK.leiv.x,'Лейв');
  inspect('tumi',TUMI_SEAT,'Туми');
  // Квадратная кромка башенного щита выступает дальше круглого обода.
  if(!BAG.gear.shield.includes('tower'))BAG.gear.shield.push('tower');
  BAG.on.shield='tower';refit();
  inspect('leiv',REFUGE_FOLK.leiv.x,'Лейв');
}finally{Actor.prototype.paint=paint;}
