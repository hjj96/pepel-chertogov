'use strict';
/* Фраза принадлежит участнику боя. Первый выход, ответ на действие
   рыцаря и поворот поединка. У каждого события один шанс за попытку.
   Второй вариант той же строки помещается рядом с узким камнем. */
const LORD_WORDS={
  noon:{
    again:['Не догнал закат?','Опять?'],
    meet:['По чью душу жнёшь?','Чья жатва?'],
    change:['Ищи меня во ржи.','Ищи меня.'],
    sun:['Солнце режет глаза!','Глаза…'],
    sip:['В полдень не пьют.','Не пить!'],
    empty:['Отдай косу!','Коса моя!'],
  },
  ferryman:{
    again:['Обратный путь дороже.','Без сдачи.'],
    meet:['Медяк под язык положил?','Где медяк?'],
    change:['Гребцы, на вёсла!','К вёслам!'],
    silence:['Хоть бы один отозвался…','Ни души…'],
    aground:['Снимай с мели!','На мели!']
  },
  spinner:{
    again:['Опять распускать…','Снова ты.'],
    meet:['Сниму с тебя мерку.','Замри.'],
    change:['Теперь в две нити.','Вдвое.'],
    cut:['Пошла петля…','Петля…'],
    sip:['Пей. Нитку смочим.','Пей, пей.'],
    caught:['Стой ровно, шью.','Стой ровно.'],
    high:['Тяни, паутинка.','Выше.'],
    fall:['Спица увязла!','Увязла!'],
    loom:['Тебя — на станок.','На станок.']
  },
  jailer:{
    again:['Нары ещё тёплые.','Вернулся.'],
    meet:['Руки за спину.','Руки!'],
    change:['Встать! Суд идёт!','Встать!'],
    loose:['Кузнец за это сядет.','Кузнец…'],
    court:['Заседание закрытое.','Закрыто.'],
    doom:['К ответу!','К ответу!'],
    cage:['Посиди. Подумай.','Посиди.'],
    own:['Моя же клетка…','Моя же…'],
    rung:['Кто там? Войдите.','Кто там?'],
    sip:['Пить не положено.','Не положено.']
  },
  siege:{
    again:['Второй заход!','Ещё!'],
    meet:['Щиты над головой!','Щиты!'],
    change:['Горим! Прыгай!','Горим!'],
    brace:['Держи башню!','Держи!'],
    pin:['Тяни, увяз!','Тяни!'],
    heave:['И… раз! И два!','И раз!'],
    gate:['Где тут ворота?','Ворота!'],
    volley:['Залп!','Залп!'],
    rock:['Эй, на берегу! Кидай!','Кидай!'],
    pitch:['Смолы ему!','Смолы!'],
    trip:['Кто камень бросил?!','Мой же!'],
    shake:['Жжётся!','Жжётся!'],
    end:['Легко-то как…','Легко…']
  },
  cook:{
    again:['За добавкой?','Ещё?'],
    meet:['Сапоги хоть сними.','Разуйся.'],
    change:['На второе пойдёшь.','В котёл!'],
    escape:['Да я ж посолила!','Стой!'],
    shoo:['Кыш из кухни!','Кыш!'],
    dish:['Посуду не бить!','Лови!'],
    scoop:['Навар будет.','В суп!'],
    pepper:['Пресный ты. Поперчим.','Перчику!'],
    sneeze:['Кто перец открыл?!','Мой перец!'],
    sit:['Ой. Присела.','Ой.'],
    boil:['Накипело!','Накипело!'],
    proba:['М-м… Соли мало.','М-м…'],
    scald:['Горячо! Горячо!','Горячо!']
  },
  skadi:{
    again:['Всё по старым следам.','Знакомо.'],
    meet:['Снег тебя выдаёт.','Слышу.'],
    alone:['Стаю мою прошёл…','Вдвоём.'],
    change:['На выдохе.','Выдох.'],
    parried:['И след простыл.','Ушёл.'],
    floe:['Подо мной?!','Лёд!'],
    sing:['Пойте, сёстры.','Пойте.'],
    deaf:['Строй сбил…','Фальшь!'],
    fell:['Лыжи врозь…','Ай, лыжи!'],
    sunk:['Кто тут рыбачил?!','Прорубь!'],
    ledge:['Лунку помню.','Помню.'],
    flip:['Эх, с горки!','С горки!'],
    vanish:['Ищи по следу.','Ищи.'],
    pack:['Ату его!','Ату!'],
    sip:['Пей, пей. Простынешь.','Простынешь.']
  },
  sol:{
    again:['Мани, он жив!','Жив!'],
    meet:['Брат, ниже!','Ниже!'],
    turn:['Мне рассвет!','Свет!'],
    loss:['Кто же сменит меня, брат?','Брат…'],
    double:['Мимо обоих…','Мимо.'],
    noon:['Брат, посторонись!','Зенит!'],
    eclipse:['Полдень. За двоих.','Гори!'],
    spent:['Не грейся об меня!','Кыш!'],
    foiled:['Брат, вставай!','Брат!'],
    ball:['Лови, братец!','Лови!'],
    catch:['Моё!','Моё!'],
    drop:['Ай, холодный!','Ай!'],
    fault:['Эй! Это не тебе!','Отдай!'],
    cut:['Ножницы!','Режь!'],
    paper:['А он — бумага!','Бумага!'],
    wolf:['Опять этот пёс…','Сколль!'],
    bitten:['Уйди, псина!','Псина!'],
    sip:['Пьёт! Мани, гляди!','Пьёт!']
  },
  mani:{
    again:['Уже утро?','Утро?'],
    meet:['Сестра, жги!','Жги!'],
    turn:['Мне закат.','Ночь.'],
    loss:['Соль… Ещё один рассвет.','Соль…'],
    double:['Он знает шаг.','Ушёл.'],
    night:['Сестра, не свети.','Темно.'],
    eclipse:['Полночь. За двоих.','Мрак.'],
    scorch:['Спину припекло!','Спина!'],
    foiled:['Сестра!','Сестра!'],
    ball:['Держи, сестра.','Держи.'],
    catch:['Есть.','Есть.'],
    drop:['Горячо!','Жжёт!'],
    fault:['Он играет с нами.','Отбил…'],
    cut:['Ножницы.','Режь.'],
    paper:['А он — бумага.','Бумага'],
    wolf:['Рано, Хати.','Хати…'],
    bitten:['Хати, фу!','Фу!'],
    sip:['Пьёт. Пока темно.','Пьёт.']
  },
  thunder:{
    again:['Брат, узнал его?','Узнал?'],
    meet:['Тише, брат. Он мой.','Тише.'],
    change:['В облака! Дальше я сам.','Вниз!'],
    tide:['Брат, ко мне!','Ко мне!'],
    ground:['Гром меня не слышит.','Гром умолк.'],
    fly:['Выше, брат. Выше.','Выше.'],
    ring:['Держи его, брат.','Держи.'],
    free:['Он режет тебя!..','Брат!'],
    name:['Позвал — и я уже там.','Я там.'],
    fall:['Кто сбил копьё?..','Копьё…'],
    count:['Считай до грома.','Считай.'],
    lost:['Сбил. Начну сначала.','Сбился…'],
    home:['Отвези меня домой, брат.','Домой, брат.']
  },
  surt:{
    again:['Снова в ковку?','Опять?'],
    meet:['Дай погляжу на сталь.','Чей меч?'],
    change:['Горнило, дыши!','Дыши!'],
    frost:['Я помню этот холод.','Зима…'],
    quench:['Рука… Остыла.','Рука…'],
    show:['Покажи-ка клинок.','Покажи.'],
    caught:['Холодная. Хорошая.','Хорошая!'],
    forge:['Ещё тёплая.','Тёплая!'],
    white:['Вот теперь сталь.','Белая!'],
    temper:['Закалил. Мою же сталь.','Закалил…'],
    spoilt:['Под руку не бьют!','Под руку!'],
    foal:['Моя работа…','Моя же…'],
    out:['Погасла? Ничего.','Погасла…'],
    light:['Борода ещё горит.','Горит ещё.'],
    pyre:['Гори, зал. Хватит и рук.','Гори, зал!'],
    choked:['Тихо-то как.','Тихо…']
  }
};
// У близнецов общий ритм. Новая строка может сменить обычную при
// переломе боя, но поздняя насмешка не перебьёт прощание.
// Второй отвечает первому, не дожидаясь тишины.
const LORD_ANSWER={bite:'tide',catch:'ball',paper:'cut',scorch:'noon',spent:'night',foiled:'noon'};
function lordSpeak(f,key){
  const words=LORD_WORDS[f.saga]?.[key],s=northR();
  if(!words||!G.inBoss||!s||f.dead||P.state==='die'||!f.aware||f.spoken?.has(key))return false;
  const prev=s.speech,age=G.time-(prev?.at??-99);
  const rank=key==='loss'?4:key==='tide'?3:['meet','again','turn','parried','alone'].includes(key)?1:2;
  const answer=!!prev&&LORD_ANSWER[key]===prev.key;
  const quiet=rank===4 ? 0 : rank===3 ? .74 : answer||rank>(prev?.rank||0) ? 1.06 : rank===2 ? 2.45 : 6;
  if(prev&&!prev.f.dead&&age<quiet)return false;
  (f.spoken??=new Set()).add(key);
  s.speech={f,key,at:G.time,rank,words,life:clamp(1.13+words[0].length*.055,1.76,2.52)};
  return true;
}
function lordEntrance(f){
  if(f.dual&&northR().leader!==f.saga)return;
  lordSpeak(f,f.rematch?'again':f.saga==='skadi'&&!f.litter?'alone':'meet');
}

