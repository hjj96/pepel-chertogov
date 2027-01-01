// Мелкие огарки. Проверяем уже запечённую стену после укладки плит, подставки,
// попадание каждого огонька на свой фитиль и мерцание при движении камеры.
const wax=belowWax,draw=drawRigs,rect=g.fillRect,groups=[],points=[];
belowWax=function(b,x,base,n){
 const start=CANDLES.length;
 wax(b,x,base,n);
 groups.push({x,y:base-WORLD_UP,list:CANDLES.slice(start)});
};
drawRigs=function(...args){
 g.fillRect=function(u,v,w,h){
   if(this.fillStyle==='#ffd36a'&&w===1){
     const t=this.getTransform();
     const x=rn((t.e+t.a*u)/V.q+PX(V.ex)),y=rn((t.f+t.d*(v+h))/V.q-V.gy-PX(V.eh));
     points.push({x,y,h});
   }
   rect.call(this,u,v,w,h);
 };
 try{draw(...args);}finally{g.fillRect=rect;}
};
for(const id of __areas.length?__areas:['undercroft','bone','shipcrypt']){
 groups.length=0;await testPlace(id,142);
 G.foes=[];G.calm=true;
 const back=W.back.getContext('2d');
 const pixel=(x,y)=>new Uint32Array(back.getImageData(x,WORLD_UP+y,1,1).data.buffer)[0];
 const expect=(ok,x,y,s)=>{if(!ok)throw Error([id,x,y,s].join(' / '));};
 for(const {x,y,list} of groups){
   const room=ROOMS.find(r=>r.x0<=x&&x<r.x1&&r.bot<=-y&&r.top> -y);
   expect(room&&list.length>=3,x,y,'группа в комнате');
   const seen=list.map(()=>new Set());
   for(const [a,b] of list){
     expect(pixel(a-1,b)===hex('#593720')&&pixel(a-1,b+1)===hex('#eee2bd'),a,b,'фитиль и воск');
     expect(pixel(a-1,y-1)===YARD_WAX[0],a,b,'подставка');
   }
   for(let j=0;j<4;j++){
     P.x=x+(x-room.x0>room.x1-x?-78:78);P.y=-room.bot;P.air=false;
     G.cam.x=camAt(x)+(j%2?47.33:-33.667);G.cam.h=room.bot+j*.33;
     air=roomAir(6);updRooms(.45);
     stepFires(.18);G.t+=Math.PI/18;G.ft+=.18;
     G.cards=[];G.tip=G.banner=G.hint=null;
     points.length=0;drawFrame(.016);
     for(const [i,[a,b,r]] of list.entries()){
       const p=points.filter(q=>q.x===a-1&&q.y===b);
       expect(p.length===1,a,b,'одно пламя на фитиле');
       if(r)expect(lights.filter(l=>l.x===a-1&&l.y===b-1&&l.r===r).length===1,a,b,'свечение');
       seen[i].add(p[0].h);
     }
     if(j===0||__details&&j===3){
       const out=document.createElement('canvas'),s=V.q,w=148,h=78;
       out.width=s*w;out.height=s*h;
       out.getContext('2d').drawImage(cv,rn(s*(x-V.ex-w/2)),rn(s*(V.gy+y+V.eh-51)),w*s,h*s,0,0,w*s,h*s);
       __save(out,'votive-'+id+'-'+x+'_'+y+'-'+j);
     }
   }
   expect(seen.every(s=>s.has(2)&&s.has(3)),x,y,'мерцание каждого фитиля');
 }
 check(id+' · '+groups.length+' подсвечников · '+CANDLES.length+' огней',
   groups.length==={undercroft:4,bone:11,shipcrypt:2}[id]&&CANDLES.length===groups.reduce((n,g)=>n+g.list.length,0));
}
