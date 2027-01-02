'use strict';
/* Лист литейщицы. Две середины пролёта закреплены в железе.
   Остальные нужно перейти по льду. Остывший жёлоб помечается синим. */
function forgeSpot(x,h=0){
  const m=CHLAND.forge.M;
  return [chX(m,x),m.y-(h>64?h:chLow(m,x))/m.k];
}
function forgePages(){
  const T=G.taken,s=LAND.id==='forge'?northR():null;
  const Q=(x,h,dy,label,r=10,dx=0)=>{
    const [u,v]=forgeSpot(x,h);
    return {x,h,u:rn(u)+dx,v:rn(v)-dy,r,label};
  };
  const q=[
    Q(297,0,16,T['forge-chest0']?'Ледяная ниша · пусто':'Ледяная ниша · Зимний клык',11),
    Q(534,0,17,T.slagSeed?'Крылатое клеймо':'Молот · закали белую заготовку',12),
    Q(1061,0,35,s?.poured?'Пустой ковш':'Ковш · разруби шнур',12,4),
    Q(SMELT.tender,SMELT.loft,6,'Диса · литейщица',8,-3),
    Q(SMELT.drum,SMELT.loft,15,T.slagCast?'Искра · '+(northTaleDone('forge')?'услышал зов':'нужна песня горна'):T.slagSeed?'Форма · принеси перо':'Форма · не хватает пера',10,5),
    Q(KILN.x,0,36,northTaleDone('forge')?'Поющий пар · три голоса':'Три трубы · открой заслонку',17),
    Q(2880,0,15,BAG.arm==='winter'?'Наковальня · клык в руке':G.roam?'Наковальня · взять Зимний клык':'Уготовь Зимний клык',7),
    Q(2982,0,31,G.won.forge?'Ход в Чертог':BAG.arm==='winter'?'Последний горн · сталь остыла':'Последний горн · закали сталь',11),
    Q(3381,0,56,G.won.forge?'Остывший Сурт':'Сурт · только зимний клинок',23)
  ];
  for(const [i,p] of CHLAND.forge.lists.PITS.entries()){
    const x=(p.x0+p.x1)*.5;
    const cold=!!T['slagRail'+i],rail=(i===1||i===3)&&(!s||p.grate);
    const msg=cold?'Закалённый мост':s&&p.ice?'Лёд · можно обновить ударом':rail?'Решётка · успей закалить':'Лава · нужна морозная волна';
    q.push({...Q(x,0,-8,msg,10),rail,cold,ice:s&&p.ice});
  }
  return q;
}
function forgeChartTap(u,v){
  const dist=p=>Math.hypot(u-p.u,v-p.v);
  const a=forgePages().filter(p=>dist(p)<=p.r).sort((a,b)=>dist(a)-dist(b))[0];
  if(!a)return;
  const {x,h,label}=a;
  return chPlace('forge',x,h).on?{s:label,on:true,target:{x,h,label}}:{on:false};
}
function chSlag(){
  const {M:m,lists}=CHLAND.forge,b=new Buf(m.w,m.h),c=CHPAL,T=G.taken,R=rng(317);
  const X=x=>rn(chX(m,x)),Y=x=>rn(forgeSpot(x)[1]),q=forgePages();
  // Кратер за Дисой. Вместо заливки — цвет самого пергамента.
  for(const [x,y,z] of [[48,42,29],[90,30,39],[258,42,21],[296,34,41],[334,53,29]]){
    const l=rn(z*.84);
    b.path([x-l-6,y+z,x-11,y+12,x,y,x+8,y+7,x+l,y+z],VEL[3]);
    b.path([x-9,y+10,x-5,y+7,x-3,y+8,x-1,y+4,x+4,y+12,x+6,y+8],VEL[4]);
    for(let i=8;i<z*.65;i+=4)b.line(x+4,y+i,x+l-1,y+z*(i/z+.28),VEL[4]);
  }
  for(const x of [38,119,284,350]){
    const y=R.int(18,33);
    b.path([x-8,y+3,x,y+3,x+4,y,x+13,y,x+17,y+2,x+27,y+2],VEL[4]);
  }
  const u=139,v=36;
  b.path([u-39,v+43,u-19,v+20,u-7,v,u+6,v,u+18,v+24,u+30,v+31],c.n);
  for(const a of [-1,1]){
    for(let j=12;j<35;j+=4)b.line(u+a*(j*.38+4),v+j,u+a*(j*.57+4),v+j+6,VEL[4]);
    b.path([u,v,u+6*a,v+2,u+7*a,v+9,u+9*a,v+10,u+9*a,v+18,u+17*a,v+28],c.r,2);
    b.path([u,v-1,u+5*a,v+2,u+7*a,v+9],c.y);
  }
  for(let i=0;i<7;i++){
    const s=i+2,x=u+rn(i*i/3),y=v-4-3*i;
    b.ellipse(x,y,s,rn(s*.55),VEL[4]);b.ellipse(x-1,y-1,s-1,rn(s*.44),VEL[3]);
  }
  for(let j=0;j<5;j++){
    const l=X(j?lists.PITS[j-1].x1:0),r=X(lists.PITS[j]?.x0??3670);
    for(let x=l;x<=r;x++){
      const v=Y(m.x0+x*m.s),D=Math.min(r-x,x-l);
      const h=rn(Math.min(16,D*3.1)+5+R.int(0,5));
      for(let i=0;i<h;i++){
        const a=i%6,p=(x+(i>5?5:0))%9;
        b.set(x,v+i,i===0||i===h-1?TUSH:i===1?c.S:a===0&&i!==1||!p?TUSH2:p===1?c.N:i>=10?VEL[3]:c.d);
      }
    }
  }
  for(const [i,p] of lists.PITS.entries()){
    const {u,rail,cold,ice}=q[i+9],l=X(p.x0),r=X(p.x1),v=Y(p.x1);
    for(let x=l-5;x<=r+5;x++){
      const t=rn(v+4+Math.max(0,Math.abs(x-u)-4)*1.98);
      for(let j=0;j<19-R.int(0,5);j++){
        const z=R.int(1,7);b.set(x,t+j,j<2?c.y:j<4||z<3?c.o:z>5?c.r:c.R);
      }
    }
    for(const d of [-1,1]){
      const x=u+9*d;
      b.rect(x-1,v-4,2,6,TUSH);b.set(x,v-5,c.n);
    }
    if(!rail&&!ice&&!cold)continue;
    b.rect(l-1,v-1,r-l+3,4,TUSH);
    b.rect(l,v,r-l+1,2,cold||ice?c.c:c.N);
    for(let x=l;x<=r;x+=3)b.rect(x,v,1,2,cold||ice?c.b:c.d);
  }
  const A=q[0],B=q[1],C=q[2],D=q[3];
  chShape(b,[A.u-8,A.v-14,A.u,A.v-9,A.u+8,A.v-14,A.u+6,A.v-2,A.u,A.v+3,A.u-6,A.v-2],c.b);
  b.path([A.u-5,A.v-6,A.u+5,A.v-6,A.u,A.v],c.c);
  b.line(A.u,A.v-12,A.u,A.v,c.w,2);b.line(A.u-3,A.v-5,A.u+3,A.v-5,c.y);
  const anvil=(x,y,n)=>{
    chShape(b,[x-7,y-n,x+5,y-n,x+5,y-n+3,x+2,y-n+5,x+4,y-1,x-4,y-1,x-2,y-n+5,x-6,y-n+3],c.d);
    b.line(x-6,y-n+1,x+4,y-n+1,c.S);
  };
  anvil(B.u,Y(B.x),9);
  const a=B.u,v1=Y(B.x)-29;
  b.rect(a-11,v1,3,29,TUSH);b.line(a-11,v1,a+8,v1,c.n,3);
  b.rect(a-1,v1-1,3,12,TUSH);b.rect(a-6,v1+8,13,9,TUSH);
  b.rect(a-5,v1+9,11,6,c.n);b.line(a-4,v1+9,a+5,v1+9,c.o);
  b.rect(a-3,v1+18,7,2,T.slagSeed?c.c:c.y);
  const y=Y(1101),x=C.u,z=C.v;
  b.rect(x-13,z-11,28,3,TUSH);b.rect(x+11,z-8,3,y-z+9,c.n);
  b.line(x+12,z+6,x+1,z-8,TUSH,2);
  for(const d of [-6,6])b.line(x+d,z-11,x+d,z-1,c.d);
  chShape(b,[x-8,z-3,x+8,z-3,x+6,z+8,x-4,z+8],c.N);
  b.rect(x-6,z-2,12,2,LAND.id==='forge'&&northR()?.poured?c.d:c.y);
  b.rect(x-5,z+4,11,1,TUSH2);b.rect(x-7,z-7,3,3,c.R);
  const level=D.v+6,left=X(1460),right=X(1718);
  b.rect(left,level,right-left+1,3,TUSH);
  for(const t of [left+2,left+6])b.rect(t,level,1,Y(1500)-level,c.n);
  for(let i=level+3;i<Y(1500);i+=3)b.rect(left+2,i,5,1,c.n);
  for(const d of [left+10,right-2])b.rect(d,level+2,2,Y(1599)-level-3,TUSH);
  b.path([right-2,level+16,right-3,level+9,left+11,level+19],c.n,2);
  b.rect(D.u-3,D.v-3,7,9,c.n);
  b.rect(D.u-2,D.v-7,5,5,TUSH);b.rect(D.u,D.v-6,3,3,c.y);
  b.line(D.u+1,D.v,D.u+6,D.v-2,c.d);
  const a1=q[4].u,z1=q[4].v;
  b.rect(a1-4,level-5,8,5,c.n);b.rect(a1-5,level-7,10,3,TUSH);
  chShape(b,[a1-6,z1+2,a1-2,z1-2,a1+2,z1-1,a1+4,z1-8,a1+8,z1-5,a1+6,z1-3,a1+4,z1-4,a1+3,z1+4,a1-4,z1+5],T.slagCast?c.o:c.s);
  b.line(a1-2,z1+4,a1-4,z1+8,TUSH);b.line(a1+2,z1+4,a1+2,z1+8,TUSH);
  if(T.slagCast)chShape(b,[a1,z1+1,a1-7,z1-4,a1-10,z1-12,a1-4,z1-10,a1-2,z1-5],c.c);
  const f=q[5].u,h=q[5].v;
  for(let i=-1;i<=1;i++){
    const t=h-30+5*Math.abs(i);
    const x=f+i*6;
    b.rect(x-2,t,5,h-t,TUSH);b.rect(x-1,t+1,3,h-t-1,c.s);b.rect(x-3,t,7,3,c.n);
    b.set(x,t+2,c.S);
    if(T['tale-forge'])b.path([x,t-2,x-1,t-6,x+2,t-10],c.c,2);
  }
  for(const d of [-1,1]){
    chShape(b,[f+d*7,h-8,f+d*13,h-13,f+d*20,h-11,f+d*22,h-4,f+d*17,h+3,f+d*14,h+3,f+d*18,h-4,f+d*15,h-8,f+d*11,h-1],c.o);
    b.line(f+d*20,h-10,f+d*16,h-8,TUSH);
  }
  chShape(b,[f-11,h-5,f-7,h-11,f+7,h-11,f+11,h-5,f+10,h+9,f+4,h+18,f-4,h+18,f-10,h+9],c.d);
  for(const d of [-1,1]){
    b.line(f+d*2,h-1,f+d*9,h-3,TUSH,4);
    b.rect(f+d*5-1,h-2,3,2,T['tale-forge']?c.c:c.y);
    b.path([f+d*2,h+4,f+d*7,h+7,f+d*8,h+9],c.o,2);
  }
  b.line(f,h-4,f,h+4,c.S);
  for(let i=-4;i<=4;i+=2)b.line(f+i,h+9,f+i,h+14,c.n);
  // Последняя наковальня стоит отдельно от значка привала.
  const rack=q[6].u,top=q[6].v;
  b.rect(rack-2,top+5,5,10,TUSH);b.rect(rack-1,top+5,3,10,c.n);
  chShape(b,[rack-5,top,rack+3,top,rack+3,top+2,rack+1,top+3,rack+3,top+5,rack-3,top+5,rack-1,top+3],c.d);
  b.line(rack-4,top,rack+3,top,c.S);
  const px=q[7].u,base=Y(2982);
  if(!G.won.forge)chMist(b,px,base,24);
  for(const d of [-1,1])chPillar(b,px+d*6,base,4,27);
  b.rect(px-9,base-30,19,4,TUSH);b.rect(px-8,base-29,17,2,c.S);
  for(const x of [px-6,px+5])b.rect(x,base-30,2,4,c.n);
  anvil(px+5,base-30,8);
  b.line(px-5,base-39,px+11,base-39,TUSH,3);
  b.line(px-4,base-39,px+9,base-39,G.won.forge?c.s:BAG.arm==='winter'?c.c:c.o);
  b.rect(px+7,base-41,1,5,c.y);
  const {u:zx,v:zy}=q[8],live=!G.won.forge;
  for(const d of [-1,1]){
    const x=zx+19*d,v=base-36;
    b.rect(x-3,v,7,36,TUSH);b.rect(x-2,v+2,5,32,c.d);
    b.line(x,v+8,x,v+29,c.n);b.rect(x-4,v,9,4,TUSH);
    b.set(x-1,v+5,live?c.o:c.S);b.set(x+1,v+5,live?c.o:c.S);
  }
  const i=live?c.R:c.s,j=live?c.y:c.S;
  chShape(b,[zx-13,zy-16,zx-5,zy-8,zx,zy-21,zx+5,zy-8,zx+14,zy-17,zx+10,zy+1,zx-10,zy+1],i);
  b.rect(zx-9,zy-4,19,3,j);
  if(live){
    b.line(zx,zy-14,zx,zy-5,j,2);
    chShape(b,[zx-10,zy+1,zx+10,zy+1,zx+8,zy+8,zx+3,zy+14,zx-4,zy+14,zx-9,zy+8],c.d);
    for(const d of [-1,1]){
      b.line(zx+d*7,zy+3,zx+d*3,zy+5,TUSH,3);b.set(zx+d*4,zy+5,c.y);
    }
    b.line(zx-4,zy+11,zx+4,zy+11,c.R);
  }
  return b;
}
{
  const c=CHLAND.forge;
  Object.assign(c.M,{y:104,k:2.55,h:156});
  Object.assign(c,{art:chSlag,tap:forgeChartTap,spot:forgeSpot,up:29,
    place:(x,h)=>h>69&&x>=1460&&x<=1718?{s:'Галерея Дисы',on:G.roam||x>=(G.walk.forge?.[0]??1e5)-40&&x<=(G.walk.forge?.[1]??0)+40}:null});
}
