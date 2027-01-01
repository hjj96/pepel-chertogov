'use strict';
/* Данные касания не входят в расчёт урона. Масса относительно веса
   из окна атаки, задержка руки в мягкой цели (мс), ход плеча при отскоке.
   Последний столбец задаёт характер следа. */
function steelFeel(mass, bite, recoil, edge, element='') {
  return {mass,bite:bite/1000,recoil,edge,element};
}
const STEEL_FEEL = {
  sword:     steelFeel(1,    46, 1,    'edge'),
  spear:     steelFeel(.92,  24, .86,  'point'),
  axe:       steelFeel(1.09, 77, 1.18, 'wedge'),
  brand:     steelFeel(.96,  40, .9,   'edge','fire'),
  hatchet:   steelFeel(.91,  34, 1.02, 'wedge'),
  great:     steelFeel(1.07, 64, 1.11, 'wide'),
  seax:      steelFeel(.82,  19, .73,  'nick'),
  flail:     steelFeel(.97,  27, .54,  'chain'),
  maul:      steelFeel(1.12, 72, 1.26, 'hammer'),
  harpoon:   steelFeel(1.02, 45, 1.08, 'barb'),
  saw:       steelFeel(.89,  33, .85,  'teeth'),
  bolt:      steelFeel(.96,  29, .96,  'point','storm'),
  anchor:    steelFeel(1.17, 91, 1.37, 'anchor'),
  dawn:      steelFeel(1.02, 38, .92,  'ray'),
  winter:    steelFeel(1.12, 81, 1.22, 'wedge','ice'),
  scythe:    steelFeel(1.01, 52, .94,  'hook'),
  spine:     steelFeel(.87,  31, .75,  'whip'),
  moon:      steelFeel(.93,  36, .86,  'wide','ice'),
  sun:       steelFeel(1.06, 51, 1.07, 'edge','fire'),
  roses:     steelFeel(.86,  25, .79,  'nick'),
  bell:      steelFeel(.96,  32, .68,  'bell'),
  fangs:     steelFeel(.83,  21, .71,  'sting'),
  ladle:     steelFeel(.71,  17, 1.19, 'tin'),
  kingsword: steelFeel(1.08, 50, 1.03, 'king'),
  staff:     steelFeel(.94,   0, 0,    'rune'),
  firestaff: steelFeel(1.08,  0, 0,    'rune','fire'),
  icestaff:  steelFeel(.96,   0, 0,    'rune','ice'),
  stormstaff:steelFeel(.91,   0, 0,    'rune','storm'),
  windstaff: steelFeel(1.02,  0, 0,    'rune','wind'),
  crossbow:  steelFeel(.87,   0, 0,    'point'),
  bare:      steelFeel(.73,  17, .85,  'fist'),
  // Старые комплекты и кинематографические модели вне сумки.
  heart:     steelFeel(1.14, 70, 1.3,  'hammer'),
  hook:      steelFeel(.95,  49, 1.12, 'hook'),
  glaive:    steelFeel(1.07, 45, 1.08, 'wide'),
  bow:       steelFeel(.8,    0, 0,    'point'),
  surt:      steelFeel(1.1,  71, 1.22, 'wide','fire')
};
const STEEL_TINT = {fire:'#ff9747',ice:'#89ddff',storm:'#ceabff',wind:'#8ce3c1'};
const STEEL_INK = {
  flesh: ['#ffedcb','#faa064','#cc6544'],
  armor: ['#fcffff','#9ad9ef','#5399cb'],
  shield:['#fff0c1','#ffbc65','#c47440'],
  bone:  ['#fff8dd','#e2c89d','#958162'],
  stone: ['#e1ebee','#9eabb0','#747b81']
};
const STEEL_CHIPS = {
  armor:ramp('#6684aa #a1ddff #b7eeff #fffff2'),
  shield:ramp('#935633 #c78d4d #dda663 #ffd384'),
  bone:ramp('#927e5d #b69e73 #e0c58f #f8edc6'),
  stone:ramp('#545963 #777e88 #929093 #a7abb2')
};
function steelStroke(o) {
  const id=o.id, tool=STEEL_FEEL[id]||STEEL_FEEL.sword;
  let {edge,bite,recoil,mass,element}=tool;
  let thrust=!!o.thrust,blunt=!!o.blunt;
  if(edge==='king'){
    if(blunt){edge='hammer';bite=.072;recoil=1.2;element='fire';}
    else if(thrust){edge='point';bite=.027;element='storm';}
    else edge='edge';
  }
  if(edge==='hook'&&id==='scythe'&&o.w<1.2){edge='nick';bite=.024;mass=.89;}
  if(edge==='whip'&&(o.heavy||P.state==='lunge')){bite=.018;recoil=.45;mass=.96;}
  if(edge==='teeth'&&o.open){bite=.046;mass=1.04;}
  if(o.element)element=o.element;
  if(edge==='rune'){thrust=element==='ice';blunt=element==='wind';}
  if(edge==='sting'||edge==='barb'||id==='crossbow')thrust=true;
  if(edge==='hammer'||edge==='anchor'||edge==='fist')blunt=true;
  if(edge==='point'&&!thrust&&!o.shot){edge='edge';bite=.041;}
  return {mass,bite,recoil,edge,thrust,blunt,element};
}
// Длинный клинок успевает достать несколько врагов за 2–3 тика.
// Им достаются собственные следы, но толчок и пауза общие.
function steelImpact(f, result, o) {
  if(!['hit','kill','guard','immune','parry'].includes(result))return;
  const shot=!!o.shot,own=!!o.own,id=o.id||artId(),dir=o.dir||P.face;
  const material=steelSurface(f,result);
  const x=o.x??f.x-dir*f.r*.5,y=o.y??f.y-elMid(f);
  const at=o.exact?{x,y}:steelPoint(f,material,dir,x,y);
  const open=id==='saw'&&!!SAW.form;
  const stroke=steelStroke({...o,id,open});
  const kill=result==='kill',linked=!!o.linked,heavy=!!o.heavy;
  const force=clamp((o.w||1)*stroke.mass+(kill?.36:linked?.17:0),.4,3);
  const charge=heavy&&!shot&&!own&&!o.crit?clamp(o.charge||0,0,1):0;
  const guard=material==='shield',hard=guard||material==='armor'||material==='stone';
  const rapid=own&&o.volume<.69;
  const q={...stroke,id,material,force,dir,x:at.x,y:at.y,cut:o.cut??0,heavy,linked,kill,
    shot,open,own,charge,crit:!!o.crit,broken:!!o.broken,volume:o.volume??1};
  const held=!!P.hits&&P.hits===P.steelGrip?.swing;
  const repeated=!shot&&held&&G.ft-P.steelGrip.at<.107;
  const secondary=G.props===strikeFrame.props&&G.t===strikeFrame.t;
  if(!secondary){strikeFrame.props=G.props;strikeFrame.t=G.t;strikeFrame.n=0;strikeFrame.best=0;}
  const index=strikeFrame.n++;
  const modest=rapid||repeated||index>0;
  q.volume*=index>1?.28:index===1?.59:repeated?.78:1;
  q.modest=modest;
  if(result!=='immune'&&result!=='parry')steelReact(f,q);
  if(index<3)steelSound(q);
  if(index<6){
    if(q.broken) {
      const rim=steelPoint(f,'shield',dir,x,y);
      steelTrace(f,{...q,...rim,material:'shield',force:force*.83,modest:true});
    }
    steelTrace(f,q);
  }
  const weight=force*(guard?1.12:1)*(shot?.27:1)*(own?.68:1);
  // Снаряд не удерживает руку после выпуска. Без остановки у цепных
  // разрядов, волн и частых тиков особых приёмов.
  if(!shot&&!own&&!o.crit&&result!=='immune'&&result!=='parry'){
    const bite=guard?0:stroke.bite*(hard?.62:1)*(heavy?1.18+.13*charge:1);
    if(!kill&&!o.art)P.drag=Math.max(P.drag||0,bite*(repeated?.45:1));
    if(!repeated||guard||force>P.steelGrip.force){
      P.steelGrip={...q,swing:P.hits,state:P.state,at:G.ft,face:P.face,second:!!o.second};
    }
  }
  if(weight<=strikeFrame.best)return q;
  strikeFrame.best=weight;
  const softened=rapid||repeated;
  const base=(stroke.thrust?.011:.017)+.029*force;
  const resistance=guard?.021:material==='armor'?.012:material==='bone'?.006:0;
  const pause=q.crit?.145:shot?0:own?0:result==='immune'?.022:
    clamp(base+resistance+(linked?.009:0)+(heavy?.009:0)+charge*.006,.018,.123+charge*.006)*(softened?.48:1);
  if(pause>0)freeze(pause);
  if(shot||rapid||own)return q;
  G.jit=G.calm||force<1.15||softened?null:f;
  const ax=guard?-1:hard?.76:1, up=stroke.thrust?0:Math.sin(q.cut*RAD);
  const push=(stroke.thrust?3.7:stroke.blunt?1.88:2.86)*force;
  const sink=stroke.blunt?2.36:stroke.edge==='wedge'?2:1.55;
  const k=softened?.46:1;
  kick(dir*ax*k*Math.min(6.7,push),guard?-.58*force:k*force*sink*(stroke.blunt?.84:up));
  if(!softened&&force>1.55)zoom(q.x,q.y,.018*force);
  if(!softened)buzz(q.crit?'crit':guard?'block':force>=2.1?'big':force>=1.48?'hard':force<.85?'tap':'hit');
  return q;
}
const strikeFrame={};
// При блоке обычная анимация уже переведена за активное окно. Если взять
// её позу как есть, длинное остриё пройдёт сквозь щит на весь стоп-кадр.
// Останавливаем замах у обода. Древко скользит назад между ладонями.
function steelCatch(p, q, age) {
  if(p.flip || p.rot || q.second)return p;
  const t=smooth((age-.038)/.164), push=1-t;
  const thrust=q.thrust, shaft=thrust&&['bolt','spear','harpoon'].includes(q.id);
  const x=(q.x-P.x)*P.face, y=q.y-P.y;
  if(x<=2 || y < -52 || y>4)return p;
  const b={...p,ln:thrust?-1:1,ax:thrust?-3:Math.min(4,x-12),ay:thrust?4:9,flat:0,
    hx:Math.min(0,p.hx),hy:0,wa:thrust?-6:-36};
  const {H1,W,wk}=rigOf(0,0,b,P.L);
  if(!W?.len)return p;
  const dx=Math.max(2,x-H1[0]),dy=y-H1[1];
  const dist=Math.hypot(dx,dy)+1, reach=W.len*wk;
  b.wa=clamp(Math.atan2(dy,dx)/RAD,thrust?-32:-82,thrust?21:8);
  b.wa-=Math.min(1,age*18)*(thrust?6:16)*q.recoil;
  b.ax-=Math.sin(Math.PI*clamp(age/.168,0,1))*q.recoil*1.6;
  const out=flowPose(b,p,t);
  // Возврат через верх. Обычный взмах в это время проходит сквозь
  // цель и вниз. Вплетать эту часть траектории после блока нельзя.
  const raised=lerpAng(b.wa,shaft?-59:-68,smooth((age-.02)/.125));
  out.wa=lerpAng(raised,p.wa,smooth((age-.173)/.17));
  out.smear=null;
  const slide=shaft?clamp((reach-dist)/wk,0,W.len*.6)*push:0;
  if(slide)out.arm9={...W,px:W.px+slide,len:W.len-slide};
  out.wl=lerp(p.wl??1,clamp(dist/((W.len-slide)*wk),.36,1),push);
  return out;
}
// Короткий ход плеча и кисти после касания. Ноги и координаты игрока
// не двигаются. Для кистеня или хлыста нельзя поворачивать свободный конец.
function steelGripPose(p) {
  const q=P.steelGrip;
  if(!q||!q.swing||q.swing!==P.hits||q.state!==P.state||q.face!==P.face||q.id!==artId()||
    p.bare||p.ring||P.lock)return p;
  const age=G.ft-q.at;
  if(age<0||age>.35)return p;
  const block=q.material==='shield',metal=q.material==='armor';
  if(block)return steelCatch(p,q,age);
  if(G.calm||age>.21)return p;
  const hard=metal||q.material==='stone';
  const t=age/(metal?.133:.113+.023*q.force);
  if(t>1)return p;
  const hand=q.second&&p.oa!=null?'b':'a',a=hand==='b'?'oa':'wa';
  const back=hard?-1:1;
  const k=(.54+.34*q.force)*q.recoil*(metal?1:.71)*
    (.76+.24*Math.cos(4*t))*(1-smooth(t))*(q.modest?.66:1);
  const vertical=q.thrust?0:Math.sin(q.cut*RAD);
  const pull=k*back*(q.thrust?1.64:1.08);
  p={...p};
  p.ln=(p.ln||0)+pull*1.24;
  p.hdx=(p.hdx||0)-pull*.6;
  p[hand+'x']=(p[hand+'x']||0)+pull;
  p[hand+'y']=(p[hand+'y']||0)+k*vertical*back;
  if(!q.thrust&&p[a]!=null&&q.edge!=='chain'&&q.edge!=='whip'&&!p.arm9){
    p[a]+=back*Math.sign(vertical||1)*k*(metal?3.65:2.25);
  }
  return p;
}

