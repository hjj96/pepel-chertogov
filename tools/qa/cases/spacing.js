// Предметы и точки взаимодействия в пространстве самого уровня.
// У сундука проверяется и открытая крышка. Штабель — исключение лишь
// для своей пары. Обе части проверяются против всех сторонних вещей.
const checks=__areas.length?__areas:Object.keys(LANDS).filter(k=>NORTH[k]||k==='shipcrypt'||k==='undercroft');
let count=0,suspects=0;
for(const id of checks){
  G.fall=null;
  await enterLand(id,true);
  const things=[],put=(k,x,y,w,h,kind='access',props={})=>{
    if(!Number.isFinite(x+y+w+h))throw Error('координаты '+id+' '+k+' '+x);
    things.push({k,x,y,w,h,kind,...props});
  };
  for(const p of G.props)if(!p.K.deck&&!p.K.tree&&!p.K.web&&!p.K.flag&&!p.K.low&&p.s==='ok'){
    put(p.k,p.x,p.y,p.w,p.h,'prop',{tag:p.tag,over:p.over});
  }
  for(const q of G.chests)put('С',q.x,yOf(q),34,32,'chest');
  for(const f of northFires(id)){
    put('О',f.x,yOf(f),33,39,'fire');
    put('сид',f.x+SEAT,f.h?-f.h:ground(f.x+SEAT),21,32,'seat');
  }
  for(const l of LADDERS)if(!l.off)put('Л',l.x,-l.h0,16,l.h1-l.h0+7,'ladder');
  if(MIMICX>0&&MIMICX<LEVEL_W) put('мимик',MIMICX,ground(MIMICX),36,36,'chest');
  for(const e of LAND.exits)if(!e.hidden)put('Д',e.x,yOf(e),29,52,'door');
  const visits=refugeVisitors(),folk=(id==='refuge'?Object.entries(REFUGE_FOLK).map(([k,q])=>[k,q.x]):visits);
  if(id!=='refuge'&&REFUGE_RARE[id]&&!folk.some(a=>a[0]==='snorri')){
    const f=northFires(id)[0];if(f)folk.push(['snorri',...(REFUGE_PATHS[id]||[f.x+73])]);
  }
  for(const [k,x,h] of folk)if(k!=='raven'){
    const y=h?-h:ground(x);
    put(k,x,y,k==='dice'?102:id==='refuge'&&(k==='alvis'||k==='yorunn')?20:k==='snorri'&&id!=='refuge'?54:30,49,'npc');
    if(k==='snorri'&&NORTH[id]){
      const spot=refugeHitch(x,y,id==='refuge');if(spot)put('вьюк',spot[0],spot[1],78,78,'npc');
    }
  }
  if(NORTH[id])for(const q of northPrizes(id)){
    const hook=id==='prison'&&q.k==='key';put('+'+q.k,q.x,yOf(q),hook?24:14,hook?48:16,'loot');
  }
  for(const q of FINDS)if(!q.hidden)put('находка',q.x,yOf(q),14,15,'loot');
  const tale=NORTH_TALES[id];if(tale)put(tale[2],tale[0],taleY(tale),id==='forge'?31:id==='throne'?51:id==='ring'?41:20,id==='forge'?36:id==='throne'?37:20,'tale');
  if(id==='refuge'){
    for(const [k,x] of [['свечница',CANDLE_SEAT],['звонарь',TUMI_SEAT]])put(k,x,ground(x),29,46,'npc');
    put('короб Лейва',LEIV_BOX,ground(LEIV_BOX),35,32,'chest');
    put('щит с вороном',1925,ground(1950),26,25,'post');
    put('щит у заставы',2035,ground(2100),32,33,'post');
    put('плита',1190,ground(1190),43,58);
    put('письмо',1151,ground(1151),16,21);
    put('кольчуга',1424,ground(1450)-16,32,55,'post');
    put('колокола',courtEar(3)[0],ground(TUMI_SEAT)-58,40,22,'post');
    put('горн',1316,ground(1280)-17,49,59,'post');
    put('наковальня',1252.5,ground(1280),35,28,'post');
    put('сеть',259,ground(210)-55,32,41,'post');
    put('мачта',240,ground(210),5,111,'post');
    for(const x of [31,109,340,468,530,632,1230,1354,2061,2139])put('стойка',x,ground(x),x<120||x>2000?12:8,77,'post');
  }
  if(id==='ring'){
    const {horn,bell,doors,stops,walls,shields,lamps,elder,depth,plaque}=COPPER;
    put('рог',horn,-8,47,56);
    put('гонг',bell,0,45,43);
    for(const x of [16,185])put('лавка',x,-8,10,78,'post');
    for(const x of [bell-78,bell+78])put('ложа',x,0,18,91,'post');
    for(const x of stops)put('частокол',x,0,26,78,'post');
    for(const x of doors)for(const d of [-1,1]){
      put('ворота',x+d*40,0,20,78,'post');
      put('бра',x+d*20,-11,11,38,'lamp');
    }
    for(const x of walls)put('свод',x,depth,23,126,'post');
    for(const [x] of shields)put('обод',x,depth-62,24,24,'post');
    for(const x of lamps)put('лампа',x,depth-57,21,34,'lamp');
    for(const [x,n] of [[545,58],[874,84]])put('полка',x,depth-53,n,54,'post');
    put('Хальв',elder,depth,32,48,'npc');
    put('старый щит',plaque,depth,45,66);
  }
  if(id==='throne'){
    const {lo,hi,low,old,seat}=LASTHALL;
    put('Кари',NIGHTWATCH.ka,0,39,44,'npc');
    put('канат',NIGHTWATCH.rope,0,15,99,'post');
    for(const x of [344,652,984,1412])put('столп',x,0,38,128,'post');
    for(const x of [1808,1997,2127])put('столб',x,0,21,128,'post');
    for(const x of [FPOS.gate,old])put('дверь',x+8,0,76,108,'post');
    for(const x of [seat-196,seat+196])put('чаша',x,0,25,48,'post');
    for(const x of NIGHTWATCH.marks)put('щит',x,low,43,92);
    for(const x of [lo+12,1030,1203,1358,hi-21])put('свод',x,low,23,122,'post');
    for(const f of G.foes)if(!f.boss)put('страж',f.x,f.y,2*f.r,36,'spawn');
    for(const p of G.props)if(p.k==='bones')put('кости',p.x,p.y,p.w,p.h);
  }
  if(id==='forge'){
    for(const x of [8,86,119,252,342,490,582,986,1235,1464,1567,1711,2055,2268])put('опора',x,ground(x),x===119?10:17,92,'post');
    for(const f of G.foes)if(!f.boss)put('страж',f.x,f.y,2*f.r,36,'spawn');
    for(const [i,x] of HOT_WALL.steps.entries())put('контрфорс',x,ground(x),[23,23,23,30,30,61,61,37,37][i],117,'post');
    put('жёлоб',1097,ground(1097),49,16,'post');
    put('молот',532,ground(532),63,47,'post');
    for(const x of SMELT.racks)put('наковальня',x,ground(x),49,34,'post');
    for(const p of G.props)if(p.k==='bones')put('кости',p.x,p.y,p.w,p.h);
    put('мастер',SMELT.tender,-SMELT.loft,31,53,'npc');
    put('барабан',SMELT.drum,-SMELT.loft,43,SMELT.stand+32);
  }
  if(id==='storm'){
    for(const x of [84,262,506,804,885,1138,1191,1232,1415,1814,1903,2380])put('свая',x,ground(x),19,60,'post');
    for(const x of [13,391,572,647,1446,1580,2145,2561])put('ствол',x,ground(x),13,88,'post');
    for(const x of STORM.rods)if(x!==NORTH_TALES.storm[0])put('мачта',x,ground(x),43,82,'post');
    for(const x of [1243,1333])put('стена',x,-STORM.loft,10,57,'post');
    for(const p of G.props)if(p.k==='bones'||p.K.tree)put(p.k,p.x,p.y,p.K.tree?16:p.w,p.h);
    put('катушка',STORM.bell,-STORM.loft,34,54);
    put('смотрительница',STORM.perch,-STORM.loft,30,49,'npc');
  }
  if(id==='isles'){
    for(const [x] of AERIE.tackle)put('мачта',x,ground(x),12,48,'post');
    for(const x of [1019,1093,2591,2653])put('колонна',x,ground(x),21,91,'post');
    for(const x of [71,145,1526,1614])put('опора',x,ground(x),17,66,'post');
    for(const x of [1577,1823])put('вымпел',x,-AERIE.loft,7,60,'post');
    for(const p of G.props)if(p.K.tree)put('ствол',p.x,p.y,12,p.h-20,'post');
    put('Вигдис',AERIE.keeper,-AERIE.loft,30,49,'npc');
    put('гнездо',AERIE.nest,ground(AERIE.nest),39,18);
  }
  if(id==='pass'){
    for(const l of LEDGES)if(l.breakable){
      for(const x of [l.x0+4,l.x1-4])put('стойка',x,ground(x),10,l.h-heightAt(x)-10);
      for(const q of G.chests.concat(northPrizes(id)))if(q.h===l.h)
        put('упадёт',q.x,ground(q.x),q.k?15:34,32,'chest');
    }
    for(const p of G.props)if(p.k==='bones'||p.K.tree)put(p.k,p.x,p.y,p.K.tree?31:p.w,p.h);
    put('двор',5220,ground(5220),114,76);
    put('колокол',PASS_BELL,ground(PASS_BELL),36,74);
    put('сани',PASS_WING,ground(PASS_WING),89,52);
    for(const x of PASS_WAVES)put('веха',x,ground(x),8,42);
    for(const x of PASS_GLASS)put('ледяная жила',x,ground(x),66,7);
  }
  if(id==='burrow'){
    for(const [a,z,h,v] of LARDER.steps){
      const k=z-a<106?8:z-a>157?19:12;
      for(const x of [a+k*.8,z-k*.8])put('ножка',x,-h,k+2,v-(v>50?11:8));
      put('доска',(a+z)*.5,-h-v+(v>50?11:8),z-a,v>50?11:8);
    }
    put('тесак',819,-626,42,126);
    put('кладовая',2517,-320,18,72);
    put('петля',2478,-320,14,47);
    put('сыр',570,-18,64,61);
    put('блюдо',2821,-18,53,48);
    put('котёл',3420,-18,154,90);
    for(const p of G.props)if(p.k==='puff'&&p.K.low)put('гриб',p.x,p.y,p.w,p.h);
  }
  if(id==='ford'){
    put('рог',FORD.horn,ground(FORD.horn),48,57);
    put('щит',662,ground(662),25,28);
    put('знамя',305,-31,26,66);
    for(const x of [238,274])put('лучник',x,-71,29,44);
    for(const p of G.props)if(p.k==='bones')put('кости',p.x,p.y,p.w,p.h);
  }
  if(id==='prison'){
    const {A,B,C:low,D}=GAOL;
    for(const a of northR().cells)for(const d of [-1,1])put('решётка',a.x+30*d,-a.h,9,65);
    for(const x of [1673,1733])put('решётка',x,-low-62,9,65);
    for(const q of northR().basins)for(const x of [q.l,q.r])put('ворот',x,-q.h,46,53);
    for(const q of northR().hung)if(q.on===A||q.heavy)put('узел',q.x-33,-q.on+1,12,39);
    put('постель',596,-D,60,17);put('крючок',735,-D,19,17);
    put('сталь',892,-D,36,48);put('перегородка',850,-D,21,76);
  }
  if(id==='holm2'){
    for(const l of LEDGES)if(l.breakable){
      for(const x of [l.x0+4,l.x1-4])put('стойка',x,ground(x),9,l.h-19);
      for(const q of G.chests.concat(northPrizes(id)))if(q.h===l.h)
        put('упадёт',q.x,ground(q.x),q.k?15:34,32,'chest');
    }
    put('Астрид',SALT_ASTRID,ground(SALT_ASTRID),27,47,'npc');
    put('рында',SALT_BELL,-87,38,53);
    put('блок',1554,ground(1554),19,78);
  }
  if(id==='delta'){
    for(const q of MOSS_SHIELDS)put(q.name,q.x,-q.h+18,36,36,'shield');
    for(const [x,h] of MOSS_LAMPS)put('фонарь',x,-h+9,11,14);
    for(const [x,h] of MOSS_WICKS)put('ложный',x,-h,35,34);
    put('чайка',1186,-18,34,26);
    put('зарубки',2129,-14,31,34);
    put('кумир',955,0,29,69);
  }
  if(id==='mine2'){
    const {A,B,C}=LOWER_PIT;
    put('тормоз',532,-A,30,39);
    for(const [x,h] of PIT_GLASS)put('зеркало',x,-A-h,39,50);
    put('обод',PIT_DRUM,-A,54,58);
    for(const x of RAIL_STOPS)put('вагонетка',x,-B,63,38);
    put('Лит',PIT_LIT,-C,39,48);
    put('смена',PIT_ROSTER,-C,37,78);
    put('рычаг',PIT_RUN,-C,30,38);
    const q=wallBy('pit-veil');
    put('завал',PIT_SHAFT,-C,q.x1-q.x0,q.h1-q.h0);
  }
  if(__details)console.log('layout',id,JSON.stringify([things,LEDGES.map(l=>[l.x0,l.x1,l.h,l.id])]));
  count+=things.length;
  const suspicious=[];
  for(const [i,p] of things.entries())for(const q of things.slice(i+1)){
    if(p.tag&&q.over===p.tag||p.over&&p.over===q.tag)continue;
    // Секрет зашит внутри этого чучела. Его нет, если не осталось соломы.
    if(id==='harvest'&&p.k==='watchman'&&q.k==='eyes'&&p.x===q.x)continue;
    const dx=Math.abs(p.x-q.x)-(p.w+q.w)/2;
    const dh=Math.min(p.y,q.y)-Math.max(p.y-p.h,q.y-q.h);
    const clear=(p.kind==='chest'||q.kind==='chest')?3:0;
    if(dx>=clear||dh<3||p.x+SEAT===q.x&&p.kind==='fire'&&q.kind==='seat')continue;
    suspicious.push(p.k+p.x+'×'+q.k+q.x+'('+(Math.ceil(-dx))+')');
  }
  suspects+=suspicious.length;
  console.log('обзор',id,things.length,suspicious.length,suspicious.join(' '));
}
console.log('Всего',checks.length,'земель,',count,'мест, к осмотру',suspects);
check('свободный доступ к предметам на новых дорогах',suspects===0);
