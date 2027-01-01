// Одна медная дужка на каждого человека. Сверяем пиксели
// обоих состояний с камерой на бумаге, в том числе при смене яруса.
const x=GAOL_REGISTER;
await testPlace('prison',x,'move',-GAOL.D);
const T=G.taken,{A,B,C:low,D}=GAOL,heights=[A,B,low,low+62],v=V.gy;
G.foes=[];G.roam=false;G.bossDead=G.inBoss=false;
G.passK=1;T['guide-prison']=1;T.jump=T.parry=1;
for(const r of ROOMS)delete T['r.'+r.id];
hereAt(x,D);
use('на замках');
check('нет меток в чужих камерах',G.mode==='saga'&&[...curUi().querySelectorAll('.refuge-choice')].every(b=>b.disabled));
clickText('Отойти');
for(const r of ROOMS)T['r.'+r.id]=1;
const pix=(c,x,y)=>new Uint32Array(c.getContext('2d').getImageData(x,y,1,1).data.buffer)[0];
const touch=mask=>{for(const [i,k] of GAOL_LOCKS.entries())T[k]=(mask>>i)&1;};
for(const h of [132,160,197,v]){
  V.gy=h;P.y=-A;buildPassage();
  const slots=W.jamb.lockRail.slots;
  if(slots.length!==4)throw Error('пропал замок');
  const end=PASS.eye+52-PASS.oy;
  if(!pix(gateFar,PASS.x0-PASS.ox+4,end-1))throw Error('опора на чужом ярусе');
  for(const [u,X,k,ice] of GAOL_SCONCES){
    if(!W.flames.some(([a,b,c])=>a===X&&b===k+D&&c===ice))throw Error('холодный огонь '+X);
    for(const z of [15,21]){
      const x=X-9,y=-D-k+z;
      if(pix(W.back,x,WORLD_UP+y)!==HUE.iron[5]||pix(W.front,x,WORLD_UP+y)||
          x-PASS.ox<PASS.w&&pix(gateNear,x-PASS.ox,y-PASS.oy))throw Error('анкер загорожен '+x);
      for(let i=Math.min(x,u+10);i<=Math.max(x,u+10);i++)
        if(!pix(W.back,i,WORLD_UP+y))throw Error('не хватает опоры '+i);
    }
  }
  for(let n=0;n<16;n++){
    touch(n);
    const notes=[];
    SFX.nameIrons(1,.5,{o:q=>{if(q.d===.8)notes.push(rn(q.dl/.14));},n:()=>{}});
    if(notes.reduce((mask,i)=>mask|1<<i,0)!==n)throw Error('голоса дужек '+n);
    const pic=LINTELS.prison.near(gateNear),keys=gaolWards();
    for(const [i,[a,b]] of slots.entries()){
      const open=!!(n&1<<i);
      if(!!keys[i].open!==open||pix(pic,a,b+1)!==GAOL_RUST[open?7:5])throw Error('замок '+i+' · '+h+' маска '+n);
      if(pix(pic,a+3,b-1)!==(open?GAOL_BAR[2]:GAOL_BAR[3]))throw Error('дужка '+i+' · '+n);
    }
    if(n===0&&pic!==gateNear)throw Error('кэш пустых камер');
  }
  check('анкеры и четыре замка · 16 вариантов при высоте '+h,true);
}
hereAt(x,D);
for(const [i,o] of gaolWards().entries()){
  touch((1<<i)-1);use('имена');
  const row=curUi().querySelectorAll('.refuge-choice');
  check('четыре имени · '+o.name,row.length===4&&!row[i].disabled&&row[i].textContent.includes(o.name));
  row[i].click();
  check('отмечена камера '+o.name,G.mode==='play'&&northPin()?.h===heights[i]&&northPin().x===o.x);
  hereAt(o.x,D);drawFrame(.025);
  check('метка не снята этажом ниже',northPin()?.x===o.x);
  hereAt(o.x,o.h);drawFrame(.025);
  check('у камеры',!northPin());
  hereAt(x,D);
}
for(const n of [0,5,15]){
  touch(n);northR().legendT=0;stillShot('register-'+n);
}
use('имена');check('на свободе все',curUi().textContent.includes('4 из 4'));
clickText('Отойти');hereAt(1941,D);
check('отдельный вход в туман',G.prompt?.s.includes('туман'));