// Отдельные следы металла, кромки щита и мягкой цели. Вспышка
// живёт по времени остальных искр, в том числе во время стоп-кадра.
function steelTrace(f,q){
  const {x,y,dir,material:m,force:w,shot,element,edge}=q;
  const guard=m==='shield',armor=m==='armor',flesh=m==='flesh';
  const low=q.own||q.modest||G.calm;
  const a=(q.thrust?0:q.cut)*RAD;
  const ink=STEEL_INK[m],tint=STEEL_TINT[element];
  const k=(.62+.31*w)*(low?.68:1)*(shot?.84:1);
  const c={x,y,dir,a,k,n:0,max:q.own?5:guard?9:armor?8:7,
    seed:Math.floor(G.t*300+x*7+y*13),ink,tint,material:m,contact:true,broken:q.broken,
    edge,blunt:q.blunt,thrust:q.thrust,linked:q.linked};
  G.bursts.push(c);
  if(!low&&!G.lamps.some(v=>!v.t&&Math.abs(v.x-x)<55)){
    lamp(x,y,30+w*14,tint||ink[1],.066+w*.021);
  }
  if(flesh&&!q.own&&!q.blunt){
    const len=(q.thrust?7:edge==='wide'||edge==='hook'?17:edge==='nick'?8:12)*k;
    FX.cut(x,y,a,dir*len,q.linked?'#fffad1':tint||'#ffe3bb');
  }
  const n=rn(k*(q.broken?10:armor?7:guard?6:flesh?5:4));
  for(let i=0;i<n;i++){
    const u=hash2(c.seed,i,4),v=hash2(c.seed,i,7);
    const spark=armor||guard&&i%3===0;
    const chip=guard||m==='stone'||m==='bone';
    const pal=spark?(armor?STEEL_CHIPS.armor:C.spark):flesh?(f.gore||C.blood):STEEL_CHIPS[m];
    const col=pal[Math.floor(u*pal.length)%pal.length];
    const axis=guard?Math.PI+(v-.41)*2.3:armor?-1.49+(v-.5)*2.96:
      q.blunt?(v-.5)*3.1:a*.63+(v-.5)*(q.thrust?.65:1.55);
    const speed=k*(spark?78+u*143:chip?42+u*88:44+u*81);
    const vx=dir*Math.cos(axis)*speed,vy=Math.sin(axis)*speed-(chip?42:25);
    part(x+vx*.017,y+vy*.017,vx,vy,(spark?.11:flesh?.23:.16)+u*.18,col,
      {s:spark||u<.65?1:2,drag:spark?3:1.1,glow:spark,wet:flesh,g:chip||flesh?420:289});
  }
}
// Светлые штрихи нарисованы на сетке мира. Их размер меняется вместе
// с оружием, а направление следует линии конкретного удара.
function drawSteelMark(c,x,y){
  const {k,dir:F,a,material:m,ink,edge}=c;
  const t=c.n/c.max,z=1-t,e=1-z*z;
  const cold=m==='armor',guard=m==='shield',soft=m==='flesh';
  const light=c.linked?'#fffddd':ink[0];
  const rim=c.tint||ink[1];
  function stroke(u,v,p,h,color,size=1){
    northLine(x+F*u,y+v,x+F*p,y+h,color,size);
  }
  if(guard){
    // Дуга на ободе и разлетающиеся в сторону атакующего щепки.
    for(const d of [-1,1]){
      const r=(c.broken?17:13)*k*(.55+.45*e);
      stroke(-1,d*r*e,1,d*r,ink[1]);
      stroke(1,d*r,4+4*e,d*r*1.16,c.broken?light:ink[2]);
    }
    if(t<.69)stroke(0,-7*k*z,0,7*k*z,light,t<.31?2:1);
  }
  if(!soft){
    const count=Math.max(2,rn((cold?7:guard?5:4)*k));
    for(let i=0;i<count;i++){
      const n=hash2(i,c.seed,11),w=hash2(i,c.seed,23);
      const b=guard?Math.PI+(w-.5)*2.35:cold?-1.38+2.9*(i/(count-1)-.5)+a*.19+(w-.5)*.51:
        Math.PI*2*(i+w*.7)/count;
      const r=k*(3+e*(9+n*(cold?18:12)));
      const l=k*(cold?10:6)*z*(.4+n);
      const co=Math.cos(b),si=Math.sin(b);
      stroke(co*(r-l),si*(r-l),co*r,si*r,t<.48?i%2?light:rim:ink[1]);
    }
  }
  if(soft||cold){
    const co=Math.cos(a),si=Math.sin(a);
    if(c.blunt){
      // Дробящий удар расходится короткими лучами от места вмятины.
      for(let i=0;i<6;i++){
        const b=i*Math.PI/3+.21,R=k*(3+8*e),r=R*(.38+.62*t);
        stroke(Math.cos(b)*r,Math.sin(b)*r,Math.cos(b)*R,Math.sin(b)*R,i%2?rim:light);
      }
    }else{
      const size=(edge==='wide'||edge==='hook'?16:c.thrust?13:10)*k;
      const r=size*(.35+.65*e);
      const offset=c.thrust?-3:0;
      stroke(co*(-r+2*r*t)+offset,si*(-r+2*r*t)+1,co*r+offset,si*r+1,rim);
      if(edge==='teeth'||edge==='sting')for(const d of [-1,1])
        stroke(-si*3*d-co*3*z,co*3*d-si*3*z,-si*3*d+co*5*z,co*3*d+si*5*z,light);
      if(cold)stroke(-co*r*z,-si*r*z,co*r,si*r,light);
    }
  }
  if(t<.58){
    const size=k*(G.calm?1.7:3.2)*(1-t);
    stroke(-size,0,size,0,rim,2);
    stroke(0,-size,0,size,light);
    if(!G.calm)stroke(-size*.56,0,size*.56,0,light,2);
  }
}

// Только удар с нисходящим замахом доходит до земли. По касанию тела
// остаётся пыль у ног, второй толчок и второй звук не нужны.
function steelGround(a,g){
  const id=artId(),p=STEEL_FEEL[id];
  if(P.air||!p||a.thrust||(!a.thud&&Math.abs(a.cut??0)<43)||
    ['nick','sting','whip','rune','barb','point'].includes(p.edge))return;
  const x=P.x+P.face*(a.at||a.reach-9),y=floorY(x,g-9,null);
  if(!Number.isFinite(y)||Math.abs(y-g)>15||walled(P.x,x,g,y)||voidAt(x)&&!DEEP)return;
  const force=(a.w||1)*p.mass*(1+(a.heavy?P.charge*.12:0));
  const contact=P.steelGrip?.swing===P.hits||P.hits?.some(hit=>hit.size);
  FX.dust(x,contact?3:6,8,36,y);
  if(contact||force<1.6)return;
  FX.stone(x,y,Math.round(force*2),28*force);
  const hard=force>=2.38;
  kick(P.face*.6*force,force*(hard?1.64:1.04));
  if(hard)shake(1.3);
  snd('stone',x,hard?.51:.29);
  if(hard)buzz('hit');
}
