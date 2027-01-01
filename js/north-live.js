'use strict';
/* Дорожные знаки, вещи, туман и живая кромка северных земель. */
function northSignArt(dir){
  return made('north-sign-'+dir,()=>{
    const b=new Buf(44,55),D=ramp('#171312 #35241b #573b28 #835a36 #bf8a50 #f5d894');
    b.rect(18,9,5,45,D[1]);b.rect(19,10,3,44,D[2]);b.rect(19,19,1,29,D[3]);
    b.path([14,50,21,36,26,50],D[1],3);b.path([14,50,20,37,26,50],D[3]);
    b.poly([12,25,11,15,32,14,39,19,33,25],D[1]);
    b.path([11,15,32,14,39,19],D[4]);b.path([12,20,35,19],D[2]);b.path([12,24,33,24],D[3]);
    for(const i of [15,25])b.set(i,16,D[4]);
    b.path([23,19,34,19,31,16,34,19,31,22],D[5]);b.rect(20,16,1,3,D[3]);
    b.path([9,14,9,7,24,7,21,11],D[2],3);b.path([7,6,25,6],D[3]);
    b.rect(5,15,9,11,D[0]);b.rect(6,16,7,8,D[4]);b.rect(7,17,5,6,D[5]);
    b.rect(5,13,9,2,D[2]);b.rect(7,11,5,2,D[1]);b.rect(9,8,1,5,D[2]);
    for(const x of [6,12])b.rect(x,15,1,10,D[3]);
    b.path([16,29,25,31,17,34],D[4],2);
    b.path([21,31,21,43,23,39],hex('#883727'),2);
    b.outline(INK);if(dir<0)b.mirror(22);return b.canvas();
  });
}
function northSigns(X,Y,w){
  if(G.fall)return;
  for(const e of LAND.exits){
    if(!e.north||e.arch||X(e.x)<-45||X(e.x)>w+45)continue;
    if(LAND.id==='refuge'||LAND.id==='throne')continue;
    if(LAND.id==='forge'&&G.inBoss&&e.to==='throne')continue;
    const d=e.face||1, x=X(e.x), y=e.h?-e.h:ground(e.x), z=Y(y), sealed=northLock(e.to);
    if(e.to==='inn'){
      g.save();g.translate(x,z);g.scale(d,1);innSign(0,0);g.restore();continue;
    }
    g.drawImage(northSignArt(d),x-22,z-54);
    // В зеркальном спрайте центр стекла — столбец 34, а не 35.
    const dx=d<0?12:-13,u=x+dx,t=G.ft*7+e.x;
    const color=sealed?'#9cc2d9':'#ffb75a';
    addLight(e.x+dx,y-34,40,color,.65+Math.cos(t)*.09,.16);
    northPixel(u-2,z-37,5,6,sealed?'#769698':'#c36a2d');
    if(sealed)northPixel(u-1,z-36,3,1,'#a2c6cb');
    else{
      const h=3+rn(Math.cos(t*1.67));
      northPixel(u-1,z-35,3,3,'#ffb951');
      northPixel(u,z-32-h,1,h,'#fff5b4');
      northPixel(u,z-32,1,1,'#823b1d');
    }
    if(e.to==='refuge'){
      const u=x+d*3;g.drawImage(CHSIGN.fire.cv||(CHSIGN.fire.cv=CHSIGN.fire.canvas()),u-4,z-42);
    }
  }
  refugeDraw(X,Y,w);
  if(LAND.id==='prison'&&northR()){
    const v=northR().runeLeft,y=-GAOL.C-62;
    // После разговора Гудрун уже не в списке приглашений.
    // Подъём решётки и её выход заканчиваются в самой комнате.
    if(refugeHere('gudrun')&&v<GAOL_LEAVE)refugeFolk('gudrun',1703,y,P.x<1703?-1:1);
    gaolGrate(X(1703),Y(y),v*1.76);
  }
}
function northCacheArt(k){
  return made('north-cache-'+k,()=>{
    const b=new Buf(32,44),P=ramp('#241c19 #514538 #79654e #9a8b68 #dcbc78 #faf2ca');
    if(k==='ore'){
      for(const [x,y,z] of [[11,38,5],[19,37,4],[16,34,6]]){
        b.poly([x-z,y,x-z+1,y-z+1,x+1,y-z,x+z,y-1,x+z-2,y+2,x-3,y+1],hex('#4d4946'));
        b.path([x-z,y,x+1,y-z,x+z-1,y-2],hex('#948d7f'),2);
        b.path([x,y-4,x-2,y-2,x,y,x+1,y-2],hex('#da8a4c'));b.set(x+2,y-3,P[4]);
      }
    }else if(k==='key'){
      b.ellipse(17,26,5,5,P[3]);b.ellipse(17,26,2,2,P[0]);b.path([14,23,19,23,21,26],P[5]);
      b.path([16,30,16,40,20,40],P[2],3);b.rect(17,30,1,10,P[4]);b.rect(17,35,5,2,P[4]);
    }else{
      const gold=k!=='relic';
      b.poly([9,38,11,28,21,19,20,36,15,42],gold?P[3]:hex('#477e74'));
      b.poly([9,38,21,19,16,35],gold?P[5]:hex('#ace0c3'));
      b.path([13,39,18,33,20,22],gold?P[4]:hex('#6eeee0'));
      b.rect(10,38,7,2,P[2]);
    }
    b.outline(INK);return b.canvas();
  });
}
function northCaches(X,Y,w,hung=false){
  const id=LAND.id,s=northR();
  for(const o of s.prizes||(s.prizes=northPrizes(id))){
    // Узы и ключи остаются на стене, находки лежат поверх обломков.
    if((o.k==='key'||o.k==='captive')!==hung)continue;
    const x=X(o.x);if(G.taken[o.key]||x<-50||x>w+50)continue;
    const y=yOf(o),v=Y(y);
    if(o.k==='prisoner')continue;
    if(o.k==='captive'){silkBundle(o,X,Y);continue;}
    const lift=id==='prison'&&o.k==='key'?18:0;
    g.drawImage(northCacheArt(o.k),x-16,v-43-lift);
    const k=rn(Math.max(0,Math.sin(4*G.ft+o.x))*4),j=v-19-lift;
    northPixel(x-4-k,j,1+2*k,1,'#ffe9a7');northPixel(x-4,j-k,1,1+2*k,'#ffe9a7');
    if(o.k!=='ore'||k>2)addLight(o.x,y-12-lift,32,'#ecbe65',.38,.19);
  }
}
function northBrazier(x,y,a){
  northPixel(x-2,y-19,4,20,'#332621');northPixel(x-1,y-18,1,18,'#8a6c45');
  for(let i=0;i<6;i++)northPixel(x-i-2,y-13-i,5+2*i,1,i===5?'#c29861':'#65462d');
  fireSm.put(x,y-18,a);
}
function northHornArt(){
  return made('ring-horn',()=>{
    const b=new Buf(54,58),T=ramp('#1e110d #382218 #64462b #a37940 #caa05a #eddd93');
    b.rect(19,28,6,28,T[1]);b.rect(21,28,2,28,T[3]);b.path([10,55,21,42,38,55],T[2],3);
    b.rect(10,54,30,3,T[1]);b.rect(17,31,12,4,T[3]);
    for(let i=0;i<7;i++)b.path([3,35+i*.32,18,30+i*.81,28,21+i*1.72,34+i*2,9+i*1.3],T[i<1?5:i<3?4:i<5?3:2],2);
    b.path([30,5,47,16],T[2],5);b.path([30,4,47,15],T[5],2);
    b.line(3,34,4,38,T[4],2);b.path([9,35,13,41,20,42],T[3]);b.path([27,26,33,39,33,48],hex('#9c3324'),3);
    b.path([21,26,23,31,28,28],T[2],2);b.outline(INK);return b.canvas();
  });
}
function northBattleDraw(X,Y,w){
  const u=COPPER.horn;
  if(X(u)<-64||X(u)>w+64)return;
  g.drawImage(northHornArt(),X(u)-24,Y(ground(u))-57);
  const level=northR()?.cup?.sign||0;
  addLight(u,ground(u)-31,42+25*level,'#ffba47',.52+level*.24,.23);
  if(level>0)glowAt(g,X(u)+15,Y(ground(u))-48,27,'255,169,61',level*.53);
}

