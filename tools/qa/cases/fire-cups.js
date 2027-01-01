// Оба Гуннара бросают и подбирают обе кости на родном столе и в Дворе.
const actors={},dice=[],paint=Actor.prototype.paint,rect=g.fillRect;
Actor.prototype.paint=function(...args){
  if(this.L===LOOK.gunn0||this.L===LOOK.gunn1)actors[this.face]=this;
  return paint.apply(this,args);
};
function inspect(id,x){
  const y=ground(x),home=id==='refuge',top=home?20:19;
  let gap=99,free=99,throwErr=0,catchErr=0,air=0,land=0,toss=0,take=0,last=[];
  for(let i=0;i<432;i++){
    testStep();G.ft=7.2+i/60;
    const t=G.ft%3.6,d=i<216?1:-1;
    V.ex=G.cam.x-V.w/2+(i%7-3)/7;V.eh=G.cam.h+(i%9-4)/9;
    const ex=Math.floor(PX(V.ex)+1e-6),ey=V.gy+Math.ceil(PX(V.eh)-1e-6);
    V.fx=PX(V.ex)-ex;V.fy=ey-V.gy-PX(V.eh);dice.length=0;
    g.fillRect=function(u,v,w,h){
      if(w===5&&h===5&&this.fillStyle==='#b19165')dice.push({u:u+2.5,v:v+2.5});
      return rect.apply(this,arguments);
    };
    try{refugeFolk('dice',x,y,1);}finally{g.fillRect=rect;}
    for(const a of Object.values(actors)){
      free=Math.min(free,Math.hypot(a.hand[0]-a.head[0],a.hand[1]-a.head[1]));
    }
    const grip=(a,r)=>[
      farX(a.x-a.rx*a.face-V.ex)+(a.hand[0]+.5+r*Math.sin(a.wa))*a.face,
      farY(V.gy+a.y-a.ry+V.eh)+a.hand[1]+.5-r*Math.cos(a.wa)
    ];
    // При появлении центр кости у обода. В конце хода новая
    // ладонь скрывает две кости прежде, чем поднимет стаканчик.
    if(dice.length!==last.length){
      const out=dice.length>last.length;
      const [u,v]=grip(actors[out?d:-d],out?5.8:0);
      const near=Math.min(...(out?dice:last).map(q=>Math.hypot(q.u-u,q.v-v)));
      if(out){throwErr=Math.max(throwErr,near);toss++;}
      else {catchErr=Math.max(catchErr,near);take++;}
    }
    for(const q of dice){
      const h=ey+rn(y)-q.v-2.5;
      if(h<top)throw Error('кость в столе '+[id,t,h]);
      if(h===top)land++;else air++;
      gap=Math.min(gap,47-9-(h+5));
    }
    if(dice.length===2&&t<3.19&&Math.max(Math.abs(dice[0].u-dice[1].u),Math.abs(dice[0].v-dice[1].v))<5)
      throw Error('кости совпали '+[id,t]);
    last=dice.slice();
    if([60,73,114,188,289,412].includes(i))stillShot('fire-cups-'+id+'-'+i);
  }
  console.log(id,'выпуск',throwErr,toss,'приём',catchErr,take,'до лица',free,'до имени',gap,'в воздухе/на столе',air,land);
  check(id+' · обе очереди',toss===4&&take===4&&throwErr<2.8&&catchErr<3.8&&free>10&&gap>=1&&air>70&&land>350);
}
try{
  for(const [id,x] of [['refuge',1620],['holm2',550]]){
    G.taken['house-dice']=Number(id==='refuge');
    await testPlace(id,x-79);G.foes=[];hereAt(x-79);testStep(36);
    inspect(id,x);
  }
}finally{Actor.prototype.paint=paint;}
