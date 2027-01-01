'use strict';
/* Гул с пристани. У семи голосов одна дубовая балка. Подвес, звук,
   свет и рябь идут от одной и той же серьги, в том числе в движении. */
const PIER_TONGUE=251;
// Середина нижней тетивы сети, над завитком кормы.
const PIER_KNOT=-66;
const COURT_PITCH=[50,53,55,57,60,62,65];
for(const [i,n] of COURT_PITCH.entries()){
  SFX['courtBell'+i]=(v,p,a)=>{
    const f=M(n);
    for(const [ratio,volume,d,det] of [[.5,.04,.65,0],[1,.105,1.56,0],[2.015,.046,.68,2],[2.7,.023,.34,0],[4.19,.011,.16,0]]){
      a.o({f:f*ratio,v:volume*v,d,det,a:.003,echo:.22,pan:p});
    }
    a.n({f:2900,v:.025*v,d:.035,a:.001,q:2,pan:p});
  };
}
const courtEar=i=>[TUMI_SEAT+6+(i-3)*6,ground(TUMI_SEAT)-65-Math.abs(3-i)*2];
function courtRing(s,n,wide=false){
  const [x,y]=courtEar(n);
  snd('courtBell'+n,x,.94);
  if(!s.bells)s.bells=[];
  s.bells[n]=.74;
  lamp(x,y,wide?69:44,'#ffd978',.54);
  FX.ring(x,y,wide?41:22,'#ffdb85',.56);
}
function courtTower(X,Y,t){
  const s=northR(),u=X(TUMI_SEAT-22),top=Y(ground(TUMI_SEAT)-83);
  const px=(a,b,w,h,c)=>northPixel(u+a,top+b,w,h,c);
  if(!refugeHere('alvis')){
    const h=Y(ground(TUMI_SEAT-22))-top;
    px(-3,-4,7,h+5,'#2a1c1c');px(-2,-3,4,h+4,'#64442f');px(-2,-3,1,h+3,'#ae8050');
    for(const y of [11,14,h-9,h-7])px(-4,y,9,2,'#30313b');
    px(-5,h-3,11,4,'#454e52');px(-4,h-4,9,1,'#a1a48e');
  }
  // Первый колокол при раскачивании не задевает ни подкос, ни крышу кузницы.
  for(let i=0;i<8;i++){
    px(5-i,4+i,3,3,'#3f2824');px(6-i,4+i,1,3,'#8e5c37');
  }
  // Небольшой навес на консоли и железо против растрескивания балки.
  px(-5,-3,58,7,'#281b1e');px(-4,-2,56,4,'#805031');px(-4,-2,56,1,'#bf8651');
  for(const a of [-2,1,48,50]){px(a,-3,2,7,'#463738');px(a,-3,1,5,'#956f41');px(a,-1,1,1,'#ebc578');}
  // Справа балка лежит на торце киота. Если Йорунн в пути,
  // ставим отдельную стойку, чтобы не перекрывать её щит и свечу.
  if(!refugeHere('yorunn')){
    const floor=Y(ground(TUMI_SEAT+31))-top;
    px(50,0,6,floor+1,'#26191b');px(51,1,4,floor,'#604131');px(51,1,1,floor,'#a47944');
    for(const a of [6,21,floor-12]){px(49,a,8,4,'#38292b');px(49,a,8,1,'#db9e4b');}
    px(47,floor-6,12,8,'#2b2e31');px(47,floor-6,12,2,'#827c65');
  }
  px(49,-4,7,8,'#281b1e');px(50,-4,5,6,'#604131');
  px(51,-3,3,7,'#414f5d');px(52,0,1,1,'#e1ba60');
  for(let i=0;i<60;i++){
    const d=Math.abs(30-i),h=Math.round(21-d*.6);
    px(i-3,-3-h,1,h,i%6===0?'#281b1e':'#553425');
    px(i-3,-7-h,1,6,'#242630');px(i-3,-6-h,1,3,'#48565a');
    px(i-3,-7-h,1,1,'#96a18f');px(i-3,-2-h,1,1,'#d39b55');
  }
  px(25,-34,5,31,'#412523');px(26,-34,1,30,'#d8994d');
  px(24,-32,7,3,'#e1ba60');
  for(let i=0;i<5;i++){
    const w=4-Math.abs(2-i);
    px(27-w,-20+i,2*w+1,1,'#281b1e');
    px(28-w,-20+i,2*w-1,1,'#94623f');
  }
  px(26,-19,3,3,'#e1ba60');
  for(const d of [-1,1])for(let i=0;i<13;i++){
    px(27+d*i,-8-i,1,3,'#8e5c37');px(27+d*i,-8-i,1,1,'#c38e54');
  }
  for(let n=0;n<7;n++){
    const [x,y]=courtEar(n),a=X(x)-u,b=Y(y)-top;
    const r=s?.bells?.[n]||0,tilt=G.calm?0:rn(r*2*Math.sin((.74-r)*25));
    const bright=r>.2,d=a+tilt;
    px(a-1,2,3,2,'#332126');px(a,3,1,1,'#dda551');
    for(let i=4;i<b-4;i++)px(a+rn(tilt*(i-4)/(b-8)),i,1,1,i%3?'#3b2b24':'#94623f');
    px(d-1,b-5,3,5,'#4e2f21');px(d-2,b-2,5,3,'#38241e');
    px(d-1,b-4,3,3,bright?'#f0aa53':'#985826');
    px(d-1,b-4,1,3,bright?'#ffffbb':'#efb056');px(d-2,b-1,5,1,bright?'#fff5b4':'#d99b47');
    px(d+tilt,b+1,1,1,bright?'#ffe9a7':'#ffc456');
    if(bright)px(a-1,b-7-rn((.74-r)*10),2,1,'#fffabc');
  }
}

