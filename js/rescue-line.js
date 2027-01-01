'use strict';
/* Дозор на броде. Выжившие сменяют друг друга у воды, поэтому даже
   полный двор не превращается в шеренгу поверх героя. */
const FORD_ROLL={
  una:['Уна','una','Сшивает раны и мотает пращу'],
  helga:['Хельга','helga','Запас трав для раненых'],
  snorri:['Снорри','courtSnorri','Лишний рог у каждого второго отряда'],
  gudrun:['Гудрун','courtGudrun','Грозовая руна на воде'],
  alvis:['Альвис','courtAlvis','Разбивает обод тарана'],
  yorunn:['Йорунн','courtYorunn','Отбрасывает врага лопатой'],
  dice:['Гуннары','gunn0','Камни в первый ряд'],
  leiv:['Лейв','courtLeiv','Вынимает штифт из вражеского колеса'],
  raven:['Ворон','', 'Заранее кричит о залпе'],
  ferrier:['Паромщик','ferry','Берёт на борт ещё одного стрелка'],
  astrid:['Астрид','astrid','Уводит раненых на лодке'],
  tumi:['Туми','courtTumi','Сбивает залп звоном'],
  ranveig:['Ранвейг','courtRanveig','Возвращает силы песней'],
  silkRagna:['Рагна','silkRagna','Крутит прочные канаты'],
  silkGeir:['Гейр','silkGeir','Поит раненых отваром'],
  silkAslaug:['Аслауг','silkAslaug','Стреляет со стены'],
  egil:['Эгиль','gaol1','Стреляет со стены'],
  signe:['Сигне','gaol3','Ставит упор под таран'],
  torir:['Торир','gaol5','Лечит между натисками']
};
function fordRescued(){
  const v=Object.keys(REFUGE_FOLK).filter(refugeHere);
  for(const a of SPINDLES)if(silkHome(a))v.push(a.id);
  for(const a of GAOL_GUESTS)if(G.taken['find-prison-'+a.id])v.push(a.head);
  if(G.taken.saltWidow)v.push('astrid');
  for(const key of ['tumi','ranveig'])if(refugeHere(key))v.push(key);
  return v;
}
function fordActor(key,x,y){
  const guest=GAOL_GUESTS.find(a=>a.head===key);
  const a=guest?gaolGuest({...guest,x,h:-y,d:1}):new Actor(x,FORD_ROLL[key][1],128,128,64,96);
  a.state='folk';a.face=1;a.y=y;a.floor=()=>a.y;
  // На воде убираем длинные полы плаща и рабочий инструмент.
  // Вышивка на рубахе и пряжка остаются у своего хозяина.
  a.L={...a.L,shield:null,cape:null,tails:null,weapon:null,
    fx:a.L.fx?.chest?{chest:a.L.fx.chest}:null};
  if(key==='egil'||key==='silkAslaug')a.L.wk=1.18;
  a.cape=a.tails=null;
  return a;
}
function fordMuster(s){
  const list=fordRescued(),has=k=>list.includes(k);
  const bows=list.filter(a=>a==='egil'||a==='silkAslaug');
  const reserve=list.filter(a=>!bows.includes(a)&&!['raven','snorri'].includes(a));
  const healers=list.filter(k=>['helga','silkGeir','astrid','torir'].includes(k));
  s.force={list,has,healers,reserve,arrows:[],relief:[],wave:0,rope:[],skiff:0};
  // Помост и по высоте, и по ширине совпадает с тесом над рогом.
  for(const [j,key] of bows.entries()){
    const x=j?238:274,y=-71,a=fordActor(key,x,y);
    a.L.weapon='bow';
    s.force.arrows.push({key,a,x,y,t:0,loose:-1,cool:2.46+j*1.53,period:3.74+j*.73});
  }
  if(!bows.length)s.force.idle=fordActor('una',249,-71);
}
function fordReady(s){
  const a=s.force,b=s.battle;
  a.relief=[];a.skiff=0;a.wave=0;a.rope=[];
  for(const u of a.arrows){u.target=u.lower=null;u.t=0;u.loose=-1;u.cool=2.5;b.arrived.add(u.key);}
  for(const name of ['snorri','raven'])if(a.has(name))b.arrived.add(name);
  if(a.has('snorri'))P.flasks=Math.min(flaskMax(),P.flasks+1);
}
/* Плоскодонка под скалой появляется из-за берега. Стрелка и пращника
   видишь над водой, пока они подходят. Полоса щитов прикрывает ноги. */
