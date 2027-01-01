/* Легенда, найденная вещь и действие одновременно.
   Сцена в реальном масштабе окна. Кнопки касания — в DOM,
   поэтому здесь меряем и их зарезервированную нижнюю кромку. */
G.roam=true;G.fires.fill(true);G.taken.jump=G.taken.parry=G.taken['guide-undercroft']=1;
await testPlace("undercroft",425,'move',-10);
const info="Над каждым щитом — насечки. Выбей мелодию по порядку.";
G.foes=[];hereAt(425,10);G.tip=null;G.banner=null;G.cards=[];G.hint=null;
check('у первого щита',G.prompt?.s==='Ударить в щит'&&$('acts').classList.contains('north'));
const sizes=[[568,320,2,1],[667,375,2,1],[812,375,3,1],[812,375,1,1],[844,390,3,1],[896,414,2,1],
 [915,412,2.625,1],[932,430,3,1],[720,480,3,1],[740,412,1,1],[1280,720,1,1],[1440,900,2,1],
 [1366,1024,2,1],[1024,768,1,1],[1136,640,1,0],[1280,600,1,0],[1440,900,1,0],[1920,1080,1,0],
 [375,667,2,1],[360,740,3,1],[390,844,3,1],[412,916,2.625,1],[640,700,1,1],[768,1024,2,1]];
const boxes=[],old=plaque,txt=drawText,labels=[];
plaque=function(x,y,w,h,...a){boxes.push({x,y,w,h});old(x,y,w,h,...a);};
drawText=function(b,t,x,y,c,...a){if(b===g&&typeof t==='string'&&t.length>=2)labels.push([x,y,textWidth(t)]);txt(b,t,x,y,c,...a);};
const cross=(a,x,y,w,h)=>a.x<x+w&&x<a.x+a.w&&a.y<y+h&&y<a.y+a.h;
let tries=0;
for(const [i,[width,height,ratio,touch]] of sizes.entries()){
  V.touch=!!touch;window.devicePixelRatio=ratio;
  $('stage').getBoundingClientRect=()=>({width,height});resize();
  G.cam.x=camAt(P.x);G.cam.h=10;G.cards=[];northTell(info);drawFrame(.045);
  function message(text){
    boxes.length=0;labels.length=0;northTell(text);drawFrame(.045);
    const [a,e]=boxes,feet=rn(V.gy+V.eh+P.y),px=rn(P.x-V.ex);
    if(!a||a.x<1||a.x+a.w>=V.w||a.y+a.h>=V.h||cross(a,px-23,feet-119,46,120))
      throw Error('закрыт щит '+JSON.stringify([i,a,px,feet]));
    if(V.land&&a.y<feet+1)throw Error('над полом '+i);
    if(touch&&V.land){
      const base=parseFloat(document.documentElement.style.getPropertyValue('--caption-foot'));
      if(a.x<V.barL||a.x+a.w>V.barR||a.y*V.css<height-Math.max(44,base))
        throw Error('сенсорные кнопки '+[i,a.x,a.y,a.w,a.h]);
    }
    if(!touch&&(!e||cross(a,e.x,e.y,e.w,e.h)||e.y<feet+1))throw Error('действие '+i);
  }
  message(info);
  if([3,5,15,20].includes(i))testShot('north-tell-'+i);
  message('Мёд в чаше. Уголь в печи. Море за порогом. Три удара прогонят ночь.');
  if([3,13,16,20].includes(i)){
    G.cards=[{id:'kingsword',t:.5,n:1}];
    testShot('north-card-'+i);
  }
  for(const id of [...Object.keys(ARMS),...Object.keys(CHARMS),...Object.keys(GOODS),...Object.keys(REST),...Object.keys(WEAR).flatMap(k=>Object.keys(WEAR[k]).map(t=>k+':'+t))]){
    if(!thing(id)?.what)continue;
    boxes.length=0;labels.length=0;G.cards=[{id,t:.5,n:1}];try{drawCard(.01);}catch(e){console.error('предмет',id);throw e;}
    const [a]=boxes;
    if(!a||a.x<0||a.x+a.w>V.w||a.y+a.h>=V.h)throw Error('контур карточки '+[i,id]);
    for(const [x,y,w] of labels){
      if(x<a.x||x+w>a.x+a.w-1||y<a.y||y+10>a.y+a.h)throw Error('строка '+JSON.stringify([i,id,a,[x,y,w]]));
    }
    if(V.land&&cross(a,rn(P.x-V.ex)-13,V.gy-47,26,47))throw Error('шлем '+[i,id]);
    tries++;
  }
}
console.log('Размеров экрана',sizes.length,'проверок предметов',tries);
check('вещи, описание и действие',tries>=sizes.length*106);
V.touch=true;G.cards=[];testStep(12);
check('насечки замечены',northR().noticed);
G.cards=[{id:'kingsword',t:.5,n:1}];northTell(info,2);testStep(16);
check('текст дождался закрытия находки',northR().legendT===2);
G.cards=[];testStep(4);check('время чтения идёт',northR().legendT<2);
await testPlace('road',232);
check('первоначальная раскладка на тракте',!$('acts').classList.contains('north'));
