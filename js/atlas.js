'use strict';
/* Рисунок мира и его небольшие анимации из авторского альбома. */
const paper = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const layer = (w, h, fn) => { const b = new Buf(w, h); fn(b); const c = paper(w, h); b.canvas(c); return c; };
const _glow = new Map();
function glowAt(g, x, y, r, c, a) { const k = c + r; let q = _glow.get(k); if (!q) { q = paper(r * 2, r * 2); const z = q.getContext('2d'), G2 = z.createRadialGradient(r, r, 0, r, r, r); G2.addColorStop(0, `rgba(${c},1)`); G2.addColorStop(.35, `rgba(${c},.42)`); G2.addColorStop(1, `rgba(${c},0)`); z.fillStyle = G2; z.fillRect(0, 0, r * 2, r * 2); _glow.set(k, q); } g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.drawImage(q, Math.round(x - r), Math.round(y - r)); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
const ringAt = (g, x, y, r, c, a, sy = .3) => { g.globalAlpha = a; g.fillStyle = c; const n = Math.max(12, Math.ceil(r * 5)); for (let i = 0; i < n; i++) { const q = i / n * TAU; g.fillRect(Math.round(x + Math.cos(q) * r), Math.round(y + Math.sin(q) * r * sy), 2, 1); } g.globalAlpha = 1; };
/* Лист и меню используют те же каменные кнопки, что и у очага. */
const SAGA_SHEET = {from:'play',kind:'',selected:'',map:null,atFire:false};
const sagaNode = (c,s)=>el('p',c,s);
function sagaBtn(s,run,cl='',small) {
  const b=el('button',cl,s); if(small)b.append(el('small','',small));
  if(!run)b.disabled=true;
  else b.onclick=()=>{snd('ui');run();};
  return b;
}
function sagaOpen(kind,body,from) {
  const q=SAGA_SHEET, b=$('saga-box');
  if(G.mode!=='saga') q.from=from||G.mode;
  q.kind=kind; b.className='panel '+kind; b.replaceChildren(...body); b.scrollTop=0;
  const name=b.querySelector('h2'); if(name)name.id='saga-heading';
  setMode('saga');
}
function sagaClose() {
  if(G.mode!=='saga')return;
  const q=SAGA_SHEET;
  snd('ui'); q.kind='';
  if(q.from==='title')toTitle();
  else if(q.from==='rest')openRest();
  else setMode(q.from);
}
const NORTH_PINS = {
  refuge:[92,262],road:[155,233],ring:[58,259],inn:[117,288],
  harvest:[105,338],barrows:[217,345],forest:[93,188],wild:[64,171],web:[31,157],
  tomb:[229,294],bone:[202,318],mine:[113,157],mine2:[145,157],burrow:[158,186],
  delta:[72,211],bog:[42,228],holm:[27,281],holm2:[47,302],prison:[125,259],ford:[170,271],
  pass:[231,145],twins:[150,123],isles:[29,115],storm:[66,94],forge:[215,93],throne:[138,52]
};
/* Путь к месту, когда ещё нечем разжечь здесь свой огонь. */
const NORTH_GUIDE = {
  refuge:'Иди от первого очага направо до фонаря. Сюда можно позвать людей со всех дорог.',
  ring:'За двором братьев, у восточных ворот. Бои идут волнами. Уйти можно между схватками.',
  road:'От телеги на запад уходит лесная дорога. В восточной скале ищи дверь кургана.',
  inn:'У развилки за фонарём на Старом тракте есть дорога к корчме.',
  forest:'Пройди налево до самого края Старого тракта.',
  tomb:'На Старом тракте открой курган за лугом и спустись под корни.',
  mine:'В Чёрном бору иди мимо водопада к логову. Вход в рудник под скалой.',
  bog:'У ручья в Чёрном бору спустись по мхам. За плавучей деревней начинаются топи.',
  holm:'Ищи дорогу к заливу и пристань со старой ладьёй.',
  wild:'У двора Ульфа в Чёрном бору тропа уходит на север.',
  web:'За логовом белых волков. Ищи пучки паутины на елях.',
  prison:'Спуск со дна Усыпальницы через Нижний неф. Есть и путь от Хольма.',
  bone:'От порога ладьи в Усыпальнице иди влево к синему огню у подножия ярла. Или спустись через ворота Погоста.',
  mine2:'В верхней штольне найди синий фонарь к западу от Альвиса.',
  delta:'Ступени в мхах начинаются в Чёрном бору у ручья.',
  holm2:'У старых домов Хольма сверни к морю.',
  harvest:'Выйди из Двора углей за шатром Уны или пройди через Три ворона.',
  barrows:'За мельницами Жнивья пройди через чёрное солнце.',
  burrow:'У конца рельсов Хрустального разлома сверни к кладовой.',
  ford:'Иди из Казематов или из Тролльих нор. Зови тех, кого спас по дороге.',
  pass:'Победи великана на броде и пройди сквозь снега.',
  twins:'Каменный двор скрыт за владениями Скади.',
  isles:'От наковальни во Дворе углей пройди направо к каменной арке. Есть тропа из Двора солнца и луны.',
  storm:'После победы над Соль и Мани перейди по Осколкам неба за висячий колокол.',
  forge:'Бог бури сторожит путь к наковальне Сурта.',
  throne:'Собери печати шестнадцати владык и пройди в зал через Горнило или со Старого тракта.'
};
const northFireCount = id=>northFires(id).filter(f=>G.fires[f.i]).length;
const northTitle = id=>LANDS[id].name;
const atlasShown=id=>G.roam || northKnown(id) || (id==='undercroft'?G.taken.courtHatch:id==='shipcrypt'?northKnown('barrows'):true);
const northSeal = id=>SAGA_CHAPTERS.includes(id);
/* С чужой земли e.when() может читать G.bossDead у нас под ногами.
   Для дальних троп проверяем победу по имени земли. Обратного пути
   у переправы может не быть. Берём выходы только со своего берега. */
function atlasGraph(ids,from) {
  const graph=new Map(ids.map(id=>[id,[]]));
  for(const [id,steps] of graph) {
    const trails=LANDS[id].exits.slice();
    if(id==='road')trails.push({to:'throne',x:LAND.id==='road'?GATE.x:2805});
    if(id===LAND.id&&from!=='title') {
      /* Бывает несколько входов. Укажем ближайший открытый и уже
         нанесённый на местную карту, если такой есть. */
      const dist=e=>(e.when&&!e.when()?2e5:0)+(chPlace(id,e.x,e.h||0)?.on?0:1e5)+Math.abs(P.x-e.x);
      trails.sort((a,b)=>dist(a)-dist(b));
    }
    for(const exit of trails) {
      const {to,x}=exit;
      if(!graph.has(to)||steps.some(e=>e.to===to))continue;
      if(id==='road'&&x===ROPEX&&!ropeOn())continue;
      if(id==='ford'&&to==='burrow'&&!G.roam&&!G.won.burrow)continue;
      const toll=(SAGA_ROUTE[id]===to&&NORTH[id]?.lord)||
        (id==='bog'&&to==='holm')||(id==='holm'&&to==='road')||(id==='road'&&to==='throne');
      let why=toll&&!G.won[id]?'Путь сторожит '+CHLAND[id].foe+'.':'';
      if(exit.hidden&&!exit.when())why='Во Дворе углей подними крышку люка.';
      if(id==='road'&&to==='tomb'&&!G.taken.barrow&&!G.won.tomb)why='Сперва открой дверь кургана на лугу.';
      if(!why&&northLock(to))why=to==='throne'?'Врата Чертога ждут все шестнадцать печатей.':northLock(to);
      steps.push({from:id,to,why,exit});
    }
  }
  return graph;
}
/* По возможности выбираем дорогу без запертых ворот. Если её нет,
   покажем первую преграду и дадим разглядеть путь за ней. */
function atlasWalk(graph,from,to) {
  const queue=[{id:from,dist:0,path:[]}],seen=new Set();
  while(queue.length) {
    queue.sort((a,b)=>a.dist-b.dist);
    const q=queue.shift();
    if(seen.has(q.id))continue;
    if(q.id===to)return q.path;
    seen.add(q.id);
    for(const e of graph.get(q.id)||[])if(!seen.has(e.to))
      queue.push({id:e.to,dist:q.dist+1+(e.why?graph.size:0),path:[...q.path,e]});
  }
  return [];
}
function atlasPrepare(id,from) {
  const q=SAGA_SHEET;
  q.ids=Object.keys(NORTH_PINS).filter(atlasShown);
  q.origin=from==='title'?FIRES[G.lastFire].land:LAND.id;
  q.places={};q.pages={};q.captions={};q.hover='';q.legend=false;q.note=null;
  for(const k of q.ids) {
    const fires=northFires(k),n=fires.filter(f=>G.fires[f.i]).length;
    q.places[k]={fires,n,known:northKnown(k),lock:northLock(k)};
  }
  q.graph=atlasGraph(q.ids,from);
  atlasLines(q.map,q.graph);
  return q.places[id]?id:q.origin;
}
function atlasBtn(s,label,run,cl=''){
  const b=sagaBtn(s,run,cl);
  b.title=label;b.setAttribute('aria-label',label);
  return b;
}
function atlasTurn(d) {
  const q=SAGA_SHEET,n=q.ids.length;
  atlasSelect(q.ids[(q.ids.indexOf(q.selected)+n+d)%n]);
}
/* Быстрый поиск по названиям. Выбор показывает костёр на его листе.
   Чтобы перенестись, нужно отдельно нажать «Перейти». */
function atlasFireIndex() {
  const wrap=el('label','roam-select north-find'),select=el('select');
  select.setAttribute('aria-label','Найти зажжённый костёр');
  const placeholder=el('option','','Костры');
  placeholder.value='';placeholder.disabled=true;placeholder.selected=true;
  select.append(placeholder);
  for(const [id,{n,fires}] of Object.entries(SAGA_SHEET.places)){
    if(!n)continue;
    const group=el('optgroup');group.label=northTitle(id);
    for(const f of fires)if(G.fires[f.i]){
      const option=el('option','',f.name);option.value=f.i;group.append(option);
    }
    select.append(group);
  }
  select.onchange=()=>{
    const i=Number(select.value);
    select.value='';
    snd('ui');atlasSelect(FIRES[i].land);
    const b=$('north-detail').querySelector('[data-fire="'+i+'"]');
    b?.focus({preventScroll:true});b?.scrollIntoView?.({block:'nearest'});
  };
  wrap.append(select);
  return wrap;
}
function openAtlas(id=LAND.id,from) {
  if(G.practice)return;
  if(G.fall || P.state==='die'|| G.trans || !NORTH_PINS[id])return;
  snd('ui');
  const q=SAGA_SHEET, at=from || (G.mode==='saga'?q.from:G.mode);
  q.atFire=G.roam||at==='rest'||(at==='bag'&&bagFrom==='rest')||
    (at==='play'&&LAND.id==='refuge'&&P.state==='move'&&!P.air);
  if(!q.map){q.map=new WorldMap(paper(MAPW,MAPH));atlasInlay(q.map);}
  id=atlasPrepare(id,at);

  const page=el('div','north-leaf'), frame=el('div','north-map'), view=el('div','north-window');
  const map=q.map;
  map.cv.setAttribute('role','img');map.cv.setAttribute('aria-label','Земли и огни Севера');
  frame.append(map.cv);
  for(const k of q.ids){
    const [x,y]=NORTH_PINS[k], {n,fires}=q.places[k];
    const label=northTitle(k)+' · костры '+n+' из '+fires.length;
    const pin=sagaBtn('',()=>atlasSelect(k),'north-pin');pin.dataset.id=k;
    pin.setAttribute('aria-label',label);
    pin.style.left=x/MAPW*100+'%';pin.style.top=y/MAPH*100+'%';
    pin.tabIndex=-1;frame.append(pin);q.places[k].pin=pin;
  }
  const tools=el('div','north-tools chips'),
    minus=atlasBtn('−','Отдалить',()=>atlasZoom(1/1.5)),
    fit=atlasBtn('Обзор','Показать всю карту',()=>atlasZoom(0)),
    plus=atlasBtn('+','Приблизить',()=>atlasZoom(1.5)),
    key=atlasBtn('Знаки','Условные знаки и заметки на полях',atlasLegend);
  key.setAttribute('aria-controls','north-detail');
  tools.append(minus,fit,plus,key);view.append(frame);page.append(view,tools);
  q.view={view,frame,minus,plus,key,zoom:null,cx:MAPW/2,cy:MAPH/2};
  atlasGestures(q.view);

  const head=el('div','north-head'),jump=el('nav','north-index'),detail=el('div','north-detail'),
    foot=el('div','north-foot'),right=el('div','north-book');
  const total=SAGA_CHAPTERS.length-1;
  head.append(el('h2','',G.roam?'Свободное путешествие':'Карта мира'),
    sagaNode('north-summary',G.roam?'Выбери землю и костёр для перехода':
      'Костры '+G.fires.filter(Boolean).length+' / '+FIRES.length+'   ·   Печати '+(total-northMissing().length)+' / '+total));
  jump.setAttribute('aria-label','Перелистнуть землю');
  jump.append(atlasBtn('‹','Предыдущая земля',()=>atlasTurn(-1)),roamIndex(q.ids),atlasBtn('›','Следующая земля',()=>atlasTurn(1)));
  detail.id='north-detail';detail.setAttribute('aria-live','polite');
  if(at!=='title') {
    const hero=atlasBtn('','Показать, где ты сейчас',()=>atlasSelect(q.origin),'north-hero');
    hero.append(CHSIGN.hero.canvas());foot.append(hero);
  }
  const yard=sagaBtn('Двор',()=>atlasSelect('refuge'));
  yard.append(el('span','',' углей'));yard.setAttribute('aria-label','Двор углей');
  foot.append(yard);
  if(q.ids.some(id=>q.places[id].n))foot.append(atlasFireIndex());
  foot.append(sagaBtn(at==='rest'?'К очагу':'Назад',sagaClose,'main'));
  right.append(head,jump,detail,foot);
  sagaOpen('atlas-world',[page,right],at);
  atlasSelect(id);
  atlasResize.disconnect();atlasResize.observe(view);
  if(!V.touch&&canFocus())atlasFocus();
}
function atlasSelect(id) {
  const q=SAGA_SHEET, desc=$('north-detail');
  if(q.kind!=='atlas-world'||!q.places[id]||!desc)return;
  const refocus=desc.contains(document.activeElement)||q.view.frame.contains(document.activeElement);
  q.selected=id;q.legend=false;q.note=null;q.hover='';
  q.view.key.setAttribute('aria-pressed','false');
  q.path=atlasWalk(q.graph,q.origin,id);atlasTrace(q.map,q.path);
  $('roam-index').value=id;$('roam-index').title=northTitle(id);
  for(const [k,{pin}] of Object.entries(q.places)){
    pin.setAttribute('aria-pressed',String(k===id));
    pin.tabIndex=k===id?0:-1;
  }
  atlasPosition(q.view,...NORTH_PINS[id]);
  const {known,fires,n,lock}=q.places[id],lord=CHLAND[id].foe,now=q.from!=='title'&&id===LAND.id;
  const badge=G.won[id]?'Победа':lock?'Путь закрыт':known?'':'Не изведано';
  const status=el('p','north-status',[now?'Ты здесь':'',badge,lord].filter(Boolean).join(' · '));
  status.append(el('span','','Костры '+n+' / '+fires.length));
  desc.replaceChildren();
  if(textWidth(northTitle(id))>74)desc.append(el('h3','north-long',northTitle(id)));
  desc.append(status);
  if(G.stain?.land===id)desc.append(sagaNode('north-death','Здесь остались угли · '+G.stain.n));
  if(lock)desc.append(sagaNode('north-lock',id==='throne'?'Осталось печатей · '+northMissing().length:lock));
  if(q.atFire && !lock && (id==='refuge'||LAND.id==='refuge'&&['inn','harvest','isles','ring','road'].includes(id)) && !now && !n)
    desc.append(sagaBtn(id==='refuge'?'Войти во Двор углей':'Выйти на тропу',()=>northEntry(id,id==='refuge'?fires[0].x+SEAT:undefined),'main'));
  atlasHearths(id,desc,now);
  const clue=known?SAGA_ROUTE_SIGNS[id]||NORTH_GUIDE[id]:NORTH_GUIDE[id];
  if(clue)desc.append(sagaNode('north-clue',clue));
  atlasRoute(id,desc);
  atlasStories(id,desc,known);
  northAtlasTale(id,desc);
  const list=q.graph.get(id);
  if(list.length){
    const near=el('div','north-links chips');
    for(const e of list)near.append(sagaBtn(northTitle(e.to),()=>atlasSelect(e.to)));
    desc.append(sagaNode('north-trails','Тропы отсюда'),near);
  }
  if(!G.roam&&id==='throne'&&northMissing().length){
    const left=el('div','north-links chips');for(const k of northMissing())left.append(sagaBtn(northTitle(k),()=>atlasSelect(k)));
    desc.append(sagaNode('north-trails','Не сняты печати'),left);
  }
  desc.setAttribute('aria-label',northTitle(id));
  desc.scrollTop=0;atlasFrame(0);
  if(refocus&&!V.touch&&canFocus())atlasFocus();
}
function atlasHearths(id,desc,now) {
  const q=SAGA_SHEET,{fires,n}=q.places[id],box=el('div','north-fires');
  const buttons=new Map();
  const local=chKnown(id);
  for(const [j,f] of fires.entries()) {
    const lit=G.fires[f.i],here=!G.roam&&G.lastFire===f.i&&now;
    if(!lit&&!(local&&chPlace(id,f.x,f.h||0)?.on))continue;
    const travel=lit&&q.atFire&&!here;
    const b=sagaBtn(f.name,travel?()=>{
      snd('fire');if(G.roam)roamTravel(f.i);else warp(f.i);
    }:local?()=>aim(f.i):null,travel?'kindled':lit?'north-scout':'unlit',
      travel?'Перейти ›':!lit?'Погас':here?'Привал':'Горит');
    const icon=(lit?CH_FLAME:CH_CINDERS).canvas();
    b.dataset.fire=f.i;
    b.prepend(icon,el('b','',j+1));
    icon.setAttribute('aria-hidden','true');
    buttons.set(f.i,b);box.append(b);
  }
  if(buttons.size)desc.append(box);
  if(!q.atFire&&n)desc.append(sagaNode('north-clue','Для перехода отдохни у костра.'));
  if(!local)return;
  /* У маленького листа свои метки. Если карту открыли из сумки,
     не теряем выбранный зал и сдвиг большого листа. */
  const page=q.pages[id]||(q.pages[id]=chPage(id)),cv=paper(page.cv.width,page.cv.height);
  const inset=el('div','north-inset'),pins=new Map();
  inset.style.setProperty('--mini-ratio',cv.width/cv.height);
  cv.className='north-mini';
  inset.append(cv);
  cv.setAttribute('role','img');cv.setAttribute('aria-label','Карта местности · '+northTitle(id));
  const me=now?chSpot(id,P.x,-P.y):null;
  const aim=i=>{
    const f=FIRES[i];
    page.selected=f?{x:f.x,h:f.h}:null;page.fire=i;
    for(const [j,b] of buttons)b.classList.toggle('aimed',j===i);
    for(const [j,b] of pins)b.classList.toggle('aimed',j===i);
    chPaint(page,cv,1,0,me);
  };
  // Знаки на миниатюре остаются одного размера даже на самых длинных
  // листах. Номер связывает каждую точку с её кнопкой перехода.
  for(const [i,b] of buttons) {
    const mark=page.marks.find(m=>m.fire===i),pin=el('span','north-number');
    pin.setAttribute('aria-hidden','true');
    pin.append((G.fires[i]?CH_BEACON:CH_ASH).canvas(),b.querySelector('b').textContent);
    pin.style.left='clamp(17px, '+mark.x/cv.width*100+'%, 100% - 17px)';
    pin.style.top=(mark.y-6)/cv.height*100+'%';
    pins.set(i,pin);inset.append(pin);
    b.onpointerenter=()=>aim(i);
    b.onfocus=()=>aim(i);
  }
  aim(q.from==='bag'&&CHART.id===id?CHART.fire:null);
  const cabinet=id==='refuge'?sagaNode('north-status',''):null;
  if(cabinet){cabinet.hidden=true;cabinet.setAttribute('aria-live','polite');cv.after(cabinet);}
  cv.onclick=e=>{
    const r=cv.getBoundingClientRect(),s=cv.width/r.width,u=(e.clientX-r.left)*s,v=(e.clientY-r.top)*cv.height/r.height;
    if(cabinet){
      const target=courtChartTap(u,v)?.target;
      cabinet.hidden=!target;
      if(target){
        cabinet.textContent=target.label;
        aim(null);
        page.selected=target;chPaint(page,cv,1,0,me);snd('ui');return;
      }
    }
    const i=chHitFire(page,u,v,Math.max(10,21*s));
    aim(i);
    const b=buttons.get(i);
    if(b) {
      b.focus({preventScroll:true});b.scrollIntoView?.({block:'nearest'});snd('ui');
    }
  };
  const localMap=el('div','north-local');
  desc.append(localMap);localMap.append(inset);
  if(q.from!=='title'&&!(G.taken.inCell&&LAND.id==='prison'))localMap.append(sagaBtn('Карта местности',()=>{
    q.kind='';
    if(q.from==='bag'){setMode('bag');showTab('map');}
    else {setMode(q.from);bagTab='map';openBag(true);}
    showChart(id);
    if(page.fire!=null)chPickFire(page.fire,true);
  }));
  if(id==='refuge')courtFair(desc);
}
function atlasRoute(id,desc) {
  const q=SAGA_SHEET,first=q.path[0],p=northPin();
  if(first) {
    desc.append(sagaNode('north-trails',q.from==='title'?'Пешком от последнего огня':'Пешком отсюда'));
    const row=el('div','north-path chips');
    for(const k of [q.origin,...q.path.map(e=>e.to)]) {
      if(row.childElementCount)row.append(el('span','','›'));
      if(k===id)row.append(el('span','north-goal',northTitle(k)));
      else row.append(sagaBtn(northTitle(k),()=>atlasSelect(k)));
    }
    desc.append(row);
    const gate=q.path.find(e=>e.why);
    if(gate&&gate.why!==q.places[id].lock)desc.append(sagaNode('north-lock',gate.why));
    const {x,h}=first.exit;
    if(!first.why&&q.from!=='title') {
      const lifted=h!=null&&CHLAND[q.origin].rooms&&Math.abs(h+P.y)>70;
      let follow=Math.abs(x-P.x)<16?'Совсем рядом':x<P.x?'Налево':'Направо';
      if(lifted)follow+=h>-P.y?', ярусом выше':', ярусом ниже';
      desc.append(sagaNode('north-clue','Первая тропа · '+northTitle(first.to)+' · '+follow));
    }
    if(!first.why&&q.from!=='title'&&chPlace(q.origin,x,h||0)?.on) {
      const marked=p?.id===q.origin&&p.x===rn(x)&&p.h===rn(h||0);
      desc.append(sagaBtn(marked?'Убрать метку с выхода':'Отметить выход · '+northTitle(first.to),()=>{
        if(marked)northMark();else northMark(q.origin,x,h,'Путь · '+northTitle(first.to));
        atlasSelect(id);
      }));
    }
  }
  if(!G.roam&&q.origin===id&&(!CHLAND[id].foe||G.won[id])) {
    const missing=northMissing();
    const ways=(missing.length?missing:G.won.throne?[]:['throne'])
      .map(k=>atlasWalk(q.graph,id,k)).filter(path=>path.length&&!path.some(e=>e.why));
    ways.sort((a,b)=>a.length-b.length);
    if(ways.length) {
      const next=ways[0].at(-1).to;
      desc.append(sagaBtn(next==='throne'?'К трону':'Ближайшая печать · '+northTitle(next),()=>atlasSelect(next)));
    }
  }
  const leads=el('div','north-links chips');
  if(p&&q.places[p.id]&&p.id!==id)leads.append(sagaBtn('Метка · '+northTitle(p.id),()=>atlasSelect(p.id)));
  const grave=G.stain?.land;
  if(grave&&q.places[grave]&&grave!==id)leads.append(sagaBtn('Угли · '+northTitle(grave),()=>atlasSelect(grave)));
  if(leads.childElementCount)desc.append(leads);
}
function atlasStories(id,desc,known) {
  const q=SAGA_SHEET;
  if(id==='refuge'){
    desc.append(sagaNode('north-clue','Истории у огня · '+northTaleCount()+' из 20'));
    const c=courtAddresses().filter(([k])=>courtPresent(k)).length;
    const slots=Object.keys(REFUGE_FOLK).length+Number(!!(G.taken.courtHatch||courtPresent('ranveig')))+Number(!!(northKnown('shipcrypt')||courtPresent('tumi')));
    desc.append(sagaNode('north-clue',c+' / '+slots+' у огня   ·   Спасено пленников — '+northFreed()));
  }
  if(id==='wild'&&known){
    desc.append(sagaNode('north-clue','Чашки со смолой · '+tapCount()+' из '+SYRUP.length));
    if(G.taken.metTova||G.taken.hornlet||G.taken.sawCub){
      const t=G.taken;
      desc.append(sagaNode('north-clue',t.pupThanks?'Това · щенок снова дома.':t.pupSafe?'Вернись к Тове у Верхнего дозора.':t.hornlet?'Свистни в логове за волчьей ямой.':'Под пеплом старого дома лежит свистулька.'));
    }
  }
  if(id==='bone'&&known){
    const t=G.taken;
    desc.append(sagaNode('north-clue','Короткие пути · '+naveRoutesOpen()+' из 3'));
    if(t.sluiceRead)desc.append(sagaNode('north-clue',t.combHome?'Сёстры покинули неф. Купель исцеляет.':t.comb?'Верни гребень к купели.':'Открой затвор и ищи блеск на дне.'));
    if(t.shieldMarch)desc.append(sagaNode('north-clue',t.shieldMarch===2?'Стража с честью снялась с поста.':'Последний строй пал.'));
  }
  if(id==='shipcrypt'&&known){
    const missing=GRAVES.stones.filter(o=>!G.taken[o.key]),next=missing[0];
    desc.append(sagaNode('north-clue','Щиты ладьи · '+rowerCount()+' из 7'));
    const names=GRAVES.stones.filter(o=>G.taken[o.key]).map(o=>o.name);
    if(names.length)desc.append(sagaNode('north-clue',names.join(' · ')));
    if(!G.taken.lastOar&&q.from!=='title'){
      const stone=next||{x:GRAVES.shipX,h:GRAVES.B,name:'Ладья'};
      desc.append(sagaBtn((northPin()?.id===id&&northPin()?.x===stone.x?'На карте · ':'Отметить · ')+stone.name,
        ()=>{northMark(id,stone.x,stone.h,stone.name);atlasSelect(id);}));
    }
  }
}
/* Обзор, лупа и перетаскивание работают в координатах рисунка.
   Масштаб под пальцами, стрелки и кнопки пользуются одной проекцией. */
function atlasPosition(v,cx=v.cx,cy=v.cy) {
  const box=v.view.getBoundingClientRect(),bw=box.width,bh=box.height;
  if(!bw||!bh)return;
  /* На низком экране сначала показываем окрестности крупнее.
     Одно касание «Обзора» разворачивает весь лист. */
  const fit=Math.min(bw/MAPW,bh/MAPH);
  if(v.zoom===null)v.zoom=fit<1.1?Math.min(1.33/fit,4):1;
  const s=fit*v.zoom,w=rn(MAPW*s),h=rn(MAPH*s);
  const a=rn(w>bw?clamp(bw/2-cx*w/MAPW,bw-w,0):(bw-w)/2);
  const b=rn(h>bh?clamp(bh/2-cy*h/MAPH,bh-h,0):(bh-h)/2);
  v.cx=(bw/2-a)*MAPW/w;v.cy=(bh/2-b)*MAPH/h;
  Object.assign(v,{w,h,a,b,bw,bh});
  Object.assign(v.frame.style,{width:w+'px',height:h+'px',left:a+'px',top:b+'px'});
  v.minus.disabled=v.zoom<=1;v.plus.disabled=v.zoom>=4;
  v.view.classList.toggle('zoom',v.zoom>1);
}
function atlasPoint(v,e) {
  const r=v.view.getBoundingClientRect();
  return [e.clientX-r.left,e.clientY-r.top];
}
const atlasProject=(v,x,y)=>[(x-v.a)*MAPW/v.w,(y-v.b)*MAPH/v.h];
function atlasZoom(factor,anchor,point) {
  const q=SAGA_SHEET,v=q.view;
  v.zoom=clamp(v.zoom*factor,1,4);
  const [x,y]=anchor||atlasNoteSpot(q.note)||NORTH_PINS[q.selected];
  if(!point)return atlasPosition(v,x,y);
  const z=Math.min(v.bw/MAPW,v.bh/MAPH)*v.zoom;
  atlasPosition(v,x+(v.bw/2-point[0])/z,y+(v.bh/2-point[1])/z);
}
function atlasHit(v,x,y) {
  const q=SAGA_SHEET;
  const [u,w]=atlasProject(v,x,y);
  if(u<0||u>=MAPW||w<0||w>=MAPH)return null;
  let best=clamp(23*MAPW/v.w,10,16),hit=null;
  const measure=(k,[a,b])=>{
    const d=Math.hypot(u-a,w-b);
    if(d<best){best=d;hit=k;}
  };
  for(const id of q.ids)measure(id,NORTH_PINS[id]);
  for(let i=0;i<ATLAS_NOTES.length;i++)measure(i,atlasNoteSpot(i));
  if(atlasWhale()){
    const [x,y]=atlasNoteSpot(ATLAS_NOTES.length);
    for(const offset of [-14,0,15])measure(ATLAS_NOTES.length,[x+offset,y]);
  }
  return hit;
}
function atlasGestures(v) {
  const q=SAGA_SHEET,view=v.view,fingers=new Map();
  let drag=false,start=null;
  const pair=()=>{
    const [[a,b],[x,y]]=fingers.values(),point=[(a+x)/2,(b+y)/2];
    return {point,len:Math.max(1,Math.hypot(a-x,b-y))};
  };
  view.onpointerdown=e=>{
    if(e.button!==0||fingers.size>=2)return;
    e.preventDefault();q.hover='';
    view.setPointerCapture?.(e.pointerId);
    const p=atlasPoint(v,e);fingers.set(e.pointerId,p);
    if(fingers.size>1)drag=true;
    else {start=p;drag=false;}
    view.classList.add('held');
  };
  view.onpointermove=e=>{
    const p=atlasPoint(v,e),prev=fingers.get(e.pointerId);
    if(!prev){
      if(fingers.size||e.pointerType==='touch')return;
      const hit=atlasHit(v,...p);
      q.hover=typeof hit==='string'?hit:'';
      view.classList.toggle('hot',hit!==null);
      return;
    }
    if(fingers.size===2) {
      const a=pair();fingers.set(e.pointerId,p);
      const b=pair();
      atlasZoom(b.len/a.len,atlasProject(v,...a.point),b.point);
    } else {
      if(!drag&&Math.hypot(p[0]-start[0],p[1]-start[1])<5)return;
      drag=true;fingers.set(e.pointerId,p);
      atlasPosition(v,v.cx+(prev[0]-p[0])*MAPW/v.w,v.cy+(prev[1]-p[1])*MAPH/v.h);
    }
  };
  view.onpointerleave=()=>{q.hover='';view.classList.remove('hot');};
  view.onpointerup=view.onpointercancel=view.onlostpointercapture=e=>{
    if(!fingers.delete(e.pointerId))return;
    if(!fingers.size)view.classList.remove('held');
    if(e.type!=='pointerup'||drag||fingers.size)return;
    const k=atlasHit(v,...atlasPoint(v,e));
    if(k===null)return;
    snd('ui');
    if(typeof k==='string')atlasSelect(k);else atlasRead(k);
  };
  /* Нажатия клавиш и экранных дикторов оставляем кнопкам. Обычный
     щелчок уже обработан по месту отпускания, с учётом сдвига. */
  view.addEventListener('click',e=>{if(e.detail){e.preventDefault();e.stopPropagation();}},true);
  view.onwheel=e=>{
    if(e.ctrlKey||e.metaKey||!e.deltaY)return;
    e.preventDefault();
    const p=atlasPoint(v,e);
    atlasZoom(Math.pow(1.25,-Math.sign(e.deltaY)),atlasProject(v,...p),p);
  };
}
const atlasResize=new ResizeObserver(()=>{
  const q=SAGA_SHEET;
  if(G.mode==='saga'&&q.kind==='atlas-world')atlasPosition(q.view);
});
function atlasFocus() {
  const q=SAGA_SHEET;q.hover='';
  q.places[q.selected].pin.focus({preventScroll:true});
}
function atlasStep(dx,dy) {
  const q=SAGA_SHEET,[x,y]=NORTH_PINS[q.selected];
  let best=Infinity,land;
  for(const id of q.ids) {
    const [a,b]=NORTH_PINS[id],toward=(a-x)*dx+(b-y)*dy,drift=Math.abs((b-y)*dx-(a-x)*dy);
    if(toward<4||drift>toward*2.2)continue;
    const rank=toward+drift*1.65;
    if(rank<best){best=rank;land=id;}
  }
  if(land)atlasSelect(land);
  atlasFocus();
}
addEventListener('keydown',e=>{
  const q=SAGA_SHEET;
  if(G.mode!=='saga'||q.kind!=='atlas-world'||e.metaKey||e.ctrlKey||e.altKey||e.target?.tagName==='SELECT')return;
  const active=document.activeElement,code=e.code;
  const onMap=!$('saga-box').contains(active)||q.view.frame.contains(active);
  const arrows={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0]};
  if(onMap&&arrows[code])atlasStep(...arrows[code]);
  else if(code==='Home'){atlasSelect(q.origin);atlasFocus();}
  else if(code==='PageUp'||code==='PageDown'){atlasTurn(code==='PageUp'?-1:1);atlasFocus();}
  else if(code==='Equal'||code==='NumpadAdd')atlasZoom(1.5);
  else if(code==='Minus'||code==='NumpadSubtract')atlasZoom(1/1.5);
  else if(code==='Digit0'||code==='Numpad0')atlasZoom(0);
  else if(code==='KeyH'&&!e.repeat)atlasLegend();
  else if(onMap&&(code==='Enter'||code==='Space')){
    if(q.legend)atlasSelect(q.selected);
    const b=$('north-detail').querySelector('button:not(:disabled)');
    if(b){b.focus({preventScroll:true});b.scrollIntoView?.({block:'nearest'});}
    else atlasFocus();
  } else if(code==='ArrowLeft'&&active?.closest('.north-fires'))atlasFocus();
  else if(!(code==='Enter'&&e.repeat))return;
  e.stopPropagation();e.preventDefault();
},true);

