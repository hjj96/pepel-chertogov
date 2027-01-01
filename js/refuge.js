'use strict';
/* Двор углей. С каждой спасённой семьёй зажигается ещё одно окно.
   Всё хозяйство хранится в taken, рядом с делами старого тракта. */
const REFUGE_FOLK={
  ferrier:{x:210,name:'Паромщик',role:'Водные пути',find:'Лестница мхов · переправа за деревней',line:'Сухой дорогой идти всю ночь. А мне только оттолкнуться от берега.'},
  helga:{x:405,name:'Хельга',role:'Травы и настои',find:'Лестница мхов · плавучая деревня',line:'Морошку я и в снегу найду. А ты мне принеси рог, я в нём место для глотка сыщу.'},
  una:{x:580,name:'Уна',role:'Швея',find:'У телеги',line:'Шов крепче полотна. Вон, у тебя на спине только мои стежки и остались.'},
  snorri:{x:750,name:'Снорри',role:'Редкости из дальних земель',find:'У мельницы или за распадком у Трёх воронов',line:'Тише. Грохотун услышит звон углей и опять потащит в гору.'},
  gudrun:{x:920,name:'Гудрун',role:'Рунница',find:'Казематы · верхняя келья на третьем ярусе',line:'Ключи звенели четыре зимы. Теперь я различу любой звон. Дай послушаю твой клинок.'},
  alvis:{x:1280,name:'Альвис',role:'Кузнец',find:'Хрустальный разлом · перед откатной',line:'Дай то, что держишь в руке. Огонь поправит, что камень затупил.'},
  yorunn:{x:1450,name:'Йорунн',role:'Могильщица',find:'Погост · за первым колоколом',line:'Земле — кости. Железо ещё походит под дождём.'},
  dice:{x:1620,name:'Гуннары',role:'Кости на угли и вещи',find:'Прилив Хольма · под первой кровлей',line:'Он Гуннар, и я Гуннар. А ты, значит, третий? Ладно. Кидай.'},
  leiv:{x:1780,name:'Лейв Лоскут',role:'Честное слово',find:'Тролльи норы · за мешками в кладовой',line:'Вот тебе моя рука. В другой ничего нет, клянусь.'},
  raven:{x:1950,name:'Вороний двор',role:'Обмен находками',find:'Белый перевал · за лавиной',line:'Блестит! Сюда. Железо с кровью не надо. Дай, что в земле нашёл.'}
};
const refugeHere = id=>id==='una'||courtVisit(id)||!!G.taken?.['house-'+id]||id==='helga'&&G.taken?.helga>1;
const northFreed=()=> (G.taken.silkSaved||0)+(G.taken.freed||0);
const northOre=()=>G.taken.ironOre||0;
const northRelics=()=>G.taken.offerings||0;
const northForge=(id=BAG.arm)=>G.taken['edge-'+id]||0;
const northBless=(id=BAG.arm)=>G.taken['oath-'+id]||'';
const northMaster=(id=BAG.arm)=>!!G.taken['rune-'+id];
const northPretty=(id=BAG.arm)=>ARMS[id].name+(northForge(id)?' +'+northForge(id):'')+({fire:' · огонь',ice:' · лёд'}[northBless(id)]||'');
const REFUGE_PRICES=[200,420,780,1350,2100,3000];
const REFUGE_RARE={
  road:'feather',forest:'head:wolf',mine:'shield:crossbow',tomb:'band',bog:'scale',holm:'wick',
  inn:'seax',harvest:'staff',barrows:'konung',wild:'fang',web:'cape:raven',bone:'head:great',prison:'flail',
  mine2:'saw',burrow:'maul',delta:'harpoon',holm2:'head:horn',ford:'great',pass:'feet:ice',twins:'shield:moon',
  isles:'feet:falcon',storm:'bolt',forge:'shield:ember',throne:'body:rune',ring:'die'
};
const refugeCaravan=id=>['forest','bog','refuge','holm2','delta','inn','harvest','wild','pass'].includes(id);
const REFUGE_PATHS={ring:[96],throne:[2168],forge:[216],isles:[108],prison:[252,808],burrow:[215,626],twins:[286],wild:[252],holm2:[177],delta:[174],mine2:[258,715],barrows:[252],bone:[366,526],web:[106],harvest:[1510],inn:[2964],road:[484,122],forest:[1118],tomb:[2566,48],mine:[675,760],bog:[318,12],holm:[845]};
function refugeVisitors(id=LAND.id){
  if(id==='refuge')return Object.entries(REFUGE_FOLK).filter(([k])=>refugeHere(k)).map(([key,q])=>[key,q.x]);
  const l=(NORTH[id]?.folk||[]).filter(([k])=>!refugeHere(k));
  if(refugeHere('snorri')&&REFUGE_RARE[id]){
    const f=northFires(id)[0], loc=REFUGE_PATHS[id] || [f.x+73];
    if(!l.some(([,x])=>Math.abs(x-loc[0])<42))l.push(['snorri',...loc]);
  }
  return l;
}
function refugeDraw(X,Y,w) {
  if(G.fall)return;
  if(LAND.id==='refuge')swiftLetterMark(X,Y,w);
  if(LAND.id==='refuge'&&refugeHere('tumi'))refugeFolk('tumi',TUMI_SEAT,ground(TUMI_SEAT),P.x<TUMI_SEAT?-1:1);
  if(LAND.id==='refuge'&&refugeHere('ranveig'))refugeFolk('ranveig',CANDLE_SEAT,ground(CANDLE_SEAT),P.x<CANDLE_SEAT?-1:1);
  for(const [id,x,h] of refugeVisitors()){
    if(X(x)<-104||X(x)>w+104)continue;
    const y=h!==undefined?-h:ground(x), face=Math.sign(P.x-x)||1;
    if(id!=='raven'){
      g.globalAlpha=.32;g.fillStyle='#0c0907';g.fillRect(X(x)-10,Y(y)-1,21,3);g.globalAlpha=1;
    }
    refugeFolk(id,x,y,face);
    if(LAND.id!=='refuge'){
      const u=X(x),v=Y(y)-(id==='gudrun'?81:62)+rn(1.6*Math.sin(G.ft*3));
      g.fillStyle='#100c07';g.fillRect(u-3,v-3,7,9);g.fillStyle='#ffe384';
      g.fillRect(u,v-2,1,7);g.fillRect(u-2,v,5,1);
    }
  }

}
function refugePrompt(){
  if(G.fall||G.inBoss||P.air)return null;
  if(LAND.id==='refuge'){
    const pier=courtPierPrompt();if(pier)return pier;
    if(refugeHere('leiv')&&Math.abs(P.x-LEIV_BOX)<17){
      return {x:LEIV_BOX,s:G.taken.forgive?'Сундук Лейва':'Осмотреть пломбу',run:()=>refugeShop('leiv',
        G.taken.forgive?'«Что видишь, то и продаю. Можешь потрогать».':[
          'На алом воске отпечатаны три пустых кошеля. Лейв встаёт между тобой и сундуком.',
          'Вместо ручки у сундука кривая ветка. Ровно такая же, как твой ключ.',
          'Из щели между досок выбивается мокрый мох. Внутри слышно позвякивание.',
          'Лейв вертит ключ в ладони. «Знаю, что виноват».'
        ][G.taken.lies||0])};
    }
    if(refugeHere('tumi')&&Math.abs(P.x-TUMI_SEAT)<31)return {x:TUMI_SEAT,s:'Туми',run:tumiTalk};
    if(refugeHere('ranveig')&&Math.abs(P.x-CANDLE_SEAT)<19)return {x:CANDLE_SEAT,s:'Ранвейг',run:ranveigMeet};
    if(G.taken.skyInk&&!G.taken.skyAnswer&&northNear(1151,0,13))return {x:1151,s:'Прочесть письмо',run:swiftLetter};
    if(Math.abs(P.x-1190)<27)return {x:1190,s:'Развернуть карту',run:()=>openAtlas()};
    for(const [id,n] of Object.entries(REFUGE_FOLK))if(Math.abs(P.x-n.x)<32){
      return {x:n.x,s:refugeHere(id)?n.name:'Осмотреть место',run:()=>refugeShop(id)};
    }
    return null;
  }
  for(const [id,x,h] of refugeVisitors()){
    if(Math.abs(P.x-x)>25||!level(h!==undefined?-h:ground(x)))continue;
    return {x,s:refugeHere(id)?'Торговать':REFUGE_FOLK[id].name,run:()=>refugeHere(id)?refugeShop(id):refugeInvite(id)};
  }
  return null;
}
function refugeInvite(id) {
  const who=REFUGE_FOLK[id], T=G.taken, jail=id==='gudrun';
  const need=jail && !(T.rustKeys>0);
  const a=el('div','saga-actions');
  a.append(sagaBtn(jail?'Открыть камеру':'Позвать ко двору',need?null:()=>{
    if(jail)T.rustKeys--;
    T['house-'+id]=1;saveGame();snd('got');
    refugeShop(id,'Теперь '+who.name+' во Дворе углей.');
  },'main'),sagaBtn('Позже',sagaClose));
  sagaOpen('refuge-invite',[el('h2','',who.name),sagaNode('north-status',who.role),
    sagaNode('north-talk','«'+(id==='leiv'?'Я не вор. Окорок сам свалился в мешок. А дверь захлопнулась. Клянусь, я тут с прошлой зимы!':who.line)+'»'),
    sagaNode('north-clue',need?'Нужен железный ключ. За третьей камерой остался один. Если не найдёшь, послушай стену у стока.':'Во Дворе углей есть место у огня.'),a]);
}
function northCoin(n){G.embers=Math.max(0,G.embers+n);G.shown=G.embers;}
/* Даже пустой прилавок подсказывает, ради чего искать хозяина. */
const COURT_PROMISE={
  ferrier:'Паромщик отвезёт тебя к огням на берегах Топи и Хольма.',
  helga:'Хельга добавит глоток в твой рог и научит готовить мази у огня.',
  snorri:'Снорри торгует рудой и пополняет суму у огня. За каждым поверженным владыкой идёт его караван.',
  gudrun:'За каждую печать владыки Гудрун поднимет одну ступень без углей.',
  alvis:'Альвис закалит твоё оружие до +6 и научит сталь обжигать или леденить.',
  yorunn:'Йорунн снимает с павших лучшие доспехи. Даже латы цвергов найдёт.',
  dice:'Братья сыграют в кости на угли. Если кошель пуст, сойдёт и медовая лепёшка.',
  leiv:'За девяносто углей Лейв обещает исполнить любое желание. Странно, что сам он до сих пор сидит в норе.',
  raven:'Ворон меняет найденные дары на редкости. Среди них сапоги, что дают второй прыжок.'
};
function refugeShop(id,line='',step=0,page=0,weapon=BAG.arm,focus=''){
  const who=REFUGE_FOLK[id],t=G.taken,here=refugeHere(id),home=LAND.id==='refuge';
  const list=el('div','refuge-list'),intro=el('div','trade-intro'),shelves=el('div','trade-shelves');
  const top=el('div','refuge-top'),action=el('div','saga-actions');
  const wins=northStats(),labels={una:['Швы','Одежда'],snorri:home?['Прилавок','Караван']:null,helga:['Товары','Рецепты'],gudrun:['Руны','Посохи']}[id];
  const title=el('div','');
  title.append(el('h2','',who.name),sagaNode('north-status',who.role));
  top.append(courtPortrait(id,!!line),title);
  if(!here){
    action.append(sagaBtn('Назад',sagaClose,'main'),sagaBtn('Карта мира',()=>openAtlas(LAND.id)));
    sagaOpen('refuge-invite',[top,sagaNode('north-talk',COURT_PROMISE[id]),sagaNode('north-status',who.find),action]);
    return;
  }
  const paid=!!line&&!!focus;
  const wallet=el('div','refuge-wallet');
  const purse=(name,n)=>{const a=el('span','',name+' ');a.append(el('b','',n));wallet.append(a);};
  if(id!=='raven')purse('Угли',G.embers);
  if(id==='snorri'||id==='alvis')purse('Руда',northOre());
  if(id==='raven')purse('Дары',northRelics());
  if(id==='gudrun')purse('Печати',courtSeals());
  if(['una','helga','snorri'].includes(id))purse('Владыки',wins+' / '+SAGA_CHAPTERS.length);
  const redraw=(s,key)=>{refit();saveGame();refugeShop(id,s,list.scrollTop,page,weapon,key);};
  const item=(name,what,cost,fn,o={})=>{
    const ore=o.ore||0,relic=o.relic||0,key='row'+list.children.length;
    const locked=wins<(o.wins||0),need=[];
    if(G.embers<cost)need.push((cost-G.embers)+' уг.');
    if(northOre()<ore)need.push((ore-northOre())+' руды');
    if(northRelics()<relic)need.push((relic-northRelics())+(relic-northRelics()===1?' дара':' даров'));
    const able=fn&&!o.off&&!locked&&!need.length;
    const price=o.price||[cost?cost+' уг.':'',ore?ore+(ore===1?' руда':' руды'):'',relic?relic+(relic===1?' дар':' дара'):''].filter(Boolean).join('\n');
    const b=sagaBtn('',able?()=>{
      if(!b.isConnected||G.mode!=='saga'||G.embers<cost||northOre()<ore||northRelics()<relic)return;
      if(cost)northCoin(-cost);
      if(ore)t.ironOre=northOre()-ore;
      if(relic)t.offerings=northRelics()-relic;
      const out=fn();if(out===false)return;
      if(!o.silent)snd('pick');
      redraw(out||name+' · готово',key);
    }:null,'refuge-choice'+(o.hot&&able?' main':''));
    b.dataset.trade=key;
    const col=el('span',''),head=el('strong','',name),bill=el('b','',o.off||price);
    head.append(' ',bill);col.append(head);
    if(what)col.append(el('small','',what));
    if(o.detail)col.append(el('small','trade-stat',o.detail));
    if(locked)col.append(el('small','trade-lock','Победы над владыками · '+wins+' / '+o.wins));
    else if(!o.off&&need.length)col.append(el('small','trade-lock','Не хватает '+need.join(' и ')));
    if(o.art||o.icon)b.append(o.art||iconEl(o.icon));
    if(o.off&&!locked&&fn)b.classList.add('trade-owned');
    b.append(col);list.append(b);
  };
  const stock=(k,cost,o={})=>{
    const it=thing(k);if(!it)throw new Error('В лавке неизвестная вещь '+k);
    const good=!!GOODS[k],have=!good&&owns(k),canWear=have&&(ARMS[k]||wearOf(k)),on=have&&inUse(k);
    const detail=good?'В сумке '+BAG.goods[k]+' / 99':on?'':courtCompare(k);
    if(canWear){
      item(ARMS[k]?northPretty(k):it.name,it.what,0,()=>{
        if(ARMS[k]){wield(k);weapon=k;}else putOn(k);
        fresh.delete(k);snd('swap');return ARMS[k]?'В руке · '+northPretty(k):it.name+' · защита '+MOD.def+' · вес '+MOD.wt;
      },{icon:k,detail,silent:true,off:on?(ARMS[k]?'В руке':'Надето'):disarmed()?'Есть':'',price:ARMS[k]?'Взять':'Надеть'});
      return;
    }
    const off=good?(BAG.goods[k]>=99?'Запас полон':''):have?'Есть':'';
    item(it.name,it.what,cost,()=>{
      gain(k);
      return good?it.name+' · в сумке '+BAG.goods[k]:'Получено · '+it.name;
    },{icon:k,off,detail,silent:true,...o});
  };
  if(labels){
    const tabs=el('nav','trade-tabs chips');
    labels.forEach((s,i)=>{
      const b=sagaBtn(s,()=>refugeShop(id,'',0,i,weapon,'tab'+i));
      b.dataset.trade='tab'+i;b.setAttribute('aria-pressed',i===page);tabs.append(b);
    });
    shelves.append(tabs);
  }
  if(id==='alvis'||id==='gudrun'&&!page){
    const nav=el('nav','trade-weapon'),n=BAG.arms.length,active=weapon===BAG.arm;
    const flip=(d,s)=>{
      const b=sagaBtn(s,()=>refugeShop(id,'',0,page,BAG.arms[(BAG.arms.indexOf(weapon)+n+d)%n],'arm'+d));
      b.setAttribute('aria-label',d<0?'Предыдущее оружие':'Следующее оружие');b.dataset.trade='arm'+d;return b;
    };
    const middle=sagaBtn('',active||disarmed()?null:()=>{
      wield(weapon);snd('swap');redraw('В руке · '+northPretty(),'arm');
    });
    middle.dataset.trade='arm';
    middle.append(iconEl(weapon),el('span','',northPretty(weapon)),el('small','',active?'В руке':'Взять'));
    if(n>1)nav.append(flip(-1,'←'));
    nav.append(middle);
    if(n>1)nav.append(flip(1,'→'));
    shelves.append(nav);
  }
  shelves.append(list);
  let advice='';
  if(id==='una'){
    if(!page){
      advice='Один шов на всех плащах. Купленные нити можно менять даром.';
      courtThreadStock(item);list.append(courtSamples());
    }else{
      for(const [k,c] of [['cape:fur',420],['cape:sail',780],['cape:raven',1180],['cape:ash',1610],['head:wolf',740],['head:raven',950]]){
        const hide=k==='cape:fur'?'hide':k==='head:wolf'?'white':'',n=hide==='hide'?HIDES:1;
        if(!hide||owns(k)||BAG.stuff[hide]<n){stock(k,c);continue;}
        const it=thing(k);
        item(it.name,it.what,0,()=>{
          BAG.stuff[hide]-=n;gain(k);return it.name+' · Уна взяла только шкуры.';
        },{icon:k,detail:courtCompare(k),price:hide==='hide'?'3 шкуры':'Белая шкура',silent:true});
      }
    }
  }else if(id==='snorri'){
    const rare=REFUGE_RARE[LAND.id];
    const rarePrice=k=>ARMS[k]?1200:760;
    if(home&&page){
      advice='Повергни владыку, и Снорри привезёт местную редкость со скидкой 25%.';
      for(const k of SAGA_CHAPTERS){
        const gift=REFUGE_RARE[k];
        if(!gift||!G.won[k])continue;
        list.append(sagaNode('trade-source',northTitle(k)));stock(gift,rarePrice(gift)*.75);
      }
      for(const k of SAGA_CHAPTERS.filter(k=>!G.won[k]&&REFUGE_RARE[k]).slice(0,3)){
        const gift=REFUGE_RARE[k];
        list.append(sagaNode('trade-source',northTitle(k)));
        item(thing(gift).name,'Снорри привезёт после победы над владыкой.',0,null,{icon:gift,off:'В пути'});
      }
    }else{
      if(rare)stock(rare,rarePrice(rare),{hot:true});
      stock('firestaff',STAFF_PRICE.firestaff);
      if(LAND.id==='forest')stock('icestaff',STAFF_PRICE.icestaff);
      courtPotStock(item);
      item('Кусок руды','Хватит на одну закалку у Альвиса.',260,()=>{
        t.ironOre=northOre()+1;return 'Руда в сумке · '+northOre();
      },{art:courtOreIcon()});
      if(!rare)for(const [k,c] of [['hatchet',840],['great',1400],['shield:crossbow',1680]]){
        const imported=home&&SAGA_CHAPTERS.some(land=>G.won[land]&&REFUGE_RARE[land]===k);
        stock(k,imported?rarePrice(k)*.75:c);
      }
      for(const [k,c] of [['pot',50],['oil',70],['rime',90],['amber',120]])stock(k,c);
    }
  }else if(id==='helga'){
    if(page){
      advice='Один рецепт на выбор. У огня получишь одну порцию, если запас пуст. Смена изученных рецептов бесплатна.';
      courtFlaconStock(item);
    }else{
      const n=flaskMax();
      item('Ещё один глоток','Рог наполняется у огня.',650,()=>{
        t.extraHorn=1;growHorn();return 'Хельга расширила рог · глотки '+n+' → '+flaskMax();
      },{off:t.extraHorn||n>=HORN_LIMIT?'Есть':'',hot:true,icon:'horn',detail:'Глотки '+n+(!t.extraHorn&&n<HORN_LIMIT?' → '+(n+1):'')});
      item('Отвар из сосновых почек','Сразу залечит раны и снимет яд.',85,()=>{
        clearEl(P);P.hp=P.chip=maxHp();P.singe=0;return 'Здоровье '+maxHp()+'. В горле всё ещё горчит.';
      },{icon:'stew',off:P.hp>=maxHp()&&!P.singe&&!ELEMS.some(k=>elOn(P,k)>0||elOf(P,k)?.n>0)?'Здоров':''});
      for(const [k,c] of [['cake',20],['bile',80],['rime',65],['amber',100],['oil',55]])stock(k,c);
    }
  }else if(id==='alvis'){
    const k=weapon,v=northForge(k),base=REFUGE_PRICES[v]||0;
    const second=BAG.arms.some(q=>northForge(q)>v),price=second?rn(base*.75):base;
    const before=courtStrike(k),after=courtStrike(k,v+1),damage='Первый удар '+before+(base?' → '+after:'');
    advice='Купленные стихии меняются даром. Если в сумке есть оружие с лучшей закалкой, скидка 25%.';
    item(base?'Закалить до +'+(v+1):'Полная закалка',northPretty(k)+(second?' · скидка 25%':''),price,()=>{
      t['edge-'+k]=v+1;snd('clang');return northPretty(k)+' · '+damage;
    },{ore:1,icon:k,silent:true,detail:damage,hot:true,off:base?'':'Предел'});
    const seal=northBless(k);
    for(const [element,name,what] of [['fire','Огонь','Серия ударов поджигает врага. Жар прожигает паутину.'],
      ['ice','Мороз','Замедляет врага. Тяжёлый удар расколет лёд и усилит урон.'],
      ['','Чистая сталь','Снять стихию, сохранив закалку.']]){
      const free=!element||t['oath-'+element+'-'+k];
      item(name,what,free?0:450,()=>{
        if(seal)t['oath-'+seal+'-'+k]=1;
        if(element)t['oath-'+element+'-'+k]=1;
        t['oath-'+k]=element;snd('clang');return northPretty(k)+' · '+(element?'Стихия закреплена.':'Стихия снята.');
      },{ore:free?0:1,silent:true,art:element?courtElementIcon(element):iconEl(k),off:seal===element?'Выбрано':'',price:!element?'Снять':free?'Сменить':''});
    }
  }else if(id==='gudrun'&&page){
    advice='Все посохи бьют на расстоянии. Удерживай сильный удар, пока кольцо вокруг руны не замкнётся.';
    for(const k of ELEMENT_STAVES)stock(k,STAFF_PRICE[k]);
  }else if(id==='gudrun'){
    const k=weapon,A=ARTS[k],cost=rn((A?.cost??ART.cost)*100),trained=northMaster(k);
    const detail='Расход руны '+(trained?rn(cost*.8)+'%':cost+'% → '+rn(cost*.8)+'%');
    advice='Каждый поверженный владыка даёт печать. Она повышает ступень, а цена у очага остаётся прежней.';
    item('Отточить приём',A?'«'+A.name+'» · щит и сильный удар':ARMS[k].name,750,()=>{
      t['rune-'+k]=1;snd('level');return A.name+' · '+detail;
    },{icon:k,detail,hot:true,silent:true,off:trained?'Выучено':!A?'Нет приёма':''});
    const free=courtSeals();
    for(const [stat,s,a,b,what] of STATS){
      const statLine=stat==='str'?'Удар · '+ARMS[k].name+' '+courtStrike(k)+' → '+courtStrike(k,northForge(k),true):
        what[0].toUpperCase()+what.slice(1)+' '+a()+' → '+b();
      item('Руна · '+s,statLine,0,()=>{
        t.bossRunes=(t.bossRunes||0)+1;t.sealLevels=(t.sealLevels||0)+1;
        G.lv[stat]++;
        if(stat==='hp')P.hp=P.chip=Math.min(P.hp+16,maxHp());
        if(stat==='st')P.st=Math.min(P.st+10,maxSt());
        snd('level');return s+' · '+statLine;
      },{off:free<=0?'Нет печатей':'',price:'1 печать',silent:true,art:runeTile(stat)});
    }
  }else if(id==='yorunn'){
    item('Семь пустых могил',t['house-tumi']?'Туми вернулся. Теперь у нас есть свой звонарь.':'Кого ищет Йорунн в Ладейном склепе?',0,()=>{
      const q=GRAVES.stones.find(a=>!t[a.key]);
      if(q){
        northMark('shipcrypt',q.x,q.h,q.name);
        return (q.i===6?'У седьмого ни одной кости. Ключ носит Складень.':'Сбей череп, и огонь найдёт дорогу к ладье.')+' Ищи имя «'+q.name+'».';
      }
      return 'А на пустой плите я выбью имя того, кто вытащил их из-под земли. Шучу, живи пока.';
    },{price:'Разговор'});
    for(const [k,c] of [['head:spect',480],['body:lamel',850],['feet:iron',580],['body:plate',1360],['head:great',1300],['body:bear',1700],['shield:tower',1160]])stock(k,c);
  }else if(id==='raven'){
    for(const [k,n] of [['shield:ember',1],['feet:falcon',1],['feet:ice',1],['head:crown',2],['spine',2]])stock(k,0,{relic:n});
  }else if(id==='leiv'){
    const n=t.lies||0;
    if(n<3)item(['Ключ от всех дверей','Кошель ярла','Последнее желание'][n],['Сойдёт за любой ключ.','Набит до самого дна.','Сбудется, как только встанет солнце.'][n],30,()=>{
      t.lies=n+1;return ['В руке осталась кривая ветка.','Мокрый мох. Лейв даже не прячет улыбки.','Солнце здесь не всходит. Лейв отводит глаза.'][n];
    });
    else if(!t.forgive)item('Простить Лейва','«Больше негде греться. Не гони».',0,()=>{t.forgive=1;northCoin(90);return 'Лейв вернул все угли и открыл настоящий сундук.';},{price:'Простить'});
    else for(const [k,c] of [['spine',950],['roses',800],['feet:falcon',470],['draupnir',1150],['shield:ember',840]])stock(k,c);
  }else if(id==='ferrier'){
    for(const [place,n] of [['delta',0],['bog',65],['holm',105],['holm2',120],['ford',120]]){
      const lock=northLock(place);
      // На двух причалах слева от костра стоит караван.
      const offset={delta:SEAT,bog:-27,holm:-99,holm2:SEAT,ford:-SEAT}[place];
      item(northTitle(place),lock||'Лодка довезёт к первому огню.',n,()=>{
        saveGame();northEntry(place,northFires(place)[0].x+offset);return false;
      },{off:lock?'Закрыто':'',price:n?'':'Плыть'});
    }
  }else if(id==='dice'){
    for(const n of [30,100,300])item('Игра до двенадцати','Две кости. Ещё одну можно бросить после. Выигрыш вдвое больше ставки.',n,()=>{
      refugeDice(n);return false;
    });
    item('На медовую лепёшку','Победишь — получишь два горшка смолы.',0,()=>{spend('cake');refugeDice('cake');return false;},{off:BAG.goods.cake?'':'Нет лепёшки',icon:'cake',price:'1 шт.'});
  }
  action.append(sagaBtn('Назад',sagaClose,'main'),sagaBtn(home?'Карта мира':'Двор углей',()=>openAtlas(home?LAND.id:'refuge')));
  const gossip=home&&id==='una'&&!t.courtHatch?'Пристань скрипит, когда никого нет. Под ящиком, что у самого камня. Сходи послушай.':
    id==='yorunn'&&t['house-tumi']?'Всё ворчит, что медь нынче с примесью. Но колокол у него поёт.':
    id==='helga'&&t['tale-refuge']?'Дашь коту морошку — он тебе всю жизнь будет носить медяки. Врет, конечно.':
    id==='gudrun'&&t.shieldSong?'Мёд, уголь, море. Сперва медь, потом железо. Ты и сам уже понял.':
    id==='leiv'&&t.forgive?'Один раз меня простили. Нет, второй раз не буду проверять.':who.line;
  const say=sagaNode('north-talk',line||'«'+gossip+'»');say.setAttribute('aria-live','polite');
  if(paid)say.classList.add('trade-reply');
  intro.append(top,say,wallet);
  if(advice)intro.append(sagaNode('trade-advice',advice));
  sagaOpen('refuge-card',[intro,shelves,action]);
  const box=$('saga-box');box.classList.add('trade');
  list.scrollTop=step;
  if(focus&&!V.touch&&canFocus()){
    const last=box.querySelector('[data-trade="'+focus+'"]');
    if(last&&!last.disabled)last.focus({preventScroll:true});
  }
}
function refugeDice(bet){
  const cast=()=>1+(Math.random()*6|0), p=[cast(),cast()], o=[cast(),cast()];
  const sum=a=>a.reduce((x,y)=>x+y,0);saveGame();
  function draw(done){
    const dice=(s,a)=>{
      const row=el('div','dice-hand');row.append(el('span','',s));
      for(const n of a){
        const c=paper(17,17),d=c.getContext('2d');d.fillStyle='#443125';d.fillRect(0,0,17,17);d.fillStyle='#d5bc8e';d.fillRect(1,1,15,14);
        d.fillStyle='#38211d';
        const dots=[[4,4],[12,12],[12,4],[4,12],[4,8],[12,8]];
        for(const [x,y] of [...(n%2?[[8,8]]:[]),...dots.slice(0,n-n%2)])d.fillRect(x-1,y-1,3,3);
        row.append(c);
      }
      row.append(el('b','',sum(a)));return row;
    };
    const a=el('div','saga-actions');let msg='Ближе к двенадцати. Перебор — проигрыш.';
    if(!done){
      a.append(sagaBtn('Ещё одну',()=>{p.push(cast());draw(true);}),sagaBtn('Хватит',()=>draw(true),'main'));
    }else{
      if(sum(o)<8)o.push(cast());
      const yours=sum(p),their=sum(o),win=yours<=12&&(their>12||yours>their),drawn=yours<=12&&yours===their;
      if(LAND.id==='refuge')northR().diceResult=drawn?null:{at:G.ft,win};
      msg=win?'Победа · Гуннары платят':drawn?'Ничья · ставка вернулась':'Ставка у Гуннаров';
      if(win||drawn){
        if(bet==='cake')gain(win?'pot':'cake',win?2:1);
        else northCoin(bet*(win?2:1));
        if(win&&!owns('die'))gain('die');
        saveGame();snd('got');
      }
      a.append(sagaBtn('К столу',()=>refugeShop('dice'),'main'),sagaBtn('Уйти',sagaClose));
    }
    sagaOpen('refuge-dice',[el('h2','','Кости'),dice('Ты',p),dice('Гуннары',o),sagaNode('north-status',msg),a]);
  }
  draw(false);
}
/* В дороге слышно колокольчик раньше, чем видно козу. */
function refugeChime(){
  if(!refugeHere('snorri')||G.fall||G.inBoss||!refugeCaravan(LAND.id))return;
  const x=refugeVisitors().find(([k])=>k==='snorri')?.[1];
  if(x!=null&&Math.abs(P.x-x)<195&&(G.ft-(LAND.goatSong??-12)>6.5||LAND.goatSong>G.ft)){
    LAND.goatSong=G.ft;snd('glint',x,.37);
  }
}
for(const [k,s] of [['feet:ice','Башмаки от ворона не скользят и держат тепло.'],['feet:falcon','Обменяй у ворона на находку.'],['shield:ember','Ворону нравятся вещи из земли.']]){
  const [slot,key]=k.split(':');if(!RACK[slot].includes(key))RACK[slot].push(key);
  HOWTO[k]=s;
}
PERK['feet:ice']={warm:1};PERK['feet:falcon']={leap:.10,run:.12};PERK['shield:ember']={fire:-.35,thorn:8};


