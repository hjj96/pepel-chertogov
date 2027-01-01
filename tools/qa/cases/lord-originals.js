/* Куклы из «Замысла» в бою. Ловим координаты после сборки модели
   и проекции, а не значения управляющих ключей. */
const atlas={
  noon:{
    area:[224,138,103,116],
    rows:[['reap'],['back',1,-1],['hook'],['whirl'],['disc'],['grain'],['high'],['ray'],['sheaf',2],['change',2],['kneel',2],['double',2,-1],['shimmer']]
  },
  ferryman:{
    area:[400,178,210,160],
    rows:[['bite'],['bite',2,-1],['sweep'],['breath'],['ram',1,-1],['tail'],['toll'],['spikes'],['oars',2],['trample',2],['leap',2,-1],['aground'],['change',2],['kneel',2]]
  },
  spinner:{
    area:[224,138,103,116],
    rows:[['stab'],['stabs',2,-1],['shears'],['dart'],['net',1,-1],['needles'],['rush',1,-1],['whirl'],['skitter'],['climb'],['brood'],['swing',2],['loom',2,-1],['stuck'],['change',2],['kneel',2]]
  },
  thunder:{
    area:[374,191,254,179],
    rows:[['shot'],['cast'],['swing'],['rush',1,-1],['leap'],['rebound'],['change',2],
      ['shot',2,-1],['cast',2],['swing',2],['rush',2],['leap',2],['rebound',2]]
  },
};
const ticks=[['move',0],['wind',.51],['wind',.97],['attack',.15],['attack',.295],['attack',.69],['recover',.46]];
const save={...V},calm=G.calm;
g.save();g.resetTransform();g.imageSmoothingEnabled=false;G.calm=false;
for(const [saga,{area:[w,h,x,y],rows}] of Object.entries(atlas)){
  if(__areas.length&&!__areas.includes(saga))continue;
  const sheet=document.createElement('canvas');
  sheet.width=w*ticks.length;sheet.height=h*rows.length;
  const grid=sheet.getContext('2d');
  let n=0,pose,bones,wyrm,fangs,ship;
  const spot=Ribship.prototype.at;
  Ribship.prototype.at=function(...a){ship=this;return spot.apply(this,a);};
  const draw=g.drawImage,frame=Skywyrm.prototype.frame,paint=Actor.prototype.paint;
  Skywyrm.prototype.frame=function(){return wyrm=frame.call(this);};
  g.drawImage=function(src,x,y,...args){
    if(wyrm&&src===wyrm.cv){
      const a=wyrm.c.H(16,-1.8,0),b=wyrm.c.JP(15,-3,0);
      fangs=[x+(a[0]+b[0])/2,y+(a[1]+b[1])/2];
    }
    return draw.call(this,src,x,y,...args);
  };
  Actor.prototype.paint=function(p,...args){
    const res=paint.call(this,p,...args);
    pose=p;bones={x:this.x,y:this.y,angle:this.wa};
    if(saga==='noon'){
      const fabric=[...this.L.boots,...GD.linen,...GD.poppy,...GD.straw];
      for(let y=rn(this.ry)+1;y<rn(this.ry)+7;y++)for(let x=rn(this.rx)-24;x<rn(this.rx)+24;x++)
        if(fabric.includes(this.buf.get(x,y)))throw Error('Стопа или край платья под землёй');
    }
    if(saga==='spinner'||saga==='ferryman'){
      bones.open=this.lastP.lid>.5;
      bones.eyes=this.eyes.length/2;
      for(let i=0;i<this.eyes.length;i+=2)
        if(!litEye(this.buf.get(this.eyes[i],this.eyes[i+1])))throw Error('Блик мимо глазницы '+saga);
    }
    if(saga==='ferryman'){
      const {x:u,y:v}=this.L.tails[0],a=this.wa;
      const [x0,y0]=this.roots[0];
      if(Math.hypot(x0-this.hand[0]-u*Math.cos(a)+v*Math.sin(a),
                    y0-this.hand[1]-u*Math.sin(a)-v*Math.cos(a))>.1||
         !this.buf.get(rn(x0),rn(y0)))throw Error('Цепь оторвалась от крюка');
      const bell=attach(this.loc(this.tails[0]),this.roots[0]).at(-1);
      const x=rn(bell.x),y=rn(bell.y)+7;
      if(this.buf.get(x,y)!==GD.gold[1]||this.buf.get(x+1,y-1)!==GD.gold[4])
        throw Error('Колокол оторвался от цепи '+x+','+y);
    }
    if(this instanceof Spinner){
      const size=headSprite(this.L.head),hero=headSprite(P.L.head);
      if(this.L.k!==(P.L.k||1)||this.L.w!==(P.L.w||6.4)||size.h!==hero.h||size.w!==hero.w)
        throw Error('Пропорции Пряхи и рыцаря');
      const [x,y]=this.tip.map(v=>rn(v));
      if(![-1,0,1].some(i=>[-1,0,1].some(j=>this.buf.get(x+i,y+j)===SPD.n[3])))
        throw Error('Конец веретена не совпал с нитью');
      if(!this.L.ghost||!this.lastP.stepping||this.legs.length!==8)
        throw Error('Под головогрудью остались человеческие ноги');
      bones.feet=this.legs.map(({f:[x,y]})=>{
        const i=Math.floor(x),j=rn(y)-1;
        if(![-1,0,1].some(dx=>{const c=this.buf.get(i+dx,j);return c&&c!==EDGE;}))
          throw Error('Спица оборвалась до острия '+i+','+j);
        return [x-this.rx,y-this.ry];
      });
    }
    for(const k of ['hand','hand2','head','tip'])if(this[k]){
      bones[k]=[this[k][0]-this.rx,this[k][1]-this.ry];
      if(!bones[k].every(Number.isFinite))throw Error(saga+' '+k);
    }
    return res;
  };
  for(const [j,[action,phase=1,face=1]] of rows.entries()){
    const f={x:665,y:ground(665),face,saga,t:0,action,phase,eyes:[],ox:0,oy:0,fade:1};
    Object.assign(V,{ex:f.x-(face>0?x:w-x),gy:y-f.y,eh:0,fx:0,fy:0,q:1});
    for(const [i,[state,u]] of ticks.entries()){
      const still=['kneel','change','rebound','aground','stuck'].includes(action);
      f.state=still?action:state; f.anim=still?i/ticks.length:u; f.t=.74*f.anim;
      if(action==='double'){f.mirage=true;f.action='reap';}
      /* ладью ставим туда, куда приводит её сам бой */
      if(saga==='ferryman'){f.aimD=104;f.sweepX=lerp(104,180,smooth((u-.06)/.42));f.jetD=100+168*u;f.hull=phase>1?33:0;f.lift=0;f.duelT=1;for(let k=0;k<9;k++)DUEL.ferryman.tick(f,1/20);}
      if(saga==='spinner')Object.assign(f,{aimD:84,lift:0,hung:0,wheel:0,duelT:1});
      if(action==='shimmer'){f.shimmer=Math.sin(i*Math.PI/6);f.state='move';}
      if(action==='rebound'){
        f.state='move';
        f.reboundUntil=G.ft+.12+(1-f.anim)*.52;
      }
      f.warning=saga==='thunder'&&f.state==='wind'?{t:.12}:null;
      for(let k=0;k<2;k++){
        G.t+=.06;G.ft+=.06;
        g.fillStyle=(j+i)%2?'#505867':'#474c5a';g.fillRect(0,0,w,h);
        g.fillStyle='#353643';g.fillRect(0,y+1,w,h);
        pose=bones=fangs=ship=null;
        if(!sagaLordArt(f)||!pose||!bones.hand||!bones.hand2||!bones.head)throw Error(saga+' '+action+' '+state);
      }
      const leap=action==='leap'||action==='high',melee=leap||action==='swing'||action==='rush';
      if(saga==='noon'){
        /* В косом взмахе плашмя клинок лежит вдоль земли: смотрим на остриё,
           в остальных ударах на нижнюю точку дуги. */
        const [X,Y]=bones.hand,a=bones.angle;
        const y=pose.flat>.3?bones.tip[1]:Y+27.1*Math.sin(a)+30.8*Math.cos(a);
        if(y>1.5)throw Error('Коса задела пол '+action+' '+state+' '+y);
        if(i===4&&['reap','back','hook','high'].includes(action)){
          const m=DUEL.noon.moves[action],hi=m.hits?.[0].hi??m.hi;
          check('Лезвие там, куда бьёт · '+action,Math.abs(bones.tip[0]-hi)<14);
        }
      }
      if((saga==='spinner'||saga==='ferryman')&&i===2&&!still&&bones.open)
        check('В конце замаха видны оба глаза · '+saga+' '+action,bones.eyes===2);
      if(saga==='ferryman'){
        const [x,y]=ship.at(40,-21);
        if(i===2&&(action==='ram'||action==='toll')){
          const a=bones.angle,dx=bones.hand2[0]-bones.hand[0],dy=bones.hand2[1]-bones.hand[1];
          check('Обе руки на посохе · '+action,
            Math.abs(dx*Math.sin(a)-dy*Math.cos(a))<.5&&Math.abs(dx*Math.cos(a)+dy*Math.sin(a)+10)<.5);
        }
        if(bones.x!==f.x-face*x||bones.y!==f.y+y)throw Error('Кормчий соскользнул с палубы '+state);
        if(i===4){
          const fang=[-ship.fang[0],ship.fang[1]];
          if(action==='bite')check('Укус в точке удара',Math.hypot(fang[0]-104,fang[1]+15)<4);
          if(action==='sweep')check('Череп метёт у самой земли',fang[1]>-22&&fang[1]<1&&fang[0]<f.sweepX+12);
          if(action==='tail')check('Хвост хлещет за кормой',ship.tip[0]>110&&ship.tip[1]>-34);
          if(action==='breath')check('Пасть раскрыта над огнём',ship.jaw>.8&&ship.mouth[1]<-40);
        }
        if(phase>1&&!still&&!(ship.oars?.length===12&&ship.oars.every(o=>o.k>.9)))throw Error('Ладья без вёсел '+action+' '+state);
      }
      if(saga==='spinner'){
        if(!bones.feet.every(([x,y])=>Number.isFinite(x+y)&&Math.abs(x)<102&&y<=.51))throw Error('Опора паучьих ног '+action+' '+state+' '+bones.feet);
        /* в момент касания коготь там, куда бьёт приём */
        if(action==='stab'&&(i===4||i===5))check('Коготь у точки укола '+(i-3),Math.abs(bones.feet[i===4?7:3][0]-84)<20&&bones.feet[i===4?7:3][1]>-34);
        if(i===4&&action==='shears')check('Передние лапы сошлись ножницами',Math.abs(bones.feet[7][0]-bones.feet[3][0])<34&&bones.feet[7][0]>58);
      }
      if(saga==='thunder'){
        if(f.warning&&phase===1&&action!=='cast'&&Math.hypot(
          (f.warning.x-f.x)*face-fangs[0],f.warning.y-f.y-fangs[1])>.51)
          throw Error('Блик в пасти змея '+action);
        if(action==='change'&&(i===3||i===5))
          check(i===3?'Хлоррити в прыжке':'Хлоррити приземлился',i===3?bones.y<f.y-42:Math.abs(bones.y-f.y)<.2);
        if(i===4){
          if(phase===1&&(melee||action==='shot')){
            const [X,Y]=action==='shot'?[45,-27]:leap?[101,-15]:[85,-18];
            check('Пасть змея в точке удара',fangs&&Math.hypot(fangs[0]-X,fangs[1]-Y)<.75);
          }
          if(phase===2&&action==='shot')
            check('Молния из раскрытой ладони',Math.hypot(bones.hand2[0]-27,bones.hand2[1]+31)<.46);
          if(phase===2&&melee)
            check('Громовое копьё в точке удара',Math.abs(bones.tip[0]-(leap?108:92))<6&&bones.tip[1]>-28&&bones.tip[1]<0);
          if(action==='rebound')check('Отдача пойманной молнии',pose.jaw>.4);
        }
      }
      grid.drawImage(cv,0,0,w,h,i*w,j*h,w,h);n++;
    }
  }
  Ribship.prototype.at=spot;
  g.drawImage=draw;Actor.prototype.paint=paint;Skywyrm.prototype.frame=frame;
  check('Все позы владыки '+saga,n===rows.length*ticks.length);
  __save(sheet,'lord-'+saga);
}
g.restore();G.calm=calm;Object.assign(V,save);