/* Картограф спрятал на рисунке пять приписок. Их можно найти
   на самом листе или прочесть с клавиатуры через «Знаки».
   Это память листа, отдельно от печатей и историй персонажа. */
const ATLAS_NOTES=[
  [24,26,'Медная стрелка','Поутру стрелка показала на мой сапог. Вынул из подошвы кузнечный гвоздь. Теперь знаю, где север.','refuge'],
  [215,18,'Серп над горами','Монету для луны я вырезал из щита. Вторую половину Уна взяла за пару сапог и меховую шапку.','twins'],
  [99,51,'Три витка','Змея рисовал с натуры. Пока вёл первый виток, он успел обогнуть гору ещё дважды. Пришлось начать сначала.','storm'],
  [66,313,'Мельничные крылья','Четвёртое крыло мельник сделал из двери корчмы. Вот почему в «Трёх воронах» вечно тянет по ногам.','harvest'],
  [48,393,'Полосатый парус','У самой кромки листа живёт рыбак. Каждый раз, когда я сворачиваю карту, он обещает вернуться с уловом.','holm']
];
const ATLAS_WHALE=[202,395,'На краю листа','Здесь я хотел подписать карту. Но стоило поставить кляксу, как у неё вырос хвост. Оставил как есть.','holm2'];
const atlasWhale=()=>SAGA_SHEET.map.scribbles.size===ATLAS_NOTES.length;
function atlasNoteSpot(i) {
  if(i==null)return null;
  const [x,y]=ATLAS_NOTES[i]||ATLAS_WHALE,t=SAGA_SHEET.map.t;
  if(i===ATLAS_NOTES.length)return [x+rn(Math.cos(t*.32)*7),y+rn(Math.sin(t*1.8))];
  return i===4?[x+rn(Math.sin(t*.07)*18),y+rn(Math.sin(t*1.1))]:[x,y];
}
function atlasPanel(title) {
  const q=SAGA_SHEET,desc=$('north-detail');
  q.legend=true;q.hover='';q.view.key.setAttribute('aria-pressed','true');
  desc.setAttribute('aria-label',title);
  desc.replaceChildren(el('h3','',title));
  desc.scrollTop=0;
  return desc;
}
function atlasBack() {
  const q=SAGA_SHEET;
  atlasSelect(q.selected);atlasFocus();
}
function atlasRead(i) {
  const q=SAGA_SHEET,[,,title,body,id]=ATLAS_NOTES[i]||ATLAS_WHALE,desc=atlasPanel(title);
  q.note=i;if(i<ATLAS_NOTES.length)q.map.scribbles.add(i);
  atlasPosition(q.view,...atlasNoteSpot(i));
  const links=el('div','north-links chips');
  links.append(sagaBtn(northTitle(id),()=>atlasSelect(id)),sagaBtn('Другие записи',()=>atlasLegend(true)));
  if(atlasWhale()&&i<ATLAS_NOTES.length)links.prepend(sagaBtn('Что плывёт у южного берега?',()=>atlasRead(ATLAS_NOTES.length)));
  desc.append(sagaNode('north-quote','«'+body+'»'),
    sagaNode('north-trails','Записки картографа · '+q.map.scribbles.size+' из '+ATLAS_NOTES.length),
    links,sagaBtn('Вернуться к карте',atlasBack));
  atlasFrame(0);
}
function atlasLegend(force=false) {
  const q=SAGA_SHEET;
  if(q.legend&&!force)return atlasBack();
  q.note=null;
  const desc=atlasPanel('Условные знаки'),list=el('div','north-signs');
  for(const [b,s] of [[CHSIGN.hero,'Ты здесь'],[CH_FLAME,'Есть огонь'],[CH_CINDERS,'Огонь погас'],
    [ATLAS_UNKNOWN,'Не изведано'],[ATLAS_LOCK,'Путь закрыт'],[ATLAS_WAX,'Победа'],
    [CHSIGN.marker,'Метка'],[CHSIGN.skull,'Угли'],[CHSIGN.trail,'След'],[CHSIGN.tale,'История']]) {
    const line=el('span');line.append(b.canvas(),s);list.append(line);
  }
  const memo=el('div','north-links chips');
  for(const [i,[,,name]] of ATLAS_NOTES.entries()){
    const b=sagaBtn(name,()=>atlasRead(i));if(q.map.scribbles.has(i))b.prepend(CHSIGN.tale.canvas());
    memo.append(b);
  }
  if(atlasWhale())memo.append(sagaBtn('На краю листа',()=>atlasRead(ATLAS_NOTES.length)));
  desc.append(list,
    sagaNode('north-clue','Светлые точки под знаком показывают, сколько очагов горит. Золотая нить ведёт по тропам.'+(G.roam?'':' За преградой она меркнет.')),
    sagaNode('north-clue',G.roam?'Выбери землю и коснись названия очага. Вольному путнику открыты все огни.':'У горящего очага можно отдохнуть и перейти к другому огню.'),
    sagaNode('north-trails','Записки картографа · '+q.map.scribbles.size+' из '+ATLAS_NOTES.length),
    sagaNode('north-clue','Коснись искры на рисунке или выбери запись.'),memo,
    sagaNode('north-trails','Как читать карту'),
    sagaNode('north-clue','Раздвинь пальцы на листе или крути колёсико, чтобы разглядеть детали. Приближённый лист можно двигать. Коснись огонька на малом листе, чтобы найти его в списке.'),
    sagaNode('north-clue','Стрелки и WASD выбирают землю. Enter ведёт к списку огней. Home вернёт к тебе, + и − меняют масштаб. Нажми 0 для обзора или H для подсказки.'),
    sagaBtn('Вернуться к карте',atlasBack));
  atlasFrame(0);
}
function atlasFrame(dt) {
  const q=SAGA_SHEET;if(q.kind!=='atlas-world')return;
  if(G.calm&&dt&&q.lastHover===q.hover)return;
  q.lastHover=q.hover;
  const m=q.map; m.frame(G.calm?0:Math.min(dt,.05));
  atlasLights(m);
}

