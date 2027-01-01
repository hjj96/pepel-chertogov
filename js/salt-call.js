'use strict';
/* Две склянки при отходе, одна при возвращении. Поднявший якорь
   сам решает, рассказывать ли семье, кто пришёл с приливом. */
const SALT_BELL=1427,SALT_ASTRID=1417;
const SALT_COAT=ramp('#101619 #192429 #264043 #3b5f60 #628588 #85a9a7');
const SALT_WOOL=ramp('#332722 #6a523c #9a7453 #bb9769 #ead6a6');
headArt('astrid',[
  '...1122333....',
  '..112233444...',
  '..1233444544..',
  '.11234455544..',
  '112345DD55s4..',
  '12344DDsbbss..',
  '234452DswwssS.',
  '123454DswwssS.',
  '.23444DssssSS.',
  '..1234DDSzsss.',
  '...123DDssStS.',
  '....1DD.Ssss..',
  '.....2..SSSS..'
],{1:SALT_COAT[1],2:SALT_COAT[2],3:SALT_COAT[3],4:SALT_COAT[4],5:SALT_COAT[5],
  D:SALT_WOOL[2],b:SLV.rope[1],z:hex('#b67e5c'),t:hex('#8e4937')});
LOOK.astrid={...LOOK.nsolv,head:'astrid',headY:3,torso:cloth(three(SALT_COAT)),
  sleeve:three(SALT_COAT),cuff:three(SALT_WOOL),tails:[],
  fx:{chest(b,q){
    const {cx,cy,hx,hy,w}=q,D=SALT_COAT,F=SALT_WOOL;
    const at=gown(b,q,D,{y0:-5,w0:1,w1:8,lift:2,lines:[-.7,-.32,.1,.76]});
    seam(b,at,.88,-.96,.97,F[2]);seam(b,at,.97,-.97,.98,D[4]);
    b.poly([cx-w-1,cy-2,cx+w,cy-2,hx+w,hy+2,hx-w,hy+2],D[3]);
    b.poly([cx-w-2,cy-2,cx,cy+3,cx+w+1,cy-2,hx+w+2,hy+2,hx-w,hy-3],F[1]);
    b.path([cx-w,cy-1,cx+1,cy+6,cx+w,cy],F[3],2);
    b.path([cx-w,cy-2,cx+1,cy+4,cx+w,cy-1],F[4]);
    b.line(hx-w,hy-1,hx+w,hy+1,F[0],2);
    b.ellipse(cx+1,cy+4,2,2,SALT_RIM[4]);b.set(cx+1,cy+4,SALT_RIM[1]);
    for(const d of [1,3])b.rect(hx+d,hy,1,7,D[4]);
  }}};
