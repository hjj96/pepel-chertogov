'use strict';
/* Дорога к Полуднице. Колосья, ржаной волк и косы читают одно поле.
   Номер среза совпадает в заднем и ближнем ряду, в том числе у склонов. */
const RYE_WELL=3040,RYE_BRAKE=1289;
const ryeLand=LANDS.harvest;
const RYE_FIRES=[4375,4384,4411,4496,4548,4778,4846,4852,4880,5085,5120,5248,5258,5275];
Object.assign(ryeLand,{softness:[1,1.42,1.25,1.06,1],soilDepth:16,cutPits:true});
KIND.sheaf={w:98,h:49,n:15,mat:'straw',hp:2,art:fieldBundle};
KIND.watchman={w:64,h:68,n:17,mat:'straw',hp:3,box:14,art:fieldWatcher};
for(const [k,...places] of [['watchman',2110,3270,5000],['wagon',842,3671],['sheaf',433,2225,4093]]){
  for(const x of places)ryeLand.tables.PLACES.push([k,x,{seed:x+709}]);
}
northDecks('harvest');
// С помоста видны и ось, и ход крыльев. За гарью до жниц — голая межа.
ryeLand.tables.FORE=ryeLand.tables.FORE.filter(([x,k])=>k!=='top'||x<5350&&Math.abs(x-1370)>164);
ryeLand.broke=p=>{
  if(p.k==='sheaf'){
    if(!G.taken.millGrain&&!G.taken.millFlour&&!G.taken.ryeBread){
      G.taken.millGrain=1;snd('got');northWhisper(p.x,'Зерно');
      northTell('Можно смолоть зерно. Рычага с земли не достать.',5);saveGame();
    }
  }
  if(p.k==='watchman'){
    if(p.x===2110&&!northTaleDone('harvest')){
      G.taken['track-harvest']=1;northTell('В соломе осталась шляпа. Расчисти тропу и загляни под неё.',5);
    }
    snd('caw',p.x);FX.dust(p.x,7,8,61);
  }
  if(p.id==='harvest-deck1'){
    // У основания тормоза та же опора и то же падение, что у сундука.
    const s=northR(),h=ledge(p.id).h;
    s.brakeDrop={x:RYE_BRAKE,h};
    (s.falling||(s.falling=[])).push({o:s.brakeDrop,y:-h,speed:0});
    if(!G.taken.millFlour)northTell('Рычаг мельницы упал. Теперь его можно достать с земли.');
  }
};
const ryeAngle=(l,q,t)=>l.id==='harvest'?(LAND.runtime?.millTurn??.51):t*q.v+(q.phase??.27);
const ryeBrakeHeight=s=>ledge('harvest-deck1')?.h||s.brakeDrop?.h||0;
// Вытоптанные места рядом с кладью и лестницами сохраняются
// и после обвала, когда сундук и мешки падают с помоста на землю.
const RYE_TRAIL=(()=>{
  const a=new Float32Array(NORTH.harvest.w).fill(1);
  function trail(x,r,k){
    for(let i=x-r-18;i<=x+r+18;i++){
      const edge=Math.abs(i-x)-r;
      const d=clamp((edge+(hash2(i,x,44)-.5)*7)/15,0,1);
      a[i]=Math.min(a[i],k+(1-k)*smooth(d));
    }
  }
  // Площадка вокруг скамьи должна читаться и в несжатом поле.
  trail(5360,45,.21);
  for(const q of ryeLand.tables.CHESTS)trail(q.x,20,.14);
  for(const q of ryeLand.tables.LADDERS)trail(q.x,11,.17);
  for(const [x] of NORTH.harvest.prizes)trail(x,10,.18);
  for(const [k,x,p] of ryeLand.tables.PLACES){
    if(k==='roadFence'){trail(x,18,.59);continue;}
    if(p.on||!['jar','barrel','amphora','tar','sack','watchman','wagon','sheaf'].includes(k))continue;
    trail(x,Math.ceil(KIND[k].w*.48),(k==='wagon'||k==='sheaf') ? .42 : .28);
  }
  return a;
})();
function ryeHeight(x) {
  if(x>=ARENA.x0&&x<=ARENA.x1)return .39+.1*Math.sin(x*.076)+.06*Math.sin(x*.23);
  if(x<272||x>FOGX-45||nearPit(x,9))return 0;
  if(LAND.fires.some(f=>Math.abs(f.x-x)<35))return 0;
  if(x>1197&&x<1618||Math.abs(x-RYE_WELL)<57)return .21;
  if(x>=4336&&x<5310){
    if(RYE_FIRES.some(v=>Math.abs(x-v)<10))return .08;
    const patch=Math.sin(x/44)*.37+Math.sin(x/15)*.27+Math.sin(x/23)*.27;
    if(patch<.11)return .11;
  }
  if(x>5510)return .41;
  return RYE_TRAIL[rn(x)]??1;
}
function ryeHidden(f) {
  if(f.dead||f.lift<-1||Math.abs(P.x-f.x)<43)return false;
  if(f.state!=='idle'&&f.state!=='chase'&&f.state!=='back'&&f.state!=='alert')return false;
  const s=northR();
  return ryeHeight(f.x)>.95&&![-8,0,8].some(k=>s.grain.has(Math.floor((f.x+k)/4)));
}
function ryeMow(s,x0,x1,y0,y1,dir,o) {
  if(y1<ground((x0+x1)/2)-36||o.soft)return;
  const burn=o.blast||o.burns||!o.foe&&(P.burn>0||BAG.arm==='brand'||BAG.arm==='sun'||northBless()==='fire');
  let n=0;
  for(let i=Math.floor((x0-(burn?16:0))/4);i<=Math.ceil((x1+(burn?16:0))/4);i++){
    const x=i*4;
    if(s.grain.has(i)||!ryeHeight(x)||y0>ground(x)+6)continue;
    s.grain.add(i);n++;
    if(i%2===0)part(x,ground(x)-(x>=ARENA.x0?7:16),dir*rnd(22,79),rnd(-77,0),rnd(.51,1.05),burn?pick(C.ember):hex('#dab064'),{g:181});
    if(burn)(s.flare||(s.flare=[])).push({x,t:0});
  }
  if(n>1&&s.time>(s.sliceT??0)){
    s.sliceT=s.time+.26;snd('straw',(x0+x1)/2,.33);
  }
}
function northWheat(X,Y,w,front) {
  const s=northR(),start=Math.max(269,rn(G.cam.x-w*.55)-32),last=Math.min(ARENA.x1+1,rn(G.cam.x+w*.55)+32);
  const K=front?['#40290f','#5e3b18','#8b5a21','#ae772c','#d49b3f','#f3c35b']:['#382317','#543416','#68461e','#8d672a','#af7932','#bb903f'];
  const soot=['#392019','#482915','#55301b','#774326','#92502d','#c07837'];
  const moving=G.foes.filter(f=>f.rye&&!f.dead&&f.x>start-36&&f.x<last+36&&Math.abs(f.lift)<4);
  for(let i=rn(start/2);i<last/2;i++){
    const x=i*2+(front?1:0), mass=ryeHeight(x);if(!mass)continue;
    const h=hash2(i,76,front?22:47),z=X(x),y=Y(ground(x)),cut=s.grain.has(Math.floor(x/4));
    let approach=clamp(1-Math.abs(x-P.x)/26,0,1);
    if(Math.abs(P.y-ground(x))>30)approach=0;
    const slip=moving.find(f=>Math.abs(f.x-x)<32);
    const lift=slip?(32-Math.abs(x-slip.x))*.36:0;
    const H=(front?14:20)+h*8-approach*6+lift+1.6*Math.sin(x/36);
    const high=cut?2+rn(h*3):rn(H*mass), k=mass<.2?soot:K;
    const wave=slip?rn(slip.vx*.052+Math.sin(slip.x*.07+x*.1-G.t*5)*lift*.33):0;
    const a=z+rn((Math.sin(x*.042+G.ft*2.7)+1.2)*1.6*mass)+rn(approach*P.vx*.028)+wave;
    const j=y-high;
    if(x>=ARENA.x0&&!cut){
      northLine(z,y,a,j,k[i%3+1]);
      if(!front&&h>.4){
        northPixel(a,j-3,1,5,k[i%2+4]);
        northPixel(a-1,j,3,2,k[i%3+2]);
      }
    }else if(!cut&&mass>.5){
      northLine(z,y,a,j,k[i%3+1]);northLine(z,y-6,z-3,y-12,k[1+i%3]);
      northPixel(a-1,j,3,6,k[i%3+2]);northPixel(a,j-2,1,7,k[i%2+4]);
      for(let d=0;d<3;d++)northPixel(a+(d%2?-1:1),j+d*2,1,1,k[5]);
    }else northPixel(z,j,1,high,k[2]);
  }
  if(!front)return;
  for(const f of moving)if(ryeHidden(f)&&f.aware){
    const u=X(f.x),v=Y(ground(f.x));
    for(let i=0;i<5;i++){
      const a=(G.t*1.6+i*.21)%1;
      northPixel(u+f.face*(8-25*a),v-26-rn(16*Math.sin(a*3.1)),2,1,i%2?K[4]:K[5]);
    }
  }
  if(s.mouse>0){
    const age=2.1-s.mouse,u=2110+rn(age*59),phase=Math.abs(Math.sin(age*12));
    const a=X(u),v=Y(ground(u))-rn((age<.4?16:6)*phase),r='#2a1716';
    // Мышонок выныривает из соломы и скрывается в снопе в последнем прыжке.
    northLine(a-3,v-3,a-10,v-4-rn(phase*3),'#592f20',2);
    northLine(a-3,v-3,a-10,v-4-rn(phase*3),'#efae8b');
    northPixel(a-5,v-7,12,7,r);northPixel(a-3,v-8,8,7,'#ad9280');
    northPixel(a-4,v-6,9,4,'#c4ab93');northPixel(a-2,v-3,8,1,'#eee0c2');
    northPixel(a+6,v-4,2,1,'#dd8e78');northPixel(a+3,v-6,1,2,r);
    northPixel(a-2,v-10,4,4,r);northPixel(a-1,v-9,2,2,'#eeaa94');
    northPixel(a-5,v-2,2,2,r);northPixel(a+2,v-2,2,2,r);
  }
  // Рожь горит язычками разного роста: каждый занимается и гаснет в свой срок.
  for(const i of s.flare||[]){
    const h=hash2(i.x,5,9);
    if(h<.44||X(i.x)<-20||X(i.x)>w+20)continue;
    const t=i.t-h*.2,k=(.26+.9*(h-.44))*smooth(t/.16)*(1-smooth((t-.42)/.36));
    if(k>.06)fireSm.put(X(i.x),Y(ground(i.x))+3,i.x,k);
  }
}
/* У рукояти косы нет щита. Один низкий взмах вместо уколов копейщика.
   Сосед вступает на следующую долю песни, оставляя время для прыжка. */
