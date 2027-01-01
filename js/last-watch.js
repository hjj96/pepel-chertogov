'use strict';
/* Последняя смена. В первой ночи Кари и его товарищи уже носили эти
   шлемы, этот строй вставал перед длинным очагом. Здесь у каждого
   остался свой пост. Уступив место живому, стража уходит на покой. */
const NIGHTWATCH={
  ka:388,rope:1440,hook:1508,
  warning:'Над воеводой люстра. Канат у столба.',
  rail:[1741,1866,1936,2056,2180],
  order:[2,0,1],
  names:['Лейв','Кари','Асмунд'],
  marks:[950,1120,1434],
  seats:[769,810,852],
  words:['Слышишь? За треском балок ещё бьют смену. Под очагом, на щитах.',
    'Сначала Асмунд бил топором. Лейв отвечал копьём. Я последним, мечом.',
    'Да я всё здесь. Ты же обещал сменить меня к утру.']
};
function watchTable(b,x,y,seed){
  const w=91;
  hallTable(b,x,y,w,seed,{cloth:[17,64]});
  // Пустая столешница. От кубков остались светлые круги, один
  // глиняный кувшин ещё держится на краю и падает отдельно.
  b.d.fill(0,0,(y-25)*b.w);
  b.rect(x-31,y-25,12,1,FALL.wood[4]);
  b.rect(x+10,y-25,8,1,FALL.wood[3]);
  const R=rng(7310);
  for(let i=0;i<42;i++){
    const u=x+R.int(-22,19);
    for(let j=0;j<R.int(0,5);j++)b.set(u,y-10-j,FALL.wood[1]);
  }
  b.map(c=>hallCoal(c,.39));
}
function watchBench(b,x,y){
  const r=LASTHALL.soot;
  for(const d of [-14,12]){
    b.rect(x+d,y-9,5,9,r[0]);b.rect(x+d+1,y-8,3,7,r[3]);b.rect(x+d+3,y-8,1,7,r[5]);
  }
  b.rect(x-18,y-12,38,5,r[1]);b.rect(x-18,y-11,38,2,r[4]);b.rect(x-18,y-12,38,1,r[6]);
}
function watchNap(){
  const q=made0('ashStool',()=>{const b=new Buf(46,16);watchBench(b,22,14);return b.canvas();});
  return (X,Y)=>g.drawImage(q,X(NIGHTWATCH.ka)-22,Y(0)-14);
}
KIND.feast={w:92,h:25,lid:25,mat:'wood',g:'h',n:16,hp:2,art:watchTable};
{
  const t=LANDS.throne.tables;
  t.PLACES.push(['feast',495,{tag:'ashBoard',seed:4811}],['urn',527,{over:'ashBoard',loot:73}]);
  t.NPCS=[Object.assign(new Comrade(),{x:NIGHTWATCH.ka,stage:'sit',seat:watchNap(),name:'Кари',fade:.58,win:['Пора домой.']})];
}
const onLastWatch=(C,kind)=>class extends C{
  constructor(x,o){
    super(x,{dims:NORTH_ARM_SPAN[kind],...o});
    northSteel(this,kind);
    const grip=this.rigging;
    this.rigging=function(p){
      grip.call(this,p);
      if(this.dead||this.limpNow()||p.rot)return;
      if(kind==='soldier'&&this.state==='rise'){
        // Вставая из-за стола, нащупывает на груди чужую руну.
        const u=smooth((this.t-.66)/.19)*(1-smooth((this.t-.96)/.18));
        p.bx=lerp(p.bx,2,u);p.by=lerp(p.by,5,u);p.nod=lerp(p.nod,23,u);p.tw-=.52*u;
      }else if(kind==='bow'&&this.state==='idle'&&this.lostSight!=null){
        const t=G.ft-this.lostSight,u=smooth(t/.17)*(1-smooth((t-.35)/.31));
        p.nod+=27*u;p.wa+=13*u;p.hdx+=3*u;p.bx-=4*u;
      }else if(kind==='axe'&&['idle','alert','chase'].includes(this.state)){
        // На треск каната воевода вскидывает щит над головой.
        const q=northR().watch?.lamp;
        if(q?.s==='fall'&&!this.bareArm&&Math.abs(q.x-this.x)<100){
          const u=smooth(q.v/205);
          p.nod-=32*u;p.by=lerp(p.by,-13,u);p.bx=lerp(p.bx,6,u);p.sf=lerp(p.sf,.55,u);
        }
      }else if(this.salute!=null&&['wall','chase','idle'].includes(this.state)){
        const t=G.ft-this.salute,u=smooth(t/.14)*(1-smooth((t-.24)/.31));
        p.nod+=18*u;
        if(kind==='spear'){p.ax-=4*u;p.bx+=3*u;p.wa-=17*u;}
        if(kind==='berserk'){p.wa-=33*u;p.oa-=23*u;p.ax-=5*u;p.bx+=4*u;}
      }
    };
  }
  stand(p,...args){
    // У устойчивой позы есть второй, укороченный холст для ступней.
    // Руну берём только с полного силуэта, до повторного прохода.
    const chest=_mark;
    super.stand(p,...args);
    _mark=chest&&p.flip?[2*this.ox-chest[0],chest[1]]:chest;
  }
  dist(){return P.y>18?999:super.dist();}
  update(dt){
    if(this.dead){super.update(dt);return;}
    // Сверху не видят спустившегося за каменную стену. Пока
    // караул не сменили, у щитников один ритм шага и общий выпад.
    if(P.y>18&&!this.alt){
      if(this.aware&&['draw','chase','alert','loose'].includes(this.state)){
        if(kind==='bow'){this.lostSight=G.ft;foeFeels(this,'doubt',.66,5);}
        this.aware=false;this.set('idle');this.plan=[];this.cool=.73;
      }
      if(['idle','wall','sleep'].includes(this.state)){
        const d=this.home-this.x;
        this.vx=Math.abs(d)<4?0:Math.sign(d)*19;
        this.face=this.vx?Math.sign(d):-1;this.base(dt);return;
      }
    }
    if(this.state==='sleep'&&P.x<(this.home===429?417:506)){this.vx=0;this.base(dt);return;}
    if(this.waitFor&&this.state==='wall'&&P.x<this.waitFor){
      this.vx=0;this.face=-1;this.base(dt);return;
    }
    if(this.state==='idle'&&!this.sees()){
      this.vx=0;this.face=this.toP();this.base(dt);return;
    }
    this.waitFor=0;
    super.update(dt);
  }
  die(o){
    super.die(o);
    const s=northR();
    if(s.id!=='throne')return;
    const ghost=LOST[LOST.length-1];
    if(ghost)ghost.to=this.line??-1;
    if(this.line!=null){
      s.watch.dead[this.line]=true;
      // Следующий щит молча провожает руну павшего.
      const next=G.foes.find(f=>f.line!=null&&f.state==='wall'&&!f.dead&&Math.abs(f.x-this.x)<83);
      if(next){next.salute=G.ft;next.pokeT=Math.max(next.pokeT,.59);foeFeels(next,'sad',.54,5);}
    }
  }
};
const LastSword=onLastWatch(Thrall,'soldier'),LastPike=onLastWatch(ThrallPike,'spear'),
  LastBow=onLastWatch(ThrallBow,'bow'),LastThane=onLastWatch(ThrallHus,'axe'),LastAxe=onLastWatch(ThrallBer,'berserk');