function saltMeet(){
  const T=G.taken;
  if(!T.metAstrid){T.metAstrid=1;saveGame();}
  const action=el('div','saga-actions');
  const gone=!!T.drowned,back=!!T.saltHome;
  const line=T.saltWidow?'Когда на броде запоют рога, ищи меня на берегу. Если вода поднимется, заберу раненых на лодку.':
    back?'За столько зим я впервые услышала, как закипает котёл. Сколько ни вслушивалась, всё прибой да прибой. Теперь можно и на вёсла.':
    gone?'Якорь этот был на лодке мужа. Я сама вила для него канат. Ударь в рынду один раз. Так он всегда просил меня выносить хлеб.':
    T.saltAway?'Он опустил щит? Значит, узнал. Если не справишься, подруби швартов за кормой. Пускай мачта ляжет на левый борт.':
    'Три зимы ставлю на стол две миски. В тумане у пристани всё бродит мой кормчий. Дважды ударь в рынду наверху. Может, ещё помнит, как мы уходили в море.';
  if(back&&!T.saltWidow)action.append(sagaBtn('Позвать на брод',()=>{
    T.saltWidow=1;T.rustKeys=(T.rustKeys||0)+1;
    snd('got');saveGame();sagaClose();northWhisper(SALT_ASTRID,'Железный ключ');
    northTell('Астрид несёт вёсла к броду. Ключ с пояса кормчего откроет одну камеру в Казематах.',6);
  },'main'));
  else if(!back)action.append(sagaBtn(!T.saltAway||gone?'Где рында?':'Где швартов?',()=>{
    if(!T.saltAway||gone)northMark('holm2',SALT_BELL,87,'Рында на крыше · '+(gone?'один удар':'два удара'));
    else northMark('holm2',SALT_PIN,0,'Швартов');
    snd('ui');sagaClose();northTell('Астрид показала место на карте.',3.1);
  },'main'));
  action.append(sagaBtn('Проститься',sagaClose));
  sagaOpen('refuge-invite',[el('h2','','Астрид'),sagaNode('north-status','Сетевая мастерица'),
    sagaNode('north-talk','«'+line+'»'),action]);
}
SFX.shipBell=(v,p,a)=>{
  for(const [m,d,k] of [[1,2.4,.51],[1.51,1.4,.26],[2.12,1.68,.22],[3.3,.73,.11],[4.05,.42,.09]]){
    a.o({f:412*m,d,v:v*k,pan:p});
  }
};
function saltRing(s){
  if(s.bellTime>.86)return 0;
  const T=G.taken,x=SALT_BELL;
  s.bellTime=1.38;s.bells++;
  snd('shipBell',x,.87);FX.ring(x,-117,42,'#ffde84',.69);shake(.65);
  if(T.drowned&&!T.saltHome){
    T.saltHome=1;saveGame();s.light=4;
    northTell('Ответа нет. В рыбацком доме на столе осталась одна миска.',5.3);
    return 1;
  }
  if(T.saltAway||T.saltHome)return 1;
  if(s.bells<2){northTell('Со стороны воды отозвалась цепь.',2.6);return 1;}
  T.saltAway=1;saveGame();snd('chain',x+71);
  northTell('Две склянки. Кормчий вспомнил дорогу домой.',4.8);
  return 1;
}
function saltListen(s,dt){
  s.bellTime=Math.max(0,s.bellTime-dt);
  if(s.light>0)s.light-=dt;
  const f=s.helmsman;
  if(G.taken.saltAway&&f&&!f.dead&&!f.saltKnew&&Math.abs(P.x-f.x)<155){
    f.saltKnew=true;
    f.guarding=()=>false;
    f.wake();f.cool=2.6;f.haltTime=1.8;
    const run=f.update;
    f.update=dt=>{
      if(f.haltTime>0&&!f.dead&&(f.state==='idle'||f.state==='alert')){f.haltTime-=dt;return;}
      if(f.state!=='idle'&&f.state!=='alert')f.haltTime=0;
      run(dt);
    };
    northTell('«Астрид…»',2.2);snd('shipBell',f.x,.23);
  }
}
function saltCabin(B){
  const r=SALT_R,U=WORLD_UP,t=U-136,F=U-2;
  for(const u of [SALT_BELL-15,SALT_BELL+15]){
    stanchion(B,u,U-87,t+1,5,u);brace(B,u,t+16,SALT_BELL,t+2,3,121);
    for(let i=0;i<3;i++)B.rect(u-3,t+8+i*2,7,1,RAFT_NET[i%2+1]);
  }
  joist(B,SALT_BELL-20,SALT_BELL+21,t,6,2282);
  B.rect(SALT_BELL-4,t+2,9,5,HUE.iron[1]);B.rect(SALT_BELL-3,t+3,7,3,HUE.iron[4]);
  B.rect(SALT_BELL-1,t+4,3,2,HUE.iron[1]);
  ashOn(B,SALT_BELL-19,SALT_BELL+20,()=>t,548,.62);
  for(const x of [1364,1382])stanchion(B,x,F,F-14,4,x,{r});
  joist(B,1361,1387,F-16,4,43,{r});
  B.rect(1363,F-19,9,3,RAFT_NET[2]);B.line(1362,F-20,1372,F-20,SALT_WOOL[4]);
}
function saltCabinLife(s,X,Y,w){
  if(X(1400)<-80||X(1400)>w+80)return;
  const h=G.taken.saltHome;
  if(!h){
    northPixel(X(1375),Y(-21),8,3,'#937441');
    northPixel(X(1374),Y(-22),10,1,'#e1c98b');
  }else if(SALT_ROOMS[1].k>0){
    addLight(1376,-35,84,'#ffe0a4',.51*smooth(SALT_ROOMS[1].k),.22);
    if(s.light>0&&Math.random()<.2)FX.embers(1388,-33,1,18);
  }
  refugeFolk('astrid',SALT_ASTRID,ground(SALT_ASTRID),P.x<SALT_ASTRID?-1:1);
  if(!G.taken.saltWidow){
    const x=X(SALT_ASTRID),y=Y(-57)+rn(Math.sin(2.4*G.t));
    northPixel(x-1,y,3,4,'#291806');northPixel(x,y,1,4,'#ecbd6c');
    if(h)northPixel(x-2,y+2,5,1,'#ffdf84');
  }
  const v=s.bellTime,d=Math.sin(v*16)*v*.28;
  g.save();g.translate(X(SALT_BELL),Y(-131));g.rotate(d);
  g.drawImage(made('salt-bell',()=>{
    const b=new Buf(24,38),r=ramp('#2c1f1b #5d4431 #7f6247 #b69162 #e7c585 #ffebb1');
    b.rect(11,0,3,6,r[0]);b.line(12,1,12,5,r[4]);
    b.rect(11,18,3,16,r[1]);b.rect(12,19,1,16,r[3]);b.ellipse(12,35,2.3,2,r[4]);
    for(let j=0;j<20;j++){
      const n=rn(5+3*(j/20)**2+(j>=17?2:0)-(j<2?2:0));
      for(let i=-n;i<=n;i++)b.set(i+12,4+j,r[Math.abs(i)===n||j===19?0:j===3||j===15||j===18?4:i< -2?1:i===3?4:i>0?3:2]);
    }
    b.path([10,14,12,10,14,14,12,12,12,17],r[5]);b.outline(INK);
    return b.canvas();
  }),-12,0);g.restore();
}