const RYE_SWING={anim:'reMow',from:.676,to:.898,glint:.39,reach:66,low:true,dmg:17,stam:22,push:98,
  dash:[.54,.8,70],near:23,cut:14,smear:{t0:.53,t1:.9}};
// Девять ракурсов одной косы. Лезвие оборачивается вокруг древка,
// сохраняя три пикселя толщины у обеих рук даже при виде с торца.
const RYE_BLADES=Array.from({length:9},(_,i)=>{
  const w=WEAPON.scythe;
  if(i===8)return w;
  const b=new Buf(w.b.w,w.b.h),py=i<4?b.h-w.py:w.py,k=Math.abs(i-4)/4;
  for(let y=0;y<b.h;y++){
    const v=y+.5-w.py,d=lerp(clamp(v,-1,1),v,k);
    const r=rn(py-.5+(i<4?-d:d));
    for(let x=0;x<b.w;x++)b.set(x,r,w.b.get(x,y));
  }
  return {...w,b,py};
});
function ryeBlade(p){
  if(!p)return WEAPON.scythe;
  const c=p.turnEdge??(-3.3*Math.cos((p.wa+(p.rot||0))*RAD));
  return RYE_BLADES[4+rn(4*clamp(c,-1,1))];
}
class RyeReaper extends Wild{
  constructor(x,o){
    super('reaper',x,'reaper',{hpMax:51,souls:46,sight:151,speed:32,alertT:.32,poiseMax:13,
      steps:{sa:.94,sb:.83,sway:.65,lift:3.3},dims:[166,124,84,100],high:72,...o});
    this.reaper=true;this.title='Косец';this.face=-1;
    this.L={...LOOK.reaper,fx:{...LOOK.reaper.fx,tool:ryeBlade}};
  }
  own(){return 'l';}
  stance(){return sample('reIdle',G.t+this.home*.001,true);}
  trim(p,state){
    if(state!=='atk'||this.atk!==RYE_SWING){
      // При падении плечи поворачиваются дальше, чем опёршаяся коса.
      if(p.rot){
        const a=(p.wa+p.rot)*RAD;
        if(Math.sin(a)>0)p.wa=lerpAng(p.wa,(Math.cos(a)<0?180:0)-p.rot,1);
      }
      return;
    }
    // К первому касанию коса уже у ног рыцаря. В середине дуги
    // древко смотрит в камеру, локти приподнимаются над склоном.
    const u=smooth((this.t-.468)/.224)*(1-smooth((this.t-1.11)/.34));
    if(this.lostBeat===this.swept&&this.swept){
      const t=this.t-RYE_SWING.to;
      p.nod-=25*smooth(t/.12)*(1-smooth((t-.24)/.28));
    }
    p.turnEdge=Math.cos(u*Math.PI);
    p.wa=lerp(166,12,u);
    const [,,cx]=spineOf(p,1,false);
    const x=cx+p.ax+WEAPON.scythe.len*Math.cos(p.wa*RAD);
    p.ay+=clamp(this.floor(this.x+this.face*x)-this.y,-7,2)-.8-4*Math.sin(u*Math.PI);
    p.flat=clamp((1-.18/Math.sin(RAD*p.wa))/.74,0,1);
  }
  update(dt){
    this.base(dt);
    if(this.dead||this.limp(dt))return;
    if(this.state==='idle'&&!this.aware){
      if(this.sees()){this.wake();return;}
      this.face=-1;this.vx=-Math.cos(northR().time*1.14)*14;
      return;
    }
    if(this.quiet())return;
    if(this.state==='atk'){
      this.attackTick(this.atk);
      if(this.state!=='atk')return;
      // Если над лезвием мелькнули пятки, косец теряет долю песни.
      const a=this.atk,dx=(P.x-this.x)*this.face;
      if(this.t>=a.from&&this.t<=a.to&&P.air&&P.hopped&&dx>-8&&dx<a.reach+5)this.hop=this.swept;
      if(this.t>a.to&&!this.done&&this.hop===this.swept&&this.lostBeat!==this.swept){
        if(this.lostBeat)northMutter(this,'rye-hop','Опять мимо…');
        this.lostBeat=this.swept;this.silentUntil=northR().time+.78;
        foeFeels(this,'wow',.55,6);
      }
      if(this.over(.81))this.rest(this.lostBeat===this.swept?1:.64,1.05);
    }else if(this.state==='chase'){
      const d=this.dist(),k=token(this)&&!this.far(),s=northR();
      this.keep(k?24:48,k?51:78,.53);
      if(k&&d<68&&this.cool<=0&&P.state!=='downed'&&s.time>=(s.swingT??0)){
        s.swingT=s.time+.53;this.begin(RYE_SWING);
      }
    }
  }
}

