G.taken['house-helga']=1;
await testPlace("refuge",405);
G.embers=5000;
check('три глотка в дорогу',flaskMax()===3);
growHorn(true);
check('обруч',flaskMax()===4&&P.flasks===4);
use("Хельга");clickText("ещё один");sagaClose();
check('покупка',G.taken.extraHorn&&flaskMax()===5&&G.embers===4350&&P.flasks===5);
for(const [i,id] of ['horn','horn2','horn3','horn4'].entries()){
  if(i===3)P.flasks--;
  gain(id);check(id,flaskMax()===Math.min(i+6,8)&&P.flasks===flaskMax());
}
check('не переполнить у кузнеца',!growHorn(true)&&flaskMax()===8&&P.flasks===8);
const full=JSON.parse(JSON.stringify(snap()));apply(full);
check('и после записи восемь',flaskMax()===8);
apply({...full,horn:6});check('уже переполненный рог',G.horn===5&&flaskMax()===8);
apply({...full,horn:1,sips:undefined});check('ранняя версия',flaskMax()===5);
