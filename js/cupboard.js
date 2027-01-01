'use strict';
/* Добыча хранится в сохранении. Колесо и тарелки собираются заново
   с остальными предметами у костра. Дверь кладовой остаётся поднятой. */
const LARDER_FARE={
  loaf:['Сухарь','Хлебная доска'],cellar:['Щепоть соли','Солильня'],plum:['Сливы','Закром Лейва или Пряности']
};
const larderList=()=>Object.keys(LARDER_FARE).filter(k=>!G.taken['dish-'+k]);
function larderBreak(s,p){
  if(p.k==='flour')larderDust(p.x,p.y-22,KITCH.milk);
  else if(p.k==='cellar')larderDust(p.x,p.y-16,KITCH.woad);
  else if(p.k==='plum'){
    for(let i=0;i<11;i++)part(p.x,p.y-12,rnd(-69,68),rnd(-99,-30),rnd(.61,1.3),
      pick(KITCH.plum.slice(3,8)),{g:276,s:3});
  }
  if(p.K.mat==='clay'||p.k==='barrel')for(const f of G.foes){
    if(f.galley==null||f.dead||Math.abs(f.y-p.y)>65||Math.abs(f.x-p.x)>121)continue;
    if(f.state==='sleep')f.rouse();
    else if(!p.byFoe&&f.state==='row')larderFeud(s,f);
  }
  if(LARDER_FARE[p.k]&&!G.taken['dish-'+p.k]){
    G.taken['dish-'+p.k]=1;
    const n=larderList().length;
    northWhisper(p.x,LARDER_FARE[p.k][0]+'  ·  '+(3-n)+'/3');
    if(!n)northTell('Нашлось всё для сливового пирога. За жерновами у вертела тлеют угли.');
    else if(n===2)northTell('Рецепт на дне миски. Раскроши хлеб, посоли щепотью и разомни сливы.');
    saveGame();
  }
}
function larderCut(s,x0,x1,y1,w,o,y0,dir,seen){
  if(o.foe||o.soft)return 0;
  let n=0;
  if(!G.inBoss&&W.jamb?.pan&&x1>=PASS.ox){
    const r=galleyPan(s);
    if(x0<r.x+11&&x1>r.x-11&&y0<r.y+11&&y1>r.y-11&&!seen?.has(W.jamb.pan)){
      n+=ringDinner(s,dir);seen?.add(W.jamb.pan);
    }
  }
  if(!G.taken.openPantry&&x0<2489&&x1>2467&&y1>-LARDER.B-72&&y0<-LARDER.B-9){
    G.taken.openPantry=1;n++;
    snd('rip',2478);snd('chain',2517);crumbs(2478,-LARDER.B-32,'cloth',11,dir);
    northTell('«Только тихо. Я не вор, я… заперт!»',3);
    saveGame();
  }
  const q=s.cheese;
  if(!q.gone&&x0<=q.x+30&&x1>=q.x-30&&y1>=-LARDER.C-60&&y0<=-LARDER.C&&!seen?.has(q)){
    q.v=dir*(w>1.3?255:189);q.seen.clear();seen?.add(q);n++;
    snd('knock',q.x,.8);crumbs(q.x,-LARDER.C-31,'straw',4,dir);
  }
  for(const a of s.dishes){
    if(a.gone||a.back||x0>a.x+14||x1<a.x-14||y1<a.y-14||y0>a.y+14)continue;
    larderFragments(a,dir);n++;
    if(!s.once.juggle){s.once.juggle=1;northWhisper(a.x,'Нарезка!');}
  }
  return n;
}
function larderRoll(s,dt){
  const q=s.cheese,dir=Math.sign(q.v);
  if(!dir||q.gone)return;
  const h=LARDER.C,y=-h;
  q.v=dir*Math.min(304,Math.abs(q.v)+dt*87);
  q.x+=q.v*dt;q.a+=q.v*dt/30;
  if(Math.random()<dt*14)part(q.x,y,dir*rnd(-55,-5),rnd(-21,-6),.48,KITCH.butter[6],{g:130});
  for(const f of G.foes){
    if(f.dead||f.boss||Math.abs(f.y-y)>42||q.seen.has(f)||Math.abs(q.x-f.x)>33+f.r)continue;
    q.seen.add(f);FX.sparks(f.x,f.y-14,dir,4);
    northWound(f,f.galley==null?122:187,{poise:109,dir,w:2,cut:-19,crash:true});q.v*=.92;
    snd('hitBig',f.x,.66);shake(1.1);
  }
  for(const p of G.props){
    if(p.s!=='ok'||q.seen.has(p)||Math.abs(p.y-y)>5||Math.abs(q.x-p.x)>28+p.w*.42)continue;
    q.seen.add(p);batter(p,dir,2,{foe:true});
  }
  if(q.x<1073&&q.x>149)return;
  q.gone=true;
  const a=q.raw||new Buf(76,75);
  if(!q.raw)cheeseWheel(a,35,37,30,817,5);
  const batch=shards(a,37,37,13,null,729);
  for(const z of batch)z.b.outline(EDGE);
  scatter({x:q.x,y:y-30,a:0,w:60,K:KIND.loaf},batch,dir,.82);
  shake(1.7);snd('crack',q.x);G.broke++;
  if([...q.seen].filter(f=>f.type&&f.dead).length>=3&&!G.taken.roundCheese){
    G.taken.roundCheese=1;gain('cake',2);northTell('Три паука одной головой сыра. Осталась пара добрых ломтей.');
    saveGame();
  }
}
function larderStep(s,dt,active){
  // Стоит уйти из трапезной, как поварёнок возвращается в ледник.
  if(s.mews!=null&&(Math.abs(P.x-SUPPER_HATCH)>390||Math.abs(P.y+LARDER.C)>150))s.mews=null;
  if(P.x<SUPPER_HATCH-12)s.supperLeft=true;
  if(P.x>SUPPER_HATCH+20)s.supperLeft=false;
  if(s.lid>0&&(s.lid=Math.max(0,s.lid-dt))===0)snd('tapIron',larderLidX(NORTH_TALES.burrow[0]),.66);
  if(G.taken.openPantry&&s.lock<1){
    const was=s.lock;s.lock=Math.min(1,s.lock+dt*1.7);
    if(was<.63&&s.lock>=.63){
      wallBy('dry-room').off=true;refence();
    }
    if(s.lock===1){shake(.8);snd('knock',2517,.72);}
  }
  if(active){
    larderDebate(s,dt);
    if(!G.taken.openPantry&&northNear(2458,LARDER.B,37)&&!s.once.door){
      s.once.door=true;northTell('«Эй! Сруби петлю под блоком!»',3);
    }
    if(!s.cheese.gone&&!s.cheese.v&&northNear(505,LARDER.C,45)&&!s.once.cheese){
      s.once.cheese=true;northTell('Следы от круглой головки уходят прямо к паукам.',3.1);
    }
    if(!s.once.baker&&northNear(937,LARDER.A,39)){
      s.once.baker=true;northTell('У пекаря чуткий сон. Тихим шагом мимо посуды.',3.5);
    }
  }
  if(G.inBoss)kettleStep(s,dt);
  if(s.tip)kettleTip(s,dt);
  if(s.heat)s.heat=Math.min(1,s.heat+dt*1.4);
  larderRoll(s,dt);
  larderStepDishes(s,dt,active);
}
function larderPrompt(s){
  const call=galleyCallPrompt(s);if(call)return call;
  if(northNear(2821,LARDER.C,30)){
    const missing=larderList();
    const label=G.taken.plumSupper?'Разделить пирог':missing.length?'Рецепт · '+(3-missing.length)+'/3':'Испечь пирог';
    return {s:label,x:2821,run(){
      if(missing.length){
        northTell('Осталось найти · '+missing.map(k=>LARDER_FARE[k][0].toLowerCase()).join(', ')+'. Ищи здесь · '+LARDER_FARE[missing[0]][1]+'.',5.3);
        return;
      }
      if(G.taken.plumSupper){
        if(!s.once.supper){
          P.hp=P.chip=maxHp();P.fed=Math.max(P.fed,60);s.once.supper=1;
          snd('got');northTell(G.taken.dinnerPaw?'Кусок тебе. Остальное — поварихе.':'Себе кусок, поварихе полпирога. Для кого на краю крошка с вареньем?',4);
        }else northTell(G.taken.dinnerPaw?'Теперь осталась только её доля.':'На краю блюда кто-то оставил крошку.',2.9);
        return;
      }
      snd('sizzle',2821,.7);G.taken.plumSupper=1;
      FX.embers(2821,-LARDER.C-38,17,50);northTell('Пирог с солью и сливами. Великанша помнит, как пахло дома.',5);
      saveGame();
    }};
  }
  return null;
}
function larderFront(s,X,Y,w){
  larderWinch(s,X,Y,w);kettleDraw(s,X,Y,w,true);kettleSignal(s,X,Y,w);
  const p=larderCover();
  if(p){
    g.save();g.globalAlpha=.47;
    g.drawImage(p.cv,X(p.x)-p.ax,Y(p.y)-p.ay);
    g.restore();
    // Закрытый глаз на горлышке означает, что силуэт скрыт.
    const u=X(p.x),v=Y(p.y)-54;
    for(const z of [1,0]){
      const c=z?'#30190f':'#ffeba9';
      northLine(u-7,v-2+z,u-3,v+z,c);northPixel(u-3,v+z,7,1,c);
      northLine(u+3,v+z,u+7,v-2+z,c);
      for(const d of [-1,0,1])northLine(u+4*d,v+z,u+5*d,v+z+2,c);
    }
  }
  larderVoices(s,X,Y,w);larderShowDishes(s,X,Y,w);
}
/* Зов к ужину. Сковорода отзывается на удар с той стороны, где
   задел клинок, и на действие у притолоки. Зверя сначала надо
   отыскать под крышкой в леднике. */