/* Локальные карты. Вышки, настилы и входы читаются даже на узком листе. */
/* Листы, где лестница, герой и сундук чертятся в одном масштабе.
   Ноль — на земле, даже когда тропа опустилась ниже уровня моря. */
function northSurfaceSheet(id,w,h,y) {
  const d=CHLAND[id],m=d.M;
  Object.assign(m,{w,h,s:(d.len-2*m.x0)/w,y});
  d.spot=(x,H)=>[chX(m,x),rn(m.y-(H||chLow(m,x))/m.k)];
  d.chestRise=q=>d.spot(q.x,0)[1]-d.spot(q.x,q.h)[1];
  return d;
}
function northLocalChart(id) {
  const d=LANDS[id], m=CHLAND[id].M, T=d.tables, b=new Buf(m.w,m.h),
    X=x=>rn(chX(m,x)), Y=h=>rn(m.y-h/m.k), R=rng(d.seed), P=CHPAL;
  const stone=['prison','bone','mine2','forge','storm','throne','twins','ring','ford'].includes(id);
  const gap=x=>T.PITS.some(p=>x>=p.x0&&x<p.x1);
  const profile=chGround(b,m,{gap,stone:()=>stone});
  const base=x=>profile[clamp(X(x),0,m.w-1)];
  if(['wild','web','delta','pass'].includes(id)){
    for(let i=20;i<m.w-20;i+=R.int(4,17)){
      const world=m.x0+i*m.s;
      if(gap(world)||id==='wild'&&emberCut(world)||T.LADDERS.some(l=>Math.abs(X(l.x)-i)<6))continue;
      chFir(b,i,profile[i],R.int(12,33),R.int(0,2));
    }
  }
  for(const p of T.PITS) {
    const x=X(p.x0),z=X(p.x1),y=base(p.x0)+15;
    if(id==='isles'||id==='storm') continue;
    for(let u=x;u<=z;u++)for(let j=0;j<4;j++)b.set(u,y+j,id==='forge'?P[(u+j)%2?'r':'o']:P[(u+j)%2?'c':'b']);
  }
  const landmarks=d.scenery;
  for(const a of landmarks) {
    const x=X(a.x),y=base(a.x), kind=a.kind;
    if(gap(a.x))continue;
    if(['camp','inn','mill','hut','hall','ruins','cell','crypt','kiln','throne'].includes(kind)){
      const r=kind==='inn'||kind==='hall'?12:7, h=kind==='mill'?22:12;
      b.rect(x-r,y-h,r*2,h,P.N);b.rect(x-r+1,y-h+1,r-1,h-1,P.n);
      chShape(b,[x-r-2,y-h+1,x,y-h-8,x+r+2,y-h+1],kind==='hut'?P.G:P.r);
      b.rect(x-2,y-6,5,6,TUSH);b.rect(x+3,y-h+3,2,2,P.y);
      if(kind==='mill')for(const s of [-1,1])b.path([x-9,y-h+9*s,x+9,y-h-9*s],TUSH,2);
    }else if(['gate','statue','shrine','gears','cage','anvil','rod','bell','cairn','cauldron'].includes(kind)){
      chPillar(b,x-5,y,4,19);chPillar(b,x+5,y,4,19);b.rect(x-9,y-21,18,3,TUSH);
      chAt(b,CHSIGN[kind==='rod'?'zap':kind==='cage'?'lock':kind==='cairn'?'skull':'candle'],x,y-6);
    }else if(['pine','wolf','ropes'].includes(kind))chFir(b,x,y,30,1);
    else if(kind==='hay'||kind==='scarecrow'||kind==='swords'){
      for(let j=-5;j<=5;j++){const v=R.int(4,11);b.path([x+j,y,x+j+1,y-v],j%3===0?P.n:P.y);}
      if(kind==='scarecrow')chAt(b,CHSIGN.cross,x,y-10);
    }else{
      chAt(b,CHSIGN[({web:'raven',cocoon:'stone',bones:'skull',shields:'shield',fire:'fire',dragon:'zap',rib:'skull',gem:'wink',chandelier:'candle'})[kind]||'shield'],x,y-3);
    }
  }
  for(const l of T.LEDGES) {
    if(l.off&&LAND.id===id)continue;
    const x=X(l.x0),z=X(l.x1),y=Y(l.h);
    b.rect(x,y,z-x+1,3,TUSH);b.rect(x,y+1,z-x+1,1,id==='web'?P.p:P.N);
    if(id!=='web'&&!(id==='wild'&&l.x0===5720))for(const i of [x+2,z-2]) b.rect(i,y+2,1,Math.max(1,profile[i]-y-2),P.n);
  }
  for(const l of T.LADDERS)if(!l.off||LAND.id!==id)chLadder(b,X(l.x),Y(l.h1),Y(l.h0));
  return b;
}

