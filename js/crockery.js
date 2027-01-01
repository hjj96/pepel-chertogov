'use strict';
/* Дежурство в посудной. У каждого блюда свой крюк. Пустой крюк
   больше не опасен. Разбитая тарелка крошится по собственной росписи. */
function larderDust(x,y,col){
  for(let i=0;i<32;i++)part(x+rnd(-14,14),y+rnd(-8,7),rnd(-41,41),rnd(-75,17),
    rnd(.49,1.52),pick(col.slice(4,8)),{g:77,drag:1.55,leaf:true,floor:false,s:i%5?1:2});
}
function larderCover(){
  if(!G.props||P.air||P.sprint||!['move','guard','block','duck','drink','item'].includes(P.state))return null;
  return G.props.find(p=>p.k==='flagon'&&p.s==='ok'&&Math.abs(P.x-p.x)<20&&Math.abs(p.y-P.y)<9);
}
function larderPlate(n){
  if(!larderPlate.bin)larderPlate.bin=[];
  if(larderPlate.bin[n])return larderPlate.bin[n];
  const b=new Buf(33,33),m=[KITCH.woad,KITCH.patina,KITCH.iron,KITCH.ham][n],c=KITCH.milk;
  for(let i=0;i<31;i++)for(let j=0;j<31;j++){
    const u=i-15,v=j-15,a=Math.atan2(u,v),r=Math.hypot(u,v);
    if(r>14)continue;
    const k=rn(5.5-(u+v)*.114-(r<9&&r>7?2:0)-(r>13?2:0));
    const ink=r>11||r<9.5&&r>8.5||r<8&&Math.abs(4+Math.sin(a*(n+4))*1.68-r)<.96;
    b.set(i+1,j+1,(ink?c:m)[clamp(k,1,7)]);
  }
  b.ellipse(16,16,2,2,c[7]);b.set(16,16,m[3]);
  b.outline(EDGE);
  return larderPlate.bin[n]={raw:b,cv:b.canvas()};
}
function larderFragments(q,dir){
  if(q.gone)return;
  q.gone=true;
  const {raw}=larderPlate(q.n),a=shards(raw,16,16,7,null,rn(q.x));
  for(const z of a)z.b.outline(EDGE);
  scatter({x:q.x,y:q.y,a:0,w:31,K:KIND.platter},a,dir,.64);
  crumbs(q.x,q.y,'clay',10,dir,.8);snd('clay',q.x,.73);
}
function larderFlight(s,f,x,rival=null,k=0,pile=0){
  const u=f.x+f.face*(f.boss?52:39),y=f.y-(f.boss?76:78),h=-f.y;
  const d=clamp(Math.abs(x-u)/276+.17,.52,1.04)+k*.08;
  s.dishes.push({src:f,from:u,top:y,x:u,y,goal:x,h,rival,n:f.boss?3:(f.galley+2)%3,
    d,t:0,pile,cap:(rival?44:27)+k*27,dir:Math.sign(x-u)||f.face,a:0});
  snd('swing2',f.x,.74);
}
function larderFeud(s,first){
  if(s.squabble)return;
  s.squabble=true;s.said=null;
  for(const f of s.row)if(!f.dead){
    f.faceOff();
    if(f===first)snd('growlB',f.x,.83);
  }
  if(first&&!first.dead)FX.text(first.x,first.y-102,LARDER_CRIES[first.galley],C.gold[2]);
}
const PAN_TALK=[
  [1,'Ты пробовал суп?'],[0,'Одну ложку.'],[1,'А ложка где?'],[0,'На дне.'],
  [1,'На дне чего?'],[0,'Пуза…'],[1,'Держи тарелку!',true],
  [0,'Уже сыт!'],[1,'А ключ ты съел?'],[0,'Какой из трёх?'],[1,'От кладовой!'],
  [0,'Я думал, тмин.',true]
];
function larderDebate(s,dt){
  if(s.squabble||Math.abs(P.x-1891)>401||Math.abs(P.y+LARDER.B)>104)return;
  s.reply-=dt;
  if(s.reply<=0){
    const [i,line,toss]=PAN_TALK[s.line++%PAN_TALK.length],f=s.row[i];
    if(f.dead||f.state!=='row')return;
    if(toss)f.tossAt(s.row[1-i]);
    snd('mumble',f.x,i?.85:1.25);
    s.said={f,line};s.reply=toss?3.47:1.87;f.quip=1.27;
  }
}
function larderStepDishes(s,dt,active){
  const h=LARDER.A;
  if(active&&Math.abs(P.y+h)<89){
    for(const z of s.hooks){
      if(z.used||Math.abs(P.x-z.x)>57)continue;
      z.used=true;
      const goal=clamp(P.x+P.vx*.6,z.x-43,z.x+56);
      s.dishes.push({x:z.x,y:z.y,from:z.x,top:z.y,h,goal,n:z.n,dir:Math.sign(goal-z.x)||1,
        t:-.39,d:.53,cap:0,fall:true,a:0});
      snd('tapClay',z.x,.82);
    }
  }
  for(const q of s.dishes){
    if(q.gone)continue;
    const old=q.t;q.t+=dt;
    if(q.t<=0){q.a=.15*Math.sin(40*q.t);q.x=q.from+q.a*11;continue;}
    if(q.fall&&old<0)snd('clang',q.x,.38);
    const v=clamp(q.t/q.d,0,1);
    q.x=lerp(q.from,q.goal,v);
    const stop=q.rival?54:q.back?q.back.mid:10;
    q.y=lerp(q.top,-q.h-stop,q.fall?v*v:v)-q.cap*(4*v*(1-v));
    q.a=q.dir*q.t*8.95;
    if(walled(q.from,q.x,-q.h)||rockAt(q.x,-q.y)){larderFragments(q,q.dir);continue;}
    if(q.back){
      if(v===1){
        if(!q.back.dead&&Math.abs(q.x-q.back.x)<55){
          northWound(q.back,q.back.boss?75:46,{poise:36,dir:q.dir});
          FX.sparks(q.x,q.y,q.dir,8);
        }
        larderFragments(q,q.dir);
      }
      continue;
    }
    const p=G.props.find(p=>p.k==='flagon'&&p.s==='ok'&&Math.abs(q.x-p.x)<27&&Math.abs(p.y+q.h)<4&&p.y-q.y<68);
    if(p){batter(p,q.dir,.9,{x:q.x,y:q.y,foe:true});larderFragments(q,q.dir);continue;}
    if(!q.rival&&P.state!=='die'&&Math.abs(P.y+q.h)<96&&Math.abs(P.x-q.x)<22&&q.y>P.y-54&&q.y<P.y+8){
      if(!larderCover()&&!q.miss){
        const r=northDamage('rock',{it:q,x:q.x-q.dir*25,dmg:q.src?.boss?22:14,
          parry:true,push:93,stam:22});
        if(r==='parry'&&q.src&&!q.src.dead){
          q.back=q.src;q.goal=q.src.x;q.dir*=-1;q.cap=42;
          q.back.returnedDish?.();
          q.t=0;q.d=.51;q.from=q.x;q.top=q.y;continue;
        }
        if(r!=='none'&&r!=='dodge'){larderFragments(q,q.dir);continue;}
        q.miss=true;
      }
    }
    if(v===1){
      if(q.rival&&!q.rival.dead&&Math.abs(q.x-q.rival.x)<47){
        q.rival.jolt(q.dir,.98,-16);
        snd('snortB',q.x,.72);
        if(!s.squabble)FX.text(q.x,q.y-56,'Ой!',C.gold[2]);
        else northWound(q.rival,34,{dir:q.dir,poise:21});
      }
      larderFragments(q,q.dir);
    }
  }
  s.dishes=s.dishes.filter(q=>!q.gone);
}

