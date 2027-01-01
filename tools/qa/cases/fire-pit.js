// Подвесы шахты, свет за стёклами и попадание луча в растопку.
await testPlace('mine2',182);
const p=LOWER_PIT,s=northR();
G.foes=[];G.calm=false;
const draw=g.drawImage,put=Fire.prototype.put,fixtures=[],fires=[];
const glass=[pitLamp(0),pitLamp(1)];
g.drawImage=function(c,...args){
 const kind=glass.indexOf(c);
 if(kind>=0){
   const t=g.getTransform(),u=args[0],v=args[1],x=t.e/V.q+PX(V.ex)-.5,y=t.f/V.q-V.gy-PX(V.eh);
   fixtures.push({kind,x:rn(x),y:rn(y),len:v+2,glowX:x+t.c*(v+14)/V.q,glowY:y+t.d*(v+14)/V.q});
 }
 draw.call(this,c,...args);
};
Fire.prototype.put=function(u,v,o,k){
 if(this===fireSm){
    fires.push({x:u+Math.floor(PX(V.ex)+1e-6),y:v-V.gy-Math.ceil(PX(V.eh)-1e-6),phase:rn(o*14)%7});
 }
 return put.call(this,u,v,o,k);
};
function view(x,h,i){
 const room=ROOMS.find(r=>r.x0<=x&&x<r.x1&&r.bot<=h&&r.top>h);
 P.x=x+(x-room.x0>room.x1-x?-78:78);P.y=-room.bot;P.air=false;
 G.cam.x=camAt(x)+(i%2?34.33:-31.667);G.cam.h=h-38+(i%2?.33:-.667);
 G.tip=G.banner=G.hint=null;G.cards=[];
 G.t+=.39;G.ft+=.39;stepFires(.39);air=roomAir(6);updRooms(.45);
 fixtures.length=fires.length=0;drawFrame(.016);
}
function shot(x,y,tag){
 const out=document.createElement('canvas'),s=V.q,w=94,h=99;
 out.width=s*w;out.height=s*h;
 out.getContext('2d').drawImage(cv,rn(s*(x-V.ex-w/2)),rn(s*(V.gy+y+V.eh-58)),w*s,h*s,0,0,w*s,h*s);
 __save(out,'pit-lamps-'+tag);
}
for(const [x,y,len,ph,kind] of p.hooks){
 for(let j=0;j<2;j++){
   view(x,-y-len-12,j);
   const v=fixtures.filter(l=>l.kind===kind&&l.x===rn(x)&&l.y===rn(y)&&l.len===len);
   if(v.length!==1)throw Error([x,y,'пропал фонарь',v.length].join(' / '));
   const a=v[0],halo=lights.filter(l=>Math.hypot(a.glowX-l.x,a.glowY-l.y)<.8&&l.color===(kind?MINE.teal:MINE.lamp));
   if(halo.length!==1)throw Error([x,y,'свет вне стекла'].join(' / '));
   if(!j||__details)shot(x,y+len+12,x+'_'+rn(y)+'-'+j);
 }
}
check('качание фонарей и свет · '+p.hooks.length,p.hooks.length===45);
view(2386,p.A+23,0);
const coals=fires.filter(q=>q.y===-p.A-16&&Math.abs(q.x-2386)<=8);
check('горн кузницы',coals.length===3&&new Set(coals.map(q=>q.phase)).size===3&&lights.some(q=>q.x===2386&&q.y===-p.A-23));
shot(2386,-p.A-22,'hearth');
let n=0;
for(let mask=0;mask<16;mask++){
 for(const q of s.glass)q.state=mask>>q.i&1;
 pitLightPath(s);view(PIT_FIGURE,p.A+34,mask);
 const on=s.receiver==='furnace',flames=fires.filter(q=>q.x===PIT_FIGURE&&q.y===-p.A-34);
 if(flames.length!==Number(on)||lights.filter(l=>l.x===PIT_FIGURE&&l.y===-p.A-40).length!==Number(on))throw Error('печь у зеркал '+mask);
 if(on||!mask)shot(PIT_FIGURE,-p.A-35,'mirror-'+mask);
 n+=Number(on);
}
check('луч зажигает печь',n===1);