function northWeave(X,Y,w){
  const s=northR();
  for(const q of s.webs){
    const x=X(q.x),y=Y(q.y);if(q.cut||x<-30||x>w+30)continue;
    // Середина дрожит между корой и корнями. Поперечные нити
    // привязаны к тем же узлам, верхний — к лучу сети на высоте 41.
    const u=x+rn(2*Math.sin(G.ft*3));
    g.globalAlpha=q.rang?.38:.66;
    for(const d of [-1,1]){
      const a=x+d*7,b=u+d*5;
      northLine(a,y-61,b,y-32,'#b89f8a');northLine(b,y-32,a,y,'#b89f8a');
      northLine(x,y-41,b,y-32,'#7c7774');northLine(b,y-32,u,y-23,'#7c7774');
      northLine(b,y-32,u,y-32,'#7c7774');
    }
    northLine(x,y-61,x,y-41,'#e4ad85');northLine(x,y-41,u,y-32,'#e4ad85');
    northLine(u,y-32,u,y-23,'#e4ad85');northLine(u,y-23,x,y,'#e4ad85');
    g.globalAlpha=1;northPixel(u,y-32,2,2,'#e8cba6');
  }
}
function sagaBehind(X,Y,w,dt,SX,SY){
  const s=northR();if(!s)return;const id=s.id;
  if(id==='inn')innDraw(s,X,Y,w);
  if(id==='barrows')yardDraw(s,X,Y,w);
  if(id==='harvest'){ryeScene(s,X,Y,w);northWheat(X,Y,w,false);}
  if(id==='ring')northBattleDraw(X,Y,w);
  if(id==='forge')slagFlow(s,X,Y,w);
  if(id==='pass')northColdArt(X,Y,w);
  if(id==='web')silkDraw(s,X,Y,w);
  if(id==='wild')northWeave(X,Y,w);
  if(id==='prison')gaolBack(s,X,Y,w);
  if(id==='bone')naveBack(s,X,Y,w);
  northStoryDraw(X,Y,w);duelDraw('back',X,Y,w);
  if(id==='web'||id==='prison')northCaches(X,Y,w,true);
}
function sagaFront(X,Y,w,dt,SX,SY,show,vis){
  const s=northR();if(!s)return;const h=V.h,id=s.id;
  if(id==='forge'){drawFloes(SX,SY);slagCracks(s,X,Y,w);}
  if(id==='refuge'){courtDeck(X,Y,w);courtBirdDraw(s,X,Y,SX,SY);}
  if(id==='harvest')northWheat(X,Y,w,true);
  if(id==='prison')gaolFront(s,X,Y,w,h,SX,SY);
  if(id==='bone')naveFront(s,X,Y,w,h);
  if(id==='pass')northSnow(X,Y,w,h);
  if(s.dark>.01&&(id==='wild'||id==='bone'))wildDusk(s,X,Y,w,h,vis);
  else if(s.dark>.01){
    g.globalAlpha=Math.min(.91,s.dark*.91);
    const noon=id==='harvest'&&vis?.find(f=>f.saga==='noon'&&!f.dead);
    if(!noon||!sagaLordArt.veil(noon,w,h,SX,SY))northPixel(0,0,w,h,'#06070a');
    g.globalAlpha=1;
    const x=X(P.x),y=Y(P.y)-30;
    glowAt(g,x,y,49,'234,190,126',.19);
    if(vis?.some(f=>f.school==='dark'))northVisor(SX,SY,s.dark);
    for(const f of vis||[])if(!f.dead&&f.eyes?.length){
      for(let i=0;i<f.eyes.length;i+=2)northPixel(X(f.wx(f.eyes[i])),Y(f.wy(f.eyes[i+1])),2,1,'#acf1e0');
    }
  }
  northTrim(X,Y,w);northMageDraw(X,Y,w);northMagicDraw(X,Y,w);
  if(G.inBoss)northLordFront(X,Y,w);
}
/* Слова идут по камню под ногами. Слева от них — ячейки,
   на телефоне с двух сторон — кувырок и круг движения. */