function larderKitchenware(s,X,Y,w){
  if(Math.abs(P.y+LARDER.A)>277)return;
  for(const z of s.hooks){
    const u=X(z.x),v=Y(z.y),top=Y(-LARDER.A-LARDER_BAR);
    if(u< -24||u>w+24)continue;
    // В последний миг перед падением блюдо дрожит на том же крюке.
    const q=z.used&&s.dishes.find(q=>q.fall&&q.from===z.x&&q.t<=0&&!q.gone);
    const a=rn(Math.sin(G.ft*1.7+z.x)*1.75);
    const x=!z.used?u+a:q?X(q.x)+rn(Math.sin(q.a)*14):u;
    northLine(u-1,top,x-1,v-13,'#160f0c',3);
    for(let i=top;i<v-13;i+=5){
      const k=rn(lerp(u,x,(i-top)/(v-13-top)));
      northPixel(k,i,1,4,'#776448');northPixel(k-1,i,3,1,'#776448');northPixel(k-1,i,1,1,'#c39855');
    }
    northPixel(u-3,top-1,7,3,'#211812');northPixel(u-2,top-1,4,1,'#936d47');
    northPixel(x-2,v-15,5,6,'#251a14');northPixel(x-1,v-14,3,3,'#906d4e');
    if(!z.used){
      g.drawImage(larderPlate(z.n).cv,x-16,v-16);
      northPixel(x-1,v-15,3,4,'#452818');northPixel(x-1,v-14,1,3,'#cda36c');
    }
  }
}
function larderShowDishes(s,X,Y,w){
  for(const q of s.dishes){
    if(q.gone||X(q.x)<-80||X(q.x)>w+80||Y(q.y)<-100||Y(q.y)>V.h+40)continue;
    const u=X(q.goal),v=Y(-q.h),a=G.ft;
    if(!q.rival&&!q.back){
      const d=q.fall?rn(23-10*clamp(q.t/q.d,0,1)):13;
      g.fillStyle='#20120e';g.fillRect(u-d,v-2,d*2,3);
      g.fillStyle=Math.sin(a*41)>0?'#d18a44':'#e0bf8e';
      for(const i of [-1,1]){
        g.fillRect(u+i*d-2,v-3,5,1);
        g.fillRect(u+i*d-1,v-7,1,4);
        g.fillRect(u+i*(d-2),v-5,1,3);
      }
    }
    const lift=q.pile&&!q.back?q.pile*(1-smooth(q.t/.19)):0;
    g.save();g.translate(X(q.x+lift*3),Y(q.y-Math.abs(lift)*4));g.rotate(q.a);
    g.drawImage(larderPlate(q.n).cv,-16,-16);
    if(q.t<0||q.back){
      g.fillStyle=q.back?'#affcff':'#ffeba0';
      g.fillRect(-10,-13,1,9);g.fillRect(-14,-9,9,1);
    }
    g.restore();
  }
}
function larderVoices(s,X,Y,w){
  if(!s.said||s.reply<.15||s.squabble||Math.abs(P.y+LARDER.B)>104||s.legendT>.1)return;
  const {f,line}=s.said,k=textWidth(line)+14;
  const left=clamp(X(f.x)+f.face*22-rn(k/2),4,w-k-4);
  const x=clamp(X(f.x),left+8,left+k-8),y=Math.max(left<160?56:40,Y(f.y)-126);
  if(X(f.x)<-240||X(f.x)>w+240)return;
  g.save();
  plaque(left,y,k,17,'bronze');
  drawText(g,line,left+rn(k/2),y+4,hex(f.galley===1?'#e7e5cd':'#ffcf88'),.5);
  for(let i=0;i<5;i++){
    g.fillStyle=i?'#754d2e':'#bf824f';g.fillRect(x-4+i,y+16+i,9-i*2,1);
  }
  g.restore();
}
