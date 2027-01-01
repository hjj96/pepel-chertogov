'use strict';
/* Двор углей. Один шов на всех плащах, одна склянка в сумке.
   Уна и Хельга помнят выкупленные узоры и рецепты даже в следующем круге. */
const COURT_THREADS={
  red:{name:'Алая нить',price:180,wins:0,colors:ramp('#76221e #d2492d #ffb760'),
    what:'Парирование возвращает 4 здоровья.',sew:()=>{MOD.mend+=4;}},
  gold:{name:'Золотая нить',price:480,wins:1,colors:ramp('#734515 #e49a25 #fff0a1'),
    what:'Враги оставляют на 20% больше углей.',sew:()=>{MOD.embers*=1.2;}},
  green:{name:'Хвойная нить',price:720,wins:3,colors:ramp('#125352 #46b89e #ceffc5'),
    what:'Выносливость возвращается на 15% быстрее.',sew:()=>{MOD.regen*=1.15;}}
};
const courtThread=()=>Object.hasOwn(COURT_THREADS,G.taken.thread)?COURT_THREADS[G.taken.thread]:G.taken.seam?COURT_THREADS.red:null;
function courtHem(look){
  look.sewnScarlet=!!G.taken.scarlet;
  look.hemColors=courtThread()?.colors;
}
const COURT_OILS={oil:[350,0],rime:[480,1],bile:[580,2],amber:[750,4]};
const COURT_POTS=[[240,0],[490,2],[780,5]];
const courtReserve=k=>k==='pot'?clamp(G.taken.satchel|0,0,COURT_POTS.length):
  Object.hasOwn(COURT_OILS,k)&&G.taken.flacon===k?1:0;
const courtSeals=()=>Math.max(0,northStats()-(G.taken.bossRunes||0));
/* Очаг пополняет только недостачу. Чужой запас не отнимает,
   а ходьба между двумя кострами не наполняет сумку до 99. */
function courtFill(k){
  const n=courtReserve(k);
  if(!n||BAG.goods[k]>=n)return;
  BAG.goods[k]=n;
  if(!BAG.goods[BAG.quick])BAG.quick=k;
}
function courtRestock(){
  if(G.fall)return;
  courtFill('pot');courtFill(G.taken.flacon);
}
function courtThreadStock(item){
  const t=G.taken,current=courtThread();
  for(const [k,q] of Object.entries(COURT_THREADS)){
    const have=k==='red'?t.seam:t['thread-'+k];
    const label=k==='red'&&!have&&!current?'Перешить плащ · '+q.name:q.name;
    item(label,q.what,have?0:q.price,()=>{
      if(k==='red')t.seam=1;else t['thread-'+k]=1;
      t.thread=k;t.scarlet=true;
      return q.name+' · '+q.what;
    },{art:courtSpool(q.colors),wins:have?0:q.wins,off:current===q?'Вшита':'',price:have?'Вшить':'',hot:!current&&!q.wins});
  }
  if(current)item('Кромка плаща','Узор работает и под подкладкой.',0,()=>{
    t.scarlet=!t.scarlet;return t.scarlet?'Уна открыла шов.':'Шов спрятан под подкладкой.';
  },{icon:'cape:'+BAG.on.cape,price:t.scarlet?'Скрыть':'Показать'});
}
function courtFlaconStock(item){
  const t=G.taken;
  for(const [k,[price,wins]] of Object.entries(COURT_OILS)){
    const have=t['recipe-'+k],active=t.flacon===k;
    item(GOODS[k].name,GOODS[k].what,have?0:price,()=>{
      t['recipe-'+k]=1;t.flacon=k;if(!have)courtFill(k);
      return GOODS[k].name+' · у очага Хельга наполнит пустую склянку.';
    },{icon:k,off:active?'Выбрано':'',price:have?'Выбрать':'',wins:have?0:wins});
  }
}
function courtPotStock(item){
  const n=courtReserve('pot'),[price,wins]=COURT_POTS[n]||[0,0];
  item('Сума под горшки','У каждого очага Снорри пополняет запас смоляных горшков.',price,()=>{
    G.taken.satchel=n+1;courtFill('pot');
    return 'Сума расширена · запас у огня '+n+' → '+(n+1)+'.';
  },{icon:'pot',wins,off:price?'':'Предел',detail:'Запас у огня '+n+(price?' → '+(n+1):'')});
}
/* Тот же множитель, что у удара в руке. При сравнении меняем лишь
   оружие, его закалку и по просьбе рунницы — одну ступень силы. */