function courtBronze(X,Y,x,y,t){
  const u=X(x),v=Y(y),hi=(t*2.15)%1<.14;
  northPixel(u-1,v-8,3,5,'#64301d');northPixel(u,v-8,1,5,'#efc465');
  northPixel(u-3,v-5,7,5,'#4c261b');northPixel(u-2,v-6,5,7,'#9b4a1f');
  northPixel(u-2,v-5,4,4,'#db8731');northPixel(u-2,v-5,2,2,'#ffde81');
  northPixel(u+2,v-4,1,3,'#f4af49');northPixel(u-1,v,3,1,'#efab46');
  if(hi){
    northPixel(u-4,v-5,5,1,'#ffe598');northPixel(u-2,v-8,1,6,'#fffacd');
  }
  addLight(x,y-3,20,'#ffc251',hi?.77:.38,.11);
}
function courtNet(X,Y,t){
  const s=northR(),T=G.taken;
  if(!s||T.pierTongue)return;
  if(!T.pierCut){
    // Груз зацепился за самый низ сети, в проёме между двумя грузилами.
    const d=G.calm?0:rn(1.26*Math.sin(t*2.1));
    for(let y=PIER_KNOT;y<=-49;y++){
      const u=(y-PIER_KNOT)/(-49-PIER_KNOT);
      northPixel(X(260+rn(d*u)),Y(y),1,1,y%3?'#783920':'#e3ac63');
    }
    courtBronze(X,Y,260+d,-44,t);
  }else if(s.tongueFall>0){
    const f=1-s.tongueFall/.56,a=Math.max(0,f-.74)/.26;
    const y=f<.74?lerp(-44,-1,(f/.74)**2):-1-6*Math.sin(a*Math.PI);
    courtBronze(X,Y,lerp(260,PIER_TONGUE,f),y,t);
  }else courtBronze(X,Y,PIER_TONGUE,ground(PIER_TONGUE)-1,t);
}
function courtCut(s,x0,x1,y0,y1){
  if(!refugeHere('ferrier')||G.taken.pierCut||x0>263||x1<257||y0>-44||y1<PIER_KNOT)return 0;
  G.taken.pierCut=1;s.tongueFall=.56;s.greet=true;
  FX.ring(260,-51,18,'#fcc973',.34);snd('snap' in SFX?'snap':'creak',260,.6);
  saveGame();return 1;
}
function courtPierPrompt(){
  const T=G.taken,s=northR();
  if(!refugeHere('ferrier')||!northNear(PIER_TONGUE,0,13)||s.tongueFall>0)return;
  if(!T.pierCut)return {x:259,s:'Рассмотреть сеть',run:()=>northTell('Вместо грузила — язычок колокола. Подруби шнур под сетью в прыжке.',5)};
  if(!T.pierTongue)return {x:PIER_TONGUE,s:'Поднять язычок',run:()=>{
    T.pierTongue=1;snd('courtBell6',PIER_TONGUE);saveGame();
    if(refugeHere('tumi'))northMark('refuge',TUMI_SEAT,0,'Туми · Звонарь');
    northTell('На меди вырезаны весло, чайка и волна. Покажи находку звонарю Туми.',6.4);
  }};
  if(T.courtSong)return {x:PIER_TONGUE,s:'Пустить огни',run:()=>{
    s.fleet=12;snd('splash',PIER_TONGUE,.62);courtSpeaker(s,'ferrier','Семь огней. И ни один не тонет.',3.1);
  }};
}
function courtBellsStep(s,dt){
  if(s.bells)for(let i=0;i<7;i++)s.bells[i]=Math.max(0,(s.bells[i]||0)-dt);
  if(s.tongueFall>0){
    const prev=s.tongueFall;s.tongueFall=Math.max(0,prev-dt);
    if(prev>.145&&s.tongueFall<=.145){
      snd('courtBell4',PIER_TONGUE,.65);FX.ring(PIER_TONGUE,-2,19,'#ffbf6a',.41);
    }
    if(s.tongueFall===0)northTell('На доски упал медный язычок.',3.2);
  }
  if(s.fleet>0){
    const old=s.fleet;s.fleet=Math.max(0,old-dt);
    for(let n=0;n<7;n++)if(old>=12-n*.64&&s.fleet<12-n*.64)snd('courtBell'+n,260,.56);
  }
}
function courtFleet(X,Y,w){
  const s=northR();
  if(!s||!G.taken.courtSong||X(260)<-30)return;
  const time=12-(s.fleet||0);
  for(let i=0;i<7;i++){
    const f=clamp((time-i*.64)/7,0,1),x=lerp(250,18+34*i,smooth(f)),y=35+6*Math.sin(i*9)+(G.calm?0:1.6*Math.sin(G.ft*1.6+i));
    if(X(x)<-18||X(x)>w+18||f===0)continue;
    const u=X(x),v=Y(y);
    northPixel(u-6,v,13,2,'#946144');northPixel(u-4,v+2,9,1,'#4c3426');
    northPixel(u-7,v-1,15,1,'#e1ac66');northPixel(u-2,v-5,5,4,'#e2bb79');northPixel(u-1,v-6,3,2,'#fff3b4');
    fireWax.put(u,v-5,i*.147,.9);addLight(x,y-7,25,'#ffc271',.55,.18);
    for(let j=0;j<4;j++)northPixel(u-3+2*(j%2),v+4+3*j,6-j,1,j===0?'#d59045':j===1?'#805838':'#452e25');
  }
}


