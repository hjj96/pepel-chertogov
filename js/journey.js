'use strict';
/* Все огни для свободной прогулки. Печати, люди и победы остаются
   в руках игрока. Сюжетная запись не используется даже при первом входе. */
// У соседних страниц на одном домене общее хранилище. Отдельная
// папка получает свои записи, а у уже опубликованной игры ключи прежние.
const chertogSlot=(name,path=location.pathname)=>
  path.split('/').includes('pepel-chertogov-codex')?'codex-'+name:name;
const ROAM_KEY=chertogSlot('chertog-roam-1');
// Номер отсчитывается от единицы в пределах выбранной земли.
function roamHearth(id,number){
  if(!Object.hasOwn(NORTH_PINS,id)||!/^[1-9]\d*$/.test(number))return;
  return northFires(id)[Number(number)-1];
}
function roamAddress(i){
  const u=new URL(location.href),id=FIRES[i].land;
  u.search='';u.hash='';
  u.searchParams.set('free',id);
  u.searchParams.set('fire',1+northFires(id).findIndex(f=>f.i===i));
  return u.href;
}
function roamLink(i){
  const button=sagaBtn('Ссылка на огонь',async()=>{
    const url=roamAddress(i);
    try{
      await navigator.clipboard.writeText(url);
      button.textContent='Ссылка скопирована';
    }catch{
      if(!button.isConnected)return;
      const field=el('input','fire-address');
      field.type='text';field.readOnly=true;field.value=url;
      field.setAttribute('aria-label','Ссылка на костёр · '+FIRES[i].name);
      button.replaceWith(field);
      field.onblur=()=>field.replaceWith(button);
      field.focus();field.select();
    }
  },'roam-link');
  button.title='Скопировать ссылку для свободного путешествия';
  button.setAttribute('aria-live','polite');
  return button;
}
function roamStart(id,number,element){
  if(G.mode!=='title'||G.trans)return;
  const prev=readSave(null,ROAM_KEY);
  const d=prev?.roam ? prev : {
    v:1, lv:{hp:7,st:5,str:4}, taken:{night:1,parry:1,jump:1}, sips:FLASKS,
    lastFire:northFires('refuge')[0].i
  };
  d.roam=true;d.fires=FIRES.map(()=>true);
  timers.length=0;apply(d);P.nine=0;P.rope=null;G.banner=null;
  // В свободном путешествии можно опробовать школы сразу. Боевой
  // слот кампании и прежний выбор оружия в нём остаются нетронутыми.
  for(const key of ELEMENT_STAVES)if(!BAG.arms.includes(key))BAG.arms.push(key);
  if(ELEMENT_STAVES.includes(element+'staff'))wield(element+'staff');
  const fire=roamHearth(id,number);
  if(fire)return roamTravel(fire.i);
  openAtlas(Object.hasOwn(NORTH_PINS,id)?id:FIRES[G.lastFire].land,'title');
}
function roamIndex(ids){
  const pair=el('label','roam-select');
  const sel=el('select');sel.id='roam-index';sel.setAttribute('aria-label','Выбрать любую землю');
  for(const id of ids){
    const option=el('option','',northTitle(id));option.value=id;sel.append(option);
  }
  sel.onchange=()=>atlasSelect(sel.value);pair.append(sel);
  return pair;
}
function roamTravel(i){
  if(!G.roam||!FIRES[i]||G.trans)return;
  timers.length=0;
  if(G.taken.inCell){G.taken.inCell=0;refit();}
  P.rope=null;P.nine=0;P.held=null;G.tip=null;G.lesson=null;G.heart=null;
  G.offer=null;G.banner=null;G.inBoss=false;G.stop=G.slow=0;
  if(FIRES[i].land===LAND.id)clearScene();
  SAGA_SHEET.kind='';pSet('cast');warp(i);
  // До затемнения оставить рыцаря там, откуда открыли карту. После
  // снятия печати боя его уже нельзя прижимать к внешнему краю тумана.
  if(G.trans)G.trans.fromMap=true;
}
document.getElementById('b-roam').onclick=()=>{AU.init();roamStart();};
document.getElementById('b-menu').onclick=()=>{
  if(G.trans||G.fall)return;
  snd('ui');saveIfPlaying();timers.length=0;
  G.offer=null;G.heart=null;P.rope=null;G.inBoss=false;
  setMode('play');pSet('cast');
  trans(async()=>{
    if(LAND.id!=='road')await enterLand('road',true);
    clearScene();G.rests++;toTitle();
  });
};