/* Воск помнит дорогу к потерянным углям. Переносится одна и та же
   кучка: старой метки в чужой земле после обряда уже нет. */
const CANDLE_SEAT=1039,LEIV_BOX=1819;
function ranveigMeet(words=''){
  const t=G.taken,world=LAND.id==='refuge',lost=G.stain,lead=Object.keys(NORTH_TALES)
    .find(id=>northKnown(id)&&!northTaleDone(id));
  const line=world?'Живой идёт к огню. Мёртвый идёт на запах воска. С чьей стороны тебя сегодня ждать?':
    'Двадцать лет лью свечи для тех, кто не вернулся. Сегодня впервые услышала троих. Который из щитов пел твоим голосом?';
  const actions=el('div','saga-actions');
  const content=[el('h2','','Ранвейг'),sagaNode('north-status','Свечница'),sagaNode('north-talk',words||'«'+line+'»')];
  if(!world){
    if(!t.oldKeeper)content.push(sagaNode('north-clue','Пока ключник ходит у стены, свечница боится выйти из подклета.'));
    actions.append(sagaBtn('Проводить к огню',t.oldKeeper?()=>{
      t['house-ranveig']=1;t.offerings=northRelics()+1;snd('got');saveGame();sagaClose();
      northTell('Ранвейг оставила восковой дар. Ищи её на левой скамье у Большого очага.',7);
    }:null,'main'));
  }else{
    if(lost?.n)content.push(sagaNode('north-clue','В земле «'+northTitle(lost.land)+'» осталось углей — '+lost.n+'. Для обряда нужен один дар.'));
    if(lost?.n)content.push(sagaBtn('Зажечь поминальную свечу',northRelics()?()=>{
      if(G.stain!==lost||!northRelics())return;
      t.offerings--;northCoin(lost.n);G.stain=null;t.candlesBurnt=(t.candlesBurnt||0)+1;
      snd('heal');saveGame();ranveigMeet('Угли вернулись в сумку. Сколько там было? Я насчитала '+lost.n+'.');
    }:null,'main'));
    if(lead)content.push(sagaBtn('Спросить про забытый огонь',()=>{
      t['track-'+lead]=1;
      const [x,h,,name,,clue]=NORTH_TALES[lead];northMark(lead,x,h,name);
      ranveigMeet('«'+northTitle(lead)+'». '+clue+' Я оставила знак на карте.');
    }));
    if(t.candlesBurnt)content.push(sagaNode('north-status','Сгорело свечей · '+t.candlesBurnt));
    actions.append(sagaBtn('Карта мира',()=>openAtlas(northPin()?.id||'refuge')));
  }
  actions.append(sagaBtn(world?'Отойти':'Оставить свечу',sagaClose,world?'main':''));
  sagaOpen('refuge-invite',[...content,actions]);
}
function courtBroke(p){
  const t=G.taken,s=northR();
  if(p.once==='courtHatch'){
    t.courtHatch=1;s.hatchT=.72;saveGame();
    snd('creak',p.x);FX.ring(p.x,-7,26,'#78cfdc',.48);
    northTell('Под ящиком обнаружился люк. Из щелей тянет солью и воском.',6);
    return;
  }
  if(p.k==='dummy'){
    if(!t.courtDrill){northCoin(72);t.courtDrill=1;saveGame();northWhisper(p.x,'72 угля');}
    northTell('В соломе лежит записка. «Кто одолел меня, ступай к братьям на арену».');return;
  }
  if(s.legendT>0||s.time-(s.lastBreak??-10)<6.5)return;
  s.lastBreak=s.time;
  const [folk,words]=p.x<340?['ferrier','Сначала ящики, потом моя лодка?']:
    p.x<505?['helga','А сушить ягоды где будем?']:
    p.x<747?['una','Меч хороший. Теперь кувшин зашей.']:
    p.x<1000?['gudrun','В осколках виднее, кто ты.']:
    p.x<1410?['alvis','Я только наточил!']:
    p.x<1710?['dice','Ровно шесть щепок. Удвоим ставку?']:
    p.x<1890?['leiv','О, мой кошелёк… то есть твой.']:['raven','Ещё! Блестит!'];
  if(refugeHere(folk))courtSpeaker(s,folk,words,3.3);
}
const COURT_MALLET={period:1.86,hit:1.26,offset:24};
function courtMalletTime(t){
  const {period,hit}=COURT_MALLET,phase=t%period,beat=Math.floor((t-hit)/period);
  return {phase,beat,fall:t-hit-beat*period};
}
function courtStep(dt){
  fireWax.step(dt);
  const s=northR(),T=G.taken;
  courtSpeakStep(s,dt);courtBellsStep(s,dt);courtBirdStep(s,dt);
  if(s.hatchT>0)s.hatchT=Math.max(0,s.hatchT-dt);
  if(!T.courtHatch&&Math.abs(P.x-283)<87){
    const t=Math.floor(s.time/6);
    if(t!==s.knock){s.knock=t;snd('knock',283,.56);s.tapT=.72;}
    if(s.tapT>0){
      const old=s.tapT;s.tapT-=dt;
      if(old>.49&&s.tapT<=.49||old>.14&&s.tapT<=.14)snd('knock',283,.48);
    }
    if(!s.hinted&&!G.banner&&s.legendT<=0&&Math.abs(P.vx)<13){
      s.hinted=1;northTell('Три тихих стука под мостками. Доски у ящика дрожат.',4);
    }
  }
  if(refugeHere('alvis')){
    const x=REFUGE_FOLK.alvis.x-COURT_MALLET.offset;
    const {beat,phase}=courtMalletTime(G.ft);
    /* У наковальни гость. Альвис кладёт молот, не бьёт рядом с головой
       и возобновляет работу только со следующего полного замаха. */
    const near=Math.abs(P.x-x)<43 && Math.abs(P.y-ground(x))<51;
    const m=s.mallet??={beat,wait:near,rest:near?1:0};
    if(near||phase<=.16||phase>COURT_MALLET.hit+.21)m.wait=near;
    m.rest=clamp(m.rest+dt*(m.wait?6:-5),0,1);
    if(beat!==m.beat){
      m.beat=beat;
      if(!m.rest){
        m.flash=beat;
        if(Math.abs(P.x-x)<245)snd('clang',x,.38);
      }
    }
  }
  if(refugeHere('ranveig')&&P.state==='rest'&&s.lastFireSong!==G.rests){
    s.lastFireSong=G.rests;
    for(let i=0;i<3;i++)later(.17*i,()=>{if(LAND.id==='refuge')snd(['gem1','gem2','glint'][i],1039,.23);});
  }
}
function courtDeck(X,Y,w){
  courtFleet(X,Y,w);
  const s=northR(),x=X(283),y=Y(ground(283)),opened=G.taken.courtHatch;
  if(x>=-22&&x<w+22){
    if(opened){
      northPixel(x-14,y,29,6,'#0a1116');
      northPixel(x-11,y+3,23,1,'#276a70');
      g.save();g.translate(x-14,y+3);g.rotate(-1.64*smooth(1-(s.hatchT||0)/.72));
      g.drawImage(lidArt(),0,-4);g.restore();
    }
    const a=opened?1:s.tapT>0?.68:.15;
    for(let i=0;i<4;i++){
      const u=(G.t*.54+i*.25)%1,dx=Math.sin(i*18+u*7)*4;
      g.globalAlpha=a*(1-u);northPixel(x+dx+9-i*6,y-31*u+3,1,2,'#acfff6');
    }
    g.globalAlpha=1;
    addLight(283,-3,39,'#95e4e6',.72*a,.17);
  }
}
LANDS.refuge.broke=courtBroke;
LANDS.refuge.atEase=()=>true;
