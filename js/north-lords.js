'use strict';
/* Доли бойцов заданы отдельно от времени анимации. Длина окна щита
   остается одинаковой на телефоне и на большом экране. */
const NORTH_DUELS={
  /* жизнь, радиус, рост, досягаемость, скорость, стойка, угли, трофей */
  noon:[1980,11,44,74,76,128,1120,'scythe'],
  ferryman:[2000,52,65,112,43,122,1510,'bell'],
  spinner:[1020,30,68,85,68,95,1620,'fangs'],
  jailer:[1090,15,64,78,52,102,1710,'shield:tower'],
  siege:[1500,37,122,108,32,175,2160,'head:great'],
  cook:[1210,23,106,98,58,136,1880,'ladle'],
  skadi:[1120,12,49,59,103,91,2240,'feet:ice'],
  sol:[810,11,44,76,80,74,2380,'sun'],
  mani:[810,11,44,76,74,74,2380,'moon'],
  thunder:[1700,32,78,85,62,136,3200,'bolt'],
  surt:[2140,28,98,124,39,155,3600,'shield:ember'],
  lordking:[2080,13,56,86,87,126,5000,null]
};
const NORTH_LORD_MUSIC={noon:'jarl',ferryman:'nokk',spinner:'bjarki',jailer:'jarl',siege:'boss',cook:'brokk',skadi:'nokk',sol:'jarl',thunder:'boss',surt:'brokk',lordking:'fall'};
const NORTH_ORDER={
  noon:['swing','rush','cast','swing','leap'],
  ferryman:['rush','swing','cast','rush','shot'],
  spinner:['cast','swing','shot','leap','cast'],
  jailer:['shot','swing','rush','cast','swing'],
  siege:['shot','swing','cast','swing','shot'],
  cook:['shot','swing','leap','cast','rush'],
  skadi:['shot','rush','shot','cast','swing'],
  thunder:['cast','rush','shot','swing','leap'],
  surt:['swing','leap','cast','swing','shot'],
  lordking:['rush','swing','shot','cast','leap']
};
/* Сначала надо дважды увидеть одну и ту же защиту. В Логу ещё
   присматриваются дольше. Засчитываем по одному ответу на замах,
   сколько бы стрел ни было на тетиве. У башни и близнецов свой строй. */
