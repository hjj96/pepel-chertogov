'use strict';
/* Синий строй. Те, кто держал этот брод в первую ночь, лежат под водой лицом к тому берегу. Каждый павший враг
   будит щит на дне. Когда щитов хватает, герой трубит, и дружина встаёт по воде, как посуху, и один раз проходит
   брод до самых ворот. После битвы она встаёт ещё раз — попрощаться. */
const BLUE={need:34,speed:214,stop:702,r:ramp('#081722 #0e2937 #17414f #276272 #4b8f9b #93c9c9 #eafcf6'),edge:hex('#1c5566'),
  /* отставание от первого, ряд вглубь, кто из пятерых */
  row:[[0,1,0],[15,0,3],[29,1,1],[45,0,2],[58,1,3],[75,0,4],[87,1,2],[104,0,0],[117,1,4],[133,0,1],[146,1,0]]};
/* вся фигура переводится в холодный свет по своей же светотени: верх каждой детали ловит луну, подол тает в тумане */
function blueTone(b){
  const r=BLUE.r,oy=this.oy,w=b.w;
  b.map((c,x,y)=>{
    const low=(y-oy+15)/17;if(low>0&&hash2(x,y>>1,77)<low*.92)return 0;
    const l=((c&255)*.34+(c>>>8&255)*.5+(c>>>16&255)*.16)/255;
    return r[clamp(rn(l*5.4+(y&&b.d[(y-1)*w+x]?0:1.9)),0,6)];
  });
  b.outline(BLUE.edge);
  if(b===this.buf)for(let i=0;i<(this.eyes||[]).length;i+=2){const x=rn(this.eyes[i]),y=rn(this.eyes[i+1]);b.rect(x-1,y-1,2,2,r[6]);}
}
/* пятеро живых теней, у каждой свой скелет и своё оружие; остальные в строю идут с ними в ногу */
function blueCrew(s){
  if(s.blueMen)return s.blueMen;
  const make=(f,ph,idle,L)=>{
    f.tone=blueTone;f.stand=()=>{f.cut=0;};f.floor=()=>f.y;f.state='chase';f.face=1;f.ph=ph;f.y=0;f.idlePose=idle;if(L)f.L={...f.L,...L};return f;
  },o={green:true,aware:true,noname:true};
  return s.blueMen=[make(new Huscarl(0,o),0,H_IDLE),make(new Levy(0,o),1.1,L_IDLE),make(new Huscarl(0,o),2.3,H_IDLE,{k:1.1,cape:null,collar:null,weapon:'sword'}),
    make(sagaFoe('guard',0,o),Math.PI,D_IDLE),make(new Levy(0,o),Math.PI+1.1,L_IDLE,{k:1.07})];
}
/* ---------- рог героя: вдох, долгий зов, клинок вперёд ---------- */
/* боевой рог: мундштук у губ, раструб вперёд и вверх, две медные скобы */
WEAPON.hornb=(()=>{
  const b=new Buf(18,15),r=ramp('#2b2018 #4d3a29 #76603f #a18a62 #c9b988 #e6dcb8'),c=MINE.copper;
  b.noodle(1,11,10,14,14,3,.7,3.2,(x,y)=>tn(r,3.9-Math.max(0,(y-7)*.5)+(x-9)*.04));
  b.ellipse(14,3,3.4,2.1,r[1]);b.ellipse(14,3,2.4,1.2,r[0]);b.line(11,2,13,1,r[5]);
  for(const [x,y] of [[6,11],[11,8]]){b.line(x,y-2,x+1,y+2,c[2],2);b.set(x,y-2,c[4]);}
  return {b,px:8,py:11};
})();
ANIM.heroRally=[[0,P_IDLE],
  K(.16,{ln:3,hy:1,hdx:0,bx:9,by:3,bb:6,ax:3,ay:11,wa:54,nod:5}),
  K(.3,{ln:-6,hx:-1,hdx:-1,hdy:-1,nod:-9,bx:10,by:-3,bb:7,ax:-2,ay:11,wa:74,f1x:6,f2x:-6}),
  K(.66,{ln:-8,hx:-1,hdx:-1,hdy:-2,nod:-13,bx:11,by:-5,bb:7,ax:-3,ay:10,wa:80,f1x:6,f2x:-7}),
  K(.8,{ln:-2,hx:0,hy:1,hdy:0,nod:-2,bx:3,by:5,bb:5,ax:-5,ay:-15,ab:-4,wa:-108,f1x:5,f2x:-7}),
  K(.94,{ln:8,hx:3,hy:2,nod:3,bx:-4,by:7,bb:4,ax:16,ay:-3,ab:2,wa:-7,f1x:11,f2x:-8},easeOut),
  K(1.2,{ln:7,hx:3,hy:2,nod:3,bx:-4,by:7,bb:4,ax:16,ay:-2,ab:2,wa:-4,f1x:11,f2x:-8}),K(1.4,P_IDLE)];
