// На обратном пути указатель зеркальный. Закрытое стекло и его
// подсветка должны совпасть с рамой и при дробном положении камеры.
const ids=__areas.length?__areas:Object.keys(NORTH_PINS);
const art=[northSignArt(-1),northSignArt(1)],signs=[],panes=[],frost=[];
const draw=g.drawImage,fill=g.fillRect,put=Fire.prototype.put;
g.drawImage=function(c,...args){
  if(art.includes(c))signs.push({d:c===art[0]?-1:1,x:args[0],y:args[1]});
  return draw.call(this,c,...args);
};
g.fillRect=function(x,y,w,h){
  if(w===5&&h===6)panes.push({x,y});
  return fill.call(this,x,y,w,h);
};
Fire.prototype.put=function(u,v,o,k){
  if(this===fireCold)frost.push({x:u+Math.floor(PX(V.ex)+1e-6),y:v-V.gy-Math.ceil(PX(V.eh)-1e-6)});
  return put.call(this,u,v,o,k);
};
function view(x,h,d,j){
  P.x=clamp(x+(x<LEVEL_W/2?83:-83),17,LEVEL_W-17);P.y=-h;P.air=false;
  G.cam.x=camAt(x)+(j?.33:-.667);G.cam.h=h+(j?.67:-.333)+d;
  G.ft+=.38;G.t+=.38;stepFires(.38);
  G.cards=[];G.tip=G.banner=G.hint=null;
  if(DEEP){air=roomAir(6);updRooms(.45);}
  signs.length=panes.length=frost.length=0;drawFrame(.016);
}
function photo(id,x,h,j){
  const out=document.createElement('canvas'),s=V.q,w=102,z=94;
  out.width=w*s;out.height=z*s;
  out.getContext('2d').drawImage(cv,rn(s*(x-V.ex-w/2)),rn(s*(V.gy+V.eh-h-49)),w*s,z*s,0,0,w*s,z*s);
  __save(out,'fire-sign-'+id+'-'+x+'-'+j);
}
let n=0;
for(const id of ids){
  const exits=LANDS[id].exits.filter(e=>e.north&&!e.arch&&e.to!=='inn');
  if(['refuge','throne'].includes(id)||!exits.length&&id!=='tomb')continue;
  await testPlace(id,133);G.foes=[];
  for(const e of exits){
    const x=e.x,h=e.h||-ground(x),d=e.face||1;
    for(let j=0;j<2;j++){
      G.roam=j;view(x,h,0,j);
      const u=rn(x)-Math.floor(PX(V.ex)+1e-6),v=V.gy+Math.ceil(PX(V.eh)-1e-6)+rn(-h);
      const mark=signs.find(s=>s.d===d&&s.x===u-22&&s.y===v-54);
      const dx=d<0?12:-13,c=northLock(e.to)?'#9cc2d9':'#ffb75a';
      const glass=mark&&panes.some(p=>p.x===mark.x+(d<0?32:7)&&p.y===mark.y+17);
      const pool=lights.filter(q=>q.color===c&&q.x===x+dx&&q.y===-h-34);
      if(!glass||pool.length!==1)throw Error([id,x,h,d,c,glass,pool.length].join(' / '));
      if(!j||__details)photo(id,x,h+34,j);
    }
    if(id==='forge'&&e.to==='throne'){
      G.inBoss=true;view(x,h,0,1);
      check('Во время боя с Суртом выход не светится',!signs.length&&
        !lights.some(q=>q.x===x-13&&q.y===-h-34));
      G.inBoss=false;view(x,h,0,1);
      check('После боя указатель вернулся',signs.length===1);
    }
    n++;G.roam=0;
  }
  if(id==='tomb')for(let j=0;j<4;j++){
    view(2357,F4,41,j%2);
    check('светильник Нефа',frost.filter(q=>q.x===2357&&q.y===-F4-80).length===1
      &&lights.some(q=>q.x===2357&&q.y===-F4-87));
    photo(id,2357,F4+80,j);
  }
  check('плафоны · '+id+' · '+exits.length,true);
}
console.log('всего указателей',n);
