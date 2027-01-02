'use strict';
/* Дороги северного круга. Координаты в клетках, от входа к воротам.
   Нумерацию старых очагов не меняем: на неё ссылаются записи версий 15–17. */
const NORTH = {
  refuge: { name:'Двор углей', sub:'Стоянка на Старом тракте', w:2200, tier:0, home:'road',
    hills:[[0,0],[540,0],[670,8],[900,8],[990,3],[1220,3],[1370,12],[1840,12],[1980,4],[2200,4]],
    fires:[[1090,'Большой очаг']], parts:[[0,'Переправа'],[475,'Шатёр Уны'],[820,'Большой очаг'],[1240,'Мехи Альвиса'],[1520,'Двор братьев'],[1860,'Вороний торг']] },
  ring: { name:'Круг поединков', sub:'Медь хранит каждый удар', w:1080, tier:1, home:'refuge',
    hills:[[0,8],[246,8],[278,0],[1080,0]], fires:[[144,'Камень бойцов']],
    art:'',ladders:[[1030,0,-144]],chests:[[541,'embers',-144,467]],
    parts:[[0,'У рога'],[270,'Медный круг'],[980,'Под трибунами']] },
  inn: {name:'Три ворона', sub:'Старый тракт · за постоялым двором', tier:1, home:'road', w:7380,
    fires:[[242,'Крыльцо корчмы'],[2720,'Сломанная ось'],[4880,'Палатка дружины'],[7130,'Курган знаменосца']],
    hills:[[0,0],[930,0],[1300,30],[1610,18],[1862,-8],[1940,-8],[2130,-24],[2920,-24],[3102,6],[3185,6],[3730,32],[4320,12],[5040,12],[5340,-14],[6000,-14],[6380,8],[7150,22],[7380,22]],
    art:'inn:525 gate:1740 camp:3506 gate:3740 camp:4277 camp:4707 swords:5579 swords:5993 swords:6401 swords:6742 shrine:7000',
    parts:[[0,'У корчмы'],[380,'Три ворона'],[1390,'Грохочущий распадок'],[3280,'Осадный лагерь'],[5160,'Тысяча мечей'],[6620,'Курган знаменосца']],
    gaps:[[1880,1926],[2340,2396],[3120,3172],[4540,4590],[5360,5408]], decks:[[660,838,63],[1950,2094,36],[3410,3660,76],[3820,3980,89],[6200,6350,63]],
    ladders:[[694,63],[3442,76],[3850,89],[6222,63]], chests:[[778,'pot',63,4],[2816,'cape:fur'],[3594,'embers',76,420],[5850,'oil',0,4],[6800,'roses']],
    folk:[['snorri',2964]], prizes:[[1310,'ore'],[4831,'shard1'],[6550,'ore']] },
  harvest: {name:'Золотое жнивьё', sub:'Там, где полдень не кончается', tier:1, w:6330, lord:'noon', home:'refuge',
    fires:[[164,'Снопы у перепутья'],[1950,'Колесо мельника'],[3780,'У межи'],[5470,'Чёрное солнце']],
    hills:[[0,4],[530,4],[920,24],[1360,0],[1560,0],[1980,24],[2516,6],[2614,6],[2930,-8],[3320,-8],[3770,24],[4188,12],[4290,12],[4820,0],[5490,12],[6330,12]],
    parts:[[0,'Перепутье'],[870,'Мельница без хозяина'],[1710,'Волчья межа'],[2670,'Колодец жниц'],[3640,'Поющие косцы'],[4450,'Горелая стерня'],[5440,'Полдень']],
    art:'mill:1370 well:3040 shrine:5360',
    gaps:[[2550,2592],[4210,4266]], decks:[[520,636,40],[1220,1462,75],[1652,1744,58],[2760,2960,49],[4430,4560,51]],
    ladders:[[1256,75],[2784,49]], chests:[[601,'cake',40,3],[1428,'staff',75],[2866,'amber',49,2],[4812,'rime',0,3]],
    folk:[['snorri',1510]], prizes:[[1066,'ore'],[2009,'shard2'],[3450,'ore'],[5290,'ore']] },
  barrows: {name:'Погост', sub:'Земля, что не отдала мёртвых', tier:2, w:5860, lord:'ferryman', home:'harvest',
    fires:[[185,'Колодки звонаря'],[1750,'Старый склеп'],[3430,'Звонница'],[4950,'Костяной причал']],
    hills:[[0,0],[680,16],[966,16],[1320,-22],[1620,-22],[1830,-10],[2070,-10],[2610,32],[3010,24],[3240,9],[3480,9],[3880,-7],[4280,-7],[4630,18],[4780,8],[4900,8],[5060,0],[5860,0]],
    art:'bell:830 crypt:1420 crypt:2000 bell:3320 crypt:3980 bell:4850',
    parts:[[0,'Могильная ограда'],[1010,'Семь пустых могил'],[1920,'Склеп младших'],[2790,'Звонница'],[3600,'Складень'],[4550,'Сухая пристань']],
    decks:[[888,1010,76],[1511,1668,53],[1790,1907,80],[3034,3240,98],[4057,4156,51]], ladders:[[912,76],[1536,53],[1888,80],[3190,98],[4082,51]],
    chests:[[946,'pot',76,4],[1630,'head:spect',53],[1822,'embers',80,240],[3100,'shield:moon',98]],
    folk:[['yorunn',1064]], prizes:[[613,'ore'],[2668,'ore'],[4385,'relic']] },
  wild: {name:'Волчий час', sub:'Север Чёрного бора', w:6320, tier:2, home:'forest',
    fires:[[184,'Смоляная чаша'],[2090,'Верхний дозор'],[3910,'След на золе'],[5980,'Медвежья сосна']],
    hills:[[0,0],[361,0],[613,25],[1208,25],[1224,23],[2220,23],[2350,8],[2550,8],[2810,34],[2950,44],[3195,28],[3690,28],[3910,12],[4370,12],[4470,6],[4900,6],[5100,26],[5670,26],[5720,16],[6320,16]],
    parts:[[0,'Смоляная тропа'],[780,'Сторожевые сосны'],[2100,'Дозор на ветру'],[3060,'Горелая поляна'],[4310,'Логово белых волков'],[5530,'Пряди на коре']],
    art:'pine:482 ropes:1011 pine:1418 ropes:1712 hut:2168 pine:2344 fire:3310 fire:3630 pine:4410 pine:4714 pine:5380 ropes:6000',
    gaps:[[1533,1574],[1823,1866],[3510,3560],[4610,4664]], decks:[[822,1200,99],[1224,1533,115],[1574,1823,102],[1866,2068,92],[2390,2540,60],[4126,4370,104],[5480,5678,84],[5720,5939,81]],
    ladders:[[846,99],[1412,115],[1960,92],[2411,60],[4150,104],[5559,84],[5833,81]],chests:[[1130,'rime',99,3],[1666,'body:scout',102],[2460,'cake',60,3],[5599,'embers',84,380]],
    prizes:[[1480,'ore',115],[3100,'ore'],[462,'relic'],[5765,'ore',81]] },
  web: {name:'Паучий лог', sub:'Не задевай красную нить', tier:3,w:4460,home:'wild',lord:'spinner',
    fires:[[170,'Пень у входа'],[1710,'Пустой кокон'],[3560,'Под веретеном']],
    hills:[[0,0],[510,0],[720,-18],[1750,-18],[2050,15],[2470,15],[2730,-16],[3270,-16],[3560,0],[4460,0]],
    art:'pine:377 web:578 cocoon:1010 web:1210 shrine:1912 cocoon:2356 web:2674 cocoon:3100 hut:3520 web:4060',
    parts:[[0,'Клейкая опушка'],[670,'Белые люльки'],[1560,'Колодец норн'],[2480,'Кукольный балаган'],[3430,'Чёрный станок']],
    gaps:[[1100,1152],[2408,2446]], decks:[[622,1100,59],[1152,1580,58],[806,1410,126],[2050,2408,84],[2446,2895,82],[2210,2640,151],[2934,3260,64],[1424,1680,130],[1826,2082,134],[1695,1800,113],[2656,2910,156],[2924,3180,153]],
    ladders:[[670,59],[880,126,59],[1418,58],[2090,84],[2312,151,84],[2608,151,82],[2790,82],[3190,64],[1267,126,58],[1541,130,58],[1756,113],[1850,134],[2724,156,82],[3045,153,64],[2963,64]],
    chests:[[1340,'bile',126,4],[2260,'cape:ash',151],[2544,'oil',82,3],[1630,'embers',130,294],[2984,'amber',153,2]],prizes:[[1010,'captive',126],[1482,'ore',58],[2356,'captive',151],[3100,'captive',64]] },
  bone: {name:'Нижний неф', sub:'Усыпальница · нижние три яруса', tier:3,home:'tomb',w:2220,deep:true,
    fires:[[182,'Чаша гробовщика'],[585,'Остров последнего света'],[1770,'Сход щитов']],
    hills:[[0,0],[2220,0]],parts:[[0,'Костница'],[773,'Затопленный неф'],[1044,'Зал тысячи щитов']],
    chests:[[789,'rime',526,3],[1109,'shield:tower',335],[1333,'embers',22,620]],
    prizes:[[534,'ore',526],[1241,'relic',318],[2066,'ore',22]] },
  prison: {name:'Казематы',sub:'Вода считает вдохи',tier:3,home:'bone',w:2600,lord:'jailer',deep:true,
    fires:[[181,'Бойница'],[480,'Сторожевая печь'],[1730,'Дверь Тюремщика']],
    hills:[[0,18],[2600,18]],parts:[[36,'Бойница']],
    folk:[['gudrun',1703,344]],chests:[[976,'cake',871,3],[814,'embers',602,490],[254,'amber',18,3]],
    prizes:[[646,'key',808],[1122,'prisoner',808],[1555,'key',544],[985,'prisoner',544],[311,'key',282],[1062,'prisoner',282],[1217,'key',282],[374,'ore',18]] },
  mine2: {name:'Хрустальный разлом',sub:'Рудник · нижние три яруса',tier:3,home:'mine',w:2960,deep:true,
    fires:[[182,'Дожигающая печь'],[2668,'Пункт откатки'],[2458,'Штольня пауков']],
    hills:[[0,0],[2960,0]],parts:[[0,'Хрустальный разлом']],
    chests:[[1638,'embers',843,500],[1298,'bile',299,3],[1406,'body:plate',156]],folk:[['alvis',2443,715]],
    prizes:[[573,'ore',715],[1263,'ore',780],[1999,'ore',780],[1958,'ore',843],[771,'ore',299],[2246,'ore',40]] },
  burrow: {name:'Тролльи норы',sub:'Стол накрыт на троих',tier:4,w:3780,lord:'cook',home:'mine2',deep:true,
    fires:[[148,'Крысиная нора'],[1420,'Коптильня'],[2910,'Край котла']],
    hills:[[0,18],[3780,18]],parts:[[0,'Под скатертью'],[1420,'Коптильня'],[3090,'Очаг великанов']],
    chests:[[682,'cake',690,4],[856,'rime',384,2],[1826,'bile',80,3]],
    folk:[['leiv',2641,320]],prizes:[[2154,'relic',691],[2347,'ore',18]] },
  delta: {name:'Лестница мхов',sub:'Из бора к затопленным домам',tier:2,home:'forest',w:3660,
    hills:[[0,103],[294,103],[424,48],[545,48],[661,18],[835,18],[884,-9],[1048,-9],[1080,18],[1150,18],[1190,-9],
      [1456,-9],[1496,24],[1572,24],[1620,-9],[1966,-9],[2010,16],[2094,16],[2142,-9],[2182,12],[2330,12],
      [2380,-9],[2480,-9],[2512,10],[2636,10],[2680,3],[2969,3],[2998,12],[3068,12],[3120,3],[3275,3],
      [3300,14],[3390,14],[3430,-9],[3500,-9],[3546,16],[3660,16]],
    fires:[[218,'Первая ступень'],[1530,'Плавучая деревня'],[3340,'Последняя лодка']],
    parts:[[0,'Ручей под корнями'],[638,'Последний водопад'],[1030,'Плавучая деревня'],[2130,'Роща щитов'],[2894,'Огни сейдкон']],
    decks:[[450,557,83],[1104,1348,76],[2202,2312,52],[2337,2477,91],[2508,2563,52],[2586,2660,86]],
    ladders:[[1124,76,18],[2272,52,12],[2534,52,10]],
    folk:[['ferrier',2050],['helga',1592,24]],chests:[[1280,'cape:sail',76],[2620,'bile',86,3]],
    prizes:[[504,'ore',83],[2427,'relic',91],[3485,'ore',16]] },
  holm2: {name:'Прилив Хольма',sub:'Пепел и соль',tier:3,home:'holm',w:2200,
    hills:[[0,11],[247,11],[299,18],[345,15],[405,8],[695,8],[1100,8],[1180,8],[1238,2],[1454,2],[1518,10],[2056,10],[2113,17],[2200,17]],
    fires:[[222,'Старый пирс'],[1316,'Рыбацкий сарай']],
    parts:[[0,'Причал'],[403,'Под крышей Гуннаров'],[676,'Кровли солеваров'],[1220,'Рыбацкий сарай'],[1650,'Последний кормчий']],
    decks:[[416,634,98],[663,784,104],[800,920,116],[946,1054,99],[1079,1171,82],[1355,1466,87]],
    ladders:[[442,98],[1154,82],[1458,87]],
    folk:[['dice',550]],prizes:[[873,'ore',116],[1239,'relic']],chests:[[717,'amber',104,3]] },
  ford: {name:'Битва на броде',sub:'За спиной — наш дом',tier:4,home:'prison',w:1480,lord:'siege',
    fires:[[138,'Стяг дружины'],[695,'Обгорелый щит']], hills:[[0,14],[225,14],[305,5],[374,-5],[456,-8],[548,-10],[624,-6],[680,6],[739,6],[795,0],[1480,0]],
    art:'',parts:[[0,'Сбор ополчения'],[280,'Линия щитов'],[846,'Башня великана']] },
  pass: {name:'Белый перевал',sub:'Слушай, как поёт тетива',tier:4,w:6920,lord:'skadi',home:'ford',
    hills:[[0,9],[352,9],[505,31],[724,31],[882,16],[1000,18],[1170,35],[1358,35],[1520,12],[1620,8],
      [1824,-12],[2115,-12],[2355,28],[2460,28],[2650,6],[2845,6],[2940,-10],[3106,-10],[3240,12],
      [3360,12],[3492,49],[3660,49],[4010,5],[4090,5],[4350,-24],[4470,-24],[4677,1],[4790,1],
      [4950,22],[5320,22],[5450,4],[5540,4],[5660,33],[5780,33],[5998,14],[6920,14]],
    fires:[[159,'Дозор у сосен'],[1940,'Тёплый ключ'],[3560,'Укрытие в скале'],[5070,'Пасть лавины'],[6050,'След охотницы']],
    parts:[[0,'Полоса сосен'],[875,'Волчий гребень'],[1830,'Тёплый ключ'],[2600,'Синий лёд'],[3650,'Лавинная лощина'],[5100,'Вороний двор'],[6000,'Угодья Скади']],
    gaps:[[1260,1318],[2776,2820],[3015,3070],[3278,3322],[4032,4070],[4712,4750],[5468,5518]],
    decks:[[526,708,113],[2350,2614,99],[5600,5774,116]],ladders:[[635,113],[2424,99],[5647,116]],
    folk:[['raven',5220]],prizes:[[788,'ore'],[2071,'ore'],[2580,'shard3',99],[5543,'ore']],chests:[[561,'rime',113,3],[5740,'head:wolf',116]] },
  twins: {name:'Двор солнца и луны',sub:'Вместе до заката',tier:5,w:1310,lord:'sol',home:'pass',
    fires:[[222,'Грань света']],hills:[[0,0],[1310,0]],art:'shrine:288 statue:655 statue:1086',parts:[[0,'Солнечные часы'],[506,'Вечные сумерки']] },
  isles: {name:'Осколки неба',sub:'Внизу — только облака',tier:3,home:'refuge',w:2940,
    fires:[[175,'Гнездо стрижей'],[1320,'Одинокая сосна'],[2544,'Висячий колокол']],
    hills:[[0,2],[235,2],[305,5],[350,11],[484,11],[535,18],[660,18],[713,27],[764,27],[819,35],[928,35],
      [980,29],[1126,29],[1181,20],[1235,20],[1285,12],[1410,12],[1461,16],[1515,21],[1665,21],
      [1719,12],[1868,12],[1923,5],[2130,5],[2185,12],[2237,12],[2291,20],[2336,20],[2389,29],[2485,29],[2540,36],[2668,36],[2724,28],[2940,28]],
    gaps:[[305,350],[484,535],[660,713],[764,819],[928,980],[1126,1181],[1235,1285],[1461,1515],
      [1665,1719],[1868,1923],[2130,2185],[2237,2291],[2336,2389],[2668,2724]],
    art:'pine:1371 bell:1056 pine:1821 bell:2620',
    parts:[[0,'Гнездо стрижей'],[525,'Каменные зубья'],[970,'Западный причал'],[1265,'Одинокая сосна'],[1890,'Разбитая ладья'],[2430,'Висячий колокол']],
    decks:[[1551,1850,294]],
    chests:[[1570,'rime',0,3],[2790,'embers',0,640],[1753,'amber',294,4]],prizes:[[398,'ore'],[1768,'ore'],[2406,'relic']] },
  storm: {name:'Гнездо змея',sub:'Гром кличет по имени',tier:5,w:3370,lord:'thunder',home:'isles',
    fires:[[135,'Грозовой утёс'],[1500,'Поляна громоотводов'],[2440,'Перед тучей']],
    hills:[[0,18],[476,18],[620,0],[905,0],[1360,24],[1720,24],[2110,0],[3370,0]],
    art:'rod:440 rib:760 rod:1040 dragon:1330 rod:1670 rib:1880 rod:2210 dragon:2810',
    parts:[[0,'Грозовой утёс'],[670,'Поле разрядов'],[1510,'Мачты змея'],[2140,'Око бури'],[2620,'Чёрная туча']],
    decks:[[1128,1428,98]],ladders:[[1158,98]],
    gaps:[[815,864],[1840,1890]],chests:[[1270,'amber',0,3],[1213,'rime',98,4]],prizes:[[2100,'ore']] },
  forge: {name:'Горнило',sub:'Где сталь течёт водой',tier:5,w:3670,lord:'surt',home:'storm',
    fires:[[144,'Кромка льда'],[1600,'Отводной канал'],[2784,'Наковальня Сурта']],
    hills:[[0,12],[421,12],[605,0],[922,0],[1092,18],[1210,18],[1274,28],[1450,28],[1555,14],
      [1708,14],[1802,0],[1960,0],[2080,-26],[2295,-26],[2372,-8],[2540,-8],[2660,0],[3670,0]],
    art:'anvil:538 kiln:1172 gears:1622 kiln:2161 anvil:2875',
    decks:[[1460,1718,112]],ladders:[[1500,112]],
    parts:[[0,'Холодные врата'],[630,'Река шлака'],[1620,'Литейный желоб'],[2310,'Плавильня'],[2950,'Последний горн']],
    gaps:[[730,834],[1280,1390],[1824,1920],[2390,2496]],chests:[[297,'winter'],[2130,'rime',0,4]],prizes:[[1033,'ore'],[2730,'ore']] },
  throne: {name:'Чертог',sub:'Последняя ночь',tier:6,w:3020,lord:'lordking',home:'forge',
    fires:[[116,'Холодная зола'],[2070,'Место у трона']],hills:[[0,0],[3020,0]],
    art:'',ladders:[[1283,0,-148]],
    parts:[[0,'Кровля города'],[280,'Скамьи павших'],[861,'Пустая чаша'],[1663,'Клятва стражи'],[2208,'Рунный престол']],
    chests:[[1062,'embers',0,1200],[1870,'cake',0,5],[1488,'rime',-148,3]],prizes:[[684,'relic']] }
};