ANIM.heroRally.live=(p,t)=>{const on=t>.07&&t<.74;p.item=on?'hornb':null;p.noShield=true;p.slung=!!P.L.shield&&!unarmed();p.bare=unarmed();p.ia=lerp(44,-8,smooth((t-.1)/.22));if(t>.3&&t<.68)p.by+=Math.sin(t*46)*.3;};
const blueReady=b=>!!b&&b.active&&!b.rest&&b.charge>=BLUE.need&&!northR().line;
function blueCall(){
  const s=northR(),b=s.battle;if(!blueReady(b))return;
  b.charge=0;b.calls=(b.calls||0)+1;P.face=1;P.vx=0;
  pSet('cast');P.act='heroRally';P.inv=Math.max(P.inv,1.7);snd('blueHorn',P.x);buzz('hard');
  later(.34,()=>{G.slow=Math.max(G.slow,.5);duskIt?.(1.2,.2,'#0a1a2c');});
  later(.56,()=>{
    if(northR()!==s||!b.active)return;
    s.line={t:0,x:P.x-28,v:0,hit:new Set(),n:0,step:0,b};snd('blueWake',P.x);shake(2);
    FX.ring(P.x-30,Math.min(0,ground(P.x-30))-14,70,'#7fd8ee',.55);
    if(b.calls===1)FX.text(P.x,P.y-64,'Щиты на дне откликнулись',hex('#a9e2ea'));
  });
  later(1.36,()=>{if(P.state==='cast'&&P.act==='heroRally')pSet('move');});
}
const blueDepth=x=>Math.min(0,ground(clamp(x,20,LEVEL_W-20)));
/* каждый в строю сам сбивает того, кто оказался у его щита */
function blueHit(s,q,mx){
  const b=q.b;
  for(const f of G.foes){
    if(!f.waveUnit||f.dead||q.hit.has(f)||f.x<mx-9||f.x>mx+19)continue;
    q.hit.add(f);q.n++;f.hurt({dmg:72,dir:1,w:2.3,poise:90,heavy:true,fell:true,cut:-12,blue:true});
    const y=f.y-22;FX.ring(f.x,y,20,'#a9e2ea',.26);
    for(let i=0;i<5;i++)part(f.x,y+rnd(-9,9),rnd(40,190),rnd(-90,10),rnd(.25,.5),pick(BLUE.r.slice(4)),{g:120,glow:true,floor:false});
    if(q.n%2)snd('blockBig',f.x,.5);
  }
  const r=b.ram;
  if(r&&!r.smash&&fordRamHead(r)<mx+12&&r.x+140>mx)fordRamDrop(b,r,G.foes.filter(f=>f.waveUnit),true);
}
function blueStep(s,dt){
  const q=s.line;
  if(q){
    q.t+=dt;q.v=BLUE.speed*smooth((q.t-.8)/.34);q.x+=q.v*dt;
    for(const a of blueCrew(s)){a.x=q.x;a.vx=q.v;a.t+=dt;if(q.v>5)a.ph+=q.v*dt*TAU/cycOf(q.v,a.L.k||1);a.simCloth(dt);}
    if(s.host)s.host.awe=Math.max(s.host.awe,smooth((q.t-.7)/.4));
    let alive=0;
    BLUE.row.forEach(([back,near],i)=>{
      const mx=q.x-back,up=clamp((q.t-i*.034)/.46,0,1);if(mx>BLUE.stop+66)return;alive++;
      if(up>.5)blueHit(s,q,mx);
      if(Math.random()<dt*(q.v>40?7:3))near&&mx<655&&mx>336?ripple(mx,.7):0;
      if(Math.random()<dt*5)part(mx+rnd(-8,6),blueDepth(mx)-rnd(2,36),rnd(-34,6),rnd(-26,-4),rnd(.4,.9),pick(BLUE.r.slice(3,6)),{g:-10,glow:true,floor:false});
    });
    if(q.v>60&&(q.step-=dt)<0){q.step=.15;snd('blueStep',q.x);shake(1.1);if(wetAt(q.x))plashAt(q.x+8,1.5);else FX.dust(q.x,4,10,34);}
    /* стрелы сгорают о поднятые щиты */
    for(const a of q.b.weather)if(!a.end&&a.x>q.x-170&&a.x<q.x+16&&a.t>a.delay*.72){a.end=true;const[x,y]=fordArrowAt(a,a.t);FX.sparks(x,y,-1,6);snd('hitMail',x,.4);}
    if(!q.slam&&q.x>BLUE.stop){q.slam=true;snd('slam',BLUE.stop);snd('crack',BLUE.stop,.8);shake(5);buzz('hard');FX.ring(BLUE.stop+12,ground(BLUE.stop)-26,84,'#7fd8ee',.5);lamp(BLUE.stop,ground(BLUE.stop)-30,120,'#8fdcff',.5);}
    if(!alive||q.t>6.5)s.line=null;
  }
  const h=s.honor;
  if(h){
    h.t+=dt;for(const a of blueCrew(s)){a.x=P.x;a.vx=0;a.t+=dt;a.simCloth(dt);}
    if(!h.said&&h.t>1.3){h.said=true;snd('blueWake',P.x,.7);}
    if(!h.bow&&h.t>3.5){h.bow=true;snd('splash',P.x,.4);for(const m of h.men)ripple(m.x,1.1);}
    if(h.t>5)s.honor=null;
  }
}
/* прощание: дружина встаёт вокруг героя, поднимает оружие и уходит обратно под воду */
function blueHonor(s){
  const men=[];for(const d of [-176,-139,-104,-71,-41,43,74,108,141,178]){const x=P.x+d;if(x>300&&x<690)men.push({x,near:men.length%2,who:men.length*3%5,d:Math.abs(d)/420});}
  s.honor={t:0,men};snd('blueHorn',P.x,.6);
}
function blueFigure(a,x,y,near,k,up,SX,SY,w){
  if(k<=.02||SX(x)<-70||SX(x)>w+70)return;
  const z=near?1:.93,sink=(1-smooth(up))*50,line=Math.round(SY(y))+(near?1:-5),F=a.face<0?-1:1;
  g.save();g.beginPath();g.rect(0,0,w,line);g.clip();g.globalAlpha=k;
  g.translate(SX(x),SY(y+sink)-(near?0:6));g.scale(F*z,z);g.drawImage(a.cv,-a.rx,-a.ry);g.restore();
  /* отражение стоит в воде вниз головой и тает */
  if(x>340&&x<652){g.save();g.beginPath();g.rect(0,line,w,26);g.clip();g.globalAlpha=k*.2;g.translate(SX(x),2*line-SY(y+sink)+(near?0:6));g.scale(F*z,-z);g.drawImage(a.cv,-a.rx,-a.ry);g.restore();}
  glowAt(g,SX(x),SY(y)-22+sink*.4,25,'70,150,178',k*(near?.13:.08));
}
function blueDraw(s,SX,SY,w){
  const q=s?.line,h=s?.honor;if(!q&&!h)return;const crew=blueCrew(s);
  if(q){
    for(const a of crew)a.draw();
    for(const near of [0,1])BLUE.row.forEach(([back,n,who],i)=>{
      if(n!==near)return;const mx=q.x-back,up=clamp((q.t-i*.034)/.46,0,1),gone=clamp((mx-BLUE.stop)/58,0,1),k=(near?.86:.55)*smooth(up)*(1-gone),y=blueDepth(mx);
      blueFigure(crew[who],mx,y,near,k,up,SX,SY,w);if(i%3===0&&k>.05)addLight(mx,y-22,62,'#5aa9c8',.8*k,.13);
    });
  }else{
    const up=smooth(h.t/.9)*(1-smooth((h.t-3.5)/1.2)),lift=smooth((h.t-1.2)/.35)*(1-smooth((h.t-3)/.5));
    crew.forEach((a,i)=>{
      const base={...a.idlePose},p=mixPose(base,{...base,ax:4,ay:-16,ab:-3,wa:[-96,-88,-98,-102,-90][i],nod:-8,ln:-2},lift);p.hy+=Math.sin(G.t*1.7+i)*.4;a.paint(p,'honor');
    });
    for(const near of [0,1])for(const m of h.men)if(m.near===near){
      const a=crew[m.who],u=clamp(up-m.d*.5*(h.t<2?1:0),0,1),y=blueDepth(m.x);a.face=m.x<P.x?1:-1;
      blueFigure(a,m.x,y,near,(near?.84:.54)*u,u,SX,SY,w);if(near)addLight(m.x,y-22,56,'#5aa9c8',.65*u,.11);
    }
    for(const a of crew)a.face=1;
  }
}
/* щит на табличке: наливается светом с каждым павшим */
function blueGauge(b,x,y){
  const k=clamp(b.charge/BLUE.need,0,1),full=k>=1&&!northR().line,cv=made('blue-gauge',()=>{const q=new Buf(17,17);fordShield(q,8,8,7,{});return q.canvas();}),lit=made('blue-gauge-lit',()=>{const q=new Buf(17,17);fordShield(q,8,8,7,{});q.map(c=>{const l=((c&255)+(c>>>8&255)+(c>>>16&255))/765;return BLUE.r[clamp(rn(l*6)+2,2,6)];});return q.canvas();}),n=rn(15*k);
  if(full)glowAt(g,x+8,y+8,20,'120,214,244',.5+.3*Math.sin(G.ft*6));
  g.drawImage(cv,x,y);if(n>0)g.drawImage(lit,0,16-n,17,n,x,y+16-n,17,n);
}
/* ---------- звуки ---------- */
SFX.blueHorn=(v,p,a)=>{
  a.n({f:420,type:'bandpass',f2:90,q:3,v:v*.1,d:1,pan:p,echo:.4});
  for(const [f,d,l] of [[147,.62,0],[196,1.9,.42]])for(const [m,k,w] of [[1,.17,'sawtooth'],[2.01,.07,'triangle'],[3.02,.05,'sine']])a.o({w,f:f*m*.9,f2:f*m,ft:.14,d,dl:l,a:.1,v:v*k,lp:w==='sawtooth'?620:undefined,trem:5,pan:p,echo:.55});
};
/* хор без слов и щиты, поднятые разом */
SFX.blueWake=(v,p,a)=>{
  for(const [f,d,l,k] of [[98,2.2,0,.17],[147,2,.07,.13],[196,1.9,.13,.1],[294,1.6,.24,.05]])for(const e of [-8,7])a.o({w:'sawtooth',f:f*.96,f2:f,ft:.45,det:e,d,a:.3,dl:l,v:k*v,lp:720,pan:p,echo:.6});
  a.n({type:'lowpass',f:260,f2:1500,d:.7,a:.55,v:.3*v,pan:p,echo:.4});
  for(let i=0;i<7;i++){a.o({w:'triangle',f:900+i*170,f2:860+i*160,d:.42,dl:.56+i*.013,v:.05*v,pan:p,echo:.5});}
  a.n({f:1700,d:.09,dl:.56,v:.4*v,q:1.3,pan:p,echo:.3});
};
SFX.blueStep=(v,p,a)=>{a.o({f:96,f2:36,d:.2,v:.7*v,pan:p});a.n({type:'lowpass',f:520,d:.1,v:.4*v,pan:p});a.o({w:'triangle',f:760,f2:690,d:.16,v:.05*v,pan:p,echo:.3});};
/* войско на том берегу отвечает рогу: сотни глоток, потом удары щитов */
SFX.hostRoar=(v,p,a)=>{
  for(let i=0;i<9;i++){const f=92+i*11+Math.random()*7;a.o({w:'sawtooth',f:f*.86,f2:f*1.16,ft:.5,d:1.3+Math.random()*.5,a:.34,dl:Math.random()*.2,v:.05*v,lp:900+Math.random()*500,trem:16+Math.random()*9,pan:p,echo:.5});}
  a.n({f:520,f2:880,q:.7,d:1.5,a:.45,v:.34*v,pan:p,echo:.5});a.n({type:'lowpass',f:300,d:1.4,a:.3,v:.3*v,pan:p});
  for(const t of [1.05,1.3,1.55])a.n({f:1300,q:.9,d:.1,dl:t,v:.26*v,pan:p,echo:.45});
};
/* ---------- музыка брода: барабаны на ладьях, рога, низкие струны. Чем дальше натиск, тем гуще ---------- */
MUSIC.ford=(a,t,i)=>{
  const b=a.mus,q=northR()?.battle,n=q?.active?q.n:0,calm=!q?.active||q.rest,s=i%16,bar=i/16|0,hot=n>=8,dt=hot?.103:n>=5?.109:.115,R=[38,38,34,36,38,41,43,45][bar>>1&7];
  const drum=(v,f=112,d=.3)=>{a.o({at:t,f,f2:38,d,v,bus:b,echo:.12});a.n({at:t,type:'lowpass',f:640,d:.06,v:v*.4,bus:b});};
  if(calm){if(s===0)drum(.5);if(s===3)drum(.28,96);if(s===0&&bar%2===0)for(const d of [-6,6])a.o({at:t,w:'sawtooth',f:M(26),det:d,d:3,a:.8,v:.09,lp:240,bus:b});return .15;}
  /* большой барабан: три, три, три, три, два, два */
  if([0,3,6,9,12,14].includes(s))drum(s===0?.86:s===12?.62:.5,s===0?118:130);else if(n>=2)drum(.1+(s%2?0:.06),176,.1);
  if(hot&&(s===15||s===13||s===7))drum(.34,158,.16);
  /* щиты о щиты */
  if(n>=2&&(s===4||s===12||n>=7&&s===10)){a.n({at:t,f:1750,q:1.2,d:.09,v:.13,bus:b,echo:.2});for(const f of [870,1310])a.o({at:t,w:'triangle',f,f2:f*.97,d:.16,v:.022,bus:b,echo:.3});}
  if(s===0&&bar%2===0)for(const [m,v] of [[R-12,.12],[R-5,.05]])for(const d of [-6,5])a.o({at:t,w:'sawtooth',f:M(m),det:d,d:dt*30,a:.05,v,lp:280,bus:b});
  {const m=R+[0,0,12,0,0,8,0,0,7,0,0,5,3,0,2,0][s];for(const d of [-7,7])a.o({at:t,w:'sawtooth',f:M(m),det:d,d:.13,v:s%3?.06:.095,lp:hot?1050:n>=5?860:660,bus:b});}
  /* зов и ответ рогов */
  if(bar%4===0||n>=4&&bar%4===2){const L={0:[50,5],6:[57,5],12:[62,13]}[s];if(L)for(const d of [-5,6])a.o({at:t,w:'sawtooth',f:M(L[0]+(bar%4===2?-5:0)),det:d,d:dt*L[1],a:.05,v:.075,lp:1150,bus:b,echo:.45});}
  if(n>=4&&s===0&&bar%2===0)for(const m of [R+24,R+(R===34||R===41?28:27),R+31])for(const d of [-9,8])a.o({at:t,w:'sawtooth',f:M(m),det:d,d:dt*29,a:.5,v:.027,lp:1000,bus:b,echo:.3});
  if(n>=6){const L=[[0,62],[6,65],[12,64],[16,69],[28,67],[32,65],[38,64],[44,62],[48,60],[56,57],[64,62],[70,65],[76,69],[80,70],[92,69],[96,67],[102,65],[108,64],[112,62]],q=L.find(e=>e[0]===i%128);if(q)for(const d of [-6,6])a.o({at:t,w:'sawtooth',f:M(q[1]-(n>8?0:12)),det:d,d:dt*7,a:.06,v:.07,lp:n>8?1500:1100,bus:b,echo:.4});}
  return dt;
};