const LORD_COUNTERS={
  spinner: (shield,d)=>shield&&d<160?'leap':'cast',
  jailer: (shield,d)=>shield||d<82?'leap':'cast',
  cook: (shield,d)=>d<92?'cast':shield||d<175?'leap':'shot',
  skadi: (shield,d)=>shield&&d<99?'leap':'cast',
  thunder: (shield,d)=>shield||d>149?'cast':'leap',
  surt: (shield,d)=>shield&&d>134?'shot':shield?'leap':'cast'
};
const northArenaX=(x,m=18)=>clamp(x,ARENA.x0+m,ARENA.x1-m);
/* У ворот оставляем место для носа ладьи и расставленных лап Пряхи. */
const FERRY_BANK=118;
const lordMargin=(id,m)=>id==='ferryman'?FERRY_BANK:id==='spinner'?78:m;
class SagaLord extends Champion{
  constructor(id,x){
    const [life,r,h,reach,speed,poiseMax,souls,loot]=NORTH_DUELS[id];
    super('north-'+id,x,null,{
      hpMax:rn(life*(1+circleWeight()*.23)),r,tall:h,mid:h*.52,reach,shade:r+5,speed,poiseMax,souls,loot,
      title:id==='sol'?'Соль':SAGA_TITLES[id],saga:id,voice:'growlB',eye:1,fade:1,action:'swing',anim:0,
      cd:.57,beat:0,towerFall:0,kneeling:false,ropeT:0,turnT:0,hopT:0,duelT:0,crossLeft:0,targetX:x,hot:0,
      copies:[],res:{fire:id==='surt'?0:id==='mani'?1.5:.94,ice:id==='surt'?1.35:id==='skadi'?.25:1,storm:id==='thunder'?.38:.86,venom:id==='ferryman'?0:.78,blood:.9}
    },[24,24,12,20]);
    this.dual=id==='sol'||id==='mani';
    this.eyeC=({surt:'#ffa548',sol:'#ffe782',spinner:'#ff5f5a',lordking:'#bdb8ff'})[id]||'#acddea';
    this.state='sleep';this.aware=false;
  }
  begin(s,d){
    this.intent=null;
    if(s==='wake'||s==='hurt'||s==='change'||s==='kneel'){
      this.noticed=null;
      if(s==='wake')this.listenAfter=0;
    }
    if(this.state==='recover'&&s==='move')this.consider();
    if(this.chainCast&&this.state==='wind'){
      if(s!=='attack')thunderOpen(this,this.chainCast,false);
      this.chainCast=null;
    }
    if(this.saga==='ferryman'&&s==='recover'){
      if(this.action==='rush'&&this.duelT-this.agroundAt<1.1)d+=.51;
      if(this.action==='cast'&&this.duelT-this.emptyBellAt<.5)d+=.54;
    }
    if(this.saga==='spinner'&&this.action==='cast'&&(s==='kneel'||s==='hurt'||s==='change'))silkLoose(this);
    if(this.state==='tide'){
      this.surf=false;
      if(this.callMark&&!this.callMark.done)northR().marks=northR().marks.filter(m=>m!==this.callMark);
      this.callMark=null;
    }
    if(this.state==='wake'&&s==='move')lordEntrance(this);
    if(s==='change')lordSpeak(this,this.dual?'loss':'change');
    if(s==='tide')lordSpeak(this,'tide');
    if(DUEL[this.saga]&&(s==='hurt'||s==='kneel'||s==='change'||s==='die'))duelBreak(this,s);
    this.set(s);this.dur=d;this.anim=0;if(s!=='move')this.vx=0;this.hit=false;
    if(this.warning){this.warning.t=.26;this.warning=null;}
    /* При попадании на взлёте кадр удара уже отменён, но падение ещё идёт. */
    this.dropping=this.lift<-.001&&(s==='kneel'||s==='hurt'||s==='die'||s==='change');
    if(!this.dropping)this.lift=0;
    if(this.dual){this.fly=s==='cross'||this.lift<-18;this.y=ground(this.x)+this.lift;}
  }
  rouse(){
    const again=G.met;
    G.met=true;const id=this.saga;
    northR().speech=null;
    for(const f of G.foes)if(f.saga&&!f.dead){
      f.aware=true;f.rematch=again;f.spoken=new Set();f.begin('wake',again?.64:1.55);f.cd=f.saga==='mani'?1.5:.38;
    }
    if(!again)northBanner(this.dual?'СОЛЬ И МАНИ':this.title.toUpperCase(),2.13);
    AU.music(DUEL[id]?.music||NORTH_LORD_MUSIC[id]||'boss');DUEL[id]?.wake?.(this,again);snd('rumble');saveGame();
    if(id==='skadi')huntWake(this);
    if(id==='thunder')thunderWake(this,again);
    if(this.dual)twinsWake();
  }
  summon(kind,dx,o={}){
    const x=northArenaX(this.x+dx);
    const f=sagaCall(kind,x,{lo:ARENA.x0+7,hi:ARENA.x1-9,minion:true,souls:0,noLoot:true,aware:true,sight:600,...o});
    if(kind==='bones')f.rise(this.x,o.lag??(dx>0?.27:.05),'bell');else f.set('chase');return f;
  }
  toll(){
    snd('hall',this.x);
    const heads=northR().bones.filter(q=>q.minion&&!q.broken);
    northRingBones(this.x,ARENA.x1-ARENA.x0,this.y,true);
    const crew=G.foes.filter(q=>q.minion&&!q.dead);
    if(this.phase===2){
      if(!heads.length&&!crew.length){
        // Тишина в ответ. Кормчий напрасно взмахнул колоколом.
        this.emptyBellAt=this.duelT;lordSpeak(this,'silence');
        snd('tapIron',this.x,.47);
        FX.dust(this.x+this.face*54,6,8,25,this.y);
      }
      return;
    }
    const round=this.rung||0;this.rung=round+1;
    const marks=[...heads,...crew,{x:P.x},{x:this.x}];
    const maxN=Math.min(2,5-heads.length-crew.length);
    let n=0;
    for(const step of [1,-1,2,-2,3,-3,4,-4]){
      if(n>=maxN)break;
      const dir=this.face*(round%2?-1:1)*Math.sign(step);
      const gap=rn(22*hash2(round,step,175))+60+Math.abs(step)*59;
      const x=northArenaX(this.x+dir*gap,36);
      if(marks.some(q=>Math.abs(q.x-x)<(q.x===this.x?76:56)))continue;
      this.summon('bones',x-this.x,{birth:(round+n)%3,lag:.035+.23*n+gap/1760});
      marks.push({x});n++;
    }
  }
  immune(){
    const changing=this.state==='change'&&!(this.saga==='thunder'&&this.landed);
    return this.dead||!G.inBoss||this.state==='sleep'||this.state==='wake'||this.state==='bank'||changing||this.state==='cross';
  }
  stunned(){return this.state==='kneel'&&!this.kneeling&&this.t>.13&&this.t<this.dur-.21;}
  hold(){if(this.stunned())this.dur=Math.max(this.dur,this.t+.86);}
  shownBar(){return G.inBoss&&this.state!=='wake'&&this.state!=='sleep'&&(!this.dead||this.t<1.6);}
  // Часы поединка останавливаются вместе с владыкой. Урон от тления
  // и повторный тик того же залпа не должны перезапускать реакцию.
  reactTo(feeling){
    if(this.dead||this.immune())return;
    const age=this.duelT-this.feltAt;
    if(age<.51&&this.feeling==='break')return;
    if(age<.32&&feeling!=='break'&&feeling!=='parried'){
      if(this.feeling==='parried'||this.feeling==='wound'||this.feeling===feeling)return;
      if(feeling==='miss'&&(this.feeling==='hit'||this.feeling==='block'))return;
    }
    this.feeling=feeling;this.feltAt=this.duelT;
    if(this.dual&&(feeling==='break'||feeling==='wound'||feeling==='parried')){
      const other=G.foes.find(v=>v!==this&&v.dual&&!v.dead);
      if(other){other.alarmAt=other.duelT;other.alarmX=this.x;}
    }
  }
  readDefence(result,beat){
    if(!LORD_COUNTERS[this.saga]||this.immune()||G.god||P.state==='die'||beat!==this.beat)return;
    const how=result==='block'&&['block','ward','poke','counter','parry'].includes(P.state)?'shield':
      result==='dodge'&&P.inv>0&&['roll','hop'].includes(P.state)?'roll':'';
    if(!how){
      if(['parry','hit','broken'].includes(result))this.noticed=null;
      return;
    }
    const last=this.noticed;
    if(last?.beat===beat||this.duelT<this.listenAfter)return;
    const again=last?.how===how&&this.duelT-last.at<6;
    this.noticed={beat,how,at:this.duelT,count:again?last.count+1:1};
  }
  consider(){
    const q=this.noticed;
    if(!q||this.duelT-q.at>2.6)return;
    const need=(this.saga==='spinner'||(this.saga==='jailer'&&this.phase===1))?3:2;
    if(q.count<need)return;
    this.intent=q.how;this.noticed=null;this.listenAfter=this.duelT+5.4;
    // Поднять голову и выдать замысел до начала настоящего замаха.
    this.cd=Math.max(this.cd,.43);
  }
  parried(){
    if(this.immune()||this.kneeling)return;
    if(this.saga==='noon'&&this.phase===2){
      this.sunAt=this.duelT-.22*(this.daylight||0);lordSpeak(this,'sun');
    }
    this.reactTo('parried');this.poise-=43;
    if(this.state==='tide')lordSpeak(this,'bite');
    if(this.saga==='skadi')lordSpeak(this,'parried');
    if(this.poise<=0)this.breakGuard();else {this.begin('hurt',.58);this.cd=.23;}
    FX.sparks(this.x,this.y-this.mid,1,7);
  }
  breakGuard(){
    this.reactTo('break');
    this.poise=this.poiseMax;this.cd=.28;this.begin('kneel',1.56);
    snd('stanceUp');freeze(.09);FX.text(this.x,this.y-this.tall-14,'Стойка сломана',C.gold[2]);
  }
  hurt(o){
    if(this.immune())return 'immune';
    const id=this.saga,armor=id==='siege';
    if(id==='surt'&&o.arm!=='winter'){
      if(G.ft>(this.told||0)){this.told=G.ft+7;FX.text(this.x,this.y-110,'Нужен Зимний клык',ELC.ice[3]);}
      return 'immune';
    }
    if(id==='surt')this.rimeUntil=Math.max(this.rimeUntil||0,G.ft+(o.rimeWave?1.1:.52));
    let dmg=o.dmg||0;
    if(armor){
      const onTop=this.kneeling&&this.deck&&P.x>=this.deck.x0-9&&P.x<=this.deck.x1+9&&P.y<this.y-53;
      dmg*=onTop?4.7:this.kneeling?.87:this.lashes>=2?.55:.21;
      if(onTop){FX.ring(this.x,this.y-61,22,'#fff2bb',.3);siegeCut(this);}
    }
    if(id==='thunder'&&this.phase===1&&o.heavy)dmg*=1.22;
    if(this.state==='kneel'&&!o.crit)dmg*=1.31;
    if(this.state==='recover'&&id==='lordking')dmg*=1.14;
    if(id==='cook'&&(this.state==='taste'||kettleBlind(this)))dmg*=1.38;
    const n=Math.max(1,rn(dmg));this.hp=Math.max(0,this.hp-n);
    this.flash=FLASH;this.lastDmg=(this.dmgT>G.t-1?this.lastDmg||0:0)+n;this.dmgT=G.t;
    if(this.hp<=0)return this.fall(o);
    if(o.crit||o.heavy||n>=this.hpMax*.025)this.reactTo('wound');
    if(this.hp<=this.hpMax*.5&&this.phase===1&&!this.dual&&!this.kneeling){this.nextPhase();return 'hit';}
    if(this.kneeling)return 'hit';
    const ruin=id==='lordking'&&this.state==='wind'&&this.anim<.79&&['cast','shot','leap'].includes(this.action);
    if(ruin||o.crit){this.begin('hurt',ruin?.93:.67);this.cd=.24;
      if(ruin){FX.sparks(this.x,this.y-50,-1,12);FX.text(this.x,this.y-75,'Руна разбита',C.gold[2]);}
    }else if(!armor&&this.state!=='kneel'){
      this.poise-=o.poise||0;if(this.poise<=0)this.breakGuard();
    }
    return 'hit';
  }
  nextPhase(){
    const id=this.saga;this.phase=2;this.hot=1;this.cd=.28;
    this.begin('change',id==='thunder'?1.48:1.12);this.poise=this.poiseMax;this.y=ground(this.x)+this.lift;
    FX.ring(this.x,this.y-this.mid,92,this.eyeC,.47);shake(3.2);snd('rumble');
    if(id==='thunder'){
      this.r=11;this.mid=21;this.tall=43;this.shade=13;this.reach=92;this.speed=88;
      // Имя уже есть у шкалы здоровья. Повторный титр перекрывал соскок.
      if(G.banner?.s===this.title.toUpperCase())G.banner=null;
    }
    if(id==='noon'){
      this.copies=[-1,1].map(side=>({saga:'noon',mirage:true,side,phase:2}));
      northBanner('ЗАТМЕНИЕ',1.55);
    }
    if(id==='surt')surtStart(this);
    if(id==='ferryman')this.toll();
    if(id==='jailer')this.summon('torch',-86);
    if(id==='skadi'&&this.hounds<this.litter){this.callIn=.81;snd('howl',this.x,.74);}
    if(id==='lordking')northBanner('КЛЯТВА ВО ПРАХЕ',1.74);
    DUEL[id]?.half?.(this);
  }
  fall(){
    if(this.dead)return 'kill';
    this.hp=0;this.dead=true;this.begin('die',1.83);this.paid=1;this.g1=true;this.copies.length=0;
    const survivor=this.dual&&G.foes.find(f=>f!==this&&f.dual&&!f.dead);
    if(survivor){
      twinsInherit(this,survivor);return 'kill';
    }
    G.bossDead=true;G.mercy=0;G.taken['slain-'+this.saga]=1;
    const s=northR();s.marks=[];s.bolts=[];s.snare=0;s.dark=0;s.bones=[];duelClear();DUEL[this.saga]?.end?.(this);
    for(const f of G.foes)if(!f.dead&&f!==this&&f.minion)f.gone=f.dead=true;
    clearField();G.shots=[];G.slow=.75;shake(6);freeze(.21);snd('hitBig');AU.music(null);
    this.victor=true;northCoin(rn(this.souls*MOD.embers));
    if(this.loot&&!owns(this.loot))gain(this.loot);
    if(this.dual)twinsVictory(this);
    if(this.saga==='lordking')G.taken.lastKing=1;
    if(this.saga==='siege')this.unseatTower();
    saveGame();return 'kill';
  }
  setTower(){
    if(this.deck)return;
    const q=SIEGE_POST,x=this.x+this.face*q.dx,h=q.h-this.y;
    this.deck={x0:x-q.half,x1:x+q.half,h,id:'north-deck'};
    this.stair={x:x+this.face*q.ladder,h0:-this.y,h1:h,id:'north-rope',k:'wood',r:19};
    LEDGES.push(this.deck);LADDERS.push(this.stair);
    this.kneeling=true;this.warned=false;this.towerCut=false;
    this.begin('kneel',6.4+(northR().force.has('silkRagna')?1.1:0));
    FX.dust(this.x,19,26,82);
    northBanner('НА БАШНЮ',1.4);snd('slam');shake(5);
  }
  unseatTower(){
    if(!this.deck)return;
    if(P.lad?.l===this.stair){
      if(P.state==='ladder'||P.state==='climb'){P.air=true;P.vy=1;pSet('jump');P.t=.3;}
      P.lad=null;
    }
    for(const [a,q] of [[LEDGES,this.deck],[LADDERS,this.stair]]){const i=a.indexOf(q);if(i>=0)a.splice(i,1);}
    this.deck=this.stair=null;this.kneeling=false;
  }
  towerStep(dt){return siegeTick(this,dt);}
  pick(){
    if(this.dual){twinsPick(this);return;}
    const id=this.saga,d=this.dist(),moves=NORTH_ORDER[id],hot=this.phase>=2;
    let key=moves[this.beat%moves.length];
    if(id==='lordking'&&this.beat%3===2){
      key=P.air?'leap':P.state==='charge'||P.state==='smash'?'rush':P.state==='block'?'leap':d>153?'shot':'swing';
    }
    if(id==='siege'){
      if(this.lashes>=2)key=d>168?'cast':this.beat%3===0?'leap':'swing';
      else if(d>155&&key==='swing')key='shot';
    }
    if(id==='cook'){
      this.scooped=false;
      if(key==='cast'&&d>102)key=d>218?'shot':'rush';
      if(key==='rush'&&d<93)key=this.beat%2?'swing':'cast';
      if(key==='shot'&&d<80)key='cast';
    }
    if(id==='skadi')key=huntMove(this,key,d);
    if(id==='thunder')key=thunderAction(this,key,d);
    if(id==='noon'){
      this.shifted=key==='cast';
      if(this.shifted){
        // Если за спиной стена, выходит из марева перед рыцарем.
        const back=northArenaX(P.x-P.face*54,25);
        this.x=Math.abs(back-P.x)<36?northArenaX(P.x+P.face*54,25):back;
        this.y=ground(this.x);this.face=this.toP();
        snd('swing',this.x);
        key='swing';
      }
    }
    if(this.intent&&d<228){
      const reply=LORD_COUNTERS[id](this.intent==='shield',d);
      // Не навязываем третий подряд одинаковый приём.
      if(reply!==this.action)key=reply;
    }
    if(key==='swing'&&this.dist()>this.reach+16)key=d>182?(id==='jailer'?'shot':'cast'):'rush';
    if(id==='ferryman'&&key==='rush'){
      const bank=this.toP()>0?ARENA.x1-this.x:this.x-ARENA.x0;
      if(d<48||bank<FERRY_BANK+54)key=d>this.reach+16?'shot':'swing';
      this.ramHit=false;
    }
    if(d>248&&key==='rush'&&id!=='ferryman')key='leap';
    this.action=key;this.beat++;
    this.face=this.toP();this.targetX=P.x;this.fromX=this.x;
    const speed=id==='lordking'?1.08:id==='surt'||id==='siege'?.85:1;
    const breath=({swing:.59,rush:.68,shot:.78,leap:.91,cast:1.03})[key];
    this.begin('wind',breath/speed*(hot?.87:1));
    this.unblock=(key==='leap'||id==='ferryman'&&key==='rush'||id==='cook'&&key==='cast'||
      id==='siege'&&(key==='swing'||key==='cast')||id==='surt'&&(key==='cast'||key==='shot'||this.beat%2===0));
    if(id==='spinner'&&key==='cast')northOmen('web',this.targetX,this.dur+.16,21,{dmg:23,src:this,eggs:hot});
    if(id==='thunder'&&key==='cast')thunderAim(this);
    if(id==='skadi')huntNock(this);
  }