const SAGA_TITLES = { noon:'Полудница', ferryman:'Мертвовод', spinner:'Пряха', jailer:'Тюремщик', siege:'Осадный великан', cook:'Повариха', skadi:'Скади', sol:'Соль и Мани', mani:'Мани', thunder:'Хлоррити', surt:'Сурт', lordking:'Рунный король' };
const SAGA_OLD = ['road','forest','tomb','mine','bog','holm'];
const SAGA_CHAPTERS = ['road','harvest','barrows','forest','web','tomb','mine','bog','holm','prison','ford','burrow','pass','twins','storm','forge','throne'];
const SAGA_HOMES = {inn:'road',refuge:'road',ring:'road',wild:'forest',bone:'tomb',mine2:'mine',delta:'bog',holm2:'holm',isles:'storm'};
const SAGA_ROUTE = { inn:'harvest', harvest:'barrows',barrows:'bone',wild:'web',web:'mine2',bone:'prison',prison:'ford',mine2:'burrow',burrow:'ford',delta:'bog',holm2:'prison',ford:'pass',pass:'twins',twins:'isles',isles:'storm',storm:'forge',forge:'throne' };
const SAGA_ALT = { inn:430, harvest:366, barrows:702, wild:572, web:676, bone:602, prison:584, mine2:500, burrow:584, delta:560, holm2:500, ford:630, pass:626, twins:758, storm:704, forge:654, throne:694 };
const SAGA_WET = new Set(['delta','storm','ford','barrows','holm2']);
const northGroup = id => SAGA_HOMES[id] || id;
const northLit = id => FIRES.some((f,i)=>f.land===id && G.fires[i]);
const northKnown = id => id===LAND.id || northLit(id) || G.won[id] || !!G.walk[id] || !!G.taken['been-'+id];
const northCircle = () => G.taken.cycle || 0;
const northStats = () => SAGA_CHAPTERS.filter(k=>G.won[k]).length;
const northMissing = () => SAGA_CHAPTERS.filter(k=>k!=='throne' && !G.won[k]);
function northLock(id) {
  if (G.roam||northKnown(id)) return '';
  const required = { barrows:['harvest'],pass:['ford'],twins:['pass'],storm:['twins'],forge:['storm'],throne:northMissing() }[id] || [];
  const left=required.filter(k=>!G.won[k]);
  if (left.length) return 'Ждёт победы · '+left.map(k=>LANDS[k].name).join(', ');
  if(id==='ford' && !G.won.prison && !G.won.burrow) return 'Открой ворота в Казематах или выберись из Тролльих нор.';
  return '';
}
// Место остановки после выхода из темноты. На узких площадках
// оставляем промежуток между путником, огнём и караваном.
const NORTH_STEPS={road:360,refuge:94,inn:98,ring:169,isles:200,holm2:66,wild:155,web:141,twins:84,storm:160,forge:110,throne:84};
function northEntry(id, stop=NORTH_STEPS[id]??116, face=1, up) {
  if(G.trans) return;
  const at=stop-face*21;
  setMode('play'); P.air=false; pSet('cast'); snd('hall');
  travel(id,()=>{
    P.x=at; P.y=up!==undefined?-up:ground(at); P.face=face; P.lag=P.vx=P.vy=0;
    G.banner={s:LAND.title,short:LAND.short,c:'area',t:0,dur:3.1};
    G.taken['been-'+id]=1;
    strollTo(stop,()=>pSet('move'));
  });
}
function northTrail(id, x, to, at, face=1, h, up) {
  const d=LANDS[id], e={s:'Куда ведёт тропа',x,to,at,face,h,up,r:22,north:true,walk:24};
  e.s=()=>northLock(to)?'Печать на вратах':LANDS[to].name;
  e.when=()=>!northLock(to);
  e.shut='Путь запечатан';
  d.exits.push(e);
  return e;
}
const northFires = id=>FIRES.map((f,i)=>({...f,i})).filter(f=>f.land===id);
const northAir = (x,rain,dim,home) => ({x,mul:home?'#e7e0d4':'#e2dfd8',low:home?'#8f8984':'#9b9993',sun:home?'#151210':'#100e0b',rain,dark:dim});
function northHeight(points,x) {
  const j=points.findIndex(q=>q[0]>x);
  if(j<1)return points[j<0?points.length-1:0][1];
  const [a,y]=points[j-1], [b,z]=points[j];return Math.round(lerp(y,z,smooth((x-a)/(b-a))));
}
function northDefine(id,o) {
  const hub=id==='refuge', tier=o.tier, wet=SAGA_WET.has(id), w=o.w, boss=!!o.lord;
  const start=w-(SAGA_ALT[id]||650), fog=boss?start-34:w+3, base=northHeight(o.hills,start);
  const title=o.name.toUpperCase(), fields=o.parts;
  const H=o.hills, fires=o.fires.map(([x,name])=>({x,name,banner:name.toUpperCase()}));
  const rain=id==='storm'?.86:wet?.19:id==='inn'?.27:0;
  HARSH[id]=northTrial(id,tier);
  const scenery=(o.art||'').split(' ').filter(Boolean).map(s=>{const [kind,x]=s.split(':');return {kind,x:Number(x)};});
  const T={
    HPTS:H,
    AIR:[northAir(0,rain,.60,hub),northAir(w,rain,id==='throne'?.86:.64,hub)],
    PITS:(o.gaps||[]).map(([x0,x1],j)=>({x0,x1,id:id+'-pit'+j,deep:id==='isles'||id==='storm'?144:80,north:true})),
    LADDERS:(o.ladders||[]).map(([x,h1,h0],j)=>({x,id:id+'-ladder'+j,h0:h0??northHeight(H,x),h1,k:'wood'})),
    LEDGES:(o.decks||[]).map(([x0,x1,h],j)=>({x0,x1,h,id:id+'-deck'+j,wood:true})),
    CHESTS:(o.chests||[]).map(([x,loot,h,n],j)=>({x,h:h||0,id:id+'-chest'+j,loot,n:n||1})),
    FINDS:[], SECRETS:[],SIGNS:[], RAVENS:[], MISTS:[], PLACES:[]
  };
  if(id==='forge') for(const p of T.PITS) p.lava=true;
  const things={ARENA:{x0:start,x1:w-66}};
  if(boss)things.PASS={x0:fog-47,x1:fog+12,eye:-base-52,ox:fog-77,oy:-base-178,mid:fog-17};
  const long=title.split(' '), short=title.length>14?[long.slice(0,Math.ceil(long.length/2)).join(' '),long.slice(Math.ceil(long.length/2)).join(' ')]:undefined;
  const def={id,name:o.name,title,short,sub:o.sub,scenery,tables:T,things,indoor:true,fires,north:true,
    wall:w+1,hi:w-26,lo:28, axis:(start+w-66)/2, seed:6100+Object.keys(LANDS).length,
    music:id==='throne'?'fall':'calm', water:wet?[160,w-160]:null, hush:()=>id==='storm'||id==='pass'?1.5:.65,
    nums:{LEVEL_W:w,FOGX:fog,WORLD_UP:hub?420:360,FRONT_UP:hub?120:152,FRONT_H:hub?330:400,
      surfaceAt:x=>['inn','wild','harvest','refuge'].includes(id)?'grass':id==='holm2'||id==='delta'?'bridge':'stone'},
    marks:fields.slice(1).map(([x,name])=>({x,k:'intro-'+id+x,s:name.toUpperCase()})),
    build:step=>hub?refugeArt(step):northArt(step),
    after(){if(boss)buildPassage();},
    spawn:()=>sagaSpawn(id),
    barred:()=>!boss||!!sagaBarrier(),
    far:(...a)=>{if(!hub)northArtFar(...a);},
    back:(...a)=>{if(hub)refugeScene(false);else northArtBack(...a);sagaBehind(...a);},
    front:(...a)=>{if(hub)refugeScene(true);sagaFront(...a);},
    glow:(SX,SY,w)=>{duelDraw('glow',SX,SY,w);g.globalAlpha=1;g.globalCompositeOperation='lighter';},
    over:(w,h,dt)=>sagaHud(w,h,dt),
    upd:dt=>sagaUpdate(dt),
    hold:x=>northHold(x),
    prompt:()=>sagaPrompt(),saves:(from,fell)=>sagaRescue(from,fell),
    smite:(...a)=>sagaSmite(...a),
    tip:x=>id==='isles'&&x<320
  };
  addLand(def);
  const m={w:440,h:146,x0:-120,s:(w+240)/440,y:101,k:3.2,pts:H};
  CHLAND[id]={M:m,len:w,seed:def.seed,art:()=>northLocalChart(id),end:w-290,foe:SAGA_TITLES[o.lord],lists:T,
    chests:Object.fromEntries(T.CHESTS.map(c=>[c.id,c.h?Math.round((c.h-northHeight(H,c.x))*.36):0])),
    places:fields.map((q,j)=>[fields[j+1]?.[0]??1e9,q[1]])};
}
for(const [id,o] of Object.entries(NORTH))northDefine(id,o);

