/* Сверяем нарисованную полосу металла с осью удара, а не только
   две расчётные точки. Проверяем и короткую проекцию в полёте. */
const paint=Actor.prototype.paint,view={...V},cam=G.cam.h,{cos,sin,PI}=Math;
let a;
Actor.prototype.paint=function(...args){
  const res=paint.apply(this,args);
  if(this.L.head==='sgSurt')a=this;
  return res;
};
g.save();g.resetTransform();G.cam.h=0;
try{
  for(const [w,h,base,face] of [[440,240,200,-1],[360,160,132,1]]){
    const x=665,y=ground(x),left=face===1?80:340;
    Object.assign(V,{w,h,ex:x-left,gy:base-y,eh:0,fx:0,fy:0,q:1});
    for(const action of ['leap','rush','swing','cast','shot']){
      const f={x,y,face,saga:'surt',t:0,action,aim:0,phase:face===1?2:1,eyes:[],fade:1};
      const ranged=action==='cast'||action==='shot';
      let minSteel=Infinity;
      for(const [state,u] of [['move',0],['wind',.62],['wind',.94],['attack',.085],
        ['attack',.15],['attack',.21],['attack',.3],['recover',.45]]){
        const id=[action,h,state,u].join(' ');
        f.state=state; f.anim=u; f.t=.74*u;
        f.lift=action==='leap'&&state==='attack'?-59*sin(PI*Math.min(1,u/.3)):0;
        f.y=y+f.lift;
        f.warning=state==='wind'?{t:.12}:null;
        // Даём завершиться переходу из предыдущего движения.
        for(let i=0;i<3;i++){
          G.t+=.06;G.ft+=.06;
          sagaLordArt(f);
        }
        const [X,Y]=a.hand,c=cos(a.wa),s=sin(a.wa);
        const size=Math.hypot(a.tip[0]-X,a.tip[1]-Y);
        const full=state==='move'||state==='attack'&&u===.3&&!ranged;
        if(!Number.isFinite(size)||full&&size<106)
          throw Error('Короткий клинок '+id);
        /* Светлая заточка должна быть отделена тёмной гранью от
           светящегося дола. У самых рун дол местами перекрыт. */
        let steel=0;
        for(let i=24;i<size-3;i++){
          let dark=false,light=false,solid=false;
          for(let v=-9;v<=9;v++){
            const t=a.buf.get(rn(X+i*c-v*s),rn(Y+i*s+v*c));
            if(!t||t===EDGE)continue;
            if(Math.abs(v)<=2)solid=true;
            const r=t&255,b=t>>16&255;
            if(r<99&&b<119)dark=true;
            if(r>133&&b>132)light=true;
          }
          if(!solid)throw Error('Разрыв лезвия '+id+' '+i);
          if(light&&dark)steel++;
        }
        if(full)minSteel=Math.min(minSteel,steel/(size-27));
        if(action==='leap'&&(state==='wind'||state==='attack')){
          const hx=a.hand2[0]-X,hy=a.hand2[1]-Y;
          if(Math.abs(hx*c+hy*s+17)>.5||Math.abs(hx*s-hy*c)>.5)
            throw Error('Вторая ладонь сошла с рукояти '+id+' '+[hx*c+hy*s,hx*s-hy*c]);
          if(!a.eyes.length)throw Error('Глаза за клинком '+id);
          if(f.warning){
            const dx=(f.warning.x-x)*face-X+a.rx,dy=f.warning.y-f.y-Y+a.ry;
            if(Math.abs(dx*s-dy*c)>.5||dx*c+dy*s<22||
               f.warning.y-y+base<(h===160?38:23))
              throw Error('Блик ушёл с лезвия под шкалу '+id+' '+[dx*s-dy*c,dx*c+dy*s,f.warning.y-y+base]);
          }
        }
        if(state==='attack'){
          if(!!a.lastP.smear===ranged)throw Error('Лишний или пропавший след '+id);
          const [sx,sy,angle,,scale]=a.arc.at(-1),d=WEAPON.sgFlame.len*scale;
          if(!(Math.hypot(sx+d*cos(angle)-a.wx(a.tip[0]),sy+d*sin(angle)-a.wy(a.tip[1]))<.1))
            throw Error('След разошёлся с остриём '+id);
        }
      }
      check('Кромка и траектория · '+action+' · '+w+'×'+h,minSteel>.62);
    }
  }
}finally{Actor.prototype.paint=paint;Object.assign(V,view);G.cam.h=cam;g.restore();}