  swingHit(dmg,reach=this.reach,o={}){
    const dx=(P.x-this.x)*this.face;
    if(dx<-(o.back||12)||dx>reach+8||Math.abs(P.y-ground(this.x))>this.tall+18){
      this.reactTo('miss');return 'none';
    }
    const kind=o.kind||({sol:'fire',mani:'ice',skadi:'ice',surt:'fire',thunder:'storm',spinner:'venom'})[this.saga];
    const hit=northDamage(kind,{src:this,x:this.x,dmg,stam:32,push:118,unblock:this.unblock,parry:true,cut:-19,...o});
    if(hit==='hit'&&this.saga==='cook'&&this.action==='cast'&&P.state!=='die'){
      kettleCatch(this);
    }
    return hit;
  }
  floorWave(kind,dmg,speed,d=this.face){
    northBolt(this,kind,this.x+d*16,ground(this.x)-6,d*speed,0,dmg,{low:true,unblock:true});
  }
  release(){
    if(this.dual){twinsRelease(this);return;}
    const a=this.action,id=this.saga,x=this.x,hot=this.phase>=2;
    const c=hot?1.13:1;
    const shot=(k,v,n,i=0)=>northAtP(this,k,v,n,i);
    if(a==='shot'){
      switch(id){
        case 'jailer':ironsCast(this,181,13);break;
        case 'siege':siegeShoot(this);break;
        case 'ferryman':this.floorWave('dark',18,198);break;
        case 'surt':surtFire(this,this.face,true);break;
        case 'cook':kettleRound(this);break;
        case 'skadi':huntArrow(this);return;
        case 'thunder':thunderShot(this);break;
        case 'lordking':shot('arrow',350,23);if(hot)shot('arrow',292,18,-41);break;
        case 'spinner':silkThrow(this,165,15);break;
        default:shot('fire',205,19);
      }
      snd('thrust',x);return;
    }
    if(a==='cast'){
      switch(id){
        case 'noon':this.floorWave('fire',20,195);break;
        case 'ferryman':this.toll();break;
        case 'jailer':ironsCast(this,204,12);if(hot)this.floorWave('blood',15,188);break;
        case 'skadi':huntRain(this);return;
        case 'spinner':if(hot)silkThrow(this,153,12);break;
        case 'thunder':if(hot)this.floorWave('storm',17,192);break;
        case 'siege':siegeStone(this);break;
        case 'cook':
          this.scoopX=P.x;
          if(P.y<this.y-29)this.reactTo('miss');
          else this.swingHit(14,94,{unblock:true,back:8,carry:true});
          break;
        case 'surt':surtCrown(this);break;
        case 'lordking':
          if(this.beat%2)for(const d of [-30,0,30])shot('fire',251,18,d);
          else this.floorWave('ice',23,234);break;
      }
      snd('glint',x);return;
    }
    if(id==='ferryman'&&a==='rush')return;
    const drop=a==='leap',bulk=['siege','cook','surt','thunder'].includes(id);
    const dmg=rn((bulk?25:id==='lordking'?24:id==='ferryman'||id==='jailer'?22:19)*c*(drop?1.15:1));
    this.swingHit(dmg,drop?this.reach+(id==='surt'?15:16):this.reach,{back:drop?(id==='surt'?18:46):id==='noon'?22:9,stam:bulk?44:32,fell:drop||bulk&&hot&&a==='rush'});
    if(drop||bulk){
      const v=northArenaX(x+this.face*(id==='surt'?(drop?139:124):drop?24:this.reach-18),0);
      FX.dust(v,16,30,85);shake(drop?3.8:2);kick(0,4);snd('slam',x,.81);
      if(id==='thunder'&&(drop||a==='rush'))thunderMist(this,drop?1:.52);
      if(id==='surt')surtStamp(this,drop);
      if(drop&&hot&&['lordking','thunder'].includes(id))for(const d of [-1,1])this.floorWave(id==='thunder'?'storm':'ice',18,142,d);
    }
    if(id==='noon'){
      const a=x+this.face*14,b=x+this.face*(this.reach+(drop?16:0));
      ryeMow(northR(),Math.min(a,b),Math.max(a,b),this.y-15,this.y,this.face,{foe:true});
    }
    if(id==='lordking'&&hot)lashKing(this);
  }
  travel(dt){
    if(this.dual){twinsTravel(this,dt);return;}
    const id=this.saga, a=this.action,u=this.anim, d=this.face;
    if(a==='rush'){
      const ship=id==='ferryman',stride=ship?295:id==='thunder'?165:id==='lordking'?154:126;
      const before=this.x;
      this.x=northArenaX(this.fromX+d*stride*smooth(u*(ship?1.06:2.2)),lordMargin(id,this.r+2));
      if(ship&&!this.rammed&&Math.abs(P.x-this.x)<this.r+14){
        this.rammed=true;
        const hit=this.swingHit(26,94,{low:true,unblock:true,back:68});
        this.ramHit=hit!=='none'&&hit!=='dodge';
      }
      if(ship&&!this.ramHit&&this.x!==before&&this.x===(d>0?ARENA.x1:ARENA.x0)-d*FERRY_BANK){
        // Ладья на мели. Стоящая корма уже не бьёт, даже если
        // рыцарь первым шагом после прыжка вернулся под борт.
        this.rammed=true;this.agroundAt=this.duelT;this.reactTo('miss');lordSpeak(this,'aground');
        const x=this.x+d*(FERRY_BANK-12);
        FX.stone(x,ground(x)-4,13,85);FX.dust(x,12,16,71);snd('slam',x,.74);shake(2.6);
      }
    }else if(a==='leap'){
      const k=clamp(u*3.35,0,1);
      const z=lerp(this.fromX,this.aimX,smooth(k));
      this.x=northArenaX(z,lordMargin(id,this.r+6));this.lift=-Math.sin(k*Math.PI)*(id==='siege'?24:59);
    }else if(a==='swing'&&u<.36)this.x=northArenaX(this.x+d*(this.dist()>this.reach*.5?103:15)*dt,lordMargin(id,this.r+7));
    this.y=ground(this.x)+this.lift;
  }
  decide(dt){
    if(this.dual){twinsDecide(this,dt);return;}
    const id=this.saga,d=this.dist(),v=this.speed*(this.phase>=2?1.09:1);
    this.face=this.toP();this.cd-=dt;
    this.lift=0;
    const bow=id==='skadi';
    const close=d<this.reach+46||d<268&&this.t>.4||this.t>1.22;
    if(id==='noon')this.vanish=NORTH_ORDER.noon[this.beat%NORTH_ORDER.noon.length]==='cast'
      ?smooth(this.t/.26)*(close?.94:.54):0;
    if(this.cd<=0&&close){
      this.pick();return;
    }
    const want=d>(bow?170:this.reach*.72)?1:bow&&d<94?-1:id==='lordking'&&d<53?-.52:0;
    this.vx=v*this.face*want;this.x=northArenaX(this.x+this.vx*dt,lordMargin(id,this.r+4));
    this.y=ground(this.x);
  }
  update(dt){
    if(this.state==='sleep')return;
    this.t+=dt;this.duelT+=dt;this.anim=clamp(this.t/(this.dur||1),0,1);
    this.barHp=lerp(this.barHp,this.hp,Math.min(1,dt*4));
    if(this.dropping){
      const dy=Math.min(-this.lift,dt*(105+4010*this.t));
      this.lift+=dy;this.y=ground(this.x)+this.lift;
      if(this.dual)this.fly=this.lift<-18;
      if(!this.lift)this.dropping=false;
    }
    if(this.dead){
      if(this.victor&&this.t>=1.47&&!this.announced){
        this.announced=true;G.inBoss=false;
        northBanner((this.dual?'СОЛЬ И МАНИ':SAGA_TITLES[this.saga].toUpperCase())+' · ПОБЕДА',3.3,'win');
        snd('win');AU.music(LAND.music);saveGame();
        if(this.saga==='lordking')northTell('У трона решится судьба Чертога.',7);
      }
      if(this.t>this.dur)this.gone=true;
      return;
    }
    if(!G.inBoss||P.state==='die')return;
    if(this.dual&&this.state==='cross')return; // Общие часы, даже если на одном из близнецов лёд
    if(this.saga==='siege'&&this.towerStep(dt))return;
    if(this.saga==='cook')kettleFeast(this);
    if(this.saga==='skadi')huntCall(this,dt);
    if(this.saga==='thunder'&&thunderWing(this))return;
    if(this.saga==='surt'&&surtChange(this))return;
    if(this.phase===1&&!this.dual&&this.hp<=this.hpMax*.5){this.nextPhase();return;}
    if(this.saga==='noon'&&this.phase===2){
      // Звон щита разгоняет марево. Следующий удар придётся читать у одной косы.
      const age=this.duelT-(this.sunAt??-4);
      this.daylight=smooth(age/.22)*(1-smooth((age-2.16)/.44));
      northR().dark=.778*(this.state==='change'?smooth((this.anim-.18)/.5):1-.78*this.daylight);
    }
    if(duelStep(this,dt))return;
    if(this.state==='move'){this.poise=Math.min(this.poiseMax,this.poise+dt*11);this.decide(dt);return;}
    if(this.state==='wind'){
      if(this.anim<.39&&(this.dual||this.action!=='cast')){this.face=this.toP();this.targetX=P.x;}
      if(this.saga==='skadi')huntAim(this);
      if(!this.g1&&this.anim>=.48){this.g1=true;
        if(this.saga==='noon'||this.saga==='ferryman'||this.saga==='spinner'){
          /* В самом рисунке уже есть блик на косе, клыке или нити. */
          snd(this.unblock?'glintRed':'glint',this.x);
        }else{
          if(this.dual)twinsGlint(this);
          else FX.glint(this.x+this.face*16,this.y-this.mid,this.unblock);
          this.warning=G.glints.at(-1);
        }
      }
      if(this.anim>=1){
        this.aimX=northArenaX(this.targetX-this.face*(this.r+18));
        this.fromX=this.x;this.rammed=false;
        this.begin('attack',this.dual?twinsDuration(this):this.saga==='ferryman'&&this.action==='rush'?1.1:this.action==='leap'?.78:.51);
        snd(this.unblock?'swing2':'swing',this.x);
      }
      return;
    }
    if(this.state==='attack'){
      this.travel(dt);
      const scoop=this.saga==='cook'&&this.action==='cast';
      if(!this.hit&&this.anim>=(scoop?.11:.295)){this.hit=true;this.release();if(this.state!=='attack')return;}
      if(this.anim>=1){this.y=ground(this.x);this.begin('recover',this.dual?twinsRecover(this):scoop&&this.scooped?1.31:this.action==='shot'?.28:this.phase>=2?.35:.51);}
      return;
    }
    if(this.anim>=1){
      if(this.state==='recover'){
        this.cd=this.saga==='lordking'?.18:this.dual?.58:.34;
        if(this.phase>=2)this.cd*=.76;
      }
      this.begin('move',1);this.y=ground(this.x);
    }
  }
}
function lashKing(f){
  const k=ATK[P.state];
  if(!k&&!P.might)return;
  if(P.might>.58||P.state==='smash'){
    northOmen('fire',P.x,.85,19,{dmg:17,src:f});
  }else if(P.air)f.floorWave('ice',15,193);
}
function northLordFront(X,Y,w){
  duelDraw('front',X,Y,w);
  const live=G.foes.filter(f=>f.saga&&!f.dead);
  for(const f of live){
    if(f.saga==='spinner')silkLoop(f,X,Y);
    if(f.saga==='noon')sagaLordArt.eclipse(f);
    if(f.saga==='siege')siegeEdge(f,X,Y);
  }
}

