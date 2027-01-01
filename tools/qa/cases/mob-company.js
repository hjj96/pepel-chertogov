// Скриншот не проверит кадр выпуска, если его пропустили между отрисовками.
G.roam=true;G.taken.jump=G.taken.parry=G.taken['guide-ford']=1;
await testPlace("ford",380);
const s=northR();
P.x=548;P.y=0;G.calm=false;
const roles=['rune','seer','dark','mirror','puppet','clerk'];
const mages=roles.map(k=>sagaFoe(k,404,{aware:true,face:1}));
check('разная высота и крой',new Set(mages.map(f=>f.L.k)).size===roles.length);
check('отдельные навершия',new Set(mages.slice(0,5).map(f=>f.L.fx.tool().b)).size===5);
check('палитра материалов умещается в байт',VMAT.length<=256);
for(const [j,a] of mages.entries()){
  G.foes=[a];a.face=1;G.ft=2;G.t=2;
  let seen=0;
  for(let i=0;i<16+rn(a.castT*60);i++){
    G.t+=1/60;G.ft+=1/60;
    a.vx=i<14?-25:0;a.ph+=.14;
    a.state=i<16?'chase':'chant';a.t=(i<16?i:i-16)/60;
    a.simCloth(1/60);a.draw();
    if(a.lastP.lid>=.3){
      if(a.eyes.length!==4)throw Error('рукав на глазах '+roles[j]+' '+i);
      seen++;
    }
    const {w,h,d}=a.buf;
    for(let n=0;n<w;n++)if(d[n]||d[w*(h-1)+n])throw Error('обрезан посох '+roles[j]);
  }
  check(roles[j]+' · взгляд и посох',seen>48);
}
G.foes=[];
for(const q of GAOL_GUESTS){
  const guest={...q,h:0,x:512,d:1,left:0};
  guest.actor=gaolGuest(guest);
  let open=0;
  for(let i=0;i<96;i++){
    const u=i/95;G.ft=.31+4*u;P.x=512+(i<24?110:i<72?40:-40);
    guest.left=Math.max(0,u-.3)*2.65;guest.standK=i<24?.18:1;
    gaolFace(guest,x=>rn(x-512)+50,y=>rn(y)+85);
    if(guest.actor.eyes.length===4)open++;
  }
  check(q.name+' · подъём, передача, шаг и моргание',open>89&&open<96);
}
for(const key of ['egil','silkAslaug'])for(const x of [348,560]){
  const a=fordActor(key,238,-71);a.L.weapon='bow';
  const target={x,y:0,mid:25},u={a,target,x:a.x,y:a.y,t:1.09999,loose:-1,cool:2};
  for(let i=0;i<=66;i++){
    G.ft+=1/60;
    fordSupport(a,u.x,u.y,1,fordAim(a,target,Math.min(i/60,u.t)),'shoot',()=>62,()=>80);
  }
  const tip=[a.wx(a.tip[0]),a.wy(a.tip[1])];
  s.bolts=[];fordVolley({}, {arrows:[u]},1/30,[target]);
  const b=s.bolts[0];
  const err=Math.hypot(b.x-tip[0],b.y-tip[1]);
  check(key+' · вылет на '+x+', смещение '+err.toFixed(2),b.kind==='arrow'&&err<1.6);
}
for(const key of ['signe','gudrun','alvis']){
  const target={x:550,y:0,mid:23},a=fordActor(key,381,-30);
  const m={x:0,a,key,strike:.38,to:target};
  s.bolts=[];s.force={arrows:[],relief:[m],skiff:1,has:()=>false};
  const x=fordPuntX(s.force),y=fordPuntY(G.ft)-5;
  fordSupport(a,x,y,1,fordReliefPose(m,G.ft),'cast',()=>62,()=>80,.8);
  fordFriendStep(s,{count:3,attack:1},.0001,[target]);
  const b=s.bolts[0],err=Math.hypot(b.x-x-.8*(a.hand[0]-a.rx),b.y-y-.8*(a.hand[1]-a.ry));
  check(key+' · бросок с лодки '+err.toFixed(2),err<1.6);
}