const NORTH_ENDS={
  keep:['Новый хранитель','Огонь заплакал янтарём. Внизу, во Дворе углей, зажглись окна одно за другим. На троне остался лежать твой шлем.'],
  ash:['Последний уголь','Ветер унёс пепел из зала. Впервые за много зим над перевалом звенит капель. Утром на тракте тебя разбудят вороны.'],
  dawn:['Утро без короля','В венце было ровно столько трещин, сколько в мире дорог. Свет ушёл по каждой. Гонец у ворот расправил плечи и опустил копьё.']
};
function northEnding(again=false){
  if(!G.bossDead||G.inBoss||LAND.id!=='throne')return;
  const old=G.taken.ending;
  if((!G.roam||!again)&&Object.hasOwn(NORTH_ENDS,old))return openEnd(old);
  const items=[taleImage('choose'),el('h2','','Судьба Чертога'),
    sagaNode('north-talk','Трон пуст. Огонь на дне чаши держится на одной искре.')];
  const options=el('div','last-choices');
  options.append(sagaBtn('Остаться у огня',()=>openEnd('keep')),sagaBtn('Дать огню погаснуть',()=>openEnd('ash')));
  if(G.taken.crown||G.roam)options.append(sagaBtn('Разомкнуть венец',()=>openEnd('dawn')));
  options.append(sagaBtn('Отойти от трона',sagaClose,'main'));
  items.push(options,sagaNode('north-clue',G.roam
    ?'В свободном путешествии можно увидеть все исходы. В пути для третьего нужен осколок венца.'
    :'До следующего круга у Чертога одна судьба.'));
  sagaOpen('north-vow',items,'play');
}
function openEnd(k){
  if(!Object.hasOwn(NORTH_ENDS,k))return;
  const [name,body]=NORTH_ENDS[k],T=G.taken,first=T.ending!==k;
  const picture=taleImage(k);
  T.ending=k;G.ended=true;saveGame();
  if(first)snd(k==='dawn'?'dawnWave':k==='keep'?'fire':'runeLife');
  $('end-title').textContent=name;
  $('end-story').textContent=body;
  $('end-art').replaceChildren(picture);
  const t=rn(G.time),clock=[t/3600|0,t/60%60|0,t%60].map(n=>String(n).padStart(2,'0')).join(':');
  const dl=$('end-stats');dl.replaceChildren();
  for(const [a,b] of [['Время',clock],['Круг',northCircle()+1],['Победы',northStats()+' / '+SAGA_CHAPTERS.length],
    ['Очаги',G.fires.filter(Boolean).length+' / '+FIRES.length],['Ступени',lvTotal()],['Падения',G.deaths]]){
    const row=el('div','');row.append(el('dt','',a),el('dd','',String(b)));dl.append(row);
  }
  $('b-retell').hidden=!G.roam;
  SAGA_SHEET.kind='';setMode('end');
  $('end').querySelector('.panel').scrollTop=0;
}
document.getElementById('b-stay').onclick=()=>{snd('ui');setMode('play');pSet('move');};
document.getElementById('b-retell').onclick=()=>northEnding(true);
document.getElementById('b-again').onclick=()=>{
  const ready=BAG.arms.includes('kingsword');
  sagaOpen('north-cycle',[
    el('h2','','Круг '+(northCircle()+2)),
    sagaNode('north-talk',ready?'На тракте тебя снова ждёт Орм.':'На тракте тебя ждут Орм и меч Рунного короля.'),
    sagaNode('','Сохранятся ступени, угли, рог, припасы и всё снаряжение с улучшениями. Враги станут крепче.'),
    sagaNode('north-clue',G.roam?'Обновится только свободное путешествие. Владыки и поручения вернутся, все очаги останутся открыты.':'Владыки вернутся, поручения и карта начнутся заново. Погаснут все очаги, кроме первого. Это заменит запись пройденного круга.'),
    sagaBtn('Остаться в зале',sagaClose,'main'),sagaBtn('Начать новый круг',nextCircle)
  ],'end');
};
function circleRecord(){
  const d=JSON.parse(JSON.stringify(snap())),T=d.taken;
  const carry=new Set([...HEARTS,'night','crown','jump','parry','stew','extraHorn','seam','scarlet',
    'ironOre','offerings','ringBest','cleanRing','ringRuns','thread','satchel','flacon','sealLevels']);
  const kept=Object.fromEntries(Object.entries(T).filter(([k])=>carry.has(k)||/^(edge|oath|rune|thread|recipe)-/.test(k)));
  kept.cycle=northCircle()+1;
  kept.lastEnding=T.ending;
  if(!d.bag.arms.includes('kingsword'))d.bag.arms.push('kingsword');
  return {v:1,roam:d.roam,lv:d.lv,embers:d.embers,horn:d.horn,sips:d.sips,bag:d.bag,taken:kept,
    lastFire:0,fires:FIRES.map((_,i)=>d.roam||i===0)};
}
function nextCircle(){
  if(G.trans||G.mode!=='saga'||SAGA_SHEET.kind!=='north-cycle'||!G.ended)return;
  const d=circleRecord(),prize=!BAG.arms.includes('kingsword');
  SAGA_SHEET.kind='';timers.length=0;setMode('play');pSet('cast');snd('hall');
  trans(async()=>{
    resetRun();clearScene();fresh.clear();await begin(d);
    G.banner={s:'КРУГ '+(northCircle()+1),c:'area',t:-.45,dur:3.3};
    if(prize){
      fresh.add('kingsword');
      G.cards.push({id:'kingsword',n:1,t:0});G.offer={id:'kingsword',t:11};snd('got');
    }
    saveGame();saved=readSave();
  },'#09080d',.54);
  G.trans.fromMap=true;
}
