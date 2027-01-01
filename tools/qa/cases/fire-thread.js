// Сначала звеним, затем режем нагретым клинком. Обход всех 9 гнёзд.
// Сравниваем то, что действительно рисуется, с концами сигнальной нити.
await testPlace("web",182);G.foes=[];
const s=northR(),draw=g.drawImage,line=northLine,put=fireSm.put;
let bell,wire,fire,end;
g.drawImage=function(c,x,y){
  if(c.width===19&&c.height===22)bell=[x+9,y+10];
  return draw.apply(this,arguments);
};
northLine=function(x,y,u,v,c){
  if(c==='#ff8b38')wire=[x,y,u,v];
  if(c==='#a39897')end=Math.max(end,y,v);
  return line.apply(this,arguments);
};
fireSm.put=function(x,y){fire=[x,y];return put.apply(this,arguments);};
let frames=0,both=0;
for(const q of s.webs){
  const X=x=>rn(x)-q.x+112,Y=y=>rn(y)-rn(q.y)+111;
  const points=new Set();
  for(let i=0;i<42;i++){
    bell=null;lights.length=0;
    silkBell(X,Y,222,{...q,ring:1.35-i/60,rang:true});
    const halo=lights.find(l=>l.color==='#ff5532');
    if(!bell||!halo||bell[0]!==X(halo.x)||bell[1]!==Y(halo.y))throw Error('блик звонка '+[q.x,i]);
    points.add(bell[0]);
  }
  check('качание и блик · '+q.x,points.size>8);
  const dir=Math.sign(q.px-q.x);
  hereAt(q.x-dir*39,q.h||undefined);testStep(24);P.face=dir;P.burn=18;press('light');
  check('рассечь · '+q.x,waitFor(()=>q.cut,23)&&!q.ring);
  let length=Math.abs(q.px-q.x),saw=0;
  for(let i=0;i<28;i++){
    wire=fire=null;lights.length=0;
    silkBroodDraw({webs:[q],burning:s.burning},X,Y,222);
    const glow=lights.find(l=>l.color==='#ff8624');
    if(!q.empty){
      if(!wire||!fire||!glow)throw Error('ожидали огонь на жилке '+[q.x,i]);
      const [x,y,u,v]=wire,r=Math.abs(u-x);
      if(x!==fire[0]||y!==fire[1]||X(glow.x)!==x||Y(glow.y+4)!==y||
         u!==X(q.px)||v!==Y(q.h?-q.h:ground(q.px))-10||r>length)
        throw Error('огонь и концы нити '+[q.x,i,...wire]);
      length=r;frames++;saw++;
    }else if(wire||fire||glow||s.burning.some(a=>a.q===q))throw Error('гнездо уже разрушено · '+q.px);
    if(i===14)testShot('fire-thread-'+q.x);
    testStep();
  }
  if(!saw)both++;
  check('погасло у кладки · '+q.px,q.empty&&!s.burning.length);
  P.burn=0;testStep(61);
}
check('две пары сбиты одним взмахом, кадров с огнём · '+frames,both===2&&frames>100);
const active={...s.webs[0],cut:false,rang:true,ring:.71,empty:false};
s.caught=active;s.snare=.71;silkEnd(s,active,false);
check('разрез снимает тревогу и путы',active.cut&&!active.ring&&!s.snare&&!s.caught);
const white=LADDERS.filter(l=>!silkWood(l));
for(const l of white){
  let checkEnd=0;
  for(let i=0;i<120;i++){
    end=-1e4;
    silkWhite({...l,off:true,grow:(i+1)/60},x=>x-l.x+54,y=>y+l.h1+16);
    if(end>=16+l.h1-l.h0)throw Error('концы проступили под настилом · '+[l.x,i]);
    if(end>0)checkEnd++;
  }
  check('свободные нити вплелись в нижний узел · '+l.x,checkEnd>32);
}
check('все белые пряди',white.length===10);
