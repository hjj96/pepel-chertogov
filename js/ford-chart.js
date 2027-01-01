'use strict';
/* Деревянная бирка переправы. Каждый щит на обороте подписан.
   Бирку можно поднять прямо на карте, даже когда рог уже затрубил. */
const FORD_BOARD=[
  ['una','snorri','helga','ferrier','gudrun','alvis','yorunn','dice','leiv','raven'],
  ['silkRagna','silkGeir','silkAslaug','egil','signe','torir','astrid','tumi','ranveig']
];
function fordTokens(){
  const met=fordRescued();
  return FORD_BOARD.flatMap((row,i)=>row.map((id,j)=>({
    id,u:43+(i?18:0)+j*36,v:20+i*18,x:i?FORD.horn:202,
    here:met.includes(id),name:FORD_ROLL[id][0],act:FORD_ROLL[id][2]
  })));
}
function fordTokenArt(b){
  const c=CHPAL;
  const rope=(x,y,n)=>{
    for(let i=0;i<n;i++){
      const v=y+rn(Math.sin(i*Math.PI/36)*2);
      b.rect(x+i,v-1,1,3,TUSH2);b.set(x+i,v,i%3?c.N:c.p);
    }
  };
  rope(26,19,360);rope(43,37,323);
  for(const q of fordTokens()){
    const x=q.u,y=q.v,u=Object.keys(FORD_ROLL).indexOf(q.id);
    const r=q.here?[c.r,c.b,c.G,c.d][u%4]:c.N;
    b.ellipse(x,y,8,8,TUSH);b.ellipse(x,y,7,7,q.here?c.y:c.n);
    b.ellipse(x,y,6,6,(a,v)=>{
      const h=a-x,k=v-y;
      if(!q.here)return (h-k)%4===0?c.N:c.v;
      if([Math.abs(h)===Math.abs(k),k>=0!==h>=0,Math.abs(h)<=1||Math.abs(k)<=1,Math.abs(h)+Math.abs(k)===5][u%4])return c.p;
      return r;
    });
    b.ellipse(x,y,2,2,q.here?TUSH:TUSH2);
    b.set(x,y-1,q.here?c.y:c.N);b.set(x+1,y,q.here?c.p:c.N);
    if(!q.here)continue;
    b.path([x-2,y+7,x,y+11,x+3,y+6],c.r,1);
    if(fordHeard(q.id)){
      b.ellipse(x,y,3,3,TUSH);b.ellipse(x,y,2,2,c.y);
      b.set(x-1,y-1,c.p);
    }
    for(const d of [-1,1]){
      b.set(x-7*d,y,c.p);b.set(x,y+7*d,c.p);
      b.path([x+10*d,y-1,x+13*d,y,x+10*d,y+1],TUSH2,1);
    }
  }
  chAt(b,CHSIGN.raven,399,35);
  b.path([369,38,393,38,409,33],TUSH2);
}
function fordFigure(b,x,y,down){
  const c=CHPAL;
  if(down){
    for(let j=0;j<8;j++){
      const u=x-17+5*j;
      b.path([u,y,u+4,y-8+j%3],TUSH,3);
      b.path([u,y,u+4,y-8+j%3],c.N);
    }
    chAt(b,CHSIGN.skull,x+20,y);chAt(b,CHSIGN.shield,x+8,y-6);
    return;
  }
  const r=x+10,a=y-30;
  b.path([r-7,y-14,r-8,a+1,r+8,a+1,r+7,y-11],TUSH,3);
  b.path([r-8,a,r+9,y-14,r-8,y-14,r+8,a],TUSH2,2);
  b.rect(r-12,a-6,25,9,TUSH);b.rect(r-11,a-5,23,6,c.n);
  for(let j=-10;j<=11;j+=4)b.rect(r+j,a-9+j%3,2,8,c.n);
  for(const d of [-1,1]){
    chAt(b,CHSIGN.shield,r+d*7,a+2);
    b.path([x-1+d*4,y-13,x-2+d*6,y-2,x-6+d*6,y-2],TUSH,5);
    b.path([x-1+d*4,y-13,x-2+d*6,y-2,x-6+d*6,y-2],c.d,3);
    b.line(r+d*7,a+2,x+48*d,y-5,TUSH2);
  }
  chAt(b,CHSIGN.shield,r,a+2);
  b.path([r+8,a-2,r+8,a-17],TUSH);
  chShape(b,[r+8,a-17,r+16,a-19,r+23,a-16,r+22,a-10,r+15,a-13,r+8,a-11],c.r);
  b.ellipse(x,y-15,10,9,TUSH);b.ellipse(x,y-16,9,7,c.N);
  chShape(b,[x-12,y-19,x-12,y-25,x-6,y-29,x-1,y-26,x,y-19,x-5,y-14,x-9,y-14],c.n);
  b.rect(x-12,y-22,9,3,TUSH);b.set(x-8,y-21,c.Y);
  b.rect(x-13,y-25,12,2,c.S);b.rect(x-6,y-26,1,6,c.y);
  b.path([x-8,y-11,x-21,y-13],TUSH,5);b.path([x-6,y-12,x-21,y-14],c.N,3);
  b.rect(x-26,y-17,7,8,TUSH);b.rect(x-25,y-16,5,6,c.S);
  b.path([x+3,y-17,x-1,y-12,x-9,y-13],TUSH,4);
  b.path([x+3,y-17,x-1,y-12,x-9,y-13],c.n,2);
}
function chFord(){
  const M=CHLAND.ford.M,b=new Buf(M.w,M.h),o=CHPAL;
  const X=x=>rn(chX(M,x)),Y=x=>rn(M.y-chLow(M,x)/M.k);
  const y=M.y+4,t=G.taken;
  const battle=LAND.id==='ford'&&northR()?.battle;
  const done=!!t.fordHeld,wreck=battle?.active?battle.boat>3:done;
  chGround(b,M,{stone:u=>u>759,gap:u=>u>333&&u<651});
  const l=X(333),r=X(651);
  for(let i=l-4;i<=r+4;i++)for(let j=0;j<18;j++){
    if(j>6&&hash2(i,j,335)<(j-6)/12)continue;
    b.set(i,y-3+j,j%4&&((i-j*7)%17<8&&(j&1))?o.c:o.b);
  }
  for(const [a,d] of [[l,-1],[r,1]])for(let i=0;i<5;i++){
    b.rect(a+i*2*d,y-3-i,2,6+i,TUSH2);b.set(a+i*2*d,y-4-i,o.g);
  }
  chShip(b,X(507),y-6,49,{sail:!wreck,tilt:wreck?8:0});
  if(wreck)b.path([X(512),y-10,X(484),y-21,X(439),y-16],TUSH,2);
  for(const [x,h] of [[13,23],[21,37],[31,17],[99,26],[196,22],[214,33],[388,30],[412,19],[420,31]])
    chFir(b,x,Y(M.x0+x*M.s),h);
  const v=Y(126);
  chShape(b,[33,v,36,v-11,49,v-12,54,v],o.s);
  chArch(b,X(91),v,9,9,TUSH);
  chShape(b,[70,v,81,v-20,91,v-22,98,v],o.n);
  chShape(b,[80,v,90,v-21,100,v],o.N);
  b.path([86,v,91,v-11,94,v],TUSH,3);
  b.path([81,v-21,70,v-2],o.p);
  for(const a of [93,104])b.rect(a,v-24,2,24,TUSH);
  b.rect(90,v-21,21,3,TUSH);b.rect(90,v-21,21,1,o.N);
  b.path([103,v-3,103,v-37,95,v-36],TUSH);
  b.rect(96,v-35,7,9,o.r);b.rect(98,v-33,3,3,o.p);
  b.path([95,v-14,99,v-11,105,v-17],o.y,2);
  const gate=X(810);
  for(const s of [-1,1])chPillar(b,gate+s*9,y-4,6,31);
  b.rect(gate-14,y-36,28,5,o.d);b.rect(gate-14,y-37,28,2,TUSH);
  if(!G.won.ford)chMist(b,gate,y-4,31);
  const peg=X(740);
  b.path([gate-9,y-31,peg,y-31,peg,y-24],TUSH,2);
  b.ellipse(peg,y-21,6,6,TUSH);
  b.ellipse(peg,y-21,5,5,(u,v)=>u<peg!==(v<y-21)?o.r:o.N);
  b.ellipse(peg,y-21,2,2,done?o.y:o.S);
  for(let i=0;i<10;i++){
    const u=gate-10+i*2;
    b.rect(u,y-35,1,2,done?o.y:o.n);
  }
  if(LAND.id!=='ford'||!northR()?.shards)chAt(b,CHSIGN.shield,X(661),Y(661));
  if(northTaleDone('ford'))chAt(b,CHSIGN.shield,X(113),Y(113)-17);
  chAt(b,CHSIGN.axe,X(958),y-4);
  fordFigure(b,X(1130),y-4,!!G.won.ford);
  for(let i=0;i<10;i++){
    const u=128+i*10,h=rn(5+3*Math.sin(i*.61)),a=battle?.active?battle.n:done?11:0;
    b.rect(u,118,6,h,TUSH2);b.rect(u+1,118,4,h-1,a>i+1?o.r:a===i+1?o.y:o.S);
  }
  fordTokenArt(b);return b;
}
function fordNotes(){
  const fight=LAND.id==='ford'&&northR()?.battle,held=G.taken.fordHeld;
  return [[205,0,'Ополчение · щиты наверху подписаны'],
    [258,0,held?'Сигнальный рог · брод удержан':'Сигнальный рог · зовёт ополчение'],
    [444,0,fight?.active?(fight.n?'Натиск '+fight.n+' · '+fight.name:'Сбор ополчения'):'Плес · вода гасит горящие стрелы'],
    [507,0,held||fight?.boat>3?'Разбитый драккар · десант на отмели':'Ладья под красным парусом'],
    [661,0,LAND.id==='ford'&&northR()?.shards?'Щепки · руби по скобам на башне':'Обгорелый щит · на обратной стороне видны буквы'],
    [740,0,held?'Щит у ворот · голоса ополчения':'Зарубки над воротами · по одной за натиск'],
    [810,0,'Врата конунга'],
    [1130,0,G.won.ford?'Развалины башни':'Канаты натянуты · взбирайся на башню и руби скобы']];
}
function fordTap(u,v){
  if(v<11||v>47)return;
  const row=fordTokens().find(q=>Math.abs(q.u-u)<12&&Math.abs(q.v-v)<9);
  if(!row)return;
  const m=CHLAND.ford.M;
  if(!chPlace('ford',m.x0+row.u*m.s,0)?.on)return {on:false};
  const detail=fordHeard(row.id)?FORD_ECHO[row.id]:row.act;
  const label=row.here?row.name+' · '+detail:'Пустой щит · '+row.name+' ещё в пути';
  return {on:true,s:label,noPin:!row.here,target:row.here?{x:row.x,h:0,label}:undefined};
}
Object.assign(CHLAND.ford,{art:chFord,notes:fordNotes,tap:fordTap,end:1130,up:43});
CHLAND.ford.M.y=104;