function lastGuards(s){
  LOST.length=0;
  Object.assign(NPCS[0],{stage:'sit',st:0,talk:0,idx:-1,cd:0,bark:null,gone:false,anim:''});
  const v=s.watch={count:0,wait:0,kari:0,lit:0,dead:[],opened:false,strokes:[],tolls:[],echo:null,
    lamp:{x:NIGHTWATCH.hook,h:130,y:130,a:0,s:'hang',rope:NIGHTWATCH.rope}};
  // Двое по бокам стола. Целый строй со щитами. У провала
  // стоят лучник и меченый, над воеводой висит последняя люстра.
  const a=[
    new LastSword(429,{look:'mk1',sleep:true,hpMax:47,meek:true}),
    new LastSword(565,{look:'mk3',sleep:true,hpMax:57}),
    ...NIGHTWATCH.seats.map((x,i)=>new LastPike(x,{line:i,wall:true,waitFor:635,hpMax:41,poiseMax:11,noname:true})),
    new LastBow(1019,{sight:182,hpMax:44,noname:true}),
    new LastSword(1189,{look:'mk4',hpMax:51,sight:130}),
    new LastSword(1340,{look:'mk2',hpMax:49,sight:81}),
    new LastThane(1504,{hpMax:117,sight:60,title:'Воевода смены'}),
    new LastAxe(1939,{hpMax:107,sight:142,title:'Палач клятвы'})
  ];
  for(const f of a){
    f.souls=f instanceof LastThane||f instanceof LastAxe?460:165;
    f.lo=f.home>1700?1687:262;f.hi=f.home>1700?1999:1606;
    if(f.line!=null&&G.taken.watchRest){f.kneel(f.home);v.dead[f.line]=true;}
  }
  return a;
}
// Память караула. Пятый щит вешают на прежний крюк. Остальные
// продолжают отвечать на удар даже после окончания смены.
function watchToll(v,j,dir,note){
  const x=NIGHTWATCH.rail[j];
  v.tolls[j]={t:G.t,d:dir};
  if(note)snd(note,x,.81);
  lamp(x,-84,57,j===2?'#ffcd76':'#ffa849',.32);
  FX.sparks(x,-85,dir,4);
}
function watchAnswer(s){
  const v=s.watch,T=G.taken;
  if(v.echo)return;
  if(!T.watchRest||!northTaleDone('throne')){
    snd('chain',NIGHTWATCH.rail[2],.54);
    northTell(T.watchRest?'У крюка вырезан шлем. Такой же остался на скамье у старой двери.':
      'На пустом крюке три зарубки. Из-под досок доносится глухой стук.',4.5);
    return;
  }
  s.legendT=0;
  v.echo={t:0,mark:0,first:!T.watchEcho};
  if(!T.watchEcho){T.watchEcho=1;saveGame();}
}
function watchAnswerStep(v,dt){
  const a=v.echo;
  if(!a)return;
  a.t+=dt;
  const x=NIGHTWATCH.rail[2];
  if(a.mark<3&&a.t>=.07+.46*a.mark){
    const n=a.mark++;
    if(n===2){
      watchToll(v,2,-1,'markOff');
      FX.ring(x,-88,23,'#ffe68a',.56,.29);
    }else{
      watchToll(v,n,1,['wardB','foil'][n]);watchToll(v,4-n,-1);
    }
  }
  if(a.t>=2.06){
    v.echo=null;
    if(a.first&&Math.abs(P.x-x)<144)
      northTell('На ободе пятого щита знакомая вмятина. Ты стоял здесь в ту ночь.',5.3);
  }
}
function watchPledge(v){
  const x=NIGHTWATCH.rail[2];
  if(!northNear(x,0,24)||v.echo)return;
  if(G.foes.some(f=>!f.dead&&Math.abs(f.y)<45&&Math.abs(f.x-x)<100))return;
  return {x,s:G.taken.watchEcho?'Позвать караул':
    G.taken.watchRest&&northTaleDone('throne')?'Вспомнить свой пост':'Осмотреть пустой крюк',run:()=>watchAnswer(northR())};
}
function watchSmite(s,x0,x1,y0,y1){
  const v=s.watch,q=v.lamp;
  if(y1>-84&&y0<-6&&x0-4<=q.rope&&x1+4>=q.rope){
    if(q.s!=='hang')return 0;
    if(s.legend===NIGHTWATCH.warning)s.legendT=0;
    q.drift=(ASH_EAVES.loft-q.h)*Math.sin(swingOf(q));
    return cutRope(q);
  }
  if(y0<=-69&&y1>=-109&&!v.echo){
    for(let i=0;i<5;i++){
      if(i===2&&!G.taken.watchEcho)continue;
      const a=watchShieldAt(v,i);
      if(a.t<.26||x1<a.mx-17||x0>a.mx+17||y1<a.my-17||y0>a.my+17)continue;
      watchToll(v,i,P.x<a.mx?1:-1,'wardB');
      const axe=G.foes.find(f=>f instanceof LastAxe&&!f.dead&&Math.abs(f.x-a.mx)<112);
      if(axe&&['chase','idle'].includes(axe.state)&&!(G.ft-axe.salute<3)){
        axe.salute=G.ft;axe.cool=Math.max(axe.cool,.57);foeFeels(axe,'doubt',.54,5);
      }
      return 1;
    }
  }
  if(y0<LASTHALL.low-6&&y1>LASTHALL.low-63){
    const i=NIGHTWATCH.marks.findIndex(u=>x0-9<u&&u<x1+9);
    if(i>=0&&v.wait<=0&&!G.taken.watchRest){watchKnock(v,i);return 1;}
  }
  return 0;
}
function watchStep(s,dt){
  const v=s.watch,q=v.lamp,n=NPCS[0];
  v.wait-=dt;watchAnswerStep(v,dt);
  const near=Math.max(0,1-Math.abs(P.x-NIGHTWATCH.ka)/135);
  n.fade=(.39+.32*near+.05*Math.sin(s.time*3.1))*(G.taken.watchRest?.57:1);
  n.anim='';n.mum=Math.abs(P.x-n.x)<21||Math.abs(P.x-n.x)>168||n.talk<=0&&P.x>427;
  if(!v.opened&&P.y>67){v.opened=true;G.taken.watchFound=1;}
  if(q.s==='fall'){
    q.v+=1150*dt;q.y-=q.v*dt;q.a+=q.va*dt;
    if(q.y<=11){
      q.s='down';q.y=11;q.a=.055;q.t=0;
      snd('boom',q.x,.8);snd('clang',q.x);snd('chain',q.x);shake(7);freeze(.069);buzz('big');
      FX.dust(q.x,19,45,91);FX.sparks(q.x-29,-7,-1,18);FX.sparks(q.x+30,-8,1,22);
      FX.ring(q.x,-4,69,'#efca8f',.33,.23);lamp(q.x,-17,121,'#ee9b56',.44);
      for(const f of G.foes)if(!f.boss&&foeAlive(f)&&Math.abs(q.x-f.x)<54+f.r&&f.y>-51){
        const d=Math.sign(f.x-q.x)||1;
        f.hurt({dmg:185,poise:105,heavy:true,w:2.5,crit:true,dir:d});
        if(!f.dead){f.splinter?.(d);f.fell(d,83,66);}
      }
      if(Math.abs(q.x-P.x)<46&&Math.abs(P.y)<42)strikePlayer({dmg:19,x:q.x,stam:39,push:140,unblock:true,fell:true,cut:84});
      smite(q.x-48,q.x+48,-36,1,1,2,null,{foe:true,from:q.x});
    }
  }else if(q.s==='down'&&q.t<.55){
    q.t+=dt;
    q.a=q.t<.55?.055*Math.cos(q.t*38)*Math.exp(-q.t*7):0;
  }
  for(const a of LOST){
    a.t+=dt;
    if(a.t<.51){
      a.vx*=Math.exp(-3*dt);a.vy*=Math.exp(-3*dt);a.x+=a.vx*dt;a.y+=a.vy*dt;
    }else{
      const k=smooth((a.t-.5)/.65),x=a.to>=0?NIGHTWATCH.seats[a.to]:LASTHALL.seat;
      a.x+=clamp(x-a.x,-238*dt,238*dt)*k;
      a.y=lerp(a.y,a.to>=0?-13:-91-24*Math.sin(a.t*2+a.w),1-Math.exp(-dt*5*k));
      if(a.t>1&&(Math.abs(x-a.x)<6||a.t>4.5||Math.abs(a.x-P.x)>431))a.gone=true;
    }
    if(Math.random()<dt*22)part(a.x,a.y,rnd(-7,7),rnd(-16,3),.4,MARKV[pick([1,2,3])],{g:-8,floor:false,glow:true});
  }
  for(let i=LOST.length;i--;)if(LOST[i].gone)LOST.splice(i,1);
  if(v.honor){
    v.honor+=dt;
    if(v.honor>1.3)for(const f of G.foes)if(f.line!=null&&!f.dead&&f.state==='bow')f.fade=Math.max(.04,1-(v.honor-1.3)/1.8);
    if(v.honor>3.1){G.foes=G.foes.filter(f=>f.line==null||f.dead);v.honor=0;}
  }
  if(G.taken.watchRest&&!v.released){
    v.released=true;v.honor=.01;
    for(const f of G.foes)if(f.line!=null&&!f.dead){
      f.kneel(f.home);v.dead[f.line]=true;
      freeRune(f.x,f.y-26,{to:f.line});
    }
  }
  if(P.x>1330&&P.x<1430&&P.y<6&&q.s==='hang'&&!v.warn&&G.foes.some(f=>f instanceof LastThane&&!f.dead)){
    v.warn=true;northTell(NIGHTWATCH.warning,3.8);
  }
  if(s.legend===NIGHTWATCH.warning&&(P.x>1590||P.x<1200||P.y>16||q.s!=='hang'))s.legendT=0;
}
function watchPrompt(s){
  const v=s.watch,n=NPCS[0],T=G.taken;
  if(northNear(NIGHTWATCH.ka,0,27)){
    return {s:T.watchRest?'Проститься с Кари':'Слушать Кари',x:NIGHTWATCH.ka,run:()=>{
      if(T.watchRest&&T.ending)n.bark=({
        keep:'Я ещё посижу. Ты погрей ладони, Хранитель.',
        ash:'С крыши каплет. Что ж, брат, дожили до весны.',
        dawn:'Асмунд спорил, что до утра не простоим. Должен мне два медяка.'
      })[T.ending];
      else if(T.watchEcho)n.bark='Узнал свой? Лейв велел оставить тебе место. И вот, пригодилось.';
      else if(T.watchRest)n.bark=G.bossDead?'Как тихо. Я уж забыл, что так бывает.':'Теперь твоя смена, брат. В зале больше некому вставать.';
      else n.bark=NIGHTWATCH.words[v.kari++%NIGHTWATCH.words.length];
      n.talk=5.2;n.cd=7;
      if(!T.heardKari){T.heardKari=1;saveGame();}
      snd('glint',n.x,.41);lamp(n.x,-19,94,'#e0ad67',.34);
    }};
  }
  if(!T.watchRest)for(const [i,x] of NIGHTWATCH.marks.entries())if(northNear(x,-LASTHALL.low,26)){
    return {s:'Ударить в щит · '+NIGHTWATCH.names[i],x,run:()=>{if(v.wait<=0)watchKnock(v,i);}};
  }
  return watchPledge(v);
}
function watchKnock(v,i){
  const x=NIGHTWATCH.marks[i],y=LASTHALL.low-41,T=G.taken;
  v.wait=.29;v.strokes[i]=G.t;
  if(i!==NIGHTWATCH.order[v.count]){
    v.count=0;snd('no',x,.8);FX.ring(x,y,25,'#737486',.38,.21);
    northTell('Стук оборвался. Ножом вырезано «Топор ведёт, меч замыкает».');
    return;
  }
  v.count++;
  snd(['wardB','foil','markOff'][v.count-1],x,1.15);
  FX.ring(x,y,31,'#ffdea2',.52,.38);lamp(x,y,111,'#edb552',.43);
  if(v.count<3){northWhisper(x,NIGHTWATCH.names[i]+' · '+v.count+' / 3');return;}
  T.watchRest=1;v.count=3;
  const dawn=G.roam&&!BAG.arms.includes('dawn');
  if(dawn)gain('dawn');
  else T.ironOre=northOre()+2;
  northBanner('СМЕНА КАРАУЛА',2.4,'win');
  northTell('В очаге наверху снова теплится огонь. '+(dawn?'Кари вернул тебе Рассвет.':'В углях нашлись два куска руды.'),6.2);
  snd('runeLife',x,.64);saveGame();
}