function courtStrike(k=BAG.arm,edge=northForge(k),stronger=false){
  const m=1+G.lv.str*.14;
  return rn(ARMS[k].mv.atk1.dmg*power()*(1+.08*edge)/(1+.08*northForge())*(stronger?(m+.14)/m:1));
}
function courtCompare(k){
  if(ARMS[k])return 'Первый удар '+courtStrike()+' → '+courtStrike(k)+' · расход сил '+ARMS[k].mv.atk1.st;
  if(!wearOf(k))return '';
  const slot=k.split(':')[0],now=WEAR[slot][BAG.on[slot]],next=wearOf(k);
  if(slot==='shield'&&(arm().off||arm().sling||arm().back))return 'С этим оружием щит недоступен.';
  const def=MOD.def+(next.def||0)-(now.def||0),wt=MOD.wt+next.wt-now.wt;
  return 'Защита '+MOD.def+(MOD.def===def?'':' → '+def)+' · вес '+MOD.wt+(MOD.wt===wt?'':' → '+wt);
}
/* Резное оконце. Те же головы и мимика, что у прилавка. */
function courtPortrait(id,smile){
  const who={helga:'helga',una:'una',snorri:'courtSnorri',alvis:'courtAlvis',gudrun:'courtGudrun',
    leiv:'courtLeiv',yorunn:'courtYorunn',dice:'gunn0',ferrier:'ferry'};
  const b=new Buf(32,32),f=new Buf(32,32),rim=ramp('#14130e #3c3021 #6d4d2a #a57c40 #edca82');
  b.rect(0,0,32,32,rim[0]);b.rect(1,1,30,30,rim[2]);b.rect(2,2,28,28,rim[0]);
  b.ellipse(16,18,13,12,rim[1]);b.ellipse(16,18,10,10,rim[2]);
  for(const x of [1,30])for(const y of [1,30]){
    b.ellipse(x+.5,y+.5,1.5,1.5,rim[3]);b.set(x,y,rim[4]);
  }
  if(id==='raven'){
    f.rect(6,23,20,2,rim[3]);
    ravenArt(f,15,23,{open:0,tilt:0,up:0,tip:0,bob:0,look:1,lid:1,caw:+smile,puff:.8,nod:0});
    f.ellipse(23,18,2,2,rim[3]);f.set(23,17,rim[4]);
  }else{
    const look=LOOK[who[id]],head=look.head,soft=faceOf(head).eyes[0]?.soft;
    const h=headAt(head,0,0,1,smile?(soft?'folkGlad':'glad'):'').b;
    const cloth=look.sleeve||rim;
    f.ellipse(16,30,10,8,cloth[0]);f.ellipse(16,30,9,7,cloth[1]);
    f.path([10,23,16,27,22,23],rim[3]);f.rect(15,26,3,3,rim[4]);f.set(16,27,rim[2]);
    f.blit(h,16-(h.w>>1),24-h.h);
  }
  f.outline(INK);
  for(let y=2;y<30;y++)for(let x=2;x<30;x++)if(f.get(x,y))b.set(x,y,f.get(x,y));
  return b.canvas();
}
function courtSpool(c){
  const b=new Buf(24,24),w=CLOTH.hide;
  b.rect(7,4,10,16,w[2]);b.rect(5,3,14,3,w[3]);b.rect(5,18,14,3,w[2]);
  b.rect(5,3,13,1,w[4]);b.rect(5,18,12,1,w[4]);b.rect(6,6,12,12,c[0]);
  for(let j=7;j<18;j+=2){
    b.line(7,j,16,j-1,c[1]);b.line(9,j,12,j-1,c[2]);
  }
  b.path([16,15,19,15,21,17,21,20,20,21],c[1]);
  return b.outline(INK).canvas();
}
function courtOreIcon(){
  const b=new Buf(24,24),c=CLOTH.iron;
  b.poly([3,15,5,8,13,4,17,6,21,15,19,19,7,20],c[1]);
  b.poly([3,15,5,8,13,4,16,7,11,14],c[3]);
  b.poly([5,8,13,4,15,6,10,8],c[4]);b.poly([12,15,16,8,20,15,19,18],c[2]);
  b.path([6,18,11,16,14,12,18,11],CLOTH.copper[3]);b.rect(10,15,3,1,CLOTH.copper[4]);
  return b.outline(INK).canvas();
}
function courtElementIcon(k){
  const c=paper(15,15);c.getContext('2d').drawImage(elIcon(k,1),2,2);
  return c;
}
/* Образцы у Уны. В каждой нише настоящий комплект игрока с одним из
   трёх вариантов подола. Под действующим швом лежит золотая застёжка. */
function courtSamples(){
  const b=new Buf(216,72),w=CLOTH.hide,m=CLOTH.brass;
  b.rect(0,0,b.w,b.h,hex('#12120f'));
  for(const [i,t] of Object.values(COURT_THREADS).entries()){
    const x=36+i*72,c=t.colors,current=t===courtThread();
    for(let n=0;n<3;n++)b.ellipse(x,38,33-6*n,33-6*n,mix(hex('#191711'),c[1],(n+1)*(current ? .14 : .064)));
    for(const side of [-1,1]){
      const a=x+side*24;
      b.rect(a-4,9,9,24,c[0]);
      b.poly([a-4,33,a+5,33,a+.5,39],c[0]);
      b.rect(a-3,10,1,22,c[1]);b.rect(a+3,10,1,22,c[1]);
      b.path([a,16,a+2,20,a,24,a-2,20,a,16],c[1]);b.set(a,20,c[2]);
      b.rect(a-6,8,13,2,w[2]);b.rect(a-6,8,13,1,m[2]);
      b.rect(a-7,8,2,2,m[3]);b.rect(a+6,8,2,2,m[3]);
    }
    for(let u=x-36;u<x+36;u+=12){
      b.rect(u,61,11,5,w[1]);b.rect(u,61,11,1,w[3]);b.rect(u,62,4,1,w[2]);
      b.rect(u,67,12,2,w[2]);b.rect(u,69,12,2,w[0]);
    }
    b.ellipse(x,62,17,2,INK);
    const doll=mannequin(BAG.on,DUMMY.back,{hang:true,L:{sewnScarlet:true,hemColors:c}});
    b.blit(doll.buf,x-doll.ox,62-doll.oy);
    if(current){
      b.rect(x-13,67,27,1,m[3]);b.poly([x,63,x+5,67,x,72,x-5,67],m[3]);
      b.rect(x-1,66,3,3,c[0]);b.set(x,67,c[2]);
    }
  }
  const cv=b.canvas();cv.className='trade-samples';
  cv.setAttribute('aria-label','Твой плащ с алой, золотой и хвойной нитью');
  return cv;
}
