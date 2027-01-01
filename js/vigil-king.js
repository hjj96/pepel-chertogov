'use strict';
/* Тот самый человек из первой ночи. Унаследованы сочленения,
   каллиграфия, складки, кольцо, смена оружия и одиннадцать рун.
   Здесь нет ни похищения рун, ни спасительного сценария пролога. */
/* Оружие последнего караула. Обух поворачивается вместе с кистью,
   на верхней и боковой гранях остаётся место для фаски. */
function vigilMaul(b,H,a,scale,t){
  const c=Math.cos(a),s=Math.sin(a),C=KLIT;
  const point=(u,v)=>[H[0]+.5+c*u*scale-s*v,H[1]+.5+s*u*scale+c*v];
  const face=(P,i)=>b.poly(P.flatMap(([u,v])=>point(u,v)),C[i]);
  const edge=(P,i)=>b.path(P.flatMap(([u,v])=>point(u,v)),C[i]);
  const tilt=Math.sin(a+.45),dx=2.7+.9*tilt;
  face([[4,-1.7],[34,-1.7],[34,1.7],[4,1.7]],1);
  edge([[5,-.4],[34,-.4]],4);
  const x=6+(t*30)%22;
  edge([[x,-.4],[x+5,-.4]],5);
  // Брус с усечёнными углами и двумя светящимися обоймами.
  face([[32,-12],[35,-16],[52,-16],[56,-12],[56,12],[52,16],[35,16],[32,12]],0);
  face([[32,-12],[35,-16],[52,-16],[52-dx,-13],[35,-12]],4);
  face([[52,-16],[56,-12],[56,12],[52,16],[52-dx,12],[52-dx,-13]],2);
  face([[52-dx,-13],[52,-16],[56,-12],[56,-9],[52,-10]],5);
  face([[52-dx,-9],[56,-8],[56,8],[52-dx,10]],1);
  face([[32,-11],[35,-13],[52-dx,-13],[52-dx,12],[49,15],[35,15],[32,12]],2);
  face([[34,-9],[50-dx,-10],[50-dx,9],[34,11]],0);
  face([[35,-8],[49-dx,-8],[49-dx,9],[35,9]],1);
  for(const v of [-10.5,10.5]){
    edge([[32,v],[52-dx,v],[56,v-1]],4);
    edge([[33,v-1],[52-dx,v-1]],3);
    for(const u of [35,47])b.set(...point(u,v),C[5]);
  }
  edge([[34,-12],[34,11],[37,14],[49,14]],3);
  edge([[52-dx,-12],[52-dx,11]],4);
  edge([[39,-7],[39,8]],5);edge([[39,-6],[46,0],[39,6]],5);
  edge([[41,-2],[44,0],[41,2]],Math.sin(t*7)>.3?3:2);
  for(const u of [23,29]){
    face([[u-1,-2.5],[u+1,-2.5],[u+1,2.5],[u-1,2.5]],2);
    edge([[u,-2],[u,.5]],5);
  }
}
/* Зарубки на клинке и втулка копья принадлежат писалу. При повороте
   оружия свет переходит с одной грани на другую. Древко не перекрывает
   обмотку, на которую ложится вторая кисть. */