/* Используем строку над камнем. Число урона и капли стихий всегда
   сохраняют место. Не закрываем лицо или прицел в момент удара. */
function lordCaption(f,x,y,width,label,ink,panel){
  const q=northR()?.speech,age=G.time-(q?.at??0);
  const words=q?.f===f&&age>=0&&age<q.life&&P.state!=='die'&&G.inBoss?q.words:null;
  const E=f.el,n=E?ELEMS.filter(k=>E[k]&&(E[k].on>0&&ELON[k]>1||E[k].n>.04)).length:0;
  const damage=G.t-f.dmgT<1.5&&!panel?.short&&f.lastDmg?String(f.lastDmg):'';
  const low=panel?.elY??(V.land?y-3:y+LORDH+14);
  let name=label;
  const w=x+width-6,left=x+6,icons=n*12;
  const end=w-(damage?textWidth(damage)+5:0);
  const inline=low===y-3;
  let iconX=x+width/2+(panel?.elShift||0),iconY=low;
  if(inline&&n){
    const space=end-left-icons-3;
    if(textWidth(name)>space&&f.dual)name=f.saga==='sol'?'Соль':'Мани';
    if(textWidth(name)>space)iconY=y-14;
    else iconX=clamp(iconX,left+textWidth(name)+icons/2+3,end-icons/2);
  }
  if(words){
    if(f.dual)name=f.saga==='sol'?'Соль':'Мани';
    const start=left+textWidth(name)+4;
    const reserve=Math.max(damage?textWidth(damage)+5:0,width>=109?21:0);
    const stop=w-reserve-(iconY===y-3&&n?icons+4:0);
    const line=words.find(t=>textWidth('— '+t)<=stop-start);
    if(line){
      if(inline&&n)iconX=end-icons/2;
      const col=f.dual?ink:hex(({thunder:'#a9eaff',spinner:'#ffc3c0',ferryman:'#abebda',skadi:'#c2eaff',surt:'#ffc48a'})[f.saga]||'#ffcf86');
      drawText(g,'— '+line,start,y-12,col,0,INK,clamp(Math.min(age*9,(q.life-age)*4),0,1));
    }
  }
  if(!words&&f.condition&&G.time-f.condition.at<1.46){
    const c=f.condition,place=end-textWidth(c.word);
    if(place>left+textWidth(name)+5+(inline?icons+4:0)){
      if(inline&&n)iconX=place-4-icons/2;
      drawText(g,c.word,place,y-12,c.ink,0,INK,clamp((c.at+1.46-G.time)*4,0,1));
    }
  }
  if(n)elRow(f,iconX,iconY);
  drawText(g,name,left,y-12,ink);
  if(damage)drawText(g,damage,w,y-12,CREAM,1);
}