/* Гул трёх голосов. Интервалы в квинту, попевки приходятся на шаг.
   Дальний косец не создаёт звука, шаг соседей слышен через рожь. */
const RYE_CHANT=[38,41,43,38,38,36,33,null];
function ryeChoir(group,beat) {
  const v=RYE_CHANT[beat%8];
  if(v==null||!AU.on||!AU.ctx||AU.ctx.state!=='running')return;
  for(let i=0;i<Math.min(3,group.length);i++){
    const f=group[i],note=M(v+[0,7,12][i]),vol=clamp(1.05-f.dist()/260,0,.91);
    if(vol<.1)continue;
    const pan=clamp((f.x-P.x)/215,-.65,.65);
    const at=AU.ctx.currentTime+i*.044, d=beat%4===3?.89:.49;
    for(const [part,k] of [[1,.13],[2,.053],[4,.027],[5,.021],[8,.009]]){
      const hz=note*part*(i===0?1:i===1?1.004:.995);
      AU.o({at,w:part===1?'triangle':'sine',f:hz*.967,f2:hz,ft:.127,a:.094,d,v:k*vol,
        trem:4.7+i*.22,bus:AU.mus,pan,echo:.14});
    }
  }
}
function ryePrompt(s) {
  const T=G.taken;
  if(!s.brakeDrop?.h&&northNear(RYE_BRAKE,ryeBrakeHeight(s),18)){
    return {x:RYE_BRAKE,s:T.millGrain&&!T.millFlour?'Смолоть зерно':s.brake?'Отпустить тормоз':'Остановить крылья',run:()=>{
      if(T.millGrain&&!T.millFlour){
        T.millFlour=1;T.millGrain=0;s.milling=2.3;s.brake=false;
        snd('rumble',1370,.66);northWhisper(RYE_BRAKE,'Ржаная мука');
        northTell('На мешке вышит колодец. Не хватает воды.',4.5);saveGame();
      }else{
        s.brake=!s.brake;snd('creak',1370);snd('knock',RYE_BRAKE);
        northTell(s.brake?'За ржаными снопами слышен топот лап.':T.millFlour?'Крылья подхватывают ветер.':'Жернова крутятся вхолостую. Разбей снопы у перепутья.');
      }
    }};
  }
  if(northNear(RYE_WELL,0,24)&&!(s.winding>0)){
    return {x:RYE_WELL,s:s.bucket?'Зачерпнуть воды':'Поднять ведро',run:()=>{
      s.dip=s.bucket;s.winding=s.dip?.31:1.55;snd('chain',RYE_WELL);s.bucket=false;
      northTell('За скрипом ворота слышно, как кто-то подпевает косцам.',2.6);
    }};
  }
  return null;
}
function ryeStep(s,dt,active) {
  const T=G.taken,near=Math.abs(P.x-1370)<236;
  s.lever=clamp((s.lever||0)+(s.brake?1:-1)*dt*5,0,1);
  s.turnSpeed=lerp(s.turnSpeed??.22,s.brake?0:s.milling>0?1.36:.23,Math.min(1,dt*2.7));
  s.millTurn=(s.millTurn??.51)+dt*s.turnSpeed;
  if(s.milling>0){
    s.milling-=dt;
    if(near&&Math.random()<dt*14)part(1373,-38,rnd(-23,12),rnd(-61,-28),.93,hex('#f6ddaf'),{g:124});
  }
  if(s.winding>0&&(s.winding-=dt)<=0){
    s.bucket=true;snd('splash',RYE_WELL,.67);
    if(Math.abs(P.x-RYE_WELL)<65){
      P.burn=P.singe=0;healEl(P,'fire');
      P.hp=P.chip=Math.min(maxHp(),P.hp+rn(maxHp()*.18));
      if(T.millFlour&&!T.ryeBread){
        T.ryeBread=1;T.millFlour=0;gain('cake',3);
        northWhisper(RYE_WELL,'Лепёшки × 3');snd('got');
        northTell('На горячих камнях тесто подрумянилось вмиг.',6);
        saveGame();
      }else northTell(T.ryeBread?'Студёная вода. На дне спит чья-то тень.':'Снизу доносится шёпот. «Ты принёс муку?»',4);
    }
  }
  const beat=Math.floor(s.time/.715);
  if(s.beat!==beat&&active){
    s.beat=beat;
    const group=G.foes.filter(f=>f.reaper&&!f.dead&&f.dist()<251&&!f.limpNow()&&!(f.silentUntil>s.time));
    if(group.length)ryeChoir(group,beat);
  }
  if(s.flare?.length)s.flare=s.flare.filter(o=>(o.t+=dt)<1);
}
function ryeWell(b,x,y){
  // Ворот проходит сквозь обе стойки. Единственная рукоять
  // смотрит вниз, её ход свободен и под низким свесом.
  const r=HOLM.char,f=HUE.iron;
  // Невысокая крыша на чурбаках. За парой наклонных стропил
  // видны торцы тесин, под свесом остаётся ход для ручки ворота.
  for(let i=-42;i<=42;i++){
    const t=rn(76-Math.abs(i)*26/42);
    for(let j=53;j<=t;j++){
      const k=(i+44)%7;
      b.set(x+i,y-j,r[k===0?1:k===1?4:i<0?2:3]);
    }
    b.rect(x+i,y-t-7,1,7,r[0]);
    b.rect(x+i,y-t-6,1,4,r[i<0?3:4]);b.set(x+i,y-t-6,HOLM.rim);
  }
  joist(b,x-38,x+39,y-57,6,1874,{r});
  for(const d of [-1,1]){
    const u=x+d*25;
    // Подпятник стропила не даёт тонкому краю столба выйти за скат.
    brace(b,u,y-48,x+10*d,y-69,4,1864+d,{k:-1});
    stanchion(b,u,y,y-60,7,1861+d);
    b.rect(u-5,y-59,11,7,r[1]);b.rect(u-4,y-58,9,5,r[3]);
    b.rect(u-5,y-54,11,1,r[5]);b.rect(u-4,y-52,9,2,r[1]);
    brace(b,x,y-76,x+42*d,y-50,7,1868+d,{k:d<0?-1:0});
    b.line(x,y-80,x+42*d,y-54,d>0?HOLM.rim:r[5]);
    b.rect(u-1,y-59,3,3,f[1]);b.set(u,y-58,f[5]);
  }
  for(const d of [-1,1]){
    const u=x+25*d;
    b.rect(u-6,y-54,13,4,r[0]);b.rect(u-5,y-54,11,2,r[4]);
    b.rect(u-4,y-61,9,8,r[1]);b.rect(u-3,y-61,7,6,r[4]);
    b.rect(u-2,y-60,5,4,f[2]);b.set(u,y-59,f[6]);
    brace(b,x+17*d,y-55,x,y-74,4,1831+d,{r});
  }
  b.ellipse(x,y-63,7,7,r[0]);b.ellipse(x,y-63,6,6,r[3]);runeStroke(b,x,y-63,8,4,HOLM.rim);
  // Два ряда снопов поверх досок, стянутых в коньке. У края
  // солома не должна скрывать шипы стоек и задевать ручку колодца.
  const hay=ramp('#271c1b #45291c #694322 #91592d #b67a38 #da9d4c #f7c874');
  for(let i=-45;i<=45;i++){
    const u=x+i,top=y-87+rn(Math.abs(i)*.62),k=rn(5*vnoise(u/3,8,1862));
    b.rect(u,top,1,11+k,hay[0]);
    for(let j=1;j<=2;j++){
      const v=top+6*(2-j);
      b.rect(u,v+1,1,4+k,hay[2+(i>0)+(k%2)]);
      b.rect(u,v+1,1,2+(k%3),hay[3+(i>0)+(k%2)]);
      if(j===2)b.set(u,v+1,hay[i>0?6:5]);
    }
  }
  for(const d of [-1,1])for(const a of [14,36]){
    const u=x+d*a,v=y-87+rn(.62*a);
    b.line(u,v,u+3*d,v+13,r[1],3);b.line(u,v,u+3*d,v+11,hay[5]);
  }
  b.rect(x-5,y-88,11,12,r[1]);b.rect(x-4,y-87,9,9,r[4]);
  b.rect(x-4,y-88,9,1,r[6]);b.rect(x-2,y-85,5,5,r[1]);b.set(x,y-83,f[5]);
  joist(b,x-23,x+24,y-46,6,1863);
  for(const d of [-1,1]){
    const u=x+25*d;
    b.ellipse(u,y-43,4,4,f[1]);b.ellipse(u,y-43,3,3,f[3]);
    b.rect(u-1,y-44,3,2,f[5]);
  }
  b.path([x+27,y-43,x+33,y-43,x+33,y-33,x+39,y-33],f[1],3);
  b.path([x+27,y-44,x+33,y-44,x+33,y-34],f[4]);
  b.rect(x+34,y-35,7,4,r[2]);b.rect(x+34,y-35,7,2,r[5]);
}
function ryeRelief(l,b) {
  const gnd=x=>WORLD_UP-rn(heightAt(x));
  ryeWell(b,RYE_WELL,gnd(RYE_WELL));
  for(const [x,n] of [[939,2],[1140,3],[1799,2],[3170,2],[3823,1]]){
    const p=x+(n-1)*15,r=HUE.wood;
    for(let i=0;i<n;i++){
      const u=x+i*15,v=gnd(u);
      pole(b,u,v-55,v+1,4);b.rect(u,v-55,4,1,r[5]);
    }
    if(n>1){
      brace(b,x-1,gnd(x)-35,p+5,gnd(p)-35,4,x,{r,k:-1});
      for(let u=x;u<=p;u+=15)bind(b,u-1,gnd(u)-37,6);
    }
    bind(b,p-1,gnd(p)-52,6);
    l.live.push({kind:'cloth',x:p+2,y:gnd(p)-WORLD_UP-50,n:2,color:HUE.red,span:25});
  }
  // Дальний край гари в цвете сумерек. Разрывы оставляют просветы поля.
  const R=rng(7310), stub=ramp('#30221f #46302a #5c3b28 #75462a #a15b30');
  for(let x=4238;x<5520;x+=R.int(2,6)){
    if(nearPit(x,14))continue;
    const y=gnd(x),h=rn((1.1+Math.sin(x*.025))*R.range(2,10));
    b.line(x,y,x+R.int(-3,4),y-h,stub[R.int(0,3)]);
    if(h>12&&R()<.74)b.set(x,y-h,stub[4]);
    if(R()<.04)b.set(x,y-1,stub[4]);
  }
  // Две близкие кучки углей тянут один шлейф вдоль ветра.
  for(let i=0;i<RYE_FIRES.length;i++){
    let x=RYE_FIRES[i];
    if(RYE_FIRES[i+1]-x<11)x=rn((x+RYE_FIRES[++i])/2);
    l.live.push({kind:'smoke',x,y:gnd(x)-WORLD_UP-12,r:R.int(44,59),straw:true});
  }
}
function ryeScene(s,X,Y,w) {
  const t=G.ft;
  if(X(1370)>-220&&X(1370)<w+220){
    const x=X(RYE_BRAKE),y=Y(-ryeBrakeHeight(s)||ground(RYE_BRAKE));
    northPixel(x-11,y-9,23,10,'#482b1b');northPixel(x-11,y-10,23,3,'#937040');
    for(let i=-1;i<=1;i++)northPixel(x+i*7,y-7,1,4,'#e5a854');
    const a=.54*(1-2*smooth(s.lever||0)),u=x+rn(17.5*Math.sin(a)),v=y-9-rn(17.5*Math.cos(a));
    northLine(x-1,y-9,u-1,v,'#40281a',4);northLine(x,y-9,u,v,'#cb8742');
    northPixel(x-2,y-11,4,4,'#35251b');northPixel(x-1,y-10,2,2,'#c4985f');
    northPixel(u-3,v-2,7,6,'#862a17');northPixel(u-2,v-2,5,2,'#ee8534');
    if(G.taken.millGrain)northPixel(u-1,v-7+Math.sin(t*5),3,3,'#fff6b8');
  }
  for(const x of [2110,3270,5000]){
    const u=X(x);
    if(u< -56||u>w+56)continue;
    const y=Y(ground(x)),p=G.props.find(q=>q.k==='watchman'&&q.x===x);
    if(p?.s==='ok')continue;
    if(x===2110&&!northTaleDone('harvest')){
      northPixel(u-13,y-6,29,3,'#c39643');northPixel(u-6,y-11,13,6,'#976833');northPixel(u-5,y-12,11,1,'#e1ba64');
      northPixel(u-6,y-7,13,2,'#ba3524');northPixel(u,y-15+Math.sin(G.ft*5),2,2,'#ffe690');
    }
  }
  if(X(RYE_WELL)>-86&&X(RYE_WELL)<w+86){
    const x=X(RYE_WELL),y=Y(ground(RYE_WELL));
    const a=s.bucket?1:s.winding>0?s.dip?1-.28*Math.sin(Math.PI*s.winding/.31):1-s.winding/1.55:0;
    const rise=rn(26*smooth(a)),v=y+1-rise;
    // Верёвка наматывается на ворот. У верхнего упора дужка
    // касается обмотки снизу и не уходит внутрь перекладины.
    northPixel(x-12,y-48,25,10,'#3e2e1f');
    for(let i=-10;i<=10;i+=3){
      const u=x+i,v=y-47;
      northLine(u+1,v,u-1,v+6,'#936438',2);
      northLine(u+1,v,u,v+5,'#c49d5e');
      northPixel(u+1,v+1+rise%3,1,1,'#e3bf7c');
    }
    northLine(x,y-39,x,v-14,'#3e2e1f',2);northLine(x+1,y-39,x+1,v-14,'#c49d5e');
    northLine(x-7,v-9,x,v-15,'#4e463b');northLine(x+7,v-9,x,v-15,'#786348');
    northPixel(x-1,v-15,3,2,'#b6945c');
    northPixel(x-8,v-11,17,11,'#4b3220');northPixel(x-6,v-10,12,10,'#936438');
    for(const i of [-4,0,4])northPixel(x+i,v-8,1,7,'#633b23');
    northPixel(x-7,v-10,15,2,'#55b7bf');northPixel(x-7,v-6,15,2,'#4e453c');northPixel(x-3,v-10,5,1,'#a5eaff');
    g.drawImage(wellFront(),x-36,y-32);
  }
  if(X(4315)<w+125&&X(5430)>-125){
    for(const [i,x] of RYE_FIRES.entries()){
      if(X(x)<-65||X(x)>w+65)continue;
      const y=ground(x),z=Y(y),u=X(x);
      northPixel(u-8,z-3,16,3,'#412016');
      northPixel(u-5,z-4,12,2,'#ac3b14');
      fireSm.put(u,z-2,i/14,.83+.14*Math.cos(x*.17));addLight(x,y-9,36,'#ff7327',.47,.1);
      const lift=(t*.55+x*.325)%1;
      northPixel(u+rn(17*lift+Math.sin(11*lift)*4),z-rn(10+40*lift),1,2,lift<.45?'#ffe195':'#b96b43');
    }
  }
}
/* Когда Полудница сжимает ладонь, от короны остаётся узкий медный обод. */
function ryeCorona(closed){
  const b=new Buf(104,104),D=ramp('#391e1a #77311b #b75825 #dd8939 #ffbf64 #ffe297 #fff7c0');
  for(let y=-52;y<52;y++)for(let x=-52;x<52;x++){
    const r=Math.hypot(x+.5,y+.5),a=Math.atan2(y+.5,x+.5);
    const flicker=vnoise(x/5,y/5,20), plume=Math.pow(Math.abs(Math.cos(a+.31)),8)*14;
    const h=closed?1.6:4+plume+6*flicker+2*Math.sin(a*21);
    if(r>19+h)continue;
    let c;
    if(r<18)c=hex('#1a131b');
    else if(r<19.35)c=D[closed?3:6];
    else{
      const k=1-(r-19)/h;
      const n=clamp(Math.floor(k*5+.35*flicker+((x+y)&1)*.52),0,5);
      c=(D[n]&0xffffff)|(rn(k*245)<<24);
    }
    b.set(x+52,y+52,c);
  }
  return b.canvas();
}
// Сначала затмение, затем дальние холмы, облака и мельницы.
// Один диск остаётся в том же небе и на дороге, и в обеих фазах боя.
ryeLand.skylight=(ex,eh,w,gy)=>{
  const s=northR();if(!s)return;
  const d=clamp(s.dark/.75,0,1),t=G.ft;
  const x=rn(w*.89-ex*.004),y=rn(Math.max(45,gy-113)+eh*.06);
  s.sun||=[ryeCorona(false),ryeCorona(true)];
  glowAt(g,x,y,93,'255,172,78',(1-d*.86)*(.45+.05*Math.sin(t*2)));
  g.save();
  g.globalAlpha=1-d;g.drawImage(s.sun[0],x-52,y-52);
  if(d){g.globalAlpha=d;g.drawImage(s.sun[1],x-52,y-52);}
  g.restore();
};
ryeLand.mid=(X,Y,w)=>{
  for(const p of G.props)if(p.k==='watchman'&&p.s==='ok'&&Math.abs(P.x-p.x)<166){
    const x=X(p.x),y=Y(p.y)-48;
    if(Math.abs(P.x-p.x)<11||G.foes.some(f=>!f.dead&&Math.abs(f.x-p.x)<13)||Math.sin(G.t*2.41+p.x)<-.86)continue;
    for(const k of [-4,2])northPixel(x+k,y,2,1,'#ffcf6a');
    addLight(p.x,p.y-48,24,'#f9a231',.58);
  }
};