function sagaCellEdge(){
  if(V.touch||!hasCells())return 6;
  return 9+38*(1+Number(gunOn())+Number(!!(BAG.quick&&BAG.goods[BAG.quick]>0)));
}
function sagaLines(s,limit){
  const c=s.caption;
  if(c?.text===s.legend&&c.limit===limit)return c;
  // Не оставляем на последней строке одно короткое слово.
  const text=s.legend;
  let lines=wrapText(text,limit),lo=Math.floor(textWidth(text)/lines.length),hi=limit;
  while(lines.length>1&&lo<hi){
    const mid=(lo+hi)>>1,trial=wrapText(text,mid);
    if(trial.length>lines.length)lo=mid+1;
    else{lines=trial;hi=mid;}
  }
  return s.caption={text,limit,lines,width:Math.max(...lines.map(textWidth))};
}
function sagaLegendBox(s,w,h){
  const pad=V.touch&&V.land,foot=rn(V.gy+V.eh+P.y),use=G.prompt&&P.state==='move';
  const l=pad?V.barL+2:sagaCellEdge(),r=pad?V.barR-2:w-6;
  // Сенсорные кнопки действия занимают неизменное место над двумя строками.
  const room=V.touch&&!V.land?0:r-l;
  if(room>=118){
    const {lines,width}=sagaLines(s,Math.min(326,room-14));
    const W=width+14,H=lines.length*11+6,y=h-H-3;
    const x=clamp(rn((w-W)/2),l,r-W);
    if(W<=room&&y>=foot+3&&(!use||(pad?lines.length<=2:y>=foot+20))){
      if(use&&!pad)s.promptCap=y-18;
      return {x,y,W,H,lines,dy:11,up:3};
    }
  }
  // Вертикальный экран и спуск мимо камеры. Внизу уже руки или лестница.
  const {lines,width}=sagaLines(s,Math.max(100,Math.min(337,w-30)));
  const W=width+18,H=lines.length*12+9,x=rn((w-W)/2);
  const y=V.land?Math.max(43,s.id==='pass'&&w<355?66:0):Math.max(73,rn(.19*h));
  if(!V.land&&y+H>V.gy-121){
    // Почти квадратный экран. Верх щита здесь на уровне полосы здоровья.
    const gap=h-(62+94*V.k+(use?(G.prompt.alt?112:54):0))/V.css;
    const H=lines.length*11+6,v=V.gy+4;
    if(v+H<gap&&foot+1<=v)return {x,y:v,W,H,lines,dy:11,up:3};
  }
  return {x,y,W,H,lines,dy:12,up:5};
}
/* Когда между полосой здоровья и углями слишком узко, карточка
   ложится под полосой со стороны, противоположной герою. После
   первых двух строк текст занимает и место под иконкой. */
