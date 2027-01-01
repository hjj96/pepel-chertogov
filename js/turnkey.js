'use strict';
/* Дежурная смена. Фонарь следует за свободной рукой, выдаёт
   направление дозора. Стекло можно выбить ударом, пока стражник идёт. */
// Эгиль узнаётся по налобнику, Сигне по узлу, Торир по белым усам.
{
  const face={x:PALE2[1],m:GAOL_RUST[1],b:GAOL_RUST[2],d:GAOL_RUST[3],g:GAOL_RUST[5],
    H:HOAR[0],I:HOAR[1],J:HOAR[3],R:PAINT.red[1],T:PAINT.red[2]};
  headArt('egil',[
    '....mbbddbb....',
    '..mbbdddgddbb..',
    '..bddgdgggddbb.',
    '.mbbddbbddddbm.',
    '.bmmmRRRRRRRRm.',
    'mmbRTTTTTTTRRm.',
    'RRRmmmSSSSSSsm.',
    'TRmbdkkkkskkkk.',
    'mRmbdkwwkskwwk.',
    'm.mbbkwwkskwwk.',
    '..mbbSSsssssSS.',
    '...mbbmdmbbdbm.',
    '...mmbdmkkkkmm.',
    '....mbdbdddbm..',
    '.....mbbddbm...',
    '.......mbdm....'
  ],face,[12,8,11]);
  headArt('signe',[
    '..RR..mbbbm....',
    '.RTRRbdddddbb..',
    'RTTRTddggdgddb.',
    'mRRdbbdddddggd.',
    '.Rdbbddbbbbbbdm',
    '.mbdRRRTTTTTTRm',
    '.bdbdmSSSSSSsm.',
    'mbdbdkkkkskkkk.',
    '.bdbdkwwkskwwk.',
    '.bbbdkwwkskwwk.',
    'mmbbdSSsssSssS.',
    '..bRdSSSkkkssS.',
    '..mTm.SSSSSSS..',
    '.mbbm..........'
  ],face,[11,8,10]);
  headArt('torir',[
    '.....HIIIH.....',
    '...HIIJJIIIIH..',
    '..HIJJJIIIIIIH.',
    '.HIJJHHHHHHIIH.',
    '.HIIHSSSSSssSH.',
    'HIJHSSSsssssxx.',
    'HIIHIIIHssHIII.',
    'HIIHkkkksskkkk.',
    'HIJHkwwksskwwk.',
    '.HIHkwwksskwwk.',
    '.IHHSSssssssSS.',
    '..IHHIIIIHIIJH.',
    '..HIJJJkkkkIIH.',
    '..HIIJJJIIJJH..',
    '...HIJIJJIIHH..',
    '....HHIIIJHH...',
    '.....HHIIHH....',
    '.......HH......'
  ],face,[12,7,10]);
  for(const name of ['egil','signe','torir'])LIDS[name]=[PALE2[1],PALE2[0]];
}
// Отсчёт от поворота ключа до последних шагов узника.
const GAOL_LEAVE=2.2;
const GAOL_GUESTS=[
  {id:1,name:'Эгиль',job:'Лучник',head:'egil',pace:33,color:'#536c59',call:'В башне сидит стрелок. Мне бы только вернуть лук.',word:'Ты дай знак на броде. Стрелы я достану.',d:1},
  {id:3,name:'Сигне',job:'Плотница',head:'signe',pace:30,color:'#95512d',call:'Ворот сдаёт назад. Я выстругала клин, да рук не просунуть.',word:'Клин тебе. Прижми ворот, пока крутится. На броде починю настил.',d:-1},
  {id:5,name:'Торир',job:'Лекарь',head:'torir',pace:62,color:'#48657b',call:'Сосед стучит в кладку. Он ещё жив. Слушай, когда вода уйдёт.',word:'Встретимся на броде. Раны я зашью.',d:-1}
];
function gaolGuest(o){
  const skin='gaol'+o.id,c=hex(o.color),t=[.72,.45,.17].map(k=>mix(c,INK,k));
  const src=o.id===3?LOOK.una:LOOK.vis;
  const id=o.id;
  LOOK[skin]??={...src,k:id===1?1.045:id===3?.91:.97,weapon:null,shield:null,head:o.head,
    torso:cloth(t),sleeve:t,cape:null,tails:null,headY:5,belt:[GAOL_RUST[1],GAOL_RUST[4]],
    cuff:id===3?GAOL_RUST.slice(1,4):null,strap:id===1,
    fx:{chest(b,{cx,cy,hx,hy,w}){
      // Охотничья перевязь, заплата на переднике и льняной ворот лекаря.
      const x=rn(hx),y=rn(hy);
      if(id===1){
        b.line(cx-w+1,cy+1,hx+w-1,hy-2,GAOL_RUST[2],2);
        b.rect(x+1,y-5,3,2,GAOL_RUST[4]);b.set(x+2,y-5,GAOL_RUST[5]);
      }else if(id===3){
        b.rect(x-5,y+1,10,3,t[1]);b.rect(x-5,y+2,10,1,t[2]);
        b.rect(x-6,y,4,5,GAOL_RUST[1]);b.rect(x-5,y,3,3,GAOL_RUST[3]);
      }else{
        b.path([cx-w+1,cy+1,cx+1,cy+5,cx+w-1,cy+1],HOAR[2],2);
        b.rect(x-6,y,5,4,GAOL_RUST[1]);b.rect(x-6,y,5,2,HOAR[2]);
      }
    }}};
  const u=new Actor(o.x,skin,112,112,56,96);
  u.y=-o.h;u.floor=()=>u.y;u.state='folk';u.face=o.d;return u;
}
function gaolInit(s,foes){
  const {A,B,C,D}=GAOL,t=G.taken;
  wallBy('coin-wall').off=!!t.coinWall;
  wallBy('cell-door').off=!t.inCell||!!t.cellOpen;
  s.gate=+wallBy('cell-door').off;
  s.cells=GAOL_GUESTS.map(o=>{
    const a={...o,...northPrizes('prison')[o.id]};a.left=t[a.key]?9:0;a.actor=gaolGuest(a);return a;
  });
  s.runeLeft=refugeHere('gudrun')?9:0;
  s.guards=[];s.hung=[[1456,72],[1610,85],[1230,91],[2092,128],[2247,158],[2398,132]].map(([x,h],i)=>{
    const on=i<2?A:D,room=GAOL.rooms.find(r=>inRoom(r,x,on));
    return {x,h,restH:h,on,top:room.hi(x)+1,angle:i*.74,down:false,v:0,heavy:i===2};
  });
  s.sparks=[];s.escapeRat=newRat(735,223);s.escapeRat.dir=-1;
  gaolFlood(s);
  function add(k,x,on,o={}){
    const f=sagaFoe(k,x,{on,...o});foes.push(f);return f;
  }
  function guard(x,on,a,z,face=-1){
    const f=add('soldier',x,on,{helm:true,face,keepTo:[a,z],title:'Дозорный',sight:97,poiseMax:23});
    f.patrol={on,a,z,face,t:0,broken:false};s.guards.push(f);
    const paint=f.paint.bind(f);
    f.paint=(p,k)=>{
      if(!f.patrol.broken&&!f.dead&&!f.limpNow()&&f.state!=='atk'){
        p={...p,g2x:12,g2y:-30+Math.sin(f.ph*2)*2,bx:9,by:-3,bb:16};
      }
      paint(p,k);
    };
    return f;
  }
  for(const f of foes)if(f.saga==='jailer'){f.on=D;f.y=-D;}
  guard(600,A,492,766);add('spear',733,A,{keepTo:[464,833]});
  add('bow',1020,A+63,{keepTo:[949,1025]});add('guard',1304,A,{keepTo:[1050,1432]});
  guard(1525,A,1394,1704,1);add('axe',1663,A,{keepTo:[1387,1799]});
  guard(1599,B,1454,1698,1);add('spear',1245,B,{keepTo:[1064,1511],face:1});
  add('bow',1166,B+59,{face:1});add('guard',780,B,{face:1,keepTo:[676,993]});
  add('soldier',202,B,{look:'draugrRed',face:1,keepTo:[65,299]});
  add('bones',230,C,{sleep:true});add('bones',376,C,{sleep:true});
  add('clerk',429,C,{keepTo:[279,566]});
  guard(786,C,553,855);add('spear',894,C,{keepTo:[661,1020]});
  add('bow',1302,C+53);add('guard',1249,C,{keepTo:[992,1301]});
  add('rune',1573,C,{keepTo:[1475,1813]});
  if(!t.coinWall)add('bones',330,D,{sleep:true,dry:true});
  guard(1242,D,1116,1376);add('axe',1335,D,{keepTo:[1015,1450]});
  add('spear',1493,D,{keepTo:[1290,1607]});
}
function gaolAwake(s){
  const t=G.taken;
  syncUi();
  s.scurry=t.cellPin?3:0;
  northBanner('В КАНДАЛАХ',2.8);
  northTell(t.cellOpen?'Решётка поднята. За ней твои вещи.':t.cellPin?'Отмычка при тебе. Поддень замок справа.':
    t.freed?'Под подстилкой что-то блестит. Похоже, тебя здесь ждали.':
    'Тюремщик забрал оружие. В зубах у крысы блестит железо.',7);
}
function gaolCellPrompt(s){
  const t=G.taken,{D}=GAOL;
  if(!t.cellPin&&t.freed&&northNear(595,D,32))return {x:595,s:'Заглянуть под солому',run:()=>{
    t.cellPin=1;s.scurry=.01;snd('rustle',595);snd('glint',595,.6);saveGame();
    northTell('На костяной шпильке вырезано твоё имя. Узники не забыли.',4.2);
  }};
  if(!t.cellPin&&northNear(735,D,28))return {x:735,s:t.ratking===1?'Принять подношение':'Протянуть крысе ладонь',run:()=>{
    t.cellPin=1;s.scurry=.01;snd('glint',735);saveGame();
    northTell(t.ratking===1?'Королю крыс вернули должок. В твоей руке отмычка.':'Крыса обронила крючок. Поддень замок на правой двери.',4.5);
  }};
  if(!t.cellOpen&&northNear(842,D,32))return {x:841,s:t.cellPin?'Поддеть замок':'Проверить замок',run:()=>{
    if(!t.cellPin){snd('knock');northTell('Пружина цела. Нужен тонкий крючок. У стены что-то шуршит.');return;}
    t.cellOpen=1;saveGame();snd('chain');snd('clang',P.x,.66);
    FX.dust(846,10,12,39,-D-4);northTell('Теперь забери свою сталь у лестницы.');
  }};
  if(t.cellOpen&&northNear(892,D,25))return {x:892,s:'Вернуть оружие',run:()=>{
    t.inCell=0;refit();syncUi();saveGame();snd('got');P.inv=1.5;
    FX.embers(892,-D-17,16,50);northTell('Твоя сталь при тебе. Путь к Тюремщику открыт.');
  }};
}
function gaolRelease(o){
  const c=northR().cells.find(v=>v.key===o.key);
  c.thanks=Math.sign(P.x-c.x)||1;c.left=.001;northTell(c.name+' · «'+c.word+'»',6.3);
  return c.name+' на свободе';
}
function gaolPrompt(s){
  const {A,C,D}=GAOL,t=G.taken;
  const wheel=gaolSluicePrompt(s);if(wheel)return wheel;
  if(northNear(611,A,15))return {x:611,s:'Прочитать приказ',run:()=>{
    northTell('«Сдать ключ на крюк. У камер держать фонарь в левой. За разбитое стекло — неделя в яме».',6);snd('knock',611,.42);
  }};
  if(!s.hung[0].down&&northNear(1413,A,15))return {x:1413,s:'Осмотреть цепь',run:()=>{
    northTell('Спусковой палец держится на одной жиле. Ударь по узлу, когда дозорный встанет под клеткой.',5.1);
  }};
  if(northNear(328,D,17)&&!t.oldRansom)return {x:328,s:'Прочитать зарубки',run:()=>{
    t.oldRansom=1;saveGame();northTell('Три суммы, три имени. За троих заплатили сполна. Никого не отпустили.',6);
    if((t.freed||0)>=3){northCoin(231);northWhisper(328,'Выкуп · 231');saveGame();}
  }};
  if(northNear(1217,C,20)&&t['find-prison-6']&&!t['house-gudrun'])return {
    x:1217,s:'Рассмотреть пустой крюк',run:()=>northTell('На бирке две руны. Такие же горят над камерой справа, на верхней полке.')};
}
function gaolBreak(o){
  if(o.on===GAOL.B&&o.x===267&&o.k==='crate'&&!G.taken.messCake){
    G.taken.messCake=1;gain('cake');saveGame();northWhisper(o.x,'Уцелевшая лепёшка');
  }
}
function gaolPatrol(f,dt){
  const q=f.patrol;
  if(f.dead||q.broken)return;
  if(f.state==='idle'&&!f.aware&&Math.abs(P.y-f.y)<133&&Math.abs(f.x-P.x)<360){
    q.t=Math.max(0,q.t-dt);
    if(f.x<=q.a+2&&q.face<0||f.x>=q.z-2&&q.face>0){q.face=-q.face;q.t=.94;}
    f.face=q.face;f.vx=q.t>0?0:q.face*24;
    if(f.dist()<155&&f.toP()===q.face&&level(f.y,58)&&P.state!=='die'&&!walled(f.x,P.x,f.y,P.y))f.wake();
  }
}
function gaolHand(f){
  return f.hand2?[f.wx(f.hand2[0]),f.wy(f.hand2[1])]:[f.x+f.face*10,f.y-26];
}
function gaolSmite(s,x0,x1,y0,y1,dir){
  let n=ironsCut(s,x0,x1,y0,y1,dir);
  for(const f of s.guards){
    if(f.dead||f.patrol.broken)continue;
    const [x,y]=gaolHand(f);
    if(x<x0-6||x>x1+6||y+18<y0||y+3>y1)continue;
    f.patrol.broken=true;f.sight=58;f.poise-=14;
    if(f.state!=='stun'&&f.state!=='die'){f.set('stun');f.stunDur=.84;f.lift=0;f.vx=dir*36;}
    FX.embers(x,y+8,26,70);FX.stone(x,y+8,5,39);snd('iceBrk',x,.52);
    s.sparks.push({x,y:y+9,t:0,v:dir*67,g:-62,h:f.patrol.on});n++;
  }
  for(const q of s.hung)if(!q.down&&(q.on!==GAOL.D||q.heavy)){
    const x=q.x-33,y=-q.on-29;
    if(x>=x0-6&&x<=x1+6&&y>y0-12&&y<y1+12){
      q.down=true;snd('chain',x,.74);FX.stone(x,y,6,43);n++;
    }
  }
  return n;
}
function gaolFalling(s,dt){
  for(const q of s.hung)if(q.down&&!q.landed){
    q.h-=(q.v+=dt*590)*dt;
    if(q.h>0)continue;
    q.h=0;q.landed=true;snd('clang',q.x,.8);shake(2.4);
    FX.stone(q.x,-q.on-8,20,131);FX.dust(q.x,9,10,83,-q.on);
    for(const f of G.foes)if(!f.dead&&!f.boss&&Math.abs(f.x-q.x)<41&&Math.abs(f.y+q.on)<52){
      f.hurt({x:q.x,dmg:q.heavy?125:103,dir:Math.sign(f.x-q.x)||1,w:2,poise:56,heavy:true,crit:true,cut:62});
    }
    gaolCrash(q);
  }
  for(const m of s.sparks){
    m.t+=dt;m.x+=m.v*dt;m.y+=(m.g+=512*dt)*dt;
    if(m.y>-m.h-3){m.y=-m.h-3;m.v=0;if(!m.out){m.out=true;FX.embers(m.x,m.y,6,50);}}
  }
  s.sparks=s.sparks.filter(m=>m.t<.75);
}
const gaolClearance=s=>rn(smooth(s.gate)*GAOL.cell.h);
function gaolStep(s,dt,active){
  // Сохранение помнит открытый замок сразу. На месте ждём просвета
  // над головой, чтобы бегущий пленник не пересёк сплошную решётку.
  const gate=wallBy('cell-door');
  s.gate=clamp(s.gate+dt*(!G.taken.inCell||G.taken.cellOpen?1.52:-2),0,1);
  if(!gate.off&&gaolClearance(s)>=44){gate.off=true;refence();}
  if(s.runeLeft<9&&refugeHere('gudrun'))s.runeLeft+=dt;
  if(s.scurry>0)s.scurry+=dt;
  for(const q of s.cells){
    if(q.left>0&&q.left<9)q.left+=dt;
    const near=Math.abs(P.x-q.x)<87&&level(-q.h,60),rise=q.left>0||near||q.id===5?1:.1;
    q.standK=lerp(q.standK??rise,rise,1-Math.exp(-dt*5.2));
    // Эгиль узнаёт лук, Сигне боится удара по решётке. Торир
    // замечает ранение и подзывает к себе лишь при встрече.
    if(!q.left&&active&&near&&!q.signAt&&P.state!=='die'){
      const d=Math.abs(P.x-q.x);
      if(q.id===1?gunOn():q.id===3?d<55&&ATK[P.state]&&P.face*(q.x-P.x)>0:
          P.hp<maxHp()*.45&&d<68)q.signAt=G.ft;
    }
  }
  for(const f of s.guards)gaolPatrol(f,dt);
  gaolFalling(s,dt);
  gaolFlow(s,dt,active);
  const x=P.x;
  for(const q of s.cells)if(!q.left&&Math.abs(x-q.x)<64&&level(-q.h,60)&&active&&!q.said){
    const word=q.id===5&&P.hp<maxHp()*.45?'Прижми рану. Слышишь стук? За стеной ещё один живой.':q.call;
    q.said=true;northTell(q.name+' · «'+word+'»',4);
  }
}