const SUPPER_HATCH=3043,SUPPER_PLATE=3085;
function galleyRat(s){
  if(!s)return;
  const r=s.rat??=RATS.find(r=>r.x0===LARDER.rat&&r.on===LARDER.C);
  if(!r||r.s==='gone')return;
  if(s.mews!=null&&G.taken.ratking!==1&&(r.s==='sit'||r.dir>0)){
    r.s='run';r.dir=-1;r.t=0;snd('squeak',r.x);
  }
  if(r.s!=='run')return;
  // Ныряет в щель у дверцы. Если позвали кота, прячется у ножа,
  // не выбегая на угли. Последние 14 пикселей — обычное затухание крысы.
  const hole=r.dir>0?SUPPER_HATCH:LARDER.mousehole,d=(hole-r.x)*r.dir;
  if(d<2){r.x=hole;r.s='gone';}
  else if(d<14)r.t=1.1-d/70;
}
function galleyPan(s){
  const q=W.jamb.pan;
  const t=s.time-(s.clatter??-20),a=t>=2||G.calm?0:-s.blows*.46*Math.sin(t*12)*Math.exp(-t*1.72)*smooth((2-t)*2);
  return {a,x:q.x-rn(27*Math.sin(a)),y:q.y+rn(27*Math.cos(a))};
}
function galleyPaw(b,x,y,c){
  b.rect(x-2,y+1,5,2,c);b.rect(x-1,y,3,2,c);
  for(const d of [-1,0,1])b.rect(x+3*d-1,y-4+Math.abs(d),2,2,c);
}
function galleyCallDraw(front,x0,y0){
  if(front)return;
  const s=northR(),q=W.jamb?.pan;if(!s||!q)return;
  const pan=galleyPan(s);
  const x=x0+q.u,y=y0+q.v;
  const claw=!!G.taken.dinnerPaw;
  const p=made('dinner-pan-'+Number(claw),()=>{
    const b=new Buf(31,50);
    larderPan(b,15,7,10,true);b.rect(14,18,3,6,KITCH.iron[3]);
    b.rect(14,18,1,6,KITCH.iron[6]);b.rect(11,30,7,1,KITCH.bronze[6]);
    if(claw)galleyPaw(b,15,37,KITCH.milk[7]);
    return b.outline(EDGE).canvas();
  });
  g.save();g.translate(x,y);g.rotate(pan.a);g.drawImage(p,-15,-7);g.restore();
  northPixel(x-1,y-1,3,3,'#201612');northPixel(x-1,y-1,2,1,'#e1aa6a');
}
function ringDinner(s,dir){
  if(s.time-(s.clatter??-20)<.32)return 0;
  s.clatter=s.time;s.blows=dir||1;
  const {x,y}=galleyPan(s);
  snd('tapIron',x,.89);snd('clang',x,.47);FX.sparks(x-s.blows*6,y,s.blows,4);
  if(northTaleDone('burrow')){
    if(s.mews==null){
      s.mews=s.time;
      northTell('Слева за дверцей кто-то скребётся.',3);
    }else{
      snd('purr',SUPPER_HATCH,.77);
      northTell(G.taken.dinnerPaw?'Кот подпевает сковороде.':G.taken.plumSupper?'Вот кто ждал своей доли.':'Кот поглядывает на блюдо у вертела.',3.1);
    }
  }else if(!G.taken.plumSupper){
    const food=larderList()[0];
    northTell(food?'Из-за двери кричат «Рано звонишь! На столе пусто!» '+LARDER_FARE[food][0]+' · '+LARDER_FARE[food][1]+'.':
      '«Сначала испеки пирог! Блюдо у вертела».',4.6);
  }else northTell('В ответ из ледника звякнула крышка.',3.4);
  return 1;
}
function galleyCallPrompt(s){
  if(s.mews!=null&&s.time-s.mews>.92&&northNear(SUPPER_HATCH+5,LARDER.C,24)){
    const share=G.taken.plumSupper&&!G.taken.dinnerPaw;
    return {x:SUPPER_HATCH+5,s:share?'Поделиться пирогом':'Погладить поварёнка',run(){
      if(s.purr>1.8)return;
      s.purr=2.6;snd('purr',SUPPER_HATCH,.84);
      if(share&&!G.taken.dinnerPaw){
        G.taken.dinnerPaw=1;s.treat=s.time;saveGame();
        snd('glint',SUPPER_HATCH+21,.59);
        northTell('Кот слизнул начинку. На меди и на карте остался след лапы.',4.6);
      }else northTell(G.taken.dinnerPaw?'Усы до сих пор в сливовом варенье.':'Поварёнок слушает, как в печи трещат поленья.',3);
    }};
  }
  if(northNear(SUPPER_PLATE,LARDER.C,13))return {x:SUPPER_PLATE,s:'Позвонить к ужину',run:()=>ringDinner(s,1)};
}
function galleyHatch(b,x,y){
  const r=KITCH.ash,g=KITCH.bronze;
  b.rect(x-14,y-28,28,28,r[0]);b.rect(x-12,y-32,24,7,r[0]);
  b.rect(x-11,y-31,22,6,r[2]);b.rect(x-11,y-31,22,1,r[4]);
  for(const a of [x-14,x+10]){
    b.rect(a,y-28,4,27,r[1]);b.rect(a+1,y-26,3,25,r[3]);b.rect(a+1,y-24,1,22,r[5]);
    for(const n of [5,23]){b.rect(a,y-n,4,3,g[1]);b.set(a+2,y-n,g[5]);}
  }
  b.rect(x-15,y-29,30,4,r[1]);b.rect(x-15,y-29,30,1,r[5]);
  b.rect(x-14,y-3,28,3,r[1]);b.rect(x-14,y-3,28,1,r[5]);
}
function galleyCat(s,X,Y,w){
  const x=X(SUPPER_HATCH),y=Y(-LARDER.C);
  if(x<-44||x>w+44||y<-4||y>V.h+48)return;
  const t=s.mews==null?-1:s.time-s.mews;
  const h=22-rn(22*smooth(t/.36));
  const door=made('supper-door',()=>{
    const b=new Buf(20,22),k=KITCH.oak;
    for(let i=0;i<20;i++)b.rect(i,0,1,22,k[[1,4,3,3,2][i%5]]);
    for(const j of [4,17]){
      b.rect(0,j,20,3,k[1]);b.rect(0,j,20,1,k[5]);
      for(const u of [2,17])b.set(u,j+1,KITCH.iron[6]);
    }
    b.ellipse(10,11,4,4,k[1]);b.ellipse(10,11,3,3,KITCH.bronze[4]);
    b.ellipse(10,11,2,2,k[1]);b.rect(9,8,2,1,KITCH.bronze[6]);return b.canvas();
  });
  if(h)g.drawImage(door,0,22-h,20,h,x-10,y-25,20,h);
  if(t<.34)return;
  const k=smooth((t-.34)/.53);
  if(k<.15){
    // Два блика в открытом лазу совпадают со взглядом выскочившего кота.
    if(k>.025)for(const i of [1,5])northPixel(x+i,y-13,1,1,'#c6da86');
    return;
  }
  const jump=smooth((k-.15)/.85),leap=jump<1?Math.sin(jump*Math.PI):0;
  const v=y-rn(3*(1-jump)+8*leap);
  g.save();g.globalAlpha*=smooth((k-.15)*5);
  const fed=!!G.taken.dinnerPaw,age=s.time-(s.treat??-60);
  const reach=fed&&!G.calm?smooth(age/.45)*smooth((1.26-age)/.43):0;
  const dip=rn((3.3+Math.sin(age*15))*reach);
  // При порыве к миске опускается голова, а лапы остаются на плитах.
  const mouse=s.rat?.s==='run'&&Math.abs(s.rat.x-SUPPER_HATCH)<106;
  const face=jump<1||reach>.05?1:mouse?(s.rat.x<SUPPER_HATCH?-1:1):s.supperLeft?-1:1;
  northPet(x+rn(jump*6),v,false,'burrow',s,face,dip,leap);
  if(fed){
    const food=made('plate-paw',()=>{
      const b=new Buf(17,10),r=KITCH.patina,c=KITCH.milk[8];
      b.poly([1,3,16,3,12,9,5,9],r[3]);b.ellipse(9,5,4,3,r[5]);
      b.ellipse(8.5,3,7.5,1.5,r[1]);b.rect(1,3,15,1,KITCH.milk[5]);
      b.rect(7,6,3,2,c);
      for(const i of [-2,0,2])b.set(8+i,i?5:4,c);
      return b.outline(EDGE).canvas();
    });
    if(age<1){
      const size=rn(4*(1-smooth((age-.37)/.63)));
      if(size){
        northPixel(x+15,y-4-size,size+2,size+1,'#653318');
        northPixel(x+15,y-5-size,size+1,size+1,'#e69332');
        northPixel(x+16,y-6-size,2,2,'#ac3b52');
      }
    }
    g.drawImage(food,x+14,y-9);
  }
  g.restore();
}