const PIER_TUNE=[3,6,0],PIER_INSCRIPTIONS=['Волна','Весло','Чайка'];
function courtLostBell(group){
  const t=G.taken;
  if(!t.pierTongue){
    group.push(sagaBtn('Чего не хватает звоннице?',()=>{
      if(refugeHere('ferrier')){
        northMark('refuge',PIER_TONGUE,0,'Причал · сеть');sagaClose();
        northTell(t.pierCut?'Что там на досках блестит?':'Спутал я потёмки со звонницей. Привязал медяшку к сети. Срежь её в прыжке.',7);
      }else{
        const at=NORTH.delta.folk?.find(([k])=>k==='ferrier');
        if(at)northMark('delta',at[1],at[2],'Паромщик');
        sagaClose();northTell('У паромщика в сети моя медь. Позови его со ступеней мха.',5.8);
      }
    }));
    return;
  }
  group.push(sagaBtn(t.courtSong?'Сыграть на звоннице':'Показать медный язычок',courtTune,'main'));
}
function courtTune(){
  const T=G.taken,free=T.courtSong,ring=el('div','pier-bells'),strip=el('div','pier-strip'),actions=el('div','saga-actions');
  const reply=sagaNode('north-status',free?'Теперь сыграй что захочешь.':'Туми ждёт первого удара.');
  reply.setAttribute('aria-live','polite');
  const notes=[0,3,6],colors=['#73d3d1','#e9a458','#f5e1b5'];
  const line=[];
  const engraving=(q,hot)=>{
    const b=new Buf(51,46),m=ramp('#241516 #4f2e21 #8b4b28 #b37437 #df9d48 #f3c574 #fffabb');
    const ink=hot?hex('#fffad1'):hex(colors[q]),sh=hex('#352322'),h=34;
    for(let i=0;i<5;i++){
      b.rect(3,2+i,45,1,m[[3,2,1,1,0][i]]);
      if(i%2===0)b.rect(7+i*3,3,4,1,m[1]);
    }
    for(const a of [6,43]){
      b.rect(a,1,3,6,m[2]);b.rect(a+1,1,1,5,m[4]);
    }
    b.rect(24,5,3,7,m[2]);b.rect(25,6,1,6,m[5]);
    b.ellipse(25,12,4,4,m[1]);b.ellipse(25,12,2,2,m[4]);
    for(let j=0;j<=21;j++){
      const span=rn(5+3*Math.sin(Math.min(1,j/6)*Math.PI*.5)+6*(j/21)**4);
      for(let d=-span;d<=span;d++){
        const a=d/span,k=Math.abs(d)===span?0:a<-.75?2:a<-.54?4:a<-.36?5:a<.24?3:a<.57?2:1;
        b.set(25+d,h-21+j,m[clamp(k+Number(hot),0,6)]);
      }
    }
    b.rect(10,h,31,4,m[1]);b.rect(11,h,29,1,m[hot?6:5]);b.rect(13,h+1,25,1,m[4]);
    b.rect(23,h+4,5,3,m[2]);b.rect(23,h+4,3,1,m[5]);
    b.ellipse(25,h-9,6.7,7,sh);
    if(q===0)for(const y of [24,27])b.path([21,y,23,y-2,27,y,29,y-2],ink);
    if(q===1){b.path([21,30,29,20],ink);b.line(22,29,25,25,ink,3);b.line(28,19,30,21,ink);}
    if(q===2)b.path([20,23,22,23,25,26,28,23,30,23],ink);
    const cv=b.canvas();cv.setAttribute('aria-hidden','true');return cv;
  };
  const raised=[];
  function play(i){
    if(G.mode!=='saga'||SAGA_SHEET.kind!=='pier-song'||T.courtSong&&!free)return;
    const note=notes[i];
    for(const [j,b] of raised.entries())b.replaceChildren(engraving(j,i===j),el('span','',PIER_INSCRIPTIONS[j]));
    line.push(i);if(line.length>3)line.shift();
    reply.textContent=line.map(k=>PIER_INSCRIPTIONS[k]).join(' · ');
    if(!free&&line.length===3&&line.every((v,n)=>notes[v]===PIER_TUNE[n])){
      T.courtSong=1;T.offerings=northRelics()+1;
      if(northPin()?.id==='refuge'&&[PIER_TONGUE,TUMI_SEAT].includes(northPin().x))northMark(null);
      saveGame();sagaClose();
      const s=northR();s.peal=4.7;s.pealNote=0;
      courtRing(s,note);
      northWhisper(TUMI_SEAT,'Дар звонаря');
      northTell('На воде зажглись семь огней. Подойди к сети на причале, чтобы пустить их по озеру.',7);
    }else{
      snd('courtBell'+note,TUMI_SEAT,.92);
      if(!free&&line.length===3){reply.textContent='Глухой отзвук. Начни с весла.';line.length=0;}
    }
  }
  const clue=sagaNode('north-talk',free?'«Вот весло. Поднимешь его, чайка сядет на рукоять. Опустишь — побежит волна».':
    '«Прочти три реза на меди слева направо. По одному удару на каждый».');
  if(!free)for(const q of PIER_TUNE){
    const j=notes.indexOf(q),tile=el('div','');
    const cv=engraving(j,false),a=paper(15,15);a.getContext('2d').drawImage(cv,18,18,15,15,0,0,15,15);
    tile.append(a,el('small','',PIER_INSCRIPTIONS[j]));strip.append(tile);
  }
  for(const [i,name] of PIER_INSCRIPTIONS.entries()){
    const b=sagaBtn('',()=>play(i));b.append(engraving(i,false),el('span','',name));
    raised.push(b);ring.append(b);
  }
  actions.append(sagaBtn('К Туми',tumiTalk),sagaBtn('Отойти',sagaClose));
  sagaOpen('pier-song',[el('h2','','Медный язык'),clue,...(free?[]:[strip]),ring,reply,actions],'play');

}
