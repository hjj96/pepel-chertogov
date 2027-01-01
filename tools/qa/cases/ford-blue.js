// Синий строй, горящая смола, пловцы, частокол и память знамени.
G.roam=true;G.taken['guide-ford']=1;await testPlace("ford",115);G.fires=FIRES.map(()=>true);
hereAt(258);use("трубить");
const s=northR(),b=s.battle;
check('первый натиск с начала',b.n===0&&b.total===0);
const run=(ok,n=2400,each)=>{for(let i=0;i<n;i++){if(ok())return true;each?.();testStep();}return ok();};
const live=()=>G.foes.filter(f=>f.waveUnit&&!f.dead);
G.god=true;
check('бойцы лезут через частокол',run(()=>live().some(f=>f.leapT!==undefined&&f.leapT<.3&&f.top>30)));
const climber=live().find(f=>f.leapT!==undefined&&f.top);testStep(2);
check('за брёвнами его не видно',climber&&climber.brim<0&&climber.sink>0);
check('прыгает и приземляется',run(()=>climber.dead||climber.leapT===undefined,400)&&!climber.brim);
// щит на дне просыпается с каждым павшим
const was=b.charge;live()[0].hurt({dmg:99,dir:1,w:1,poise:9});
check('павший будит щит',b.charge===was+1);
b.charge=BLUE.need;run(()=>live().length>=4);testStep(2);prompts();
check('кнопка зова',/синий строй/.test(G.prompt?.s||''));
const slain=b.slain;P.x=420;prompts();G.prompt.run();
check('герой трубит',P.state==='cast'&&P.act==='heroRally'&&b.charge===0);
check('строй встал',run(()=>s.line,90));
drawFrame(1/60);run(()=>s.line&&s.line.t>1.1,200);drawFrame(1/60);
check('строй сбивает врагов',run(()=>!s.line,600)&&b.slain>slain);
check('герой снова свободен',P.state==='move');
// смола жжёт и своих, и чужих
b.tar.push({x:470,w:54,t:2.5,lit:0,a:0,go:2.55});testStep(40);
const tar=b.tar[0],u=fordTroop(b,'д',tar.x);u.cool=9;b.count++;b.total++;
check('смола вспыхнула',tar.lit>0);
check('враг горит',run(()=>u.burnT>0||u.dead,90));
G.god=false;P.inv=0;P.x=tar.x;P.y=ground(P.x);P.hp=maxHp();pSet('move');const hp=P.hp;
check('герою тоже горячо',run(()=>P.hp<hp,120,()=>{P.x=tar.x;}));
drawFrame(1/60);G.god=true;
// пловца сначала выдают пузыри
b.dive.push({x:P.x-80,t:0,k:'д'});const n=live().length;testStep(20);
check('сначала только пузыри',b.dive.length===1);
check('потом он встаёт из воды',run(()=>live().some(f=>f.climb>0),120));
drawFrame(1/60);
// знамя помнит шестой натиск
b.active=false;G.taken.fordHeld=0;G.taken.fordMark=6;s.battle=null;G.foes.length=0;s.line=null;P.x=258;P.y=ground(258);pSet('move');fordRally();
const c=s.battle;
check('битва продолжается с отметки',c.n===6&&c.slain===fordSum(6)&&c.total===c.slain);
testStep(200);check('идёт седьмой натиск',c.n===7&&c.size===FORD_RANKS[6][2]);drawFrame(1/60);
check('в таблице ровно триста',fordSum(10)===300);