function fordPunt(){
  return made('ford-punt',()=>{
    const b=new Buf(125,37),r=HOLM.char;
    for(let i=0;i<118;i++){
      const u=(i-59)/59,h=rn(7*Math.pow(u,4)),v=24-h;
      for(let j=0;j<11;j++){
        const d=Math.min(1,Math.max(0,5*(1-Math.abs(u))));
        if(j>2+8*d)continue;
        b.set(i+3,v+j,r[[6,4,3,1,4,3,1,3,3,2,1][j]]);
        if(i%18===4&&j%3===2)b.set(i+3,v+j,r[5]);
      }
    }
    for(const d of [-1,1]){
      const x=62+d*56;
      brace(b,x,23,x+d*4,9,4,463,{r});
      b.ellipse(x+d*4,9,3,3,FORD.rim[5]);b.set(x+d*4,9,FORD.rim[2]);
    }
    fordShield(b,41,23,9,{mark:1});fordShield(b,64,23,9,{mark:2,gold:true});
    fordShield(b,87,23,9);
    return outlined(b).canvas();
  });
}
function fordAid(s,b){
  const a=s.force;
  const n=a.has('ferrier')?3:2;
  for(let i=0;i<Math.min(n,a.reserve.length);i++){
    const key=a.reserve[(a.wave+i)%a.reserve.length];
    b.arrived.add(key);
    const x=rn((i-(Math.min(n,a.reserve.length)-1)*.5)*34);
    a.relief.push({key,x,a:fordActor(key,268+x,-44),strike:-3});
  }
  a.wave+=n;
  if(a.has('snorri')&&b.n%2===0)P.flasks=Math.min(flaskMax(),P.flasks+1);
  if(a.has('ranveig')){P.st=maxSt();P.stLock=0;}
  if(a.has('signe')&&b.ramAt)b.wedge=true;
  if(a.has('tumi'))b.counter=1;
  if(a.has('astrid'))b.bandage=1;
  b.attack=3.24;b.chant=5.1;
}
function fordAim(a,q,t){
  const p=t<1.1?sample('aDraw',t):sample('aLoose',t-1.1);
  if(t<1.1){
    p.draw=smooth((t-.56)/.24);p.arrow=t<.27?0:t<.5?1:2;p.aa=lerp(-118,0,smooth((t-.33)/.17));
  }
  const theta=clamp(Math.atan2(q.y-q.mid-a.y+24,Math.max(12,q.x-a.x)),0,.49);
  const k=theta*(t<1.1?smooth((t-.3)/.25):1-smooth((t-1.16)/.27));
  for(const [u,v] of [['ax','ay'],['bx','by']]){
    const x=p[u],y=p[v]+1;p[u]=Math.cos(k)*x-Math.sin(k)*y;p[v]=Math.sin(k)*x+Math.cos(k)*y-1;
  }
  p.wa+=k/RAD;p.nod+=k*.32/RAD;
  p.wback=t<.51||t>=1.1;
  p.ab=lerp(p.ab,4,smooth((t-.3)/.19)*(1-smooth((t-1.1)/.09)));
  // Вложить стрелу в тетиву, затем вести её по оси лука до самого спуска.
  // Рука с оперением остаётся у плеча даже при выстреле вниз с помоста.
  const scale=a.L.k||1,d=t<1.1?p.draw:1;
  p.gk=smooth((t-.36)/.14)*(1-smooth((t-1.1)/.07));
  if(p.gk){
    const c=Math.cos(k),s=Math.sin(k),len=lerp(4.4*a.L.wk,15.2,d);
    p.g2x=14*c;p.g2y=-18.7*scale+14*s;
    p.g1x=p.g2x-c*len;p.g1y=p.g2y-s*len;
    if(t>=1.1)p.g1x-=smooth((t-1.1)/.05)*7;
  }
  return p;
}
function fordVolley(b,a,dt,live){
  for(const u of a.arrows){
    u.cool-=dt;
    if(u.lower){
      // Не выпускает стрелу в пустоту. Медленно возвращает тетиву
      // именно от того места, до которого успел дотянуть.
      u.lower.t=Math.max(0,u.lower.t-dt*2.7);
      if(!u.lower.t)u.lower=null;
      continue;
    }
    if(u.target){
      if(u.loose<0&&(u.target.dead||u.target.gone||u.target.x<u.x+10)){
        const {x,y,mid}=u.target;
        u.lower={x,y,mid,t:u.t};u.target=null;u.cool=Math.min(u.cool,.95);
        continue;
      }
      u.t+=dt;
      if(u.t>=1.1&&u.loose<0){
        const t=u.target;
        if(!t.dead){
          const {H1,wa}=rigOf(0,0,fordAim(u.a,t,1.1-1e-6),u.a.L);
          const len=17*u.a.L.wk,c=Math.cos(wa),s=Math.sin(wa);
          const x=u.x+H1[0]+c*len,y=u.y+H1[1]+s*len;
          northBolt(null,'arrow',x,y,445*c,445*s,19,{friend:true,target:t,ford:true});snd('bow',x,.53);
        }
        u.loose=u.t;
      }
      if(u.t>1.46)u.target=null;
    }else if(u.cool<0){
      // Аслауг выискивает читающего заклинание. Эгиль держит
      // ближний край брода и прикрывает рыцаря от преследователя.
      let f,score=Infinity;
      for(const q of live){
        if(q.dead||q.gone||q.x<=u.x+28||q.x>=670||a.arrows.some(v=>v.target===q))continue;
        const aim=u.key==='silkAslaug'? (q.state==='chant'?-900:q.school?-480:0)-q.x : Math.abs(q.x-P.x);
        if(aim<score){f=q;score=aim;}
      }
      if(!f)continue;
      u.target=f;u.cool=u.period;u.loose=-1;u.t=0;snd('draw',u.x,.34);
    }
  }
}
function fordFriendStep(s,b,dt,live){
  const a=s.force,has=a.has;
  fordVolley(b,a,dt,live);
  a.skiff=clamp(a.skiff+dt*(b.rest?-.72:.47),0,1);
  if(b.rest&&a.skiff<=0)a.relief=[];
  if(b.bandage&&P.hp<maxHp()*.28){
    P.hp=P.chip=Math.min(maxHp(),P.hp+rn(maxHp()*.18));b.bandage--;
    FX.text(P.x,P.y-61,'Астрид',hex('#8fdec7'));FX.ring(P.x,P.y-21,31,'#83cfce',.4);snd('heal');
  }
  if(has('ranveig')&&P.st<maxSt()*.31&&P.stLock<=0)P.st=Math.min(maxSt(),P.st+dt*10);
  if(b.rest||b.count<1)return;
  if(has('gudrun')&&(b.chant-=dt)<0){
    const row=live.filter(f=>wetAt(f.x));
    if(row.length>=2){
      b.chant=11;const x=row[0].x,y=-8;
      snd('glint',x);FX.ring(x,y,49,'#7dd9f6',.4);
      for(const f of row.slice(0,3))northBolt(null,'storm',x,y,100,-15,21,{friend:true,target:f,ford:true});
    }
  }
  b.attack-=dt;
  for(const m of a.relief)m.strike-=dt;
  if(a.skiff===1&&b.attack<=0&&a.relief.length){
    const f=live.find(f=>f.x<647&&!a.arrows.some(q=>q.target===f))||live.find(f=>b.count===b.size);
    const m=a.relief[b.missile++%a.relief.length];
    if(f){
      m.strike=.72;
      b.attack=Math.max(1.86,3.8-a.list.length*.08);
      m.to=f;
    }
  }
  for(const m of a.relief){
    const f=m.to;if(!f||m.strike>.38)continue;
    m.to=null;
    if(f.dead)continue;
    const {H1}=rigOf(0,0,fordReliefPose(m,G.ft,.38),m.a.L);
    const x=fordPuntX(a)+m.x+.8*H1[0],y=fordPuntY(G.ft)-5+.8*H1[1];
    const bonus=has('dice')&&b.missile%3===0?16:0;
    northBolt(null,m.key==='gudrun'?'storm':'rock',x,y,320,-28,14+bonus,
      {friend:true,target:f,ford:true});
    snd('thrust',x,.29);
    if(m.key==='yorunn')f.vx=98;
  }
}
const fordPuntX=a=>rn(291+smooth(a.skiff)*90+3*Math.sin(G.t*.91));
const fordPuntY=t=>-25+rn(Math.sin(2*t)*1.3);
function fordReliefPose(m,t,r=m.strike){
  const high=smooth((.72-r)/.19)*(1-smooth((.53-r)/.15));
  const send=smooth((.53-r)/.15)*smooth(r/.34),sway=Math.sin(t*2+m.x);
  const p=pose({ln:3-6*high+5*send,nod:4+send*6-high*5+sway,
    ax:5-15*high+12*send,ay:9-16*high-12*send,op1:smooth((.39-r)/.04)*send,
    bx:8+5*high-6*send,by:5-6*high+5*send,ab:4,bb:-2,f1x:8,f2x:-6,
    hy:1+1.6*send-.7*high+sway*.44,wback:high>.05});
  // Запасной камень и руна весят по-разному. Момент выпуска один.
  if(m.key==='gudrun'){
    p.ax+=13*high;p.ay-=4*high;p.by-=8*high;p.op2=high;p.nod-=8*high;
  }else if(m.key==='yorunn'||m.key==='signe'||m.key==='alvis'){
    p.hx-=2*high;p.hy+=2*high;p.ln+=5*send;p.by-=4*high;p.bx+=4*high;
  }else if(m.key==='helga'||m.key==='torir'||m.key==='silkGeir'||m.key==='una'){
    p.ay+=8*high;p.ax+=6*high;p.bx-=4;p.by+=2;p.ln-=3*send;
  }
  return p;
}
function fordSupport(a,x,y,face,p,key,X,Y,scale=1){
  const dt=clamp(G.ft-(a.at||0),0,.05);
  a.at=G.ft;a.x=x;a.y=y;a.face=face;
  if(dt>0)a.simCloth(dt);
  folkGaze(a,p,G.ft);
  a.paint(p,key);
  g.save();g.translate(X(x),Y(y));g.scale(scale*face,scale);g.drawImage(a.cv,-a.rx,-a.ry);g.restore();
}
function fordFolk(s,b,X,Y,w){
  const a=s.force;if(!a)return;
  const t=G.ft;
  if(X(270)>-62){
    if(a.idle&&(!b?.active||b.n===0||a.skiff<.21))fordSupport(a.idle,254,-71,1,pose({ln:2,nod:6+Math.sin(2*t)*2,ax:6,ay:9,by:7,hy:Math.sin(2*t)*.34}),'watch',X,Y);
    for(const u of a.arrows){
      const p=u.lower?fordAim(u.a,u.lower,u.lower.t):u.target?fordAim(u.a,u.target,u.t):
        {...AR_IDLE,hy:1+Math.sin(2.4*t+u.x)*.54};
      if(u.lower)p.nod+=6*smooth((1.1-u.lower.t)/.6);
      if(!u.target&&!u.lower&&b?.rest&&Math.abs(P.x-u.x)<96){
        const greet=smooth((96-Math.abs(P.x-u.x))/58);
        p.nod+=11*greet;
        p.bx+=4*greet;p.by-=(u.key==='egil'?4:9)*greet;
      }
      fordSupport(u.a,u.x,u.y,1,p,u.target||u.lower?'shoot':'wait',X,Y);
    }
  }
  if(!b?.active||!a.relief.length||a.skiff<=0)return;
  const x=fordPuntX(a),y=fordPuntY(t);
  if(X(x)<-81)return;
  // Пока лодка идёт за берегом, её скрывает насыпь.
  g.save();g.beginPath();g.rect(X(322),0,w+80,Y(-16));g.clip();
  const v=Y(y),l=X(x);g.globalAlpha=smooth((a.skiff-.18)/.77);
  northPixel(l-48,v-1,96,2,'#30353a');
  for(let i=0;i<14;i++){
    const h=(t*.5+i*.461)%1,u=rn(l-64+h*117),q=rn(v+2+4*Math.sin(i*9+t));
    northPixel(u,q,4+i%7,1,i%3?'#8f988e':'#cac5ad');
  }
  g.globalAlpha*=.82;
  for(const m of a.relief){
    const p=fordReliefPose(m,t);
    fordSupport(m.a,x+m.x,y-5,1,p,m.strike>0?'cast':'balance',X,Y,.8);
    if(m.to&&m.strike>.38){
      const a=m.a,u=X(x+m.x)+rn(.8*(a.hand[0]-a.rx)),z=Y(y-5)+rn(.8*(a.hand[1]-a.ry));
      northPixel(u-1,z-2,3,3,'#302831');
      northPixel(u,z-2,2,2,m.key==='gudrun'?'#9ae6ff':'#bca58b');
    }
  }
  g.drawImage(fordPunt(),l-62,v-34);g.restore();
}