function vigilEdges(b,H,a,sc,arm){
  const c=Math.cos(a),s=Math.sin(a),C=KLIT,G=KG.gold;
  const point=(u,v)=>[H[0]+.5+c*sc*u-s*v,H[1]+.5+s*sc*u+c*v];
  const face=(P,col)=>b.poly(P.flatMap(([u,v])=>point(u,v)),col);
  const line=(P,col)=>b.path(P.flatMap(([u,v])=>point(u,v)),col);
  const light=c-.6*s>0;
  if(arm==='rksword'){
    face([[8,-2.5],[47,-2.5],[57,0],[11,.3]],C[light?4:2]);
    face([[8,2.4],[47,2.4],[57,0],[11,.3]],C[light?2:4]);
    line([[10,-2],[48,-2],[57,0]],C[light?5:3]);
    line([[10,2],[48,2],[57,0]],C[light?3:5]);
    line([[12,0],[42,0]],C[3]);
    for(let i=14;i<39;i+=7)line([[i,-1],[i+1,1],[i+3,-1]],C[1]);
    for(const d of [-1,1]){
      face([[4,2*d],[5,7*d],[9,9*d],[7,5*d],[8,d]],G[1]);
      line([[5,2*d],[6,6*d],[9,8*d]],G[d<0?5:3]);
    }
    face([[4,0],[7,-3],[10,0],[7,3]],G[4]);
    face([[5,0],[7,-2],[9,0],[7,2]],C[1]);
    b.set(...point(7,-.5),C[5]);
  }else if(arm==='rkspear'){
    face([[50,0],[55,-4],[71,0]],C[light?4:2]);
    face([[50,0],[55,4],[71,0]],C[light?2:4]);
    line([[51,0],[70,0]],C[5]);
    for(const u of [41,44,49])line([[u,-2],[u,2]],G[4]);
    line([[49,-2],[54,-4],[56,-3]],G[5]);
    line([[49,2],[54,4],[56,3]],G[2]);
    line([[-19,1],[4,1]],G[1]);
    for(let u=-19;u<0;u+=4)line([[u,-1],[u+1,1]],G[3]);
  }else if(arm==='rkbow'&&KGPOS.H2){
    // Центр дуги находится на три пикселя впереди сустава ладони.
    // Деревянная рукоять касается пальцев и перекрывает обе половины дуги.
    H=KGPOS.H2;
    face([[.4,-5],[4,-5],[4,5],[.4,5]],G[1]);
    line([[2,-5],[2,5]],G[3]);
    for(const v of [-5,5])line([[0,v],[4,v]],G[4]);
    b.set(...point(3,-2),C[5]);
  }
}
function vigilShoulder(b,x,y,k){
  const A=KG.gold;
  x-=.6*k;y+=1.2*k;
  // Три перьевые пластины перекрывают нижележащий ряд от шеи к локтю.
  for(let i=2;i>=0;i--){
    const u=x-.38*i,v=y+1.85*i,r=(4.8-.54*i)*k;
    b.ellipse(u,v,r,2.95,A[0]);
    b.ellipse(u,v-.44,r-.38,2.6,A[2]);
    b.ellipse(u+.8,v-1,r*.69,1.98,A[3]);
    b.line(u-r*.7,v-1,u+.6,v-2.2,A[i?3:5]);
    b.set(u+r*.58,v-1.6,A[4]);
  }
  b.ellipse(x-.8,y+1.1,2.9,3.2,A[1]);
  b.ellipse(x-.8,y+.7,2.25,2.65,A[4]);
  b.ellipse(x-.8,y+.7,1.55,2,KLIT[1]);
  b.set(x-1,y,KLIT[4]);
}
class VigilKing extends RuneKing{
  constructor(){
    const [life,r,,,,poiseMax,souls]=NORTH_DUELS.lordking;
    super(LASTHALL.seat-26,{face:1,saga:'lordking',r,poiseMax,souls,copies:[],
      hpMax:rn(life*(1+circleWeight()*.23)),fade:1,
      res:{fire:.76,ice:.82,storm:.77,venom:.49,blood:.89}});
    // У пролога свои доспехи. Не меняем общие LOOK и KGARMS.
    const fx=this.L.fx;
    this.L.fx={...fx,shoulder:vigilShoulder,blade(b,H,a,w,k,front,p){
      if(front&&KGPOS.arm==='rkmaul'&&KGPOS.g>.97){
        vigilMaul(b,H,a,w,KGPOS.t);
      }else{
        fx.blade(b,H,a,w,k,front,p);
        if(front&&KGPOS.g>.97&&w>.59)vigilEdges(b,H,a,w,KGPOS.arm);
      }
    }};
    this.ripples=0;this.witness=0;this.words=0;this.traces=[];this.replies=0;
    this.aid=false;this.known=!!G.met;
    KGSOCK.fill(1);
  }
  rouse(){
    // Караул можно сменить после появления Короля в зале.
    // Кари приходит на помощь один раз за попытку.
    this.aid=!this.saved&&!!G.taken.watchRest;
    this.aware=true;G.met=true;
    this.set('turn');AU.music(null);snd('kingHm',this.x,.92);
    this.say(this.known?'Ещё раз.':G.taken.crown?'На тебе осколок моего венца.':
      this.aid?'Даже мёртвые узнали твой шаг.':'Опять ты. Узнаю этот шаг.',{dur:this.known?1.2:2.6});
    saveGame();
  }
  // Приём игрока считается один раз. Подсматривает удар, затем
  // пишет его знак перед ответом. Писало можно выбить из руки.
  observe(){
    if(!G.inBoss||this.dead||P.state==='die')return;
    if(P.state===this.prevStroke&&this.prevT<=P.t){this.prevT=P.t;return;}
    this.prevStroke=P.state;this.prevT=P.t;
    const a=ATK[P.state],A=KRA;
    let q;
    if(P.state==='roll')q=['ice',A.stance,A.iai];
    else if(P.state==='block')q=['ward',A.ward];
    else if(P.state==='useBow'||P.state==='crossbow')q=['bow',A.bow];
    else if(P.state==='art')q=['road',A.wave];
    else if(a){
      if(a.thrust||BAG.arm==='spear'||BAG.arm==='staff')q=['spear',A.thrust,A.sweep];
      else if(a.heavy||a.big||P.state==='plunge')q=['maul',A.slam];
      else if(['moon','sun','dawn','scythe'].includes(BAG.arm))q=['road',A.wave];
      else q=['sword',A.cutA,A.cutB,A.cutC];
    }
    if(!q)return;
    const [k,...plan]=q;
    if(this.traces.length===4)this.traces.shift();
    this.traces.push({k,plan});this.witness++;
  }
  decide(d){
    if(this.phase>=2&&this.traces.length&&this.words>=2&&!(this.phase===3&&this.dawnT<=0)){
      const q=this.traces[this.traces.length-1];
      this.traces=[];this.words=0;this.replies++;
      this.lastK=q.k;this.write(q);this.wr.echo=true;
      const words={sword:'Узнаёшь свой замах?',spear:'Выпад за выпад.',maul:'Весь вес в удар.',bow:'Твоя стрела.',ice:'Знаю, куда уйдёшь.',ward:'Покажу твою защиту.',road:'Эту дугу я запомнил.'};
      this.say(words[q.k],{once:true,gap:5,dur:1.7});
      return;
    }
    super.decide(d);
  }
  spot(i=0){return [this.x+this.face*(23+i*3),this.y-45-i*24];}
  write(q){
    // Прежде чем писать, убирает прежнее оружие. Особенно заметно,
    // когда чужой знак следует сразу за собственным копьём.
    this.arm=null;this.gTo=this.g=this.linger=0;
    super.write(q);this.words++;this.wr.fixedInk=true;
    // Даже у последней черты есть время распознать форму.
    this.wr.T=Math.max(this.wr.T,[.76,.58,.46][this.phase-1]);
  }
  hurt(o){
    if(!G.inBoss||!this.aware)return 'immune';
    if(this.wr&&this.state==='write'&&!o.it&&o.blade)this.firm=0;
    return super.hurt(o);
  }
  breakRune(o){
    const w=this.wr;
    this.queue=null;this.fireAt=null;
    super.breakRune(o);this.firm=2.1;
    if(w.echo){
      // Кто перехватил собственный знак, получает силы на ответ.
      const [x,y]=this.spot();
      this.reclaimed={x,y,k:w.k,t:G.ft};
      P.st=Math.min(maxSt(),P.st+32);
      snd('gem3',P.x,.66);
    }
    this.lostSign=true;
    // От новой попытки король отходит, освобождая место для кувырка.
    this.awayT=G.t;
    this.returning=true;this.recoilT=.81;
  }
  fallen(){
    super.fallen();this.queue=null;this.fireAt=null;
    this.returning=true;
  }
  reset9(s){
    this.returning=false;this.stored=this.fireAt=null;
    super.reset9(s);
  }
  // Вершина броска. Угол совпадает с полётом. На низком экране
  // копьё в ракурсе, чтобы была видна светлая грань навершия.
  raiseSpear(p,t){
    const q=smooth((t-.61)/.08)*smooth((.89-t)/.17);
    p.hx=lerp(p.hx,4,q);p.ln=lerp(p.ln,1.6,q);
    p.ax=lerp(p.ax,10,q);p.ay=lerp(p.ay,-14.4,q);
    p.wa=lerp(p.wa,-82.5,q);
    p.wl*=1-.27*smooth((135-V.gy)/23)*smooth((t-.54)/.13)*smooth((.86-t)/.13);
  }
  skyward(){
    // Место выпуска не зависит от того, успел ли отрисоваться замах.
    const a=KRA.hail,t=a.cues[0][0],p=sample(a.anim,t);
    this.raiseSpear(p,t);
    const {H1,W,wa,wl}=rigOf(0,0,p,{...this.L,weapon:'rkspear'});
    super.skyward();
    const q=KFX.arr.at(-1);
    q.x=this.x+this.face*(H1[0]+Math.cos(wa)*W.len*wl);
    q.y=this.y+H1[1]+Math.sin(wa)*W.len*wl;
    q.scale=wl;
  }
  parried(){
    this.lostSign=false;
    super.parried();
  }
  rigging(p){
    if(this.state==='write'&&this.wr){
      // Руна всегда читается слева направо. Ход пера задаём в локальных
      // координатах от плеча, а не зеркалим вместе с фигурой короля.
      const [u,v]=krTip(this.wr.k,this.wr.u),[x,y]=this.spot();
      const tx=(x-this.x+10*u)*this.face,ty=y-this.y+10*v;
      p.tw=.92;p.ln+=3;p.ax=15;p.ay=-11;
      const {S1}=rigOf(0,0,p,this.L);
      const dx=tx-S1[0],dy=ty-S1[1],d=Math.hypot(dx,dy);
      const a=Math.atan2(dy,dx)+.58*(1-smooth((d-15)/15));
      p.wa=a/RAD;p.wl=1;p.gk=1;
      p.g1x=tx-WEAPON.rkpen.len*Math.cos(a);
      p.g1y=ty-WEAPON.rkpen.len*Math.sin(a);
      return;
    }
    // После сорванной руны провожает взглядом осколки, разжимает
    // пустую кисть, затем смотрит на рыцаря. Парирование встречает иначе.
    if(this.state==='recoil'){
      const t=this.t,k=smooth(t/.12)*(1-smooth((t-.41)/.36))*(G.calm?.6:1);
      const glance=this.lostSign&&t<.43;
      p.face=glance?'wow,0,1':t<.26?'doubt,0,0':'mad,0,0';
      p.nod+=k*(this.lostSign?18:-12);
      p.jaw=glance?.58*k:0;p.hdx+=k*(this.lostSign?1.2:-1);
      if(this.lostSign&&!this.arm){
        p.op2=k;p.bx=lerp(p.bx,11,k);p.by=lerp(p.by,3,k);
      }
    }
    if(this.state!=='atk')return;
    if(this.atk===KRA.hail){this.raiseSpear(p,this.t);return;}
    if(this.arm==='rksword'&&p.wa>0&&p.wa<180){
      // В нижней дуге меч идёт на зрителя. Сохраняем горизонтальный
      // путь острия и укорачиваем проекцию, пока кисть проходит над полом.
      const dy=Math.sin(p.wa*RAD)*KGARMS.rksword.len;
      if(dy>6){
        const {H1}=rigOf(0,0,p,this.L);
        const y=Math.max(2,-H1[1]-3.4);
        if(dy>y){
          const x=Math.cos(p.wa*RAD)*KGARMS.rksword.len;
          p.wa=Math.atan2(y,x)/RAD;
          p.wl=Math.hypot(x,y)/KGARMS.rksword.len;
        }
      }
    }
    if(this.atk===KRA.slam||this.atk===KRA.slam2||this.atk===KRA.lift){
      // Ставим молот всей пятой на плиту. Подхват начинается из той
      // же позы, в которой закончился первый удар связки.
      const q=this.atk===KRA.lift?smooth(1-this.t/.25):
        smooth((this.t-1.005)/.037)*smooth((1.94-this.t)/.26);
      p.gk=q;p.g1x=32;p.g1y=-16;
      p.wa=lerp(p.wa,0,q);
      return;
    }
    if(this.atk===KRA.pull){
      // Держит цепь перед грудью. Перехватывает меч после рывка.
      const q=smooth((this.t-.075)/.105)*smooth((.84-this.t)/.18);
      p.bx=lerp(p.bx,12,q);p.by=lerp(p.by,5,q);p.two*=1-q;
      return;
    }
    if(this.atk!==KRA.bow)return;
    /* Три спуска. Целится из той же точки, где возникает летящая стрела.
       В момент выстрела стрела с тетивы уже ушла. */
    const t=this.t,ready=smooth(t/.31)*smooth((2.82-t)/.51);
    const frames=ANIM.kgBow,n=t<frames[5][0]?0:t<frames[9][0]?1:2;
    const start=frames[4*n+1][0],full=frames[4*n+2][0],shot=KRA.bow.cues[2*n][0];
    p.draw=t<shot?easeOut(clamp((t-start)/(full-start),0,1)):0;
    p.arrow=p.draw>.02;
    const v=shot>2?430:372;
    const dx=Math.max(30,Math.abs(P.x+P.vx*.12-this.x-30*this.face));
    const slope=clamp((P.y-this.y+23)/dx,-120/v,150/v);
    const k=this.L.k;
    p.hy=lerp(p.hy,-1.2,ready);
    const [,,cx,cy]=spineOf(p,k,false,this.L.bone);
    p.wa=lerp(p.wa,Math.atan(slope)/RAD,ready);
    p.bx=lerp(p.bx,(15-cx)/k,ready);
    const at=x=>(-46.5+(x-29.5)*slope-cy)/k;
    p.ay=lerp(p.ay,at(cx+p.ax*k),ready);
    p.by=lerp(p.by,at(15),ready);
  }
  recoverSpace(){
    this.returning=false;
    // В угол не прыгает. Выход виден по шлейфу писала.
    const side=P.x-ARENA.x0>ARENA.x1-P.x?-1:1;
    this.ripples++;
    this.arm=null;this.gTo=0;this.g=0;this.linger=0;
    this.fireAt=null;this.queue=null;this.wr=null;
    const plan=this.ripples%2?[KRA.cutA,KRA.cutB]:[KRA.wave];
    if(this.phase>1&&this.ripples%3===0)plan.push(KRA.cutC);
    this.blink(P.x+side*(this.ripples%2?94:153),plan,.16);
  }
  guard(o){
    if(this.state==='idle'&&this.returning)return 'guard';
    return super.guard(o);
  }
  stung(){if(!this.dead&&!this.immune())super.stung();}
  fall(){
    if(this.dead)return 'none';
    this.dead=this.done9=this.paid=true;this.hp=0;this.plan=[];this.wr=this.stored=this.queue=this.fireAt=null;
    this.arm=null;this.g=this.gTo=this.vx=0;this.lift=0;this.set('beaten');this.eye=this.fade=1;
    this.g1=true;this.ringA=0;
    G.bossDead=true;G.mercy=0;G.taken.lastKing=G.taken['slain-lordking']=1;
    clearField();clearKing();KFX.fold=null;G.shots=[];DAWNS.length=0;
    G.slow=.75;shake(6);freeze(.19);snd('kingWord',this.x,1.12);AU.music(null);
    this.say(G.taken['tale-throne']?'Ты сдержал слово.':'Кто теперь разбудит солнце?',{dur:2.8});
    northCoin(rn(this.souls*MOD.embers));saveGame();
    return 'kill';
  }
  act(s,dt,d){
    if(s==='idle'&&this.returning&&P.state!=='die'){this.recoverSpace();return;}
    if(s==='turn'){
      super.act(s,dt,d);
      if(this.t>(this.known?.39:.94)){
        this.set('wake');
        if(this.known)this.t=1.92;
      }
      return;
    }
    if(s==='wake'){
      this.vx=0;
      const t=this.t;
      if(t>.4&&!this.g1){this.g1=true;snd('runeWrite',this.x);}
      for(let j=0;j<6;j++)if(this.cue===j&&t>.6+.21*j){
        this.cue++;if(!this.known)snd('gem'+(1+j%5),this.x,.53);
      }
      if(t>2.42&&this.cue===6){
        this.cue++;castPulse(this.x,this.y,162,{soft:true});
        AU.music('king1');shake(3);G.glare=Math.max(G.glare||0,.11);
      }
      if(t>3.01){
        this.cool=.24;this.set('idle');
        if(d>166)this.blink(P.x+Math.sign(this.x-P.x)*139,null,.3);
      }
      return;
    }
    if(s==='beaten'){
      this.vx=0;this.fade=1-smooth((this.t-2.3)/1.34);this.eye=1-smooth(this.t/1.2);
      if(this.t>1.46&&!this.gem){
        this.gem=1;snd('runeBreak',this.x,.92);krGlass(this.x,-45,18,95);
        for(let i=0;i<3;i++){KGSOCK[i]=0;signAt(['hp','str','st'][i],-19+19*i,-42-22*(i%2),{who:this,d:1.8,up:21});}
      }
      if(this.t>3.6&&!this.gone){
        this.gone=true;G.inBoss=false;KFX.k=null;
        snd('win');northBanner('КОРОЛЬ ПАЛ',3.3,'win');
        northTell('На резной спинке трона проступает последняя руна.',6.7);saveGame();
      }
      return;
    }
    super.act(s,dt,d);
  }
  update(dt){
    if(!this.aware)return;
    this.observe();super.update(dt);
    if(this.state!=='recoil')this.lostSign=false;
  }
}
function lastCrown(){
  resetKing();
  // Пролог всегда начнётся с пустого венца. Состояние дуэли
  // в зале существует только между двумя отдыхами у огня.
  NIGHT.tree=0;NIGHT.vio=0;NIGHT.dip=0;NIGHT.king=null;
  return new VigilKing();
}
function vigilStep(s,dt){
  fireVio.step(dt);fireWax.step(dt);stepSay(dt);
  if(!G.inBoss)return;
  const k=KFX.k;
  if(k?.aid&&!k.dead&&KFX.pil.length&&G.mode==='play'&&!G.god&&P.state!=='die'&&!(P.inv>0)){
    // Удачный кувырок бережёт помощь на следующий столп.
    // Та же открытая граница, что у удара в stepKFX.
    const danger=KFX.pil.find(p=>!p.hit&&p.t+dt>p.T&&p.t+dt<p.T+.22&&P.x>p.a-4&&P.x<p.z+4);
    if(danger){
      k.aid=false;k.saved=true;
      KFX.pil=KFX.pil.filter(p=>p!==danger);
      const x=(danger.a+danger.z)*.5;
      const d=P.x<ARENA.x0+48?1:P.x>ARENA.x1-48?-1:k.x<P.x?-1:1;
      s.watch.after={x,t:G.t,at:P.x+30*d,d};
      snd('wardB',x);FX.ring(x,-18,36,'#ffdea6',.4,.53);
      lamp(x,-32,102,'#eda152',.51);FX.text(x,-65,'Щит Кари',C.gold[2]);
    }
  }
  stepKFX(dt);
}
function vigilLance(q,SX,SY,w){
  const x=SX(q.x),y=SY(q.y);
  if(y<-110||x<-28||x>w+28)return;
  // Древко летит вместе с остриём и уходит за верхний край экрана.
  if(!q.light){
    const b=new Buf(106,16);
    kgLight(b,[31,7],0,'rkspear',1,G.ft,q.scale);
    q.light=b.canvas();
  }
  krHalo(x,y,28,.6,'#8a4cf0');
  g.save();g.translate(x,y);g.rotate(Math.atan2(q.vy,q.vx));
  g.drawImage(q.light,-31-rn(KGARMS.rkspear.len*q.scale),-7);
  g.restore();
}
// Списанный знак перетекает от меча к писалу. При срыве он
// складывается вновь и уходит обратно. Дуги следуют за рыцарем.
function vigilEcho(k,X,Y){
  const back=k.reclaimed,ink=k.state==='write'&&k.wr?.echo;
  if(!ink&&(!back||G.ft-back.t>=.62))return;
  const [x,y]=ink?k.spot():[back.x,back.y];
  const u=ink?k.wr.u:clamp((G.ft-back.t)/.62,0,1);
  const a=P.x+P.face*8,b=P.y-26;
  g.save();
  g.globalCompositeOperation='source-over';
  const end=ink?smooth(u/.86):1-smooth(u);
  g.globalAlpha=ink?smooth(u/.11)*(1-smooth((u-.56)/.42)):1-smooth((u-.65)/.35);
  for(let i=8;i>=0;i--){
    if(G.calm&&i%3)continue;
    const t=clamp(end+(ink?-1:1)*i*.048,0,1);
    const h=Math.sin(Math.PI*t)*Math.min(23,Math.abs(a-x)*.28);
    const px=X(lerp(a,x,t)),py=Y(lerp(b,y,t)-h);
    if(!i&&!ink)krPut(back.k,px,py,5,3,1);
    else northPixel(px,py,i?1:2,i%3?1:2,i%2?'#ffb83d':'#fff4c9');
  }
  g.restore();
}
function vigilAura(SX,SY,w){
  if(!G.inBoss)return;
  g.globalCompositeOperation='source-over';
  const k=KFX.k;
  if(k&&k.aware){k.halo(SX,SY);if(!k.dead)vigilEcho(k,SX,SY);}
  // Шаг боя уже пройден. Первое звено привязано к этой позе,
  // последнее по-прежнему летит до фактической точки попадания.
  const c=KFX.chain;
  if(c&&c.f===k&&c.s!=='fade'&&k.hand2){
    const x0=k.wx(k.hand2[0]),y=k.wy(k.hand2[1]);
    const end=c.s==='got'?P.x:c.x0+c.dir*c.len;
    KFX.chain={...c,x0,y,len:Math.max(0,(end-x0)*c.dir)};
  }
  const arrows=KFX.arr;
  try{
    if(arrows.some(q=>q.up)){
      for(const q of arrows)if(q.up)vigilLance(q,SX,SY,w);
      KFX.arr=arrows.filter(q=>!q.up);
    }
    drawKFX(SX,SY,w);
  }finally{KFX.arr=arrows;KFX.chain=c;}
  const a=northR()?.watch?.after;
  if(a&&G.t-a.t<1.1){
    const u=(G.t-a.t)/1.1;
    const x=a.at+a.d*7*Math.sin(u*Math.PI),y=-24-49*smooth(u);
    // Встаёт со стороны атаки. Рыцаря по-прежнему видно, в том
    // числе когда он бежит через место погашенного столпа.
    g.globalAlpha=.8*(1-smooth(u))*(.23+.77*smooth((Math.abs(P.x-x)-10)/16));
    g.drawImage(kariShield(true),SX(x)-17,SY(y)-17);
  }
  g.globalAlpha=1;g.globalCompositeOperation='lighter';
}
function vigilFloor(X,Y){
  if(!G.inBoss)return;
  kfxFloor(X,Y);kfxLights();
  for(const q of KFX.pil)if(q.t<q.T){
    const a=X(q.a),w=X(q.z)-a,u=q.t/q.T;
    g.globalAlpha=.41+.55*smooth(u);
    northPixel(a,Y(-3),w,2,'#986def');
    for(let i=0;i<w;i+=4)northPixel(a+i,Y(-5-rn(u*2)),1,3,'#dac6ff');
  }
  g.globalAlpha=1;
}
{
  const d=LANDS.throne;
  d.glare='#644899';d.glow=vigilAura;
  d.over=(w,h,dt)=>{sagaHud(w,h,dt);if(G.inBoss)drawSay(w);};
}