function sagaSideCard(c,it,small,dur){
  const limit=clamp((V.w>>1)-32,106,187),name=it.name+(c.n>1?' × '+c.n:'');
  const head=wrapText(name,limit-41),body=[];
  if(!small){
    let line='';
    for(const word of it.what.split(' ')){
      const q=line?line+' '+word:word;
      const room=limit-(body.length+head.length<2?41:12);
      if(line&&textWidth(q)>room){body.push(line);line=word;}
      else line=q;
    }
    if(line)body.push(line);
  }
  const lines=head.concat(body),W=Math.min(limit,Math.max(...lines.map((l,i)=>textWidth(l)+(i<2?41:12))));
  const H=Math.max(32,10+11*lines.length),a=clamp(Math.min(c.t*7,(dur-c.t)*5),0,1);
  if(c.right==null)c.right=P.x-V.ex<V.w*.39;
  const x=c.right?V.w-6-W:6;
  let y=HS.low+(G.shelf||0)+6;
  if(c.right)y=Math.max(y,Math.ceil((12+38*V.k)/V.css));
  else if(LAND.id==='pass'&&V.w<355)y=Math.max(65,y);
  g.globalAlpha=a;plaque(x,y,W,H,'bronze');g.drawImage(icon(c.id),x+5,y+4);
  for(let i=0;i<lines.length;i++)drawText(g,lines[i],x+(i<2?35:6),y+5+i*11,i<head.length?hex('#ffd975'):CREAM);
  g.globalAlpha=1;
}
// Редкие реплики при ответе на действие рыцаря. Не вытесняем подсказку,
// разговор или счёт волны. Попытки покричать за краем кадра не копим.
function northAside(f,key){
  const s=northR();
  if(!s||!LAND.north||G.mode!=='play'||P.state==='die'||G.inBoss||s.battle?.active||
    G.banner||G.tip||G.read||G.lesson||G.trans||G.cards.length||G.prompt||
    s.legendT>0||s.battleWords?.has(key)||G.time-(s.mutterAt??-30)<10||
    f.dead||f.gone||f.fake||f.minion||f.waveUnit||
    Math.abs(f.y-P.y)>72||Math.abs(f.x-P.x)>179||Math.abs(f.x-G.cam.x-G.kx)>V.w/2-4||
    DEEP&&walled(f.x,P.x,f.y,P.y))return false;
  (s.battleWords??=new Set()).add(key);
  s.mutterAt=G.time;
  return s;
}
function northMutter(f,key,text){
  const s=northAside(f,key);
  if(!s)return false;
  s.murmur={f,key,at:G.time,legend:nameOf(f)+' — '+text};
  return true;
}
function northMurmur(s,w,h){
  const m=s.murmur;
  if(!m)return;
  const t=G.time-m.at,{f}=m;
  if(t>2.42||t<0||f.dead||f.gone||G.cards.length||G.prompt||
     s.legendT>0||G.inBoss||P.state==='die'||Math.abs(f.x-P.x)>228||
     G.foes.some(a=>a.mini&&a.shownBar?.())){
    s.murmur=null;return;
  }
  const {x,y,W,H,lines,dy,up}=sagaLegendBox(m,w,h);
  // Случайная фраза не должна накрывать голову в тесном проходе.
  const feet=V.gy+V.eh;
  if([P,...G.foes].some(a=>!a.dead&&a.x-V.ex>x-12&&a.x-V.ex<x+W+12&&
    feet+a.y+2>y&&feet+a.y-(a.mid||22)*2-8<y+H))return;
  g.save();g.globalAlpha*=clamp(Math.min(t*9,(2.42-t)*4),0,1);
  plaque(x,y,W,H,'bronze');
  for(const [i,l] of lines.entries())drawText(g,l,rn(x+W*.5),y+up+i*dy,CREAM,.5);
  g.restore();
}
function sagaHud(w,h,dt){
  const s=northR(),b=s?.battle;if(!s)return;
  s.promptCap=null;
  if(G.mode!=='play'||G.trans||G.lesson||P.state==='die')return;
  if(s.id==='pass')passMeter(s,w,h);
  if(s.murmur&&(G.banner||G.tip||G.read||b?.active||s.legendT>0))s.murmur=null;
  if(G.banner||G.tip||G.read)return;
  if(s.murmur)northMurmur(s,w,h);
  if(b?.active){
    if(b.ford){fordCount(b,w,h);return;}
    cupScore(w,b);
  }else if(s.legendT>0&&s.legend&&!G.inBoss&&!G.foes.some(f=>f.mini&&f.shownBar?.())){
    if(V.touch&&G.cards.length)return;
    const {x,y,W,H,lines,dy,up}=sagaLegendBox(s,w,h);
    g.globalAlpha=Math.min(1,s.legendT*3);plaque(x,y,W,H,'bronze');
    const ink=hex('#f6d996');
    for(let i=0;i<lines.length;i++)drawText(g,lines[i],rn(x+W*.5),y+up+i*dy,ink,.5);
    g.globalAlpha=1;
  }
}