/* Узлы, в которые можно прийти пешком со старых карт. За воротами всегда
   есть путь назад, в том числе до того, как путник зажёг первый огонь. */
const NORTH_DOORS = {
  refuge:['road',308], inn:['road',555], wild:['forest',1285], holm2:['holm',985],
  ring:['refuge',2100], harvest:['refuge',682], isles:['refuge',1523],
  bone:['tomb',2357,F4], mine2:['mine',154,M0]
};
for(const [id,[parent,at,h]] of Object.entries(NORTH_DOORS)){
  const steps=NORTH_STEPS[id]??(id==='harvest'?201:100);
  northTrail(parent,at,id,steps-24,1,h);
  const x={refuge:70,harvest:232,holm2:37}[id]??50;
  const e=northTrail(id,x,parent,at,-1,undefined,h);
  // За дверьми старых земель могут стоять караульные. Из корчмы
  // возвращаемся на настил над дорогой, с него можно спуститься пешком.
  if(id==='refuge')e.at=NORTH_STEPS.road+24;
  if(id==='inn')Object.assign(e,{at:531,up:122,walk:10});
  if(id==='wild')e.at=1209;
  if(id==='holm2')e.at=978;
  if(id==='harvest')Object.assign(e,{at:682,face:1,walk:25});
}
northTrail('harvest',50,'inn',NORTH.inn.w-108,-1);
// У гнезда стрижей два пути вниз. Спуск с перевала не заменяет
// короткую тропу от костра в лагере.
northTrail('isles',249,'twins',NORTH.twins.w-110,-1);
for (const [id,o] of Object.entries(NORTH)) {
  const next=SAGA_ROUTE[id];
  if(next) {
    const e=northTrail(id,o.w-57,next,(NORTH_STEPS[next]??96)-24);
    // Под навесом Гнезда короткий проход между огнём и вьюком.
    if(next==='storm')Object.assign(e,{at:NORTH_STEPS.storm-8,walk:8});
    if(o.lord) e.when=()=>G.bossDead&&!northLock(next);
  }
  if(!(id in NORTH_DOORS)&&!['delta'].includes(id)) {
    const A=NORTH[o.home],e=northTrail(id,48,o.home,A?.lord?A.w-122:A.w-104,-1);
    if(id==='pass')e.at=1419;
    // На последнем острове выходим на полосу суши между сундуком и обрывом.
    if(id==='storm')Object.assign(e,{at:2760,walk:8});
  }
}
{
  const path=LANDS.forest.exits.find(e=>e.x===GATX);
  path.to='delta'; path.at=45; path.walk=20; path.then=()=>{WAY.s='';};
  const old=LANDS.bog.exits.find(e=>e.x===42);
  LANDS.delta.exits.push({...old,north:true,x:36,s:'Вверх по ручью',r:18});
  Object.assign(old,{s:'К плавучей деревне',to:'delta',at:3570,up:16,walk:30,face:-1,then:undefined});
}
/* Подсказка на полпути из приключения версии 17. */
const SAGA_ROUTE_SIGNS = {
  road: 'Чуть правее телеги стоит фонарь. Там Двор углей.',
  ring:'Труби в рог. Когда подступят, ударь по гонгу посреди круга. Медь звенит раз за волну.',
  inn:'Дождь до темноты. Справа в окне горит огонь.',
  harvest:'Руби колосья. Ветер дует в одну сторону, волк — в другую.',
  barrows:'Разбей череп, пока не прозвонил колокол.',
  wild:'Зарубки на соснах указывают на чашки со смолой. Сбей их клинком, пока ещё светло.',
  web:'По белым узлам можно лезть. Красная нить будит выводок. Перережь её или подожги.',
  bone:'Зажги факел у жаровни. Вода зальёт огонь. Свет отгоняет тени и не даёт костям срастись.',
  prison:'За бойницей заперты трое. У стражи ключи, внизу вода. Ищи медные колёса.',
  mine2:'Подними свет к своду и доведи до колеса. Внизу ждёт вагонетка.',
  burrow:'Когда посуда зазвенит, замри за большим кувшином.',
  delta:'На мелководье видно дно. С зелёного мха прыгай, пока он не затянул.',
  holm2:'Шевельнулась зола? Разбей рядом бочку с водой.',
  ford:'Труби в рог. Кто остался жив, придёт на зов.',
  pass:'Ветер треплет ленты. Подними щит навстречу порыву. У огня вернутся силы.',
  twins:'Огонь Соль обойди перекатом. Через лёд Мани прыгай. Чаша с их знаком защитит один раз.',
  isles:'Небо держит камни, но не путников. Прыгай от самой кромки.',
  storm:'Увидишь синеву у ног — отойди. Или прыгни и ударь в миг вспышки.',
  forge:'Возьми «Зимний клык». Заряди сильный удар у самой лавы.',
  throne:'Не дай ему дописать руну. Он повторит твой удар.'
};
