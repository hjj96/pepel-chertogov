/* Снимаем одним листом настоящие позы, в том числе с разной стороны
   и без экземпляра SagaLord. FRAMES=1 AREAS=skadi npm test -- lord-poses */
const cases={
  surt:{look:'sgSurt',area:[386,252,190,228],
    rows:[['swing'],['rush',0,-1],['cast'],['shot'],['leap'],['change'],['kneel'],['frost']]},
  mani:{look:'mani',area:[210,142,95,126],
    rows:[['cast'],['two',0,-1],['swing'],['three',0,-1],['path'],['drop'],['tide'],['cross'],['change'],['inherited']]},
  sol:{look:'sol',area:[210,142,95,126],
    rows:[['cast'],['swing',0,-1],['back'],['lunge',0,-1],['rise'],['zenith'],['cross'],['change'],['inherited']]},
  jailer:{look:'sgJailer',area:[230,133,103,116],
    rows:[['shackle'],['cast',0,-1],['keys'],['back',0,-1],['low'],['round'],['butt'],['kneel'],['change']]},
  siege:{look:'sgSiege',area:[296,201,146,181],rows:[['swing'],['tusk',0,-1],['cast'],['stomp'],['tramp',0,-1],['leap'],
    ['shot',0,-1],['pitch'],['heel',0,-1],['shake'],['disc'],['rise'],['kneel'],['change'],['rush',0,-1],['trip'],['stuck'],['turn']]},
  cook:{look:'sgCook',area:[296,201,146,181],rows:[['cast'],['shot',0,-1],['swing'],['rush'],['leap'],['taste'],['kneel'],
    ['ladle'],['pound',0,-1],['hip'],['shove'],['fling',0,-1],['pepper'],['sit'],['boil',0,-1],['proba'],['sneeze'],['scald'],['turn']]},
  skadi:{look:'sgSkadi',area:[136,102,55,90],
    rows:[['shot',0],['shot',.49,-1],['cast'],['swing'],['rush'],['leap'],['kneel']]},
};
const moments=[['move',0],['wind',.51],['wind',.97],['attack',.15],['attack',.295],['attack',.69],['recover',.46]];
const save={...V};
g.save();g.resetTransform();g.imageSmoothingEnabled=false;
for(const [saga,{look,area:[w,h,x,y],rows}] of Object.entries(cases)){
  if(__areas.length&&!__areas.includes(saga))continue;
  const sheet=document.createElement('canvas');
  sheet.width=w*moments.length;sheet.height=h*rows.length;
  const grid=sheet.getContext('2d');
  const L=LOOK[look],draw=L.draw;
  let pose,bones;
  L.draw=(b,X,Y,p,l,sim)=>{
    const m=(draw||drawHuman)(b,X,Y,p,l,sim);
    if(Y>=32) {
      pose=p;
      bones={cluster:b.sgCluster,angle:m.wa,rime:l.sgRime};
      for(const k of ['hand','hand2','head','tip']) if(m[k]) {
        bones[k]=[m[k][0]-X,m[k][1]-Y];
        if(!bones[k].every(Number.isFinite))throw Error(saga+' '+k);
      }
    }
    return m;
  };
  let n=0;
  for(const [j,[action,aim=0,face=1]] of rows.entries()){
    const f={x:665,y:ground(665),face,saga,t:0,action,aim,phase:j%2+1,eyes:[],ox:0,oy:0,fade:1};
    Object.assign(V,{w,ex:f.x-(face>0?x:w-x),gy:y-f.y,eh:0,fx:0,fy:0,q:1});
    for(const [i,[state,u]] of moments.entries()){
      const still=['kneel','taste','change','cross','sneeze','scald','trip','stuck','turn'].includes(action);
      f.state=still?action:state; f.anim=still?i/moments.length:u;
      f.dur=action==='trip'||action==='stuck'?2.4:.74; f.t=f.dur*f.anim; f.pinned=1;
      if(saga==='siege'&&action==='kneel'){
        f.towerFall=Math.min(1,i*.34);f.kneeling=f.towerFall===1;
        f.lashes=clamp(i-4,0,2);
      }
      if(saga==='sol'||saga==='mani'){
        if(action==='change'||action==='inherited')f.inherits=saga==='sol'?'mani':'sol';
        f.dual=true;
        if(action==='inherited'){f.phase=2;f.action='cast';f.inheritedCast=true;}
        if(f.action==='cast'||f.action==='shot')f.spell=(saga==='sol')!==!!f.inheritedCast?'fire':'ice';
        if(action==='cross'){f.crossLeft=1-f.anim;f.vx=240;}
      }
      if(saga==='surt'&&action==='frost'){
        f.state='move';
        f.rimeUntil=G.ft+[.17,.43,.73,.61,.41,.26,0][i];
      }
      f.warning=f.state==='wind'?{t:.12}:null;
      /* Переход через несколько кадров движения. */
      for(let k=0;k<2;k++){
        G.t+=.06;G.ft+=.06;
        g.fillStyle=(j+i)%2?'#505867':'#474c5a';g.fillRect(0,0,w,h);
        g.fillStyle='#353643';g.fillRect(0,y+1,w,h);
        pose=bones=null;
        if(!sagaLordArt(f)||!pose||!bones.hand||!bones.hand2||!bones.head)throw Error(saga+' '+action+' '+state);
      }
      if(f.warning){
        const {x:X,y:Y}=f.warning;
        if(!Number.isFinite(X+Y))throw Error('Блик '+saga+' '+action);
        let point;
        if(saga==='jailer')point=action==='cast'||action==='shackle'?bones.hand2:action==='butt'?null:bones.cluster;
        if(saga==='cook')point=action==='shot'?[bones.hand2[0],bones.hand2[1]-9]:
          bones.hand.map((q,i)=>lerp(q,bones.tip[i],49/63));
        if(saga==='siege'&&action==='shot'){
          /* Он машет тараном своим на берегу. Если клык выше края экрана, блик съезжает по древку к рукам. */
          const [hx,hy]=bones.hand,[tx,ty]=bones.tip,x0=(X-f.x)*face,y0=Y-f.y,k=clamp(((x0-hx)*(tx-hx)+(y0-hy)*(ty-hy))/((tx-hx)**2+(ty-hy)**2),0,1);
          point=[lerp(hx,tx,k),lerp(hy,ty,k)];
        }
        /* В рисунке опора округляется на полклетки по каждой оси. */
        if(point&&Math.hypot((X-f.x)*face-point[0],Y-f.y-point[1])>.72)
          throw Error('Блик сошёл с оружия '+saga+' '+action);
      }
      if(saga==='surt'){
        if(i===4){
          if(['swing','rush','leap'].includes(action))check('Дальность огненного меча Сурта',
            Math.abs(bones.tip[0]-(action==='leap'?140:124))<2&&bones.tip[1]>-38&&bones.tip[1]<-3);
          if(action==='shot')check('Огонь от кулака Сурта',
            Math.hypot(bones.hand2[0]-16,bones.hand2[1]+7)<.21);
        }
        if(action==='frost'&&(i===2||i===6))
          check('Лёд на Сурте '+(i===2?'схватился':'растаял'),bones.rime===(i===2?1:0));
      }
      if(i===4&&f.spell==='fire')check('Дуга огня от гарды '+saga,
        Math.hypot(bones.hand[0]+6*Math.cos(bones.angle)-24,bones.hand[1]+6*Math.sin(bones.angle)+20)<.45);
      if(i===4&&f.spell==='ice')check('Ладонь касается пола '+saga,
        Math.hypot(bones.hand2[0]-16,bones.hand2[1]+4)<.43);
      if(saga==='mani'){
        const x=bones.tip[0]+14*Math.sin(bones.angle),y=bones.tip[1]-14*Math.cos(bones.angle);
        if(action==='swing'&&y>1)throw Error('Серп Мани задел пол');
        if(i===4){
          if(['swing','two','three','path','drop','tide'].includes(action))check('Дальность лунного серпа · '+action+' '+rn(x)+','+rn(y),
            x>72&&x<97&&y>-32&&y<0&&!!pose.moonTrail);
          if(action==='cross')check('Мани пролетает без удара',!pose.moonTrail&&pose.stepping);
        }
      }
      if(saga==='sol'&&i===4){
        if(['swing','lunge','rise','zenith'].includes(action)){
          const [x,y]=bones.tip;
          check('Дальность солнечного меча · '+action+' '+rn(x)+','+rn(y),
            x>72&&x<97&&y<0&&y>-26);
        }
        if(action==='cross')check('Соль пролетает без удара',!pose.smear&&pose.stepping);
      }
      if(saga==='jailer'&&i===4) {
        if(['shackle','cast'].includes(action))check('Кандалы оторвались от руки',pose.thrown&&Math.hypot(
          bones.hand2[0]-f.fetterHand[0],bones.hand2[1]-f.fetterHand[1])<.9);
        if(action==='keys'||action==='low'){
          const [x,y]=bones.cluster;
          check('Связка ключей у самых плит · '+action,x>58&&x<112&&y<=0&&y>-14);
        }
      }
      if(saga==='siege'&&f.kneeling&&i===3)
        check('Палуба на уровне опоры',f.towerMount.localX===SIEGE_POST.dx&&f.towerMount.dy===-SIEGE_POST.h);
      if(saga==='siege'&&action==='stuck')check('Клык не сходит с места · '+bones.tip.map(rn),Math.hypot(bones.tip[0]-94,bones.tip[1]+4)<2.3);
      if(saga==='siege'&&i===4){
        if(action==='leap')check('Приземление великана',Math.abs(bones.tip[0]-124)<9&&bones.tip[1]>-22);
        if(action==='trip')check('Споткнулся и стоит на колене',pose.hy>10&&pose.kn>1);
      }
      if(saga==='cook'&&i===4){
        if(action==='shot')check('Тарелка перед ней, выше пояса',bones.hand2[0]>24&&bones.hand2[1]<-46);
        if(action==='swing'||action==='ladle'){
          const center=bones.hand.map((q,i)=>lerp(q,bones.tip[i],49/63));
          check('Досягаемость черпака',Math.abs(center[0]-98)<3&&center[1]>-32&&center[1]<-11);
        }
      }
      if(saga==='skadi'&&action==='shot'){
        if(i===2){
          check('Скади натянула тетиву, угол '+aim,pose.draw>.99&&pose.arrow===1&&
            Math.hypot(bones.hand[0],bones.hand[1]+35)<.2&&
            Math.hypot(bones.hand2[0]-24*Math.cos(aim),bones.hand2[1]+35-24*Math.sin(aim))<.2);
        }
        if(i===4)check('Стрела сошла с тетивы',!pose.arrow);
      }
      grid.drawImage(cv,0,0,w,h,i*w,j*h,w,h);
      if(saga==='surt'&&action==='leap'&&i===1){
        V.gy=112-f.y;sagaLordArt(f);V.gy=y-f.y;
        const [x0,y0]=bones.hand,a=bones.angle;
        const dx=(f.warning.x-f.x)*face-x0,dy=f.warning.y-f.y-y0;
        check('На низком экране блик виден на клинке Сурта',f.warning.y-f.y+112>=10&&
          Math.abs(dx*Math.sin(a)-dy*Math.cos(a))<.5);
      }
      n++;
    }
  }
  L.draw=draw;
  check('Все позы владыки '+saga,n===rows.length*moments.length);
  __save(sheet,'lord-'+saga);
}
g.restore();
Object.assign(V,save);
check('Палитра материалов умещается в байт',VMAT.length<=256);
