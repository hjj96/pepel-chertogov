'use strict';
/* Договор с рисунком всадника. В доле .295 удар приходится на
   острие клыка, после спешивания — на кисть или на боёк копья.
   Положение проверяется и в сторону ворот, и в сторону горы. */
function thunderWake(f,again){
  const s=northR();
  f.face=-1;
  f.begin('wake',again?1.38:2.33);
  f.nestX=ARENA.x0+clamp(rn(V.w*.62),192,274);
  f.x=f.nestX+88;f.y=155;
  f.camTo=P.x+(f.nestX-P.x)*.47;
  f.aero=0;s.once.echo=false;s.drift=[];
  s.marks=[];s.bolts=s.bolts.filter(q=>q.src?.boss);
  f.cd=.25;snd('passGust',f.nestX,.52);
}
function thunderMist(f,k=1){
  const s=northR(),dir=f.face;
  s.drift.push({x:f.x-dir*27,y:ground(f.x),age:0,k,dir,seed:rn(f.duelT*96)});
  if(s.drift.length>5)s.drift.shift();
  snd('passGust',f.x,.72*k);
}
function thunderWing(f){
  const u=f.anim,s=northR();
  if(f.state==='wake'){
    // Перед броском из облака сначала видно золотой гребень.
    f.aero=smooth((u-.04)/.28);
    f.x=f.nestX+rn(88*(1-smooth(u/.86)));
    f.y=135*(1-smooth((u-.055)/.65))-19*Math.sin(Math.PI*smooth((u-.23)/.77));
    if(u>.28&&!f.wakeSound){f.wakeSound=true;thunderMist(f);snd('growlB',f.x,.83);}
    if(u>.57&&!f.wakeFlash){f.wakeFlash=true;s.sheet=.27;snd('rumble',f.x);}
    if(u>=1){f.y=0;f.aero=1;delete f.camTo;f.begin('move',1);}
    return true;
  }
  if(f.state==='bank'){
    // Полуоборот — под облаком. До и после него видно, куда
    // нырнула голова и на какой стороне она появится.
    const plunge=smooth(u/.43),rise=smooth((u-.53)/.47);
    f.aero=1-smooth((u-.13)/.27)+smooth((u-.54)/.25);
    f.x=lerp(f.startBank,f.endBank,smooth((u-.1)/.8));
    f.y=(plunge-rise)*112;f.fly=u>.12&&u<.91;
    if(u>.47)f.face=f.bankFace;
    if(u>.59&&!f.bankMist){f.bankMist=true;thunderMist(f,.88);}
    if(u>=1){
      f.y=0;f.aero=1;f.cd=.09;f.begin('move',1);
      delete f.camTo;
    }
    return true;
  }
  if(f.state==='change'){
    if(u>.23&&!f.offSaddle){
      f.offSaddle=true;thunderMist(f,1.3);
      f.leapOff=f.x;
      // Оттолкнувшись от седла, уйти на шаг от клинка. Прижатого
      // к краю всадника оставляем на месте.
      f.stepBack=clamp(54-f.dist(),0,37)*-f.toP();
      snd('growlB',f.x,.58);
      s.marks=s.marks.filter(m=>m.src!==f||m.done);
    }
    if(f.offSaddle)f.x=northArenaX(f.leapOff+f.stepBack*smooth((u-.23)/.48),20);
    if(u>.71&&!f.landed){
      f.landed=true;thunderMist(f,.47);
      FX.ring(f.x,f.y-5,43,'#a8defa',.28);snd('slam',f.x,.66);shake(2.4);
    }
    return false;
  }
  // Третий круг. Не обрываем начатую атаку, не забираем время на добивание.
  // Пасть запоминает место заранее. Следом бьёт гром туда, где рыцарь
  // закончил уклонение. До следующего нырка обязательно три обычных приёма.
  if(f.state==='move'&&f.phase>=2&&f.hp<=f.hpMax*.25&&f.beat>=(f.nextDive||0)){
    f.phase=3;f.nextDive=f.beat+3;f.face=f.toP();
    f.biteX=northArenaX(P.x,11);
    f.surfDir=f.biteX<ARENA.x0+89?-1:f.biteX>ARENA.x1-89?1:-f.face;
    f.begin('tide',2.55);f.action='tide';f.unblock=false;
    snd('growlB',f.biteX,.81);
    return true;
  }
  if(f.state==='tide'){
    const x=f.biteX,dir=f.surfDir;
    if(f.t>=.47&&!f.surf){
      f.surf=true;thunderMist({x,face:dir,duelT:f.duelT},.68);
    }
    if(f.t>=1.14&&!f.hit){
      f.hit=true;
      const aim=northArenaX(P.x,9);
      FX.sparks(x,-11,dir,12);snd('slam',x,.74);shake(2.2);
      if(Math.abs(x-P.x)<31&&P.y>ground(x)-39)
        northDamage('storm',{src:f,x:x-dir*34,dmg:24,stam:30,push:108,parry:true,cut:-17});
      if(f.state!=='tide')return true; // парирование срывает вызов
      f.callMark=northOmen('storm',aim,1.04,21,{dmg:26,src:f});
      snd('glint',aim,.83);
    }
    if(u>=1){f.cd=.28;f.begin('kneel',1.25);}
    return true;
  }
  if(f.phase===1&&f.state==='move'&&f.face!==f.toP()&&f.dist()>11&&G.ft>(f.bankWait||0)){
    f.startBank=f.x;f.bankFace=f.toP();f.bankWait=G.ft+4.4;
    f.endBank=northArenaX(P.x-f.bankFace*111,f.r+8);
    f.camTo=lerp(P.x,f.endBank,.37);f.bankMist=false;
    f.begin('bank',.94);thunderMist(f);
    return true;
  }
  return false;
}
function thunderAction(f,k,d){
  if(k==='rush'&&d<93)return f.phase===1?'swing':'cast';
  if(k==='shot'&&d<61)return f.phase===1?'cast':'swing';
  if(k==='leap'&&d>223)return 'rush';
  if(k==='swing'&&d>151)return 'shot';
  return k;
}
function thunderAim(f){
  const x=f.x,dir=f.face,turn=f.phase>=2;
  const count=turn?3:2,y=ground(x);
  const a=northArenaX(f.targetX,8),to=Math.sign(x-a)||-dir;
  const positions=[a,a+to*64,a-to*64];
  if(positions[2]<ARENA.x0+7||positions[2]>ARENA.x1-7)positions[2]=a+to*128;
  if(positions[1]<ARENA.x0+7||positions[1]>ARENA.x1-7){positions[1]=a-to*64;positions[2]=a-to*128;}
  const chain={};f.chainCast=chain;
  const order=positions.slice(0,count).map(p=>northArenaX(p,7)).sort((a,b)=>a-b);
  for(let i=0;i<count;i++){
    const u=northArenaX(positions[i],7);
    // Порядок ударов остаётся прежним. Короткий медный след связывает
    // соседние знаки на земле слева направо, без двойной отрисовки.
    northOmen('storm',u,f.dur+.142+i*(turn?.29:.33),20,
      {dmg:26,src:f,chain,nextX:order[order.indexOf(u)+1]});
  }
  snd('glint',a,.71);lamp(x,y-48,62,'#67c7f6',.4);
}
// Если всаднику сбили руку до выпуска, жёлтые зубцы гаснут на месте.
// Отбитая молния размыкает только свой ряд, не трогая погоду и мачты.
function thunderOpen(f,chain,reflected){
  let count=0;
  for(const m of northR().marks)if(m.src===f&&m.chain===chain&&!m.done){
    m.done=true;m.t=m.delay;m.earth=true;count++;
  }
  if(count&&reflected){
    lordSpeak(f,'ground');
    snd('tapIron',f.x,.6);
  }
}
function thunderLink(m,x,y){
  if(m.earth){
    const k=clamp((m.t-m.delay)/.34,0,1);
    g.save();
    g.globalAlpha=1-k*k;
    for(const d of [-1,1]){
      const a=x+d*(m.r+2);
      northLine(a,y-2,a-d*(3+4*k),y-7+5*k,'#7c5629',2);
      northLine(a,y-3,a-d*(3+4*k),y-8+5*k,'#ffe7a4');
      for(let j=0;j<4;j++)northPixel(x+d*(6+j*4+10*k),y-3-(9+j*2)*Math.sin(Math.PI*k),2,1,'#ffecaf');
    }
    g.restore();return;
  }
  if(m.done||m.nextX==null||!northR().marks.some(q=>!q.done&&q.chain===m.chain&&q.x===m.nextX))return;
  const len=m.nextX-m.x-2*(m.r+2),mid=x+(m.nextX-m.x)/2;
  for(let i=-1;i<=1;i+=2){
    northLine(mid+i*2,y-2,mid+i*len/2,y-2,'#633c38',2);
    northLine(mid+i*2,y-2,mid+i*len/2,y-2,'#dfa562');
  }
  northPixel(mid-2,y-4,5,4,'#a86d42');northPixel(mid-1,y-4,3,2,'#ffeba2');
}
function thunderShot(f){
  const mounted=f.phase===1;
  const x=f.x+f.face*(mounted?45:27),y=f.y-(mounted?27:31);
  const b=northAtP(f,'storm',mounted?243:278,mounted?21:18,0,{x,y,fromX:x,fromY:y});
  FX.ring(x,y,16,'#a2f9ff',.23);lamp(x,y,65,'#82c4ff',.5);
  return b;
}
function thunderCloud(s,dt){
  if(!s.drift?.length)return;
  for(const a of s.drift)a.age+=dt;
  if(s.drift[0].age>1.15)s.drift.shift();
}
function thunderFog(X,Y,w){
  const s=northR();if(!s?.drift?.length)return;
  g.save();
  for(const q of s.drift){
    const u=clamp(q.age/1.15,0,1),x=X(q.x),y=Y(q.y);
    if(x<-245||x>w+245)continue;
    for(let i=0;i<32;i++){
      const d=i%2?-1:1,depth=hash2(i,1,q.seed);
      const h=7+22*depth;
      const v=y+1-rn(Math.sin(u*Math.PI)*(5+depth*18)*q.k);
      const a=x+d*(19*depth+rn((.35+hash2(i,2,q.seed))*134*easeOut(u)*q.k));
      const r=rn(h*(1.15-.54*u)),z=rn(h*.35);
      g.globalAlpha=(G.calm?.21:.58)*Math.min(1,8*u)*(1-u)*(.39+depth*.61);
      for(let j=0;j<z;j++){
        const d=rn(r*Math.sqrt(Math.max(0,1-(1-j/z)**2)));
        northPixel(a-d,v+j,d*2,1,j===0?'#d8f8ff':j<z*.4?'#b8d5df':'#8fabbe');
      }
    }
  }
  g.restore();
}
