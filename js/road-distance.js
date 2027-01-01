'use strict';
/* Даль тракта, жнивья и погоста. На каждом склоне своя линия земли.
   Дома, межевые камни и деревья рисуем до грунта, чтобы склон закрывал
   корни и срезал нижний венец. В движении они не расходятся с опорой. */
const roadDistance=(()=>{
  // Высоты заданы от уровня дороги. Учитываем вертикальный сдвиг
  // каждого холста заранее, в тех же координатах, что и его рельеф.
  const ranges={
    inn:['#635361 #78626a #927471 #ac826f','#383941 #45454b #514e50 #675958 #826662 #937468 #b08065'],
    harvest:['#9c6054 #ad705a #bd7957 #dc965b','#5b4341 #6e5147 #875c48 #936847 #af8151 #c38c4a #d7a353'],
    barrows:['#576675 #64747c #73858a #92a19d','#38444f #43505c #495866 #526470 #606f78 #74858b #8b9b9f']
  };
  // Два плеча у каждого отрога. В лощине под диском силуэт ниже.
  function divide(b,Y,seed,r,cx,high){
    const R=rng(219+seed),peaks=[];
    for(let i=-49;i<b.w+146;i+=R.int(82,174)){
      const h=Math.abs(i-cx)<84?69:R.int(high-25,high);
      peaks.push([i,h,R.range(.24,.57),R.range(.23,.48)]);
    }
    for(let i=0;i<b.w;i++){
      let axis=0,h=39;
      for(const [x,H,left,right] of peaks){
        const d=i-x,t=H-Math.abs(d)*(d<0?left:right);
        if(t>h){h=t;axis=d;}
      }
      const y=Y-rn(h+(fbm(i/24,3,seed)-.5)*15+vnoise(i/3,1,seed)*2);
      for(let v=y;v<Y;v++){
        const d=v-y,n=vnoise((i+.56*d)/14,v/25,seed);
        const light=axis+.36*d+24*(n-.5)>0;
        b.set(i,v,mix(r[(light?1:0)+(n>.66?1:0)],r[3],.65*smooth(d/62)));
      }
      b.rect(i,Y,1,b.h-Y,r[2]);
    }
  }

  // Длинная стена и торец видны одновременно. У конька две короткие
  // доски со скрещёнными концами. Окно обращено к дороге.
  function steading(b,x,y,h,r,lit,d=1){
    const X=t=>x+rn(t*h)*d,e=y-rn(.43*h),p=y-h;
    b.poly([X(-.5),y+9,X(-.5),e,x,p,X(1.05),p,X(1.54),e,X(1.54),y+9],r[1]);
    b.poly([X(.48),y+9,X(.48),e,X(1.54),e,X(1.54),y+9],r[0]);
    b.poly([x,p,X(1.1),p,X(1.65),e+2,X(.54),e+2],r[3]);
    b.line(x,p,X(1.1),p,r[5]);
    b.line(X(.54),e+2,X(1.65),e+2,r[1]);
    for(const a of [-1,1]){
      b.line(X(.61*a),e+2,X(-.12*a),p-3,r[0],h>28?3:2);
      b.line(X(.61*a),e,X(-.12*a),p-4,r[4]);
    }
    b.rect(x-rn(.085*h),e+2,rn(.17*h),y-e+4,r[0]);
    for(const a of [.74,1.14])b.rect(X(a),e+4,Math.max(1,rn(h*.09)),rn(h*.13),lit);
  }
  // Развилки отходят от узлов сломанного ствола. Нижний конец ствола
  // расширяется на склоне, дальние ветви сливаются в одну тёмную массу.
  function snag(b,x,y,h,seed,r){
    const R=rng(seed),lean=R.range(-.21,.21),w=h*.051;
    let u=x,v=y;
    for(let j=1;j<=5;j++){
      const a=rn(x+h*(lean*j/5+R.range(-.045,.045))),z=y-rn(h*j/5);
      b.capsule(u,v,w*(6-j)/5,a,z,Math.max(.7,w*(5.2-j)/5),r[1]);
      if(j<4)b.line(u+w*(6-j)/5-1,v,a+w*(5-j)/5-1,z,r[3]);
      if(j<5&&(j===2||R()>.23)){
        const s=(j%2?1:-1)*(seed%2?1:-1),l=h*R.range(.18,.36);
        const i=a+s*l*.52,k=z-l*.29;
        b.capsule(a,z,w*.45,i,k,w*.26,r[1]);
        b.capsule(i,k,w*.26,a+s*l,z-l*.86,.75,r[1]);
        b.path([i,k,i+s*l*.04,k-l*.44,i+s*l*.21,k-l*.68],r[1]);
        if(j>2)b.line(a+s*l*.76,z-l*.58,a+s*l*1.17,z-l*.64,r[1]);
      }
      u=a;v=z;
    }
  }
  const pasture=ramp('#292f35 #303940 #394447 #464e4e #565c57 #65665b #797866');
  const turf=ramp('#23252a #292e30 #333737 #40453d #515347 #616252 #737260');
  const rye=ramp('#573a30 #694533 #865838 #9c673a #b67f42 #cb9449 #e1ae61');
  const burnt=ramp('#412e2d #4e3532 #644239 #794f3b #905d3d #ab7247 #b8834d');
  const slate=ramp('#212d37 #2b3942 #354650 #42535b #4f6269 #617277 #748482');
  const peat=ramp('#182327 #202e32 #2a383d #354347 #455152 #535f5b #647069');
  function copse(b,u,foot,r,h,s,n){
    const R=rng(s),needles=r.slice(0,4);
    for(let i=0;i<n;i++){
      const x=u+rn((i-n*.5)*h*.26),H=rn(h*R.range(.45,1.06));
      const y=foot(x)+4;
      pine(b,x,y,H,x+1357,needles,R.range(.18,.27));
      b.rect(x-1,y-rn(H*.15),3,rn(H*.15),r[1]);
    }
  }
  function wayside(b,j,foot,at,r,R){
    if(j===1){
      for(let x=0;x<b.w;x+=R.int(53,155)){
        if(x>at(4900))break;
        copse(b,x,foot,r,R.int(23,43),x+27,R.int(4,11));
      }
      for(const x of [at(470),at(2280),at(3890)]){
        steading(b,x,foot(x)+2,22,r,r[6]);
        steading(b,x-18,foot(x-18)+3,13,r,r[5],-1);
      }
    }else if(j===2){
      for(const [u,h,n] of [[30,73,4],[1190,94,5],[1780,58,4],[2750,83,4],[3490,57,3],[4140,82,6],[4900,73,3]]){
        copse(b,at(u),foot,r,h,u,n);
      }
      for(const u of [781,3047,4356]){
        const x=at(u);
        steading(b,x,foot(x)+2,32,r,hex('#bd8756'),u===3047?1:-1);
      }
      for(const u of [5380,6300,6620,7180]){
        const x=at(u);
        snag(b,x,foot(x)+3,R.int(47,76),u+3,r);
      }
    }else{
      for(const u of [61,841,1373,1842,2678,3166,3871,4240,4790]){
        const x=at(u);
        scots(b,x,foot(x)+4,R.int(105,170),x,{r,bark:r});
        if(u%2)copse(b,x+41,foot,r,R.int(46,102),u,2);
      }
      for(const u of [5140,5510,5904,6440,6912,7252]){
        const x=at(u);
        snag(b,x,foot(x)+2,R.int(55,109),x,r);
        const a=x+39;
        farStakes(b,a,foot(a),31,13,R,r);
      }
    }
  }
  function crop(b,j,foot,at,r,R){
    const end=at(4270);
    if(j===1){
      for(let x=9;x<b.w;x+=R.int(85,167)){
        for(let i=0;i<5;i++){
          const a=x+14*i;
          birch(b,a,foot(a)+3,R.int(19,38),a,{leaf:r,bark:r});
        }
      }
      for(const u of [410,2310,3580,5430]){
        const x=at(u);
        steading(b,x,foot(x)+1,23,r,r[6]);
        steading(b,x-21,foot(x-21)+3,15,r,r[5],-1);
      }
    }else if(j===2){
      for(const u of [360,1080,1800,2730,3650,4040,5630]){
        const x=at(u);
        for(const a of [x,x+19])birch(b,a,foot(a)+4,R.int(41,67),a,{leaf:r,bark:r});
      }
      for(const u of [716,2020,3260,4020]){
        const x=at(u);
        steading(b,x,foot(x)+4,35,r,r[5],-1);
        farSweep(b,x+36,foot(x+36)+2,27,R,r);
      }
      // К осени за чёрной межой уцелели только стропила.
      for(const u of [4770,5980]){
        const x=at(u);
        farRibs(b,x,foot(x)+2,36,R,burnt);
        snag(b,x-51,foot(x-51)+3,47,x,burnt);
      }
    }else{
      // Стога стоят у длинной стороны поля. Верхние пучки перевязаны.
      for(let x=75;x<end-34;x+=R.int(199,348)){
        for(const a of [x,x+32]){
          const h=R.int(20,33),y=foot(a)+3,w=rn(h*.57);
          b.rect(a-1,y-h-5,2,h,r[1]);
          b.poly([a-w,y,a-w+1,y-h*.39,a-2,y-h,a+3,y-h,a+w,y-h*.41,a+w+1,y],r[3]);
          b.poly([a+2,y-h,a+w,y-h*.41,a+w+1,y,a+w-4,y,a+w-6,y-h*.39],r[5]);
          b.line(a-w+2,y-h*.37,a+w-2,y-h*.37,r[2],2);
        }
      }
      for(const u of [4570,5030,5480,6070]){
        const x=at(u);
        snag(b,x,foot(x)+2,R.int(39,81),x,burnt);
      }
      for(let x=0;x<b.w;x+=R.int(2,4)){
        const y=foot(x)+1,hot=x>end,h=R.int(4,hot?9:15);
        b.line(x,y,x+2,y-h,hot?burnt[2]:r[3]);
        if(!hot)b.line(x+2,y-h,x+4,y-h-3,r[R.int(4,6)],2);
      }
    }
  }
  function cairn(b,x,y,h,r,d){
    const w=rn(h*.22),t=y-h;
    b.poly([x-w,y,x-w+d,t+4,x+d,t,x+d+w,t+3,x+w,y],r[1]);
    b.poly([x+w-3,y,x+w+d-2,t+3,x+w+d,t+3,x+w,y],r[4]);
  }
  function mounds(b,j,foot,at,r,R){
    if(j===1){
      for(let x=12;x<b.w;x+=R.int(76,176))copse(b,x,foot,r,R.int(18,43),x,R.int(3,8));
    }else{
      const positions=j===2?[420,1650,2430,3100,3800,4680,5350]:[174,925,1770,2150,2710,3500,4120,4530,5200,5750];
      for(const u of positions){
        const x=at(u);
        snag(b,x,foot(x)+4,j===2?R.int(59,90):R.int(75,133),x,r);
      }
    }
    if(j===2){
      // Тяжёлая перемычка опирается на обе плиты, насыпь закрывает их низ.
      for(const u of [1080,2920,4810]){
        const x=at(u),y=foot(x)-30;
        for(const a of [x-16,x+15]){
          b.poly([a-8,foot(a)+6,a-6,y-5,a+4,y-6,a+7,foot(a)+6],r[1]);
          b.line(a+4,y-5,a+6,foot(a)+1,r[3],2);
        }
        b.poly([x-27,y-7,x-16,y-13,x+19,y-11,x+26,y-3,x+22,y+2,x-26,y],r[1]);
        b.line(x-16,y-12,x+16,y-11,r[4],2);
      }
    }
    for(let x=43;x<b.w;x+=R.int(84,193)){
      const h=R.int(9,17)+5*j;
      for(const a of [x-16,x,x+22])cairn(b,a,foot(a)+4,a===x?h:rn(h*.69),r,R.int(-4,4));
    }
  }
  function valley(l,b,j,Y,moon){
    const {id,seed}=l,yard=id==='barrows',field=id==='harvest',s=seed+j*171,R=rng(s);
    const [range,crest]=ranges[id],p=LAND.lays[j][0],at=u=>rn(220+(u-220)*p);
    Y+=LAND.lays[j][1];
    if(!j){
      const x=rn(215+l.w*.024);
      if(!field)moon(b,x,Y-113,yard?23:18,hex(yard?'#c3ddce':'#c3e3ed'),false,seed);
      divide(b,Y,seed,ramp(range),field?420:x,field?92:yard?98:109);
      return;
    }
    const r=j===1?ramp(crest):field?rye:yard?(j===2?slate:peat):j===2?pasture:turf;
    const base=Y-[0,54,34,11][j],hill=x=>fbm(x/(j===3?95:145),2,s)-.5;
    const foot=x=>base-rn(hill(x)*(yard?54:39)+vnoise(x/14,3,s)*3);
    (field?crop:yard?mounds:wayside)(b,j,foot,at,r,R);
    const haze=hex(yard?'#869b9c':'#ba8d70');
    for(let x=0;x<b.w;x++){
      const y=foot(x);
      const burn=field&&j>1?smooth((x-at(4210))/77):0;
      const shadow=field?burnt[0]:r[0];
      for(let v=y;v<b.h;v++){
        const d=v-y;
        if(d>69){b.rect(x,v,1,b.h-v,shadow);break;}
        const n=vnoise(x/36,v/9,s),f=vnoise(x/7,v/3,s+9);
        let k=rn(2.6+n+f*.7-d*.046)+(d<2?1:0);
        if(field&&j<3){
          // Полосы пашни расходятся от дальней межи к дороге.
          const strip=(x+17*Math.sin(x/104)+d*1.52*Math.cos(x/87))/20;
          k=(Math.floor(strip+f*.24)%2?3:4)+(n+f*.4>.74?1:0)+(d<2?1:0)-(d>28?1:0);
        }
        const col=r[clamp(k,0,6)];
        const c=burn?mix(col,burnt[clamp(k,0,6)],burn):col;
        b.set(x,v,j===3?c:mix(c,haze,(yard?.45:.31)*smooth(d/25)));
      }
    }
  }
  return {valley,divide,steading,snag,copse};
})();