/* Подъёмная сеть идёт вверх на блоке. Когда киль рыбы перевалит
   через обруч, она уйдёт под мостки у следующей сваи. */
function saltLiftingNet(s,x,y,done){
  const k=s.leap?1-s.leap/2.6:done?1:0;
  const u=smooth(clamp(k/.31,0,1)),v=smooth(clamp((k-.22)/.78,0,1));
  g.drawImage(made('salt-dipper',()=>{
    const b=new Buf(75,88),r=SALT_R;
    stanchion(b,14,87,9,7,111);joist(b,9,65,10,6,69);
    brace(b,16,39,42,14,5,21);joist(b,6,21,76,6,71);
    for(let j=0;j<7;j++)b.rect(9,15+j*2,11,1,RAFT_NET[j%2+1]);
    // Шнур идёт от барабана через малую направляющую к блоку.
    b.path([6,56,6,14,10,10,41,9,47,15],RAFT_NET[0],3);
    b.path([6,56,6,14,10,10,41,9,47,15],RAFT_NET[2]);
    for(const [a,i] of [[4,1],[3,4],[2,2],[1,5]])b.ellipse(10,14,a,a,r[i]);
    for(const [a,i] of [[6,1],[5,4],[4,2],[2,5],[1,1]])b.ellipse(41,15,a,a,r[i]);
    for(const [a,i] of [[9,1],[8,3],[6,1],[5,5],[2,1]])b.ellipse(14,56,a,a,r[i]);
    b.outline(INK);return b.canvas();
  }),x-37,y-87);
  const a=x+10,b=y-35-rn(18*u),rot=4*u;
  const ex=rn(x-23+12*Math.sin(rot)),ey=rn(y-31+12*Math.cos(rot));
  northLine(x-23,y-31,ex,ey,'#c4a364',2);
  northPixel(ex-1,ey-1,4,4,'#291806');northPixel(ex,ey,2,2,'#b59260');
  northLine(a,y-72,a,b-14,'#ba9358');
  for(const side of [-1,1]){
    northLine(a,b-14,a+side*16,b,'#9b7952');
    northLine(a,b+2,a+side*16,b,'#c9a365',2);
  }
  g.drawImage(made('salt-net',()=>{
    const b=new Buf(39,31);
    for(let j=0;j<=25;j++)for(let i=-16;i<=16;i++){
      const n=rn(16*Math.sqrt(1-(j/26)**2)-2*Math.sin(j/29*Math.PI));
      if(Math.abs(i)>n)continue;
      if(Math.abs(i)===n||(i-j)%6===0||(i+j)%6===0)b.set(19+i,j+2,RAFT_NET[i<0?1:2]);
    }
    for(let i=-14;i<=14;i+=7)b.rect(18+i,1,3,4,SALT_RIM[i>0?4:3]);
    return b.canvas();
  }),a-19,b);
  if(done&&!s.leap)return;
  // Рыба выходит из сети, огибает верх фонаря и ныряет перед
  // бочкой. Поворачиваем вдоль касательной, без рывка у обруча.
  const fx=a+rn(106*(1-(1-v)**2.5)),wave=Math.PI*v;
  const fy=b+14+rn(49*v-88*Math.sin(wave)+(G.calm?0:Math.sin(G.t*5)*1.5*(1-v)));
  const tilt=Math.atan2(49-88*Math.PI*Math.cos(wave),265*(1-v)**1.5);
  const dive=clamp((1-v)/.03,0,1);
  g.save();g.globalAlpha*=dive;g.translate(fx,fy);
  g.rotate(lerp(G.calm?0:.16*Math.sin(6*G.t),tilt,smooth(clamp((k-.12)/.12,0,1))));
  g.drawImage(made('salt-fish',()=>{
    const b=new Buf(28,16),r=SALT_RIM;
    b.poly([1,3,10,7,1,13,3,8],r[3]);b.poly([9,5,11,1,16,5,14,10,18,14,10,11],r[4]);
    b.ellipse(15,8,9,4,r[3]);b.ellipse(16,7,8,3,r[4]);
    b.ellipse(16,7,6,1,r[5]);b.rect(19,6,2,2,r[0]);b.set(15,6,r[0]);
    b.outline(INK);return b.canvas();
  }),-14,-8);
  g.restore();glowAt(g,fx,fy,22,'255,189,65',.39*dive);
}