/* На местном листе можно указать место. Привязка в координатах земли,
   поэтому после смены масштаба метка остаётся на той же ступени. */
function northChestPoint(q,id){
  const h=q.h||0;
  const room=CHLAND[id]?.rooms&&chPlace(id,q.x,h);
  const label=G.taken[q.id]?'Пустой сундук':room?'Сундук · '+room.s:
    id==='throne'&&h<0?'Сундук в подклети':h?'Сундук на настиле':'Сундук на земле';
  return {x:q.x,h,label,chest:q.id};
}
function northChestPick(id,u,v){
  const list=LAND.id===id?G.chests:CHLAND[id].lists.CHESTS;
  for(const q of list){
    const [x,y]=chSpot(id,q.x,q.h||0);
    if(Math.abs(x-u)>4.5||Math.abs(y-3-v)>5)continue;
    if(!chPlace(id,q.x,q.h||0)?.on)return {on:false};
    const target=northChestPoint(q,id);
    return {on:true,s:target.label,target};
  }
}
// Метка, поставленная на крышку, переживает падение и новый привал.
// Координаты обычной путевой метки при этом не меняются.
function northPin(){
  const p=G.taken.routeMark;
  if(p?.follow){
    const live=CHLAND[p.id]?.follow?.(p.follow);
    if(live)return {...p,...live};
  }
  if(!p?.chest)return p;
  const list=LAND?.id===p.id?G.chests:CHLAND[p.id]?.lists?.CHESTS;
  const q=list?.find(o=>o.id===p.chest);
  return q?{id:p.id,...northChestPoint(q,p.id)}:p;
}
function northMark(id,x,h,label,chest,follow){
  G.taken.routeMark=id?{id,x:rn(x),h:rn(h||0),label}:null;
  if(id&&chest)G.taken.routeMark.chest=chest;
  if(id&&typeof follow==='string')G.taken.routeMark.follow=follow;
  if(SAGA_SHEET.kind==='atlas-world') {
    SAGA_SHEET.pages={};
    if(SAGA_SHEET.from==='bag'&&bagTab==='map'&&CHART.cv){
      CHART.marks=chMarks(CHART.id);
      chWords();
    }
  }
  snd('ui');saveGame();
}
function northChartLinks(id) {
  const links=new Set([id,LAND.id,NORTH[id]?.home,...LANDS[id].exits.map(e=>e.to)]);
  for(const [k,d] of Object.entries(LANDS))if(d.exits.some(e=>e.to===id))links.add(k);
  return [...links].filter(k=>CHLAND[k]&&chKnown(k));
}
function northChartNotes(id,m,here,put,go){
  const q=NORTH_TALES[id],d=LANDS[id];
  for(const e of d.exits){
    if(!e.north||e.hidden&&!e.when()||!here(e.x,e.h||0))continue;
    go(e.x,e.h||0,e.to==='undercroft'||e.to==='shipcrypt'||e.to==='bone'&&id==='tomb'||e.down?'d':e.arch?'u':e.x<110?'l':e.x>d.nums?.LEVEL_W-110?'r':'u',16);
    if(d.north)m[m.length-1].exit={x:e.x,h:e.h||0,label:'Путь · '+LANDS[e.to].name};
  }
  for(const o of northPrizes(id)){
    if(G.taken[o.key]||(!MOD.know&&!here(o.x,o.h||0)))continue;
    const label=({ore:'Кусок руды',relic:'Дар ворону',key:'Ключ от камеры',
      captive:'Белая люлька',prisoner:'Пленник'})[o.k]||'Обломок Рассвета';
    const ink={x:o.x,h:o.h||0,label};
    if(id==='wild')ink.follow=o.key;
    put('wink',o.x,o.h||0,trackStar(id,o),ink);
    if(!here(o.x,o.h||0))m[m.length-1].dim=1;
  }
  if(q&&northTaleSeen(id)){
    const label=q[3]+' · '+q[northTaleDone(id)?6:5];
    if(id==='barrows')put('yardCross',q[0],q[1],-1,label);
    const lift={web:26,inn:47,harvest:28,wild:30,barrows:24};
    put(northTaleDone(id)?'tale':'trail',q[0],q[1],lift[id]??15,label);
  }
  if(id==='inn'&&G.taken.sonToken&&!G.taken.sonHome)put('trail',INN_HOST,0,17);
  if(id==='inn'&&(G.taken.sonTold||G.taken.sonFound)&&!G.taken.sonToken&&here(INN_SWORD,0))put('trail',INN_SWORD,0,35);
  if(id==='refuge'&&G.taken.pierCut&&!G.taken.pierTongue&&courtPresent('ferrier')&&here(PIER_TONGUE,0))put('wink',PIER_TONGUE,0,2,'Язычок колокола');
  if(id==='wild')wolfRouteNotes(here,put);
  for(const [x,h,label,icon,dy] of CHLAND[id]?.notes?.()||d.below?.places?.()||[]){
    if(icon&&here(x,h))put(icon,x,h,dy||0,label);
  }
  if(id==='web')for(const a of SPINDLES)if(silkHome(a))put('roof',a.home,0,8);
  if(id==='shipcrypt'){
    for(const o of GRAVES.stones)if(here(o.x,o.h))put(G.taken[o.key]?'tale':'trail',o.x,o.h,7);
    if(!G.taken.seventh&&here(2000,GRAVES.A))put('lock',2049,GRAVES.A,1);
    if(here(GRAVES.shipX,GRAVES.B))put(G.taken.lastOar?'cold':'bowl',GRAVES.shipX,GRAVES.B,13);
  }
  const pin=northPin();
  if(pin?.id===id)put('marker',pin.x,pin.h,pin.chest?7:6);
}
Object.assign(CHSIGN,{
  marker:chSign(['.....#....','....#R#...','...#RRo#..','..#RRoR#..','..#RoR#...','..#RR#....','..#R#.....','..##......','..#.......','..#.......','.###......']),
  trail:chSign(['...#...','..#p#..','..#p#..','.#pvp#.','#ppvpp#','.#pvp#.','..#p#..','..#p#..','...#...']),
  tale:chSign(['....#....','...#o#...','..#RoR#..','.#RpopR#.','#ooopooo#','.#RpopR#.','..#RoR#..','...#o#...','....#....']),
  roof:chSign(['....#....','...#R#...','..#RRR#..','.#RRRRR#.','###pp+###','..#po+#..','..#po+#..','..#####..'])
});
function northChartTap(id,x,h,q,snapFire=true){
  const C=CHART, tale=NORTH_TALES[id], aiming=[x,h];C.fire=null;
  C.selected=null;
  if(!q||!q.on||q.noPin)return;
  if(q.target){C.selected=q.target;C.tap=q.target.label;return;}
  const radius=chS(CHLAND[id].M)*6,pin=northPin();
  let label=q.s;
  const near=(a,b)=>Math.abs(a-x)<radius&&(!CHLAND[id].rooms||Math.abs(b-h)<92);
  for(const e of LANDS[id].exits)if(e.north&&(!e.hidden||e.when())&&near(e.x,e.h||0)){label='Путь · '+LANDS[e.to].name;x=e.x;h=e.h||0;break;}
  if(tale&&northTaleSeen(id)&&near(tale[0],tale[1])){x=tale[0];h=tale[1];label=tale[3]+' · '+tale[northTaleDone(id)?6:5];}
  if(id==='refuge')for(const [k,n] of Object.entries(REFUGE_FOLK))if(courtPresent(k)&&near(n.x,0)){label=n.name+' · '+n.role;x=n.x;}
  if(id==='refuge'&&courtPresent('ranveig')&&near(CANDLE_SEAT,0)){label='Ранвейг · Свечница';x=CANDLE_SEAT;}
  if(id==='refuge'&&courtPresent('tumi')&&near(TUMI_SEAT,0)){label='Туми · Звонарь';x=TUMI_SEAT;}
  if(id==='wild'){
    for(const [i,u] of SYRUP.entries())if(tapCount()>0&&!G.taken['resin'+i]&&near(u,0)){x=u;h=0;label='Чашка со смолой';}
    if(Math.abs(x-WATCH_HOME)<51){x=WATCH_HOME;h=0;label='Това · Смолокурка';}
    if(near(WATCH_DEN,0)){x=WATCH_DEN;h=0;label='Логово';}
    if(near(WATCH_CALL,0)){x=WATCH_CALL;h=0;label='Горелый дом';}
  }
  if(id==='web'){
    for(const a of SPINDLES)if(silkHome(a)&&near(a.home,0)){x=a.home;h=0;label=a.name+' · '+a.role;}
    for(const o of northPrizes(id))if(!G.taken[o.key]&&o.k==='captive'&&near(o.x,o.h)){x=o.x;h=o.h;label='Белая люлька';}
  }
  if(id==='shipcrypt'){
    for(const o of GRAVES.stones)if(near(o.x,o.h)){x=o.x;h=o.h;label=o.name+' · '+(G.taken[o.key]?'горит':'нет огня');}
    if(near(GRAVES.shipX,GRAVES.B)){x=GRAVES.shipX;h=GRAVES.B;label='Ладья · '+rowerCount()+' из 7';}
    if(!G.taken.seventh&&near(2049,GRAVES.A)){x=2024;h=GRAVES.A;label='Замок · '+(G.taken.heapKey?'ключ найден':'нужен ключ');}
  }
  if(CHLAND[id].notes){
    const x0=aiming[0],items=CHLAND[id].notes().filter(([u])=>Math.abs(u-x0)<radius);
    const target=items.sort(([a],[b])=>Math.abs(a-x0)-Math.abs(b-x0))[0];
    if(target)[x,h,label]=target;
  }
  const below=LANDS[id].below;
  if(below?.places){
    const dist=([u,v])=>Math.hypot(u-aiming[0],v-aiming[1]);
    const size=label?.startsWith('Путь · ')?dist([x,h]):Infinity;
    const target=below.places().filter(([u,v])=>
      Math.abs(u-aiming[0])<radius&&Math.abs(v-aiming[1])<92&&dist([u,v])<size).sort((a,b)=>dist(a)-dist(b))[0];
    if(target)[x,h,label]=target;
  }
  if(snapFire)for(const f of northFires(id))if(near(f.x,f.h||0)){
    x=f.x;h=f.h||0;label=f.name+(G.fires[f.i]?' · горит':' · погас');
    C.fire=f.i;break;
  }
  C.selected={x:clamp(x,22,(CHLAND[id].len||LANDS[id].nums?.LEVEL_W||3160)-22),h,label};C.tap=label;
}
function northChartActions(id,box){
  const C=CHART,p=northPin(),a=C.selected,fire=C.fire;
  const row=el('div','north-links chips');
  if(a){
    row.append(sagaBtn('Отметить',()=>{northMark(id,a.x,a.h,a.label,a.chest,a.follow);C.marks=chMarks(id);C.tap='Отмечено · '+a.label;C.selected=null;chWords();}));
  }
  if(fire!=null&&G.fires[fire]&&(G.roam||bagFrom==='rest'&&G.lastFire!==fire))
    row.prepend(sagaBtn('Перейти к огню',()=>G.roam?roamTravel(fire):warp(fire),'main'));
  if(fire!=null&&G.roam)row.append(roamLink(fire));
  if(p)row.append(sagaBtn('Убрать метку',()=>{northMark();C.marks=chMarks(id);C.tap='';C.selected=null;C.fire=null;chWords();}));
  if(row.children.length)box.append(row);
}
function northCompass(){
  const p=northPin();if(!p||G.inBoss||G.fall||G.mode!=='play'||p.id!==LAND.id||P.state==='die')return;
  const h=p.h||heightAt(p.x),dx=p.x-P.x,dy=-P.y-h;
  const x=p.x-V.ex,y=V.gy+V.eh-h;
  // Проход над колодцем, через мост или под настилом не снимает
  // метку другого яруса. В новых землях ноль означает поверхность.
  const stacked=LAND.north&&!DEEP;
  if(Math.abs(dx)<14&&((!p.h&&!stacked)||Math.abs(dy)<26)){
    northMark();FX.text(P.x,P.y-58,'Ты у цели',C.gold[2]);return;
  }
  const X=clamp(rn(x),9,V.w-10),Y=clamp(rn(y)-54,54,V.h-(V.land?45:109));
  const b=CHSIGN.marker,a=b.cv||(b.cv=b.canvas());
  g.drawImage(a,rn(X-a.width/2),Y-10-rn(Math.sin(G.calm?0:G.t*3)*1.5));
  if(x!==X&&Math.abs(x-X)>4)for(let i=-3;i<=3;i++)northPixel(X+Math.sign(dx)*(6-Math.abs(i)),Y-7+i,2,1,'#ffec9d');
  if(stacked&&Math.abs(dx)<36&&Math.abs(dy)>=26){
    const d=Math.sign(dy),z=d>0?Y+2:Y-17;
    for(let i=-3;i<=3;i++)northPixel(X+i,z-d*Math.abs(i),1,2,'#ffec9d');
  }
}
function northAtlasTale(id,desc){
  const q=NORTH_TALES[id],p=northPin();
  if(p?.id===id)desc.append(sagaNode('north-status','Метка · '+p.label));
  if(id==='web'&&G.taken.silkSaved)desc.append(sagaNode('north-status','У костров · '+SPINDLES.filter(silkHome).map(a=>a.name).join(', ')));
  if(!q||!northTaleSeen(id))return;
  const done=northTaleDone(id),j=id==='barrows'?yardRoute():-1;
  const clue=j<0?q[done?6:5]:'Колокол '+(j+1)+' из 3 · '+YARD_ETCH[j];
  desc.append(sagaNode('north-trails',(done?'История · ':'След · ')+q[3]),sagaNode('north-clue',clue));
  if(!done&&SAGA_SHEET.from!=='title'){
    const mark=j<0?[q[0],q[1],q[3]]:[YARD_BELLS[j],0,clue];
    desc.append(sagaBtn('Поставить метку',()=>{northMark(id,...mark);atlasSelect(id);}));
  }
}
