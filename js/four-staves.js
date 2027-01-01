'use strict';
/* Древки стихий. Ушко, обмотка и наконечник живут в координатах
   оружия. Руна на камне, в сумке и в воздухе имеет один рисунок. */
const STAFF_PRICE = {firestaff:680,icestaff:880,stormstaff:1100,windstaff:960};
const ELEMENT_STAVES = Object.keys(STAFF_PRICE);
{
  const school = {
    fire: ['Посох огня','Уголёк. Сильный — разрыв в толпе. Заряди до конца, чтобы огонь ударил второй раз.',
      'Огненный дождь','Три разрывных угля подряд. Можно менять цель между бросками.',
      '#501f23 #a54020 #ed6a21 #ffbc39 #fff29a #fffee3','flame',[4,5,3]],
    ice: ['Посох льда','Осколок. Сильный — пика навылет. При полном заряде из земли бьют ледяные зубцы.',
      'Зимняя гряда','Поднимает две гряды кристаллов навстречу друг другу. Примерзает даже топь.',
      '#12294d #255695 #429eca #7ad8f9 #ccfbff #ffffff','elIce',[3,5,4]],
    storm: ['Посох молнии','Искра. Сильный — разряд на двоих. Полный заряд бьёт до четырёх врагов и повторяет первый удар.',
      'Громовая вязь','Три быстрых разряда. Каждый может перекинуться на второго врага.',
      '#312344 #5d398b #8865ca #bc9cff #f4e0ff #ffffff','elStorm',[3,5,5]],
    wind: ['Посох ветра','Порыв отбрасывает. Сильный серп проходит сквозь ряд. Заряди, чтобы пустить вихрь.',
      'Встречный ветер','Две волны срывают стойку. Последний порыв отбрасывает уцелевших.',
      '#123337 #14615b #269880 #67d9a8 #c0ffdf #f5fffb','capeSnap',[2,5,2]]
  };
  const path = {...NORTH_SIGILS, storm:[3,-9,-5,1,1,1,-2,9,6,-2,0,-2,3,-9],
    wind:[-7,1,1,-7,7,-4,4,1,-2,1,-5,6,2,8,7,5]};
  const pal = {}, light = {};
  const gold = ramp('#412422 #764129 #ab6537 #df9d50 #ffdc8c');
  const steel = ramp('#1a222f #324359 #697d8b #adc5cd #f4f4dd');
  const bark = ramp('#24181d #492a22 #74402a #a86233 #cc975c');
  function mark(k, x, y, z) {
    return path[k].map((p,i)=>rn((i%2?y:x)+p*z));
  }
  function carve(k) {
    const b=new Buf(65,23), y=11, m=pal[k], band=k==='fire'||k==='storm'?gold:steel;
    b.rect(3,y-1,48,3,bark[1]);b.rect(4,y-1,46,1,bark[4]);b.rect(4,y,46,1,bark[2]);
    for (const x of [3,11,26,38,44]) {
      for (let j=0;j<5;j++)b.rect(x,y-2+j,x===3?4:2,1,band[[3,4,2,1,0][j]]);
    }
    for (let i=0;i<6;i++)b.line(14+i*2,y+1,15+i*2,y-1,bark[0]);
    b.set(4,y,m[3]);b.rect(41,y-1,2,2,m[2]);
    // Парные рога, ледяное остриё, открытая вилка и крыло.
    for(const d of [-1,1]){
      const arm=(pts,col,w=1)=>b.path(pts.map((v,i)=>i%2?y+d*v:v),col,w);
      if(k==='fire'){
        arm([44,0,49,5,55,7,61,4],band[1],3);arm([44,0,49,5,55,7,61,4],band[3]);
        arm([49,4,55,5,58,4],m[2]);b.set(56,y+d*7,band[4]);
      }else if(k==='ice'){
        arm([45,1,52,7,55,7,53,4,59,3],steel[1],2);
        arm([46,1,53,7,52,4,59,3],m[4]);arm([49,2,56,4,63,0],m[2],2);
        b.line(54,y+d*3,63,y,m[d<0?5:3]);
      }else if(k==='storm'){
        arm([46,1,48,5,53,7,52,4,60,5,57,2],band[1],2);
        arm([46,1,48,5,53,7,52,4,60,5,57,2],band[4]);b.set(60,y+d*5,m[4]);
        arm([48,3,53,0],m[2]);
      }else{
        arm([44,0,47,5,54,7,60,4],band[1],2);
        for(let i=0;i<3;i++) {
          const a=46+i*3;
          arm([a,2+i,a-5,6+i],m[1],2);arm([a,2+i,a-6,6+i],m[i+2]);
        }
        arm([44,0,47,5,54,7,60,4,61,2],band[4]);
      }
    }
    b.ellipse(53,y,5,4.6,band[1]);b.ellipse(53,y,4.4,4,band[3]);
    b.ellipse(53,y,4,3.8,m[0]);b.ellipse(53,y-.6,3.4,3.1,m[2]);
    b.path(mark(k,53,y,.36),m[5]);b.set(51,y-2,m[4]);
    return {b,px:19,py:y,len:42,hw:6};
  }
  function glyph(k,x,y,t,z){
    const l=path[k],n=l.length/2-1;
    for(let i=0;i<n;i++){
      const u=clamp(t*n-i,0,1);if(!u)break;
      const p=i*2,a=x+l[p]*z,b=y+l[p+1]*z;
      const c=lerp(a,x+l[p+2]*z,u),d=lerp(b,y+l[p+3]*z,u);
      northLine(a-1,b-1,c-1,d-1,css(pal[k][0]),3);
      northLine(a,b,c,d,light[k],2);northLine(a,b,c,d,'#fffde6');
      if(u<1)northPixel(c-1,d-1,3,3,'#ffffff');
    }
  }
  const idle={ln:1,ax:10,ay:4,ab:6,wa:-65,bx:2,by:10};
  const draw={ln:-4,hx:-2,nod:-6,tw:-.5,ax:7,ay:0,wa:-83,ab:5,bx:10,by:7,f1x:9,f2x:-8};
  const point={ln:6,hx:3,nod:1,tw:.78,ax:15,ay:3,wa:-8,ab:3,bx:-3,by:9,f1x:12,f2x:-9};
  const ease={...point,ln:2,hx:1,ax:12,ay:1,wa:-24,nod:-6};
  ANIM.emberFlick=[K(0,idle),K(.075,draw),K(.151,point,stab),K(.21,ease,easeOut),K(.44,idle)];
  ANIM.emberTurn=[K(0,ease),K(.081,{...draw,wa:-46,ay:7}),K(.164,{...point,wa:1,hy:3},stab),K(.25,{...ease,wa:-34}),K(.5,idle)];
  ANIM.emberLeap=[K(0,{...draw,f1y:-6,f2y:-1}),K(.126,{...point,wa:9,f1y:-4,f2y:-5},stab),
    K(.23,{...ease,wa:-12,f1y:-7,f2y:-3}),K(.36,idle)];
  const lit = k => k==='fire'?C.ember:pal[k];
  function bits(k,x,y,n){
    const m=lit(k);
    for(let i=0;i<n;i++)part(x+rnd(-2,2),y+rnd(-2,2),rnd(-32,32),rnd(-42,14),rnd(.13,.35),
      m[2+i%(m.length-2)],{floor:false,g:k==='fire'?-65:74,s:i%4?1:2,glow:i%3===0});
  }
  function canSee(x,y,a,b){
    return a>=0&&a<LEVEL_W&&!rockAt(a,-b)&&!walled(x,a,y+26,b+26);
  }
  const center=f=>f.y-elMid(f);
  function seek(c,x,y,span){
    let target,nearest=span;
    for(const f of G.foes){
      const dx=(f.x-P.x)*c.dir;
      if(dx<8||dx>nearest||!foeAlive(f)||Math.abs(center(f)-y)>74||!canSee(x,y,f.x,center(f)))continue;
      target=f;nearest=dx;
    }
    return target;
  }
  // Никакого урона вдоль древка. Сначала снаряд должен пройти от
  // кристалла до границы цели. Не цепляем соседний этаж или комнату.
  function hit(c,f,dmg,poise,amount,dir=c.dir,contact){
    if(!bladeHere(c)||!foeAlive(f))return false;
    const wind=c.k==='wind',x=f.x,y=center(f);
    const open=f.stunned?.()&&!f.boss;
    const r=bladeSpell(c,f,dmg*(open?1.24:1),poise,wind?null:c.k,amount,
      {dir,contact,blunt:wind,thrust:c.k==='ice',w:clamp(poise/21,.56,1.87)});
    if(r!=='hit'&&r!=='kill')return false;
    if(!c.paid){
      c.paid=true;
      if(!c.art&&!c.rune)might(c.level===0?.049:.096);
      if(c.rune)runeStruck(x,y,dir);
    }
    if(wind&&r==='hit'&&!f.boss&&!f.fly&&!f.heavyBody&&!f.mini){
      f.vx=dir*(c.level===2?156:c.level?117:86);
      f.jolt?.(dir,.6);
    }
    bits(c.k,x,y,c.level?8:4);return true;
  }
  function arc(x,y,a,b){
    putFx({x,y,d:.17,glow(q,u,X,Y){
      let l=X(x),h=Y(y);const n=Math.max(2,Math.ceil(Math.hypot(a-x,b-y)/7));
      const tick=G.calm?2:Math.floor(u*4);
      g.globalAlpha=1-smooth(u);
      for(let i=1;i<=n;i++){
        const d=i/n,f=i===n?0:1;
        const j=X(lerp(x,a,d))+f*(hash2(i,tick,3)-.5)*7,v=Y(lerp(y,b,d))+f*(hash2(i,tick,41)-.5)*12;
        northLine(l-1,h-1,j-1,v-1,'#8568db',3);northLine(l,h,j,v,'#fffde5');
        l=j;h=v;
      }
    }});
  }
  function chain(c,first){
    let f=first;
    const seen=new Set([first]);
    for(let i=0;i<(c.level===2?3:1);i++){
      let nearest=94,next;
      for(const q of G.foes){
        if(!foeAlive(q)||seen.has(q)||Math.abs(q.y-f.y)>52)continue;
        const d=Math.hypot(q.x-f.x,center(f)-center(q));
        if(d>nearest||!canSee(f.x,center(f),q.x,center(q)))continue;
        nearest=d;next=q;
      }
      if(!next)break;
      arc(f.x,center(f),next.x,center(next));seen.add(next);
      if(!hit(c,next,c.art?10:c.level===2?23-i*3:15,12,.32,Math.sign(next.x-f.x)||c.dir))break;
      f=next;
    }
    if(c.level===2){
      const x=first.x,y=center(first);
      putFx({d:.28,step(q){
        if(q.t<.19||q.sent)return;q.sent=true;
        if(!bladeHere(c)||!foeAlive(first)||Math.hypot(first.x-x,center(first)-y)>48||!canSee(x,y,first.x,center(first)))return;
        arc(x-c.dir*13,y-27,first.x,center(first));hit(c,first,19,17,.24);snd('elStorm',x,.55);
      }});
    }
  }
  function burst(c,x,y,first,echo){
    const r=echo?46:c.level===2?42:34;
    FX.ring(x,y,r,echo?'#ffcf68':'#ff922f',.21);FX.embers(x,y,echo?16:11,92);
    lamp(x,y,r*2,'#ff8729',.21);snd('elFire',x,echo?.65:.42);
    smite(bladeLimit(x,y+26,x-r),bladeLimit(x,y+26,x+r),y-r*.7,y+r*.7,c.dir,1.35,c.propsHit,{burns:true});
    for(const f of G.foes){
      if(f===first||!foeAlive(f)||Math.abs(f.y-y)>72||Math.hypot(x-f.x,y-center(f))>r+f.r||
        !canSee(x,y,f.x,center(f)))continue;
      hit(c,f,c.art?9:echo?21:17,14,.32,Math.sign(f.x-x)||c.dir);
    }
    if(!echo&&c.level===2)putFx({d:.38,step(q){
      if(q.t<.27||q.sent||!bladeHere(c))return;
      q.sent=true;burst(c,x,y,null,true);
    },glow(q,u,X,Y){
      if(u<.72)glyph('fire',X(x),Y(y),u*1.5,1-u*.6);
    }});
  }
  function ridge(c,x,y){
    const seen=new Set(),n=c.art?5:3;
    for(let i=0;i<n;i++){
      const d=c.art?[-2,2,-1,1,0][i]:[0,1,-1][i],a=x+d*c.dir*26;
      if(a<0||a>=LEVEL_W)continue;
      const h=floorY(a,y-20,null);
      if(!Number.isFinite(h)||Math.abs(h-y)>37||!canSee(x,y-15,a,h-18))continue;
      putFx({x:a,y:h,F:c.dir,v:i%4,k:d?.72:.98,t:-i*.055,d:.5,spell:'ice',
        step(q){
          if(!bladeHere(c)){q.gone=true;return;}
          if(!q.risen){
            q.risen=true;iceBurst(a,h,6,86);snd('iceUp',a,.42);
            if(LAND.slog)freezeMire(a);
            smite(bladeLimit(a,h,a-12),bladeLimit(a,h,a+12),h-39,h+2,c.dir,1.4,c.propsHit);
          }
          if(q.t>.23)return;
          for(const f of G.foes){
            if(seen.has(f)||!foeAlive(f)||Math.abs(f.x-a)>f.r+14||Math.abs(f.y-h)>38||!canSee(a,h-18,f.x,center(f)))continue;
            seen.add(f);hit(c,f,c.art?32:22,26,.64,c.dir,{y:f.y-9,cut:-84});
          }
        },front:drawIce,glow:glowIce});
    }
  }
  function drawBolt(q,u,X,Y){
    const c=q.cast,k=c.k,F=c.dir,x=X(q.x),y=Y(q.y),m=pal[k],n=c.level;
    const t=G.calm?0:G.ft*22|0;
    const trail=Math.min(q.t*q.speed+2,18+n*9),col=light[k];
    if(k==='fire'){
      const h=3+2*n;
      for(let j=rn(trail);j>=-h+1;j--){
        const r=hash2(j,t,91),l=clamp(j/trail,0,1),v=y-j*q.slope-l*(r*6+2*Math.sin(j+t));
        const w=rn(j<0?Math.sqrt(h*h-j*j):(1-l)*(h+r*2));
        const a=x-F*j;
        northPixel(a,v-w,1,2*w+1,css(m[l>.55?1:2]));
        if(w>1)northPixel(a,v-w+1,1,w*2-2,css(m[3]));
        if(w>2&&l<.55)northPixel(a,v-w*.55,1,w,'#fff8bd');
      }
    }else if(k==='ice'){
      const d=10+5*n;
      for(let j=0;j<d+9;j++){
        const w=rn((3+n*1.6)*(j<=d?j/d:1-(j-d)/9));
        const a=x-F*j,v=y-j*q.slope;
        northPixel(a,v-w,1,w*2+1,css(m[2]));
        northPixel(a,v-w,1,w+1,css(m[4]));northPixel(a,v,1,1,'#ffffff');
      }
      for(const sign of [-1,1])northLine(x-F*d,y-q.slope*d,x-F*(d+8),y-q.slope*d+sign*(4+n),'#c3f6ff');
    }else if(k==='storm'){
      for(const sign of [-1,1]){
        let a=x,b=y;
        for(let j=1;j<=6;j++){
          const l=trail*j/6,v=x-F*l,w=y-l*q.slope+(hash2(j,t,14)-.55)*(9+n*3)*sign;
          northLine(a-1,b-1,v-1,w-1,'#8060cf',2);
          northLine(a,b,v,w,sign>0?'#fffbd8':'#c6acff');a=v;b=w;
        }
      }
      northLine(x-3,y,x+3,y,'#ffffff');northLine(x,y-4,x,y+4,'#ffffff');
    }else{
      const h=8+n*5;
      for(let i=-h;i<=h;i++){
        const l=Math.abs(i/h),z=x-F*l*l*13;
        northPixel(z-(F>0?3:0),y+i,4,1,css(m[2]));northPixel(z,y+i,1,1,css(m[5]));
        if(n&&l<.85)northPixel(z-F*6,y+i,1,1,col);
      }
      if(n===2)for(let j=0;j<4;j++){
        const a=q.t*13+j*1.63,r=9+j*2,v=y+13-j*8;
        let h=x+Math.cos(a)*r,l=v+Math.sin(a)*3;
        for(let i=1;i<13;i++){
          const b=a+i*.32,z=x+Math.cos(b)*r,w=v+Math.sin(b)*3-i*.36;
          northLine(h,l,z,w,i<6?'#5ea783':'#cbffe2');h=z;l=w;
        }
      }
    }
    addLight(q.x,q.y,n?52:32,col,.48,.12);
  }
  const damageBySchool={fire:[16,28,37],ice:[15,29,34],storm:[14,27,34],wind:[12,23,36]};
  const speeds={fire:340,ice:412,storm:542,wind:301};
  const stanceBySchool=k=>k==='wind'?[19,34,54]:[8,19,32];
  function launch(k,level,art=false,extraSlope=0){
    const c={...bladeCast(),k,level,art,propsHit:new Set()};
    const F=c.dir,stoked=level===2,heavy=level>0;
    const p=art?P.art.a.pose(P.t,P.art):sample(ATK[P.state].anim,P.t);
    const r=rigOf(0,0,p,P.L),len=34*(P.L.wk||1);
    const x=P.x+F*(r.H1[0]+Math.cos(r.wa)*len),y=P.y+r.H1[1]+Math.sin(r.wa)*len;
    if(!canSee(P.x,P.y-25,x,y)){bits(k,P.x+F*12,P.y-24,4);return;}
    const range=stoked?324:heavy?263:216,target=seek(c,x,y,range+28);
    const dx=target?Math.abs(target.x-x):0;
    const slope=extraSlope+(target?clamp((center(target)-y)/Math.max(28,dx),-.67,.82):P.air?.26:0);
    const speed=speeds[k]*(stoked?.91:1);
    const ice=k==='ice',wind=k==='wind',fire=k==='fire',storm=k==='storm';
    const charge=heavy&&!art&&!P.air?P.charge:0;
    let damage=damageBySchool[k][level];
    if(art)damage=ice?27:wind?24:fire?16:15;
    else if(heavy&&!stoked)damage*=1+.32*charge;
    const poise=stanceBySchool(k)[level];
    const powerUp=heavy&&!art&&P.state==='smash'&&P.might>=1;
    if(powerUp){c.scale*=runeBlow(ATK.smash);c.rune=true;}
    if(!art&&P.warm>0)c.scale*=1.2;
    const through=(ice&&!stoked&&!art||wind)&&heavy;
    const seen=new Set(),h=wind?8+5*level:3+2*level;
    snd(school[k][5],P.x,heavy?.78:.48);lamp(x,y,heavy?69:41,light[k],.17);
    bits(k,x,y,heavy?8:4);
    if(heavy){kick(-F*(stoked?3:1.6));buzz('tap');}
    let max=range;
    if(heavy&&!target&&(fire||ice&&(art||stoked)))max=stoked||art?178:144;
    const q=putFx({x,y,cast:c,speed,slope,d:max/speed+.1,spell:k,glow:drawBolt,
      step(q,dt){
        if(!bladeHere(c)){q.gone=true;return;}
        const d=Math.min(max,speed*q.t),a=x+F*d,b=y+slope*d;
        const wall=!canSee(q.x,q.y,a,b);
        const floor=!DEEP&&!voidAt(a)&&b>=ground(a);
        if(!wall&&!floor){
          smite(q.x,a,b-h,b+h,F,heavy?1.44:.74,c.propsHit,{burns:fire});
          q.x=a;q.y=b;
        }
        let first;
        if(!wall)for(const f of G.foes){
          if(!foeAlive(f)||seen.has(f)||Math.abs(q.x-f.x)>f.r+h+2||q.y-h>f.y||
            q.y+h<f.y-(f.boss?f.tall||92:elMid(f)*2)||!canSee(q.x,q.y,f.x,center(f)))continue;
          if(!first||F*(first.x-f.x)>0)first=f;
        }
        if(first){
          seen.add(first);
          const ok=hit(c,first,damage,poise,[.23,.43,.75][level],F,
            {y:clamp(q.y,first.y-2*elMid(first),first.y-3),cut:Math.atan(slope)/RAD});
          if(!ok){q.gone=true;return;}
          if(heavy&&storm)chain(c,first);
          if(!through||seen.size>=(stoked||art?5:3))q.gone=true;
        }
        if(wall||floor||d>=max)q.gone=true;
        if(q.gone){
          if(heavy&&fire)burst(c,first?.x??q.x,first?center(first):q.y,first,false);
          if(ice&&(stoked||art)){
            const x=first?.x??q.x,h=first?first.y:floorY(x,q.y-3,null);
            if(Math.abs(h-q.y)<78&&canSee(q.x,q.y,x,h-7))ridge(c,x,h);
          }
          bits(k,q.x,q.y,5);
        }else if(Math.random()<dt*24)bits(k,q.x-F*5,q.y,1);
      }});
    return q;
  }
  // Никаких активных ближних кадров, в том числе у ответного
  // выпада из защиты, удара на бегу и обоих действий в прыжке.
  function moves(k,old){
    const school=k||'storm',fire=n=>()=>launch(school,n);
    const stats=n=>({dmg:damageBySchool[school][n],poise:stanceBySchool(school)[n]});
    function shoot(anim,at,cost,chain,next,air=false){
      return {anim,from:at,to:at+.06,reach:0,hits:[],st:cost,...stats(0),dash:[9,9,0],
        ranged:true,airy:air,chain,roll:air?9:chain-.06,next,wave:fire(0)};
    }
    const a=shoot('emberFlick',.144,12,.298,'atk2');
    const b=shoot('emberTurn',.155,12,.327,'atk1');
    const strong={...shoot('sendStaff',.1,23,.416,'atk1'),...stats(1)};
    strong.heavy=true;strong.wind=old?.37:.265;
    strong.wave=old?old.wave:()=>launch(k,P.charge>=.999?2:1);
    const air=shoot('emberLeap',.12,14,9,'atk1',true);
    return {atk1:a,atk2:b,atk3:a,lunge:a,rise:b,poke:a,counter:b,smash:strong,air,
      airCast:{...air,...stats(1),st:21,wave:fire(1)}};
  }
  function art(k){
    const single=k==='ice',double=k==='wind',releases=single?[.31]:double?[.31,.642]:[.31,.642,.98];
    return {name:school[k][2],what:school[k][3],art:true,st:30,light:light[k],
      dur:1.386,out:single?.75:double?.9:1.14,next:'atk1',firm:[.26,.59],hits:[],ranged:true,
      go(t,dt,dir,q){
        P.vx*=Math.exp(-18*dt);
        if(Math.abs(dir)>.6&&(t<.2||k==='fire'&&(t>.39&&t<.55||t>.71&&t<.89)))P.face=Math.sign(dir);
        releases.forEach((at,i)=>{
          if(bladeCue(q,'bolt'+i,t,at))launch(k,double&&i===1?2:1,true,k==='fire'?[0,-.045,.04][i]:0);
        });
      },
      pose(t){
        const tail=releases[releases.length-1]+.08;
        return t<=tail?sample('threeStaff',t):mixPose(sample('threeStaff',tail),pose(idle),smooth((t-tail)/.38));
      }};
  }
  for(const id of ELEMENT_STAVES){
    const k=id.slice(0,-5),o=school[k],m=pal[k]=ramp(o[4]);
    light[k]=css(m[3]);
    WEAPON[id]=carve(k);KEYARM[id]=[.87,.5];
    GRIP[id]=GRIP.runestaff;TRAIL[id]=[ [255,251,222], [126,185,176] ];
    ICON[id]=b=>{
      const metal=k==='fire'||k==='storm'?gold:steel;
      b.line(2,20,14,8,bark[1],3);b.line(2,19,13,8,bark[4]);
      for(const j of [3,8,11])b.line(j-1,20-j,j+1,22-j,metal[3]);
      b.ellipse(14,7,7,7,metal[1]);b.ellipse(14,7,6,6,metal[4]);
      b.ellipse(14,7,5.6,5.6,m[0]);b.path(mark(k,14,7,.53),m[4],1);
      b.set(12,2,m[3]);
    };
    ASMASK[id]=b=>{b.path(mark(k,13,13,1.22),1,3);b.path(mark(k,13,13,1.22),2,1);};
    ARMS[id]={name:o[0],what:o[1],look:id,stake:id,pips:o[6],northSteel:true,ranged:true,school:k,
      hold:{...ARMS.staff.hold,idle},sch:'pike',wind:'writeStaff',mv:moves(k),showMoves:['atk1','atk2','smash'],
      gear(L){
        L.fx.blade=(b,h,a,scale,k0,z)=>{
          if(!z)return;
          const u=h[0]+Math.cos(a)*scale*34,v=h[1]+Math.sin(a)*scale*34;
          b.set(rn(u-1),rn(v-1),m[5]);b.set(rn(u+2),rn(v),m[4]);
        };
      },
      sway(p,s,t){
        if(s!=='charge')return;
        const u=clamp(t/.26,0,1)*(path[k].length/2-1),i=Math.min(path[k].length-4,2*Math.floor(u)),v=u-i/2;
        const w=smooth(t/.07)*(1-smooth((t-.23)/.08));
        p.ax+=w*lerp(path[k][i],path[k][i+2],v)*.6;
        p.wa+=w*lerp(path[k][i+1],path[k][i+3],v)*1.13;
        p.nod+=4*P.charge;
      }};
    ARTS[id]=art(k);
    HOWTO[id]=k==='fire'?'У Снорри или Гудрун.':k==='ice'?'У Снорри в Чёрном бору или у Гудрун.':'У Гудрун во Дворе углей.';
    QUIVER.push(id);PRIZES.push(id);
  }
  ARMS.staff.ranged=true;
  ARMS.staff.mv=moves(null,ARMS.staff.mv.smash);
  ARMS.staff.what='Лёгкий — искра. Сильный чередует огонь, лёд и молнию. Приём связывает все три руны.';
  ARTS.staff.hits=[];
  ARTS.staff.ranged=true;
  HEROSHOW.push((X,Y)=>{
    const A=arm(),k=A.school;
    if(!A.ranged||!k||disarmed()||unarmed()||!P.tip)return;
    const t=P.t,c=P.charge;
    addLight(P.wx(P.tip[0]),P.wy(P.tip[1]),32,light[k],.46,.12);
    if(P.state!=='charge')return;
    const x=X(P.x+P.face*44),y=Y(P.y-41);
    glyph(k,x,y,t/.26,1.29+.17*c);
    if(c<=0)return;
    // Четыре засечки сходятся к центру. Замкнутое кольцо — полный заряд.
    for(let i=0;i<4;i++){
      const len=Math.floor(11*clamp(c*4-i,0,1));
      for(let j=0;j<len;j++){
        const a=(i+j/11)*Math.PI/2,r=17;
        northPixel(x+Math.sin(a)*r,y-Math.cos(a)*r,2,2,c>=1?'#fffbdc':light[k]);
      }
    }
  });
}
