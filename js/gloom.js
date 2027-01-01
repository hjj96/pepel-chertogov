'use strict';
/* Мрак северного круга. Рисунок земель остаётся прежним, меняется только свет.
   Мера одна для всех: небо тёмное, дальние планы тонут в дымке одного цвета,
   передний край почти чёрный. Ярче сорока из ста светятся лишь огни, окна и руны.
   Земли отличаются цветом дымки, а не яркостью.

   Строка слоя: [сила, потолок, насыщенность, доля дымки, окна].
   Сила умножает яркость, потолок мягко прижимает светлое, пометка «окна»
   оставляет тёплые огоньки в домах вдали. */
const MURKS={
  refuge:{air:[.84,.82,.55,.72],haze:'#2f4347',lay:{
    sky:[.84,104,.70,.05],far:[.86,104,.60,.14,1],near:[.80,92,.62,.12,1],hill:[.80,84,.66,.08],mid:[.80,74,.70,.03]}},
  ring:{air:[.96,.95,.8,.66],haze:'#3a2420',lay:{
    skyDusk:[.9,104,.74,.04],'ring.sun':[.80,142,.80,0],'ring.alps':[.80,104,.72,.06],'ring.dale':[.88,88,.76,.05]}},
  inn:{air:[.90,.86,.7,.74],haze:'#2c343c',lay:{
    skyDusk:[.92,98,.70,.05],far:[.84,98,.66,.14,1],near:[.84,84,.70,.10,1],hill:[.80,76,.72,.07,1],mid:[.86,68,.76,.03,1],rear:[.84,84,.70,.08,1]}},
  harvest:{air:[.84,.78,.60,.74],haze:'#45352a',lay:{
    skyDusk:[.84,106,.66,.05],far:[.78,100,.58,.14],near:[.74,90,.62,.12],hill:[.70,84,.68,.08],mid:[.68,78,.72,.04],rear:[.74,84,.68,.08,1]}},
  barrows:{air:[.92,.88,.55,.76],haze:'#2b3538',lay:{
    skyDusk:[.90,104,.72,.05],far:[.90,100,.70,.12],near:[.86,86,.72,.10],hill:[.80,78,.74,.07],mid:[.92,70,.76,.03],rear:[.88,86,.72,.08,1]}},
  wild:{air:[.94,.91,.7,.78],haze:'#2b3a36',lay:{
    sky:[.82,98,.68,.06],skyDusk:[.90,96,.70,.05],far:[.78,94,.68,.14,1],near:[.84,82,.70,.10,1],hill:[.88,70,.76,.06,1],mid:[.94,66,.80,.02,1]}},
  web:{air:[.90,.87,.7,.80],haze:'#322e3a',lay:{
    sky:[.84,98,.68,.06],skyDusk:[.86,94,.70,.05],far:[.78,92,.66,.14],near:[.82,80,.70,.11],hill:[.86,72,.74,.07],mid:[.92,66,.80,.03]}},
  delta:{air:[.90,.86,.7,.74],haze:'#2e3a35',lay:{
    sky:[.92,96,.76,.04],far:[.84,92,.70,.12,1],near:[.82,84,.72,.10,1],hill:[.80,78,.74,.07,1],mid:[.78,76,.76,.04,1],water:[.94,78,.82,.03]}},
  holm2:{air:[.98,.96,.9,.9],haze:'#2a211e',lay:{}},
  ford:{air:[.88,.85,.6,.76],haze:'#3a3431',lay:{
    sky:[.86,98,.66,.05],far:[.84,90,.66,.12,1],near:[.84,78,.70,.10,1],hill:[.76,78,.66,.08,1],mid:[.76,76,.70,.05,1],water:[.92,76,.78,.03]}},
  pass:{air:[.82,.80,.6,.70],haze:'#2f3f4f',lay:{
    skyDusk:[.84,102,.70,.05],far:[.72,98,.64,.14,1],near:[.70,92,.66,.12,1],hill:[.76,84,.68,.08,1],mid:[.80,76,.72,.04,1]}},
  twins:{air:[.84,.82,.7,.74],haze:'#3a3038',lay:{
    'solar.0.sky':[.74,96,.66,.05],'solar.1.sky':[.86,92,.72,.04],'solar.0.pack':[.72,84,.64,.08],'solar.1.pack':[.84,80,.72,.06],
    'solar.0.disc':[.90,150,.80,0],'solar.1.disc':[.90,150,.84,0]}},
  isles:{air:[.86,.84,.5,.70],haze:'#2f4a52',lay:{
    'north.aerie.top':[.96,112,.86,.04],'north.aerie.sun':[.86,136,.74,0],'north.aerie.back':[.72,118,.74,.06],'north.aerie.low':[.76,108,.78,.06],
    'north.aerie.ridge':[.64,108,.74,.10],'north.aerie.far':[.88,100,.80,.08],'north.aerie.near':[.86,92,.80,.06],'north.aerie.relay':[.78,92,.78,.06],
    'north.aerie.below':[.92,92,.84,.05]}},
  storm:{air:[.90,.89,.7,.74],haze:'#263443',lay:{
    'north.horizon.top':[1.04,112,.80,.03],'north.horizon.eye':[.86,150,.78,0],'north.horizon.far':[.84,100,.74,.09],'north.horizon.crags':[.82,94,.76,.08],
    'north.horizon.front':[.84,84,.78,.06],'north.horizon.bank':[.98,100,.82,.03],'north.horizon.low':[.98,94,.82,.03],'north.horizon.nest':[.96,88,.84,.03],
    'north.horizon.lip':[.96,78,.84,.02]}},
  forge:{air:[.95,.93,.9,.72],haze:'#3a211a',lay:{
    'north.ridge.0':[.84,108,.78,.05],'north.ridge.1':[.82,90,.76,.06]}},
  throne:{air:[1,1,1,0],haze:'#20202a',lay:{}}
};
function gloomCv(cv,q,haze){
  if(!cv||!cv.getContext||cv.gloom||cv.width*cv.height<80)return cv;
  const [k,top,c,a,lit]=q,z=cv.getContext('2d'),im=z.getImageData(0,0,cv.width,cv.height),d=im.data;
  const T=new Float32Array(257);
  for(let i=1;i<257;i++)T[i]=top*(1-Math.exp(-i*k/top))/i;
  T[0]=T[1];
  // Луна светит сама: её круг и ореол темнеют отдельно от гор и туч.
  const glows=(cv.moons||[]).map(([x,y,r])=>{const R=Math.ceil(r*3),X=Math.max(0,x-R),Y=Math.max(0,y-R);return [x,y,r,X,Y,z.getImageData(X,Y,R*2,R*2)];});
  const h=hex(haze),hr=(h&255)*a,hg=(h>>8&255)*a,hb=(h>>16&255)*a,A=1-a;
  for(let i=0;i<d.length;i+=4){
    if(!d[i+3])continue;
    const r=d[i],e=d[i+1],b=d[i+2],y=(r*77+e*150+b*29)/256,m=T[y|0];
    // Тёплый огонёк в окне дальнего дома гаснет вполовину меньше стены.
    if(lit&&r>196&&r-b>82){d[i]=r*.74;d[i+1]=e*.66;d[i+2]=b*.56;continue;}
    const Y=y*m,s=m*c;
    d[i]=(Y+(r-y)*s)*A+hr;d[i+1]=(Y+(e-y)*s)*A+hg;d[i+2]=(Y+(b-y)*s)*A+hb;
  }
  for(const [x,y,r,X,Y,g] of glows)for(let v=0;v<g.height;v++)for(let u=0;u<g.width;u++){
    const i=(v*g.width+u)*4,j=((Y+v)*cv.width+X+u)*4;if(X+u>=cv.width||Y+v>=cv.height||!g.data[i+3])continue;
    const t=Math.hypot(X+u-x,Y+v-y)/r,p=t<1.1?1:clamp(1-(t-1.1)/1.7,0,1)**2;if(!p)continue;
    const e=(g.data[i]*77+g.data[i+1]*150+g.data[i+2]*29)/256,o=[.80,.76,.68];
    if(t>=1.1&&g.data[i+3]>250)continue;
    for(let c=0;c<3;c++)d[j+c]+=((e+(g.data[i+c]-e)*.6)*o[c]-d[j+c])*p;
  }
  z.putImageData(im,0,0);cv.gloom=true;
  // Небо умеет дорисовывать себя вверх для вытянутого телефона.
  if(typeof cv.rim==='function'){const rim=cv.rim;cv.rim=h=>gloomCv(rim(h),q,haze);}
  return cv;
}
/* Тот же свет для одного цвета: им заливают полосу между холстами. */
const MURKINK=new Map();
function murkTone(row,haze,n){
  const [k,top,sat,a]=row,h=hex(haze),r=n&255,e=n>>8&255,b=n>>16&255;
  const y=(r*77+e*150+b*29)/256,Y=top*(1-Math.exp(-y*k/top)),s=y?Y/y*sat:0;
  const f=(p,o)=>Math.round(clamp((Y+(p-y)*s)*(1-a)+o*a,0,255));
  return rgb(f(r,h&255),f(e,h>>8&255),f(b,h>>16&255));
}
function murkInk(key,c){
  const q=MURKS[LAND.id],row=q&&q.lay[key];if(!row)return typeof c==='string'?c:css(c);
  const id=LAND.id+key+c;let v=MURKINK.get(id);if(v)return v;
  v=css(murkTone(row,q.haze,typeof c==='string'?hex(c):c));MURKINK.set(id,v);return v;
}
/* Холсты, которые земля дорисовывает позже: верх неба на высоком экране. */
function gloomLate(cv,key){
  const q=MURKS[LAND.id];return q&&q.lay[key]?gloomCv(cv,q.lay[key],q.haze):cv;
}
function gloomLand(id,w){
  const q=MURKS[id];if(!q)return w;
  const roof=q.lay.sky||q.lay.skyDusk;
  if(roof&&typeof w.vault==='function'){const v=w.vault;w.vault=(p,h)=>gloomCv(v(p,h),roof,q.haze);}
  // Живые деревья растворялись в светлой дымке. Дымка теперь того же тона, что даль.
  const mist=q.lay.near||q.lay.hill||q.lay['north.aerie.near']||q.lay['north.horizon.front'];
  if(mist)for(const t of TREES)if(t.hc&&!t.murk){t.hc=murkTone(mist,q.haze,t.hc);t.murk=true;}
  for(const key in q.lay){
    const row=q.lay[key];
    if(key==='rear'){for(const k in w)if(/^rear/.test(k)){const a=w[k];(Array.isArray(a)?a:[a]).forEach(v=>v&&gloomCv(v.cv||v,row,q.haze));}continue;}
    let v=w;for(const p of key.split('.'))v=v&&v[p];
    (Array.isArray(v)?v:[v]).forEach(u=>u&&gloomCv(u.cv||u,row,q.haze));
  }
  return w;
}
{
  const times=(c,k)=>{const v=typeof c==='string'?hex(c):c;return rgb(Math.round((v&255)*k),Math.round((v>>8&255)*k),Math.round((v>>16&255)*k));};
  for(const id in MURKS){
    const d=LANDS[id],q=MURKS[id];if(!d)continue;
    const [mul,low,sun,dark]=q.air;
    for(const a of d.tables.AIR){a.mul=times(a.mul,mul);a.low=times(a.low,low);a.sun=times(a.sun,sun);a.dark=Math.max(a.dark,dark);}
    const build=d.build;d.build=async step=>gloomLand(id,await build(step));
  }
}
