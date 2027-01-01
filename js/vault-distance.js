'use strict';
/* Фон за проёмами в подземельях. Светлое пятно остаётся за дальним
   силуэтом, к герою цвет и размер пролётов растут. Рисуем на загрузке. */
const vaultDistance=(()=>{
  const cold=ramp('#101924 #192c39 #284354 #3c606f #527788 #6e9199 #96b1ae #c4cfb9');
  const green=ramp('#111d22 #172e35 #244552 #375d69 #537b80 #76a09a #9ec0ad #c2d5b9');
  const honey=ramp('#191114 #29191a #442724 #613923 #805032 #a87038 #c49453 #e5b97c');
  const lamp=hex('#efb86a');
  function glow(b,x,y,r,c,a){
    // Прозрачный ореол и непрозрачный фитиль едут на одном листе.
    b.ellipse(x,y,r,r,(u,v,p)=>{
      const t=1-((u+.5-x)**2+(v+.5-y)**2)/(r*r),k=rn(a*t*t*24)/24;
      if(!k)return 0;
      return p?mix(p,c,k):(c&0xffffff)|(rn(k*255)<<24);
    });
  }
  function light(b,x,y,c=lamp){
    glow(b,x,y,12,c,.29);
    b.rect(x-1,y-2,3,5,c);
    b.rect(x,y-1,1,3,hex('#ffe0a2'));
  }
  // Наклонный луч кончается в воде. Его край ступенчатый, как у породы.
  function air(w,h,f,r,period){
    const b=new Buf(w,h);
    for(let y=0;y<h;y++){
      const k=smooth(1-Math.abs(f-21-y)/154);
      b.rect(0,y,w,1,mix(r[1],r[6],rn(k*26)/36));
      if(!k)continue;
      for(let x=-period;x<w+period;x+=period){
        const u=x+rn((f-y)*.34);
        b.rect(u,y,39,1,mix(r[1],r[7],rn(k*22)/33));
        b.rect(u+43,y,8,1,mix(r[1],r[7],rn(k*21)/33));
      }
    }
    return b;
  }
  function water(b,y,r,seed){
    const R=rng(seed);
    for(let j=y;j<b.h;j++){
      const k=smooth((j-y)/35);
      b.rect(0,j,b.w,1,mix(r[4],r[1],k));
      for(let x=R.int(-11,46);x<b.w;x+=R.int(29,91))
        b.rect(x,j,R.int(4,26),1,mix(r[R.int(3,6)],r[1],k*.88));
    }
  }
  function reflection(b,x,y,w,c){
    for(let i=0;i<26;i+=2){
      const u=x+rn(i*.17*Math.sin(i+x));
      b.rect(u-w,y+i,2*w,i<7?2:1,c);
    }
  }
  /* Каменные арки. Замок над осью пролёта, камни под
     пятами толще. Тёмная плоскость под дугой даёт толщину кладки. */
  function arches(b,y,span,rise,r,offset,lit=false){
    const a=span>>1;
    for(let x=offset-span;x<b.w+span;x+=span){
      for(let i=-a;i<a;i++){
        const d=Math.abs(i)/a,h=rn(y-rise+span*.43*(1-Math.sqrt(1-d*d)));
        b.rect(x+a+i,0,1,h,r[2]);
        b.rect(x+a+i,h-2,1,3,r[i>0?4:3]);
        b.rect(x+a+i,h+1,1,i>0?3:1,r[1]);
      }
    }
    for(let x=offset-span;x<b.w+span;x+=span){
      const top=y-rise+rn(span*.43);
      b.rect(x+a-3,y-rise-4,6,6,r[3]);
      b.rect(x+a+2,y-rise-4,1,6,r[4]);
      b.rect(x-5,0,10,y,r[1]);b.rect(x,0,5,y,r[2]);b.rect(x+4,top,1,y-top,r[4]);
      for(const v of [top,y-7]){
        b.rect(x-8,v,16,6,r[1]);b.rect(x-8,v,16,1,r[4]);
        b.rect(x+2,v+1,5,4,r[3]);
      }
      if(lit){
        b.rect(x+3,top+9,13,2,r[1]);b.line(x+3,top+16,x+10,top+10,r[2],2);
        b.rect(x+13,top+10,1,9,r[1]);b.rect(x+11,top+18,5,8,r[1]);
        light(b,x+13,top+22);
      }
    }
  }
  // Стена на противоположном берегу. Узкие окна сидят на двух
  // гранях башен. На верхнем ярусе Подклети видны кровли пристани.
  function towers(b,y,r,step,roof){
    const R=rng(roof?251:628);
    b.rect(0,y-16,b.w,16,r[3]);b.rect(0,y-17,b.w,2,r[4]);
    for(let x=step/2;x<b.w;x+=step){
      const t=y-R.int(39,77),w=R.int(11,19);
      b.rect(x-w,t,w*2,y-t,r[3]);b.rect(x+4,t,w-4,y-t,r[4]);
      b.rect(x-w-3,t,w*2+6,5,r[2]);b.rect(x-w-3,t,w*2+6,1,r[5]);
      if(roof){
        b.poly([x-w-5,t,x-5,t-14,x,t-21,x+w+6,t],r[3]);
        b.poly([x,t-21,x+5,t-14,x+w+6,t,x+3,t],r[4]);
        b.path([x-w-6,t-5,x-w-4,t,x+w+4,t,x+w+6,t-5],r[2],2);
        b.line(x,t-26,x,t-17,r[3],2);
      }else for(let u=-w-1;u<w;u+=8)b.rect(x+u,t-6,5,6,r[3]);
      for(const u of [-7,0,8]){
        b.rect(x+u-2,t+9,4,11,r[2]);
        if(R()>.63)b.rect(x+u-1,t+11,2,7,lamp);
      }
    }
  }
  /* Два берега, затем каменные быки и настоящие источники света
     отдельным третьим планом. Для воды сохраняем общую ватерлинию.
     Ширина учитывает самый широкий экран в 620 клеток. */
  function inlet(j,near,y){
    const grave=j===3,r=j===1||grave?cold:green,k=grave?.47:.54;
    const far=air(884,near.h,y,r,149),mid=new Buf(1176,near.h);
    if(j===0||j===2)towers(far,y,r,72,j===0);
    else arches(far,y,50,j===1?73:107,r.map(v=>mix(v,r[5],.55)),25);
    water(far,y,r,773+j);
    if(j===0){
      // Вынесенный вперед свайный настил с диагональными связями.
      for(let x=22;x<mid.w+90;x+=93){
        mid.rect(x-3,y-66,7,67,r[1]);mid.rect(x+2,y-64,1,63,r[3]);
        for(const d of [-1,1])mid.line(x,y-13,x+d*25,y-36,r[2],4);
        mid.rect(x-4,y-56,8,5,r[2]);
        reflection(mid,x,y,3,r[2]);
      }
      mid.rect(0,y-38,mid.w,5,r[1]);mid.rect(0,y-38,mid.w,1,r[4]);
      mid.rect(0,y-48,mid.w,2,r[2]);
    }else{
      const span=grave?104:j===2?80:88;
      arches(mid,y,span,grave?141:j===2?76:99,r,38,j===2);
      for(let u=38;u<mid.w;u+=span)reflection(mid,u,y,6,r[2]);
    }
    return [{cv:far.canvas(),k:.13},{cv:mid.canvas(),k:.29},{cv:near.canvas(),k}];
  }
  function show(layers,ex,top){
    let x;
    for(const q of layers){x=farX(-ex*q.k);g.drawImage(q.cv,x,top);}
    return x;
  }
  // Неф. Вдали щели света под самой кровлей, посередине обход
  // с чашами. У воды вместо сплошной стены остаются старые саркофаги.
  function choir(sheet,flood){
    const r=flood?cold:green,y=flood?190:206;
    const b=air(720,274,y,r,144),m=new Buf(768,274);
    arches(b,y,48,151,r.map(v=>mix(v,r[5],.52)),16);
    if(flood)water(b,y,r,885);
    else b.rect(0,y,b.w,b.h-y,r[3]);
    const walls=r.map(v=>mix(v,r[2],.32));
    arches(m,y,96,flood?91:101,walls,24,true);
    for(let x=24;x<m.w;x+=96){
      if(flood){
        reflection(m,x,y,8,r[2]);
        for(let i=0;i<14;i+=2)m.rect(x+10+rn(Math.sin(i)*2),y+i,6,1,i<6?lamp:r[4]);
      }else{
        m.rect(x-24,y-130,96,5,r[1]);m.rect(x-24,y-130,96,1,r[4]);
        for(const u of [x+40,x+55]){
          m.rect(u-4,y-159,9,24,r[3]);
          m.rect(u-2,y-157,5,21,r[5]);
          m.rect(u-1,y-154,3,18,r[6]);
        }
      }
    }
    if(!flood){
      m.rect(0,y,m.w,m.h-y,r[1]);m.rect(0,y,m.w,2,r[4]);
    }
    const n=new Buf(768,274);
    for(let x=55;x<n.w;x+=192){
      if(flood){
        const t=y+4;
        n.rect(x-24,t-11,49,12,r[0]);n.rect(x+12,t-11,12,10,r[2]);
        n.rect(x-28,t-14,57,4,r[1]);n.rect(x-27,t-14,55,1,r[4]);
        n.poly([x-21,t-14,x-15,t-19,x+16,t-19,x+21,t-14],r[2]);
        reflection(n,x,t,20,r[1]);
      }else{
        n.rect(x-10,0,20,n.h,r[0]);n.rect(x+3,0,7,n.h,r[1]);n.rect(x+9,0,1,n.h,r[3]);
        for(const h of [104,209]){
          n.rect(x-14,h,28,8,r[0]);n.rect(x-14,h,28,1,r[3]);
          n.rect(x+5,h+1,8,4,r[2]);
        }
      }
    }
    return [sheet(b,.1,.18,239),sheet(m,.31,.38,234),sheet(n,.61,.68,228)];
  }
  /* Надземный дозор видит тын на фоне бора. В шахте между
     башнями висят цепные мосты. Их пятки замурованы в стену. */
  function guardwalk(sheet,outside){
    const b=new Buf(768,288),r=outside?green:cold;
    const y=outside?190:149;
    for(let x=-32;x<b.w;x+=192){
      for(let i=0;i<192;i++){
        const t=i/192,z=y+rn(14*Math.sin(Math.PI*t));
        if(!outside){
          b.rect(x+i,z-18,1,2,r[2]);
          if(i%16===0)b.rect(x+i,z-17,2,18,r[2]);
          b.rect(x+i,z,1,6,r[1]);b.set(x+i,z,r[4]);
        }else{
          b.rect(x+i,y,1,98,r[1]);b.set(x+i,y,r[4]);
          if(i%23<11)b.rect(x+i,y-11,1,11,r[2]);
        }
      }
    }
    for(let x=-32;x<b.w;x+=192){
      const t=y-(outside?36:55);
      b.rect(x-16,t,32,b.h-t,r[1]);b.rect(x+6,t,10,b.h-t,r[2]);
      b.rect(x+15,t,1,b.h-t,r[3]);
      for(let u=-17;u<19;u+=10)b.rect(x+u,t-6,6,6,r[2]);
      for(const v of [t,y+3]){
        b.rect(x-20,v,40,6,r[1]);b.rect(x-20,v,40,1,r[4]);
        b.rect(x+9,v+1,10,4,r[3]);
      }
      b.rect(x-7,t+11,7,17,r[0]);b.rect(x-5,t+12,3,15,r[2]);
      if(!outside)light(b,x-4,t+21);
    }
    return sheet(b,.35,.42,239);
  }
  function keep(sheet){
    const b=air(768,286,215,cold,192);
    towers(b,215,cold,64,false);
    water(b,215,cold,902);
    return sheet(b,.125,.18,254);
  }
  // Копёр над медным ходом. Обе фермы упираются в башмаки.
  // Между ними видны дальние огни и место, где цепь уходит вниз.
  function rig(b,x,y,r){
    for(const d of [-1,1]){
      const foot=x+d*23;
      b.line(x+d*10,y,foot,y+94,r[1],6);
      b.line(x+d*10+2,y,foot+2,y+94,r[3]);
      b.line(x+d*13,y+20,x-d*21,y+81,r[1],4);
      b.rect(foot-8,y+91,17,b.h-y-91,r[1]);
      for(let v=y+97;v<b.h;v+=22){b.rect(foot-8,v,17,1,r[0]);b.rect(foot+1,v+1,8,1,r[3]);}
      b.rect(foot+4,y+91,5,b.h-y-91,r[2]);
      b.rect(foot-11,y+91,23,6,r[0]);b.rect(foot-11,y+91,23,1,r[4]);
      b.rect(foot+4,y+92,7,4,r[3]);
      b.line(foot,y+109,x,y+135,r[1],5);
      b.rect(x+d*10,y+5,2,b.h-y,r[2]);
    }
    b.rect(x-24,y-5,49,8,r[1]);b.rect(x-24,y-5,49,1,r[4]);
    b.ellipse(x,y-1,12,12,r[0]);b.ellipse(x,y-1,10,10,r[2]);
    b.ellipse(x,y-1,7,7,r[1]);b.ellipse(x,y-1,3,3,r[3]);
    b.rect(x-24,y+3,1,13,r[1]);light(b,x-24,y+16);
  }
  function quarry(sheet,lit){
    const r=ramp('#171b21 #222934 #30404b #415464 #526477 #708386 #90aaa8 #b1b8aa');
    const b=air(768,476,271,r,192),m=new Buf(768,486);
    // Отвесные грани окружают каждую выработку, кромки ловят свет
    // из соседнего провала. Разный шаг этажей и пролётов лестниц.
    const R=rng(953),ochre=hex('#d18c48');
    for(let i=0;i<6;i++){
      const x=64+i*128,t=[129,168,140,196,158,114][i];
      const half=R.int(40,54);
      for(let y=t;y<b.h;y++){
        const d=Math.min(1,(y-t)/39),w=rn(half*(.51+.49*d));
        const l=x-w+rn(17*vnoise(y/37,i,11)-8),h=x+w+rn(17*vnoise(y/26,i,99)-8);
        for(let u=l;u<=h;u++){
          const q=facet(u,y,29,39,713);
          const edge=u-l<10+q.id*5||h-u<10+q.id*7||d<1;
          const k=edge?(h-u<2?5:u-l<4?1:2+(q.id>.43)-(q.e<.05)+(h-u<10||d<.5)):
            3+(q.id>.78)-(q.id<.16);
          b.set(u,y,r[k]);
        }
      }
      let last=t+8;
      for(let v=t+R.int(47,76);v<b.h;v+=R.int(57,91)){
        const d=R()>.5?1:-1,n=R.int(1,2),l=x-half+8,h=x+half-8;
        b.rect(l,v,h-l,7,r[1]);b.rect(l,v,h-l,4,r[2]);
        b.rect(l,v,h-l,1,r[5]);
        for(let u=l;u<h;u+=R.int(11,21))b.rect(u,v+1,1,3,r[1]);
        for(const u of [l+2,h-4]){
          b.line(u,v+4,u+(u<x?12:-12),v+17,r[1],3);
          b.line(u,v+4,u+(u<x?12:-12),v+16,r[3]);
        }
        // Крепь и тёплый свет в глубине штольни, лестница на внешней кромке.
        for(let j=0;j<n;j++){
          const a=x+d*(j===0?-14:7),w=R.int(5,8),height=R.int(18,25),on=(i+j+v)%3===1||(i===5&&v<280&&j===0);
          for(let k=1;k<=height;k++){
            const radius=Math.min(w,height-k+1);
            b.rect(a-radius,v-k,2*radius+1,1,r[1]);b.set(a+radius+1,v-k,r[5]);
            if(on)b.rect(a-radius+1,v-k,2*radius-1,1,mix(ochre,r[1],.12+.85*k/height));
          }
          if(on){glow(b,a,v-5,20,ochre,.24);lit.push([a,v-6,a*.3]);}
        }
        if(last>t+8){
          const u=x+23*d;
          for(let j=last+4;j<v;j+=9){
            b.rect(u-6,j,13,2,r[1]);b.rect(u-6,j,13,1,r[4]);
          }
          for(const j of [-4,4])b.rect(u+j,last,1,v-last,r[1]);
        }
        last=v;
      }
    }
    for(const [x,y] of [[81,138],[315,193],[614,165]])rig(m,x,y,r);
    return [sheet(b,.14,.37,387),sheet(m,.32,.55,390)];
  }
  // Друзы охватывают просвет с двух сторон. Вместо леса одинаковых
  // игл — несколько наклонных глыб и один отдалённый путь между ними.
  function vein(sheet){
    const r=ramp('#0d1e26 #193644 #245163 #336e81 #488c95 #70a59b #96c8b3 #c6e0cc');
    const b=air(768,463,277,r,192),m=new Buf(768,468);
    for(const [x,a,h,w,t] of [[62,-72,277,49,GEMT],[142,-83,198,23,GEMT],[312,-104,263,57,GEMV],
      [383,-71,211,45,GEMT],[657,-113,309,62,GEMT],[700,-96,193,35,GEMA]]){
      giantShard(b,x,393,a,h,w,t,x,{haze:r[5],ht:.62,calm:1});
    }
    for(let i=0;i<b.w;i++){
      const u=i/b.w*TAU,y=rn(330+14*Math.sin(5*u)+9*Math.cos(8*u));
      b.rect(i,y,1,b.h-y,r[2]);b.set(i,y,r[4]);
    }
    for(const x of [68,324,580])rig(m,x,192,r);
    m.rect(0,272,m.w,6,r[1]);m.rect(0,272,m.w,1,r[4]);
    for(let x=0;x<m.w;x+=16)m.rect(x,265,1,8,r[2]);
    m.rect(0,265,m.w,1,r[2]);
    return [sheet(b,.09,.19,382),sheet(m,.22,.33,382)];
  }
  // Подвалы великанов. Верхний пояс проходов за печными трубами
  // уже нижнего, у проруби лучи высвечивают разломы во льду.
  function hearth(){
    const b=air(720,271,173,honey,144);
    arches(b,198,72,130,honey.map(v=>mix(v,honey[4],.38)),18);
    b.rect(0,198,b.w,73,honey[2]);
    for(let x=0;x<b.w;x+=72){
      b.rect(x+11,159,15,39,honey[2]);b.rect(x+12,160,1,38,honey[5]);
      b.rect(x+9,157,19,4,honey[3]);b.rect(x+9,157,19,1,honey[5]);
      b.rect(x+16,141,5,16,honey[2]);
      b.poly([x+9,137,x+27,137,x+21,144,x+15,144],honey[2]);
      glow(b,x+18,134,25,lamp,.34);
      b.ellipse(x+18,134,6,3,honey[6]);b.ellipse(x+18,132,2,4,lamp);
    }
    return b;
  }
  function cellar(sheet,r,ice){
    const y=197,b=air(768,270,169,r,192),m=new Buf(768,270);
    for(let i=0;i<8;i++){
      const x=48+96*i,t=53+rn(37*hash2(i,1,99)),d=i%2?-1:1;
      b.poly([x-47,0,x+47,0,x+d*16,t+53,x-18,t,x-29,t+5],r[2]);
      b.poly([x+37,3,x+d*16,t+53,x+4,t],r[3]);
      if(ice){
        const u=x+d*32;
        m.poly([u-18,0,u+24,0,u+7,t+11,u-3,t+46],r[3]);
        m.poly([u+8,0,u+24,0,u+7,t+11,u-3,t+46],r[5]);
        m.line(u+9,t,u-3,t+46,r[6]);
      }else{
        // Грибница под корнями. Ножки стоят на берегу, блики
        // вынесены на шляпки и не совпадают с огнями на пути.
        const h=21+rn(32*hash2(i,1,201)),u=x+13*d;
        m.line(x,y+24,u,y-h,r[2],6);
        m.line(x+3,y+22,u+3,y-h,r[3]);
        m.ellipse(u,y-h,20,5,r[1]);m.ellipse(u,y-h-3,13,8,r[3]);
        m.rect(u-20,y-h,40,2,r[4]);m.rect(u-12,y-h+1,19,2,r[5]);
        const v=x-18*d;
        m.line(v-4*d,y+17,v,y-11,r[3],3);
        m.ellipse(v,y-11,10,5,r[2]);m.rect(v-10,y-11,20,2,r[5]);
        m.ellipse(u-5,y-h-6,3,2,r[4]);m.ellipse(u+7,y-h-4,2,2,r[5]);
        glow(m,u,y-h+2,27,r[6],.3);
      }
    }
    for(let x=0;x<b.w;x++){
      const u=x/b.w*TAU,z=rn(y-20+14*Math.sin(5*u)+9*Math.cos(9*u));
      b.rect(x,z,1,b.h-z,r[2]);b.set(x,z,r[4]);
      if(!ice){
        const t=rn(y+9+4*Math.sin(7*u)+3*Math.cos(13*u));
        m.rect(x,t,1,m.h-t,r[1]);m.set(x,t,r[3]);
      }
    }
    return [sheet(b,.105,.15,221),sheet(m,.25,.32,221)];
  }
  return {glow,inlet,show,choir,guardwalk,keep,quarry,vein,hearth,cellar};
})();
